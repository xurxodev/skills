# XurxoDev Skills

[English](README.md) · [Español](README-es.md)

The agent skills I use on real projects. Small, readable, and built to keep you in control of what the agent does.

I've been a developer for over 20 years and I teach Clean Architecture and testing. These skills come from that work, not from a weekend experiment.

If you want to hear about new skills and how I use them on client projects, join my newsletter. It's written in Spanish:

**[Join the newsletter](https://xurxodev.com/?ref=github-skills)**

## Skills

Both are meta-skills. They don't test your app: they build the skill that does. Each one reads the change and the app, proposes which flows matter most, and agrees the design with you. Then it writes the skill and runs it against your real environment. When something fails, it checks whether the failure also happens without your change. It's done when the skill passes twice in a row in a session that didn't write it.

What you get is a slash command such as `/smoke-test-<app>` that you can run whenever you want to check a change.

Install the one for your platform. In Claude Code the plugin doesn't update itself by default (see [Updating](#updating)). With [skills.sh](https://skills.sh), for other agents, you get an editable copy that you update by hand and need Node 22.20 or later.

```bash
claude plugin marketplace add xurxodev/skills
```

The only official source of these skills is [`xurxodev/skills`](https://github.com/xurxodev/skills). Install them with the exact commands below, not from a search or a ranking: a copy with a similar name isn't mine.

### Web apps: `create-web-smoke-test`

```bash
claude plugin install web-smoke-test@xurxodev
# other agents
npx skills@latest add xurxodev/skills --skill create-web-smoke-test
```

Needs the `gh` CLI and a browser MCP (Playwright MCP or Chrome DevTools MCP).

### Android apps: `create-android-smoke-test`

```bash
claude plugin install android-smoke-test@xurxodev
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

## Updating

Claude Code leaves auto-update off for third-party marketplaces. Turn it on in `/plugin` for the `xurxodev` marketplace, or update by hand and start a new session:

```bash
claude plugin marketplace update xurxodev
claude plugin update web-smoke-test@xurxodev      # or android-smoke-test@xurxodev
```

## Repository layout

Each folder in `skills/` is one skill, written by hand unless it is generated.

The two smoke-test skills are generated from `src/smoke-test/`, which holds the shared text and one folder per platform. Edit the source, never the generated files: run `yarn build` after a change, and `yarn build:check` to confirm they match.

After cloning, run `nvm use`, `corepack enable` and `yarn install`, and enable the pre-push check once: `git config core.hooksPath .githooks`.

## Contributing

Ideas and bug reports are welcome. Pull requests are not. Read [SCOPE.md](SCOPE.md) before opening an issue.

## License

[MIT](LICENSE)
