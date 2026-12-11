// The Claude directory's submission checks, over the plugin folder (the folder submitted, not the repository root).
// The portal's Validate is the authority; a passing suite here is a floor, not its verdict.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { describe, expect, test } from "vitest";
import { PLUGIN_DIR, SERVED_DIR } from "../scripts/plugin-paths.js";

function walk(dir: string, rel = ""): string[] {
  return readdirSync(dir).flatMap((e) => {
    const r = rel ? `${rel}/${e}` : e;
    return statSync(path.join(dir, e)).isDirectory() ? walk(path.join(dir, e), r) : [r];
  });
}
const FILES = walk(PLUGIN_DIR);
const bytes = (rel: string) => readFileSync(path.join(PLUGIN_DIR, rel));
const IMAGE = /\.(png|jpe?g|gif|webp|ico)$/i;
const TEXT = /\.(md|txt|json|ya?ml)$/i;
// The plugin's own files that pass by name: the licence, orientation's VERSION (plain text the access line reads) and the
// page renderer, plain Python text that the portal's file-type check names nothing against.
const BY_NAME = new Set(["LICENSE", "skills/orientation/VERSION"]);
/** The directory accepts at most this much text from an organization that is not Verified: every file but the images,
 * SVG counted. */
const TEXT_LIMIT = 512_000;
const textBytes = FILES.filter((f) => !IMAGE.test(f)).reduce((a, f) => a + statSync(path.join(PLUGIN_DIR, f)).size, 0);
const SERVED = walk(SERVED_DIR);
/** What stays a file in the plugin; every other document the brain names is served (always-on.md, Served documents). */
const STAYS = new Set(["always-on.md", "README.md", "LICENSE", ".mcp.json", ".claude-plugin/plugin.json", ".claude-plugin/icon.png", "skills/orientation/VERSION"]);
const stays = (f: string) => STAYS.has(f) || /^skills\/[^/]+\/SKILL\.md$/.test(f) || /^skills\/orientation\/references\/[^/]+\.md$/.test(f);

