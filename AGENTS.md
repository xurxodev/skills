# Instructions for this repository

`plugins/*/skills/create-*-smoke-test/` is generated from `src/smoke-test/`. Edit the source and run
`yarn build`.

Before committing, run `yarn build:check` and `yarn typecheck`.

After touching `.claude-plugin/` or a plugin's `plugin.json`, run `claude plugin validate . --strict`, and for each plugin
`claude plugin validate ./plugins/<plugin> --profile directory`.

After changing what a skill does or when it triggers, run `yarn evals`
(uses plan quota, about a minute) and report the result.

A real failure of a skill becomes an eval case.

There is one plugin per platform, `xurxodev-web-skills` and `xurxodev-android-skills`, each in its own folder
`plugins/<plugin>/` with `.claude-plugin/plugin.json`, a README, a copy of `LICENSE` and its `skills/`.
A new skill goes into the plugin of its platform. The marketplace lists each plugin by its folder.

Installed plugins only update when their `version` changes. The version lives only in
`plugins/<plugin>/.claude-plugin/plugin.json`, never in the marketplace. Both plugins share the
number: to publish a change to a skill, raise both (patch for a fix, minor for new behaviour, major
when a user has to do something), then create one GitHub release `vX.Y.Z` whose notes say which
platform changed. Moving files without changing what a skill does is not a change: don't raise the version.
