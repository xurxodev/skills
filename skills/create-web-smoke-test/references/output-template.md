<!-- AUTO-GENERATED from src/smoke-test/. Do not edit: change the source and run ./build.sh -->

# Shape of the produced skill

A starting point, not a form to fill in. Drop what the app doesn't need, add what it does.

## Folder

```text
smoke-test-<app>/
├── SKILL.md              purpose, how to run, rules, driving tips, fixes log
├── references/
│   └── flows.md          the flow table (or a pointer to the checklist that owns it)
└── scripts/              deterministic parts: preflight, baseline, restore, cleanup, log filters
```

## SKILL.md

```markdown
---
name: smoke-test-<app>
description: <What it checks, on which environment, and when to run it (after a PR
  on X, after a refactor, after a dependency upgrade). The phrases the user would
  actually say, in their language too, and `/smoke-test-<app>`.>
---

# Smoke test: <app>

<Two or three sentences: what it proves, where it runs, and what it does not
replace (a manual pass on the real target, a run with the real third party).>

## Run it

`/smoke-test-<app> [options]`

- `--quick`: change-specific and critical flows only (default).
- `--full`: every flow in references/flows.md.
- `--steps <list>`: only these flows.
- `--base <branch>`: what to compare failures against (default: the main branch).
- `--no-writes`: skip flows that write or change configuration; report them as not tested.
- `--keep`: skip the cleanup, for manual inspection.

## Before the first action

Run `scripts/preflight.sh` (or the equivalent). It must:
1. refuse any target outside the allow-list;
2. record versions: app build, backend, commit, uncommitted changes;
3. save the baseline of everything the run may change;
4. start log and evidence capture into the run folder.

## Pieces

| Piece | Where | Notes |
|---|---|---|
| App checkout | … | |
| Backend | … | credentials file path, never the values |
| Fakes | … | how to run it, where it logs what it received |

## Driving the app

<The platform helpers and this app's quirks: how to read the screen, act, wait,
type, and the widgets that need a workaround.>

## Flows

See references/flows.md. Columns: id, tier (quick/full), flow, how to drive it,
what to assert, where the proof comes from (screen, request, log, backend).

Then the coverage map: each behaviour the change touches and the flow that proves
it, or the gap the user accepted.

## Evidence

The driving snippets and scripts save each step's evidence to the run folder
themselves. Never retype it, copy it from another step or rebuild it afterwards.
A step whose evidence was not saved is reported as not proven, not as passed.

## When a step fails

Classify it before reporting: skill bug, flaky (retry once), pre-existing (fails
on --base too), regression, or environment.

## Leaving it clean

Run `scripts/cleanup.sh`, also after an abort: delete only what the run created,
including what the app creates on its own while doing it (uploaded files, history
entries, generated documents), then check it is gone. Restore configuration from the baseline and diff it (must be identical), restore
any setting the run changed, stop log capture.

## Report

`<run-folder>/report.md`: build and environment, verdict, a row per flow with
evidence links, regressions, pre-existing findings, not tested and why,
configuration changed and restored, suggested fixes to this skill.

## Never

- Run outside the allow-list or against production.
- Print or save credentials.
- Touch data the run did not create, or leave configuration changed.
- Remove software or wipe data without asking.
- Edit the app's code.
- Edit this skill during a run unless the user asks. Report the problem and the
  suggested fix instead.
- Pass a step that asserts a request or stored value on a screenshot alone.

## Fixes log

| Date | What changed | Why |
|---|---|---|
```
