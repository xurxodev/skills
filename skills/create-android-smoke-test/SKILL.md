---
name: create-android-smoke-test
description: Create a smoke-test skill tailored to your Android app, then prove it works by running it against the real app until it passes on its own. The result is a command you run on every pull request, refactor or dependency upgrade to check the running app still does what matters. Use when the user wants to create, build or design a smoke test, an end-to-end check or a verification skill for an Android app, a PR, a refactor or an upgrade, including on an emulator. Triggers on "create a smoke test", "smoke test this PR", "verify this upgrade on the emulator", "make a skill that checks the app on every PR", and `/create-android-smoke-test`.
---

<!-- AUTO-GENERATED from src/smoke-test/. Do not edit: change the source and run yarn build -->

# Create Smoke Test

This skill writes another skill: a smoke test for one app, such as `/smoke-test-<app>`. It is done when that skill passes against the real app in a session that knows nothing about how it was written.

Unit tests, the type checker and the build can all pass while the running app is broken. A smoke test drives the app through its real interface and checks the few things it must never get wrong. It is most useful after a refactor, a dependency or tooling upgrade, or a pull request that touches a flow users depend on.

## Platform

How to drive the app and what counts as proof is in [references/platform.md](references/platform.md). Read it before phase 0. It also says which repos this skill is for.

## Principles

These shape every decision below and every skill this one writes.

1. **Choose flows by risk, not by screen.** Test what the change touches, and the few things the app must never get wrong: the flows that, if broken, make it useless or lose someone's data or money. Not every screen once.
2. **Real interface, real environment, never production.** Drive the app as a user would, against a local or dev instance on an allow-list.
3. **Proof beyond the screen.** A screenshot shows the surface. A step that claims a request was sent or a value was stored checks the request, the log or the backend.
4. **Doubles only at the boundary.** Third-party apps and services the test can't use for real get a fake that logs what it receives and returns. Nothing inside the app is faked.
5. **Leave it as you found it.** Save the state before the first action, change one thing at a time, restore it, and check the restore.
6. **A failure is not yet a regression.** Before reporting a failure as caused by the change, check whether it also fails without the change.
7. **The first draft is wrong.** Only running it shows how. A skill is ready when it passes without the help of the session that wrote it.
8. **Report, don't fix.** The smoke test finds problems in the app. It never edits the app's code.
9. **Never print a secret.** Whatever a command prints stays in the session transcript. Don't open or dump files that hold credentials (`.env`, `local.properties`, key and config files), not even to find the key names: separators and layouts vary, and a command that cuts at the wrong one prints the value. Print only the name at the start of each line, and let scripts read the values:

   ```bash
   grep -oE '^[[:space:]]*[A-Za-z_][A-Za-z0-9_.-]*' <file>   # names only
   ```

## Phase 0. Check it can run

Before reading code, confirm in a minute that a run is possible:
- the repo is one this skill is for, and the tools the platform reference requires are available;
- the target environment answers (the app and its backend);
- you know what to compare against: the base branch for a pull request or refactor, the previous lockfile for an upgrade.

If something is missing, stop here: say what is missing and ask how to proceed. Don't start phase 1 or propose a design until it is solved or the user tells you to go on without it. Reading the whole repo and then finding there is no environment wastes the user's time.

## Phase 1. Understand

Gather what you need to propose a design. Use subagents in parallel if your agent has them.

- **The change.** The pull request or diff (`gh pr view`, `gh pr diff`), linked tickets, acceptance criteria. Which flows does it touch?
- **What already says what must work.** QA or release checklists, upgrade validation lists, specs (for example `openspec/specs/`), acceptance tests. Read every one that exists before proposing flows, not only the first that looks enough: a checklist or a change proposal can leave out what the specs require. The produced skill reads them at run time and does not copy them.
- **The app.** Stack, main screens and flows, the backend it talks to, accounts and test data.
- **External systems.** Third-party apps and services it calls. The platform reference says how to detect them.
- **Existing skills.** Smoke tests for this app or similar ones in the user's skills directories and plugins. Reuse what works.

## Phase 2. Propose the design and agree it

Don't interview the user from a blank page. Propose a design with a default for every decision, built from phase 1, and ask only about what you could not infer. Use a structured question tool if your agent has one.

The environment answering (phase 0) is not enough: each flow also needs its data. Before proposing, look on that instance, without writing anything, for what every flow needs: the fields and configuration it uses, an account allowed to do it, a record it can touch. Mark in the proposal each flow that can't run, with what is missing and the choices: create the data, use another account or instance, or leave the flow out. Finding it out while building, after the approval, is too late.

The proposal covers:
1. **Flows, in two tiers.**
   - *Quick*: the critical flows, plus the ones the change under test touches, chosen again on every run. Target a few minutes.
   - *Full*: adds the rest of the important flows, and opens every main section of the app once, so that damage outside the change shows up.
   For each flow: what to do, what to assert, and where the proof comes from.
   Add a **coverage map**: every behaviour the change touches, with the flow that proves it. A behaviour with no flow is a gap the user has to accept by name, not a line to discover later under "not tested".
