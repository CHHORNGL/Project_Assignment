## Summary

<!-- Describe what this PR changes and why. Link related issues below. -->

- 

Closes #

## Type of Change

- [ ] Bug fix (`fix`)
- [ ] New feature (`feat`)
- [ ] UI / UX improvement (`style`)
- [ ] Refactoring (`refactor`)
- [ ] Documentation / GitHub hygiene (`docs`)
- [ ] CI / Dependencies / Infrastructure (`chore`)
- [ ] Security fix (`security`)

## Affected Areas

- [ ] Backend (`backend/`)
- [ ] Frontend Web / PWA (`frontend/`)
- [ ] Mobile App (`mobile/`)
- [ ] AI / Datasets (`ai/`)
- [ ] Docs / Config / CI (`docs/`, `.github/`, root)

## Testing & Verification

<!-- Check all verifications executed locally and note any extra test cases. -->

- [ ] Backend tests pass: `.venv/bin/python -m unittest discover -s backend/tests -v`
- [ ] Frontend typecheck & build pass: `cd frontend && npm run build`
- [ ] Frontend regression tests pass: `node --test frontend/tests/*.cjs frontend/tests/*.mjs`
- [ ] Dependency & lockfile checks pass (if dependencies changed)
- [ ] Mobile tests pass: `cd mobile && flutter test` (if `mobile/` changed)
- [ ] Manually verified on desktop and mobile viewports (if UI changed)

## Screenshots (UI Changes)

<!-- Remove this section if the PR has no visual changes. -->

| Desktop | Mobile |
| :---: | :---: |
| _Before / After screenshot_ | _Before / After screenshot_ |

## Checklist

- [ ] Changes are on a feature branch (not pushed directly to `main`)
- [ ] English (`en`) and Khmer (`km`) UI copy verified (if user-facing)
- [ ] No secrets, `.env` values, API keys, or sensitive data committed
- [ ] Documentation / `.env.example` / Alembic migrations updated where needed
