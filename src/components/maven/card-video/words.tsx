"use client";

import { type Cam, mix, part, SOFT } from "@/components/film/kit";

// Mesh's own letters, and texts in them that can be set anew, word by word.

export const MESH = "Mesh";
export const TEXT = "#333333"; // what Mesh writes in
export const SPACING = 0.147; // what Figma puts between the letters at 14 px

/**
 * SF Pro in its cut for small sizes, as in Mesh's design files. By its plain name one gets the one for headlines. It is taken
 * from the computer the film is made on, and is never part of the project.
 */
export async function ready() {
  const face = new FontFace(MESH, 'local("SFPro-Regular")', { weight: "1 1000" });
  document.fonts.add(await face.load());
  const drawings = ["bird-button", "bird-header", "mesh-mark"].map((name) => Object.assign(new Image(), { src: `/maven/${name}.svg` }));
  await Promise.all(drawings.map((drawing) => drawing.decode()));
  kept.push(...drawings); // so that they are there at once when a screen comes
}
const kept: HTMLImageElement[] = [];

const widths = new Map<string, number>();
let pen: CanvasRenderingContext2D | null = null;
export function wide(text: string, weight = 400) {
  const key = weight + text;
  if (!widths.has(key)) {
    pen ??= document.createElement("canvas").getContext("2d")!;
    pen.font = `${weight} 14px ${MESH}`;
    pen.letterSpacing = `${SPACING}px`;
    pen.textRendering = "geometricPrecision";
    widths.set(key, pen.measureText(text).width);
  }
  return widths.get(key)!;
}

export type Word = { text: string; x: number; y: number; to: number };
/** The words of a text in lines, as the browser would break them. `start` is what stands before the first one. */
export function lay(text: string, width: number, start = 0): Word[] {
  let [x, line] = [start, 0];
  return text.split(" ").map((word) => {
    const w = wide(word);
    if (x > 0 && x + w > width) [x, line] = [0, line + 1];
    const at = { text: word, x, y: line * 20 + 15, to: x + w };
    x += w + wide(" ");
    return at;
  });
}
export const spot = ({ x, y }: { x: number; y: number }, at: Cam) => ({ x: at.x + x * at.big, y: at.y + y * at.big });

// SF Pro sets its letters closer or wider at every size, so all of it is set at 14 px, as in the app, and then made bigger.
const SET = { fontFamily: MESH, fontSize: 14, letterSpacing: SPACING, fill: TEXT };
const placed = ({ x, y }: { x: number; y: number }, big: number) => `translate(${x} ${y}) scale(${big})`;

type TextProps = { words: Word[]; at: Cam; seen?: number };
/** `upTo` is how far it is written. */
export const Text = ({ words, at, seen = 1, upTo = 999 }: TextProps & { upTo?: number }) =>
  seen > 0 && (
    <g {...SET} transform={placed(at, at.big)} clipPath={upTo < 999 ? "url(#written)" : undefined} opacity={seen}>
      {upTo < 999 && (
        <clipPath id="written">
          <rect x={-2} width={Math.max(0, upTo + 2)} height={200} />
        </clipPath>
      )}
      {words.map((word, i) => (
        <text key={i} x={word.x} y={word.y}>
          {word.text}
        </text>
      ))}
    </g>
  );

const bare = (word: Word) => word.text.toLowerCase().replace(/[^a-z0-9%]/g, "");
/** Which words two texts have in common: for each of the second one, where it was in the first. */
function kin(a: Word[], b: Word[]) {
  const same = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) same[i][j] = bare(a[i]) === bare(b[j]) ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
  const was = new Array<number>(b.length).fill(-1);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (bare(a[i]) === bare(b[j])) was[j++] = i++;
    else if (same[i + 1][j] >= same[i][j + 1]) i++;
    else j++;
  }
  return was;
}
/**
 * A text becomes another one: the words both of them have go to their new places, the others go and come. `down` is how much
 * later they change their height, so that a line can go by under another.
 */
export function Reset({ t, from, down = 0, a, b }: { t: number; from: number; down?: number; a: TextProps; b: TextProps }) {
  const was = kin(a.words, b.words);
  const [k, l] = [part(t, from, 0.8), part(t, from + down, 0.8)];
  const big = mix(a.at.big, b.at.big, k);
  return (
    <g {...SET} opacity={b.seen}>
      {a.words.map((word, i) => {
        const seen = was.includes(i) ? 0 : 1 - part(t, from, 0.3, SOFT);
        const [start, end] = [spot(word, a.at), spot(word, b.at)];
        return (
          seen > 0 && (
            <text key={"a" + i} transform={placed({ x: start.x, y: mix(start.y, end.y, l) }, big)} opacity={seen}>
              {word.text}
            </text>
          )
        );
      })}
      {b.words.map((word, j) => {
        const old = a.words[was[j]];
        const [start, end] = [spot(old ?? word, a.at), spot(word, b.at)];
        return (
          <text key={j} transform={placed({ x: old ? mix(start.x, end.x, k) : end.x, y: mix(start.y, end.y, l) }, big)} opacity={old ? 1 : part(t, from + 0.52, 0.4, SOFT)}>
            {old && k < 0.5 ? old.text : word.text}
          </text>
        );
      })}
    </g>
  );
}
