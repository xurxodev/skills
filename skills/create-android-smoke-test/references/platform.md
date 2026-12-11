<!-- AUTO-GENERATED from src/smoke-test/. Do not edit: change the source and run yarn build -->

# Android apps

## Is this the right repo?

This skill is for Android apps. Signs in the repo: `build.gradle(.kts)` with `com.android.application`, `AndroidManifest.xml`.

If the repo shows none of them, say so before doing anything else. Another smoke-test skill may fit it better. Continue only if the user accepts that the platform part will be improvised.

How a produced smoke-test skill drives an Android app on an emulator and what it counts as evidence.

## Requirements

- The `android` CLI from Google, version 1.1 or later (`android --version`): earlier ones have no `android input` and print another layout format. If it is older, ask the user to run `android update`. If the agent has Google's `android-cli` skill, use it for installation and command details.
- `adb` from the Android SDK platform tools (on macOS usually `~/Library/Android/sdk/platform-tools/adb`).
- `python3`, for the checking helper in `scripts/screen.py`.
- A debug build of the app, so that `run-as` and the local database are reachable.

## Execution

| Option | Recommend when |
|---|---|
| **`android` CLI + adb** | Default. Read the screen with `android layout`, act with `android input`, capture with `android screen capture`, assert on logcat. No changes to the app. |
| **Committed instrumented tests** (Espresso, UI Automator) | The team wants the check in CI. Heavier to iterate. |

## Preflight additions

```bash
export ADB=~/Library/Android/sdk/platform-tools/adb
export DEV=emulator-5554
export ANDROID_SERIAL=$DEV
export RUN=~/smoke-runs/<app>/$(date +%Y%m%d-%H%M)-${LABEL:-run}; mkdir -p "$RUN"
```

1. **Device.** `$ADB -s $DEV get-state` must print `device`. If not, list the AVDs (`emulator -list-avds`) and ask the user which one to start. Don't start one yourself. Pass `--device=$DEV` to every `android` command (`android input --device=$DEV tap …`): with two emulators running, the CLI may pick the wrong one.
2. **Form factor.** If a step needs rotation or landscape, ask for a tablet AVD. Many apps lock phones to portrait and never rotate.
3. **Build under test.** Install with `$ADB install -r <apk>`, which keeps the login and data. Record `versionName` (`dumpsys package <package>`), the APK timestamp, the commit and whether the checkout has uncommitted changes. A build from an uncommitted merge must say so in the report.
4. **Server.** Read the server URL and credentials from the project's config file (for example `local.properties`) inside a script, without printing them or the file. Check the server answers before starting. If it is on a private network, ask the user to connect.
5. **Baseline.** Save any server-side configuration the run may change to `$RUN/<name>-before.json`.
6. **Logs.** Clear them with `$ADB logcat -c`, then keep a capture running in the background: `$ADB logcat -v time > "$RUN/logcat.txt"`.

Never read config values with shell positional parameters (`$1`, `$2`) inside a skill: some skill loaders substitute them, even inside `awk`. Pass the key as a named variable.

## Comparing with the base

To tell a regression from a pre-existing failure, install the base build (the previous release, or an APK built from the base branch) and run the failing step there. Keep both APKs in the run folder. If the two builds share the package name, reinstalling replaces one with the other: note that the app data may carry over, and wipe it only with the user's approval.

## Driving the app

