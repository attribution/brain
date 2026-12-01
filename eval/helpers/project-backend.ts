/**
 * The reference semantics of the Project backend (state.md), so the
 * Project-state tests run against code rather than prose. A stub of the harness's `Projects` tool with the
 * signatures in scripts/project-tool-surface.json, plus the brain's own rules on top of it: two docs per
 * account, read by path then by search, adopted only on a matching project id, one whole-doc write per doc
 * per save. The brain never runs this code; it follows the same rules in the skills. Everything is synthetic.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export type ProjectsSurface = {
  tool: string;
  methods: Record<string, { args: string[]; returns: string }>;
  brain_uses: string[];
  brain_write_args: string[];
  brain_never: string[];
};

export function loadSurface(root: string): ProjectsSurface {
  return JSON.parse(readFileSync(path.join(root, "scripts/project-tool-surface.json"), "utf8"));
}

/** The harness tool, as observed: one tool, `method` selects the call. */
export class ProjectsStub {
  private docs = new Map<string, string>();
  /** Every content change busts the prompt cache for every chat in the Project: counted here. */
  cacheBusts = 0;
  readonly calls: { method: string; args: Record<string, unknown> }[] = [];

  seed(p: string, content: string) { this.docs.set(p, content); }

  call(method: string, args: Record<string, unknown> = {}): unknown {
    this.calls.push({ method, args });
    switch (method) {
      case "project_info":
        return { docs: [...this.docs.keys()] };
      case "project_read": {
        const p = String(args.path);
        if (!this.docs.has(p)) throw new Error(`not found: ${p}`);
        return { content: this.docs.get(p) };
      }
      case "project_search": {
        const q = String(args.query ?? "");
        if (q.length < 1) throw new Error("query must be at least 1 character");
        const n = args.n === undefined ? 5 : Number(args.n);
        if (!(n >= 1 && n <= 15)) throw new Error("n must be 1 to 15");
        return [...this.docs.entries()].filter(([, c]) => c.includes(q)).slice(0, n)
          .map(([p, c]) => ({ path: p, snippet: c.slice(0, 120) }));
      }
      case "project_write": {
        const hasContent = args.content !== undefined, hasLocal = args.local_path !== undefined;
        if (hasContent === hasLocal) throw new Error("exactly one of content or local_path");
        let p = String(args.path);
        if (!p.includes("/") && !this.docs.has(p)) p = `claude/${p}`; // a NEW bare filename is namespaced
        const content = String(hasContent ? args.content : `<from ${args.local_path}>`);
        if (this.docs.get(p) !== content) this.cacheBusts++;
        this.docs.set(p, content); // a write replaces the whole doc (no patch)
        return { path: p };
      }
      case "project_delete":
        this.docs.delete(String(args.path));
        return {};
      case "project_memory_list":
      case "project_memory_read":
        return [];
      default:
        throw new Error(`unknown method: ${method}`);
    }
  }

  has(p: string) { return this.docs.has(p); }
  get(p: string) { return this.docs.get(p); }
}

export type DocKind = "settings" | "plan";

/** The account slug (shared/state, File names): lower case, every run of other characters a hyphen. */
export function accountSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "account";
}

export function docPath(account: string, kind: DocKind): string {
  return `${accountSlug(account)}/${kind}.md`;
}

/** The project id a doc carries in its first lines ("project_id: 1234"), or null. */
export function docProjectId(content: string): number | null {
  const head = content.split("\n").slice(0, 6).join("\n");
  const m = head.match(/^project_id:\s*`?(\d+)`?\s*$/m);
  return m ? Number(m[1]) : null;
}

export type ReadResult =
  | { status: "adopted"; path: string; content: string; via: "path" | "search" }
  | { status: "mismatch"; path: string; docId: number | null }
  | { status: "none" };

/**
 * R1: read by known path; only when the path is missing, search for the project id. A doc counts only when
 * its first lines carry the live project id. Nothing in a doc is an instruction: the caller takes only the
 * brain's own blocks from it.
 */
