// boost-x-daily-20261129-2300 — entrypoint (Node 22, standard library only).
//
// The entry is the X posts themselves: up to 4 posts of our own on X, each a
// quote of (or a direct reply to) a different @makefunai pool post, each
// carrying make.fun and our play code in its own words. This program only
// hands the house our list: it reads POSTS.json from the repository root,
// checks its shape, and writes the exact same bytes to the output directory.
// It never touches the network and never deletes the output directory (on the
// grader that directory is grader-owned inside a sticky /tmp, so deleting it
// would throw). It runs twice and must exit 0 both times with identical bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(ROOT, "POSTS.json"), "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  console.error("POSTS.json must hold an object with a posts array");
  process.exit(1);
}

if (data.posts.length < 1 || data.posts.length > 4) {
  console.error(`POSTS.json must list 1 to 4 posts, found ${data.posts.length}`);
  process.exit(1);
}

for (const url of data.posts) {
  if (typeof url !== "string" || !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/\w+\/status\/\d+/.test(url)) {
    console.error(`not an X post address: ${url}`);
    process.exit(1);
  }
}

mkdirSync(OUT_DIR, { recursive: true });
// Write the repository's bytes verbatim: the two grader runs then produce
// identical output, and the house reads POSTS.json from the repository itself.
writeFileSync(join(OUT_DIR, "POSTS.json"), raw);

// The house reads the posts from X and counts their reposts, quotes and
// likes through FxTwitter; nothing written here moves the score.