describe("The Claude directory's submission checks on the plugin folder", () => {
  test("no hook of any type: no hooks folder, no hooks.json, no hooks field in the manifest", () => {
    expect(FILES.filter((f) => f === "hooks" || f.startsWith("hooks/") || /(^|\/)hooks\.json$/.test(f))).toEqual([]);
    expect(JSON.parse(bytes(".claude-plugin/plugin.json").toString("utf8")).hooks).toBeUndefined();
  });

  test("no allowed-tools in any skill: a skill pre-approves no tool", () => {
    for (const f of FILES.filter((x) => /SKILL\.md$/.test(x))) {
      const fm = matter(bytes(f).toString("utf8")).data as Record<string, unknown>;
      expect("allowed-tools" in fm || "allowedTools" in fm, f).toBe(false);
    }
  });

  test("only Markdown, text, JSON, YAML and the allowed images, besides the files named by path", () => {
    expect(FILES.filter((f) => !IMAGE.test(f) && !TEXT.test(f) && !BY_NAME.has(f))).toEqual([]);
  });

  test("no file starts with #!, every text file is UTF-8 with no NUL byte", () => {
    for (const f of FILES.filter((x) => !IMAGE.test(x))) {
      const b = bytes(f);
      expect(b.subarray(0, 2).toString("latin1") === "#!", `${f} starts with #!`).toBe(false);
      expect(b.includes(0), `${f} holds a NUL byte`).toBe(false);
      expect(() => new TextDecoder("utf-8", { fatal: true }).decode(b), f).not.toThrow();
    }
  });

  test("none of the names the portal refuses: Claude Code's own settings, commands or agents, package files, build files", () => {
    const refused = /(^|\/)(claude|claude\.local|agents)\.md$|(^|\/)\.claude(\/|$)|(^|\/)\.lsp\.json$|(^|\/)monitors\.json$|(^|\/)(package(-lock)?\.json|pnpm-workspace\.yaml|requirements\.txt|yarn\.lock|CMakeLists\.txt|Taskfile\.ya?ml|compose\.ya?ml)$|(^|\/)node_modules\/|(^|\/)(commands|agents|output-styles|egress)\//i;
    expect(FILES.filter((f) => refused.test(f))).toEqual([]);
    expect(FILES.filter((f) => f.startsWith(".claude-plugin/")).filter((f) => f !== ".claude-plugin/plugin.json" && !IMAGE.test(f))).toEqual([]);
  });

  test("no line attaches a dot-file with @ (an @.env attaches a file that can hold keys)", () => {
    for (const f of FILES.filter((x) => x.endsWith(".md"))) expect(/(^|\s)@\.[\w-]/.test(bytes(f).toString("utf8")), f).toBe(false);
  });

  test("the manifest: only the fields Claude Code reads, a privacy policy URL, and an icon only where its file ships", () => {
    const m = JSON.parse(bytes(".claude-plugin/plugin.json").toString("utf8")) as Record<string, unknown>;
    const fields = ["name", "version", "description", "author", "homepage", "repository", "license", "keywords", "privacyPolicyUrl", "icon", "categories", "tags", "contributors"];
    expect(Object.keys(m).filter((k) => !fields.includes(k))).toEqual([]);
    expect(String(m.privacyPolicyUrl)).toMatch(/^https:\/\/\S+$/);
    if (m.icon !== undefined) {
      expect(String(m.icon)).toMatch(/^\.claude-plugin\/icon\.(png|jpe?g)$/);
      expect(FILES.includes(String(m.icon)), "the icon's file ships").toBe(true);
      expect(statSync(path.join(PLUGIN_DIR, String(m.icon))).size).toBeLessThan(2 * 1024 * 1024);
    }
  });

  test("the MCP file: one remote server, every field on the portal's lists", () => {
    const mcp = JSON.parse(bytes(".mcp.json").toString("utf8")) as Record<string, unknown>;
    expect(Object.keys(mcp).filter((k) => !["mcpServers", "$schema", "description", "_comment", "//"].includes(k))).toEqual([]);
    for (const [name, s] of Object.entries(mcp.mcpServers as Record<string, Record<string, unknown>>)) {
      expect(["http", "sse"].includes(String(s.type)), `${name} is remote`).toBe(true);
      expect(String(s.url)).toMatch(/^https:\/\//);
      expect(Object.keys(s).filter((k) => !["type", "url", "headers", "timeout", "alwaysLoad", "oauth", "name", "title", "displayName", "description"].includes(k)), name).toEqual([]);
      expect(s.command ?? s.args ?? s.headersHelper, `${name} runs no command`).toBeUndefined();
    }
  });

  test(`the plugin's text, every file but the images (SVG counted): ${textBytes.toLocaleString("en-US")} bytes, under ${TEXT_LIMIT.toLocaleString("en-US")}`, () => {
    expect(textBytes).toBeLessThan(TEXT_LIMIT);
  });

  test("the plugin holds what stays a file and nothing else: the rules file, the README, the licence, the manifests, the icon, every SKILL.md, orientation's VERSION and references", () => {
    expect(FILES.filter((f) => !stays(f))).toEqual([]);
    for (const f of STAYS) expect(FILES.includes(f), f).toBe(true);
    expect(FILES.filter((f) => /^skills\/orientation\/references\//.test(f)).length).toBeGreaterThan(0);
  });

  test("every served document is Markdown, and no file is in both the plugin and served-docs/", () => {
    expect(SERVED.filter((f) => !f.endsWith(".md"))).toEqual([]);
    expect(SERVED.filter((f) => FILES.includes(f))).toEqual([]);
  });

  test("every document the plugin's text names is in the plugin or in served-docs/", () => {
    // A path is written from a skill's folder (always-on.md, Paths), so it resolves against skills/<name>/.
    const missing: string[] = [];
    let named = 0;
    for (const f of FILES.filter((x) => x.endsWith(".md"))) {
      const from = /^skills\/[^/]+/.exec(f)?.[0] ?? "skills/x";
      for (const m of bytes(f).toString("utf8").matchAll(/(?<![\w/.$}])((?:\.\.\/)+[\w./-]+\.md)\b/g)) {
        const rel = path.posix.normalize(path.posix.join(from, m[1]));
        named++;
        if (!existsSync(path.join(PLUGIN_DIR, rel)) && !existsSync(path.join(SERVED_DIR, rel))) missing.push(`${f}: ${m[1]}`);
      }
    }
    expect(named).toBeGreaterThan(300);
    expect(missing).toEqual([]);
  });

  test("sizes: every non-image file under 256 KiB, every file under 5 MiB, at most 512 files", () => {
    expect(FILES.length).toBeLessThanOrEqual(512);
    for (const f of FILES) {
      const size = statSync(path.join(PLUGIN_DIR, f)).size;
      expect(size, f).toBeLessThan(5 * 1024 * 1024);
      if (!IMAGE.test(f)) expect(size, f).toBeLessThan(256 * 1024);
    }
  });
});

describe("npm run validate-plugin lets through only an older CLI's unknown-field warning on privacyPolicyUrl and icon", () => {
  const OLD = "Validating marketplace manifest: /x/.claude-plugin/marketplace.json\n\n⚠ Found 1 warning:\n\n  ❯ plugins[0] plugin.json → privacyPolicyUrl: Unknown field 'privacyPolicyUrl'. Claude Code ignores it at load time.\n\n✘ Validation failed (--strict treats warnings as errors)\n";
  const DIR = "\n‼ Found 1 plugin directory warning:\n  > .claude-plugin/plugin.json icon: No icon (ICON_MISSING).\nThese plugin directory checks do not change the result below.\n";
  const ICON = "\n  > icon: Unknown field 'icon' (commonly seen in a VS Code/Cursor extension manifest). Claude Code ignores unrecognized fields at load time, so it's safe to keep.";
  test("the old CLI's report on the two fields alone passes, also beside plugin-directory warnings", async () => {
    const { onlyTolerated } = await import("../scripts/validate-plugin.js");
    expect(onlyTolerated(OLD)).toBe(true);
    expect(onlyTolerated(OLD.replace("Found 1 warning:", "Found 2 warnings:").replace(" load time.\n", ` load time.${ICON}\n`))).toBe(true);
    expect(onlyTolerated(OLD.replace("❯ plugins[0] plugin.json → ", "> ") + DIR)).toBe(true);
  });
  test("any other warning, or none listed, fails", async () => {
    const { onlyTolerated } = await import("../scripts/validate-plugin.js");
    expect(onlyTolerated(OLD.replace("Found 1 warning:", "Found 2 warnings:").replace("\n\n✘", "\n  ❯ zzBogus: Unknown field 'zzBogus'.\n\n✘"))).toBe(false);
    expect(onlyTolerated(OLD.replaceAll("privacyPolicyUrl", "privacyPolicyUrlX"))).toBe(false);
    expect(onlyTolerated(OLD.replace("privacyPolicyUrl: Unknown field 'privacyPolicyUrl'", "icon: Unknown field 'iconX'"))).toBe(false);
    expect(onlyTolerated("✘ Validation failed\n")).toBe(false);
  });
});
