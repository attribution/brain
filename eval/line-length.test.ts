// Claude Code's Read tool cuts a line at 2,000 characters, so text past the cut never reaches the model. The floor
// amendment found a rules-file line of 3,197 characters hiding three working lines (Copilot on
// 786b0b3); this holds every shipped Markdown file under the cut, the rules file, the skills, references and goldens.
import { describe, expect, test } from "vitest";
import { shippedFiles } from "../scripts/guards/lib.js";

const LIMIT = 2000;

describe("No shipped line passes the Read tool's 2,000-character cut", () => {
  test("every line of every shipped .md file is at most 2,000 characters", () => {
    const over = shippedFiles()
      .filter((f) => f.rel.endsWith(".md"))
      .flatMap((f) => f.text.split("\n").map((l, i) => ({ at: `${f.rel}:${i + 1}`, len: l.length })))
      .filter((x) => x.len > LIMIT);
    expect(over).toEqual([]);
  });
});
