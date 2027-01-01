// Lights a simulated foil surface: real mirror bounces, fold into fold, in a studio.
const VS=`#version 300 es
in vec2 p; out vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D S; uniform sampler2D prev; uniform float frame; uniform vec2 px; uniform float size; uniform vec3 cube; uniform float look;
uint st; float rnd(){st=st*747796405u+2891336453u;uint w=((st>>((st>>28u)+4u))^st)*277803737u;w=(w>>22u)^w;return float(w)/4294967296.;}
uniform float air; vec4 at(vec2 u){vec4 t=texture(S,u); if(t.x>-5.){float nz=sqrt(max(1.-dot(t.yz,t.yz),.0004)); vec3 n=normalize(vec3(t.yz*air,nz)); t=vec4(t.x*air,n.xy,t.w);} return t;}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)
 return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float box(vec3 d,vec3 c,vec3 r,vec2 half_,float soft){vec3 u=normalize(cross(c,r));vec3 v=cross(u,c);float k=dot(d,c);if(k<=0.)return 0.;vec2 q=vec2(dot(d,normalize(v)),dot(d,u))/k;vec2 e=abs(q)-half_;return (1.-smoothstep(0.,soft,e.x))*(1.-smoothstep(0.,soft,e.y));}
// The studio: dark where the camera is, white walls low down, one big window up on the left (where
// the cube's light comes from), a strip on the right. Dark next to bright is what says "metal".
vec3 env(vec3 d){
 float up=d.z; vec2 f=d.xy/(1.+up); // flat map of the room, the camera in the middle
 vec3 c=mix(vec3(.94,.95,.97),vec3(.30,.31,.335),smoothstep(.10,.55,up)); c=mix(c,vec3(.115,.12,.135),smoothstep(.50,.97,up));
 c*=mix(.46,1.10,smoothstep(-.8,.55,d.y));
 // shapes a room really has: a pale panel each side of the camera and the edge of a table
 c+=.20*smoothstep(.10,.0,abs(f.x+.17)-.035)*smoothstep(.55,.2,abs(f.y)); c+=.13*smoothstep(.08,.0,abs(f.x-.21)-.02)*smoothstep(.5,.2,abs(f.y+.05)); c+=.10*smoothstep(.06,0.,abs(f.y+.23)-.012);
 c+=vec3(1.,.985,.96)*6.*box(d,normalize(vec3(-.55,.60,.58)),vec3(0,0,1),vec2(.36,.19),.10);
 c+=vec3(.96,.98,1.)*2.2*box(d,normalize(vec3(.80,.10,.52)),vec3(0,0,1),vec2(.08,.70),.09);
 c+=vec3(1.,.98,.95)*.8*box(d,normalize(vec3(.1,-.78,.50)),vec3(0,0,1),vec2(.75,.09),.12);
 if(look>.5){c=mix(c,vec3(.80,.81,.83),.62*smoothstep(.35,.9,up));} // under a word: a pale room, so the word stays readable
 return c;}
// The cube, as the foil sees it: where it is, at its own angle, a colour per side.
uniform mat3 turn; uniform float half_;
vec4 cubeSeen(vec3 p,vec3 d){ if(cube.z<=0.)return vec4(0); vec3 o=turn*(p-cube)/half_,r=turn*d/half_; vec3 k=1./r,t=k*o,e=abs(k); vec3 t1=-t-e,t2=-t+e; float n=max(max(t1.x,t1.y),t1.z),f=min(min(t2.x,t2.y),t2.z); if(n>f||f<0.)return vec4(0); vec3 h=o+r*n; vec3 m=abs(h); vec3 c=m.y>max(m.x,m.z)?vec3(1.,.72,.035):(m.x>m.z?vec3(.96,.37,.032):vec3(.89,.085,.024)); float hi=max(m.x,max(m.y,m.z)),lo=min(m.x,min(m.y,m.z)),mid=m.x+m.y+m.z-hi-lo; c=mix(c,vec3(1.,.90,.62),.8*(1.-smoothstep(.05,.09,(hi-mid)*.7071))); return vec4(c*mix(.86,1.18,smoothstep(-1.3,1.,(transpose(turn)*h).y)),1.);}
void main(){
 st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(frame)*26699u+1u; rnd();
 vec2 u=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5+0.)*px; vec4 s=at(u); vec4 old=texelFetch(prev,ivec2(gl_FragCoord.xy),0);
 if(s.x<-4.){o=old;return;} s.x=max(s.x,0.);
 vec3 p=vec3(u*size,s.x); vec3 d=vec3(0,0,-1); vec3 T=vec3(1),L=vec3(0);
 for(int b=0;b<5;b++){
  vec4 k=at(p.xy/size); vec3 n=normalize(k.yzw*vec3(1,1,0)+vec3(0,0,sqrt(max(1.-dot(k.yz,k.yz),.0004))));
  // hair-fine creases and handling marks, too small to simulate
  vec2 q=p.xy; float e=.0012; float s1=n2(q*vec2(150.,420.)+n2(q*9.)*7.),s2=n2(mat2(.6,.8,-.8,.6)*q*vec2(120.,520.)+n2(q*7.+4.)*9.); float rim=smoothstep(0.,.06,k.w);
  n=normalize(n+vec3((s1-.5)*.030+(s2-.5)*.034,(s2-.5)*.030,0.)*(1.+rim*.5)); 
  float rough=.034+.05*rim; vec3 g=vec3(rnd(),rnd(),rnd()); float th=6.28318*g.x,rr=rough*sqrt(-log(max(1.-g.y,1e-5))); vec3 t1=normalize(cross(n,vec3(.13,1.,.07))),t2=cross(n,t1); vec3 m=normalize(n+rr*(cos(th)*t1+sin(th)*t2));
  if(dot(d,m)>=0.)m=n; float ct=clamp(-dot(d,m),0.,1.); T*=mix(vec3(.905,.912,.92),vec3(1.),pow(1.-ct,5.)); d=reflect(d,m); if(dot(d,n)<.0)d=normalize(d-2.*dot(d,n)*n); 
  vec4 cb=cubeSeen(p,d);
  // does it meet another fold on the way out?
  bool hit=false; vec3 r=p+n*.0025+d*.002; float dt=.0032; for(int i=0;i<70;i++){r+=d*dt;dt*=1.035;if(r.z>.13||r.x<0.||r.y<0.||r.x>size||r.y>size)break;vec4 h=at(r.xy/size);float z=h.x<-.5?-.095:h.x;if(r.z<z){if(h.x<-.5||r.z<z-.05||h.w>.02){break;}vec3 a0=r-d*dt/1.035,a1=r;for(int j=0;j<5;j++){vec3 mid=(a0+a1)*.5;if(mid.z<at(mid.xy/size).x)a1=mid;else a0=mid;}r=a0;hit=true;break;}}
  if(!hit){ if(r.z<=-.09&&d.z<0.)L+=T*vec3(.80,.80,.81)*(.55+.45*smoothstep(-.3,.6,d.y)); else L+=T*mix(env(normalize(d)),cb.rgb,cb.a); T=vec3(0); break; }
  p=r;
 }
 o=old+vec4(L,1.);
}`;
const OUT=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D prev; uniform float spp;
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec4 v=texelFetch(prev,ivec2(gl_FragCoord.xy),0);float a=v.a/spp;vec3 c=v.a>0.?v.rgb/v.a:vec3(0);c=c/(1.+max(c-.7,0.)*.55);o=vec4(enc(clamp(c,0.,1.))*a,a);}`;

export const turnFrom=(q)=>{const [x,y,z,w]=q;/* world to cube */return [1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]};
export async function createFoil(c,url){
 const meta=await (await fetch(url+'.json')).json(); const data=new Float32Array(await (await fetch(url+'.bin')).arrayBuffer()); const W=c.width,N=meta.N;
 for(let pass=0;pass<3;pass++){const add=[];for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=(y*N+x)*4;if(data[i]>-5||data[i]===-8)continue;for(const j of [i-4,i+4,i-N*4,i+N*4])if(data[j]>-5||data[j]===-8){add.push(i,j);break}}for(let k=0;k<add.length;k+=2){const i=add[k],j=add[k+1];data[i]=-8;for(const d of [1,2,3])data[i+d]=data[j+d]}}
 const gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true}); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
 const tex=(w,h,d,f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT,d);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
 const surf=tex(N,N,data,gl.LINEAR);
 const prog=(f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);return p};
 const P=prog(FS),O=prog(OUT),vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const rt=[0,1].map(()=>{const t=tex(W,W,null,gl.NEAREST);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f}}); gl.viewport(0,0,W,W); const U=(p,n)=>gl.getUniformLocation(p,n);
 return {meta,draw({air=1,cube=[0,0,0],half=.5,turn=[1,0,0,0,1,0,0,0,1],look=0,spp=24}){for(const r of rt){gl.bindFramebuffer(gl.FRAMEBUFFER,r.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
  gl.useProgram(P);gl.uniform1i(U(P,'S'),0);gl.uniform1i(U(P,'prev'),1);gl.uniform2f(U(P,'px'),1/W,1/W);gl.uniform1f(U(P,'size'),meta.size);gl.uniform1f(U(P,'look'),look);gl.uniform1f(U(P,'air'),air);gl.uniform1f(U(P,'half_'),half);gl.uniform3f(U(P,'cube'),cube[0]-meta.x0,cube[1]-meta.y0,cube[2]);gl.uniformMatrix3fv(U(P,'turn'),true,turn);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,surf);gl.activeTexture(gl.TEXTURE1);
  let i=0;for(;i<spp;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,rt[(i+1)%2].f);gl.bindTexture(gl.TEXTURE_2D,rt[i%2].t);gl.uniform1f(U(P,'frame'),i);gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.useProgram(O);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,rt[i%2].t);gl.uniform1i(U(O,'prev'),1);gl.uniform1f(U(O,'spp'),spp);gl.drawArrays(gl.TRIANGLES,0,3);gl.finish();}};
}
