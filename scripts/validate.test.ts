import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkSkillFile } from "./validate.ts";

const skill = (frontmatter: string) => `---\n${frontmatter}\n---\n\n# Body\n`;

describe("checkSkillFile", () => {
    it("accepts a skill with a name and a description", () => {
        assert.deepEqual(checkSkillFile("my-skill", skill("name: my-skill\ndescription: Does a thing when asked.")), []);
    });

    it("rejects a description with a colon that is not quoted", () => {
        const problems = checkSkillFile("my-skill", skill("name: my-skill\ndescription: Not for this: use another skill."));

        assert.match(problems[0] ?? "", /invalid YAML/);
    });

    it("rejects a name that is not the folder", () => {
        const problems = checkSkillFile("my-skill", skill("name: other-skill\ndescription: Does a thing."));

        assert.deepEqual(problems, ["name 'other-skill' does not match the folder 'my-skill'"]);
    });

    it("rejects a name with capitals or spaces", () => {
        const problems = checkSkillFile("My Skill", skill("name: My Skill\ndescription: Does a thing."));

        assert.deepEqual(problems, ["name 'My Skill' must be lowercase words joined by hyphens"]);
    });

    it("rejects a missing or empty description", () => {
        assert.deepEqual(checkSkillFile("my-skill", skill("name: my-skill")), ["missing description"]);
        assert.deepEqual(checkSkillFile("my-skill", skill("name: my-skill\ndescription: ''")), ["missing description"]);
    });

    it("rejects a description over 1024 characters", () => {
        const problems = checkSkillFile("my-skill", skill(`name: my-skill\ndescription: ${"a".repeat(1025)}`));

        assert.deepEqual(problems, ["description is longer than 1024 characters"]);
    });

    it("rejects keys the format does not know", () => {
        const problems = checkSkillFile("my-skill", skill("name: my-skill\ndescription: Does a thing.\nversion: 2"));

        assert.deepEqual(problems, ["unsupported frontmatter keys: version"]);
    });

    it("rejects a key that appears twice", () => {
        const problems = checkSkillFile("my-skill", skill("name: my-skill\nname: my-skill\ndescription: x"));

        assert.match(problems[0] ?? "", /invalid YAML.*unique/);
    });

    it("rejects a file with no frontmatter", () => {
        assert.deepEqual(checkSkillFile("my-skill", "# No frontmatter"), ["no frontmatter between --- lines"]);
    });
});
