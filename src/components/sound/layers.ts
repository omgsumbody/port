import { defineLayer, type LayerBase, type LayerVoice, type NoiseColor, type RenderContext } from "@anaarsonist/ruido";

/*
 * Three more kinds of layer for ruido, made with its own defineLayer: a crackle, small stitches, and a breath. They are only ever
 * rendered as they are written down (sounds.ts), so they leave out what its own can do besides: to be held, or played higher.
 */

/** [seconds, value] points, one after the other. */
export type Line = [number, number][];
type Random = () => number;

/** A list that is made up anew every time, of so many. `t` goes from 0 to 1 along it. */
export const some =
  <T>(n: number, make: (random: Random, i: number, t: number) => T) =>
  (random: Random) =>
    Array.from({ length: n }, (_, i) => make(random, i, i / (n - 1)));
/** Few are loud and most are hardly there: that is what makes a crackle a crackle. */
export const rare = (random: Random, by: number) => 0.07 + random() ** by;

/** Pitches go from point to point in equal steps for the ear. */
function follow(param: AudioParam, line: Line, from: number, pitch = false) {
  line.forEach(([t, value], i) => {
    if (!i) param.setValueAtTime(value, from + t);
    else if (pitch) param.exponentialRampToValueAtTime(value, from + t);
    else param.linearRampToValueAtTime(value, from + t);
  });
}
const layer = (kind: string, long: number, base: LayerBase, render: (rc: RenderContext) => void) =>
  defineLayer(kind, { ...base, attack: 0.0005, decay: long }, {}, (rc): LayerVoice => {
    render(rc);
    const end = rc.time + long;
    return { end, release: () => end, stop: () => {} };
  });
/** On to where the layer ends up, from one side if it has one. */
function aside({ context }: RenderContext, from: AudioNode, side: number, to: AudioNode) {
  if (!side) return void from.connect(to);
  const panner = context.createStereoPanner();
  panner.pan.value = side;
  from.connect(panner).connect(to);
}

/** `at` is when, `f` its pitch, `q` how much of a pitch it has, `d` how long it rings, `p` how loud it is. */
type Grain = { at: number; f: number; q: number; d: number; p: number; side?: number };
/** Many tiny noises. */
export const grains = ({ span, color = "white", level = 1, list, ...base }: LayerBase & { span: number; color?: NoiseColor; level?: number; list: (random: Random) => Grain[] }) => {
  const energy = (all: Grain[]) => all.reduce((sum, { p, d }) => sum + p * p * d, 0);
  const usual = Array.from({ length: 60 }, () => energy(list(Math.random))).reduce((a, b) => a + b) / 60;
  return layer("grains", span + 0.02, base, (rc) => {
    const { context, time } = rc;
    const all = list(rc.random);
    const out = context.createGain();
    out.gain.value = level * Math.sqrt(usual / energy(all)); // never the same, but always as loud
    out.connect(rc.destination);
    const source = context.createBufferSource();
    source.buffer = rc.noise(color);
    source.loop = true;
    for (const { at, f, q, d, p, side = 0 } of all) {
      const when = time + at;
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = f;
      filter.Q.value = q;
      const amp = context.createGain();
      amp.gain.setValueAtTime(0, time);
      amp.gain.setValueAtTime(0, when);
      amp.gain.linearRampToValueAtTime(p, when + 0.0006);
      amp.gain.setTargetAtTime(0, when + 0.0006, d / 6.9);
      source.connect(filter).connect(amp);
      aside(rc, amp, side, out);
    }
    source.start(time, rc.random() * source.buffer.duration);
  });
};

/** `in` is how long it takes from `f` to the pitch `to`. */
type Blip = { at: number; f: number; to: number; in: number; d: number; p: number; soft?: number; side?: number };
/** The same with tiny tones that bend. */
export const blips = ({ span, level, wave = "sine", list, ...base }: LayerBase & { span: number; level: number; wave?: OscillatorType; list: (random: Random) => Blip[] }) =>
  layer("blips", span + 0.02, base, (rc) => {
    const { context, time } = rc;
    const out = context.createGain();
    out.gain.value = level;
    out.connect(rc.destination);
    for (const { at, f, to, in: bend, d, p, soft = 0.0015, side = 0 } of list(rc.random)) {
      const when = time + at;
      const note = context.createOscillator();
      note.type = wave;
      follow(note.frequency, [[0, f], [bend, to]], when, true);
      const amp = context.createGain();
      amp.gain.setValueAtTime(0, when);
      amp.gain.linearRampToValueAtTime(p, when + soft);
      amp.gain.setTargetAtTime(0, when + soft, d / 6.9);
      note.connect(amp);
      aside(rc, amp, side, out);
      note.start(when);
      note.stop(when + soft + d + 0.02);
    }
  });

type Mouth = LayerBase & {
  long: number;
  /** How loud all of it is. */
  level: Line;
  breath: NoiseColor;
  /** What shapes it: filters that open and close. */
  lips: { q: number; at: Line; level?: number }[];
};
/** A breath, through lips. */
export const mouth = ({ long, level, breath, lips, ...base }: Mouth) =>
  layer("mouth", long, base, (rc) => {
    const { context, time } = rc;
    const out = context.createGain();
    follow(out.gain, level, time);
    out.connect(rc.destination);
    const air = context.createBufferSource();
    air.buffer = rc.noise(breath);
    air.loop = true;
    for (const { q, at, level = 1 } of lips) {
      const lip = context.createBiquadFilter();
      lip.type = "bandpass";
      lip.Q.value = q;
      follow(lip.frequency, at, time, true);
      const amount = context.createGain();
      amount.gain.value = level;
      air.connect(lip).connect(amount).connect(out);
    }
    air.start(time, rc.random() * air.buffer.duration);
    air.stop(time + long);
  });
