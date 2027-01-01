/*
 * What everything the name can turn into has in common. Each material is one program that paints the
 * whole name at once; they all know the same things about the name and the cube, and load their
 * pictures the same way. Everything is in the lettering's own units (2000 across, y down).
 */

import type { Falls } from "./debris";
import type { Hit } from "./motion";

export type Material = {
  program: WebGLProgram;
  /** Where the program keeps a value. */
  at: (name: string) => WebGLUniformLocation | null;
  /** How far it stands out past the bare lettering when it is full. */
  swell: number;
  /** Hit again while it is full, it bursts into this, and the next material takes its place. */
  falls?: Falls;
  /** What is left of it then goes from where it was hit, so fast (lettering units a second), so ragged, and less and less full, if it goes slack. */
  goes?: { fast: number; ragged: number; slack?: number };
  /** It holds out for so many seconds first, shaking. */
  holds?: number;
  shake?: (now: number) => void;
  /** It moves by itself, even if nothing hits it. */
  flows?: boolean;
  /** Set if a label on it has to be white: how light it is behind that, 0 to 255. */
  dark?: number;
  /** Its own values. `fine` is how many lettering units go to a screen pixel, `fresh` that it has just begun. */
  set?: (now: number, fine: number, fresh: boolean) => void;
};

/** What the pictures of a material show, the name or the menu's pills: what is added to their names, and where they lie on it. */
export type Shape = { added: string; x: number; y: number; across: number; down: number; width?: number };
export const NAME: Shape = { added: "", x: -20, y: -20, across: 2080, down: 602 };

export type Knock = { x: number; y: number; dx: number; dy: number; at: number };
export const KNOCKS = 4; // hits on a full name that it can still be wobbling from at once

export const HEAD = `#version 300 es
precision highp float;
uniform vec2 origin;      // the canvas's top left corner
uniform vec2 pixel;       // the size of one screen pixel, and the canvas's height in pixels
uniform vec3 wide;        // a pill is not always as wide as in its picture: the middle of its straight part, half of that, and how much of the picture goes to it
uniform float air;        // how full it is: 1 is full, and for a moment a little more
uniform vec4 knocks[${KNOCKS}]; // hits on the full name: where, and how far which way it was pushed
uniform vec4 ages;        // how long ago each of those was
uniform int count;        // how many of them there are
uniform vec3 bare;        // the lettering's own colour
uniform vec4 cube;        // where it is, and half its size
uniform mat3 turn;
uniform vec4 torn;        // while it goes: where it was torn, how far that has got, and how ragged it is
out vec4 o;

// The place this pixel shows.
vec2 here() {
  vec2 at = origin + vec2(gl_FragCoord.x, pixel.y - gl_FragCoord.y) * pixel.x;
  float off = at.x - wide.x, far = abs(off);
  return vec2(wide.x + sign(off) * (min(far, wide.y) * wide.z + max(far - wide.y, 0.)), at.y);
}
// How far a place is behind a pill's label, 0 to 1, for what is too light there for a white one. Nowhere on the name.
float behind(vec2 at) {
  if (wide.x <= 0.) return 0.;
  return 1. - smoothstep(17., 40., length(vec2(max(abs(at.x - wide.x) - wide.y * wide.z, 0.), at.y - 41.)));
}

// How much there still is of a place while the name goes: the tear runs out from where it was hit.
float leftOf(vec2 at) {
  if (torn.z <= 0.) return 1.;
  float ragged = sin(at.x * .19 + at.y * .11) + sin(at.y * .23 - at.x * .13) + .6 * sin(at.x * .61 + at.y * .47);
  return clamp((distance(at, torn.xy) + torn.w * ragged - torn.z) / pixel.x + .5, 0., 1.);
}

// A hit on the full name knocks that part of it back, and it wobbles, less the further away.
vec2 knockedAt(vec2 at) {
  vec2 sum = vec2(0);
  for (int i = 0; i < count; i++) {
    float t = ages[i];
    sum += knocks[i].zw * exp(-t * 12. - distance(at, knocks[i].xy) / 420.) * sin(t * 21.);
  }
  return sum;
}

// The cube as mirrored from a place, looking a way (y up here): smeared by .x, and more by .y the further off it is.
vec4 cubeSeen(vec3 at, vec3 way, vec2 haze) {
  vec3 from = turn * (at - vec3(cube.xy, cube.w * 1.12)) / cube.w, go = turn * way;
  float ahead = max(-dot(from, go), 0.);
  vec3 near = from + go * ahead; // the line of sight at its closest to the middle of the cube
  float miss = length(near), blur = haze.x + haze.y * ahead;
  if (miss > 1.22 + blur || ahead <= 0.) return vec4(0);
  vec3 on = near - go * sqrt(max(1.6 - miss * miss, 0.)); // where it lands, taking the cube for a ball
  vec3 side = on * on;
  side *= side * side; // which side that is on, one melting into the next
  vec3 c = (vec3(.96, .37, .032) * side.x + vec3(1., .72, .035) * side.y + vec3(.89, .085, .024) * side.z) / (side.x + side.y + side.z);
  return vec4(c * mix(.72, 1.25, smoothstep(-1.2, 1.1, (on * turn).y)), 1. - smoothstep(1.22 - blur, 1.22 + blur, miss));
}

vec3 shownAs(vec3 light) { return mix(light * 12.92, 1.055 * pow(max(light, 0.), vec3(1. / 2.4)) - .055, step(.0031308, light)); }
`;

