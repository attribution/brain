import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RENDER_PATH } from "../scripts/plugin-paths.js";

// The renderer's --api mode: one JSON request on standard input, one JSON answer on standard output, for a server
// that holds the data in memory. Its answers are what the command-line modes print, to the byte; it reads and
// writes no file; and data that is not shaped as its data file describes is refused in one line, never a traceback.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const FX = path.join(REPO_ROOT, "eval", "synthetic-fixtures");
const SNAP = path.join(REPO_ROOT, "eval", "visual-snapshots");
type Data = Record<string, any>;
type Answer = { ok: boolean; text: string; errors?: string[]; md?: string; html?: string; stem?: string; misshaped?: boolean };

const PAGES = ["visual", "ramp"].flatMap((folder) =>
  readdirSync(path.join(FX, folder)).filter((f) => f.endsWith(".json")).sort().map((f) => `${folder}/${f}`));
const SNAPPED = readdirSync(SNAP).filter((f) => f.endsWith(".html")).map((f) => f.replace(/\.html$/, "")).sort();
const raw = (p: string) => readFileSync(path.join(FX, p), "utf8");
const load = (p: string): Data => JSON.parse(raw(p));

function api(req: unknown, input = JSON.stringify(req), cwd?: string): { code: number | null; stdout: string; stderr: string; answer: Answer } {
  const r = spawnSync("python3", ["-I", RENDER, "--api"], { input, encoding: "utf8", cwd });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr, answer: JSON.parse(r.stdout) as Answer };
}
const cli = (args: string[], input?: string) => spawnSync("python3", ["-I", RENDER, ...args], { input, encoding: "utf8" });
/** The command line's answer as the api gives it: what it printed, and whether it refused. */
const printed = (r: ReturnType<typeof cli>) => ({ ok: r.status === 0, text: r.status === 0 ? r.stdout : r.stderr });

describe("The api mode gives what the command line gives", () => {
  test("there are page fixtures and snapshots to compare", () => {
    expect(PAGES.length).toBeGreaterThan(6);
    expect(SNAPPED.length).toBeGreaterThan(4);
  });

  for (const p of PAGES) {
    test(`check, ${p}: the same words as --check, fit or refused`, () => {
      const want = printed(cli(["-", "--check"], raw(p)));
      const got = api({ op: "check", page: load(p) });
      expect(got.code).toBe(0);
      expect(got.stderr).toBe("");
      expect({ ok: got.answer.ok, text: got.answer.text }).toEqual(want);
      if (want.ok) expect(want.text.endsWith(got.answer.md!)).toBe(true);
      else expect(got.answer.errors!.map((e) => `- ${e}`).join("\n") + "\n").toBe(want.text.slice(want.text.indexOf("\n") + 1));
      expect(got.answer.html).toBeUndefined();
    });

    test(`status, ${p}: the same words as the status mode, fit or refused`, () => {
      const want = printed(cli(["-", "--status"], raw(p)));
      const got = api({ op: "status", rows: load(p) });
      expect(got.code).toBe(0);
      expect({ ok: got.answer.ok, text: got.answer.text }).toEqual(want);
    });
  }

  for (const n of SNAPPED) {
    test(`page, ${n}: the drawn page and its twin are the snapshot's, to the byte`, () => {
      const got = api({ op: "page", page: load(`visual/${n}.json`) });
      expect(got.answer.ok, got.answer.text).toBe(true);
      expect(got.answer.html).toBe(readFileSync(path.join(SNAP, `${n}.html`), "utf8"));
      expect(got.answer.md).toBe(readFileSync(path.join(SNAP, `${n}.md`), "utf8"));
    });
  }

  const WINDOWS: Array<[Data, string[]]> = [
    [{ as_of: "2026-12-03" }, ["2026-12-03"]],
    [{ as_of: "2026-12-03", brain: "dtc-ecommerce", horizon_days: 7 }, ["2026-12-03", "--brain", "dtc-ecommerce", "--horizon", "7"]],
    [{ as_of: "2026-02-10", brain: "b2b-enterprise-slg" }, ["2026-02-10", "--brain", "b2b-enterprise-slg"]],
    [{ as_of: "2026-02-10", brain: "b2b-enterprise-slg", horizon_days: 30 }, ["2026-02-10", "--brain", "b2b-enterprise-slg", "--horizon", "30"]],
    [{ as_of: "2026-12-03", horizon_days: 400 }, ["2026-12-03", "--horizon", "400"]],
    [{ as_of: "2026-12-03", horizon_days: 0 }, ["2026-12-03", "--horizon", "0"]],
    [{ as_of: "not a date" }, ["not a date"]],
    [{ as_of: "2026-12-03", brain: "another" }, ["2026-12-03", "--brain", "another"]],
  ];
  for (const [req, args] of WINDOWS) {
    test(`windows, ${JSON.stringify(req)}: the same words as --window ${args.join(" ")}`, () => {
      const got = api({ op: "windows", ...req });
      expect(got.code).toBe(0);
      expect({ ok: got.answer.ok, text: got.answer.text }).toEqual(printed(cli(["--window", ...args])));
    });
  }

  test("windows: a horizon that is not whole days is refused as the command line refuses it; a missing date too", () => {
    const refusal = cli(["--window", "2026-12-03", "--horizon", "7.5"]).stderr;
    for (const horizon_days of [7.5, "7", true, [7]]) {
      const got = api({ op: "windows", as_of: "2026-12-03", horizon_days });
      expect({ ok: got.answer.ok, text: got.answer.text }, JSON.stringify(horizon_days)).toEqual({ ok: false, text: refusal });
    }
    for (const req of [{}, { as_of: 20261203 }, { as_of: null }]) {
      expect(api({ op: "windows", ...req }).answer.text).toBe(cli(["--window", "not a date"]).stderr);
    }
    expect(api({ op: "windows", as_of: "2026-12-03", brain: ["dtc-ecommerce"] }).answer.text).toBe(cli(["--window", "2026-12-03", "--brain", ""]).stderr);
  });
});

