// Boost-X 20261218 entrypoint: validate the quote list, then stage it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const data = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8"));

if (!Array.isArray(data.posts) || data.posts.length === 0 || data.posts.length > 4) {
  throw new Error("expected between one and four quote URLs");
}
const seen = new Set<string>();
for (const url of data.posts) {
  if (typeof url !== "string" || !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(url)) {
    throw new Error(`bad quote URL: ${url}`);
  }
  if (seen.has(url)) throw new Error(`duplicate quote URL: ${url}`);
  seen.add(url);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts: data.posts }) + "\n");
console.log(`staged ${data.posts.length} Boost-X quotes for grading`);