/** Tells the program in use where the cube is, in the units it draws in, y up, and how it is turned. */
export function showCube(gl: WebGL2RenderingContext, at: Material["at"], cube: { x: number; y: number; half: number; turn: readonly [number, number, number, number] } | null) {
  const [x, y, z, w] = cube?.turn ?? [0, 0, 0, 1];
  gl.uniform4f(at("cube"), cube?.x ?? 1e5, cube?.y ?? 1e5, 0, cube?.half ?? 1);
  // prettier-ignore
  gl.uniformMatrix3fv(at("turn"), true, [
    1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w),
    2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w),
    2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y),
  ]);
}

/**
 * Paints something with its material, wherever the canvas may be painted on. `origin` is where the canvas's top left corner
 * is on the material's pictures and `fine` how much of those goes to a screen pixel, both at the size it is right now.
 */
export function paint(
  gl: WebGL2RenderingContext,
  { program, at, set }: Material,
  { now, origin, fine, air, bare, knocks, cube, wide = [0, 0, 1], torn = [0, 0, 0, 0], fresh = false }: {
    now: number; origin: [number, number]; fine: number; air: number; bare: number[]; knocks: Knock[]; cube: Parameters<typeof showCube>[2]; wide?: number[]; torn?: number[]; fresh?: boolean;
  },
) {
  gl.useProgram(program);
  gl.uniform2f(at("origin"), ...origin);
  gl.uniform2f(at("pixel"), fine, gl.drawingBufferHeight);
  gl.uniform3fv(at("wide"), wide);
  gl.uniform1f(at("air"), air);
  gl.uniform3fv(at("bare"), bare);
  gl.uniform4fv(at("torn"), torn);
  gl.uniform1i(at("count"), knocks.length);
  if (knocks.length) {
    gl.uniform4fv(at("knocks"), knocks.flatMap((k) => [k.x, k.y, k.dx, k.dy]));
    gl.uniform4fv(at("ages"), Array.from({ length: KNOCKS }, (_, i) => (knocks[i] ? now - knocks[i].at : 0)));
  }
  showCube(gl, at, cube && { ...cube, y: -cube.y });
  set?.(now, fine, fresh);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** A hit on something that is full, at a place on it: never so hard that the edge of what is underneath shows. */
export const knockFrom = ({ force, nx, ny }: Hit, x: number, y: number, now: number): Knock => {
  const far = Math.min(7 + force * 10, 17);
  return { x, y, dx: -nx * far, dy: -ny * far, at: now };
};
/** How far a place is out of its own then: the same as in the programs, for what isn't painted but has to go along. */
export const knockedAt = (knocks: Knock[], x: number, y: number, now: number) => {
  const out = [0, 0];
  for (const k of knocks) {
    const t = now - k.at;
    const share = Math.exp(-t * 12 - Math.hypot(k.x - x, k.y - y) / 420) * Math.sin(t * 21);
    out[0] += k.dx * share;
    out[1] += k.dy * share;
  }
  return out;
};

/** A colour like #efece6 as the programs take it. */
export const parts = (colour: string) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16) / 255);

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0, 1); }`;

// The stored pictures are flat grey ones, side by side. This puts four of them together as one in colour.
const JOIN = `#version 300 es
precision highp float;
uniform sampler2D grey[4];
uniform ivec2 from[4], size;
uniform bool calm; // blend every speck with the ones around it, which evens out the roughness that storing them leaves
out vec4 o;
vec4 speck(ivec2 at) { return vec4(texelFetch(grey[0], at + from[0], 0).r, texelFetch(grey[1], at + from[1], 0).r, texelFetch(grey[2], at + from[2], 0).r, texelFetch(grey[3], at + from[3], 0).r); }
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  o = speck(at);
  if (!calm) return;
  o = vec4(0);
  const float share[5] = float[5](.0625, .25, .375, .25, .0625);
  for (int j = 0; j < 5; j++) for (int i = 0; i < 5; i++) o += share[i] * share[j] * speck(clamp(at + ivec2(i, j) - 2, ivec2(0), size - 1));
}`;

const fetched = new Map<string, Promise<Blob>>(); // more than one canvas can need the same picture

/** Builds programs for one canvas. */
export function builder(gl: WebGL2RenderingContext) {
  // Building a program takes a while the first time, so the browser does it on the side where it can.
  const aside = gl.getExtension("KHR_parallel_shader_compile");
  return async (fragment: string, vertex = VERTEX) => {
    const program = gl.createProgram();
    const parts: WebGLShader[] = [];
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      parts.push(shader);
    }
    gl.bindAttribLocation(program, 0, "corner");
    gl.linkProgram(program);
    gl.flush(); // or the browser may wait for seconds before it even begins
    while (aside && !gl.getProgramParameter(program, aside.COMPLETION_STATUS_KHR)) await new Promise((next) => setTimeout(next, 30));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error([gl.getProgramInfoLog(program), ...parts.map((part) => gl.getShaderInfoLog(part))].join(" ") || "a material's program didn't build");
    const places = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name)!;
    };
    return { program, at };
  };
}

export type Kit = ReturnType<typeof createKit>;
export type Rows = ReturnType<Kit["rows"]>;

/** The tools a material is made with, for one canvas. */
export function createKit(gl: WebGL2RenderingContext) {
  const build = builder(gl);

  // One triangle that covers everything is all that is ever drawn.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

  const texture = (unit: number, small: number, large: number) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, large);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const drawInto = (t: WebGLTexture, width: number, height: number) => {
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, width, height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(target);
  };
  const fine = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"); // can draw into finer shades than a picture has
  const LOOSE = 8; // from this unit on they are only used for a moment
  const joining = build(JOIN);
  joining.catch(() => {}); // whoever waits for it hears about it

  return {
    gl,
    build,
    async picture(url: string) {
      const get = async () => {
        const got = await fetch(url);
        if (!got.ok) throw new Error(`${url}: ${got.status}`);
        return got.blob();
      };
      if (!fetched.has(url)) fetched.set(url, get());
      const image = await createImageBitmap(await fetched.get(url)!, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      const t = texture(LOOSE, gl.NEAREST, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
      image.close();
      return t;
    },
    /** Four parts of stored pictures, each given by its top left corner, as one. It stays on `unit`. */
    async join(unit: number, width: number, height: number, parts: [WebGLTexture, number, number][], { levels = 1, calm = false } = {}) {
      const { program, at } = await joining;
      const t = texture(unit, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR);
      gl.texStorage2D(gl.TEXTURE_2D, levels, calm && fine ? gl.RGBA16F : gl.RGBA8, width, height);
      gl.useProgram(program);
      gl.uniform2i(at("size"), width, height);
      gl.uniform1i(at("calm"), +calm);
      parts.forEach(([picture, x, y], i) => {
        gl.activeTexture(gl.TEXTURE0 + LOOSE + i);
        gl.bindTexture(gl.TEXTURE_2D, picture);
        gl.uniform1i(at(`grey[${i}]`), LOOSE + i);
        gl.uniform2i(at(`from[${i}]`), x, y);
      });
      drawInto(t, width, height);
      if (levels > 1) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      return t;
    },
    /** A picture that the program in use paints, smooth between its specks. It stays on `unit`. */
    paint(unit: number, width: number, height: number) {
      const t = texture(unit, gl.LINEAR, gl.LINEAR);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
      drawInto(t, width, height);
    },
    /** Draws one speck of it out of sight: whatever the graphics chip puts off until a first use happens now. */
    warm({ program }: Pick<Material, "program">) {
      const t = texture(LOOSE, gl.NEAREST, gl.NEAREST);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1);
      gl.useProgram(program);
      drawInto(t, 1, 1);
      gl.deleteTexture(t);
    },
    /**
     * Things that are drawn one by one keep what there is to know about each in a stretch of one long buffer,
     * `size` numbers a thing. In the program that is the block "Piece".
     */
    rows(program: WebGLProgram, size: number, most: number) {
      const step = gl.getParameter(gl.UNIFORM_BUFFER_OFFSET_ALIGNMENT);
      const stretch = Math.ceil((size * 4) / step) * step;
      const all = new Float32Array((stretch / 4) * most);
      const buffer = gl.createBuffer();
      gl.uniformBlockBinding(program, gl.getUniformBlockIndex(program, "Piece"), 0);
      gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
      gl.bufferData(gl.UNIFORM_BUFFER, all.byteLength, gl.DYNAMIC_DRAW);
      return {
        set: (i: number, from: number, values: ArrayLike<number>) => all.set(values, (i * stretch) / 4 + from),
        send(many: number) {
          gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
          gl.bufferSubData(gl.UNIFORM_BUFFER, 0, all, 0, (many * stretch) / 4);
        },
        use: (i: number) => gl.bindBufferRange(gl.UNIFORM_BUFFER, 0, buffer, i * stretch, stretch),
      };
    },
    /** Corners with a few numbers each, in parts of as many as `shape` says, and which three make a triangle. */
    mesh(corners: Float32Array, shape: number[], triangles: Uint16Array) {
      const sheet = gl.createVertexArray();
      gl.bindVertexArray(sheet);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
      const across = shape.reduce((a, b) => a + b);
      shape.forEach((many, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, many, gl.FLOAT, false, across * 4, shape.slice(0, i).reduce((a, b) => a + b, 0) * 4);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return sheet;
    },
    /** The same as warm(), for a program that draws a mesh. */
    warmMesh(program: WebGLProgram, sheet: WebGLVertexArrayObject, rows?: { use: (i: number) => void }) {
      gl.useProgram(program);
      gl.bindVertexArray(sheet);
      rows?.use(0);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    },
  };
}
