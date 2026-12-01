/**
 * Executable form of mmm-export's batched copy check and write. One code-tool command
 * can't hold a year of weeks: the harness rejects a command that long (one ran to 16,335 characters),
 * and also refuses a command carrying a `{"` dict literal or raw Unicode whitespace. So weeks are packed
 * into batches whose command stays under COMMAND_BUDGET; each batch has a read-only "check" command
 * (copy check + the batch's CSV fingerprint) and, after the single yes, a "write" command (the first
 * creates the file with the header, later ones append, under exports/ only).
 *
 * The whole-file fingerprint is the SHA-256 of the batch fingerprints in order (one per line): a plain
 * SHA-256 of the whole file can't be computed before the file exists without one over-long command.
 * The read-back slices the file by the batch row counts and checks every batch fingerprint and the
 * whole-file fingerprint. If the rule changes, update plugin/attribution-brain/skills/mmm-export/SKILL.md steps 9 and 11 too.
 */
import { createHash } from "node:crypto";

export const COMMAND_BUDGET = 5000;

export type ExportRow = { channel: string; key: string; spend: string; revenue: string; conversions: string };
export type ExportWeek = {
  start: string; end: string; link: string; maturity: "settled" | "settling";
  totals: { spend: string; revenue: string; conversions: string };
  rows: ExportRow[];
};
export type FileConstants = {
  timezone: string; event: string; model: string; view: string; direction: string;
  lookback: string; traffic: string; revenueGroup: string;
};

export const HEADER =
  "week_start,week_end,timezone,channel,channel_key,spend,revenue,conversions,conversion_event,attribution_model,view_name,view_direction,lookback_days,traffic_rule,revenue_group,maturity,source_report_link";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** A served string as a Python literal: unusual whitespace and non-ASCII escaped, never pasted raw. */
export function pyStr(s: string): string {
  let out = "";
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    if (ch === "\\" || ch === '"') out += "\\" + ch;
    else if (cp < 0x20 || cp > 0x7e) out += cp <= 0xffff ? `\\u${cp.toString(16).padStart(4, "0")}` : `\\U${cp.toString(16).padStart(8, "0")}`;
    else out += ch;
  }
  return `"${out}"`;
}

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** The CSV lines a week contributes, exactly as the write command produces them. */
export function weekCsv(w: ExportWeek, c: FileConstants): string {
  return w.rows.map((r) => [w.start, w.end, c.timezone, r.channel, r.key, r.spend, r.revenue, r.conversions, c.event, c.model, c.view, c.direction, c.lookback, c.traffic, c.revenueGroup, w.maturity, w.link].map(csvCell).join(",") + "\n").join("");
}

function weeksLiteral(weeks: ExportWeek[]): string {
  return weeks.map((w) => ` (${pyStr(w.start)},${pyStr(w.end)},${pyStr(w.maturity)},${pyStr(w.link)},(${pyStr(w.totals.spend)},${pyStr(w.totals.revenue)},${pyStr(w.totals.conversions)}),[\n` +
    w.rows.map((r) => `  (${pyStr(r.channel)},${pyStr(r.key)},${pyStr(r.spend)},${pyStr(r.revenue)},${pyStr(r.conversions)}),`).join("\n") + "\n ]),").join("\n");
}

function constLiteral(c: FileConstants): string {
  return `C=(${[c.timezone, c.event, c.model, c.view, c.direction, c.lookback, c.traffic, c.revenueGroup].map(pyStr).join(",")})`;
}

/** The read-only check command, or the write command (mode "create" | "append"), for one batch. */
export function batchCommand(weeks: ExportWeek[], c: FileConstants, mode: "check" | "create" | "append", path: string, rollups: string[], first = mode === "create"): string {
  const lines = [
    "python3 -I - <<'PY'",
    "import csv,io,hashlib",
    "from decimal import Decimal as D",
    constLiteral(c),
    `R=(${rollups.map(pyStr).join(",")}${rollups.length === 1 ? "," : ""})`,
    "W=[",
    weeksLiteral(weeks),
    "]",
    "buf=io.StringIO(); wr=csv.writer(buf,lineterminator='\\n')",
    "for s,e,m,link,tot,rows in W:",
    " for ch,k,sp,rv,cv in rows: wr.writerow([s,e,C[0],ch,k,sp,rv,cv,C[1],C[2],C[3],C[4],C[5],C[6],C[7],m,link])",
  ];
  if (mode === "check") {
    lines.push(
      // Spend and conversions exact; revenue exact, or within half a cent per row (then a re-read), or a failure.
      "bad=[];near=[]",
      "for s,e,m,link,tot,rows in W:",
      " best=2;gap=None",
      " for keep in (rows,[r for r in rows if r[0] not in R]):",
      "  sp,rv,cv=[sum(D(r[i]) for r in keep) for i in (2,3,4)]",
      "  if sp!=D(tot[0]) or cv!=D(tot[2]): continue",
      "  g=abs(rv-D(tot[1]))",
      "  st=0 if g==0 else (1 if g<=D(len(keep))*D('0.005') else 2)",
      "  if st<best: best,gap=st,g",
      " if best==2: bad.append(s)",
      " elif best==1: near.append((s,str(gap)))",
      first ? `t=${pyStr(HEADER)}+'\\n'+buf.getvalue()` : "t=buf.getvalue()",
      "print('copy check failed for weeks:',bad) if bad else print('copy check ok')",
      "if near: print('within the rounding bound, re-read before writing:',near)",
      "print('rows',t.count('\\n'),'sha256',hashlib.sha256(t.encode()).hexdigest())",
    );
  } else {
    lines.push(
      `p=${pyStr(path)}`,
      "assert p.startswith('exports/')",
      mode === "create" ? `open(p,'w',encoding='utf-8',newline='').write(${pyStr(HEADER)}+'\\n'+buf.getvalue())` : "open(p,'a',encoding='utf-8',newline='').write(buf.getvalue())",
    );
  }
  lines.push("PY");
  return lines.join("\n");
}

