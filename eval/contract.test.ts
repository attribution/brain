import { describe, expect, test } from "vitest";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import matter from "gray-matter";
import { validateFramework, validateOverrides } from "../scripts/validate-framework.js";
import {
  BRAINS, REPO_ROOT, brainAbs, brainDocPath, docPath, pluginSkills, projectMethodErrors, referenceFiles,
  rootDocs, topicDocs, withTopics,
} from "../scripts/plugin-paths.js";

// What the brain calls exists: required_tools ⊆ the tool surface; the Projects methods the brain names are real;
// settings rows ↔ config templates; mapped config fields exist; the decision frameworks pass their validator.

const raw = (rel: string) => readFileSync(path.join(REPO_ROOT, rel), "utf8");
const read = (rel: string) => withTopics(raw(rel), rel);
/** A temporary copy of a real repository file; returns the copy's path. */
function tempCopy(rel: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), "contract-"));
  const to = path.join(dir, path.basename(rel));
  copyFileSync(path.join(REPO_ROOT, rel), to);
  return to;
}
/** Rewrite a temporary copy in place and return its new text. */
function edit(file: string, change: (t: string) => string): string {
  const before = readFileSync(file, "utf8");
  const after = change(before);
  expect(after, `the edit changed ${file}`).not.toBe(before);
  writeFileSync(file, after);
  return after;
}

// =====================================================================
// The Attribution MCP tool surface
// =====================================================================

