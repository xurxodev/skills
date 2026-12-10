// Assembles the smoke-test skills from src/smoke-test. Other folders in skills/ are
// written by hand and this script never touches them.
//   yarn build          regenerate
//   yarn build:check    fail if the generated skills differ from src/
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Platform = "web" | "android";

/** Path inside a skill folder -> file content. */
type SkillFiles = Record<string, string>;

const platforms: Platform[] = ["web", "android"];
const source = "src/smoke-test";
const marker = `<!-- AUTO-GENERATED from ${source}/. Do not edit: change the source and run yarn build -->\n\n`;

process.chdir(join(dirname(fileURLToPath(import.meta.url)), ".."));

const read = (path: string): string => readFileSync(path, "utf8");
const skillFolder = (platform: Platform): string => `skills/create-${platform}-smoke-test`;

function skillFiles(platform: Platform): SkillFiles {
    const own = `${source}/${platform}`;
    const files: SkillFiles = {
        "SKILL.md": read(`${own}/frontmatter.md`) + marker + read(`${source}/core/body.md`),
        "references/output-template.md": marker + read(`${source}/core/output-template.md`),
        "references/platform.md": marker + read(`${own}/platform.md`),
    };
    for (const script of readdirSync(own).filter(file => file.endsWith(".py"))) {
        files[`scripts/${script}`] = read(`${own}/${script}`);
    }
    return files;
}

function write(folder: string, files: SkillFiles): void {
    rmSync(folder, { recursive: true, force: true });
    for (const [path, content] of Object.entries(files)) {
        mkdirSync(dirname(join(folder, path)), { recursive: true });
        writeFileSync(join(folder, path), content);
    }
}

function listFiles(folder: string): string[] {
    if (!existsSync(folder)) return [];
    return readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(path => statSync(join(folder, path)).isFile());
}

/** Files that are missing, extra or different in the folder. */
function differences(folder: string, files: SkillFiles): string[] {
    const existing = listFiles(folder);
    const paths = new Set([...Object.keys(files), ...existing]);
    return [...paths]
        .filter(path => !existing.includes(path) || read(join(folder, path)) !== files[path])
        .map(path => join(folder, path));
}

if (process.argv.includes("--check")) {
    const outdated = platforms.flatMap(platform => differences(skillFolder(platform), skillFiles(platform)));
    if (outdated.length > 0) {
        console.error(`Out of date with ${source}/:\n  ${outdated.join("\n  ")}\nRun: yarn build`);
        process.exit(1);
    }
} else {
    platforms.forEach(platform => write(skillFolder(platform), skillFiles(platform)));
}
