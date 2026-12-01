import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docPath, golden, goldenPath, skillDir, withTopics } from "../scripts/plugin-paths.js";

// The analyses' order matches the briefing's: label, reads, headline and data, what it means,
// what to do (the action box), the standing lines, "Next:". The briefing and the recap keep their own shapes by
// name.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");

const SKILLS = [
  skillDir("profit-leak-finder"),
  skillDir("winning-creative-amplifier"),
  skillDir("budget-reallocation-grounded"),
  skillDir("cohort-payback-review"),
  skillDir("weekly-pacing-review"),
  skillDir("new-vs-returning-split"),
  skillDir("ai-referral-tracker"),
  skillDir("journey-patterns"),
  skillDir("platform-vs-attributed-credit-check"),
  skillDir("keyword-leak-report"),
  skillDir("closed-won-revenue-attribution"),
  skillDir("cost-per-opportunity"),
  skillDir("break-even-payback-by-channel"),
];

const GOLDENS = [
  "profit-leak-finder.2024-07-01_2024-07-07.md",
  "winning-creative-amplifier.2024-07-01_2024-07-07.md",
  "ai-referral-tracker.2024-07-01_2024-07-07.md",
  "budget-reallocation-grounded.2024-07-01_2024-07-07.md",
  "cohort-payback-review.2024-04_2024-07.md",
  "journey-patterns.2024-07.md",
  "platform-vs-attributed-credit-check.2024-07-01_2024-07-07.md",
  "weekly-pacing-review.2024-07-14.md",
  "break-even-payback-by-channel.2026-03_2026-07.md",
  "cost-per-opportunity.2026-06_2026-09.md",
  "closed-won-revenue-attribution.2026-Q2.md",
  "keyword-leak-report.dtc.md",
];
const BOX = /^### (?:Do this now|What you should do)/;

describe("The analyses' order matches the briefing", () => {
  test("output-formatting: the briefing's order, in sequence, with the reason; no analysis opens with the box", () => {
    const F = flat(read(docPath("output-formatting")));
    expect(/The briefing's order\. Every single analysis follows the briefing's order/.test(F)).toBe(true);
    const order = ["the analysis label", "the reads, each with its \"Open this read in Attribution\" link", "the headline and the data",
      "what it means", "what to do: the action box (tracking first whenever the untraced share is above the alert line",
      "the standing lines", "\"Next:\", the one next step"];
    let at = F.search(/The briefing's order\. Every/);
    for (const step of order) {
      const i = F.indexOf(step, at);
      expect(i, step).toBeGreaterThan(at);
      at = i;
    }
    expect(/the customer reads? (?:the prescription before the figures it rests on|the figures before the prescription that rests on them)/.test(F)).toBe(true);
    expect(/Every skill-labeled analysis OPENS with an action box/.test(F)).toBe(false);
  });

  test("the briefing and the recap are the named exemptions", () => {
    const F = flat(read(docPath("output-formatting")));
    expect(/Named exemption: briefing\./.test(F)).toBe(true);
    expect(/Named exemption: recap\. The recap \(\.\.\/recap\/SKILL\.md\) is the write-up for a boss, built from this session's analyses, not an analysis of its own: it keeps its standing-plan box first/.test(F)).toBe(true);
    expect(/single analyses still open with the box/.test(F)).toBe(false);
  });

  for (const dir of SKILLS) {
    test(`${dir}: its Output format states the briefing's order, the box after the data`, () => {
      const raw = read(`${dir}/SKILL.md`);
      const of = flat(raw.slice(raw.indexOf("## Output format"), raw.indexOf("## Closing")));
      expect(/The briefing's order \(\.\.\/\.\.\/output-formatting\/action-box\.md, Action box\)/.test(of)).toBe(true);
      expect(/Open with the action box/i.test(of)).toBe(false);
      expect(/Machinery \(label, warranty, audit line, links\) may sit above the box/.test(of)).toBe(false);
    });
  }

  for (const g of GOLDENS) {
    test(`${g}: data first, then the box, then "Next:" with no section after it`, () => {
      const lines = read(goldenPath(g)).split("\n");
      const first = lines.findIndex((l) => l.startsWith("### "));
      const box = lines.findIndex((l) => BOX.test(l));
      const next = lines.findIndex((l, i) => i > box && l.startsWith("Next:"));
      expect(first, `${g}: a section heading`).toBeGreaterThan(-1);
      expect(BOX.test(lines[first]), `${g}: the first section is data, not the box`).toBe(false);
      expect(box, `${g}: the box comes after the data`).toBeGreaterThan(first);
      expect(next, `${g}: "Next:" after the box`).toBeGreaterThan(box);
      expect(lines.slice(next).some((l) => l.startsWith("### ")), `${g}: no section after "Next:"`).toBe(false);
      const audit = lines.findIndex((l) => /^\s*`?Audit: get_/.test(l));
      expect(audit > -1 && audit < first, `${g}: the read's audit line comes before the data`).toBe(true);
    });
  }

  test("the recap golden keeps its box first (the named exemption)", () => {
    const first = read(golden("recap", "recap.2026-10-20.md")).split("\n").find((l) => l.startsWith("### "));
    expect(first?.startsWith("### Do this now")).toBe(true);
  });
});
