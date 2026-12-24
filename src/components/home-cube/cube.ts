import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  NoToneMapping,
  OrthographicCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { sides, surface } from "./cube-shape";

/*
 * The logo as a real object: one smooth piece of glossy vinyl with the three colours and the pale
 * lines between them printed on it, lit by a studio that stays put while the cube turns, so the
 * highlights travel across it. Opposite sides share a colour, so any corner shows all three.
 *
 * It is drawn on a canvas only just bigger than itself, which the page moves around. The canvas
 * always lands on whole screen pixels and the cube makes up the difference inside it, so it
 * glides without shimmering.
 */

// The logo's own gradients (public/logo.svg): each colour's light, middle and deep shade.
const YELLOW = ["#fff1a0", "#ffde34", "#fbcf26"];
const RED = ["#f87a50", "#f2542d", "#d8421e"];
const AMBER = ["#fdc06a", "#fba531", "#ec8c22"];
const LINE = "#fff6cc";
const LINE_WIDTH = 0.05; // half of it, in half-cubes
const ROLL = 0.3; // how much rounder the light sees it than the eye does
const GRID = 64; // squares across a side

function geometry() {
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const e = 1e-3;
  // Even steps of angle, not of length, so the squares stay the same size toward the corners.
  const along = Array.from({ length: GRID + 1 }, (_, i) => Math.tan((i / GRID - 0.5) * (Math.PI / 2)));
  for (const rows of sides(along)) {
    const base = position.length / 3;
    for (const row of rows) {
      for (const [x, y, z] of row) {
        position.push(...surface(x, y, z));
        // The slope right here, from four neighbours on the surface itself. Sides that meet get
        // the same answer along their shared edge, so the shading runs straight through it.
        const l2 = Math.hypot(x, y, z);
        const tilted = Math.abs(x) < 0.5 * l2;
        const l1 = tilted ? Math.hypot(y, z) : Math.hypot(x, z);
        const [ux, uy, uz] = tilted ? [0, z / l1, -y / l1] : [z / l1, 0, -x / l1];
        const [vx, vy, vz] = [(y * uz - z * uy) / l2, (z * ux - x * uz) / l2, (x * uy - y * ux) / l2];
        const u0 = surface(x - ux * e, y - uy * e, z - uz * e);
        const u1 = surface(x + ux * e, y + uy * e, z + uz * e);
        const v0 = surface(x - vx * e, y - vy * e, z - vz * e);
        const v1 = surface(x + vx * e, y + vy * e, z + vz * e);
        const [ax, ay, az] = [u1[0] - u0[0], u1[1] - u0[1], u1[2] - u0[2]];
        const [bx, by, bz] = [v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]];
        const n = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
        const len = Math.hypot(n[0], n[1], n[2]) * Math.sign(n[0] * x + n[1] * y + n[2] * z);
        // Shaded a little rounder than it is, so light rolls over a face instead of filling it.
        const r = [0, 1, 2].map((i) => n[i] / len + (ROLL * [x, y, z][i]) / l2);
        const lr = Math.hypot(r[0], r[1], r[2]);
        normal.push(r[0] / lr, r[1] / lr, r[2] / lr);
      }
    }
    for (let j = 0; j < GRID; j++) {
      for (let i = 0; i < GRID; i++) {
        const k = base + j * (GRID + 1) + i;
        index.push(k, k + 1, k + GRID + 2, k, k + GRID + 2, k + GRID + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  g.setIndex(index);
  return g;
}

function material() {
  const m = new MeshPhysicalMaterial({ roughness: 0.5, specularIntensity: 0.3, clearcoat: 0.75, clearcoatRoughness: 0.21 });
  m.onBeforeCompile = (shader) => {
    const shades = (hex: string[]) => ({ value: hex.map((h) => new Color(h)) });
    Object.assign(shader.uniforms, { uYellow: shades(YELLOW), uRed: shades(RED), uAmber: shades(AMBER), uLine: { value: new Color(LINE) } });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vAt;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", /* glsl */ `#include <common>
uniform vec3 uYellow[3];
uniform vec3 uRed[3];
uniform vec3 uAmber[3];
uniform vec3 uLine;
varying vec3 vAt;
vec3 shade(vec3 tones[3], float light, float deep) { return mix(mix(tones[1], tones[0], light), tones[2], deep); }`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `
        // The print: colour by the side it is on, and a pale line where two sides meet. Each colour
        // runs from its light shade to its deep one by height on screen, not on the cube, so the
        // gradient stays put as the colours roll through it.
        float height = -vViewPosition.y;
        float glow = 0.9 * pow(smoothstep(0.15, 1.5, height), 1.9); // the yellow only pales near its tip
        float light = 0.9 * pow(smoothstep(-0.2, 1.2, height), 1.4);
        float deep = smoothstep(-0.1, -1.4, height);
        vec3 m = abs(vAt);
        float topmost = m.y - max(m.x, m.z);
        float sideways = m.x - m.z;
        float near1 = fwidth(topmost) * 0.75;
        float near2 = fwidth(sideways) * 0.75;
        diffuseColor.rgb = mix(
          mix(shade(uRed, light, deep), shade(uAmber, light, deep), smoothstep(-near2, near2, sideways)),
          shade(uYellow, glow, deep),
          smoothstep(-near1, near1, topmost));
        float most = max(m.x, max(m.y, m.z));
        float second = m.x + m.y + m.z - most - min(m.x, min(m.y, m.z));
        float fromEdge = (most - second) * 0.7071;
        float soft = max(fwidth(fromEdge), 0.012);
        // The line is light caught on an edge that faces us. Toward the rim it goes, as in the
        // logo, so the cube's outline is always in full colour.
        float facing = smoothstep(0.12, 0.62, dot(normalize(vNormal), normalize(vViewPosition)));
        diffuseColor.rgb = mix(diffuseColor.rgb, uLine, 0.82 * facing * (1.0 - smoothstep(${LINE_WIDTH.toFixed(3)} - soft, ${LINE_WIDTH.toFixed(3)} + soft, fromEdge)));`,
      )
      .replace(
        "#include <lights_physical_fragment>",
        /* glsl */ `#include <lights_physical_fragment>
        // Gloss turns into a mirror at the rim. Hold that back, or the outline goes grey.
        material.clearcoat *= mix(0.2, 1.0, smoothstep(0.1, 0.65, dot(normal, normalize(vViewPosition))));`,
      )
      .replace(
        "#include <lights_fragment_end>",
        /* glsl */ `#include <lights_fragment_end>
        // The lights only light. Every highlight comes from the studio, so there is just the one.
        reflectedLight.directSpecular = vec3(0.0);
        clearcoatSpecularDirect = vec3(0.0);`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        // Where the light is too bright for the screen, keep the hue and roll off toward white.
        // Plain clipping would turn the yellow to lemon and the red to pink.
        float bright = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
        if (bright > 0.86) {
          float held = 0.86 + 0.14 * (1.0 - exp((0.86 - bright) / 0.14));
          outgoingLight *= held / bright;
          outgoingLight = mix(outgoingLight, vec3(held), 1.0 - exp(-max(bright - 1.4, 0.0) * 1.1));
        }
        #include <opaque_fragment>`,
      );
  };
  return m;
}

/**
 * What the gloss mirrors: a dim, warm room with one soft lamp up on the left and a faint glow on
 * the right. Everything in it fades out gradually, so no highlight ever has an edge. The plain
 * lights in createCube do the actual lighting.
 */
function studio(renderer: WebGLRenderer) {
  const room = new Scene();
  const walls = new Mesh(
    new SphereGeometry(10, 48, 24),
    new ShaderMaterial({
      side: BackSide,
      vertexShader: "varying vec3 vAt; void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `
        varying vec3 vAt;
        void main() {
          vec3 at = normalize(vAt);
          vec3 c = mix(vec3(0.34, 0.24, 0.16), vec3(0.36, 0.33, 0.31), smoothstep(-0.7, 0.2, at.y));
          c = mix(c, vec3(0.58), smoothstep(0.1, 0.95, at.y));
          float lamp = 1.0 - dot(at, normalize(vec3(-0.46, 0.70, 0.55)));
          c += vec3(1.0, 0.985, 0.95) * (24.0 * exp(-lamp / 0.008) + 1.1 * exp(-lamp / 0.04));
          float glow = 1.0 - dot(at, normalize(vec3(0.86, 0.12, 0.50)));
          c += vec3(1.0, 0.95, 0.88) * 0.6 * exp(-glow / 0.06);
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  room.add(walls);
  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.01);
  pmrem.dispose();
  walls.geometry.dispose();
  walls.material.dispose();
  return target;
}

export type Cube = ReturnType<typeof createCube>;

/** Throws where WebGL isn't available. */
export function createCube(canvas: HTMLCanvasElement) {
  // Asked for here and not by three.js, which reports an error of its own where there is none.
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
  if (!context) throw new Error("no WebGL 2");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.setClearColor(0xffffff, 0);

  const scene = new Scene();
  const light = studio(renderer);
  scene.environment = light.texture;
  scene.environmentIntensity = 0.55;
  // Even enough that each side keeps its logo colour whichever way it faces. The lamp above is
  // close, so its light falls off down the cube, as the logo's gradients do.
  // Light from below is warm, so shade turns golden instead of grey.
  const fill = new DirectionalLight(0xffffff, 1.15);
  fill.position.set(0.12, 0.05, 1);
  const lamp = new PointLight(0xfff6ea, 1.9, 0, 1.6);
  lamp.position.set(-0.9, 2.5, 1.5);
  scene.add(new HemisphereLight(0xffffff, 0xffcf9c, 1.85), fill, lamp);

  const cube = new Mesh(geometry(), material());
  scene.add(cube);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 5;

  let box = 0; // canvas size, CSS px
  let half = 0;
  let pixels = 1; // screen pixels per CSS pixel

  return {
    resize(nextHalf: number) {
      half = nextHalf;
      pixels = window.devicePixelRatio || 1;
      // Room for the cube at any angle, in whole screen pixels.
      box = (Math.ceil((half * 1.62 + 3) * pixels) * 2) / pixels;
      // Drawn at twice the screen's pixels and averaged down, for clean edges at any angle.
      renderer.setPixelRatio(Math.min(pixels * 2, 5));
      renderer.setSize(box, box, false);
      canvas.style.width = canvas.style.height = `${box}px`;
      const r = box / 2 / half;
      camera.left = camera.bottom = -r;
      camera.right = camera.top = r;
      camera.updateProjectionMatrix();
    },
    draw(x: number, y: number, turn: readonly [number, number, number, number]) {
      const left = Math.round((x - box / 2) * pixels) / pixels;
      const top = Math.round((y - box / 2) * pixels) / pixels;
      canvas.style.transform = `translate(${left}px, ${top}px)`;
      cube.position.set((x - box / 2 - left) / half, -(y - box / 2 - top) / half, 0);
      cube.quaternion.set(turn[0], turn[1], turn[2], turn[3]);
      renderer.render(scene, camera);
    },
    dispose() {
      cube.geometry.dispose();
      cube.material.dispose();
      light.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // browsers cap how many contexts a page may hold
    },
  };
}
