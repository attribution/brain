import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import matter from "gray-matter";
import { withTopics } from "../../scripts/plugin-paths.js";

export interface ParsedSkill {
  filePath: string;
  folder: string;
  name: string;
  description: string;
  brain: string;
  version: string;
  body: string;
  sections: Record<string, string>;
  triggerPhrases: string[];
}

export function parseSkill(filePath: string): ParsedSkill {
  // Read whole: each references/ pointer line expanded with its file (step 6), so a check sees moved text where it sits.
  const raw = withTopics(readFileSync(filePath, "utf8"), filePath);
  const parsed = matter(raw);
  const fm = parsed.data as Record<string, unknown>;
  const body = parsed.content;

  const sections: Record<string, string> = {};
  const headings = [...body.matchAll(/^##\s+(.+?)\s*$/gm)];
  for (let i = 0; i < headings.length; i++) {
    const heading = headings[i][1].trim();
    const start = headings[i].index! + headings[i][0].length;
    const end = i + 1 < headings.length ? headings[i + 1].index! : body.length;
    sections[heading] = body.slice(start, end).trim();
  }

  const triggerSection = sections["Example trigger phrases"] ?? "";
  const triggerPhrases = [...triggerSection.matchAll(/^- "(.+?)"\s*$/gm)].map(
    (m) => m[1],
  );

  return {
    filePath,
    folder: basename(dirname(filePath)),
    name: String(fm.name ?? ""),
    description: String(fm.description ?? ""),
    // The plugin form keeps brain and version under metadata.
    brain: String((fm.metadata as Record<string, unknown> | undefined)?.brain ?? fm.brain ?? ""),
    version: String((fm.metadata as Record<string, unknown> | undefined)?.version ?? fm.version ?? ""),
    body,
    sections,
    triggerPhrases,
  };
}

const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", ".claude"]);

function walk(dir: string): string[] {
  const out: string[] = [];
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (IGNORE_DIRS.has(name) || name.startsWith(".")) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (name === "SKILL.md") out.push(p);
  }
  return out;
}

export function findAllSkills(repoRoot: string): ParsedSkill[] {
  return walk(repoRoot).map(parseSkill);
}

// Brain-scoped discovery: the single helper every per-brain eval file uses to
// find ITS OWN skills, so a new brain never renumbers another brain's count and
// a brain's authoring assertions never couple onto a sibling brain's skills.
// Repo-wide invariants that must hold for EVERY skill iterate findAllSkills in
// eval/plugin-loads.test.ts instead.
export function findBrainSkills(repoRoot: string, brain: string): ParsedSkill[] {
  return findAllSkills(repoRoot).filter((s) => s.brain === brain);
}

export function findDtcSkills(repoRoot: string): ParsedSkill[] {
  return findBrainSkills(repoRoot, "dtc-ecommerce");
}

export function findSharedSkills(repoRoot: string): ParsedSkill[] {
  return findBrainSkills(repoRoot, "shared");
}
