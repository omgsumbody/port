import { defineCue, defineTheme, renderToBuffer, type Cue, type LayerInput } from "@anaarsonist/ruido";
import { room } from "@anaarsonist/ruido/effects";
import { knock, noise, struck, thud, tick, tone } from "@anaarsonist/ruido/layers";
import { blips, grains, mouth, rare, some, type Line } from "./layers";

/*
 * How every sound is made, with ruido (https://ruido.ana.sh). Harsha picked each of them; all the others there were to choose
 * from, and what they were measured with, are in .claude/sound-study.
 *
 * They are tuned to D, so whatever comes after whatever sounds as if it belonged together, and stand in the same small room.
 */
const [A3, D4, F4, A4, B4, D5, F5, A5, D6] = [220, 293.66, 369.99, 440, 493.88, 587.33, 739.99, 880, 1174.66]; // F is F sharp
const SPACE = defineTheme({ name: "port", space: room({ decay: 0.16, damping: 0.8, tone: 3400, mix: 0.07 }), cues: {} });
const RATE = 48000;
/** `gain` makes up for some of them being louder than others by themselves. */
const cue = (gain: number, layers: LayerInput[]) => defineCue({ gain, layers });

// ─── What the cube touches ───

/** A tight skin full of air crinkles. */
const foil = cue(1.121, [
  grains({
    span: 0.095,
    list: some(30, (r, i) => {
      const at = i ? 0.092 * r() ** 1.25 : 0;
      return { at, f: 2300 * 2 ** (r() * 1.5), q: 2.5 + r() * 3, d: 0.003 + r() * 0.007, p: (i ? rare(r, 3.4) : 0.8) * (1 - at * 8), side: r() * 0.8 - 0.4 };
    }),
  }),
  knock(D4, { decay: 0.036, peak: 0.05 }),
  noise({ color: "pink", type: "bandpass", frequency: 560, q: 1.1, attack: 0.002, decay: 0.026, peak: 0.08 }),
]);

/** A pillow of air behind cloth, booof, and once more, smaller. */
const boof = (offset: number, size: number, level: number) => {
  const s = (line: Line) => line.map(([t, v]): Line[number] => [t * size, v]);
  return [
    tone({ offset, frequency: 275 / size, glideTo: 124 / size, glideTime: 0.05 * size, attack: 0.007, decay: 0.11 * size, peak: 0.34 * level }),
    tone({ offset, frequency: 520 / size, glideTo: 290 / size, glideTime: 0.05 * size, attack: 0.008, decay: 0.06 * size, peak: 0.07 * level }),
    mouth({
      offset,
      long: 0.15 * size,
      breath: "brown",
      lips: [
        { at: s([[0, 470 / size], [0.05, 360 / size], [0.15, 240 / size]]), q: 1, level: 1.5 },
        { at: s([[0, 1000 / size], [0.05, 780 / size], [0.15, 600 / size]]), q: 1.4, level: 1.6 },
      ],
      level: s([[0, 0], [0.01, level], [0.045, 0.6 * level], [0.09, 0.16 * level], [0.15, 0]]),
    }),
    noise({ offset: offset + 0.028 * size, color: "pink", type: "bandpass", frequency: 2500, glideTo: 1500, q: 0.6, attack: 0.025 * size, decay: 0.075 * size, peak: 0.1 * level }),
  ];
};
const puffer = cue(0.232, [boof(0, 1, 1), boof(0.14, 0.76, 0.56)]);

/** Hardly a tone, only breath: pssssfp. */
const wool = cue(0.415, [
  thud(900, { attack: 0.0008, decay: 0.012, peak: 0.55 }),
  mouth({
    offset: 0.008,
    long: 0.15,
    breath: "white",
    lips: [
      { at: [[0, 3000], [0.03, 4100], [0.09, 3900], [0.12, 2600], [0.15, 2000]], q: 1.1 },
      { at: [[0, 1700], [0.1, 1900], [0.15, 1500]], q: 0.8, level: 0.28 },
    ],
    level: [[0, 0], [0.02, 0.17], [0.085, 0.14], [0.105, 0.07], [0.143, 0.05], [0.15, 0]],
  }),
  thud(700, { offset: 0.168, attack: 0.0008, decay: 0.014, peak: 0.42 }),
  knock(A3, { offset: 0.168, decay: 0.016, peak: 0.05 }),
]);

