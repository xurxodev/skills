<p align="center">
  <a href="https://xurxodev.com/?ref=github-skills">
    <img alt="XurxoDev Agent Skills" src="assets/header.png" width="600">
  </a>
</p>

# XurxoDev Skills

[English](README.md) · [Español](README-es.md)

The agent skills I use on real projects. Small, readable, and built to keep you in control of what the agent does.

I've been a developer for over 20 years and I teach Clean Architecture and testing. These skills come from that work, not from a weekend experiment.

If you want to hear about new skills and how I use them on client projects, join my newsletter. It's written in Spanish:

**[Join the newsletter](https://xurxodev.com/?ref=github-skills)**

## Demo

A price above the limit gets saved. The web smoke test finds it.

https://github.com/user-attachments/assets/1dac0eba-187b-4bb7-824d-d86625df5590

## Skills

Both are meta-skills. They don't test your app: they build the skill that does. Each one reads the change and the app, proposes which flows matter most, and agrees the design with you. Then it writes the skill and runs it against your real environment. When something fails, it checks whether the failure also happens without your change. It's done when the skill passes twice in a row in a session that didn't write it.

What you get is a slash command such as `/smoke-test-<app>` that you can run whenever you want to check a change.

There is one plugin per platform. Install the one you need; new skills for that platform will arrive in the same plugin.

| Plugin | Skills today |
|---|---|
| `xurxodev-web-skills` | `create-web-smoke-test` |
| `xurxodev-android-skills` | `create-android-smoke-test` |

In Claude Code the plugin doesn't update itself by default (see [Updating](#updating)). With [skills.sh](https://skills.sh), for other agents, you get an editable copy that you update by hand and need Node 22.20 or later.

```bash
claude plugin marketplace add xurxodev/skills
```

The only official source of these skills is [`xurxodev/skills`](https://github.com/xurxodev/skills). Install them with the exact commands below, not from a search or a ranking: a copy with a similar name isn't mine.

### Web apps: `create-web-smoke-test`

```bash
claude plugin install xurxodev-web-skills@xurxodev
# other agents
npx skills@latest add xurxodev/skills --skill create-web-smoke-test
```

Needs the `gh` CLI and a browser MCP (Playwright MCP or Chrome DevTools MCP).

### Android apps: `create-android-smoke-test`

https://github.com/user-attachments/assets/92652137-129c-4344-bef5-d8ff5d8f332d



```bash
claude plugin install xurxodev-android-skills@xurxodev
# other agents
npx skills@latest add xurxodev/skills --skill create-android-smoke-test
```

Needs the `gh` CLI, the `android` CLI, `adb`, `python3` and an emulator.

### First run

Open a new session in your app's repository and run the skill you installed:

| Agent | Web | Android |
|---|---|---|
| Claude Code | `/create-web-smoke-test` | `/create-android-smoke-test` |
| Codex | `$create-web-smoke-test` | `$create-android-smoke-test` |

It proposes a design and waits for your approval before writing anything. The result is a new skill for your app. Run it whenever you want to check a change (a pull request, a refactor or a dependency upgrade): `/smoke-test-<app>` in Claude Code, `$smoke-test-<app>` in Codex.

## Example report

From a real run on [`android/architecture-samples`](https://github.com/android/architecture-samples), Google's to-do app, on a branch that lets you save a task without a description. Trimmed, and translated from Spanish.

> **Verdict:** pass
>
> **What the change touches**
>
> | Change | Flow |
> |---|---|
> | Create a task with a title and an empty description | Q1 |
> | Remove the description when editing, keeping ID and state | Q2 |
> | Keep the title validation when creating and editing | Q3, Q4 |
> | Keep saving with both fields | Q2, Q4 |
>
> **Flows**
>
> | Flow | With the change | On `main` |
> |---|---|---|
> | Q1 | pass | previous behaviour confirmed |
> | Q2 | pass | previous behaviour confirmed |
> | Q3 | pass | not run |
> | Q4 | pass | not run |
> | F1–F3 | not in the quick tier | |
>
> Emulator restored and verified.

## Updating

Claude Code leaves auto-update off for third-party marketplaces. Turn it on in `/plugin` for the `xurxodev` marketplace, or update by hand and start a new session:

```bash
claude plugin marketplace update xurxodev
claude plugin update xurxodev-web-skills@xurxodev      # or xurxodev-android-skills@xurxodev
```

## Repository layout

Each plugin lives in `plugins/<plugin>/`, with its own `plugin.json` and a `skills/` folder where each subfolder is one skill.

The two smoke-test skills are generated from `src/smoke-test/`, which holds the shared text and one folder per platform. Edit the source, never the generated files: run `yarn build` after a change, and `yarn build:check` to confirm they match.

After cloning, run `nvm use`, `corepack enable` and `yarn install`, and enable the pre-push check once: `git config core.hooksPath .githooks`.

## Contributing

Ideas and bug reports are welcome. Pull requests are not. Read [SCOPE.md](SCOPE.md) before opening an issue.

## License

[MIT](LICENSE)
