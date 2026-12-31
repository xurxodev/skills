// Runs the skill evals. They use the quota of your Claude account.
//
//   yarn evals [options for `claude plugin eval`]
//   yarn evals --case wrong-repo --runs 1
//
// Each case lives in evals/smoke-test/<case>/: case.yaml holds the task and how it is
// scored, fixture.sh creates the fake repo the task runs on.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

/** What the temporary plugin is made of. */
const pluginContents = [
    { from: "plugins/xurxodev-web-skills/skills", to: "skills" }, // what is being tested, both skills together
    { from: "plugins/xurxodev-android-skills/skills", to: "skills" },
    { from: "evals/smoke-test", to: "evals" }, // the cases
];

const evalOptions = [
    "--scaffold", // run each case's fixture.sh
    "--trust-plugin", // it is our own code, don't ask
    "--no-publish", // keep the report on this machine
    "--ablation", "none", // only with the plugin, no second round without it
    "--allow-tools", "Bash", // only for the cases that list it in allowed_tools
];

/** Safety stop, in estimated API dollars. Override with --max-cost-usd. */
const maxCostUsd = "4";

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

function main(userOptions: string[]): number {
    process.chdir(join(dirname(fileURLToPath(import.meta.url)), ".."));

    const account = chooseAccount();
    const plugin = createTemporaryPlugin();
    const results = createTemporaryFolder("results");
    console.log(`account: ${account ?? "default"}\nresults: ${results}`);

    try {
        const costLimit = userOptions.includes("--max-cost-usd") ? [] : ["--max-cost-usd", maxCostUsd];
        const options = [...evalOptions, "--output-dir", results, ...costLimit, ...userOptions];
        return runClaudeEval(plugin, options, account);
    } finally {
        rmSync(plugin, { recursive: true, force: true });
    }
}

// ---------------------------------------------------------------------------
// Details
// ---------------------------------------------------------------------------

/** CLAUDE_CONFIG_DIR if set, else `git config evals.configdir`. */
function chooseAccount(): string | undefined {
    if (process.env.CLAUDE_CONFIG_DIR) return process.env.CLAUDE_CONFIG_DIR;
    const git = spawnSync("git", ["config", "--path", "--get", "evals.configdir"], { encoding: "utf8" });
    return git.stdout.trim() || undefined;
}

/** `claude plugin eval` needs a plugin.json, which this repository doesn't have. */
function createTemporaryPlugin(): string {
    const plugin = createTemporaryFolder("plugin");
    mkdirSync(join(plugin, ".claude-plugin"));
    writeFileSync(join(plugin, ".claude-plugin/plugin.json"), JSON.stringify({ name: "skill-evals", version: "0.0.0" }));
    pluginContents.forEach(({ from, to }) => cpSync(from, join(plugin, to), { recursive: true }));
    return plugin;
}

function createTemporaryFolder(name: string): string {
    return mkdtempSync(join(tmpdir(), `skill-evals-${name}-`));
}

function runClaudeEval(plugin: string, options: string[], account: string | undefined): number {
    const run = spawnSync("claude", ["plugin", "eval", plugin, ...options], {
        stdio: "inherit",
        env: { ...process.env, ...(account && { CLAUDE_CONFIG_DIR: account }) },
    });
    if (run.error) console.error(run.error.message);
    return run.status ?? 1;
}

process.exitCode = main(process.argv.slice(2));