/** Blub: it gives a little, and is back. */
const jelly = cue(1.134, [
  tone({ frequency: A3, glideTo: A4, glideTime: 0.026, attack: 0.003, decay: 0.05, peak: 0.16 }),
  tone({ frequency: A4, glideTo: A5, glideTime: 0.026, attack: 0.003, decay: 0.036, peak: 0.12 }),
  noise({ color: "pink", type: "bandpass", frequency: 900, q: 1, attack: 0.001, decay: 0.01, peak: 0.12 }),
]);

/** A deep drop: a tone that rises as the water closes over it. */
const soap = cue(1.337, [tone({ frequency: D4 * 1.06, glideTo: D5, glideTime: 0.05, attack: 0.002, decay: 0.125, peak: 0.13 }), knock(D4, { decay: 0.018, peak: 0.03 })]);

// ─── And what it breaks ───

/** The foil pops, and its scraps come down. */
const pops = cue(0.743, [
  noise({ color: "white", type: "lowpass", frequency: 6500, glideTo: 900, glideTime: 0.018, attack: 0.0005, decay: 0.022, peak: 0.22 }),
  tone({ frequency: 640, glideTo: 170, glideTime: 0.02, attack: 0.0006, decay: 0.042, peak: 0.2 }),
  grains({
    span: 0.25,
    level: 1.5,
    list: some(18, (r, _, t) => ({ at: 0.035 + 0.2 * t ** 1.25 + r() * 0.012, f: (5600 - 2900 * t) * (0.85 + r() * 0.3), q: 4 + r() * 4, d: 0.004 + r() * 0.008, p: rare(r, 2) * (1 - t * 0.75), side: r() * 1.2 - 0.6 })),
  }),
]);

/** The seams of the puffer rip, and the feathers puff out. */
const rips = cue(1.652, [
  grains({
    span: 0.085,
    color: "pink",
    list: some(12, (r, _, t) => ({ at: 0.076 * (1 - (1 - t) ** 1.8) + r() * 0.0015, f: (1100 + 1700 * t) * (0.85 + r() * 0.3), q: 1.8, d: 0.006, p: 0.55 + r() * 0.45, side: t * 0.8 - 0.4 })),
  }),
  noise({ offset: 0.05, color: "pink", type: "bandpass", frequency: 620, glideTo: 1700, q: 0.8, attack: 0.045, decay: 0.15, peak: 0.24 }),
  tone({ offset: 0.045, frequency: 330, glideTo: 185, glideTime: 0.05, attack: 0.01, decay: 0.06, peak: 0.055 }),
]);

/** The wool comes undone stitch by stitch, faster at first. */
const STITCHES = [D4, F4, A4, B4, D5, F5];
const undone = (t: number) => 0.15 * (1 - (1 - t) ** 1.9);
const unravels = cue(1.874, [
  blips({
    span: 0.17,
    level: 0.11,
    wave: "triangle",
    list: some(12, (r, _, t) => {
      const note = STITCHES[Math.floor(t * 5.99)];
      return { at: undone(t), f: note * 1.35, to: note, in: 0.008, d: 0.016, p: 0.6 + 0.4 * r(), side: t * 1.2 - 0.6 };
    }),
  }),
  grains({ span: 0.17, level: 0.3, color: "pink", list: some(12, (r, _, t) => ({ at: undone(t), f: 1500 + 900 * t, q: 1.2, d: 0.007, p: 0.5 + 0.5 * r(), side: t * 1.2 - 0.6 })) }),
  noise({ offset: 0.1, color: "pink", type: "bandpass", frequency: 1500, glideTo: 3000, q: 0.8, attack: 0.04, decay: 0.05, peak: 0.09 }),
]);

