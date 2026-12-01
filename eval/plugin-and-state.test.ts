import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { FolderBackend, VendorStub, chooseBackend, formatVersionOf, proposeMigration, vendorFlag } from "./helpers/state-backend.js";
import { ALLOWED_FRONTMATTER, alwaysOnBlock, brainDocPath, delivered, docPath, packageVersion, PLUGIN_DIR, pluginSkills, pluginToolName, skillPath, withTopics } from "../scripts/plugin-paths.js";
import toolSurface from "../scripts/mcp-tool-surface.json" with { type: "json" };
import { HOOK_LIMIT, gateSpans, pointers, readLine } from "../scripts/guards/rules.js";

// The plugin, with Claude chat as the first surface. Since W2e the committed plugin folder is
// the source and these tests read it directly; nothing here writes into it or creates a repository. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");

let OUT = PLUGIN_DIR;
let TMP = "";
const P = (rel: string) => withTopics(readFileSync(path.join(OUT, rel), "utf8"), path.join(OUT, rel));
function walk(dir: string, rel = ""): string[] {
  return readdirSync(dir).flatMap((e) => {
    const r = rel ? `${rel}/${e}` : e;
    const st = lstatSync(path.join(dir, e));
    return st.isDirectory() ? walk(path.join(dir, e), r) : [r];
  });
}

beforeAll(() => {
  TMP = mkdtempSync(path.join(tmpdir(), "brain-plugin-"));
  OUT = PLUGIN_DIR;
});
const install = (dest: string) => cpSync(PLUGIN_DIR, dest, { recursive: true }); // an install is a copy of the folder
afterAll(() => { if (TMP) rmSync(TMP, { recursive: true, force: true }); });

describe("The plugin folder: layout, manifest, version", () => {
  test("the standard layout, with nothing from the maintainer side", () => {
    const files = walk(OUT);
    // The plugin's own marketplace.json is gone; the repository's marketplace serves it.
    expect(files.includes(".claude-plugin/marketplace.json")).toBe(false);
    for (const f of [".claude-plugin/plugin.json", ".mcp.json", "hooks/hooks.json", "hooks/session-start.sh", "always-on.md", "README.md", "LICENSE", "QUICKSTART.md"]) {
      expect(files.includes(f), f).toBe(true);
    }
    expect(files.includes("always-on.compact.md")).toBe(false); // retired in step 5(a): the hook prints the gate
    expect(files.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f))).toHaveLength(21);
    for (const bad of [/^eval\//, /^ops\//, /^scripts\//, /^docs\//, /^SPEC\.md$/, /^CLAUDE\.md$/, /\.pdf$/i, /(^|\/)package(-lock)?\.json$/, /\.local\.md$/, /^exports\//]) {
      expect(files.filter((f) => bad.test(f)), String(bad)).toEqual([]);
    }
  });

  test("the manifest names the plugin attribution-brain, at the package version, which orientation's VERSION states too", () => {
    const m = JSON.parse(P(".claude-plugin/plugin.json"));
    expect(m.name).toBe("attribution-brain");
    expect(m.version).toBe(packageVersion());
    // W2e: the one VERSION left is orientation's, which its access line reads; the rest retired.
    expect(P("skills/orientation/VERSION")).toBe(`Attribution brain\nversion: ${packageVersion()}\ncommit: marketplace\n`);
    expect(existsSync(path.join(OUT, "VERSION"))).toBe(false);
    expect(pluginSkills().filter((s) => existsSync(path.join(s.dir, "VERSION"))).map((s) => s.name)).toEqual(["orientation"]);
    expect(m.skills).toBeUndefined(); // the default skills/ scan
    expect(m.hooks).toBeUndefined(); // hooks/hooks.json loads by default; listing it is warned against
  });

  // Superseded. The marketplace is the repository's (eval/settings-and-accounts.test.ts), one entry at the
  // committed generated plugin; the plugin no longer carries one of its own.
  test("marketplace.json: the repository's, one plugin, at the plugin folder", () => {
    const mk = JSON.parse(read(".claude-plugin/marketplace.json"));
    expect(mk.name && mk.owner?.name && mk.metadata?.description).toBeTruthy();
    expect(mk.plugins.map((p: { name: string; source: string }) => [p.name, p.source])).toEqual([["attribution-brain", "./plugin/attribution-brain"]]);
  });

  test(".mcp.json is the connector's address, the same file the folder ships", () => {
    expect(P(".mcp.json")).toBe(read(".mcp.json"));
    expect(JSON.parse(P(".mcp.json")).mcpServers.attribution.url).toBe("https://mcp.attributionapp.com/mcp");
  });

  test("README: what it is and where the guide is; the guide says how to use it and what data it sends; LICENSE as the repository's", () => {
    expect(P("README.md").includes("[QUICKSTART.md](QUICKSTART.md)")).toBe(true);
    const q = P("QUICKSTART.md");
    for (const h of ["## 1. What you need", "## 4. Your first chat", "## 6. What it will never do"]) expect(q.includes(h), h).toBe(true);
    expect(q.includes("https://mcp.attributionapp.com/mcp")).toBe(true);
    expect(P("LICENSE")).toBe(read("LICENSE"));
  });

  test("dist/ is wholly gitignored; the plugin is committed at plugin/attribution-brain, outside it", () => {
    const ig = read(".gitignore");
    expect(/^dist\/\*$/m.test(ig) && !/^!dist\//m.test(ig)).toBe(true);
    expect(existsSync(path.join(REPO_ROOT, ".gitattributes"))).toBe(false);
    expect(existsSync(path.join(REPO_ROOT, "dist/plugin/README.md"))).toBe(false);
    expect(existsSync(path.join(OUT, ".claude-plugin/plugin.json"))).toBe(true);
  });

  test("the in-repo plugin is retired: no manifest or hook in this repository", () => {
    // The root's .claude-plugin/ holds the marketplace only, never a plugin manifest.
    expect(readdirSync(path.join(REPO_ROOT, ".claude-plugin"))).toEqual(["marketplace.json"]);
    expect(existsSync(path.join(REPO_ROOT, "hooks"))).toBe(false);
  });
});