export type Batch = { weeks: ExportWeek[]; rows: number; csv: string; fingerprint: string; check: string; write: string };

/** Pack weeks in order into batches whose largest command stays under the budget. */
export function planBatches(weeks: ExportWeek[], c: FileConstants, path: string, rollups: string[], budget = COMMAND_BUDGET): Batch[] {
  const batches: Batch[] = [];
  let cur: ExportWeek[] = [];
  const size = (ws: ExportWeek[], first: boolean) =>
    Math.max(batchCommand(ws, c, "check", path, rollups, first).length, batchCommand(ws, c, first ? "create" : "append", path, rollups).length);
  const flush = () => {
    if (!cur.length) return;
    const first = batches.length === 0;
    const csv = (first ? HEADER + "\n" : "") + cur.map((w) => weekCsv(w, c)).join("");
    batches.push({
      weeks: cur, rows: cur.reduce((n, w) => n + w.rows.length, 0) + (first ? 1 : 0), csv, fingerprint: sha(csv),
      check: batchCommand(cur, c, "check", path, rollups, first), write: batchCommand(cur, c, first ? "create" : "append", path, rollups),
    });
    cur = [];
  };
  for (const w of weeks) {
    if (cur.length && size([...cur, w], batches.length === 0) > budget) flush();
    if (size([w], batches.length === 0 && !cur.length) > budget) throw new Error(`one week (${w.start}) alone exceeds the command budget`);
    cur.push(w);
  }
  flush();
  return batches;
}

/** The whole-file fingerprint: SHA-256 of the batch fingerprints in order, one per line. */
export function wholeFileFingerprint(batchFingerprints: string[]): string {
  return sha(batchFingerprints.join("\n") + "\n");
}

/** The read-back: slice the written file by the batch line counts and recheck every fingerprint. */
export function readBack(file: string, batches: { rows: number; fingerprint: string }[], whole: string): { ok: boolean; failed: number[] } {
  const lines = file.split(/(?<=\n)/);
  const failed: number[] = [];
  const got: string[] = [];
  let at = 0;
  batches.forEach((b, i) => {
    const slice = lines.slice(at, at + b.rows).join("");
    at += b.rows;
    const fp = sha(slice);
    got.push(fp);
    if (fp !== b.fingerprint) failed.push(i + 1);
  });
  return { ok: failed.length === 0 && at === lines.length && wholeFileFingerprint(got) === whole, failed };
}

/**
 * The read-only re-read comparison for a within-bound week: every copied row against the
 * fresh read, exactly, to the cent. Prints "re-read matches" or each differing "week · channel".
 */
export function rereadCommand(week: string, copied: ExportRow[], reread: ExportRow[]): string {
  const tup = (rs: ExportRow[]) => rs.map((r) => `(${pyStr(r.channel)},${pyStr(r.spend)},${pyStr(r.revenue)},${pyStr(r.conversions)}),`).join("\n");
  return [
    "python3 -I - <<'PY'",
    "from decimal import Decimal as D",
    `w=${pyStr(week)}`,
    "A=[", tup(copied), "]",
    "B=[", tup(reread), "]",
    "b=dict((r[0],r) for r in B); a=dict((r[0],r) for r in A)",
    "bad=[n for n in a if n not in b or any(D(x)!=D(y) for x,y in zip(a[n][1:],b[n][1:]))]+[n for n in b if n not in a]",
    "print('re-read differs: '+'; '.join(w+' \u00b7 '+n for n in bad)) if bad else print('re-read matches',w)",
    "PY",
  ].join("\n");
}
