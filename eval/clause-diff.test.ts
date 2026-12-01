// The clause classifier proves every change to shipped text in a wide rewrite is a listed clause
// (docs/architecture/testing.md, "Diff classifiers"). Its self-test runs here, so a classifier that lets an unlisted
// change through fails CI, not only a hand run.
import { describe, expect, test } from "vitest";
import { selftest } from "../scripts/guards/clause-diff.js";

describe("The clause classifier's self-test", () => {
  test("listed clauses pass in any file; an unlisted change anywhere, a new file and a clause left undone do not", () => {
    const r = selftest();
    expect(r.ok, r.out).toBe(true);
  });
});
