// The plugin and the marketplace load: the folder's layout, the manifests, the skills by brain, the connector's
// address, one version everywhere, and Claude Code's own validation. Structure checks only; every file read is real.
import { describe, expect, test } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { findAllSkills, findBrainSkills } from "./helpers/skill-parser.js";
import { ALLOWED_FRONTMATTER, PLUGIN_DIR, packageVersion, pluginSkills, rootDocs } from "../scripts/plugin-paths.js";
import { checkSkillNames } from "../scripts/name-check.js";
import { validateTarget } from "../scripts/validate-plugin.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string) => readFileSync(path.join(REPO_ROOT, rel), "utf8");
const readJson = (rel: string) => JSON.parse(read(rel));
const plugin = (rel: string) => readFileSync(path.join(PLUGIN_DIR, rel), "utf8");
const PLUGIN_REL = "plugin/attribution-brain";
const MCP_URL = "https://mcp.attributionapp.com/mcp";
const REPO_URL = "https://github.com/attribution/brain";

function walk(dir: string, rel = ""): string[] {
  return readdirSync(dir).flatMap((e) => {
    const r = rel ? `${rel}/${e}` : e;
    return lstatSync(path.join(dir, e)).isDirectory() ? walk(path.join(dir, e), r) : [r];
  });
}
const gitFiles = () =>
  execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: REPO_ROOT, encoding: "utf8" })
    .split("\n").filter(Boolean);

describe("Skills: count by brain and the brain field", () => {
  test("sentinel: the scanners see exactly 21 skills, the brain's 20 and the media-mix export plugin's 1 (no double-count)", () => {
    expect(findAllSkills(REPO_ROOT).length).toBe(21);
  });

  test("11 shared skills are discovered, each naming brain shared", () => {
    const s = findBrainSkills(REPO_ROOT, "shared");
    expect(s.length).toBe(11);
    for (const k of s) expect(k.brain).toBe("shared");
  });

  test("6 DTC skills are discovered, each naming brain dtc-ecommerce", () => {
    const s = findBrainSkills(REPO_ROOT, "dtc-ecommerce");
    expect(s.length).toBe(6);
    for (const k of s) expect(k.brain).toBe("dtc-ecommerce");
  });

  test("3 B2B skills are discovered, each naming brain b2b-enterprise-slg", () => {
    const s = findBrainSkills(REPO_ROOT, "b2b-enterprise-slg");
    expect(s.length).toBe(3);
    for (const k of s) expect(k.brain).toBe("b2b-enterprise-slg");
  });

  test("the three closed-won skills are present by name", () => {
    const names = findBrainSkills(REPO_ROOT, "b2b-enterprise-slg").map((s) => s.name);
    for (const n of ["break-even-payback-by-channel", "cost-per-opportunity", "closed-won-revenue-attribution"]) expect(names, `missing B2B skill: ${n}`).toContain(n);
  });
});

describe("Skills: claude.ai frontmatter and unique names", () => {
  const skills = pluginSkills();

  test("names are unique across both brains, match their folders, and follow the claude.ai name rule", () => {
    const names = skills.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) {
      const fm = matter(plugin(`skills/${n}/SKILL.md`)).data as Record<string, unknown>;
      expect(fm.name).toBe(n);
      expect(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n) && n.length <= 64, n).toBe(true);
    }
  });

  test("skill names are unique and match their folders (the name check's own reading)", () => {
    expect(checkSkillNames()).toEqual([]);
  });

  test("frontmatter holds only the claude.ai keys; brain, version and required_tools are folded into metadata; every description (orientation's included) is at most 1,024 characters", () => {
    const surface = (JSON.parse(read("scripts/mcp-tool-surface.json")) as { tools: string[] }).tools;
    for (const s of skills) {
      const fm = matter(plugin(`skills/${s.name}/SKILL.md`)).data as Record<string, any>;
      expect(Object.keys(fm).filter((k) => !ALLOWED_FRONTMATTER.has(k)), s.name).toEqual([]);
      expect(Object.keys(fm.metadata).sort(), s.name).toEqual(["brain", "required_tools", "version"]);
      expect(["shared", "dtc-ecommerce", "b2b-enterprise-slg"].includes(fm.metadata.brain), s.name).toBe(true);
      expect(/^\d+\.\d+\.\d+$/.test(fm.metadata.version), s.name).toBe(true);
      const required = String(fm.metadata.required_tools).split(", ").filter(Boolean);
      expect(required.length > 0 && required.every((t) => surface.includes(t)), s.name).toBe(true);
      expect(String(fm.description).length, s.name).toBeLessThanOrEqual(1024);
    }
    expect(skills.some((s) => s.name === "orientation")).toBe(true);
  });
});

