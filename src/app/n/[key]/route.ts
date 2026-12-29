import { createDecipheriv, createHash, scrypt } from "node:crypto";
import { brotliDecompressSync } from "node:zlib";
import { pages, salt } from "./sealed";

// Private pages. They are stored encrypted, and the word in the address is the key (see scripts/notes.mjs).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SALT = Buffer.from(salt, "base64");
const PAGES = pages.map((page) => Buffer.from(page, "base64"));
const SHAPE = /^[a-z0-9]+(-[a-z0-9]+){2,}$/;
const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
};

// The answer for every other word: what Next shows for an address that doesn't exist.
const NOTHING = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>404: This page could not be found.</title></head><body style="margin:0"><div style="font-family:system-ui,&quot;Segoe UI&quot;,Roboto,Helvetica,Arial,sans-serif;height:100vh;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center"><style>body{color:#000;background:#fff}.next-error-h1{border-right:1px solid rgba(0,0,0,.3)}@media (prefers-color-scheme:dark){body{color:#fff;background:#000}.next-error-h1{border-right:1px solid rgba(255,255,255,.3)}}</style><div><h1 class="next-error-h1" style="display:inline-block;margin:0 20px 0 0;padding:0 23px 0 0;font-size:24px;font-weight:500;vertical-align:top;line-height:49px">404</h1><div style="display:inline-block"><h2 style="font-size:14px;font-weight:400;line-height:49px;margin:0">This page could not be found.</h2></div></div></div></body></html>`;

const known = new Map<string, Promise<string | null>>();

function open(word: string): Promise<string | null> {
  return new Promise((done) => {
    scrypt(word, SALT, 32, { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 28 }, (error, key) => {
      if (error) return done(null);
      for (const page of PAGES) {
        try {
          const lock = createDecipheriv("aes-256-gcm", key, page.subarray(0, 12));
          lock.setAuthTag(page.subarray(12, 28));
          return done(brotliDecompressSync(Buffer.concat([lock.update(page.subarray(28)), lock.final()])).toString("utf8"));
        } catch {
          // This word doesn't belong to this page.
        }
      }
      done(null);
    });
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  // Some keyboards begin with a capital letter.
  const key = (await params).key.toLowerCase();
  let page: string | null = null;

  if (key.length >= 12 && key.length <= 80 && SHAPE.test(key)) {
    const id = createHash("sha256").update(key).digest("base64");
    if (!known.has(id)) {
      if (known.size > 200) known.clear();
      known.set(id, open(key));
    }
    page = (await known.get(id)) ?? null;
  }

  return page === null
    ? new Response(NOTHING, { status: 404, headers: { ...HEADERS, "Cache-Control": "no-store" } })
    : new Response(page, { headers: { ...HEADERS, "Cache-Control": "private, no-cache" } });
}