describe("The api mode refuses what the renderer refuses", () => {
  test("a page that breaks a rule gets the command line's numbered list", () => {
    const board = load("visual/board.dtc.json");
    board.warranty = "Another warranty.";
    const dash = load("visual/dashboard.dtc.json");
    dash.meta.window_line = "window: 2026-01-01 to 2026-01-30, calculated by Attribution (as of 2026-02-06, horizon 7 days)";
    for (const d of [board, dash]) {
      const want = cli(["-", "--check"], JSON.stringify(d));
      expect(want.status).toBe(2);
      const got = api({ op: "page", page: d });
      expect(got.code).toBe(0);
      expect(got.answer).toEqual({ ok: false, text: want.stderr, errors: got.answer.errors });
      expect(got.answer.errors!.length).toBeGreaterThan(0);
    }
  });

  test("a name that is not the page's own is refused; the page's own name passes", () => {
    const d = load("visual/dashboard.dtc.json");
    const own = `${String(d.meta.account.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-dashboard-${d.meta.as_of}`;
    const named = api({ op: "page", page: d, name: `${own}a` }).answer;
    expect(named.ok).toBe(true);
    expect(named.stem).toBe(own);
    for (const name of ["other-dashboard-2026-01-01a", own, `${own}aa`, `${own}a\n`, "../x", 7]) {
      const got = api({ op: "check", page: d, name });
      expect(got.answer.ok, String(name)).toBe(false);
      expect(got.answer.text).toBe(`render.py: a page handed over is named ${own}<letter> (a for the first of the day, then b, c ...); nothing written.\n`);
    }
  });

  test("data not shaped as the data file describes is refused in one line that names no data, never a traceback", () => {
    const d = load("visual/dashboard.dtc.json");
    for (const req of [{ op: "page", page: [1, 2] }, { op: "check" }, { op: "status", rows: "rows" }, { op: "page", page: { ...d, channels: "Acme secret" } }]) {
      const got = api(req);
      expect(got.code, JSON.stringify(req).slice(0, 60)).toBe(0);
      expect(got.stderr).toBe("");
      expect(got.answer.ok).toBe(false);
      expect(got.answer.misshaped).toBe(true);
      expect(got.answer.text).toMatch(/^render\.py: the data is not shaped as its data file describes \([A-Za-z]+\); nothing was built\. .+\n$/);
      expect(/Traceback|secret/.test(got.stdout)).toBe(false);
    }
  });

  test("a request that is not one JSON object naming a known op exits 2 with one line", () => {
    // The last is not text at all: bytes that are not UTF-8.
    for (const input of ["", "not json", "[]", '{"op": "draw"}', '{"page": {}}', Buffer.from([0x7b, 0xff, 0xfe, 0x7d])]) {
      const r = spawnSync("python3", ["-I", RENDER, "--api"], { input, encoding: "utf8" });
      expect(r.status, String(input)).toBe(2);
      expect(r.stderr).toBe("");
      const answer = JSON.parse(r.stdout) as Answer;
      expect(answer.ok).toBe(false);
      expect(answer.text).toMatch(/^render\.py: --api takes one JSON request on standard input/);
    }
  });

  test("a long refusal is cut to what a tool result can carry: the first problems, each shortened, and a count of the rest", () => {
    const d = load("visual/dashboard.dtc.json");
    const name = "Search - " + "long ".repeat(200);
    d.channels[0].campaigns = Array.from({ length: 40 }, (_, i) => ({ name: `${name}${i}` }));
    const got = api({ op: "status", rows: d });
    expect(got.answer.ok).toBe(false);
    expect(got.answer.errors!.length).toBe(61);
    expect(got.answer.errors![60]).toMatch(/^and \d+ more; fix these and check again$/);
    for (const e of got.answer.errors!.slice(0, 60)) expect(e.length).toBeLessThanOrEqual(604);
    expect(got.answer.text.length).toBeLessThan(45_000);
    // The command line still prints every problem in full.
    expect(cli(["-", "--status"], JSON.stringify(d)).stderr.length).toBeGreaterThan(got.answer.text.length);
  });

  test("data whose refusal would run to hundreds of megabytes is refused before it is checked, in one line and at once", () => {
    const rows = { meta: { brain: "dtc-ecommerce", as_of: "2026-10-08" }, presence: {}, channels: [{ name: "N".repeat(2000), campaigns: Array.from({ length: 20000 }, () => ({})) }] };
    const started = Date.now();
    const got = api({ op: "status", rows });
    expect(got.code).toBe(0);
    expect(got.answer.ok).toBe(false);
    expect(got.answer.text).toMatch(/^render\.py: the data is too heavy to check: [\d,]+ values with a text of 2,000 characters among them\. /);
    expect(got.stdout.length).toBeLessThan(1000);
    expect(Date.now() - started).toBeLessThan(5000);
    // Every page fixture is far under the limit.
    for (const p of PAGES) expect(api({ op: "check", page: load(p) }).answer.text.includes("too heavy"), p).toBe(false);
  });

  test("windows: a null brain is the generic brain, as an absent one", () => {
    expect(api({ op: "windows", as_of: "2026-12-03", brain: null }).answer).toEqual(api({ op: "windows", as_of: "2026-12-03" }).answer);
  });
});

