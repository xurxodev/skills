<!-- AUTO-GENERATED from src/smoke-test/. Do not edit: change the source and run yarn build -->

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
  on X, after a refactor, after a dependency upgrade). Name only what its flows
  actually check, not what the app does or what you left out. The phrases the user would
  actually say, in their language too, and `smoke-test-<app>`, with no `/` or `$`:
  each agent invokes skills its own way.>
---

# Smoke test: <app>

<Two or three sentences: what it proves, where it runs, and what it does not
replace (a manual pass on the real target, a run with the real third party).>

## Run it

<The command as the agent in use invokes it, for example `/smoke-test-<app> [options]`
in Claude Code or `$smoke-test-<app> [options]` in Codex.>

- `--quick`: critical flows and the ones the change touches (default).
- `--full`: every flow in references/flows.md.
- `--steps <list>`: only these flows.
- `--base <branch>`: what to compare failures against (default: the main branch).
- `--no-writes`: skip flows that write or change configuration; report them as not tested.
- `--keep`: skip the cleanup, for manual inspection.

## Before the first action

Run `scripts/preflight.sh` (or the equivalent). It must:
1. refuse any target outside the allow-list;
2. record versions: app build, backend, commit, uncommitted changes;
3. save the baseline of everything the run may change, and check it equals the live state before accepting it (a baseline taken while another run has changed it would be restored later as if it were the original);
4. take a lock when the run changes state shared with others (a server, a configuration, a device) and refuse to start if it is held: two runs at once corrupt each other's baseline;
5. start log and evidence capture into the run folder;
6. check again, without writing anything, why each left-out flow was left out.

Every command in `SKILL.md` works as written from a new shell: tools it calls are on the
PATH or called by full path, every device command names the device when two can run, and
the scripts remember the current run folder instead of relying on an exported variable.
What earlier runs left behind (pending deletions, permanent records) is listed apart from
what this run left.

Say where each step's output goes (the run folder) and which steps can take longer than a
tool call allows (build, full tier, cleanup): run those in the background.

## The change under test

On every run, before driving the app:
1. read what changed against `--base` (the diff, or the lockfile for an upgrade);
2. map each changed behaviour to the flows in references/flows.md and add those to the run;
3. for a behaviour with no flow, check it once if that stays within the agreed
   environment and data; if not, report it as not covered.

Before driving the app, write the map to a file: a row per changed behaviour, with the
flow that proves it, or why none does. The runner takes this file as a required argument
and copies it into `report.md`. It never writes the map itself and holds none for any
particular change. Without the argument it stops before driving the app. Don't write the
map into the skill.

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

A flow left out keeps its row in references/flows.md, with the reason and how to check
that it still holds. Don't fix either in a script: another instance, account or change can
make the reason false. When it no longer holds, run the flow, or if it was never built,
report that it can run now.

Then the standing gaps: behaviours that matter and no flow can prove, as the user
accepted them.

## Evidence

The driving snippets and scripts save each step's evidence to the run folder
themselves. Never retype it, copy it from another step or rebuild it afterwards.
A step whose evidence was not saved is reported as not proven, not as passed.

## When a step fails

Classify it before reporting: skill bug, flaky (retry once), pre-existing (fails
on --base too), regression, or environment.

Running a flow against `--base` writes its own files (`<id>-base.*`) and never replaces
the result or evidence of the build under test.

## Leaving it clean

Run `scripts/cleanup.sh`, also after an abort: delete only what the run created,
including what the app creates on its own while doing it (uploaded files, history
entries, generated documents), then check it is gone. What the design accepted as
permanent is reused or bounded as agreed, and listed in the report. Restore configuration from the baseline and diff it (must be identical), restore
any setting the run changed, stop log capture.

What a run needs only to execute goes too: clones of the repo, build outputs,
installable packages and copies of credential files. The run folder keeps the report and
the evidence. A build that later runs can reuse, such as the base branch's, is stored
once outside the run folders, named by its commit, and replaces the previous one.

Cleanup proves what it says. After stopping or deleting something, check it is gone
(the process has exited, the port is free, the record is not found), and exit with an
error naming what is left. A script that prints "clean" without looking hides its own
bugs. Record the ID of the process that is really running, not of a shell or wrapper
that launched it, and never stop a process the run did not start.

## Report

`<run-folder>/report.md`, written by a script from the run's results (an agent retyping it
loses rows): build and environment, verdict, a row per flow with
evidence links, the map from the change to the flows, regressions, pre-existing findings, not tested and why (every flow of the tier that did not run is listed, with the reason),
configuration changed and restored, suggested fixes to this skill.

It ends with the checks made only for this change that are worth keeping, because
the behaviour has to go on working. Add them to references/flows.md when the user
asks, and run each one once.

## Never

- Run outside the allow-list or against production.
- Print or save credentials, or dump a file that holds them.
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