describe("Skills: claude.ai frontmatter, unique names, the documents they name", () => {
  const skills = pluginSkills();

  test("names are unique across both brains, match their folders, and follow the claude.ai name rule", () => {
    const names = skills.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) {
      const fm = matter(P(`skills/${n}/SKILL.md`)).data as Record<string, unknown>;
      expect(fm.name).toBe(n);
      expect(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n) && n.length <= 64, n).toBe(true);
    }
  });

  test("a dollar amount in a skill's main file is escaped, so Claude Code delivers it as written", () => {
    // Claude Code fills "$0", "$3" or "$12" in a skill's main file with a word passed with the skill call, in a code
    // span as anywhere else. "\$0.00" is delivered as "$0.00"; a doubled backslash does not escape.
    for (const s of skills) {
      const body = matter(readFileSync(s.file, "utf8")).content;
      const bare = body.split("\n").filter((l) => /(?<!\\)\$\d/.test(l) || /\\\\\$\d/.test(l));
      expect(bare, `${s.name}: in SKILL.md write a dollar amount with one backslash before the sign`).toEqual([]);
    }
    expect(delivered("above \\$0.00 and \\$3,604")).toBe("above $0.00 and $3,604");
  });

  test("frontmatter holds only the claude.ai keys; brain, version and required_tools are folded into metadata", () => {
    for (const s of skills) {
      const fm = matter(P(`skills/${s.name}/SKILL.md`)).data as Record<string, any>;
      expect(Object.keys(fm).filter((k) => !ALLOWED_FRONTMATTER.has(k)), s.name).toEqual([]);
      expect(Object.keys(fm.metadata).sort(), s.name).toEqual(["brain", "required_tools", "version"]);
      expect(["shared", "dtc-ecommerce", "b2b-enterprise-slg"].includes(fm.metadata.brain), s.name).toBe(true);
      expect(/^\d+\.\d+\.\d+$/.test(fm.metadata.version), s.name).toBe(true);
      const required = String(fm.metadata.required_tools).split(", ").filter(Boolean);
      expect(required.length > 0 && required.every((t) => (toolSurface as { tools: string[] }).tools.includes(t)), s.name).toBe(true);
      expect(String(fm.description).length <= 1024, s.name).toBe(true);
      for (const t of required) expect(String(fm["allowed-tools"]).includes(pluginToolName(t)), `${s.name} ${t}`).toBe(true);
    }
    expect(pluginToolName("get_dashboard_report")).toBe("mcp__plugin_attribution-brain_attribution__get_dashboard_report");
    // No other host's name, which would pre-approve any server so named.
    for (const s of skills) {
      const mcp = String((matter(P(`skills/${s.name}/SKILL.md`)).data as any)["allowed-tools"]).split(" ").filter((t) => t.startsWith("mcp__"));
      for (const t of mcp) expect(t.startsWith("mcp__plugin_attribution-brain_attribution__"), `${s.name} ${t}`).toBe(true);
    }
  });

  // Every shared document, the brain templates and the renderer ship once, at the plugin root; a skill's
  // folder holds its SKILL.md (W2e: and its examples/, and orientation's VERSION), and a composed skill is read from
  // its own folder.
  test("every document a skill names is at the plugin root or in the composed skill's folder", () => {
    for (const s of skills) {
      const allowed = ["SKILL.md", "examples", "references", ...(s.name === "orientation" ? ["VERSION"] : []), ...(s.name === "dashboard" ? ["scripts"] : [])];
      expect(readdirSync(path.join(OUT, "skills", s.name)).filter((e) => !allowed.includes(e)), s.name).toEqual([]);
      const body = P(`skills/${s.name}/SKILL.md`);
      for (const m of body.matchAll(/`\.\.\/\.\.\/([\w./-]+\.(?:md|py))`/g)) expect(existsSync(path.join(OUT, m[1])), `${s.name} names ../../${m[1]}`).toBe(true);
      for (const m of body.matchAll(/`\.\.\/([\w-]+)\/SKILL\.md`/g)) expect(existsSync(path.join(OUT, "skills", m[1], "SKILL.md")), `${s.name} names ../${m[1]}/SKILL.md`).toBe(true);
      expect(/(^|[^/\w])shared\/[a-z]/.test(body.replace(/<!-- GENERATED[^>]*-->/, "")), `${s.name}: a repository path left`).toBe(false);
      expect(/\breference\//.test(body), `${s.name}: a per-skill reference path left`).toBe(false);
    }
  });

  test("the renderer ships once, in the dashboard skill's scripts/, run as ../dashboard/scripts/render.py from a skill's folder", () => {
    expect((statSync(path.join(OUT, "skills/dashboard/scripts/render.py")).mode & 0o111) !== 0).toBe(true);
    expect(existsSync(path.join(OUT, "render.py"))).toBe(false);
    for (const n of ["recap", "dashboard", "orientation", "briefing"]) expect(existsSync(path.join(OUT, `skills/${n}/render.py`)), n).toBe(false);
    expect(P("visual-exports.md").includes("python3 ../dashboard/scripts/render.py")).toBe(true);
    expect(P("skills/briefing/SKILL.md").includes("python3 ../dashboard/scripts/render.py - --status")).toBe(true);
    // W2e: the renderer's commands are no longer pre-approved (Part B, item 3).
    expect(String((matter(P("skills/recap/SKILL.md")).data as any)["allowed-tools"]).includes("Bash(")).toBe(false);
  });

  test("the orientation skill reads the plugin Quickstart at the root for the chat tour", () => {
    expect(existsSync(path.join(OUT, "skills/orientation/QUICKSTART.md"))).toBe(false);
    expect(P("skills/orientation/SKILL.md").includes("`../../QUICKSTART.md` at the plugin's root")).toBe(true);
    expect(/^# Attribution Brain - Quickstart: add the plugin$/m.test(P("QUICKSTART.md"))).toBe(true);
    expect(/VERIFY-IN-APP|\[\[SCREENSHOT/.test(P("QUICKSTART.md"))).toBe(false);
  });
});

describe("Directory rules: what the plugin directory would hold for review or refuse", () => {
  test("no symlinks, no binaries, no .gitattributes, no root package files, no bin/, inside the size limits", () => {
    const files = walk(OUT);
    for (const f of files) expect(lstatSync(path.join(OUT, f)).isSymbolicLink(), f).toBe(false);
    expect(files.filter((f) => !/\.(md|json|py|sh)$|(^|\/)(VERSION|LICENSE)$/.test(f))).toEqual([]);
    expect(files.some((f) => f.endsWith(".gitattributes"))).toBe(false);
    expect(files.some((f) => /^bin\//.test(f) || f === "package.json" || /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|[\w-]+\.lock)$/.test(f))).toBe(false);
    expect(files.length).toBeLessThan(5000);
    expect(files.reduce((a, f) => a + statSync(path.join(OUT, f)).size, 0)).toBeLessThan(200 * 1024 * 1024);
  });
});

describe("The always-on rules: one file, the gate in the scoped hook", () => {
  test("the one always-on.md, at the plugin root, with no per-skill copies", () => {
    expect(P("always-on.md").startsWith("## ALWAYS-ON disciplines")).toBe(true);
    for (const s of pluginSkills()) expect(existsSync(path.join(OUT, "skills", s.name, "always-on.md")), s.name).toBe(false);
  });

  test("every skill (source and generated) opens with step 0, which reads the full block from the plugin root, whole, with each surface's reader", () => {
    for (const s of pluginSkills()) {
      const src = withTopics(readFileSync(s.file, "utf8"), s.file);
      const gen = P(`skills/${s.name}/SKILL.md`);
      for (const t of [src, gen]) {
        expect(/Step 0, the always-on rules\.\*\* If the `## ALWAYS-ON disciplines`\n> block is not in your context, read `\.\.\/\.\.\/always-on\.md` now, whole, before anything else \(with the Read tool where the session has one: a shell read there is cut short\): the one copy at the plugin's root/.test(t), s.name).toBe(true);
        const h1 = t.search(/^# /m);
        expect(t.indexOf("Step 0, the always-on rules") > h1 && t.indexOf("Step 0, the always-on rules") < h1 + 200, s.name).toBe(true);
      }
    }
  });

  function runHook(dir: string, root = OUT) {
    return spawnSync("bash", [path.join(root, "hooks/session-start.sh")], { env: { ...process.env, CLAUDE_PLUGIN_ROOT: root, CLAUDE_PROJECT_DIR: dir }, encoding: "utf8" });
  }
  const mk = (name: string, files: Record<string, string>) => {
    const d = path.join(TMP, name);
    for (const [f, c] of Object.entries(files)) { mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); writeFileSync(path.join(d, f), c); }
    mkdirSync(d, { recursive: true });
    return d;
  };

  test("scoped: silent in an unrelated folder, in the source repository, and in a folder setup", () => {
    expect(runHook(mk("unrelated", { "src/app.ts": "x" })).stdout).toBe("");
    expect(runHook(mk("source-repo", { "maintainer.local.md": "m", "brains/dtc-ecommerce/plan.local.md": "p" })).stdout).toBe("");
    expect(runHook(mk("folder-setup", { "CLAUDE.md": `# A folder setup\n\n${alwaysOnBlock()}`, "brains/dtc-ecommerce/plan.local.md": "p" })).stdout).toBe("");
  });

  // The gate (step 5(a)): the marked spans of the rules file, verbatim, then the read line, under every awk on the
  // PATH. macOS has its own awk; CI (ubuntu) has mawk, and gawk where installed. Each implementation is its own test,
  // named with its version, so the run records which ran where.
  const RULES = P("always-on.md");
  // The recorded current text of each gate span, in file order: scripts/guards/floor-inventory.json, each unit's gate.
  const INVENTORY = "scripts/guards/floor-inventory.json";
  const inv = JSON.parse(readFileSync(path.join(REPO_ROOT, INVENTORY), "utf8")) as Record<string, { gate?: { text: string }[] }>;
  const RECORDED = ["r3", "r10.2", "r11.1", "r11.2", "r13"].map((id) => ({ id, text: inv[id].gate![0].text }));
  const awks = ["awk", "gawk", "mawk", "original-awk", "busybox"].flatMap((name) => {
    const at = spawnSync("sh", ["-c", `command -v ${name}`], { encoding: "utf8" }).stdout.trim();
    if (!at) return [];
    // An implementation counts only if it runs a program: a BusyBox built without the awk applet says so in a message
    // that contains "awk", so its help text proves nothing.
    const args = (prog: string[]) => (name === "busybox" ? ["awk", ...prog] : prog);
    if (spawnSync(at, args(["BEGIN { print 1 }"]), { encoding: "utf8" }).stdout.trim() !== "1") return [];
    const v = spawnSync(at, name === "busybox" ? ["awk", "--help"] : name === "mawk" ? ["-W", "version"] : ["--version"], { encoding: "utf8" });
    return [{ name, at, version: ((v.stdout || v.stderr).split("\n")[0] || "version unknown").trim() }];
  });
  const shim = (a: { name: string; at: string }) => {
    const d = path.join(TMP, `awk-${a.name}`);
    mkdirSync(d, { recursive: true });
    writeFileSync(path.join(d, "awk"), a.name === "busybox" ? `#!/bin/sh\nexec "${a.at}" awk "$@"\n` : `#!/bin/sh\nexec "${a.at}" "$@"\n`, { mode: 0o755 });
    return d;
  };

  test("the awk implementations this run checks the hook with are listed in its output", () => {
    // The record of which implementations ran where: macOS's own awk locally, mawk and gawk on CI's ubuntu runner.
    console.log(`hook test awks (${process.platform}): ${awks.map((a) => `${a.name} at ${a.at} (${a.version})`).join("; ")}`);
    expect(awks.length).toBeGreaterThan(0);
  });

  test("the rules file marks the five gate spans, each its recorded current text, inside a numbered rule", () => {
    const g = gateSpans(RULES);
    expect(g.ok && !g.outside, "the markers are balanced and inside the rules").toBe(true);
    expect(g.spans.length, `marked spans against the ${RECORDED.length} recorded in ${INVENTORY}`).toBe(RECORDED.length);
    RECORDED.forEach((r, i) => expect(g.spans[i], `gate span ${r.id} differs from its recorded text in ${INVENTORY} (${r.id}.gate): a change inside a <!-- gate --> pair updates that record in the same commit`).toBe(r.text));
    for (const sp of g.spans) expect(pointers(sp), sp.slice(0, 60)).toEqual([]);
  });

  for (const a of awks) {
    test(`in a brain folder it prints the gate, then the read line, under 9,500 characters, with ${a.name} (${a.version})`, () => {
      const dir = mk("brain-folder", { "brains/b2b-enterprise-slg/brain-config.local.md": "- format_version: `1`" });
      const r = spawnSync("bash", [path.join(OUT, "hooks/session-start.sh")], { env: { ...process.env, PATH: `${shim(a)}:${process.env.PATH}`, CLAUDE_PLUGIN_ROOT: OUT, CLAUDE_PROJECT_DIR: dir }, encoding: "utf8" });
      expect(r.status).toBe(0);
      const read = readLine(path.join(OUT, "always-on.md"));
      expect(read).toMatch(/with the Read tool, not a shell command/);
      expect(r.stdout, `the hook prints the spans recorded in ${INVENTORY}, then the read line`).toBe([...RECORDED.map((x) => x.text), read].join("\n") + "\n");
      expect([...r.stdout.split(path.join(OUT, "always-on.md")).join("{{PATH}}")].length).toBeLessThanOrEqual(HOOK_LIMIT);
      expect(/\$\{/.test(r.stdout)).toBe(false);
    });
  }

  test("the root comes from CLAUDE_PLUGIN_ROOT, or else from the script's own folder", () => {
    const dir = mk("brain-folder", { "brains/b2b-enterprise-slg/brain-config.local.md": "- format_version: `1`" });
    const env = { ...process.env, CLAUDE_PROJECT_DIR: dir };
    delete (env as Record<string, string | undefined>).CLAUDE_PLUGIN_ROOT;
    const r = spawnSync("bash", [path.join(OUT, "hooks/session-start.sh")], { env, encoding: "utf8" });
    expect(r.stdout.trimEnd().endsWith(readLine(path.join(OUT, "always-on.md")))).toBe(true);
  });

  test("a rules file with no marked span prints the warning, not a bare read line", () => {
    const broken = path.join(TMP, "unmarked-plugin");
    mkdirSync(path.join(broken, "hooks"), { recursive: true });
    writeFileSync(path.join(broken, "hooks/session-start.sh"), P("hooks/session-start.sh"));
    writeFileSync(path.join(broken, "always-on.md"), RULES.replace(/<!-- \/?gate -->/g, ""));
    const r = runHook(mk("brain-folder", { "brains/dtc-ecommerce/plan.local.md": "p" }), broken);
    expect(/^WARNING \(attribution-brain\)/.test(r.stdout)).toBe(true);
  });

  test("fails loud when its files are missing; wired on every context-building SessionStart source", () => {
    const broken = path.join(TMP, "broken-plugin");
    mkdirSync(path.join(broken, "hooks"), { recursive: true });
    writeFileSync(path.join(broken, "hooks/session-start.sh"), P("hooks/session-start.sh"));
    const r = runHook(path.join(TMP, "brain-folder"), broken);
    expect(/^WARNING \(attribution-brain\)/.test(r.stdout)).toBe(true);
    const h = JSON.parse(P("hooks/hooks.json"));
    expect(h.hooks.SessionStart[0].matcher).toBe("startup|resume|clear|compact");
    expect(h.hooks.SessionStart[0].hooks[0].command).toBe('"${CLAUDE_PLUGIN_ROOT}/hooks/session-start.sh"');
  });

});

describe("The state interface: two backends, the flag off, read-only chat, format versions", () => {
  const STATE = read(docPath("state"));
  test("the interface names its operations, its three cases, and the flag, which is off", () => {
    for (const a of ["**read(kind)**", "**write(kind, content)**", "2. **Folder**", "3. **Vendor**", "4. **None**"]) expect(STATE.includes(a), a).toBe(true);
    expect(/^1\. \*\*Project\*\* - when the session has the harness's `Projects` tool/m.test(STATE), "1. **Project**").toBe(true);
    expect(vendorFlag(STATE)).toBe("off");
  });
  test("which backend: the vendor only with the flag on and both tools present", () => {
    const tools = ["mcp__plugin_attribution-brain_attribution__get_project_state", "mcp__plugin_attribution-brain_attribution__put_project_state"];
    expect(chooseBackend({ flag: "off", tools, folderTools: false })).toBe("none");
    // The Project first, then the folder, then the vendor (the future third backend).
    expect(chooseBackend({ flag: "on", tools, folderTools: false })).toBe("vendor");
    expect(chooseBackend({ flag: "on", tools, folderTools: true })).toBe("folder");
    expect(chooseBackend({ flag: "on", tools: [...tools, "Projects"], folderTools: true })).toBe("project");
    expect(chooseBackend({ flag: "on", tools: tools.slice(0, 1), folderTools: true })).toBe("folder");
    expect(chooseBackend({ flag: "off", tools: [], folderTools: true })).toBe("folder");
  });
  test("the vendor stub follows the contract: keyed by project, revisions, conflicts refused", () => {
    const v = new VendorStub(1234, "dtc-ecommerce");
    const a = v.write("plan", "# Plan\nformat_version: 1\n", null);
    expect(v.read("plan")!.revision).toBe(a.revision);
    expect(() => v.write("plan", "# Plan\nformat_version: 1\nchanged\n", null)).toThrow(/conflict/);
    expect(() => v.get({ project_id: 9999, brain: "dtc-ecommerce", kind: "plan" })).toThrow(/not this connection's project/);
  });
  test("format versions: the templates carry 1; an older file is 0 and gets a migration proposal, never a silent write", () => {
    for (const b of ["dtc-ecommerce", "b2b-enterprise-slg"]) expect(formatVersionOf(read(brainDocPath(b, "brain-config.md"))), b).toBe(1);
    const old = "# Plan and test ledger - DTC ecommerce brain\n\n- project: Acme (project 1234)\n";
    const m = proposeMigration("plan", old)!;
    expect(m.from).toBe(0);
    expect(formatVersionOf(m.proposed)).toBe(1);
    expect(proposeMigration("plan", m.proposed)).toBeNull();
    expect(/format_version:\s+1/.test(read(docPath("config-resolution")))).toBe(true);
  });
  test("the vendor contract is in the state doc, with the tool names and the payload", () => {
    const i = STATE.indexOf("## The vendor contract (summary)");
    expect(i).toBeGreaterThan(-1);
    const S = flat(STATE.slice(i));
    expect(S.includes("getprojectstate") && S.includes("putprojectstate")).toBe(true);
    for (const f of ["projectid", "expectedrevision", "formatversion", "revision"]) expect(S.includes(f), f).toBe(true);
  });
});

describe("The update test: version N installed, N+1 published, state intact", () => {
  test("the folder backend's state lives outside the plugin and survives the plugin being replaced", () => {
    const work = path.join(TMP, "marketer-folder");
    const folder = new FolderBackend(work, "dtc-ecommerce");
    const N = path.join(TMP, "cache", "1.0.0");
    const N1 = path.join(TMP, "cache", "1.0.1");
    install(N);
    folder.write("setup", "# DTC Ecommerce Brain Config - local setup\n\n- format_version:             `1`\n- project_id:                 `1234`\n", null);
    folder.write("plan", "# Plan - Acme (project 1234) - DTC ecommerce brain\nformat_version: 1\n", null);
    const before = [folder.read("setup")!.content, folder.read("plan")!.content];
    install(N1); // the update lands in its own folder, as Claude Code does
    rmSync(N, { recursive: true }); // and the old version is cleaned up
    expect([folder.read("setup")!.content, folder.read("plan")!.content]).toEqual(before);
    expect(JSON.parse(readFileSync(path.join(N1, ".claude-plugin/plugin.json"), "utf8")).version).toBe(packageVersion());
    expect(walk(N1).some((f) => /\.local\.md$/.test(f))).toBe(false); // the plugin never holds state
  });
  test("the vendor backend's state is keyed by project, so a plugin update cannot touch it", () => {
    const v = new VendorStub(1234, "dtc-ecommerce");
    const w = v.write("plan", "# Plan\nformat_version: 1\n", null);
    install(path.join(TMP, "cache", "1.0.3"));
    expect(v.read("plan")).toEqual(w);
  });
});

describe("Read-only chat: the lines, the gate, the attached plan, the pages", () => {
  test("the three save-point lines appear where the plan and setup are offered", () => {
    // No promise of timing; "not available in chat yet".
    // Plugin only; nothing says where it is available.
    const COMING = "Keeping your setup and plan between chats is not available yet.";
    for (const f of ["plugin/attribution-brain/always-on.md", docPath("state"), skillPath("briefing"), skillPath("orientation")]) expect(flat(read(f)).includes(COMING), f).toBe(true);
    const B = flat(read(skillPath("briefing")));
    expect(B.includes("I can give you this plan as a file to keep. I'll show you exactly what's in it first.")).toBe(true);
    expect(B.includes("Your plan file is updated; here it is to keep.")).toBe(true);
    // The scheduled check runs in chat, so it is offered there, never "coming to chat".
    expect(/A short summary every Monday is available in the folder setup today, coming to chat\./.test(flat(read(skillPath("weekly-pacing-review"))))).toBe(false);
  });
  test("an attached plan file in the brain's format is read, checked and offered back through the gate; nothing else is imported", () => {
    const O = flat(read(skillPath("orientation")));
    expect(/a plan file the customer attached in the brain's own format/.test(O) && /Nothing else is imported\./.test(O)).toBe(true);
    expect(/A file in any other format is not imported/.test(flat(read(docPath("state"))))).toBe(true);
  });
  test("pages in chat: the preview is sandbox scratch, the finalize names the output folder, the renderer refuses anything else", () => {
    const V = flat(read(docPath("visual-exports")));
    expect(/In Claude chat \(no preview beat\)/.test(V) && /--finalize <name> --outdir <output folder>/.test(V)).toBe(true);
    const out = path.join(TMP, "sandbox-out");
    const work = path.join(TMP, "sandbox-work");
    mkdirSync(path.join(work, "exports/.preview"), { recursive: true });
    mkdirSync(out, { recursive: true });
    writeFileSync(path.join(work, "exports/.preview/dashboard.json"), read("eval/synthetic-fixtures/visual/dashboard.dtc.json"));
    const render = path.join(OUT, "skills/dashboard/scripts/render.py") /* W2e: in the dashboard skill's scripts/ */;
    const bad = spawnSync("python3", [render, "exports/.preview/dashboard.json", "--finalize", "../elsewhere", "--outdir", out], { cwd: work, encoding: "utf8" });
    expect(bad.status).toBe(2);
    const ok = spawnSync("python3", [render, "exports/.preview/dashboard.json", "--finalize", "acme-dashboard-2026-10-08a", "--outdir", out], { cwd: work, encoding: "utf8" });
    expect(ok.status, ok.stderr).toBe(0);
    expect(readdirSync(out).sort()).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md"]); // the data file is scratch, never handed over
    expect(existsSync(path.join(work, "exports"))).toBe(false); // the preview is gone, and its folders with it
  });
  test("the MMM export runs as a download with the same no-file fallback", () => {
    const M = flat(read(skillPath("mmm-export")));
    expect(/In Claude chat the export runs as a download/.test(M) && /labeled weekly report links with the modeler notes/.test(M)).toBe(true);
  });
});

describe("The surface, the probe order, the connection, the two connections", () => {
  const O = flat(read(skillPath("orientation")));
  test("the surface is decided from capabilities and named in the audit line", () => {
    expect(/The surface\. Decided once, from what the session can do, never asked/.test(O)).toBe(true);
  });
  test("the cloud probes python3 first; a local surface probes nothing", () => {
    const raw = read(skillPath("orientation"));
    expect(raw.includes(`python3 -c 'print("python3")' 2>/dev/null || perl -e 'print "perl\\n"' 2>/dev/null || node -e 'console.log("node")' 2>/dev/null || echo none`)).toBe(true);
    expect(raw.includes(`perl -e 'print "perl\\n"' 2>/dev/null || python3 -c 'print("python3")' 2>/dev/null || node -e 'console.log("node")' 2>/dev/null || echo none`)).toBe(false);
  });
  test("connection steps per surface, the Team and Enterprise branch, VERIFY flags for maintainers", () => {
    const raw = read(skillPath("orientation"));
    const a1 = flat(raw.slice(raw.indexOf("### A1."), raw.indexOf("### A2.")));
    expect(/In Claude chat: 1\. Open Customize and choose Connectors\./.test(a1)).toBe(true);
    expect(/an Owner of your Claude organization adds it first/.test(a1) && /installing the plugin doesn't add it/.test(a1)).toBe(true);
    expect(/VERIFY-IN-APP: the chat path to Connectors/.test(raw)).toBe(true);
  });
  test("two connections open: the account connector is preferred and named nowhere (not even the audit line)", () => {
    expect(/Two connections open\. In Claude Code the account's connector and the plugin's own Attribution server/.test(O) && /the account connector when both are live/.test(O) && /It is named nowhere/.test(O)).toBe(true);
  });
  test("orientation's description is the first stop on a first message, and later only the plan-item re-read, within 1,024 characters; the briefing's is narrow", () => {
    const d = (read(skillPath("orientation")).match(/^description: (.*)$/m) ?? ["", ""])[1];
    expect(d.length).toBeLessThanOrEqual(1024);
    expect(d.startsWith("First stop on a session's first message") && d.includes('"remember my setup"') && /its first question about this project's marketing/.test(d)).toBe(true);
    expect(/later, re-reads a saved plan item on request/.test(d) && /Do not use for any other later question/.test(d)).toBe(true);
    for (const w of ["a recap", "a dashboard", "a keyword leak report", "a hand-off list", "the Monday summary", "Load this first"]) expect(d.includes(w), w).toBe(false);
    const b = (read(skillPath("briefing")).match(/^description: (.*)$/m) ?? ["", ""])[1];
    expect(/whatever it said/.test(b)).toBe(false);
  });
});

describe("Rule amendments (always-on rules 1, 10, 11, 13, 15, 16)", () => {
  for (const f of ["plugin/attribution-brain/always-on.md"]) {
    test(`${f} carries all six, in plain words`, () => {
      const t = flat(read(f));
      expect(/python3, then perl, then node/.test(t), "rule 1").toBe(true);
      expect(/Where it applies:/.test(t) && /brain folder/.test(t), "rule 10 scope").toBe(true);
      expect(/Customize/.test(t) && /an Owner adds the connector/.test(t), "rule 10 connection").toBe(true);
      expect(/not available (in chat )?yet/.test(t) && /sandbox scratch/.test(t), "rule 11").toBe(true);
      expect(/for the surface in use/.test(t), "rule 13").toBe(true);
      expect(/sandbox's plugin folder, its skill folders and the plugin root/.test(t), "rule 15 (the plugin root)").toBe(true);
      expect(/downloadable plan/.test(t), "rule 16").toBe(true);
    });
  }
  test("the count is 17 (rule 17, fixed lines, since the floor amendment)", () => {
    expect(/^16\. \*\*Open corrections/m.test(alwaysOnBlock()) && /^17\. \*\*Fixed lines/m.test(alwaysOnBlock()) && !/^18\. \*\*/m.test(alwaysOnBlock())).toBe(true);
  });
});

describe("Two Quickstarts and the chat tour", () => {
  test("'Add the plugin', built from its source", () => {
    expect(/^# Attribution Brain - Quickstart: add the plugin$/m.test(read("docs/quickstart/plugin.md"))).toBe(true);
    const q = read("docs/quickstart/plugin.md");
    // Section 3 is "Keep your settings and plan"; the rest move down one.
    for (const h of ["## 1. What you need", "## 2. Make a Claude Project for your account", "## 3. Install the plugin", "## 4. Your first chat", "## 5. What to try next", "### Get it every morning", "## 6. What it will never do", "## 7. Feedback"]) expect(q.includes(h), h).toBe(true);
    expect(/\[\[SCREENSHOT: plugin-add\]\]/.test(q) && /an Owner of your Claude organization/.test(q)).toBe(true);
  });
});

describe("Claude plugin validate --strict on the plugin folder", () => {
  const has = spawnSync("claude", ["--version"], { encoding: "utf8" }).status === 0;
  test.skipIf(!has)("validation passes with warnings treated as errors", () => {
    const r = spawnSync("claude", ["plugin", "validate", OUT, "--strict"], { encoding: "utf8", timeout: 120000 });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(/Validation passed/.test(r.stdout)).toBe(true);
  }, 150000);
});
