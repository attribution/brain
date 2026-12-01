import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { BRAINS, REPO_ROOT, RENDER_PATH, brainDocPath, docPath } from "../scripts/plugin-paths.js";

// Three lists name the brain's settings: the brain templates (brain-config.md), the settings list (settings.md's
// tables) and the page renderer's DASH_SETTINGS, which keeps its own copy of each default. This holds them in step:
// every settings row names a field its brain's template has, every renderer setting has a row, and where two or three
// of them state a default, the defaults agree.

type Brain = (typeof BRAINS)[number];
type Row = { table: string; brains: Brain[]; key: string; generic: string; field: string };
type RenderSetting = { key: string; generic: Partial<Record<Brain, number | string>>; form: string };

const read = (rel: string) => readFileSync(path.join(REPO_ROOT, rel), "utf8");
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
    rows.push({ table, brains, key: cells[0].replace(/`/g, ""), generic: cells[2], field: cells[cells.length - 1] });
  }
  return rows;
}

/** A template's fields, nested ones as `parent.child`, each with the text after its colon. */
function templateFields(md: string): Map<string, string> {
  const fields = new Map<string, string>();
  let parent = "";
  for (const line of md.split("\n")) {
    const top = line.match(/^- (\w+):\s*(.*)$/), nested = line.match(/^ {4}- (\w+):\s*(.*)$/);
    if (top) { parent = top[1]; fields.set(top[1], top[2]); }
    else if (nested && parent) fields.set(`${parent}.${nested[1]}`, nested[2]);
  }
  return fields;
}

/** The renderer's DASH_SETTINGS (key, generic value per brain, form), and the goal, whose generic value
 * dash_settings() supplies on its own (ecommerce only: the B2B page does not read the goal, by design). */
function renderSettings(py: string): RenderSetting[] {
  const block = py.slice(py.indexOf("DASH_SETTINGS = ("), py.indexOf("\n)\n", py.indexOf("DASH_SETTINGS = (")));
  const settings: RenderSetting[] = [...block.matchAll(/\(\s*"(\w+)",\s*"[^"]*",\s*\{([^}]*)\},\s*\([^)]*\),\s*"(\w+)"\s*\)/g)].map((m) => ({
    key: m[1],
    generic: Object.fromEntries([...m[2].matchAll(/"([\w-]+)":\s*([\d_.]+)/g)].map((v) => [v[1], Number(v[2].replace(/_/g, ""))])),
    form: m[3],
  }));
  // Every entry opens a line with `("`; one the matcher skips (a new layout) fails here rather than passing unchecked.
  const entries = (block.match(/^\s*\("/gm) ?? []).length;
  if (settings.length !== entries) throw new Error(`render.py: DASH_SETTINGS has ${entries} entries, the parser read ${settings.length}`);
  const goal = py.match(/if brain == "dtc-ecommerce":\s+g = vals\.get\("primary_goal"\)\s+out\["goal"\] = \("([\w ]+)", False\)/);
  if (!goal) throw new Error("render.py: dash_settings() no longer supplies the goal's generic value where this test looks");
  return [...settings, { key: "primary_goal", generic: { [DTC]: goal[1] }, form: "word" }];
}

const EMPTY = new Set(["[]", "{}", "null", "<unset>"]);
const backticked = (s: string) => s.match(/`([^`]*)`/)?.[1] ?? null;
/** The amount in a value as any of the three writes it: `0.25`, `25%` and `25.0` are one percentage; `-$100 net`, a $100 loss, `100.0` one loss. */
function amount(s: string, pct: boolean): number | null {
  const m = s.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const v = Number(m[1]);
  return pct && !s.includes("%") && v <= 1 ? Math.round(v * 10000) / 100 : v;
}

type Lists = { settings: string; templates: Record<Brain, string>; render: string };
const LISTS: Lists = {
  settings: read(docPath("settings")),
  templates: { [DTC]: read(brainDocPath(DTC, "brain-config.md")), [B2B]: read(brainDocPath(B2B, "brain-config.md")) } as Record<Brain, string>,
  render: read(RENDER_PATH),
};

/** A row's setup-file field: the backticked field, null for a parenthesis (no field), or why the cell is neither. */
function rowField(r: Row): { field: string | null } | { malformed: string } {
  if (/^\(.*\)$/.test(r.field)) return { field: null };
  const m = r.field.match(/^`([\w.]+)`$/);
  return m ? { field: m[1] } : { malformed: `settings.md's ${r.table} row \`${r.key}\` has a setup-file field cell that is neither a backticked field nor a parenthesis: ${r.field}` };
}

/** Rows of settings.md naming a setup-file field the brain's template lacks, or no readable field at all. */
function missingTemplateFields(l: Lists): string[] {
  const out: string[] = [];
  for (const r of settingsRows(l.settings)) {
    const f = rowField(r);
    if ("malformed" in f) { out.push(f.malformed); continue; }
    const field = f.field;
    if (!field) continue;
    for (const b of r.brains) if (!templateFields(l.templates[b]).has(field))
      out.push(`settings.md's ${r.table} row \`${r.key}\` names the setup-file field \`${field}\`, which the ${b} template (brain-config.md) lacks`);
  }
  return out;
}

/** Renderer settings with no settings.md row for a brain the renderer serves them to. */
function missingSettingsRows(l: Lists): string[] {
  const rows = settingsRows(l.settings);
  return renderSettings(l.render).flatMap((s) => (Object.keys(s.generic) as Brain[])
    .filter((b) => !rows.some((r) => r.key === s.key && r.brains.includes(b)))
    .map((b) => `the renderer's setting \`${s.key}\` (${b}, DASH_SETTINGS in render.py) has no row in settings.md's tables for that brain`));
}

/** Settings whose default differs between the template, settings.md and the renderer, where each states one. */
function unequalDefaults(l: Lists): string[] {
  const out: string[] = [];
  const render = renderSettings(l.render);
  for (const r of settingsRows(l.settings)) {
    const f = rowField(r);
    const field = "field" in f ? f.field : null;
    if (!field) continue;
    for (const b of r.brains) {
      const raw = templateFields(l.templates[b]).get(field);
      const t = raw === undefined ? null : backticked(raw) ?? raw.trim();
      if (t === null || t.startsWith("<your_") || t.startsWith("(")) continue;
      const rs = render.find((s) => s.key === r.key && s.generic[b] !== undefined);
      const where = `\`${r.key}\` (${b})`;
      if (EMPTY.has(t)) {
        if (!/^none\b/.test(r.generic)) out.push(`${where}: the template's \`${field}\` is ${t}, settings.md's generic value is "${r.generic}"`);
      } else if (t.startsWith("[")) {
        const names = (JSON.parse(t) as string[]).join(", ");
        if (names !== r.generic) out.push(`${where}: the template's \`${field}\` lists ${names}, settings.md's generic value is "${r.generic}"`);
      } else if (/\d/.test(t)) {
        const pct = rs?.form === "pct" || r.generic.includes("%");
        const [tv, sv] = [amount(t, pct), amount(r.generic, pct)];
        if (tv !== sv) out.push(`${where}: the template's \`${field}\` is ${t} (${tv}), settings.md's generic value is "${r.generic}" (${sv})`);
        if (rs && rs.generic[b] !== tv) out.push(`${where}: the template's \`${field}\` is ${t} (${tv}), the renderer's generic value is ${rs.generic[b]}`);
      } else {
        if (!r.generic.startsWith(t)) out.push(`${where}: the template's \`${field}\` is ${t}, settings.md's generic value is "${r.generic}"`);
        if (rs && rs.generic[b] !== t) out.push(`${where}: the template's \`${field}\` is ${t}, the renderer's generic value is ${rs.generic[b]}`);
      }
    }
  }
  return out;
}

describe("The templates, the settings list and the renderer name the same settings", () => {
  test("the parsers find each list", () => {
    const rows = settingsRows(LISTS.settings);
    expect(new Set(rows.map((r) => r.table))).toEqual(new Set(["both brains", "ecommerce", "B2B", "objective"]));
    expect(rows.length).toBeGreaterThanOrEqual(30);
    expect(renderSettings(LISTS.render).map((s) => s.key).length).toBeGreaterThanOrEqual(9);
    for (const b of BRAINS) expect(templateFields(LISTS.templates[b]).has("unknown_source_alert_share"), b).toBe(true);
  });
  test("every settings row names a field its brain's template has, or says it has none", () => {
    expect(missingTemplateFields(LISTS)).toEqual([]);
  });
  test("every renderer setting has a row in settings.md for each brain it serves", () => {
    expect(missingSettingsRows(LISTS)).toEqual([]);
  });
  test("where the template, settings.md and the renderer each state a default, the defaults agree", () => {
    expect(unequalDefaults(LISTS)).toEqual([]);
  });
});

describe("Each check fails when a setting is added to one list and not the others", () => {
  const STEP_CAP_ROW = "| `step_cap` | step cap | 25% | a percentage, 1% to 100% | `max_spend_shift_per_period` |";
  test("a settings row whose field no template has", () => {
    const settings = LISTS.settings.replace(STEP_CAP_ROW, `${STEP_CAP_ROW}\n| \`pace_line\` | pace line | 5% | a percentage | \`pace_line\` |`);
    const p = missingTemplateFields({ ...LISTS, settings });
    expect(p.length).toBe(2);
    expect(p[0]).toMatch(/`pace_line`.*the dtc-ecommerce template/);
  });
  test("a settings row whose field cell is neither a backticked field nor a parenthesis", () => {
    const settings = LISTS.settings.replace(STEP_CAP_ROW, `${STEP_CAP_ROW}\n| \`pace_line\` | pace line | 5% | a percentage | pace_line |`);
    expect(missingTemplateFields({ ...LISTS, settings })).toEqual([
      "settings.md's both brains row `pace_line` has a setup-file field cell that is neither a backticked field nor a parenthesis: pace_line",
    ]);
  });
  test("a renderer setting written across lines is still read", () => {
    const render = LISTS.render.replace("DASH_SETTINGS = (\n", 'DASH_SETTINGS = (\n    ("pace_line", "pace line",\n     {"b2b-enterprise-slg": 5.0},\n     (1.0, 100.0), "pct"),\n');
    expect(missingSettingsRows({ ...LISTS, render })).toEqual([
      "the renderer's setting `pace_line` (b2b-enterprise-slg, DASH_SETTINGS in render.py) has no row in settings.md's tables for that brain",
    ]);
  });
  test("a renderer setting with no settings row", () => {
    const render = LISTS.render.replace("DASH_SETTINGS = (\n", 'DASH_SETTINGS = (\n    ("pace_line", "pace line", {"b2b-enterprise-slg": 5.0}, (1.0, 100.0), "pct"),\n');
    expect(missingSettingsRows({ ...LISTS, render })).toEqual([
      "the renderer's setting `pace_line` (b2b-enterprise-slg, DASH_SETTINGS in render.py) has no row in settings.md's tables for that brain",
    ]);
  });
  test("a default changed in one list", () => {
    const templates = { ...LISTS.templates, [B2B]: LISTS.templates[B2B].replace("- recent_spend_change_share:  `50%`", "- recent_spend_change_share:  `40%`") };
    const p = unequalDefaults({ ...LISTS, templates });
    expect(p.length).toBe(2);
    expect(p.every((x) => x.startsWith("`recent_spend_change_share` (b2b-enterprise-slg)"))).toBe(true);
    expect(p[1]).toMatch(/the renderer's generic value is 50$/);
    const render = LISTS.render.replace('("ramp_band", "ramp band", {"dtc-ecommerce": 10.0}', '("ramp_band", "ramp band", {"dtc-ecommerce": 15.0}');
    expect(unequalDefaults({ ...LISTS, render })).toEqual(["`ramp_band` (dtc-ecommerce): the template's `objective.ramp_band` is 10% (10), the renderer's generic value is 15"]);
    const goal = LISTS.render.replace('out["goal"] = ("blended", False)', 'out["goal"] = ("growth", False)');
    expect(unequalDefaults({ ...LISTS, render: goal })).toEqual(["`primary_goal` (dtc-ecommerce): the template's `primary_goal` is blended, the renderer's generic value is growth"]);
  });
});
