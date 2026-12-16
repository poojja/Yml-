# QA pipeline practice — test stages owned by QA/SDET

## Run locally
```bash
npm ci
npx playwright install chromium
npm start                 # terminal 1: demo app on http://localhost:3000
npm run test:smoke        # terminal 2
npm run test:api
npm run test:regression
npm run test:quarantine
npm run test:summary      # passed / failed / flaky table
npm run report            # open HTML report
k6 run perf/smoke.js      # needs k6 installed
```

## Run in GitHub
1. Push this folder to a new GitHub repo.
2. Open a PR  -> only `PR smoke` runs.
3. Merge to main -> DEV API -> STAGING regression (2 shards) + quarantine (non-blocking) + k6 -> Release quality gate.
4. Replace `@your-org/qa-team` in `.github/CODEOWNERS`, then enable "Require review from Code Owners" on `main`.

## Tag rules
| Tag | Runs in | Blocks release? |
|---|---|---|
| `@smoke` | every PR, prod smoke | yes |
| `@api` | DEV | yes |
| `@regression` | STAGING (sharded) | yes |
| `@critical` | wherever it is tagged | always |
| `@quarantine` | separate job | **no** — needs owner + fix-by date |

## Point at a real environment
In `.github/workflows/pipeline.yml`, set `base_url: https://your-env` and `start_local_app: false`.
Store tokens as repo secrets (e.g. `API_TOKEN`); they reach tests as `process.env.API_TOKEN`.
