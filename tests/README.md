# Testing the site and assessment

Use Node 24 (the CI version). From the repository root:

```sh
npm ci
npx playwright install chromium --only-shell
npm run test:all
```

The browser installation is only needed for Playwright. No Supabase account,
database connection, SMTP provider, Docker installation or `.env` file is needed.

| Command | Runs |
| --- | --- |
| `npm run test:unit` | Pure rules, validation, session transitions, site settings and article metadata |
| `npm run test:watch` | Unit tests on changes; press Ctrl+C to stop |
| `npm run test:integration` | Complete assessment scenarios, API requests and SQL migrations |
| `npm test` | Both Node suites, without instrumentation |
| `npm run test:coverage` | Both Node suites, with per-file coverage gates |
| `npm run test:e2e` | Isolated Astro build and all Chromium tests |
| `npm run test:regression` | Browser tests tagged `@regression` |
| `npm run test:all` | Astro type check, coverage, isolated build and browser tests |
| `npx playwright show-report` | Open the latest HTML browser report |

Run just one case or file during development:

```sh
node --test --test-name-pattern="T-06" tests/integration/assessment/lifecycle.test.ts
node --test tests/unit/assessment/scoring.test.ts
npm run test:e2e -- --grep "B2-1"
```

## Choosing the right layer

- `unit/<domain>/*.test.ts`: exercise one public behavior per test with
  `node:test` and `node:assert/strict`. Arrange inputs, call the function, assert
  observable results. Use fixed seeds and timestamps. Cover both sides of
  thresholds and invalid input. Do not expose private functions for tests.
- `integration/<domain>/*.test.ts`: exercise real boundaries. The HTTP helper
  calls the same handler as the Edge Function. Each test owns its store. PGlite
  runs the checked-in SQL migrations in a fresh in-memory PostgreSQL instance,
  including roles, RPC grants and the pilot views. This does not test the hosted
  Supabase gateway, PostgREST configuration or deployed secrets.
- `e2e/<domain>/*.spec.ts`: exercise the built site with real browser events.
  Prefer role/label locators, observable transitions and Playwright assertions.
  Avoid fixed sleeps. Test the visible behavior of Astro components and DOM
  controllers here. Use network interception only for scenarios such as a
  lost acknowledgement or failed audio download.
- `fixtures/` contains independent expected answers and official examples.
  `helpers/` contains reusable clients and stores. `support/` owns runner,
  preview and coverage setup. Never import fixtures or answer keys into client code.

### Specification and regressions

T-01–T-14 are complete workflows in `integration/assessment/lifecycle.test.ts`.
T-15–T-20 are in `unit/assessment/scoring.test.ts`. Keep the IDs from §9.5 of
the v2 specification when editing fixtures. Expected outputs should come from
the specification, not the implementation.

For a confirmed bug, add a failing test at the lowest layer that reproduces
it, fix the behavior and retain the test. Tag browser regressions `@regression`.
REG-001/002 cover B2-1 and B2-2 mouse selection, REG-003 covers selection
after audio, and REG-004–008 cover outages, slow requests, lost acknowledgements,
changed retries and duplicate submissions. The concurrent API case for REG-008
also runs in the Node integration suite.

### Isolation and reports

`support/serve.mjs` builds into `.test-dist/` with a reserved example origin
and synthetic contact values. It serves that build on `127.0.0.1:4381` with
an in-memory API. Leave that port free. It neither replaces `dist/` nor
requires a running dev server. Run `npm run build` separately to publish.

`support/coverage.mjs` declares the modules and thresholds for line, branch
and function coverage. It fails on missing modules or missed targets. Add
new business logic to that list. Coverage applies to those modules only;
Astro templates, browser scripts and SQL are verified through behavior.
Read `coverage/coverage-summary.txt` or import `coverage/lcov.info`.

GitHub Actions runs these checks on pushes and pull requests, including a
separate `deno check` for the Edge Function. Browser failures retain traces
and screenshots. Download `quality-reports` from the workflow run within
14 days. Generated artifacts are ignored by Git.
