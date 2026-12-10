# Instructions for this repository

`skills/create-*-smoke-test/` is generated from `src/smoke-test/`. Edit the source and run
`yarn build`.

Before committing, run `yarn build:check` and `yarn typecheck`.

After touching `.claude-plugin/`, run `claude plugin validate . --strict`.

After changing what a skill does or when it triggers, run `evals/run.sh --max-cost-usd 1.6`
(uses plan quota, about a minute) and report the result.

A real failure of a skill becomes an eval case.
