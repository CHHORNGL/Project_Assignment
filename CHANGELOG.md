# Changelog

All notable changes to **AgriSystem** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

---

## [1.0.0] - 2026-12-06

First formal production release of **AgriSystem** ([agricultureexp.com](https://www.agricultureexp.com)) — a bilingual (**English** / **Khmer**) agricultural expert and crop disease diagnosis platform spanning Flask, React + TypeScript, Flutter, PostgreSQL (Neon), Redis, and isolated LoRA AI inference.

### Added
- **Rule-Based Crop Disease Diagnosis Engine:** Weighted differential scoring across 8 seeded crops (*Rice, Potato, Tomato, Cucumber, Chili Pepper, Banana, Corn, Cassava*), 4-step Guided Diagnosis Wizard, Classic diagnosis mode, searchable Disease Atlas, Diagnosis History, and structured Diagnosis Result reports.
- **KHQRPay Billing & Webhooks:** Full server-side **KHQRPay** REST API payment creation with idempotency keys, constant-time HMAC webhook verification on raw request bytes, late-payment reconciliation, test suite, and redesigned fintech KHQR checkout UI (alongside Bakong KHQR fallback and PayPal).
- **Weather Intelligence Module:** Dual-provider **Open-Meteo** + **MET Norway** resilience, Windy interactive radar embeds, agricultural risk thresholds (storm wind, heavy rain, heat stress, spray-drift windows), and multi-tier Redis/memory caching.
- **Account & Session UX:** Interactive HTML5 `<canvas>` avatar cropper (pan, zoom, `90°` rotation, `512×512` export), WebAuthn biometric Passkeys, Google OAuth 2.0, email OTP 2FA, and hardware model + city/country geolocation on active device sessions.
- **Cloud Production Infrastructure:** Render Infrastructure-as-Code Blueprint (`render.yaml`) with Neon Serverless PostgreSQL (pooled runtime + unpooled migration URLs), Render Key Value (Redis), Gunicorn `gthread` (`2×6`) concurrency, and persistent upload disk seeding.
- **GitHub Community & Release Standards:** Added `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `LICENSE` (MIT), `CHANGELOG.md`, `.github/release.yml`, PR template, YAML Issue Forms, CI concurrency controls, and standardized repository labels ([#86](https://github.com/CHHORNGL/Project_Assignment/pull/86)).

### Changed
- **Farmer Workspace Monochrome Redesign:** Delivered a cohesive, mobile-first editorial UI across every farmer screen — Home & Weather card ([#74](https://github.com/CHHORNGL/Project_Assignment/pull/74)), top navigation bar & mobile bottom dock ([#75](https://github.com/CHHORNGL/Project_Assignment/pull/75)), 4-step Diagnosis Wizard & Classic form ([#76](https://github.com/CHHORNGL/Project_Assignment/pull/76)), Ask AI chat studio ([#77](https://github.com/CHHORNGL/Project_Assignment/pull/77)), Diagnosis History ([#78](https://github.com/CHHORNGL/Project_Assignment/pull/78)), Profile/Preferences/Devices account suite ([#79](https://github.com/CHHORNGL/Project_Assignment/pull/79)), and Disease Atlas & Diagnosis Result pages ([#80](https://github.com/CHHORNGL/Project_Assignment/pull/80)).
- **Clear AI & Expert Separation:** Routed **Agri AI Copilot** (`/assistant/ask`) cleanly to the platform assistant while keeping **Ask Agricultural Expert** (`/farmer/chat`) dedicated to agronomy consultations, and wired the full curated dataset and crop catalog into the AI expert service.
- **PWA Asset Freshness:** Switched Service Worker handling to network-first with SHA-256 cache busting for compiled React bundles.
- **Landing 3D Showcase:** Upgraded interactive Three.js stage with theme-adaptive lighting and borderless layout.

### Fixed
- Hardened Google OAuth ID token parsing, expired token filtering, and human-readable login method labels.
- Tuned API-only KHQRPay status verification and mobile redirect reconciliation.
- Fixed Docker build context (`.dockerignore`) to ensure trained AI datasets, crop catalog, and bundled uploads ship cleanly to Render.
- Resolved mobile viewport responsiveness and overflow across farmer routes and diagnosis wizard screens.

### Removed
- Removed deprecated Google Gemini TTS / Voice (Listen) personal API key settings section in favor of server-side `/farmer/api/tts` with optional `KHMER_TTS_API_URL` and fallback synthesis ([#73](https://github.com/CHHORNGL/Project_Assignment/pull/73)).

### Security
- Server-backed Redis opaque sessions (`Flask-Session`), tiered Redis rate limits (`Flask-Limiter`), strict CSP/HSTS/CORS headers, CSRF enforcement, audit logging with secret redaction, pinned lockfiles, and automated CI checks (`237` backend `unittest` + `58` frontend regression tests).

[Unreleased]: https://github.com/CHHORNGL/Project_Assignment/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/CHHORNGL/Project_Assignment/releases/tag/v1.0.0
