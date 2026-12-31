// Checks that the skills and the plugin manifest are well formed, so that a skill that
// would not load fails here and not in somebody else's agent.
//
//   yarn validate
//
// `claude plugin validate . --strict` checks the manifest too, but it needs the Claude CLI,
// so it is run by hand (see AGENTS.md). This script needs nothing but Node.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

const pluginsFolder = "plugins";
const semver = /^\d+\.\d+\.\d+$/;
const manifestPath = ".claude-plugin/marketplace.json";
const evalsFolder = "evals";

/** The keys the Agent Skills format allows in the frontmatter of a SKILL.md. */
const allowedKeys = ["name", "description", "license", "compatibility", "metadata", "allowed-tools"];

const nameFormat = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const maxNameLength = 64;
const maxDescriptionLength = 1024;

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

export function main(): void {
    process.chdir(join(dirname(fileURLToPath(import.meta.url)), ".."));

    const plugins = subfolders(pluginsFolder);
    const skillFolders = plugins.flatMap(skillFoldersOf);
    const problems = [
        ...skillFolders.flatMap(checkSkillFolder),
        ...plugins.flatMap(checkPlugin),
        ...checkManifest(plugins),
        ...subfolders(evalsFolder).flatMap(checkEvalFolder),
    ];

    if (problems.length > 0) {
        console.error(problems.map(problem => `ERROR: ${problem}`).join("\n"));
        process.exitCode = 1;
        return;
    }
    console.log(`Validated ${plugins.length} plugins and ${skillFolders.length} skills.`);
}

function skillFoldersOf(plugin: string): string[] {
    const folder = join(pluginsFolder, plugin, "skills");
    return subfolders(folder).map(skill => join(folder, skill));
}

// ---------------------------------------------------------------------------
// A skill
// ---------------------------------------------------------------------------

function checkSkillFolder(folder: string): string[] {
    const name = basename(folder);
    const skillFile = join(folder, "SKILL.md");
    if (!existsSync(skillFile)) return [`${folder}: no SKILL.md`];

    const markdownFiles = [skillFile, ...markdownIn(join(folder, "references"))];
    return [
        ...checkSkillFile(name, readFileSync(skillFile, "utf8")).map(problem => `${skillFile}: ${problem}`),
        ...markdownFiles.flatMap(file => missingLinks(file, readFileSync(file, "utf8"))),
    ];
}

/** What is wrong with the frontmatter of a SKILL.md, given the name of its folder. */
export function checkSkillFile(folderName: string, markdown: string): string[] {
    const frontmatter = readFrontmatter(markdown);
    if (typeof frontmatter === "string") return [frontmatter];

    const { name, description } = frontmatter;
    const unknownKeys = Object.keys(frontmatter).filter(key => !allowedKeys.includes(key));
    return [
        ...(unknownKeys.length > 0 ? [`unsupported frontmatter keys: ${unknownKeys.join(", ")}`] : []),
        ...checkName(name, folderName),
        ...checkDescription(description),
    ];
}

function checkName(name: unknown, folderName: string): string[] {
    if (typeof name !== "string" || name === "") return ["missing name"];
    return [
        ...(name !== folderName ? [`name '${name}' does not match the folder '${folderName}'`] : []),
        ...(!nameFormat.test(name) ? [`name '${name}' must be lowercase words joined by hyphens`] : []),
        ...(name.length > maxNameLength ? [`name is longer than ${maxNameLength} characters`] : []),
    ];
}

function checkDescription(description: unknown): string[] {
    if (typeof description !== "string" || description.trim() === "") return ["missing description"];
    return description.length > maxDescriptionLength ? [`description is longer than ${maxDescriptionLength} characters`] : [];
}

/** The frontmatter as an object, or the problem that stops it from being one. */
function readFrontmatter(markdown: string): Record<string, unknown> | string {
    const block = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!block) return "no frontmatter between --- lines";

    const document = parseDocument(block[1] ?? "", { uniqueKeys: true });
    if (document.errors.length > 0) return `invalid YAML in the frontmatter: ${document.errors[0]?.message}`;

    const value: unknown = document.toJS();
    return typeof value === "object" && value !== null && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : "the frontmatter must be a YAML mapping";
}