describe("The api mode's plumbing", () => {
  test("the answer is plain ASCII on one line, so no locale changes a byte; other scripts and line breaks survive", () => {
    const d = load("visual/trend.dtc.json");
    d.meta.account.name = "Café   東京";
    const got = api({ op: "page", page: d });
    expect(got.answer.ok, got.answer.text).toBe(true);
    expect(/^[\x20-\x7e]*\n$/.test(got.stdout)).toBe(true);
    expect(got.answer.html).toContain("Café   東京");
    expect(got.answer.md).toContain("Café   東京");
  });

  test("it reads and writes no file", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "api-"));
    expect(api({ op: "page", page: load("visual/dashboard.dtc.json") }, undefined, dir).answer.ok).toBe(true);
    expect(api({ op: "windows", as_of: "2026-12-03" }, undefined, dir).answer.ok).toBe(true);
    expect(readdirSync(dir)).toEqual([]);
  });

  test("the help lists the mode", () => {
    expect(cli(["--help"]).stdout).toMatch(/render\.py --api\s+\(for a server holding the data in memory/);
  });
});

// The plugin eval suite answers the renderer's tools from mocks (plugin/evals/_mocks/attribution/). Each mock is the
// renderer's own output, so a case reads the wording a customer's session reads; a change to that wording fails here
// until the mock is remade.
describe("The plugin-eval mocks of the renderer's tools are the renderer's own output", () => {
  const MOCKS = path.join(REPO_ROOT, "plugin", "evals", "_mocks", "attribution");
  const mock = (tool: string) => readFileSync(path.join(MOCKS, `${tool}.md`), "utf8");
  test("the window, for the dates the report mocks carry", () => {
    expect(mock("get_brain_windows")).toBe(cli(["--window", "2026-10-18", "--brain", "dtc-ecommerce", "--horizon", "7"]).stdout);
    expect(mock("get_brain_windows")).toContain("- window: 2026-09-12 to 2026-10-11");
    expect(mock("get_dashboard_report")).toContain("## Report: 2026-09-12 to 2026-10-11");
  });
  test("the status words, for the dashboard mock's campaigns", () => {
    const rows = raw("eval-mocks/status-rows.json");
    expect(mock("get_brain_status_words")).toBe(cli(["-", "--status"], rows).stdout);
    for (const c of (JSON.parse(rows) as Data).channels.flatMap((ch: Data) => ch.campaigns)) expect(mock("get_dashboard_report")).toContain(`| · ${c.name} |`);
  });
  test("the page tools: the check's answer, and the twin under the line a connection that does not say gets", () => {
    const checked = cli([path.join(FX, "visual", "trend.dtc.json"), "--check"]).stdout;
    expect(mock("check_brain_page")).toBe(checked);
    const twin = checked.slice(checked.indexOf("\n\n") + 2);
    expect(twin.startsWith("# ")).toBe(true);
    expect(mock("render_brain_page")).toBe(`Page drawn. A client that draws inline pages shows it to the user with this result; the text below is its markdown twin, and the page itself is not in this result.\n\n${twin}`);
  });
});