- **Act with `android input`**: `tap`, `text`, `scroll`, `swipe` and `key`, with selectors such as `text=Save` or `id=submit`. Use it even where other guides, including the `android-cli` skill, say `adb shell input`. `--wait=<ms>` waits for the target, `scroll --until=<selector>` looks further down a list, and `text` replaces what the field holds. It exits with an error when nothing or too much matches: narrow the selector (`text=/^Save$/`) before reaching for `--match=first`.
- **Check with the helper**, `scripts/screen.py`: `read` prints the screen compactly, `wait` proves something shows up, and `absent` proves it does not (it fails if the screen can't be read). `android input` can't do the last two.
- **Keep the evidence.** The helper logs what it saw. Send the output of each action to the same log, and chain with `&&` so a missed one stops the step:
  ```bash
  set -o pipefail
  S=<produced-skill-dir>/scripts/screen.py
  android input --device=$DEV tap --wait=5000 'text=Save' | tee -a "$RUN/Q1.log" && python3 $S Q1 wait "Saved"
  ```
  Wrap app-specific sequences (open a form, go home) in scripts that do the same.
- **Typing.** Some fields (dates, masked inputs) drop characters: read the field back and fix what's missing.
- **Controls no selector reaches** (unlabelled icons, some dropdown options): take `android screen capture --annotate`, look at it, turn the label number into coordinates with `android screen resolve --screenshot=<png> --string='tap #7'`, and tap them with `adb shell input`. Never write fixed coordinates into the skill.
- **Rotation.** `settings put system accelerometer_rotation 0`, then `user_rotation 1` (landscape) or `0` (portrait). Some emulators revert it after an app restart: set it right before each rotation step and read it back with `dumpsys window displays` (`mCurrentRotation`). Restore it in the cleanup.
- **Local data.** On a debug build, read the app's database with `adb exec-out run-as <package> cat databases/<db>.db > "$RUN/app.db"` and query it with `sqlite3`. Useful to tell local records from server-only ones.
- **Configuration read at login.** Many apps only load remote configuration at login. After changing it, log out and in again, then check the log for the new values before continuing.

## External apps called through intents

If the app hands work to another app through intents (biometrics, payments, scanners, document capture), the smoke test can't depend on the real one.

### Detect them (phase 1)

Look for these signals and list every external app you find:

- **`<queries>` in `AndroidManifest.xml`** (all modules and flavors). Since Android 11 an app must declare the packages or intent actions it wants to see. A `<package>` or an `<intent>` with a custom action is a strong signal.
- **Intents with custom actions** in code: `Intent("com.vendor.ACTION")`, `setPackage(...)`, `setClassName(...)`, `getLaunchIntentForPackage(...)`.
- **Results from another app**: `registerForActivityResult(...)`, `startActivityForResult(...)`, `onActivityResult(...)`, and the code that reads result extras.
- **SDKs that wrap those intents** in the Gradle dependencies (biometrics, payment, scanner or signature libraries). Read the SDK's public classes to find the actions and extras it sends.
- **Flavors.** An integration may exist only in one flavor (`src/<flavor>/`). Ask which flavor the smoke test is for.

Show the user a table and confirm it before designing:

| External app | Package | Actions | Where in the code | Flows that use it |
|---|---|---|---|---|

### Agree how to answer each one (phase 2)

For each external app, ask:
1. **A fake app already exists** (recommended if there is one). Ask for its path and package.
2. **The real app in a sandbox or test mode**, if the vendor offers one.
3. **Build a fake.** It's a separate small app, outside the app repo. It needs the user's approval and its own time: say so before starting.
4. **Skip** the flows that need it, and report them as not tested.

### When the user has a fake app

1. **Read its source** before writing any step. Find the actions it declares, the scenarios it offers (buttons or options), the extras it returns, the options that persist between calls, and its logcat tag.
2. **Map flows to scenarios.** For every flow that calls the external app, name the scenario that answers it. Flows with no matching scenario go to the user: add the scenario to the fake, or mark the flow as not tested.
3. **Check it covers every action** found in detection: `cmd package query-activities -a <action>` must list the fake.
4. **Record it in the produced skill**: a Components row (path, package, how to build it), a scenarios table per action, and the log lines to assert on.
5. **Build and install it** in the preflight if it is missing, with the user's approval.

### What a fake must do

Whether it already exists or you build one, the produced skill relies on a fake that:
- declares the same intent actions;
- shows the extras it received and one button per scenario (success, no match, cancel, error codes);
- returns the matching result and extras;
- logs every request and response under its own logcat tag, for example `REQUEST action=… extras=…` and `RESPONSE scenario=… resultCode=…`.

Preflight checks for this setup:
- the real app is **not** installed (`pm list packages <real-package>` is empty). If it is, Android shows a chooser on every call: stop and ask the user. Never uninstall it yourself;
- every action resolves to the fake: `cmd package query-activities -a <action>` lists it.

If a flow needs a response the fake can't give, add the scenario to the fake and rebuild. Don't fake it with adb. Record the change under "Skill fixes folded back".

Remind the user to remove the fake before testing on the same device with the real app.

## Evidence

- `android screen capture --device=$DEV -o "$RUN/<step>.png"` for each step. Look at the PNG yourself.
- The matching logcat lines, filtered by the app's own tags and by the fake's tag.
- Screen-open times from logcat `Displayed` lines when performance matters.
- Server state through its API for anything the step claims was synced.

## Session budget

Emulators slow down and hang in long sessions (adb and `android layout` start timing out). Keep each session under about 40 minutes of driving, and restart the emulator between groups of steps.

Order the steps to save logins and restarts: everything on the current configuration first, then each configuration change, then slow steps that wait for timeouts, then the cleanup.

## Cleanup additions

- Restore server configuration from the baseline, then fetch it and compare: it must be identical. Log out and in so the app picks it up.
- Restore rotation settings.
- Stop the logcat capture.
- Never uninstall apps or wipe app data without asking.
- Delete the records the run created, as agreed in the design, and check they are gone. Mark them with a recognisable prefix such as `Smoke` plus a run tag, and list in the report any that stay.
