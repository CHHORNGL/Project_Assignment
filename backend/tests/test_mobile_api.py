"""Exercise the Flutter contract using a fresh in-memory database and local sessions."""
import io
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from cachelib import SimpleCache

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app
from app.config import Config
from app.extensions import db
from app.models.crop import Crop
from app.models.diagnosis import Diagnosis
from app.models.disease import Disease
from app.models.role import Role
from app.models.rule import Rule
from app.models.symptom import Symptom
from app.models.user import User


def make_mobile_test_app():
    with patch.multiple(
        Config, SQLALCHEMY_DATABASE_URI="sqlite://", SECRET_KEY="test-only",
        SESSION_TYPE="cachelib", SESSION_COOKIE_SECURE=False, RATELIMIT_STORAGE_URI="memory://",
        RATE_LIMIT_AUTH="1000 per minute", RATE_LIMIT_RECOVERY="1000 per minute",
    ), patch.object(Config, "SESSION_CACHELIB", SimpleCache(), create=True):
        app = create_app()
    app.config.update(TESTING=True)
    return app


def seed_catalog():
    role = Role(name="farmer", route_type="farmer")
    user = User(username="mobile", email="mobile@example.com", full_name="Test Farmer", roles=[role])
    user.set_password("Test-only passphrase")
    rice = Crop(name="Rice", name_kh="ស្រូវ", description="A cereal crop")
    disease = Disease(name="Leaf spot", crop=rice, treatment="Example treatment", prevention_tips="Example advice")
    rule = Rule(name="Leaf spots", disease=disease, confidence=0.9, symptoms=[
        Symptom(name="Brown spots", name_kh="ចំណុចពណ៌ត្នោត"),
        Symptom(name="Yellow leaves"),
    ])
    db.session.add_all([user, rule, Symptom(name="Unrelated symptom")])
    db.session.commit()


class MobileApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = make_mobile_test_app()

    def setUp(self):
        with self.app.app_context():
            db.create_all()
            seed_catalog()
        self.client = self.app.test_client()
        self.client.environ_base["HTTP_X_CLIENT_PLATFORM"] = "flutter"

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def login(self):
        result = self.client.post("/api/login", json={"username": "mobile", "password": "Test-only passphrase"})
        self.assertTrue(result.json["success"])
        self.assertTrue(self.client.get("/api/me").json["farmer_access"])

    def test_diagnosis_is_persisted_and_scoped(self):
        self.assertEqual(self.client.get("/api/history").status_code, 401)
        self.login()
        rice = self.client.get("/api/crops").json["crops"][0]
        self.assertEqual(rice["name_kh"], "ស្រូវ")
        symptoms = self.client.get(f"/api/symptoms?crop_id={rice['id']}").json["symptoms"]
        names = [item["name"] for item in symptoms]
        self.assertEqual(names, ["Brown spots", "Yellow leaves"])
        self.assertEqual(self.client.get("/api/symptoms?crop_id=invalid").status_code, 400)
        result = self.client.post("/api/diagnose", json={"crop_id": rice["id"], "symptoms": names})
        self.assertEqual(result.json["disease"], "Leaf spot")
        with self.app.app_context():
            diagnosis = db.session.get(Diagnosis, result.json["diagnosis_id"])
            self.assertEqual(diagnosis.crop_id, rice["id"])
            self.assertEqual(diagnosis.solution, "Example treatment")
            self.assertTrue(diagnosis.prevention_recommendations)
            other = User(username="other", password_hash="unused")
            db.session.add(Diagnosis(farmer=other, crop_name="Other", disease_name="Other", symptoms="Private"))
            db.session.commit()
        history = self.client.get("/api/history").json["history"]
        self.assertEqual(len(history), 1)
        self.assertEqual(history[0]["id"], result.json["diagnosis_id"])
        self.assertEqual(history[0]["solution"], result.json["recommendations"]["solution"])
        self.assertEqual(history[0]["symptoms"], names)
        self.assertEqual(self.client.get("/api/history?limit=1").json["history"], history)
        self.assertEqual(self.client.get("/api/history?limit=0").status_code, 400)
        self.client.post("/api/logout", json={})
        self.assertEqual(self.client.get("/api/me").status_code, 401)

    def test_mobile_avatar_preserves_profile(self):
        self.login()
        bad = self.client.post("/users/avatar", data={"avatar": (io.BytesIO(b""), "photo.jpg")})
        self.assertEqual(bad.status_code, 400)
        self.assertFalse(bad.json["success"])
        saved = self.client.post("/users/avatar", data={"avatar": (io.BytesIO(b"photo"), "photo.jpg")})
        self.assertTrue(saved.json["success"])
        with self.app.app_context():
            user = User.query.filter_by(username="mobile").one()
            self.assertEqual(user.avatar_data, b"photo")
            self.assertEqual(user.full_name, "Test Farmer")
            self.assertEqual(user.email, "mobile@example.com")

    @patch("app.blueprints.api.routes._send_verification_email", return_value=True)
    def test_registration_resend_and_session_rotation(self, send):
        registered = self.client.post("/api/register", json={
            "email": "new@example.com", "full_name": "Farmer", "password": "Test-only password",
        })
        self.assertTrue(registered.json["requires_2fa"])
        self.assertTrue(registered.json["email_sent"])
        self.assertEqual(self.client.get("/api/me").status_code, 401)
        before = self.client.get_cookie("session").value
        resent = self.client.post("/api/resend-code", json={})
        self.assertTrue(resent.json["email_sent"])
        self.assertNotIn("code", resent.json)
        code = send.call_args.args[1]
        checked = self.client.post("/api/verify-code", json={"code": code})
        self.assertTrue(checked.json["success"])
        self.assertNotEqual(before, self.client.get_cookie("session").value)
        self.assertEqual(self.client.get("/api/me").json["username"], "new")

    @patch.dict(os.environ, GOOGLE_CLIENT_ID="test-client")
    @patch("app.blueprints.api.routes.requests.get")
    @patch("app.blueprints.api.routes._send_verification_email", return_value=True)
    def test_google_registration_and_second_factor(self, send, token):
        token.return_value.status_code = 200
        info = {"email": "mobile@sample.com", "sub": "google-001", "aud": "test-client", "email_verified": "true"}
        token.return_value.json.return_value = info
        login = self.client.post("/api/google-login", json={"id_token": "stub"})
        self.assertTrue(login.json["success"])
        profile = self.client.get("/api/me").json
        self.assertTrue(profile["farmer_access"])
        self.assertNotEqual(profile["username"], "mobile")
        self.assertFalse(profile["has_password"])
        self.client.post("/api/2fa/toggle", json={"enabled": True})
        self.client.post("/api/logout", json={})
        challenge = self.client.post("/api/google-login", json={"id_token": "stub"})
        self.assertTrue(challenge.json["requires_2fa"])
        self.assertEqual(self.client.get("/api/me").status_code, 401)
        send.assert_called_once()
        info["aud"] = "unrelated-client"
        self.assertEqual(self.client.post("/api/google-login", json={"id_token": "stub"}).status_code, 401)
