/**
 * Reimplements profit-leak-finder's terminal-leaf detection in TypeScript
 * so the eval suite can:
 *   (a) verify the leaf-detection logic on the known-good fixture, and
 *   (b) confirm the indent-corruption tripwire fires LOUDLY on a
 *       deliberately corrupted fixture (the silent-break point named in
 *       profit-leak-finder.SKILL.md).
 *
 * This file IS the executable form of the indent-parsing rule documented
 * in the skill. If the rule changes, update both places together.
 */

const INDENT_GLYPH = "└─";

export interface DashboardRow {
  raw: string;
  channelCell: string;
  channelName: string;
  spend: string;
  costPerConversion: string;
  roas: string;
  visits: string;
  conversionRate: string;
  conversions: string;
  revenuePerConversion: string;
  revenue: string;
  profitLoss: string;
  indentDepth: number;
  isTerminalLeaf: boolean;
}

// Map a dashboard header row to a column-name → index lookup. The server
// added a `ROAS` column AFTER these fixtures were first frozen,
// so column POSITIONS drift between the legacy (no-ROAS) synthetic fixtures
// and the ROAS-bearing demo fixtures. Reading by header name (not by fixed
// index) is the only parse that stays correct across both shapes — and it
// future-proofs against further column drift.
const COLUMN_ALIASES: Record<keyof HeaderIndex, string[]> = {
  channel: ["channel"],
  spend: ["spend"],
  costPerConversion: ["cost per conversion"],
  roas: ["roas"],
  visits: ["visits"],
  conversionRate: ["conversion rate"],
  conversions: ["conversions"],
  revenuePerConversion: ["revenue per conversion"],
  revenue: ["revenue"],
  profitLoss: ["profit (loss)", "profit"],
};

interface HeaderIndex {
  channel: number;
  spend: number;
  costPerConversion: number;
  roas: number;
  visits: number;
  conversionRate: number;
  conversions: number;
  revenuePerConversion: number;
  revenue: number;
  profitLoss: number;
}

function buildHeaderIndex(headerLine: string): HeaderIndex {
  const cells = headerLine
    .split("|")
    .slice(1, -1)
    .map((c) => c.trim().toLowerCase());
  const idx = {} as HeaderIndex;
  for (const key of Object.keys(COLUMN_ALIASES) as (keyof HeaderIndex)[]) {
    const aliases = COLUMN_ALIASES[key];
    // Exact (whole-cell) match only, so the bare "revenue" column never
    // steals "revenue per conversion" and vice versa.
    idx[key] = cells.findIndex((c) => aliases.includes(c));
    // -1 when the column is absent (e.g. legacy fixtures with no ROAS).
  }
  return idx;
}

export class IndentCorruptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IndentCorruptionError";
  }
}

export function parseDashboardRows(markdown: string): DashboardRow[] {
  const lines = markdown.split("\n");

  // A dashboard row is a `|`-bordered line (not the header separator).
  const tableLines = lines.filter(
    (l) => l.trimStart().startsWith("|") && !/^\|[-\s|:]+\|/.test(l),
  );

  if (tableLines.length === 0) {
    throw new IndentCorruptionError(
      "no dashboard table rows found in response markdown — fixture may be malformed",
    );
  }

  // First |-line is the column header (Channel | Spend | ...). Read it to
  // build the name → index map, then skip it.
  const headerIndex = buildHeaderIndex(tableLines[0]);
  const dataLines = tableLines.slice(1);

  // The Total row is bolded ('| **Total** |'); separate it.
  const bodyLines = dataLines.filter((l) => !l.includes("**Total**"));

  // Indent tripwire: if any row in the body has a child relationship
  // implied by indentation but the indent glyph is absent, raise loudly.
  // Heuristic: a row whose channel cell has 2+ leading whitespace chars
  // (more than the single-space markdown-table padding) but no └─ glyph
  // is suspicious — the rendering convention has drifted.
  const NESTING_THRESHOLD = 2;
  for (const line of bodyLines) {
    const channelCell = line.split("|").slice(1, 2)[0] ?? "";
    const trimmed = channelCell.trimStart();
    const leadingWs = channelCell.length - trimmed.length;
    if (leadingWs >= NESTING_THRESHOLD && !trimmed.startsWith(INDENT_GLYPH)) {
      throw new IndentCorruptionError(
        `row has nesting-level whitespace (${leadingWs} spaces) but no '${INDENT_GLYPH}' glyph — ` +
          `indent-parsing detection broken. Row: ${line.slice(0, 120)}`,
      );
    }
  }

  // Parse rows
  const rows: DashboardRow[] = bodyLines.map((l) => parseRow(l, headerIndex));

  // Mark terminal leaves: a row is a leaf iff the next row in the body
  // has equal or lesser indent depth (i.e., this row has no children
  // immediately following it).
  for (let i = 0; i < rows.length; i++) {
    const next = rows[i + 1];
    rows[i].isTerminalLeaf = !next || next.indentDepth <= rows[i].indentDepth;
  }

  return rows;
}

