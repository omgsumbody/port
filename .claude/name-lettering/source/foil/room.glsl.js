import { STUDIO } from "./studio.glsl.js";
// The room as one small round picture: for every way a speck of foil can face, the light it sends to the eye.
export const ROOM = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform float soft;
${STUDIO}
void main(){
  vec2 at=uv*2.-1.; at/=max(1.,length(at)+1e-4); vec3 n=vec3(at,sqrt(max(1.-dot(at,at),0.))); vec3 t=normalize(cross(n,vec3(.13,1.,.07))),b=cross(n,t),sum=vec3(0);
  for(int i=0;i<96;i++){ float r=soft*sqrt(-log(1.-(float(i)+.5)/97.)),a=float(i)*2.39996; vec3 m=normalize(n+r*(cos(a)*t+sin(a)*b)); if(m.z<0.)m=n; vec3 d=reflect(vec3(0,0,-1),m); sum+=mix(page(d),env(d),smoothstep(-.06,.06,d.z)); }
  o=vec4(sum/96.,1);
}`;
