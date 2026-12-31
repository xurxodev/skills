// Generates the smoke-test skills from src/smoke-test, inside their plugin folders in
// plugins/. Everything else in a plugin is written by hand and this script never touches it.
//
//   yarn build          write the skills
//   yarn build:check    fail if the generated skills differ from the source
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// What gets generated
// ---------------------------------------------------------------------------

const platforms: Platform[] = [
    { name: "web", scripts: [] },
    { name: "android", scripts: ["screen.py"] },
];

const notice = "<!-- AUTO-GENERATED from src/smoke-test/. Do not edit: change the source and run yarn build -->\n\n";

/** The recipe of one skill: each file it contains and what it is made of. */
function recipe({ name, scripts }: Platform): Skill {
    return {
        folder: `plugins/xurxodev-${name}-skills/skills/create-${name}-smoke-test`,
        files: {
            "SKILL.md": source(`${name}/frontmatter.md`) + notice + source("core/body.md"),
            "references/output-template.md": notice + source("core/output-template.md"),
            "references/platform.md": notice + source(`${name}/platform.md`),
            ...Object.fromEntries(scripts.map(script => [`scripts/${script}`, source(`${name}/${script}`)])),
        },
    };
}

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

function main(): void {
    process.chdir(join(dirname(fileURLToPath(import.meta.url)), ".."));
    const skills = platforms.map(recipe);

    if (process.argv.includes("--check")) {
        failIfOutdated(skills);
    } else {
        skills.forEach(write);
    }
}

// ---------------------------------------------------------------------------
// Details
// ---------------------------------------------------------------------------

type Platform = { name: "web" | "android"; scripts: string[] };

/** `files` maps a path inside `folder` to its content. */
type Skill = { folder: string; files: Record<string, string> };

function source(path: string): string {
    return readFileSync(join("src/smoke-test", path), "utf8");
}

function write({ folder, files }: Skill): void {
    rmSync(folder, { recursive: true, force: true });
    for (const [path, content] of Object.entries(files)) {
        mkdirSync(dirname(join(folder, path)), { recursive: true });
        writeFileSync(join(folder, path), content);
    }
}

function failIfOutdated(skills: Skill[]): void {
    const outdated = skills.flatMap(outdatedFiles);
    if (outdated.length === 0) return;

    console.error(`Out of date with src/smoke-test/:\n  ${outdated.join("\n  ")}\nRun: yarn build`);
    process.exitCode = 1;
}

/** Files that are missing, extra or different in the skill folder. */
function outdatedFiles({ folder, files }: Skill): string[] {
    const existing = filesIn(folder);
    const paths = new Set([...Object.keys(files), ...existing]);
    return [...paths]
        .filter(path => !existing.includes(path) || readFileSync(join(folder, path), "utf8") !== files[path])
        .map(path => join(folder, path));
}

function filesIn(folder: string): string[] {
    if (!existsSync(folder)) return [];
    return readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(path => statSync(join(folder, path)).isFile());
}

main();
