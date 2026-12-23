<!-- AUTO-GENERATED from src/smoke-test/. Do not edit: change the source and run yarn build -->

# Web apps

## Is this the right repo?

This skill is for web apps. Signs in the repo: `package.json` with a dev server or frontend framework, `index.html`.

If the repo shows none of them, say so before doing anything else. Another smoke-test skill may fit it better. Continue only if the user accepts that the platform part will be improvised.

How a smoke-test skill drives a web app, and what it counts as proof.

## Execution

| Option | When it fits |
|---|---|
| **Playwright MCP** | Default for flows that are mostly UI. Stable selectors through the accessibility snapshot. |
| **Chrome DevTools MCP** | The change is about what goes over the wire: payloads, query strings, which backend version answers. It shows request bodies and the console directly. |
| **Both** | Playwright drives, DevTools watches the network. Thorough, but heavy on context. |
| **Committed specs** (Playwright, Cypress) | For flows that have become stable and the team wants in CI. Slower to iterate on. |

Check that at least one browser MCP is available, and `curl` for checking the backend directly.

Decide at design time who runs the scripts. A script run inside a browser MCP may have no access to files, Git or `require`. A script that imports Playwright on its own needs it installed as a declared dependency with its browser, not borrowed from the `npx` cache: propose where it is installed (the project, or the skill's own folder with its `package.json`) and include that in the design.

The produced `SKILL.md` runs in any agent: it names no tool or call syntax that belongs to one (`functions.exec`, `mcp__…`), and calls MCP tools by the name their server gives them. A script that runs inside the browser MCP reaches it as a file, never as text the agent reads and pastes into `code`. The MCP only reads files in the workspace, so when the skill lives elsewhere its runner writes the script into the workspace or the MCP's output folder, prints the path to pass as `filename` to `browser_run_code_unsafe`, and removes the file in the cleanup.

If the user watches the browser MCP, the script must drive the MCP's own page. A script that opens its own browser or context runs unseen and leaves the tab the user is looking at on `about:blank`. If the script has to use its own browser, say so in the design: the user won't see the run.

Before the run in a fresh context, close your own browser (`browser_close`). Two sessions on the same project can share one browser profile, and the second one finds it locked.

## Phase 0 and preflight, web specifics

- **Which backend you are really hitting.** A committed `.env.local` may point at a shared server. Exported variables usually override it, but confirm the proxy target in the dev server's output before trusting any result.
- **Runtime versions.** If the repo pins Node (`.nvmrc`, `engines`), use it. If that exact version isn't installed, don't install anything: use the newest installed release of the same major and say so in the report. If `package.json` declares `packageManager`, run it through Corepack.
- **Baseline before the first page load.** Some apps write settings or defaults on their first boot. Take the baseline with API calls before opening the app, or you can't tell what the run created.
- **Shell variables.** Prefix them (`SMOKE_URL`, `SMOKE_AUTH`) and export them. `USER`, `USERNAME`, `UID` and `LOGNAME` already exist in the shell and silently win.
- **One fresh page per run**, with a fixed viewport, so screenshots are comparable between runs.

## Comparing with the base

For a refactor or an upgrade, the comparison is the point. Keep a second checkout or worktree of the base branch, start it on another port, and run the failing step there. If it fails the same way, it is pre-existing.

When the change touches dependencies (`package.json` or the lockfile), base and change each need their own install from their own lockfile. Sharing or linking one `node_modules` runs both on the same versions, so the comparison proves nothing. Install in a worktree outside the repo, with the package manager and lockfile frozen. Reusing the existing `node_modules` is only safe when neither file differs. The produced skill decides this on every run, and asks before installing if the design didn't agree to it.

## Choosing flows on a web app

Start from risk, not from the menu:
- the flows the change touches;
- the ones the app must never get wrong: signing in, the main list or view loading real data, the main write (create, save, pay, import), anything that moves money or loses data;
- then breadth: every main section loads without console errors (full tier only).

For writes, prefer reversible ones on records the run creates. Revert through the API rather than the UI.

## Known pitfalls

1. **What the accessibility tree can't see.** Virtualised lists and grids, custom trees, file pickers and some date pickers hide their options. Confirm with a screenshot, click by visible text with a script, or reach the same write path through the API.
2. **Lists that lag behind writes.** After saving, a list may show old data for a few seconds. Decide whether the write worked by asking the API.
3. **Fields that can't change.** Some backends refuse edits to identity fields (usernames, codes, slugs). If the run creates a record with a wrong identity, delete and recreate it.
4. **Where the browser may write.** Playwright MCP may only save files inside the workspace or its own output folder. Save there and move each file to the run folder at once. If that folder didn't exist before, it will show up in `git status`: mention it.
5. **Console noise.** Record the console errors present on the base before the run, so they aren't reported as caused by the change.

## Framework-specific pitfalls

Add only the ones that match the app's stack.

### React

**Controlled inputs.** Filling a field can append to the old value or be overwritten by the next render. Set it through the native value setter and fire an `input` event, in one script:

```js
(el) => {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(el, "<value>");
  el.dispatchEvent(new Event("input", { bubbles: true }));
  return el.value;
}
```

## Proof

- A screenshot per step, read only on failure or for visual assertions.
- Request and response bodies for every write the run asserts.
- Console errors per page.
- Backend state through the API for anything the step says was stored.
