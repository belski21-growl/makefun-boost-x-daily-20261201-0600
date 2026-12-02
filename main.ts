// Boost make.fun's newest posts on X — entry program (Node 22, stdlib only).
//
// Contract, from the kit's RULES.txt:
//   - POSTS.json at the repository root names 1 to 4 of my own X posts,
//     each a quote of, or a direct reply to, a different post of make.fun's
//     pool (@makefunai, from floor post 2127044154693984262 on).
//   - This program runs twice and must exit 0 both times, writing the same
//     bytes both times. Nothing it writes is scored: the house reads
//     POSTS.json from the repository and the posts themselves from X, then
//     writes /output/posts.counts.json after these runs.
//   - So all this program does is validate POSTS.json the way the gate
//     will, copy it to the output directory, and leave a small deterministic
//     summary beside it (no timestamps anywhere — identical bytes on
//     every run).
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// POSTS.json holds the four real post addresses (@CharleJP, each quoting a
// different @makefunai pool post); the program validates them and exits 0.

import { copyFileSync, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const POSTS_FILE = "POSTS.json";
const MAX_POSTS_FILE_BYTES = 16384;
const MIN_POSTS = 1;
const MAX_POSTS = 4;

// One X post address, as X's Share button gives it. Accepts x.com and
// twitter.com, www./mobile. prefixes, /status/<id> and /i/web/status/<id>.
// A query string or fragment after the id is read past by the gate.
const POST_ADDRESS =
  /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:i\/web\/status\/|([A-Za-z0-9_]+)\/status\/)([0-9]+)(?:[?#].*)?$/;

function die(reason: string): never {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

// Returns the handle and numeric post id for a valid address, or null
// when the value is not an address at all. Also refuses @makefunai's own
// posts: the entry may only name my own posts, never make.fun's.
function postOf(value: unknown): { handle: string; id: string } | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.includes("<") || trimmed.includes(">")) return null;
  const match = POST_ADDRESS.exec(trimmed);
  if (match === null) return null;
  const handle = match[1];
  if (handle === undefined) return null;
  if (handle.toLowerCase() === "makefunai") return null;
  return { handle, id: match[2] };
}

function loadPosts(): { raw: Buffer; data: unknown } {
  const path = join(BOT_DIR, POSTS_FILE);
  let raw: Buffer;
  try {
    raw = readFileSync(path);
  } catch (error) {
    die(`cannot be read from ${path}: ${(error as Error).message}`);
  }
  if (raw!.length > MAX_POSTS_FILE_BYTES) {
    die(`is ${raw!.length} bytes, over the ${MAX_POSTS_FILE_BYTES} byte cap`);
  }
  let data: unknown;
  try {
    data = JSON.parse(raw!.toString("utf8"));
  } catch (error) {
    die(`is not valid JSON: ${(error as Error).message}`);
  }
  return { raw: raw!, data };
}

function collectIds(data: unknown): string[] {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    die('must be a JSON object shaped {"posts": [...]}');
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    die('"posts" must be a list of X post addresses');
  }
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    die(`lists ${posts.length} post(s); the list must hold ${MIN_POSTS} to ${MAX_POSTS}`);
  }
  const ids: string[] = [];
  const handles = new Set<string>();
  for (const entry of posts) {
    if (typeof entry !== "string" || entry.trim().length === 0) {
      die(`a list item is not a post address: ${JSON.stringify(entry)}`);
    }
    if (entry.includes("<") || entry.includes(">")) {
      die(`still holds a placeholder token — replace it with a real post address: ${entry}`);
    }
    const post = postOf(entry);
    if (post === null) {
      die(`is not an address of one of my own X posts (https://x.com/<handle>/status/<id>): ${entry}`);
    }
    handles.add(post.handle.toLowerCase());
    ids.push(post.id);
  }
  if (handles.size > 1) {
    die("names posts from more than one X account — all posts must come from one account");
  }
  if (new Set(ids).size !== ids.length) {
    die("names the same post twice — the same id in any spelling counts once");
  }
  return ids;
}

const { raw, data } = loadPosts();
const ids = collectIds(data);

mkdirSync(OUTPUT_DIR, { recursive: true });

// The house writes /output/posts.counts.json itself after this program runs,
// so a stale local copy must never be mistaken for its fresh reading.
const staleCounts = join(OUTPUT_DIR, "posts.counts.json");
if (existsSync(staleCounts)) {
  unlinkSync(staleCounts);
}

const sourcePath = join(BOT_DIR, POSTS_FILE);
const outputPath = join(OUTPUT_DIR, POSTS_FILE);
copyFileSync(sourcePath, outputPath);

// The copy must be byte-identical to the validated source, or fail loudly.
if (!readFileSync(outputPath).equals(raw)) {
  die("the copy written to the output directory differs from the checked POSTS.json");
}

const summary = {
  file: POSTS_FILE,
  post_count: ids.length,
  post_ids: ids,
  source_bytes: raw.length,
  valid: true,
};
writeFileSync(join(OUTPUT_DIR, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`, "utf8");

console.log(`POSTS.json OK: ${ids.length} post(s) validated, copied to ${OUTPUT_DIR}`);