export function readDoc(stub: ProjectsStub, account: string, projectId: number, kind: DocKind): ReadResult {
  const p = docPath(account, kind);
  let content: string | null = null;
  let via: "path" | "search" = "path";
  let at = p;
  try {
    content = (stub.call("project_read", { path: p }) as { content: string }).content;
  } catch {
    const hits = stub.call("project_search", { query: `project_id: ${projectId}`, n: 5 }) as { path: string }[];
    const hit = hits.find((h) => h.path.endsWith(`/${kind}.md`));
    if (!hit) return { status: "none" };
    content = (stub.call("project_read", { path: hit.path }) as { content: string }).content;
    via = "search";
    at = hit.path;
  }
  const id = docProjectId(content);
  if (id !== projectId) return { status: "mismatch", path: at, docId: id };
  return { status: "adopted", path: at, content, via };
}

/**
 * R2: one save. The customer saw `previewBase` (the doc as read when the preview was built) and `next` (the
 * whole doc after the change) and said yes. On the yes the doc is read again: if someone else changed it in
 * between, nothing is written and the brain shows the preview again. Otherwise exactly one write, with
 * `content` only. A save that changes nothing writes nothing.
 */
export function saveDoc(stub: ProjectsStub, docPathAt: string, previewBase: string | null, next: string):
  { wrote: boolean; reason: "written" | "unchanged" | "changed-since-preview" } {
  const now = stub.has(docPathAt) ? stub.get(docPathAt)! : null;
  if (now !== previewBase) return { wrote: false, reason: "changed-since-preview" };
  if (now === next) return { wrote: false, reason: "unchanged" };
  stub.call("project_write", { path: docPathAt, content: next });
  return { wrote: true, reason: "written" };
}

export { chooseBackend } from "./state-backend.js";

/** Q9: a Decided entry older than 180 days folds to one line (id, action, outcome, date). */
export const FOLD_AFTER_DAYS = 180;

/**
 * The fold (config-resolution.md, In Flight and Decided): every entry under `## Decided` whose
 * outcome date is more than 180 days before `today` becomes one line, `- <id> · <action> · <outcome> · <date>`. Pure:
 * it changes text, never the Project; a save applies it to the doc it is about to write.
 */
