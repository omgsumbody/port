// A private page, kept in this repository in encrypted form. The word in its address is the key.
//   node scripts/notes.mjs          pack the page and its source with the word in .claude/green-room/word.txt
//   node scripts/notes.mjs open     unpack the source again, for example on another computer
// To change the word: write a new one into word.txt and pack again. At least three words with hyphens, small letters.
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), HOME = join(ROOT, ".claude/green-room"), OUT = join(ROOT, "src/app/n/[key]");
const PARTS = ["app", "content", "fonts", "tools"];
const wordFile = join(HOME, "word.txt");
if (!existsSync(wordFile)) { console.error(`Write the word into ${wordFile} first.`); process.exit(1); }
const word = readFileSync(wordFile, "utf8").trim();
if (!/^[a-z0-9]+(-[a-z0-9]+){2,}$/.test(word) || word.length < 12) { console.error("The word needs at least three parts with hyphens, small letters and 12 characters."); process.exit(1); }

const key = (salt) => scryptSync(word, salt, 32, { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 28 });
const pack = (data) => {
  const salt = randomBytes(16), iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(salt), iv);
  const body = Buffer.concat([c.update(brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: data.length } })), c.final()]);
  return Buffer.concat([salt, iv, c.getAuthTag(), body]);
};
const unpack = (all) => {
  const d = createDecipheriv("aes-256-gcm", key(all.subarray(0, 16)), all.subarray(16, 28)); d.setAuthTag(all.subarray(28, 44));
  return brotliDecompressSync(Buffer.concat([d.update(all.subarray(44)), d.final()]));
};

if (process.argv[2] === "open") {
  const files = JSON.parse(unpack(readFileSync(join(OUT, "source.bin"))).toString("utf8"));
  for (const [name, data] of Object.entries(files)) { const to = join(HOME, name); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, Buffer.from(data, "base64")); }
  console.log(`${Object.keys(files).length} files are back in ${HOME}`);
} else {
  const { build } = await import(new URL("../.claude/green-room/tools/build.mjs", import.meta.url).href);
  const { html, miss } = build(); if (miss.length) { console.error("Missing:\n" + miss.join("\n")); process.exit(1); }
  const files = {}, walk = (dir) => { for (const f of readdirSync(dir)) { const at = join(dir, f); if (statSync(at).isDirectory()) walk(at); else files[relative(HOME, at).replaceAll("\\", "/")] = readFileSync(at).toString("base64"); } };
  for (const p of PARTS) walk(join(HOME, p));
  mkdirSync(OUT, { recursive: true });
  const sealed = pack(Buffer.from(html, "utf8")), source = pack(Buffer.from(JSON.stringify(files), "utf8"));
  writeFileSync(join(OUT, "sealed.ts"), `// Written by scripts/notes.mjs\nexport const sealed =\n  "${sealed.toString("base64")}";\n`);
  writeFileSync(join(OUT, "source.bin"), source);
  console.log(`page ${Math.round(sealed.length / 1024)} KB, source ${Math.round(source.length / 1024)} KB, ${Object.keys(files).length} files`);
}
