# Instructions for this repository

`skills/create-*-smoke-test/` is generated from `src/smoke-test/`. Edit the source and run
`yarn build`.

Before committing, run `yarn build:check` and `yarn typecheck`.

After touching `.claude-plugin/`, run `claude plugin validate . --strict`.

After changing what a skill does or when it triggers, run `yarn evals`
(uses plan quota, about a minute) and report the result.

A real failure of a skill becomes an eval case.

There is one plugin per platform, `web-skills` and `android-skills`. A new skill goes into
the plugin of its platform.

Installed plugins only update when their `version` in `.claude-plugin/marketplace.json`
changes. Both plugins share the number: to publish a change to a skill, raise both (patch for
a fix, minor for new behaviour, major when a user has to do something), then create one
GitHub release `vX.Y.Z` whose notes say which platform changed.
