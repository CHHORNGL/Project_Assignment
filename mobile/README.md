# Agri System mobile

Flutter uses the Flask API for accounts, diagnoses, history, profile updates,
notifications, support and chat. The server owns the database connection.
Keep database URLs, credentials and signing secrets on the server.

## Local development

Start the [backend](../README.md#getting-started) with the current routes. From
`mobile/`, run `flutter pub get`, then `flutter run`. Use `flutter devices` and
`flutter run -d DEVICE_ID` to choose a simulator or emulator.

| Target | Debug API default |
| --- | --- |
| iOS Simulator and desktop | `http://127.0.0.1:5000/api` |
| Android Emulator | `http://10.0.2.2:5000/api` |

To use a different port, pass the server address with or without a trailing
`/api`. For example, when using the optional mobile service below, run

```sh
flutter run --dart-define=API_BASE_URL=http://127.0.0.1:5051
```

For Android Emulator, use `http://10.0.2.2:5051` for that service. For a real
phone, supply an HTTPS server the phone can reach. Profile and release builds
require HTTPS. Replace the example hostname with your deployment.

```sh
flutter run --dart-define=API_BASE_URL=https://agri.example.org
```

The address is compiled into the app. Restart the run when changing it. Each
server has its own saved session. Sign in again after switching servers or
upgrading from the previous unscoped cookie. Use a farmer account. The server
needs email delivery configured for registration and two-step verification.

For Google sign-in, the iOS client ID and reversed URL scheme must match the
iOS app registration. If overriding the bundled ID, set `GOOGLE_IOS_CLIENT_ID`
in Flask and pass it as a Flutter build define. For Android, register the app's
package and signing certificate, and pass the web client ID as
`--dart-define=GOOGLE_SERVER_CLIENT_ID=...` matching Flask's `GOOGLE_CLIENT_ID`.

## Optional local API alongside an older Docker image

If the stack from `docker-compose.digitalocean.yml` is already running locally
with Redis and an initialized database, the following command starts the
workspace routes on port 5051. Run it from the repository root. It uses the
existing database configured in `.env` and skips migrations and seeds.
Only use this if the database is the one you intend to work with.

```sh
docker compose -f docker-compose.digitalocean.yml run --detach --rm --no-deps \
  --name project_assignment_mobile --publish 127.0.0.1:5051:5000 \
  --volume "$PWD/backend/app:/app/app:ro" --env PYTHONDONTWRITEBYTECODE=1 \
  --entrypoint gunicorn web --config gunicorn.conf.py --bind 0.0.0.0:5000 \
  --workers 1 --threads 4 --preload run:app
```

`curl -i http://127.0.0.1:5051/healthz` should return 204. A signed-out request
to `/api/me` should return JSON with HTTP 401. Restart the service after Python
source changes with `docker restart project_assignment_mobile`. Stop it with
`docker stop project_assignment_mobile`.

## Diagnosis and tests

Manual Diagnosis loads the selected crop's symptoms. A matched result is saved
to the signed-in farmer's history with its treatment and prevention advice.
An unmatched result has no history ID. The current self-hosted model is
text-only, so the scan screen offers manual diagnosis.

Run `flutter analyze` and `flutter test` in this directory. From the repository
root, run `.venv/bin/python -m unittest backend.tests.test_mobile_api` to exercise
the Flask routes with a disposable in-memory database and mocked email and
Google responses.
