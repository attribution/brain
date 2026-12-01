/**
 * Reimplements winning-creative-amplifier's three-threshold gate in
 * TypeScript so the eval suite can verify the gate against synthetic
 * leaves. This file IS the executable form of the rule documented in
 * the skill. If the rule changes, update both places together.
 */

import { parseNumeric, type DashboardRow } from "./leaf-walker.js";

export interface WinningGateConfig {
  scaleProfitFloor: number; // e.g. 500
  scaleSpendCeiling: number; // e.g. 2000
  scaleMinConversions: number; // e.g. 5
}

export function passesWinningGate(
  row: DashboardRow,
  cfg: WinningGateConfig,
): boolean {
  const profit = parseNumeric(row.profitLoss);
  const spend = parseNumeric(row.spend);
  const conversions = parseNumeric(row.conversions);
  return (
    Number.isFinite(profit) &&
    Number.isFinite(spend) &&
    Number.isFinite(conversions) &&
    profit >= cfg.scaleProfitFloor &&
    spend <= cfg.scaleSpendCeiling &&
    conversions >= cfg.scaleMinConversions
  );
}

export function findScaleCandidates(
  rows: DashboardRow[],
  cfg: WinningGateConfig,
): DashboardRow[] {
  return rows.filter((r) => r.isTerminalLeaf && passesWinningGate(r, cfg));
}
