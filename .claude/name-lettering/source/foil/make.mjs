// Rebuild the page's two foil pictures from the lettering, start to finish: node make.mjs [--install]
// About a minute and a half. Leaves foil-way.webp and foil-light.webp here; --install puts them on the page.
import { spawn } from "node:child_process"; import { copyFileSync, existsSync, readFileSync, readdirSync, rmSync } from "node:fs"; import { join } from "node:path";
const HERE = import.meta.dirname, PAGE = join(HERE, "../../../../public/home-cube"); const run = (args, env = {}) => new Promise((ok, no) => { const p = spawn("node", args.split(" "), { cwd: HERE, stdio: "inherit", env: { ...process.env, ...env } }); p.on("exit", (code) => (code ? no(new Error("stopped at: " + args)) : ok())); });
const FOIL = "spare=0.03 bend=0.3 seed=99 h=0.0062 waves=9 scallop=0.05 rim=0.0125", LETTERS = { LETTERS: "drawing.json" };
if (!existsSync(join(HERE, "k-rest.json")) || !existsSync(join(HERE, "k-h.json"))) await Promise.all([run("foil-name.mjs name0 k-h " + FOIL + " size=3.3 map=1610", LETTERS), run("foil-name.mjs name1 k-rest " + FOIL + " size=6.3 map=3072", LETTERS)]); // blow up the H, and the rest; kept until the end, so a run that stopped halfway picks up here
await run("--max-old-space-size=6000 fat.mjs 2", { ROLL: "0.12,0.2", RIB: "0.05" }); // swell the strokes and add the seam
await run("bake.mjs 256"); await run("room.mjs"); // bounce the light through it; picture the room
await run("encode.mjs 90/85"); copyFileSync(join(HERE, "way-90.webp"), join(HERE, "foil-way.webp")); copyFileSync(join(HERE, "lit-90-85.webp"), join(HERE, "foil-light.webp"));
for (const f of ["foil-way.webp", "foil-light.webp"]) { const same = existsSync(join(PAGE, f)) && readFileSync(join(PAGE, f)).equals(readFileSync(join(HERE, f))); console.log(f, same ? "is exactly what the page has" : "differs from what the page has"); if (process.argv.includes("--install")) copyFileSync(join(HERE, f), join(PAGE, f)); }
for (const f of readdirSync(HERE)) if (/^(k-(h|rest)\.(bin|json)|fat\.json|.*\.f32|way-\d+\.webp|lit-\d+-\d+\.webp|target\.png)$/.test(f)) rmSync(join(HERE, f)); // the working files are 300 MB