/** The jelly falls: plop. */
const falls = cue(0.988, [
  tone({ frequency: 225, glideTo: 620, glideTime: 0.034, attack: 0.003, decay: 0.07, peak: 0.2 }),
  tone({ frequency: 450, glideTo: 1240, glideTime: 0.034, attack: 0.003, decay: 0.04, peak: 0.09 }),
  noise({ color: "pink", type: "bandpass", frequency: 1100, q: 0.9, attack: 0.001, decay: 0.01, peak: 0.2 }),
  thud(320, { decay: 0.03, peak: 0.2 }),
]);

/** The bubble is gone in a snap. */
const snaps = cue(0.56, [
  noise({ color: "white", type: "bandpass", frequency: 3100, q: 0.7, attack: 0.0005, decay: 0.009, peak: 0.55 }),
  tone({ frequency: 1250, glideTo: 330, glideTime: 0.012, attack: 0.0005, decay: 0.022, peak: 0.24 }),
]);

// ─── The cube on About: a small wooden notch for every place, each with a note of its own, so on the way down it climbs home to D ───
const notches = [D5, F5, A5, D6].map((note, i) =>
  cue(1.319, [
    knock(note / 2, { decay: 0.026, peak: 0.12 }),
    struck({ frequency: note, material: "wood", decay: 0.06, peak: 0.045, hardness: 0 }),
    tick(1900, { decay: 0.004, peak: 0.09 }),
    i === 3 ? knock(D4, { offset: 0.004, decay: 0.05, peak: 0.13 }) : [], // closed, it lands with a little more weight
  ]),
);

// ─── What is pointed at ───
const pebble = cue(1.55, [knock(D5, { decay: 0.013, peak: 0.12 }), tick(2350, { decay: 0.004, peak: 0.12 })]);
const HIGHER = [0, 4, 7]; // semitones, for three of a family

/** Tokkkkkkkk: three soft ticks with each of the five copies, which come every 78 milliseconds (toys.ts). The first is the fullest. */
const copies = cue(
  0.8,
  Array.from({ length: 15 }, (_, i) => {
    const full = i ? (i % 3 ? 0.62 : 0.8) * (1 - i / 40) : 1;
    return knock(D5, { offset: (i * 0.078) / 3, attack: 0.003, decay: 0.02, peak: 0.13 * full });
  }),
);

/** The switch for all of them, when it goes on: it gives, and snaps into place. */
const switched = cue(1.55, [
  knock(A3, { decay: 0.026, peak: 0.1 }),
  tick(1900, { decay: 0.012, peak: 0.1 }),
  tick(2350, { offset: 0.045, decay: 0.009, peak: 0.08 }),
  knock(D5, { offset: 0.045, decay: 0.012, peak: 0.05 }),
]);

/** Two seconds of the low noise that the ball rolls on, which can go round and round. */
function rumble() {
  const made = new AudioBuffer({ length: 2 * RATE, sampleRate: RATE });
  const data = made.getChannelData(0);
  let v = 0;
  for (let i = 0; i < data.length; i++) data[i] = (v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02) * 3.5;
  const off = data[data.length - 1] - data[0];
  for (let i = 0; i < data.length; i++) data[i] -= (off * i) / data.length; // its end meets its beginning
  return made;
}

/** Into a rendered sound, where it begins: what renders it evens out the loudness, and needs that long to settle. */
export const STARTS = 0.254;
export type Sounds = Awaited<ReturnType<typeof make>>;

/** All of them, one after the other, each as soon as there is a `moment` for it. The first two in the order of MATERIALS (skin.ts). */
export async function make(moment: () => Promise<void>) {
  const render = async (cue: Cue, pitch = 0) => {
    await moment();
    return renderToBuffer(cue, { theme: SPACE, sampleRate: RATE, delay: 0.25, pitch });
  };
  const inTurn = async <T>(all: T[], one: (what: T) => Promise<AudioBuffer>) => {
    const made: AudioBuffer[] = [];
    for (const what of all) made.push(await one(what));
    return made;
  };
  return {
    touches: await inTurn([foil, puffer, wool, jelly, soap], render),
    breaks: await inTurn([pops, rips, unravels, falls, snaps], render),
    turns: await inTurn(notches, render),
    ticks: await inTurn(HIGHER, (pitch) => render(pebble, pitch)),
    copies: await render(copies),
    switched: await render(switched),
    rumble: await moment().then(rumble),
  };
}
