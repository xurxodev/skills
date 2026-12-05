# XurxoDev Skills

[English](README.md) · [Español](README-es.md)

The agent skills I use on real projects. Small, readable, and built to keep you in control of what the agent does.

I've been a developer for over 20 years and I teach Clean Architecture and testing. These skills come from that work, not from a weekend experiment.

If you want to hear about new skills and how I use them on client projects, join my newsletter. It's written in Spanish:

**[Join the newsletter](https://xurxodev.com/?ref=github-skills)**

## Skills

### `create-smoke-test`

A meta-skill. It doesn't test your app: it builds the skill that does.

It works with web apps (browser) and Android apps (emulator). It reads the change and the app, proposes which flows matter most, and agrees the design with you. Then it writes the skill and runs it against your real environment. When something fails, it checks whether the failure also happens without your change. It's done when the skill passes twice in a row in a session that didn't write it.

What you get is a slash command such as `/smoke-test-<app>` that you can run on every future pull request.

```text
Design a smoke test for this PR.
```

## Install

Claude Code (updates itself):

```bash
claude plugin marketplace add xurxodev/skills
claude plugin install xurxodev-skills@xurxodev
```

Other agents, through [skills.sh](https://skills.sh) (editable copy, manual updates):

```bash
npx skills@latest add xurxodev/skills
```

## Requirements

`create-smoke-test` needs the `gh` CLI for pull request context, plus:

- Web: a browser MCP (Playwright MCP or Chrome DevTools MCP).
- Android: the `android` CLI, `adb` and an emulator.

## Contributing

Ideas and bug reports are welcome. Pull requests are not. Read [SCOPE.md](SCOPE.md) before opening an issue.

## License

[MIT](LICENSE)
