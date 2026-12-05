# Contributing to AgriSystem

Thank you for contributing to **AgriSystem**! This guide covers our local development workflow, coding standards, testing requirements, and pull request process.

---

## Code of Conduct

All contributors are expected to follow our [Code of Conduct](CODE_OF_CONDUCT.md). Please keep reviews, issues, and discussions constructive and welcoming.

---

## Development Workflow

We use **feature branches and Pull Requests** for all changes — do not push directly to `main`.

1. **Sync `main` and create a descriptive branch:**
   ```bash
   git checkout main
   git pull --ff-only
   git checkout -b feat/short-description
   ```
   Recommended branch prefixes:
   - `feat/<name>` — New user-facing or API capability
   - `fix/<name>` — Bug fix or regression patch
   - `style/<name>` — UI/UX redesign or styling refinement
   - `refactor/<name>` — Internal code cleanup with no behavior change
   - `docs/<name>` — Documentation or GitHub metadata updates
   - `chore/<name>` — Dependencies, CI, or tooling maintenance

2. **Make focused, incremental commits:**
   Use concise, imperative commit messages (Conventional Commits style preferred):
   ```text
   feat(farmer): add bilingual severity filter to disease atlas
   fix(payments): verify late KHQRPay webhook completion safely
   docs(readme): refresh architecture and environment guide
   ```

3. **Run local quality gates** (see [Testing & Verification](#testing--verification) below).

4. **Open a Pull Request** targeting `main` and complete the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md). Ensure both CI jobs (`Audit Python Backend` and `Audit Frontend (React)`) pass before merging.

---

## Local Setup

### Prerequisites

- **Docker workflow (fastest):** Docker Engine & Docker Compose
- **Manual workflow:** Python `3.11+`, Node.js `22+`, PostgreSQL `15+`, and optional Redis `7` / Flutter (Dart `^3.12`)

### Quick Start

```bash
# 1. Configure local environment variables
cp .env.example .env

# 2. Backend virtual environment
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.lock

# 3. Frontend dependencies & production bundle build
cd frontend && npm ci && npm run build && cd ..
```

See the full setup and database seeding steps in [README.md](README.md#getting-started).

---

## Testing & Verification

Run the checks that cover your changes before opening a PR:

```bash
# Backend unit & integration tests
.venv/bin/python -m unittest discover -s backend/tests -v

# Backend dependency tree & lockfile parity
.venv/bin/python -m pip check
.venv/bin/python scripts/audit_dependencies.py --check-lockfile --strict --python-only

# Frontend TypeScript check (tsc --noEmit) & Vite builds
cd frontend && npm run build && cd ..

# Frontend contract & regression tests
node --test frontend/tests/*.cjs frontend/tests/*.mjs

# Mobile Flutter tests (when modifying mobile/)
cd mobile && flutter test
```

---

## Architecture & Coding Standards

- **English & Khmer Bilingual Parity:** Keep user-facing UI labels, validation messages, and empty states translated cleanly in both **English (`en`)** and **Khmer (`km`)** without truncation or overflow.
- **Responsive Design:** Verify UI updates on both desktop (`1440×900`) and mobile (`390×844`) viewports with zero horizontal overflow and safe-area compliance.
- **Isolated AI Boundary:** Never load ML model weights directly inside Flask web workers. All inference routes through `AI_PROVIDER=own-ai` (`HF_INFERENCE_URL`). Keep **Agri AI Copilot** (`/assistant/ask`) distinct from **Ask Agricultural Expert** (`/farmer/chat`).
- **Secrets & Configuration:** Never commit `.env`, real credentials, tokens, or payment secrets. Whenever you introduce a new environment variable, document a safe placeholder in [`.env.example`](.env.example).
- **Dependency Pinning:** If you edit `backend/requirements.txt`, update `backend/requirements.lock` in the same PR and confirm `scripts/audit_dependencies.py --check-lockfile --strict` passes.
- **Database Migrations:** Schema changes in `backend/app/models/` must include an Alembic migration under `backend/migrations/versions/` tested with `flask --app backend/run.py db upgrade`.

---

## Reporting Bugs & Security Issues

- For bugs or feature proposals, use our structured [GitHub Issue Templates](https://github.com/CHHORNGL/Project_Assignment/issues/new/choose).
- For security vulnerabilities, follow [SECURITY.md](SECURITY.md) — **do not** disclose privately sensitive issues in public threads.
