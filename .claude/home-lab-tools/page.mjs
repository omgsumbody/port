// The real test page, frozen, stepped by hand. import { open } ...
import { chrome, sleep } from "./chrome.mjs";
export async function open({ width = 1440, height = 810, scale = 1, gpu = "fast", still = true } = {}) {
  const c = await chrome({ gpu, still }); await c.size(width, height, scale); await c.go("http://localhost:3000/home-lab", "!!(window.__cube && window.__cube.skin)", 400);
  await c.run("Promise.all([document.fonts.ready,__cube.skin.all]).then(()=>{__cube.hold();const s=document.createElement('style');s.textContent='nextjs-portal{display:none!important}[class*=z-\\\\[9999]{display:none!important}';document.head.append(s);return 1})");
  // step until the name is hit; returns the clock at that moment
  c.untilHit = (most = 60) => c.run(`(()=>{while(__cube.size>1)__cube.step(1/60);for(let t=0;t<${most};t+=1/60){__cube.step(1/60);if(__cube.size>1)return +(__cube.clock-1/60).toFixed(3)}return 'none'})()`); // a frame after it
  c.step = (seconds) => c.run(`(()=>{let n=Math.round(${seconds}*60);while(n-->0)__cube.step(1/60);return __cube.clock})()`);
  return c;
}