describe("required_tools: every skill names only tools in the surface", () => {
  const SURFACE = JSON.parse(raw("scripts/mcp-tool-surface.json")) as { catalog: string; tools: string[]; optional_tools: string[] };
  const surface = new Set(SURFACE.tools ?? []);
  const SKILLS = pluginSkills();

  /** As scripts/lint-skills.ts reads it: `metadata.required_tools`, a comma-separated string. */
  function requiredToolsOf(file: string): string[] | null {
    const rt = (matter(readFileSync(file, "utf8")).data as { metadata?: { required_tools?: unknown } }).metadata?.required_tools;
    return typeof rt === "string" ? rt.split(",").map((t) => t.trim()).filter(Boolean) : null;
  }

  test("canonical MCP tool-surface list is present and non-empty", () => {
    expect(Array.isArray(SURFACE.tools) && SURFACE.tools.length > 0,
      "scripts/mcp-tool-surface.json must expose a non-empty tools[] array").toBe(true);
  });

  test("every skill declares a non-empty required_tools list (metadata, a string)", () => {
    expect(SKILLS.length).toBe(11);
    for (const s of SKILLS) {
      const rt = requiredToolsOf(s.file);
      expect(rt !== null && rt.length > 0, `${s.name}: metadata.required_tools is missing, not a string, or empty`).toBe(true);
    }
  });

  test("every skill's required_tools ⊆ the canonical surface", () => {
    let checked = 0;
    for (const s of SKILLS) {
      for (const t of requiredToolsOf(s.file) ?? []) {
        checked++;
        expect(surface.has(t), `${s.name}: required_tools names "${t}", absent from scripts/mcp-tool-surface.json`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThanOrEqual(SKILLS.length);
  });

  test("the canonical tool surface is declared stable-catalog only, and lists no known preview tool", () => {
    expect(SURFACE.catalog).toBe("stable");
    for (const t of ["get_filter_spend", "get_conversion_paths", "request_report"]) {
      expect(SURFACE.tools.includes(t), `preview tool ${t} must not be in the stable surface`).toBe(false);
    }
  });

  test("the month-report tools and the brain's own tools are stable (attribution-mcp-server #163), and none is optional", () => {
    for (const t of ["get_timeframe_report", "get_channel_performance_report", "get_brain_windows", "get_brain_status_words", "check_brain_page", "render_brain_page"]) {
      expect(SURFACE.tools.includes(t), `${t} must be in the stable surface`).toBe(true);
    }
    expect(SURFACE.optional_tools).toEqual([]);
  });
});

// =====================================================================
// The Projects tool
// =====================================================================

describe("The Projects tool contract", () => {
  type Method = { args: string[]; returns: string };
  const S = JSON.parse(raw("scripts/project-tool-surface.json")) as { tool: string; methods: Record<string, Method> };
  /** Every file the lint runs projectMethodErrors over: each SKILL.md, each references/ file, each shared document and topic file. */
  const PROJECT_DOCS = [
    ...pluginSkills().map((s) => path.relative(REPO_ROOT, s.file)),
    ...referenceFiles(),
    ...[...rootDocs(), ...topicDocs()].map((d) => docPath(d)),
  ];

  test("one tool, seven methods, the signatures as observed", () => {
    expect(S.tool).toBe("Projects");
    expect(Object.keys(S.methods)).toEqual(["project_info", "project_read", "project_search", "project_write", "project_delete", "project_memory_list", "project_memory_read"]);
    expect(S.methods.project_search.args).toEqual(["query (min 1 char)", "n (1-15, default 5)"]);
    expect(S.methods.project_write.args[1].includes("exactly one") && S.methods.project_write.returns.includes("a NEW bare filename (no \"/\") is namespaced to")).toBe(true);
    expect(S.methods.project_delete.args).toEqual(["path (text docs only; file uploads are read-only through this tool)"]);
    expect(S.methods.project_memory_read.args).toEqual(["path (from the list; read-only)"]);
  });

  test("the brain names only listed Projects methods, and a never-called one only on a line that says never", () => {
    expect(PROJECT_DOCS.length).toBeGreaterThan(pluginSkills().length);
    const errors = PROJECT_DOCS.flatMap((f) => projectMethodErrors(f, raw(f)));
    expect(errors).toEqual([]);
  });

  test("the check fails on a copy of a real document that misnames a method", () => {
    const rel = docPath("config-resolution/config-write-gate");
    const copy = tempCopy(rel);
    const text = edit(copy, (t) => t.replace("`project_write`", "`project_writ`"));
    const errors = projectMethodErrors(rel, text);
    expect(errors.length).toBe(1);
    expect(errors[0]).toContain("\"project_writ\" is not a Projects method");
  });

  test("the lint's file list reads every shared document's topic files", () => {
    const onDisk = rootDocs().flatMap((d) => existsSync(brainAbs(d)) ? readdirSync(brainAbs(d)).filter((f) => f.endsWith(".md")).map((f) => `${d}/${f.slice(0, -3)}`) : []);
    expect(onDisk.length).toBeGreaterThan(0);
    expect(topicDocs().sort()).toEqual(onDisk.sort());
  });
});

// =====================================================================
// Settings rows and the brain templates
// =====================================================================

type Brain = (typeof BRAINS)[number];
type Row = { table: string; brains: Brain[]; key: string; field: string };
const DTC: Brain = "dtc-ecommerce";
const B2B: Brain = "b2b-enterprise-slg";

/** Each settings table's rows, with the brains the bold line or heading above the table names. */
function settingsRows(md: string): Row[] {
  const rows: Row[] = [];
  let table = "", brains: Brain[] | null = null;
  for (const line of md.split("\n")) {
    if (/^\*\*Both brains\b/.test(line)) [table, brains] = ["both brains", [DTC, B2B]];
    else if (/^\*\*The ecommerce brain adds\b/.test(line)) [table, brains] = ["ecommerce", [DTC]];
    else if (/^\*\*The B2B brain adds\b/.test(line)) [table, brains] = ["B2B", [B2B]];
    else if (/^## 1b\. The objective \(ecommerce\)/.test(line)) [table, brains] = ["objective", [DTC]];
    else if (/^## /.test(line)) [table, brains] = ["", null];
    const cells = line.startsWith("| `") ? line.slice(2, -2).split(" | ") : null;
    if (!cells) continue;
    if (!brains) throw new Error(`settings.md: a settings row with no brain named above its table: ${line}`);
    rows.push({ table, brains, key: cells[0].replace(/`/g, ""), field: cells[cells.length - 1] });
  }
  return rows;
}

/** A template's fields, nested ones as `parent.child`. */
function templateFields(md: string): Set<string> {
  const fields = new Set<string>();
  let parent = "";
  for (const line of md.split("\n")) {
    const top = line.match(/^- (\w+):/), nested = line.match(/^ {4}- (\w+):/);
    if (top) { parent = top[1]; fields.add(top[1]); }
    else if (nested && parent) fields.add(`${parent}.${nested[1]}`);
  }
  return fields;
}

/** Rows of settings.md naming a setup-file field the brain's template lacks, or no readable field at all. */
function missingTemplateFields(settings: string, templates: Record<Brain, string>): string[] {
  const out: string[] = [];
  for (const r of settingsRows(settings)) {
    if (/^\(.*\)$/.test(r.field)) continue; // a parenthesis: the row has no setup-file field
    const m = r.field.match(/^`([\w.]+)`$/);
    if (!m) { out.push(`settings.md's ${r.table} row \`${r.key}\` has a setup-file field cell that is neither a backticked field nor a parenthesis: ${r.field}`); continue; }
    for (const b of r.brains) if (!templateFields(templates[b]).has(m[1]))
      out.push(`settings.md's ${r.table} row \`${r.key}\` names the setup-file field \`${m[1]}\`, which the ${b} template (brain-config.md) lacks`);
  }
  return out;
}

describe("The settings list and the brain templates name the same settings", () => {
  test("every settings row names a field its brain's template has, or says it has none", () => {
    const settings = raw(docPath("settings"));
    expect(settingsRows(settings).length).toBeGreaterThan(0);
    const templates = { [DTC]: raw(brainDocPath(DTC, "brain-config.md")), [B2B]: raw(brainDocPath(B2B, "brain-config.md")) } as Record<Brain, string>;
    expect(missingTemplateFields(settings, templates)).toEqual([]);
  });
});

// =====================================================================
// The decision frameworks
// =====================================================================

describe("The decision frameworks pass their validator", () => {
  const DF_PATH = docPath("decision-framework");

  test("the shared core passes its own swap contract", () => {
    expect(validateFramework(read(DF_PATH)).problems).toEqual([]);
  });

  for (const brain of BRAINS) {
    const file = brainDocPath(brain, "decision-framework.md");
    test(`${brain}: override headings name only known section IDs`, () => {
      expect(validateOverrides(read(file)).problems).toEqual([]);
    });
    test(`${brain}: every mapped config field exists in that brain's brain-config.md`, () => {
      const body = read(file);
      const config = read(brainDocPath(brain, "brain-config.md"));
      const map = body.slice(body.indexOf("## Section-to-config map"));
      const table = map.slice(0, map.indexOf("\n## ", 5));
      const fields = [...table.matchAll(/`([a-z][a-z0-9_]+)`/g)].map((m) => m[1]);
      expect(fields.length).toBeGreaterThan(0);
      for (const f of fields) expect(new RegExp(`^- ${f}:`, "m").test(config), `${brain}: mapped field ${f} not in brain-config.md`).toBe(true);
    });
  }

  test("a copy of the real framework with one section heading deleted fails, naming the missing id", () => {
    const copy = tempCopy(DF_PATH);
    const text = edit(copy, (t) => t.replace(/^## DF-STEP - .*\n/m, ""));
    const r = validateFramework(withTopics(text));
    expect(r.ok).toBe(false);
    expect(r.problems).toEqual(["missing section heading: ## DF-STEP"]);
  });

  test("a copy of the real framework whose DF-GRAMMAR drops one field fails, naming it", () => {
    const copy = tempCopy(DF_PATH);
    const text = edit(copy, (t) => {
      const a = t.search(/^## DF-GRAMMAR\b/m);
      const b = a + 1 + t.slice(a + 1).search(/^## /m);
      return t.slice(0, a) + t.slice(a, b).replace(/duration/gi, "span") + t.slice(b);
    });
    const r = validateFramework(withTopics(text));
    expect(r.ok).toBe(false);
    expect(r.problems).toEqual(["DF-GRAMMAR does not name the grammar field: duration"]);
  });

  test("a copy of a real override file with an unknown section id is refused", () => {
    const copy = tempCopy(brainDocPath("dtc-ecommerce", "decision-framework.md"));
    const text = edit(copy, (t) => t.replace(/^## DF-TEST - /m, "## DF-NOSUCH - "));
    const r = validateOverrides(text);
    expect(r.ok).toBe(false);
    expect(r.problems).toEqual(["unknown section ID in override heading: ## DF-NOSUCH"]);
  });
});