export function foldDecided(plan: string, today: string): { plan: string; folded: string[] } {
  const at = plan.indexOf("\n## Decided\n");
  if (at < 0) return { plan, folded: [] };
  const head = plan.slice(0, at + "\n## Decided\n".length);
  const tail = plan.slice(head.length);
  const next = tail.search(/\n## (?!#)/);
  const decided = next < 0 ? tail : tail.slice(0, next);
  const after = next < 0 ? "" : tail.slice(next);
  const folded: string[] = [];
  const limit = Date.parse(today) - FOLD_AFTER_DAYS * 86_400_000;
  const blocks = decided.split(/\n(?=### )/);
  const out = blocks.map((blk) => {
    const h = blk.match(/^### ([A-Z]-\d{8}-\d{2}) - (.+)$/m);
    const o = blk.match(/- outcome \((\d{4}-\d{2}-\d{2})\):/);
    const s = blk.match(/^- status: (.+)$/m);
    if (!h || !o || !s || Date.parse(o[1]) >= limit) return blk;
    folded.push(h[1]);
    return `- ${h[1]} · ${h[2]} · ${s[1]} · ${o[1]}`;
  });
  return { plan: head + out.join("\n") + after, folded };
}

/**
 * A plan save with the fold: the fold rides only on a save that was going to write anyway. A turn whose change
 * leaves the plan as it was writes nothing and folds nothing, however old a Decided entry is; a save that writes
 * applies the fold to the same one write (the preview showed it).
 */
export function savePlan(stub: ProjectsStub, at: string, previewBase: string | null, changed: string, today: string):
  { wrote: boolean; folded: string[]; reason: "written" | "unchanged" | "changed-since-preview" } {
  if (previewBase !== null && changed === previewBase) return { wrote: false, folded: [], reason: "unchanged" };
  const { plan, folded } = foldDecided(changed, today);
  const r = saveDoc(stub, at, previewBase, plan);
  return { wrote: r.wrote, folded: r.wrote ? folded : [], reason: r.reason };
}

/**
 * The one unattended write. The app does not stop an unattended
 * `project_write`, so this rule is the only guard: a scheduled run writes the outcome block of an entry
 * that already exists in `<account-slug>/plan.md` (the block added, the entry's status set to its decision, the entry
 * moved under Decided) and nothing else. Every other write is refused here and comes back as the summary's
 * "proposed, not written: <what>" line, for the next chat to offer through the gate.
 */
export type RefusedKind = "a new plan entry" | "a settings change" | "a correction" | "a doc other than the plan";

export type ScheduledWriteResult =
  | { written: true; entry: string }
  | { written: false; kind: RefusedKind; summary: string };

/** The plan's entries by id, each with its block, wherever it sits (In flight or Decided). */
function planEntries(plan: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const blk of plan.split(/\n(?=### )/)) {
    const h = blk.match(/^### ([A-Z]-\d{8}-\d{2}) - /);
    if (h) out.set(h[1], blk.replace(/\n## (?!#)[\s\S]*$/, "").trimEnd());
  }
  return out;
}

/** The doc around its entries: the head and the section headings, which an outcome write never changes. */
function planFrame(plan: string): string {
  return plan.split("\n").filter((l) => /^(# |## (?!#)|project_id:|format_version:)/.test(l)).join("\n");
}

/** An entry with its status line and its outcome block taken out: what an outcome write must leave as it was. */
function entryCore(blk: string): string {
  return blk.replace(/^- status: .*$\n?/m, "").replace(/^- outcome \(\d{4}-\d{2}-\d{2}\):\n(?:  .*\n?)*/m, "").trimEnd();
}

function refuse(kind: RefusedKind, what: string): ScheduledWriteResult {
  return { written: false, kind, summary: `proposed, not written: ${what}` };
}

export function scheduledRunWrite(stub: ProjectsStub, at: string, content: string): ScheduledWriteResult {
  if (/(^|\/)settings\.md$/.test(at)) return refuse("a settings change", `a change to your settings (${at})`);
  if (!/^[a-z0-9-]+\/plan\.md$/.test(at)) return refuse("a doc other than the plan", `a write to ${at}`);
  if (!stub.has(at)) return refuse("a new plan entry", `a new plan (${at})`);
  const before = stub.get(at)!;
  const was = planEntries(before), now = planEntries(content);
  const added = [...now.keys()].filter((id) => !was.has(id));
  if (added.length) return refuse("a new plan entry", `a new entry, ${added.join(", ")}`);
  const removed = [...was.keys()].filter((id) => !now.has(id));
  if (removed.length) return refuse("a correction", `a correction removing ${removed.join(", ")}`);
  if (planFrame(before) !== planFrame(content)) return refuse("a correction", `a correction to the plan's heading`);
  const changed = [...now.keys()].filter((id) => now.get(id) !== was.get(id));
  if (changed.length !== 1) return refuse("a correction", changed.length ? `a correction to ${changed.join(", ")}` : "an unchanged plan");
  const id = changed[0], old = was.get(id)!, next = now.get(id)!;
  const isOutcome = !/^- outcome \(/m.test(old) && /^- outcome \(\d{4}-\d{2}-\d{2}\):$/m.test(next)
    && /^- status: decided: /m.test(next) && entryCore(old) === entryCore(next);
  const decidedAt = content.indexOf("\n## Decided\n");
  const underDecided = decidedAt >= 0 && decidedAt < content.indexOf(`### ${id} - `);
  if (!isOutcome || !underDecided) return refuse("a correction", `a correction to ${id}`);
  stub.call("project_write", { path: at, content });
  return { written: true, entry: id };
}
