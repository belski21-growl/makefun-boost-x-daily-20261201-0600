// Boost make.fun's newest posts on X — entry validator + output writer.
// Node 22, stdlib only. Reads POSTS.json from the repo root, validates the
// 4 quote posts against the bounty gate, then copies POSTS.json and writes
// a deterministic summary.json into the output directory.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const postsPath = join(repoRoot, "POSTS.json");
const outDirRaw =
  process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "./output";
const outDir = outDirRaw.startsWith("/")
  ? outDirRaw
  : join(repoRoot, outDirRaw);

function fail(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

// The bounty pool account: a post may never BE @makefunai's own.
const POOL_HANDLE = "makefunai";

const raw = readFileSync(postsPath, "utf8");
let data: unknown;
try {
  data = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail('POSTS.json must be an object like {"posts": [...]}');
}
const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json must have a "posts" array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1-4 posts, got ${posts.length}`);
}

const urlPattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids: string[] = [];
const seen = new Set<string>();

for (const entry of posts) {
  if (typeof entry !== "string") {
    fail("every post must be a URL string");
  }
  const match = urlPattern.exec(entry);
  if (!match) {
    fail(`not a valid X status URL: ${entry}`);
  }
  const handle = match[1].toLowerCase();
  const id = match[2];
  if (entry.includes("?") || entry.includes("#")) {
    fail(`URL must not carry a query or fragment: ${entry}`);
  }
  if (id.length < 15) {
    fail(`status id looks too short to be a real X post: ${entry}`);
  }
  if (handle === POOL_HANDLE) {
    fail(`post must not be @${POOL_HANDLE}'s own post: ${entry}`);
  }
  if (entry.includes("placeholder") || entry.includes("example")) {
    fail(`placeholder URL not allowed: ${entry}`);
  }
  if (seen.has(entry)) {
    fail(`duplicate post URL: ${entry}`);
  }
  seen.add(entry);
  handles.add(handle);
  ids.push(id);
}

if (handles.size !== 1) {
  fail(`all posts must come from one X account, got ${handles.size}`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw, "utf8");
const summary = { count: posts.length, ids, valid: true };
writeFileSync(
  join(outDir, "summary.json"),
  JSON.stringify(summary, null, 2) + "\n",
  "utf8",
);
console.log(`POSTS.json OK: ${posts.length} post(s) validated`);
