# Security Policy

## Supported Versions

Security fixes and dependency audits are actively maintained on the default production branch:

| Branch / Release | Supported | Notes |
| :--- | :---: | :--- |
| `main` ([agricultureexp.com](https://www.agricultureexp.com)) | ✅ | Active production deployment and weekly automated CI audits |
| Feature branches & older commits | ❌ | Please update to the latest `main` before reporting |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues, pull requests, or discussions.**

If you discover a security issue in AgriSystem (authentication, session handling, RBAC/IDOR, XSS/CSRF, payment webhooks, upload handling, or dependency exposure), please report it privately:

1. Open a private report via **[GitHub Security Advisories](https://github.com/CHHORNGL/Project_Assignment/security/advisories/new)** on `CHHORNGL/Project_Assignment`.
2. Include as much detail as possible:
   - Affected endpoint, component, or file path
   - Step-by-step reproduction instructions (or minimal proof-of-concept)
   - Expected impact and affected user roles (Farmer, Expert, Admin, Anonymous)
   - Suggested remediation, if any

### Response Targets

- **Initial acknowledgment:** Within 48 hours
- **Triage & severity assessment:** Within 5 business days
- **Fix & coordinated disclosure:** Prioritized by severity (`Critical` / `High` patched first on a private branch)

---

## Security Architecture & Controls

AgriSystem implements defense-in-depth protections documented across the repository:

- **Sessions & CSRF:** Server-backed Redis opaque sessions with idle/absolute expiration, CSRF validation, and per-device session revocation — see [Session Security](docs/session_security.md).
- **Authentication:** `pbkdf2:sha256` / `scrypt` password hashing, Google OAuth 2.0, WebAuthn biometric Passkeys, and email OTP 2FA — see [Password Hashing](docs/password_hashing.md).
- **HTTP Security Headers:** Strict Content-Security-Policy (CSP), HSTS, `Accept-CH` Client Hints, explicit CORS origin allowlists, and Gunicorn banner masking — see [Security Headers](docs/security_headers.md).
- **Rate Limiting:** Tiered Redis-backed budgets for global, auth, recovery, and expensive endpoints — see [Rate Limiting](docs/rate_limiting.md).
- **Input & Upload Validation:** Schema validation, filename sanitization, MIME verification, and `16 MiB` request limits — see [Input Validation](docs/input_validation.md).
- **Payments & Secrets Hygiene:** Payment credentials (`KHQRPAY_SECRET_KEY`, `KHQRPAY_WEBHOOK_SECRET`, `PAYPAL_SECRET`) and AI tokens (`HF_TOKEN`) remain strictly server-side; KHQRPay webhooks verify HMAC signatures over raw request bytes with replay and timestamp tolerance checks.
- **Auditing & Supply Chain:** Structured audit logging with secret redaction ([Logging & Auditing](docs/logging_and_auditing.md)), pinned lockfiles (`backend/requirements.lock`, `frontend/package-lock.json`), Dependabot updates, and automated CI checks ([Dependency Management](docs/dependency_management.md)).
