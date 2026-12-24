// The studio, unchanged from the approved sample.
export const STUDIO = `
float box(vec3 d,vec3 c,vec3 r,vec2 half_,float soft){vec3 u=normalize(cross(c,r));vec3 v=cross(u,c);float k=dot(d,c);if(k<=0.)return 0.;vec2 q=vec2(dot(d,normalize(v)),dot(d,u))/k;vec2 e=abs(q)-half_;return (1.-smoothstep(0.,soft,e.x))*(1.-smoothstep(0.,soft,e.y));}
vec3 env(vec3 d){
 float up=d.z; vec2 f=d.xy/(1.+up);
 vec3 c=mix(vec3(.94,.95,.97),vec3(.30,.31,.335),smoothstep(.10,.55,up)); c=mix(c,vec3(.115,.12,.135),smoothstep(.50,.97,up));
 c*=mix(.46,1.10,smoothstep(-.8,.55,d.y));
 c+=.20*smoothstep(.10,.0,abs(f.x+.17)-.035)*smoothstep(.55,.2,abs(f.y)); c+=.13*smoothstep(.08,.0,abs(f.x-.21)-.02)*smoothstep(.5,.2,abs(f.y+.05)); c+=.10*smoothstep(.06,0.,abs(f.y+.23)-.012);
 c+=vec3(1.,.985,.96)*6.*box(d,normalize(vec3(-.55,.60,.58)),vec3(0,0,1),vec2(.36,.19),.10);
 c+=vec3(.96,.98,1.)*2.2*box(d,normalize(vec3(.80,.10,.52)),vec3(0,0,1),vec2(.08,.70),.09);
 c+=vec3(1.,.98,.95)*.8*box(d,normalize(vec3(.1,-.78,.50)),vec3(0,0,1),vec2(.75,.09),.12);
 return c;}
vec3 page(vec3 d){return vec3(.80,.80,.81)*(.55+.45*smoothstep(-.3,.6,d.y));}`;
export const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
