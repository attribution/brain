/**
 * Executable form of the small-N vs test-eligibility rule
 * (small-n-verdict-suppression.md, "Verdicts vs test-eligibility",
 * DF-FLOOR). If the rule changes, update both places together.
 *
 * A segment below the deal floor is test-eligible only when it is zero on
 * every measure (won-deal credit in every window read, and deals entering the
 * pipeline) and its spend over the main read window is at or above the
 * material-spend line. Any non-zero measure, or spend under the line, keeps it
 * a watch. At or above the floor on the main read, it can carry a verdict.
 *
 * (small-n-verdict-suppression.md, Tracking holds come first): a
 * segment whose zero sits under a tracking caveat in the same briefing (the
 * segment or any parent named in trackingHeld) is never a test; it is held for
 * the tracking re-check.
 */
import { parseDashboardRows, parseNumeric } from "./leaf-walker.js";

export type Placement = "verdict" | "test" | "watch" | "tracking-hold";

export interface EligibilityConfig {
  dealFloor: number; // deal_count_materiality_floor
  spendFloor: number; // zero_segment_test_spend_floor
  trackingHeld?: string[]; // segments or parents the same briefing holds for a tracking fix
}

/** Each terminal leaf's ancestors (parent rows by indent), from one report's rows. */
function ancestorsOf(md: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const stack: { depth: number; name: string }[] = [];
  for (const r of parseDashboardRows(md)) {
    while (stack.length && stack[stack.length - 1].depth >= r.indentDepth) stack.pop();
    if (r.isTerminalLeaf) out.set(r.channelName, stack.map((x) => x.name));
    stack.push({ depth: r.indentDepth, name: r.channelName });
  }
  return out;
}

/** wonWindows: the won-deal reads (main read at mainIndex); pipeline: the deals-entering read. */
export function placeSegments(
  wonWindows: string[],
  pipeline: string,
  cfg: EligibilityConfig,
  mainIndex = 1,
): Map<string, Placement> {
  const leaves = (md: string) => new Map(parseDashboardRows(md).filter((r) => r.isTerminalLeaf).map((r) => [r.channelName, r]));
  const won = wonWindows.map(leaves);
  const pipe = leaves(pipeline);
  const out = new Map<string, Placement>();
  const held = new Set(cfg.trackingHeld ?? []);
  const parents = ancestorsOf(wonWindows[mainIndex]);
  for (const [name, main] of won[mainIndex]) {
    const mainDeals = parseNumeric(main.conversions);
    if (mainDeals >= cfg.dealFloor) { out.set(name, "verdict"); continue; }
    const wonZero = won.every((w) => w.has(name) && parseNumeric(w.get(name)!.conversions) === 0);
    const pipeRow = pipe.get(name);
    const pipeZero = pipeRow !== undefined && parseNumeric(pipeRow.conversions) === 0;
    const material = parseNumeric(main.spend) >= cfg.spendFloor;
    const eligible = wonZero && pipeZero && material;
    const underCaveat = held.has(name) || (parents.get(name) ?? []).some((p) => held.has(p));
    out.set(name, eligible && underCaveat ? "tracking-hold" : eligible ? "test" : "watch");
  }
  return out;
}
