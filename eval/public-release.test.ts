import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { withTopics } from "../scripts/plugin-paths.js";

// The public name attribution/brain and the first public release, 1.0.0.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");

describe("The public name", () => {
  test("the marketplace string is attribution/brain and its name stays attribution", () => {
    const mk = JSON.parse(read(".claude-plugin/marketplace.json"));
    expect(mk.name).toBe("attribution");
    expect(mk.plugins[0].repository).toBe("https://github.com/attribution/brain");
    for (const f of ["docs/dev/DEVELOPING.md", "README.md", "docs/quickstart/plugin.md"]) {
      expect(read(f).includes("attribution/brain-library"), f).toBe(false);
      expect(read(f).includes("attribution/brain"), f).toBe(true);
    }
    expect(flat(read("docs/quickstart/plugin.md")).includes("Manage marketplaces, pick the brain entry and click Check for updates")).toBe(true);
  });
  test("DEVELOPING and the guide: no charge, the license, what it needs", () => {
    expect(flat(read("docs/dev/DEVELOPING.md")).includes("The brain has no charge and is open source under the MIT License. It needs an Attribution account and a paid Claude plan (Pro, Max, Team or Enterprise).")).toBe(true);
    const q = flat(read("plugin/attribution-brain/QUICKSTART.md"));
    const needs = q.slice(q.indexOf("## 1. What you need"), q.indexOf("## 2. "));
    expect(needs.includes("The brain has no charge and is open source under the MIT License.") && /Pro, Max, Team or Enterprise/.test(needs) && /An Attribution account/.test(needs)).toBe(true);
    expect(read("LICENSE").startsWith("MIT License")).toBe(true);
  });
  test("the plugin's guide carries the two claude.ai labels in its install section", () => {
    const t = flat(read("plugin/attribution-brain/QUICKSTART.md"));
    const install = t.slice(t.indexOf("## 3. Install the plugin"), t.indexOf("## 4. Your first chat"));
    expect(install.includes('"Can send data to other services"') && install.includes('"Can run code without asking"')).toBe(true);
  });
  test("nothing public links to the MCP server's private repository; the two root notes are ignored", () => {
    expect(read("docs/dev/DEVELOPING.md").includes("attribution-mcp-server")).toBe(false);
    const gi = read(".gitignore");
    expect(gi.includes("/pre-retest-fix-spec-v3-2.md") && /^\/run\d-briefing-spec\.md$/m.test(gi)).toBe(true);
  });
});

describe("The record and the version", () => {
  test("the changelog and version 1.0.0", () => {
    expect(read("CHANGELOG.md").includes("## 1.0.0 (2026-10-25)")).toBe(true);
  });
});
