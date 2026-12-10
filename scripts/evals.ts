// Runs the skill evals. They use the quota of your Claude account.
//   yarn evals [options for `claude plugin eval`]
//
// The marketplace entries have no plugin.json, which `plugin eval` needs, so this
// assembles a throwaway plugin with both skills loaded, as if both were installed.
//
// Account: CLAUDE_CONFIG_DIR if set, else `git config evals.configdir`.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const defaultMaxCostUsd = "1.6";

process.chdir(join(dirname(fileURLToPath(import.meta.url)), ".."));

function claudeConfigDir(): string | undefined {
    if (process.env.CLAUDE_CONFIG_DIR) return process.env.CLAUDE_CONFIG_DIR;
    const result = spawnSync("git", ["config", "--path", "--get", "evals.configdir"], { encoding: "utf8" });
    return result.stdout.trim() || undefined;
}

function createPlugin(): string {
    const plugin = mkdtempSync(join(tmpdir(), "skill-evals-plugin-"));
    mkdirSync(join(plugin, ".claude-plugin"));
    writeFileSync(join(plugin, ".claude-plugin/plugin.json"), JSON.stringify({ name: "skill-evals", version: "0.0.0" }));
    cpSync("skills", join(plugin, "skills"), { recursive: true });
    cpSync("evals/smoke-test", join(plugin, "evals"), { recursive: true });
    return plugin;
}

function runEvals(plugin: string, options: string[]): number {
    const results = mkdtempSync(join(tmpdir(), "skill-evals-results-"));
    const costLimit = options.includes("--max-cost-usd") ? [] : ["--max-cost-usd", defaultMaxCostUsd];
    const configDir = claudeConfigDir();
    console.log(`account: ${configDir ?? "default"}\nresults: ${results}`);

    const fixed = ["--scaffold", "--trust-plugin", "--no-publish", "--ablation", "none", "--output-dir", results];
    const run = spawnSync("claude", ["plugin", "eval", plugin, ...fixed, ...costLimit, ...options], {
        stdio: "inherit",
        env: { ...process.env, ...(configDir && { CLAUDE_CONFIG_DIR: configDir }) },
    });
    if (run.error) console.error(run.error.message);
    return run.status ?? 1;
}

const plugin = createPlugin();
try {
    process.exitCode = runEvals(plugin, process.argv.slice(2));
} finally {
    rmSync(plugin, { recursive: true, force: true });
}
