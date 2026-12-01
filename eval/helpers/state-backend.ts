/**
 * The reference semantics of the state interface (state.md), so the update test and
 * the read-only checks run against code rather than prose. Two backends behind one interface: the folder
 * files (today) and the vendor's project-state tools (a stub here, behind the vendor_state flag). The brain
 * never runs this code; it follows the same rules in the skills. Everything named here is synthetic.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export type Kind = "setup" | "plan" | "plan_archive";
export type Doc = { content: string; formatVersion: number; revision: string };
export interface StateBackend {
  readonly name: "folder" | "vendor";
  read(kind: Kind): Doc | null;
  write(kind: Kind, content: string, expectedRevision: string | null): Doc;
}

export const FILE_OF: Record<Kind, string> = { setup: "brain-config.local.md", plan: "plan.local.md", plan_archive: "plan-archive.local.md" };

/** A document's format version: the `format_version` line, or 0 when it has none (an older file). */
export function formatVersionOf(content: string): number {
  const m = content.match(/^[-\s]*format_version:\s*`?(\d+)`?/m);
  return m ? Number(m[1]) : 0;
}

/** The migration the brain proposes through the gate: the same document with the version line added. */
export function proposeMigration(kind: Kind, content: string): { from: number; to: number; proposed: string } | null {
  const from = formatVersionOf(content);
  if (from >= 1) return null;
  const line = kind === "setup" ? "- format_version:             `1`" : "format_version: 1";
  const lines = content.split("\n");
  const at = Math.max(0, lines.findIndex((l) => l.startsWith("# ")) + 1);
  lines.splice(at, 0, "", line);
  return { from, to: 1, proposed: lines.join("\n") };
}

export class FolderBackend implements StateBackend {
  readonly name = "folder" as const;
  constructor(private root: string, private brain: string) {}
  private file(kind: Kind) { return path.join(this.root, "brains", this.brain, FILE_OF[kind]); }
  read(kind: Kind): Doc | null {
    const f = this.file(kind);
    if (!existsSync(f)) return null;
    const content = readFileSync(f, "utf8");
    return { content, formatVersion: formatVersionOf(content), revision: "file" };
  }
  write(kind: Kind, content: string, _expectedRevision: string | null = null): Doc {
    const f = this.file(kind);
    mkdirSync(path.dirname(f), { recursive: true });
    writeFileSync(f, content);
    return { content, formatVersion: formatVersionOf(content), revision: "file" };
  }
}

/** The vendor contract (SPEC §27): keyed by project id; a write names the revision it replaces. */
export class VendorStub implements StateBackend {
  readonly name = "vendor" as const;
  private store = new Map<string, Doc>();
  private n = 0;
  constructor(private projectId: number, private brain: string) {}
  get(input: { project_id: number; brain: string; kind: Kind }) {
    if (input.project_id !== this.projectId) throw new Error("refused: not this connection's project");
    const d = this.store.get(`${input.brain}/${input.kind}`);
    return d ? { found: true, content: d.content, format_version: d.formatVersion, revision: d.revision } : { found: false };
  }
  put(input: { project_id: number; brain: string; kind: Kind; content: string; format_version: number; expected_revision: string | null }) {
    if (input.project_id !== this.projectId) throw new Error("refused: not this connection's project");
    const key = `${input.brain}/${input.kind}`;
    const cur = this.store.get(key)?.revision ?? null;
    if (cur !== input.expected_revision) throw new Error(`conflict: current revision is ${cur}`);
    const d = { content: input.content, formatVersion: input.format_version, revision: `r${++this.n}` };
    this.store.set(key, d);
    return { revision: d.revision };
  }
  read(kind: Kind): Doc | null {
    const r = this.get({ project_id: this.projectId, brain: this.brain, kind });
    return r.found ? { content: r.content!, formatVersion: r.format_version!, revision: r.revision! } : null;
  }
  write(kind: Kind, content: string, expectedRevision: string | null): Doc {
    const r = this.put({ project_id: this.projectId, brain: this.brain, kind, content, format_version: formatVersionOf(content), expected_revision: expectedRevision });
    return { content, formatVersion: formatVersionOf(content), revision: r.revision };
  }
}

/** The flag as shared/state/README.md states it. */
export function vendorFlag(stateReadme: string): "on" | "off" {
  const m = stateReadme.match(/^`vendor_state`: `(on|off)`$/m);
  if (!m) throw new Error("shared/state has no vendor_state line");
  return m[1] as "on" | "off";
}

/** Which backend a session uses (shared/state, Which backend: the Project, the folder, then the vendor). */
export function chooseBackend(o: { flag: "on" | "off"; tools: string[]; folderTools: boolean }): "project" | "vendor" | "folder" | "none" {
  const has = (t: string) => o.tools.some((x) => x === t || x.endsWith(`__${t}`));
  if (has("Projects")) return "project";
  if (o.folderTools) return "folder";
  if (o.flag === "on" && has("get_project_state") && has("put_project_state")) return "vendor";
  return "none";
}
