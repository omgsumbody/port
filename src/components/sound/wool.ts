import { defineCue, type LayerInput } from "@anaarsonist/ruido";
import { knock, noise, thud } from "@anaarsonist/ruido/layers";
import { blips, grains, mouth, some } from "./layers";

/* On hold with the knit (home-cube/skin.ts): what its wool sounds like. Nothing uses it meanwhile. */
const [A3, D4, F4, A4, B4, D5, F5] = [220, 293.66, 369.99, 440, 493.88, 587.33, 739.99];
const cue = (gain: number, layers: LayerInput[]) => defineCue({ gain, layers });

/** Hardly a tone, only breath: pssssfp. */
export const wool = cue(0.415, [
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

/** The wool comes undone stitch by stitch, faster at first. */
const STITCHES = [D4, F4, A4, B4, D5, F5];
const undone = (t: number) => 0.15 * (1 - (1 - t) ** 1.9);
export const unravels = cue(1.874, [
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
