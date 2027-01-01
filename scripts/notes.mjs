// Private pages, kept in this repository in encrypted form. The word in a page's address is its key.
//   node scripts/notes.mjs          pack every page and its source with the words in .claude/green-room/word.txt
//   node scripts/notes.mjs open     unpack the source again, for example on another computer
// word.txt has one line for each page, in the order of SITES in tools/build.mjs. To change a word: write a new one
// into its line and pack again. A word has at least three parts with hyphens, small letters and 12 characters.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), HOME = join(ROOT, ".claude/green-room"), OUT = join(ROOT, "src/app/n/[key]");
// what each page's source is made of; the first one also holds everything that the pages share
const PARTS = [["app", "content", "fonts", "tools"], ["content-2", "notes"]];
const sourceFile = (i) => join(OUT, i ? `source-${i + 1}.bin` : "source.bin");
const wordFile = join(HOME, "word.txt");
if (!existsSync(wordFile)) { console.error(`Write the words into ${wordFile} first, one line for each page.`); process.exit(1); }
const words = readFileSync(wordFile, "utf8").split(/\s+/).filter(Boolean);
for (const word of words) if (!/^[a-z0-9]+(-[a-z0-9]+){2,}$/.test(word) || word.length < 12) { console.error("Every word needs at least three parts with hyphens, small letters and 12 characters."); process.exit(1); }
if (new Set(words).size !== words.length) { console.error("Two pages have the same word."); process.exit(1); }

const key = (word, salt) => scryptSync(word, salt, 32, { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 28 });
// iv, tag, body
const lock = (data, k) => {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", k, iv);
  const body = Buffer.concat([c.update(brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: data.length } })), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]);
};
const unlock = (all, k) => {
  const d = createDecipheriv("aes-256-gcm", k, all.subarray(0, 12)); d.setAuthTag(all.subarray(12, 28));
  return brotliDecompressSync(Buffer.concat([d.update(all.subarray(28)), d.final()]));
};

if (process.argv[2] === "open") {
  for (const [i] of PARTS.entries()) {
    if (!existsSync(sourceFile(i))) continue;
    const all = readFileSync(sourceFile(i)); let files;
    for (const word of words) { try { files = JSON.parse(unlock(all.subarray(16), key(word, all.subarray(0, 16))).toString("utf8")); break; } catch { /* another page's word */ } }
    if (!files) { console.log(`page ${i + 1}: none of the words opens it`); continue; }
    for (const [name, data] of Object.entries(files)) { const to = join(HOME, name); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, Buffer.from(data, "base64")); }
    console.log(`page ${i + 1}: ${Object.keys(files).length} files are back in ${HOME}`);
  }
} else {
  const { build, SITES } = await import(new URL("../.claude/green-room/tools/build.mjs", import.meta.url).href);
  if (words.length !== SITES.length) { console.error(`${SITES.length} pages need ${SITES.length} words, and there are ${words.length}.`); process.exit(1); }
  mkdirSync(OUT, { recursive: true });
  // One salt for all pages, so that a request has to work out only one key.
  const salt = randomBytes(16), pages = [];
  for (const [i, site] of SITES.entries()) {
    const { html, miss } = build(site); if (miss.length) { console.error("Missing:\n" + miss.join("\n")); process.exit(1); }
    const files = {}, walk = (dir) => { for (const f of readdirSync(dir)) { const at = join(dir, f); if (f === "node_modules") continue; if (statSync(at).isDirectory()) walk(at); else files[relative(HOME, at).replaceAll("\\", "/")] = readFileSync(at).toString("base64"); } };
    for (const p of PARTS[i]) walk(join(HOME, p));
    const own = randomBytes(16), page = lock(Buffer.from(html, "utf8"), key(words[i], salt)), source = Buffer.concat([own, lock(Buffer.from(JSON.stringify(files), "utf8"), key(words[i], own))]);
    pages.push(page.toString("base64")); writeFileSync(sourceFile(i), source);
    console.log(`page ${i + 1}: ${Math.round(html.length / 1024)} KB, locked ${Math.round(page.length / 1024)} KB, source ${Math.round(source.length / 1024)} KB, ${Object.keys(files).length} files`);
  }
  writeFileSync(join(OUT, "sealed.ts"), `// Written by scripts/notes.mjs\nexport const salt = "${salt.toString("base64")}";\nexport const pages = [\n${pages.map((p) => `  "${p}",\n`).join("")}];\n`);
}
