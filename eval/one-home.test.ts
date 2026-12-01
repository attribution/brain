// The one-home row (Part C): each always-on rule's anchors, from scripts/guards/one-home-anchors.json
// match inside that rule's own text in its home,
// the rules file, so another rule cannot stand in for a missing one; and the
// anchors that match in more than one plugin file are a ratchet, never above the list's ceiling. Step 6(a) tightened
// them into phrases of each rule's own sentence; the ceiling follows each step-6 pull request's measured figure down.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { ANCHOR_FILE, anchorRules, oneHome } from "../scripts/guards/part-c.js";
import { shippedFiles } from "../scripts/guards/lib.js";

const LIST = JSON.parse(readFileSync(ANCHOR_FILE, "utf8")) as { home: string; ceiling: number };
const plain = (t: string) => t.replace(/[*`]/g, "").replace(/\s+/g, " ");

describe("One home: each rule's anchors, in the rules file", () => {
  const raw = shippedFiles().find((f) => f.rel === LIST.home)!.text;
  // Each numbered rule, from its "N. **Title**" head at a line start to the next head (the last to the end of the file).
  const heads = [...raw.matchAll(/^(\d{1,2})\. \*\*/gm)];
  const rule = (n: number) => {
    const i = heads.findIndex((m) => +m[1] === n);
    return i < 0 ? "" : plain(raw.slice(heads[i].index!, heads[i + 1]?.index ?? raw.length));
  };
  test("the rules file's numbered rules are 1 to 17, in order, and the list names all 17", () => {
    expect(heads.map((m) => +m[1])).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
    expect(anchorRules().map((r) => Number(r.rule.split(".")[0]))).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
  });
  for (const r of anchorRules()) {
    test(`${r.rule}: every anchor matches inside rule ${r.rule.split(".")[0]} of ${LIST.home}`, () => {
      const text = rule(Number(r.rule.split(".")[0]));
      expect(text.length, "the rule's slice").toBeGreaterThan(100);
      for (const a of r.anchors) expect(a.re.test(text), a.label).toBe(true);
    });
  }
  test("no line of the rules file passes the Read tool's 2,000-character cut (Copilot on 786b0b3)", () => {
    expect(raw.split("\n").map((l, i) => ({ n: i + 1, len: l.length })).filter((x) => x.len > 2000)).toEqual([]);
  });
  test(`anchors matching in more than one plugin file: not above ${LIST.ceiling}`, () => {
    expect(oneHome().multiAnchors).toBeLessThanOrEqual(LIST.ceiling);
  });
});
