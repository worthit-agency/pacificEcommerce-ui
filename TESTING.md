# Testing

- **Framework:** Vitest 5 + jsdom + Testing Library (`@testing-library/react`, `user-event`, `jest-dom`).
- **Run:** `npm test` (one-shot `vitest run`). CI: `.github/workflows/test.yml` runs `npm test` and `npm run build`.
- **Layers today:** component tests only. No integration or E2E layer yet; Playwright against staging is the planned E2E layer (see Worth It standards, section 5).
- **Where:** next to the component, `Name.test.tsx`; regressions as `Name.regression-N.test.tsx` with a header comment naming the issue and report.
- **Conventions:** import from `vitest` explicitly (no globals); render inside `MemoryRouter` when a component uses routing; query by role and accessible name; assert visible state, not implementation calls.
- **Setup:** `src/test/setup.ts` loads jest-dom matchers and cleans up after each test. Config in `vitest.config.ts` (aliases `@` to `src`).
- **Mock only external services** (HTTP at the boundary); never real credentials in tests.
- **Known gap:** `npm run lint` already reports 281 problems unrelated to tests, so CI does not run it yet.