describe("The plugin folder: layout and manifest", () => {
  test("the standard layout, with nothing from the maintainer side", () => {
    const files = walk(PLUGIN_DIR);
    expect(files.includes(".claude-plugin/marketplace.json")).toBe(false);
    for (const f of [".claude-plugin/plugin.json", ".mcp.json", "always-on.md", "README.md", "LICENSE", "QUICKSTART.md"]) {
      expect(files.includes(f), f).toBe(true);
    }
    expect(files.includes("always-on.compact.md")).toBe(false);
    expect(files.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f))).toHaveLength(20);
    for (const bad of [/^eval\//, /^ops\//, /^scripts\//, /^docs\//, /^SPEC\.md$/, /^CLAUDE\.md$/, /\.pdf$/i, /(^|\/)package(-lock)?\.json$/, /\.local\.md$/, /^exports\//]) {
      expect(files.filter((f) => bad.test(f)), String(bad)).toEqual([]);
    }
  });

  test("the manifest names the plugin attribution-brain; the one VERSION file is orientation's; the default skills/ scan", () => {
    const m = JSON.parse(plugin(".claude-plugin/plugin.json"));
    expect(m.name).toBe("attribution-brain");
    expect(existsSync(path.join(PLUGIN_DIR, "VERSION"))).toBe(false);
    expect(pluginSkills().filter((s) => existsSync(path.join(s.dir, "VERSION"))).map((s) => s.name)).toEqual(["orientation"]);
    expect(m.skills).toBeUndefined();
  });

  test("the only plugin.json files are the brain's and the media-mix export plugin's; nothing at dist/plugin/plugin.json", () => {
    expect(gitFiles().filter((f) => /(^|\/)plugin\.json$/.test(f)).sort()).toEqual([`${PLUGIN_REL}/.claude-plugin/plugin.json`, "plugin/attribution-mmm-export/.claude-plugin/plugin.json"].sort());
    expect(existsSync(path.join(REPO_ROOT, "dist/plugin/plugin.json"))).toBe(false);
  });

  test("the plugin folder carries no marketplace file of its own and is tracked; no .gitattributes", () => {
    expect(existsSync(path.join(PLUGIN_DIR, ".claude-plugin/marketplace.json"))).toBe(false);
    expect(spawnSync("git", ["ls-files", "--error-unmatch", `${PLUGIN_REL}/.claude-plugin/plugin.json`], { cwd: REPO_ROOT }).status).toBe(0);
    expect(existsSync(path.join(REPO_ROOT, ".gitattributes"))).toBe(false);
  });

  test("dist/ is wholly gitignored; the plugin is committed at plugin/attribution-brain, outside it", () => {
    const ig = read(".gitignore");
    expect(/^dist\/\*$/m.test(ig) && !/^!dist\//m.test(ig)).toBe(true);
    expect(existsSync(path.join(REPO_ROOT, "dist/plugin/README.md"))).toBe(false);
    expect(existsSync(path.join(PLUGIN_DIR, ".claude-plugin/plugin.json"))).toBe(true);
  });

  test("the in-repo plugin is retired: no manifest or hook at the repository root", () => {
    expect(readdirSync(path.join(REPO_ROOT, ".claude-plugin"))).toEqual(["marketplace.json"]);
    expect(existsSync(path.join(REPO_ROOT, "hooks"))).toBe(false);
  });

  test("the root copies exist; no skill folder carries either", () => {
    expect(rootDocs().length).toBe(13);
    expect(existsSync(path.join(PLUGIN_DIR, "always-on.md"))).toBe(true);
    for (const s of pluginSkills()) {
      expect(existsSync(path.join(s.dir, "always-on.md")), s.name).toBe(false);
      expect(existsSync(path.join(s.dir, "reference", "settings.md")), s.name).toBe(false);
    }
  });

  test("the zip is HEAD's plugin folder, archived as committed", () => {
    expect(read("scripts/zip-plugin.ts").includes('execFileSync("git", ["archive", "--format=zip", "-o", zip, `HEAD:${PLUGIN_REL}`], { cwd: REPO_ROOT })')).toBe(true);
    expect(readJson("package.json").scripts["plugin-zip"]).toBe("tsx scripts/zip-plugin.ts");
  });
});

