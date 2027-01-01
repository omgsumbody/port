/*
 * How the three case study blocks move. One ball goes with whoever is looking: to the block that is pointed at, along
 * the ground through all three of them. The star makes half a turn as it arrives, and the other two things lean a little
 * towards it. Nothing moves until a block is pointed at, and everything comes to rest again.
 */

export const APART = 375.5; // from the middle of one block to the next, in page units, like everything here

/** A spring: `v` goes after `to`. */
class Spring {
  to: number;
  speed = 0;
  constructor(
    public v: number,
    private pull: number,
    private drag: number,
  ) {
    this.to = v;
  }
  step(dt: number) {
    const h = dt / 4;
    for (let i = 0; i < 4; i++) {
      this.speed += (this.pull * (this.to - this.v) - this.drag * this.speed) * h;
      this.v += this.speed * h;
    }
  }
  /** True once it is as good as there; then it is there. */
  rest() {
    if (Math.abs(this.speed) > 1e-3 || Math.abs(this.to - this.v) > 2e-4) return false;
    this.v = this.to;
    this.speed = 0;
    return true;
  }
}

export const SWITCH = { x: -22, y: 66, z: -86, faces: 0.45 }; // from the middle of its block, and how far it is turned to the right
export const STAR = { x: 8, y: 80, z: -6, faces: -0.42 };
export const EARS = { x: 40, y: 0, z: -66, faces: -0.34 };

// The ball's way: out through the switch, across to the star's foot, on to between the rabbit's ears.
// [how far along, 0 to 2, and where its middle is then: x from the middle of the row, y up, z towards us]
const [ahead, aside] = [Math.cos(SWITCH.faces), Math.sin(SWITCH.faces)];
const knob = { x: -APART + SWITCH.x + 52.1 * ahead, z: SWITCH.z - 52.1 * aside }; // where it is the switch's knob
const out = (along: number, far: number, y: number) => [along, knob.x + far * aside, y, knob.z + far * ahead];
const WAY = [
  out(0, 0, 65.9),
  out(0.046, 25, 65.9),
  out(0.084, 46, 60),
  out(0.124, 65, 41),
  [0.196, -305, 40, -17],
  [0.282, -268, 40, 15],
  [0.415, -200, 40, 42],
  [0.639, -80, 40, 66],
  [0.86, 40, 40, 81],
  [1, 73, 40, 73],
  [1.13, 114, 40, 82],
  [1.45, 228, 40, 73],
  [1.76, 345, 40, 46],
  [2, 415.5, 40, -4],
];

/** Where the ball is so far along: a smooth line through all of the places above. */
export function ballAt(along: number) {
  const u = Math.min(Math.max(along, 0), 2);
  let i = 0;
  while (i < WAY.length - 2 && u > WAY[i + 1][0]) i++;
  const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((n) => WAY[Math.min(Math.max(n, 0), WAY.length - 1)]);
  const h = c[0] - b[0];
  const k = (u - b[0]) / h;
  const [k2, k3] = [k * k, k * k * k];
  const [x, y, z] = [1, 2, 3].map((n) => {
    const m0 = ((c[n] - a[n]) / (c[0] - a[0])) * h;
    const m1 = ((d[n] - b[n]) / (d[0] - b[0])) * h;
    return (2 * k3 - 3 * k2 + 1) * b[n] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * c[n] + (k3 - k2) * m1;
  });
  return { x, y: Math.max(y, 40), z };
}

export function createRoll() {
  const along = new Spring(0, 34, 11.4);
  const turn = new Spring(STAR.faces, 46, 11);
  const lean = [0, 1, 2].map(() => new Spring(0, 110, 13));
  const springs = [along, turn, ...lean];
  let on = -1;
  let there = true;
  let still = true;

  return {
    /** Point at a block, or at none of them (-1): then the ball stays where it is. */
    point(i: number) {
      if (i === on) return;
      on = i;
      still = false;
      if (i >= 0) {
        along.to = i;
        there = false;
      }
      lean.forEach((l, n) => (l.to = i < 0 || i === n ? 0 : Math.sign(i - n) * (n ? 0.05 : 0.02)));
    },
    step(dt: number) {
      if (still) return;
      for (const s of springs) s.step(dt);
      if (!there && Math.abs(along.v - along.to) < 0.1) {
        there = true;
        if (along.to === 1) turn.to -= Math.PI;
      }
      still = springs.map((s) => s.rest()).every(Boolean);
      if (still) turn.v = turn.to = STAR.faces; // it looks the same from behind
    },
    /** Straight to where everything ends up. */
    skip() {
      for (let i = 0; i < 2000 && !still; i++) this.step(1 / 90);
    },
    get still() {
      return still;
    },
    /** How far the ball is, 0 to 2, and how fast it goes on. */
    get along() {
      return along.v;
    },
    get speed() {
      return along.speed;
    },
    get turn() {
      return turn.v;
    },
    lean: (i: number) => lean[i].v,
  };
}