/** Links to files inside the skill that do not exist. Links to a web page or an anchor are not checked. */
function missingLinks(file: string, markdown: string): string[] {
    const targets = [...markdown.matchAll(/\]\(([^)\s]+)\)/g)].map(match => match[1] ?? "");
    return targets
        .filter(target => !/^([a-z]+:|#)/.test(target))
        .map(target => ({ target, path: join(dirname(file), target.split("#")[0] ?? "") }))
        .filter(({ path }) => !existsSync(path))
        .map(({ target }) => `${file}: links to ${target}, which does not exist`);
}

// ---------------------------------------------------------------------------
// A plugin and the marketplace
// ---------------------------------------------------------------------------

/** Each plugin folder carries its own manifest, README and a copy of the license. */
function checkPlugin(name: string): string[] {
    const folder = join(pluginsFolder, name);
    const manifestFile = join(folder, ".claude-plugin/plugin.json");
    if (!existsSync(manifestFile)) return [`${folder}: no .claude-plugin/plugin.json`];

    const manifest: { name?: string; version?: string; license?: string } = JSON.parse(readFileSync(manifestFile, "utf8"));
    return [
        ...(manifest.name !== name ? [`${manifestFile}: name '${manifest.name}' does not match the folder '${name}'`] : []),
        ...(!semver.test(manifest.version ?? "") ? [`${manifestFile}: version must look like 1.2.3`] : []),
        ...(!manifest.license ? [`${manifestFile}: missing license`] : []),
        ...(!existsSync(join(folder, "README.md")) ? [`${folder}: no README.md`] : []),
        ...(!existsSync(join(folder, "LICENSE")) || readFileSync(join(folder, "LICENSE"), "utf8") !== readFileSync("LICENSE", "utf8")
            ? [`${folder}: LICENSE is missing or differs from the root one`]
            : []),
    ];
}

/** Each plugin folder is listed in the marketplace, and each entry points to one. The version lives only in plugin.json. */
function checkManifest(plugins: string[]): string[] {
    if (!existsSync(manifestPath)) return [`${manifestPath}: missing`];

    const manifest: { plugins?: { name: string; source: string; version?: string }[] } = JSON.parse(readFileSync(manifestPath, "utf8"));
    const listed = manifest.plugins ?? [];

    const wrongSource = listed
        .filter(({ name, source }) => source !== `./${pluginsFolder}/${name}` || !existsSync(join(source, ".claude-plugin/plugin.json")))
        .map(({ name, source }) => `${manifestPath}: plugin '${name}' has source ${source}, which is not its folder in ${pluginsFolder}/`);
    const withVersion = listed
        .filter(({ version }) => version !== undefined)
        .map(({ name }) => `${manifestPath}: plugin '${name}' has a version here; it belongs only in its plugin.json`);
    const unlisted = plugins
        .filter(name => !listed.some(entry => entry.name === name))
        .map(name => `${manifestPath}: the plugin '${name}' is not listed`);
    return [...wrongSource, ...withVersion, ...unlisted];
}

// ---------------------------------------------------------------------------
// The evals
// ---------------------------------------------------------------------------

/** Every case folder (evals/<skill>/<case>/) with a scaffold script that does not exist. */
function checkEvalFolder(group: string): string[] {
    return subfolders(join(evalsFolder, group)).flatMap(name => {
        const folder = join(evalsFolder, group, name);
        const caseFile = join(folder, "case.yaml");
        if (!existsSync(caseFile)) return [`${folder}: no case.yaml`];

        const scaffold = readScaffold(caseFile);
        return scaffold && !existsSync(join(folder, scaffold)) ? [`${caseFile}: scaffold_script ${scaffold} does not exist`] : [];
    });
}

function readScaffold(caseFile: string): string | undefined {
    const value: { context?: { scaffold_script?: string } } | null = parseDocument(readFileSync(caseFile, "utf8")).toJS();
    return value?.context?.scaffold_script;
}

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

function subfolders(folder: string): string[] {
    if (!existsSync(folder)) return [];
    return readdirSync(folder)
        .filter(name => statSync(join(folder, name)).isDirectory())
        .sort();
}

function markdownIn(folder: string): string[] {
    if (!existsSync(folder)) return [];
    return readdirSync(folder)
        .filter(name => name.endsWith(".md"))
        .map(name => join(folder, name));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