describe("The marketplace", () => {
  test("one entry, attribution-brain, at the committed plugin folder, with the metadata and no version", () => {
    const m = readJson(".claude-plugin/marketplace.json");
    expect(m.name).toBe("attribution");
    expect(m.owner?.name && m.metadata?.description).toBeTruthy();
    expect(m.plugins).toHaveLength(1);
    const p = m.plugins[0];
    expect(p.name).toBe("attribution-brain");
    expect(p.name).toBe(JSON.parse(plugin(".claude-plugin/plugin.json")).name);
    expect(p.source).toBe(`./${PLUGIN_REL}`);
    expect(p.version, "the version comes from plugin.json only").toBeUndefined();
    expect(/^[^@\s]+@[^@\s]+\.[a-z]+$/.test(p.author.email)).toBe(true);
    for (const k of ["description", "homepage", "repository", "license"]) expect(typeof p[k], k).toBe("string");
    expect(p.category).toBe("analytics");
    expect(p.keywords).toEqual(["marketing attribution", "ROAS", "ad spend", "profit", "profit leak", "cohort payback", "briefing", "dashboard", "keywords", "Google Ads", "Meta Ads"]);
  });

  test("the marketplace string is attribution/brain and its name stays attribution", () => {
    const m = readJson(".claude-plugin/marketplace.json");
    expect(m.name).toBe("attribution");
    expect(m.plugins[0].repository).toBe(REPO_URL);
  });

  test("Attribution, Inc. is the marketplace owner, the entry's author and plugin.json's author, with the site's address", () => {
    const m = readJson(".claude-plugin/marketplace.json");
    const author = { name: "Attribution, Inc.", email: "support@attributionapp.com", url: "https://www.attributionapp.com" };
    expect(m.owner).toEqual(author);
    expect(m.plugins[0].author).toEqual(author);
    expect(JSON.parse(plugin(".claude-plugin/plugin.json")).author).toEqual(author);
  });

  test("package, plugin and CI fields: repository, issues, homepage; CI requires the deny list outside forks", () => {
    const pkg = readJson("package.json");
    expect(pkg.repository.url).toBe(REPO_URL);
    expect(pkg.bugs.url).toBe(`${REPO_URL}/issues`);
    const pl = JSON.parse(plugin(".claude-plugin/plugin.json"));
    expect(pl.homepage).toBe(REPO_URL);
    expect(pl.author.name).toBe("Attribution, Inc.");
    const ci = read(".github/workflows/ci.yml");
    expect(ci.includes("NAME_CHECK_REQUIRE_DENY_LIST: ${{ !github.event.pull_request.head.repo.fork }}")).toBe(true);
    expect(ci.includes("attribution/brain-library")).toBe(false);
    expect(existsSync(path.join(REPO_ROOT, ".github/workflows/public-release-check.yml"))).toBe(false);
  });

  test("CI validates both manifests", () => {
    expect(read(".github/workflows/ci.yml").includes("npm run validate-plugin")).toBe(true);
    expect(readJson("package.json").scripts["validate-plugin"]).toBe("tsx scripts/validate-plugin.ts");
    const v = read("scripts/validate-plugin.ts");
    expect(v.includes(`"--strict"`) && v.includes(`[".", "plugin/attribution-brain"]`)).toBe(true);
  });
});

describe(".mcp.json: the Attribution connector loads", () => {
  const mcp = JSON.parse(read(".mcp.json")) as { mcpServers?: Record<string, { url?: string; type?: string }> };
  const attribution = mcp.mcpServers?.attribution;

  test(".mcp.json parses and declares an mcpServers.attribution entry", () => {
    expect(attribution, ".mcp.json has no mcpServers.attribution entry").toBeDefined();
  });

  test("attribution entry carries the expected Attribution MCP url", () => {
    expect(attribution?.url).toBe(MCP_URL);
  });

  test('attribution entry carries "type": "http" (else Claude Code skips it)', () => {
    expect(attribution?.type).toBe("http");
  });

  test(".mcp.json is the connector's address, the same file the folder ships", () => {
    expect(plugin(".mcp.json")).toBe(read(".mcp.json"));
  });
});

describe("One version", () => {
  test("package.json, package-lock.json (both fields), plugin.json and orientation's VERSION carry one version", () => {
    const v = packageVersion();
    expect(/^\d+\.\d+\.\d+$/.test(v)).toBe(true);
    const lock = readJson("package-lock.json");
    expect(lock.version).toBe(v);
    expect(lock.packages[""].version).toBe(v);
    expect(JSON.parse(plugin(".claude-plugin/plugin.json")).version).toBe(v);
    expect(plugin("skills/orientation/VERSION")).toBe(`Attribution brain\nversion: ${v}\ncommit: marketplace\n`);
  });
});

describe("Claude plugin validate --strict", () => {
  const has = spawnSync("claude", ["--version"], { encoding: "utf8" }).status === 0;
  test.skipIf(!has && !process.env.CI)("passes, warnings treated as errors, on the repository (the marketplace) and on the committed plugin", () => {
    for (const target of [REPO_ROOT, PLUGIN_DIR]) {
      const v = validateTarget(target); // the strict run, with its one tolerated warning (scripts/validate-plugin.ts)
      expect(v.ok, v.out).toBe(true);
    }
  }, 300000);
});
