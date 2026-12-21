---
name: Skill failure
about: A skill did something wrong, or promised something it doesn't do
labels: bug
---

<!-- No secrets, account names, client names or personal paths. Describe the app generically. -->

**Skill and version**
`create-web-smoke-test` or `create-android-smoke-test`, and the commit or plugin version.

**Agent**
Claude Code or Codex, and its version.

**Where it showed up**
- [ ] Creating the skill (design, writing, cold runs)
- [ ] Running the skill it produced

**What happened**
One or two sentences, only what you can observe.

**What should have happened**
According to the text of the skill. If the skill doesn't say, that is the failure.

**Evidence**
A short excerpt of the transcript or the report. Redact secrets.

**Idea for a fix** (optional)

**Eval**
A real failure becomes an eval case. Name the case that covers it, or sketch one: the prompt, the repo it runs on and what the grader checks.
