// The Part C rows at their target, blocking since step 5(a): content citations, the mirror
// sentences, rule numbers and path forms in the plugin folder (step 6 adds its topic and reference forms and bare *.md
// names in prose; 6(c) the SKILL.md bodies over 500 lines, a ratchet). The one-home row is eval/one-home.test.ts and the hook's
// output is the hook test in eval/plugin-and-state.test.ts; `npm run part-c` keeps reporting every row beside its baseline.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { CITATION_KEYS, LISTING } from "../scripts/guards/part-c.js";
import { leakage, PATTERNS } from "../scripts/guards/leakage.js";
import { REPO_ROOT, shippedFiles } from "../scripts/guards/lib.js";
import { PATH_VIOLATIONS, pathCounts, unresolvedBareNames, unresolvedStepSixPaths } from "../scripts/guards/paths.js";
import { scan } from "../scripts/guards/rule-refs.js";
import { LINE_LIMIT, WORD_LIMIT, graph } from "../scripts/guards/size-and-deps.js";

const files = shippedFiles();
const OVER = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "guards", "over-lines-allow.json"), "utf8")) as { ceiling: number; skills: Record<string, string> };
const OVER_WORDS = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "guards", "over-words-allow.json"), "utf8")) as { ceiling: number; skills: Record<string, string> };
const ALLOW = (JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "guards", "citation-allow.json"), "utf8")) as { files: Record<string, number> }).files;
const citations = (f: (typeof files)[number]) => {
  const L = leakage([f])[0];
  return CITATION_KEYS.reduce((a, k) => a + L.counts[k], 0) + scan([f]).filter((r) => r.form === "bare").length;
};

describe("Part C, blocking", () => {
  test("content citations in always-on.md: 0", () => {
    expect(citations(files.find((f) => f.rel === "always-on.md")!)).toBe(0);
  });
  test("\"must not diverge\" sentences in the plugin folder: 0", () => {
    expect(leakage(files).reduce((a, r) => a + r.counts.mustNotDiverge, 0)).toBe(0);
  });
  test("content citations in the plugin folder: none outside the committed allow list, none above a file's count", () => {
    const over = files.map((f) => ({ rel: f.rel, n: citations(f) })).filter((x) => x.n > (ALLOW[x.rel] ?? 0));
    expect(over).toEqual([]);
  });
  test("a test session cited by the harness's words is a content citation; In flight and preflight are not", () => {
    // The citations are written with a letter escaped, so this file passes eval/session-citations.test.ts.
    const one = (text: string) => citations({ rel: "x.md", text, lines: 1, words: 1, path: "x.md" } as unknown as (typeof files)[number]);
    for (const t of ["(fl\u0069ght-1)", "the second B2B\n> fl\u0069ght", "the 0.\u0033.8 B2B beat 1", "the Oct 14 l\u0069ve check", "the first outs\u0069de test",
      "a t\u0065ster's page", "the t\u0065ammate trial", "R\u0075n 17.2", "R\u0075n 15c", "recap.leadership-r\u0075n18.md"]) expect(one(t), t).toBeGreaterThan(0);
    for (const t of ["## In flight", "the tool-entitlement preflight", "a settings doc saved before 1.1.1", "the 1.1.0 migration",
      "No account yet? Start a free trial", "Search - Brand should run 4x to 6x then", "## After the run\n\n1. Write the scorecard"]) expect(one(t), t).toBe(0);
  });
  test("no plugin file name cites a test session", () => {
    const re = PATTERNS.find((p) => p.key === "testSession")!.re;
    const cites = (rel: string) => new RegExp(re.source, re.flags).test(rel);
    expect(files.map((f) => f.rel).filter(cites)).toEqual([]);
    expect(["skills/recap/examples/recap.r\u0075n18.md", "skills/recap/examples/recap.r\u0075n15c.md", "skills/briefing/examples/briefing.fl\u0069ght-2.md"].every(cites)).toBe(true);
    expect(cites("skills/recap/examples/recap.leadership.md")).toBe(false);
  });
  test("rule numbers of any kind outside golden bodies: 0", () => {
    expect(scan(files).filter((r) => r.location !== "golden-body").map((r) => `${r.file}: ${r.text}`)).toEqual([]);
  });
  test("path violations and template-state swaps: 0", () => {
    const p = pathCounts(files);
    expect(Object.fromEntries(PATH_VIOLATIONS.map((k) => [k, p.counts[k]]))).toEqual(Object.fromEntries(PATH_VIOLATIONS.map((k) => [k, 0])));
    expect(p.counts.swap).toBe(0);
  });
  test("the sibling-skill form admits a skill's own VERSION file beside its SKILL.md, and nothing else there", () => {
    const f = (text: string) => [{ rel: "always-on.md", text, path: "always-on.md" }] as unknown as Parameters<typeof pathCounts>[0];
    expect([...(pathCounts(f("the two read from `../orientation/VERSION`; then `../orientation/SKILL.md`.")).examples.sibling ?? [])].length).toBe(2);
    expect([...(pathCounts(f("read `../orientation/CHANGES` first.")).examples.otherRel ?? [])].length).toBe(1);
  });
  test("paths to check by hand: 0 (every ../ path is in an allowed form)", () => {
    expect([...(pathCounts(files).examples.otherRel ?? [])]).toEqual([]);
  });
  test("step 6's forms (a topic file, a reference) each name a file that exists", () => {
    expect(unresolvedStepSixPaths(files)).toEqual([]);
  });
  test(`SKILL.md bodies over ${LINE_LIMIT} lines: each named with its reason in over-lines-allow.json, no more than its ceiling`, () => {
    const over = graph().skills.filter((s) => s.bodyLines > LINE_LIMIT).map((s) => s.name).sort();
    // The list is exactly the bodies over the limit, so a skill that comes under it leaves the list and the ceiling falls.
    expect(over).toEqual(Object.keys(OVER.skills).sort());
    expect(over.length).toBeLessThanOrEqual(OVER.ceiling);
    expect(Object.keys(OVER.skills).length).toBe(OVER.ceiling);
  });
  test(`SKILL.md bodies over ${WORD_LIMIT} words: each named with its reason in over-words-allow.json, no more than its ceiling`, () => {
    const over = graph().skills.filter((s) => s.bodyWords > WORD_LIMIT).map((s) => s.name).sort();
    expect(over).toEqual(Object.keys(OVER_WORDS.skills).sort());
    expect(over.length).toBeLessThanOrEqual(OVER_WORDS.ceiling);
    expect(Object.keys(OVER_WORDS.skills).length).toBe(OVER_WORDS.ceiling);
  });
  test(`descriptions: each ${LISTING.range.min} to ${LISTING.range.max} words; the listing within its ceiling once the chat step makes it blocking`, () => {
    const skills = graph().skills;
    const out = skills.map((s) => [s.name, s.description.split(/\s+/).filter(Boolean).length] as const).filter(([, w]) => w < LISTING.range.min || w > LISTING.range.max);
    expect(out).toEqual([]);
    if (LISTING.blocking) expect(skills.reduce((a, s) => a + [...s.name].length + [...s.description].length, 0)).toBeLessThanOrEqual(LISTING.ceiling);
  });
  test("a bare *.md name in prose names a plugin file, a customer's file or an entry of bare-name-allow.json", () => {
    expect(unresolvedBareNames(files)).toEqual([]);
  });
});
