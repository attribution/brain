/**
 * The served manifest: what the Attribution MCP vendors for one plugin version, as the brain's commit holds it. It
 * prints, as JSON, the plugin version and the sha256 of every served document (each file under served-docs/, by its
 * path from the plugin root, the path get_brain_doc answers to), of QUICKSTART.md, and of the two check files the MCP's
 * cross-repository tests read, served-refs.json and brain-tools.json. The MCP's re-sync records the commit it copied
 * from, and its test compares the vendored copy against this output.
 *
 * Everything is read from a commit, never from the working tree, so an uncommitted edit cannot reach the manifest.
 *
 *   npm run served-manifest                    # from HEAD
 *   npm run served-manifest -- --ref <commit>  # from another commit
 *
 * A file the manifest lists but the commit lacks prints as "absent", and the run exits 2, so a manifest with a gap
 * is never taken for a complete one.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { PLUGIN_REL, REPO_ROOT, SERVED_REL } from "./plugin-paths.js";

/** The files beside the served documents that the MCP vendors or checks. */
export const CHECK_FILES = ["QUICKSTART.md", "served-refs.json", "brain-tools.json"] as const;

export type Manifest = {
  version: string;
  commit: string;
  served: Record<string, string>;
  files: Record<string, string>;
};

function git(args: string[]): Buffer {
  return execFileSync("git", args, { cwd: REPO_ROOT, maxBuffer: 1 << 30 });
}
const sha256 = (b: Buffer) => createHash("sha256").update(b).digest("hex");

/** The manifest of one commit. */
export function servedManifest(ref = "HEAD"): Manifest {
  const commit = git(["rev-parse", "--verify", `${ref}^{commit}`]).toString().trim();
  const plugin = JSON.parse(git(["show", `${commit}:${PLUGIN_REL}/.claude-plugin/plugin.json`]).toString()) as { version: string };
  const served: Record<string, string> = {};
  const listed = git(["ls-tree", "-r", "-z", "--name-only", commit, "--", `${SERVED_REL}/`]).toString().split("\0").filter(Boolean);
  for (const rel of listed.sort()) served[rel.slice(SERVED_REL.length + 1)] = sha256(git(["show", `${commit}:${rel}`]));
  const files: Record<string, string> = {};
  for (const f of CHECK_FILES) {
    const present = git(["ls-tree", "--name-only", commit, "--", f]).toString().trim() === f;
    files[f] = present ? sha256(git(["show", `${commit}:${f}`])) : "absent";
  }
  return { version: plugin.version, commit, served, files };
}

/** The commit the command line names: `--ref <commit>`, or HEAD with no `--ref`. A `--ref` with no value is refused. */
export function refArg(argv: string[]): string {
  const at = argv.indexOf("--ref");
  if (at < 0) return "HEAD";
  const ref = argv[at + 1];
  if (!ref || ref.startsWith("-")) throw new Error("served manifest: --ref needs a commit (--ref <commit>)");
  return ref;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  let ref: string;
  try { ref = refArg(process.argv.slice(2)); } catch (e) { console.error((e as Error).message); process.exit(1); }
  const manifest = servedManifest(ref);
  process.stdout.write(JSON.stringify(manifest, null, 2) + "\n");
  const missing = Object.entries(manifest.files).filter(([, v]) => v === "absent").map(([k]) => k);
  if (missing.length) {
    console.error(`served manifest: ${missing.join(", ")} absent at ${manifest.commit.slice(0, 7)}; the manifest is incomplete`);
    process.exitCode = 2;
  }
}