2. **Environment and data.** Which instance, which test data, which accounts are off-limits, what counts as production. List what a run creates and how the cleanup removes each kind. For what can't be removed, say how its growth is bounded (for example one record reused by every run) and what it sets off (notifications, approvals, workflows), and have the user accept it by name.
3. **External systems.** For each one: an existing fake (where is it?), the real one in a sandbox, a new fake (separate work, needs approval), or skip and report as not tested.
4. **Execution.** The options from the platform reference, with a recommendation.
5. **Trace and home.** Where run artifacts go (outside the repo by default), and whether the tool must leave no trace in the repo at all. Where the produced skill is installed: in this project, or in the user's own skills folder for every checkout and project. Recommend one with the reason, and don't install it anywhere the user hasn't approved.
6. **Sources.** The checklists, specs and acceptance tests the flows come from, and any you found and did not read.

Get explicit approval before writing. If the user changes a default, take it without arguing.

The approval covers the execution option. If it turns out not to work and you want another one, say why and get approval again before writing or running anything with it. Announcing the switch is not asking.

## Phase 3. Write the skill

Follow [references/output-template.md](references/output-template.md). These choices make the difference between a skill that lasts and one that rots:

- **Scripts for what is deterministic.** Preflight checks, baseline capture, restore and diff, log filtering, cleanup: put them in small scripts in the produced skill's folder. Prose is for judgment. Scripts are faster, cheaper and do the same thing every run.
- **Runs from what it declares.** Every dependency is named in the produced skill, with how to check it and how to get it, and the preflight stops with that message when one is missing. The documented command must work without anything only your session or this machine happens to have: a package found in a tool's cache (such as `npx`), a variable you exported, a path you discovered and didn't write down. Ask before installing anything.
- **Flows in their own file.** Keep `SKILL.md` short and the flow table in `references/flows.md`, so the skill can grow without filling the context.
- **Made for the next change, not only this one.** The produced skill reads the diff on every run and chooses what to check from it. `references/flows.md` holds what must keep working; what one change touches goes in that run's report.
- **Evidence written by the tooling.** The step that drives the app also saves its requests, logs and backend reads to the run folder. Evidence that an agent retypes, copies from another step or rebuilds afterwards proves nothing.
- **Data that can fail.** For each assertion, ask what the run would show if the behaviour were broken. If a broken lookup, filter or sort would still return the expected record (it is the only one, the newest or the first), create the other records that make the difference visible.
- **A log of its own fixes.** A dated list of what was corrected and why, at the end of `SKILL.md`. It explains odd steps to the next person and shows when the skill last matched the app.

If this skill ships a helper script in `scripts/`, copy it into the produced skill's `scripts/` before driving the app, and drive the app with it from the first action. Don't write a second script that does the same job: if the copy falls short, extend it.

## Phase 4. Run and correct

Run the produced skill against the real environment, quick tier first. Classify every failure before acting on it:

| Kind | How you know | What to do |
|---|---|---|
| **Skill bug** | Wrong selector, label, wait, order or assumption | Fix the skill, log the fix, rerun from that step |
| **Flaky** | Passes on an immediate retry | Retry once. If it passes, fix the wait or the condition, and log it |
| **Pre-existing** | Also fails on the base branch or previous version | Report it as not caused by the change |
| **Regression** | Fails with the change and passes without it | Report it with steps to reproduce. Don't fix the app |
| **Environment** | Server down, tool hung, data missing, state left by an earlier install | Fix the environment or ask, and note it. A crash on an app installed over old data is reproduced on a clean install before it is reported as a finding |

Comparing with the base is what makes the verdict trustworthy. Do it for every failure that isn't clearly a skill bug. Write the base run's results and evidence under their own names, so they never replace those of the build under test.

Save evidence for every step, but don't read every screenshot back into the context. Read them when a step fails or when the assertion is visual. Logs and requests are cheaper proof.

Then run the full tier. Every flow in it has to be built and run: a row that says "not automated" is a gap to agree with the user, not a flow. Expect two to four rounds of corrections.

## Phase 5. Prove it stands alone

The session that wrote the skill knows things the skill doesn't say. Before calling it done:
- run it in a fresh context (a new session, or a subagent that gets only the skill and the target), from the start, as a user would invoke it: with the command exactly as `SKILL.md` writes it. Don't hand it paths, variables or hints. A run that needed any of them is not clean. A fresh context on your machine can still inherit caches and approved commands, so also check that each dependency resolves the way the skill declares it;
- while it runs, don't use the same device, server or configuration from your own session: the run's baseline and cleanup assume they are untouched. Anything you need to explore waits, or uses another device and no shared state;
- it is done after **two clean runs in a row** of each tier: every step passes or is correctly classified, its evidence was saved by the skill's own tooling, cleanup left nothing behind beyond what the design accepted, and no fix to the skill was needed.

Any change to the produced skill, its scripts or its flows starts the count again. A run by the session that wrote it doesn't count, however clean. If you can't complete the runs, hand it over as **not ready**, and say which runs are missing.

Check also that it is installable and discoverable: the frontmatter parses, the name works as a command, and the description triggers on the phrases the user would say and promises only what the flows check: a feature that is left out or can't run is not in it.

## Phase 6. Hand over

Give the user:
- the `report.md` of the last run: verdict, a table per flow (result, notes, links to evidence), change-specific findings, pre-existing findings, regressions, what was not tested and why, configuration changed and restored, and fixes made to the skill;
- the command and its options (`--quick`, `--steps`, and others);
- when to run it, and when to update it: after a UI change, a fail of kind "skill bug" is the skill going stale, not the app breaking;
- optionally, the flows that are now stable and deterministic enough to become committed tests in CI. An agent-driven smoke test is for what is hard to automate. What becomes easy to automate should graduate.