function parseRow(line: string, header: HeaderIndex): DashboardRow {
  const cells = line.split("|").slice(1, -1).map((c) => c);
  const channelCell = cells[header.channel] ?? cells[0] ?? "";

  // Count └─ glyphs to determine depth.
  const glyphCount = (channelCell.match(/└─/g) ?? []).length;

  // Channel name = whatever's after the indent.
  const channelName = channelCell
    .replace(/└─/g, "")
    .trim();

  // Pick a cell by header index; "" when the column is absent (index -1).
  const at = (i: number): string => (i >= 0 ? (cells[i] ?? "").trim() : "");

  return {
    raw: line,
    channelCell,
    channelName,
    spend: at(header.spend),
    costPerConversion: at(header.costPerConversion),
    roas: at(header.roas),
    visits: at(header.visits),
    conversionRate: at(header.conversionRate),
    conversions: at(header.conversions),
    revenuePerConversion: at(header.revenuePerConversion),
    revenue: at(header.revenue),
    profitLoss: at(header.profitLoss),
    indentDepth: glyphCount,
    isTerminalLeaf: false,
  };
}

/**
 * Parse a money/count string like "$1,234.56", "-$500", "10,089", "4.417"
 * to a number. Returns NaN for "—" or empty.
 */
export function parseNumeric(s: string): number {
  const t = s.replace(/[\$,\s]/g, "");
  if (t === "" || t === "—" || t === "-") return NaN;
  return parseFloat(t);
}

export interface ProfitLeakBuckets {
  kill: DashboardRow[];
  fix: DashboardRow[];
  watch: DashboardRow[];
  belowMinSpend: DashboardRow[];
}

export interface ProfitLeakConfig {
  killLossThreshold: number; // e.g. -500
  fixLossThreshold: number; // e.g. -100
  minSpendForVerdict: number; // e.g. 200
}

/**
 * Bucket all losing terminal leaves per profit-leak-finder's protocol.
 * Same rule as the SKILL.md. Used by config-sensitivity tests.
 */
export function bucketLeaks(
  rows: DashboardRow[],
  cfg: ProfitLeakConfig,
): ProfitLeakBuckets {
  const buckets: ProfitLeakBuckets = {
    kill: [],
    fix: [],
    watch: [],
    belowMinSpend: [],
  };
  for (const r of rows) {
    if (!r.isTerminalLeaf) continue;
    const profit = parseNumeric(r.profitLoss);
    const spend = parseNumeric(r.spend);
    if (!Number.isFinite(profit) || profit >= 0) continue;

    if (!Number.isFinite(spend) || spend < cfg.minSpendForVerdict) {
      buckets.belowMinSpend.push(r);
      continue;
    }

    if (profit <= cfg.killLossThreshold) buckets.kill.push(r);
    else if (profit <= cfg.fixLossThreshold) buckets.fix.push(r);
    else buckets.watch.push(r);
  }
  return buckets;
}
