import type { Kind, Make } from "./debris";
import { PEN } from "./pen";
import { RIP } from "./soap";
import { WEIGHT, chance, placeOf } from "./tumble";

/*
 * What is left of the soap film when it bursts: tiny drops. The hole races through the film from where it was hit
 * (skin.ts) and throws them off its rim, the way it is going. The air stops drops this small at once, so they hang
 * for a moment, sink, and dry up on the way; the few that reach the floor dry up there.
 */
const MANY = 520;
const MOST = 1200;
const EACH = 5; // numbers a drop is drawn by

const VERTEX = `#version 300 es
precision highp float;
in vec3 corner; // where it is on the stage
in vec2 drop;   // how big, and its own number
uniform vec3 stage;
uniform float fine; // layout units to a screen pixel
out float wide;
flat out float own;
void main() {
  float far = 1. - corner.z / stage.z;
  gl_Position = vec4(corner.xy / stage.xy, -(corner.z + 100.) / 1100. * far, far);
  wide = drop.x / fine / far;
  own = drop.y;
  gl_PointSize = 2. * wide + 2.;
}`;

// A clear bead shows the page through its middle and squeezes everything else into a thin dark rim.
const FRAGMENT = `#version 300 es
precision highp float;
in float wide;
flat in float own;
out vec4 o;
void main() {
  vec2 p = (gl_PointCoord * 2. - 1.) * (wide + 1.) / wide;
  float r = length(p), cover = clamp((1. - r) * wide + .5, 0., 1.);
  if (cover <= 0.) discard;
  float rim = smoothstep(.25, 1., r), glint = smoothstep(.42, .1, distance(p, vec2(-.34, -.38)));
  vec3 film = vec3(.6, .64, .7) + .07 * cos(6.28 * (own + vec3(0., .33, .67))); // a breath of the colours it had
  vec3 c = mix(vec3(.97), film * mix(.62, .9, smoothstep(-.6, .9, p.y)), rim);
  c = mix(c, vec3(1), glint);
  o = vec4(c, 1.) * cover * mix(.5, .92, max(rim, glint));
}`;

type Drop = { x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; own: number; at: number; dries: number; held: number; landed: boolean };

export const createDrops: Make = async (kit, tumble) => {
  const { gl } = kit;
  const { program, at } = await kit.build(FRAGMENT, VERTEX);
  const all = new Float32Array(MOST * EACH);
  const buffer = gl.createBuffer();
  const list = gl.createVertexArray();
  gl.bindVertexArray(list);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, all.byteLength, gl.DYNAMIC_DRAW);
  const drop = gl.getAttribLocation(program, "drop");
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, EACH * 4, 0);
  gl.enableVertexAttribArray(drop);
  gl.vertexAttribPointer(drop, 2, gl.FLOAT, false, EACH * 4, 12);
  gl.useProgram(program);
  gl.drawArrays(gl.POINTS, 0, 1);
  gl.bindVertexArray(null);

  let drops: Drop[] = [];
  let clock = 0;
  const kind: Kind = {
    items: [],
    program,
    at,
    pop(burst) {
      const { random, between } = chance(burst.now);
      const places = PEN.flatMap((line) => Array.from({ length: line.length / 3 }, (_, i) => line.slice(i * 3, i * 3 + 3)));
      const fresh = Array.from({ length: MANY }, (): Drop => {
        const [cx, cy, wide] = places[Math.floor(random() * places.length)];
        const way = between(0, 2 * Math.PI);
        const out = Math.sqrt(random()) * wide;
        const [x, y] = [cx + Math.cos(way) * out, cy + Math.sin(way) * out];
        const [dx, dy] = [x - burst.x, y - burst.y];
        const far = Math.hypot(dx, dy) || 1;
        const [px, py] = placeOf(burst, x, y);
        const r = 1.1 + 4.2 * random() ** 2.4;
        const fast = between(150, 1500) * (0.6 + r * 0.16);
        const off = between(-0.8, 0.8);
        const [ux, uy] = [dx / far, -dy / far];
        return {
          x: px, y: py, z: between(-30, 60),
          vx: (ux * Math.cos(off) - uy * Math.sin(off)) * fast, vy: (uy * Math.cos(off) + ux * Math.sin(off)) * fast + between(0, 260), vz: between(-300, 300),
          r, own: random(), at: burst.now + far / RIP, dries: between(0.45, 1.1) + r * 0.22, held: 17 / (0.4 + r * 0.42), landed: false,
        };
      });
      drops = [...drops, ...fresh].slice(-MOST);
    },
    move(now, dt) {
      clock = now;
      if (!drops.length) return false;
      const floor = tumble.floor;
      for (const d of drops) {
        if (now < d.at) continue;
        if (d.landed) continue;
        const slow = Math.exp(-d.held * dt);
        d.vx *= slow;
        d.vz *= slow;
        d.vy = d.vy * slow - (WEIGHT / d.held) * (1 - slow);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        if (d.y > floor) continue;
        [d.y, d.landed] = [floor, true];
        d.dries = Math.max(d.dries, now - d.at + 0.3 + d.r * 0.25);
      }
      drops = drops.filter((d) => now - d.at < d.dries);
      return true;
    },
    draw({ fine }, soft) {
      if (!soft || !drops.length) return;
      let n = 0;
      for (const d of drops) {
        const age = clock - d.at;
        if (age < 0) continue;
        const left = 1 - (age / d.dries) ** 3; // it dries up slowly, and then all at once
        all.set([d.x, d.y, d.z, d.r * Math.cbrt(left) * Math.min(0.5 + age * 12, 1), d.own], n++ * EACH);
      }
      gl.uniform1f(at("fine"), fine);
      gl.bindVertexArray(list);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, all, 0, n * EACH);
      gl.drawArrays(gl.POINTS, 0, n);
    },
    clear() {
      drops = [];
    },
  };
  return kind;
};
