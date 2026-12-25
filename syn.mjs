import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const $=id=>document.getElementById(id), V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c);
const {sin,cos,abs,min,max,PI,floor,hypot,exp,atan}=Math, clamp=(x,a,b)=>min(b,max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7; const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}, rr=(a,b)=>a+rnd()*(b-a), pick=a=>a[floor(rnd()*a.length)];
const ITEMS=[];
const h2=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const vn=(x,y)=>{const i=floor(x),j=floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),f),lerp(h2(i,j+1),h2(i+1,j+1),f),g)};
const AUTO=location.hash==='#selftest';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- track: d = metres along the course (world -z), u = metres right of centre ---------- */
const L=1100, HALF=13, WALL=14.2;
// the five villages of a season: road shape, climb, item layout, light and weather
const DAY={sun:0xffe0b0,si:3.6,dir:[-.62,.62,.55],haze:0xe3cda8,zen:0x123d9e,near:90,far:950,exp:1.12,env:.6,cloud:0};
const VIL=[
 {mr:'आंबेवाडी',en:'Ambewadi',about:'Sugarcane, sunshine and a fair crowd',seed:7,a:38,b:170,c:14,e:71,ph:1,hill:1,up:0,o:0,m:1,mud:1,...DAY},
 {mr:'नदीकाठ',en:'Nadikath',about:'Riverbank bends in the morning mist',seed:21,a:30,b:104,c:20,e:47,ph:2.4,hill:.6,up:0,o:14,m:-1,mud:1.15,river:1,...DAY,sun:0xffd2a0,si:2.5,dir:[.7,.3,-.5],haze:0xd9d3c4,zen:0x5f86b8,near:22,far:430,exp:1.1,env:.75,cloud:.1},
 {mr:'घाटमाथा',en:'Ghatmatha',about:'A long ghat climb at sunset. Bulls tire on the slope',seed:33,a:52,b:210,c:9,e:60,ph:.3,hill:1.5,up:40,o:-12,m:1,mud:.8,...DAY,sun:0xffb067,si:4,dir:[.62,.27,-.7],haze:0xeab07a,zen:0x2f5590,near:80,far:900,exp:1.2,env:.95,cloud:-.04},
 {mr:'ढगेवाडी',en:'Dhagewadi',about:'Monsoon rain. Slippery ground and deep mud',seed:58,a:34,b:130,c:18,e:83,ph:4,hill:1.2,up:0,o:20,m:-1,mud:1.45,rain:1,...DAY,sun:0xc4d2dc,si:1.5,dir:[-.3,.8,.4],haze:0x87949a,zen:0x53626c,near:25,far:480,exp:1.08,env:.95,cloud:.5},
 {mr:'महायात्रा',en:'Mahayatra',about:'The night final under floodlights',seed:91,a:44,b:140,c:16,e:58,ph:5.2,hill:1,up:9,o:-18,m:1,mud:1,night:1,...DAY,sun:0xffe9c8,si:1.25,dir:[-.35,.85,.3],haze:0x0b1230,zen:0x02040f,near:18,far:300,exp:1.12,env:.34,cloud:.02}];
let TR=VIL[0];
const cx=d=>ss(60,260,d)*(1-ss(L-260,L-90,d))*(TR.a*sin(d/TR.b)+TR.c*sin(d/TR.e+TR.ph));
const yawAt=d=>atan((cx(d+1)-cx(d-1))/2);
const trackH=d=>TR.hill*(1.6*sin(d/95)+.9*sin(d/41+2))+5*ss(L-230,L-30,d)+TR.up*ss(80,L-60,d);
// earthen jumps: [d of the lip, centre u, half width]
const RAMPS=[],MUD=[],PLOTS=[];
const base=(u,d)=>{let h=trackH(d);for(const[D,U,W]of RAMPS){const x=d-D;if(x>-4.6&&x<2.8)h+=.72*(x<0?Math.pow((x+4.6)/4.6,1.35):1-ss(0,2.8,x))*(1-ss(W-1.3,W,abs(u-U)))}return h};
const ground=(u,d)=>{const a=abs(u);const rv=TR.river&&u<0?1:0;return base(u,d)+ss(15.5,32,a)*(1.5+1.1*vn(d/30,u/30))*(rv?.25:1)-rv*ss(25,36,a)*(1-ss(82,96,a))*4+ss(60,400,a)*(vn(u/120+9,d/120)-.35)*22+(a<15?(vn(u/1.7,d/1.7)-.5)*.1:0)};
const at=(u,d)=>V(cx(d)+u,ground(u,d),-d);
function setTrack(i){TR=VIL[i];seed=TR.seed;const o=TR.o,m=TR.m,put=(t,u,d,r,x={})=>ITEMS.push({t,u:u*m,u0:u*m,d:d+o,r,...x});for(const a of[RAMPS,MUD,PLOTS,ITEMS])a.length=0;
 for(const[d,u]of[[255,-4],[455,5],[640,-5],[800,4]])RAMPS.push([d+o,u*m,4.5]);
 for(let i=0;i<14;i++)MUD.push(V(rr(-10,10),130+i*66+rr(-15,15),rr(1.8,3)*TR.mud));for(let i=0;i<64;i++)PLOTS.push(i%2<1&&TR.river?2:pick([0,1,1,2,3]));
 for(const d of[165,310,400,545,700,770,890,960]){const u=rr(-9,9);put('gul',u,d,1);put('gul',u+rr(-.8,.8),d+7,1)}
 for(const[d,u]of[[215,6],[500,-6],[735,6],[925,-5]])put('arch',u,d,2.3);
 for(const[d,u]of[[345,-3],[348,4.5],[590,3],[593,-8],[840,-6],[843,-3.8],[985,5]])put('hay',u,d,.75);
 for(const[d,u]of[[280,7.5],[430,-7],[430.8,-5.8],[675,6.5],[676,7.6],[870,8]])put('pot',u,d,.6);
 for(const[d,s]of[[372,-1],[610,1],[905,-1]])for(let i=0;i<4;i++)put('goat',-s*(13.5+i*.12),d+i*1.5-2+(i%2),.45,{s:s*m,lag:i*.45,col:i})}
const plotAt=(u,d)=>PLOTS[clamp(floor((d+500)/70),0,31)*2+(u>0?1:0)];

/* ---------- renderer, sky, light ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
document.body.prepend(R.domElement);
let dpr=min(devicePixelRatio,1.75);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const S=new THREE.Scene(), cam=new THREE.PerspectiveCamera(60,1,.1,3200), uT={value:0};
const HAZE=C(0xe3cda8);S.fog=new THREE.Fog(HAZE,90,950);
const sunDir=V(-.62,.62,.55).normalize();
const sun=new THREE.DirectionalLight(0xffe0b0,3.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:160});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;S.add(sun,sun.target);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{s:{value:sunDir},h:{value:HAZE},t:uT,z:{value:C(0)},k:{value:V()}},
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 s,h,z,k;uniform float t;
 float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(h,z,pow(smoothstep(0.,.6,y),.55));
 vec2 p=d.xz/(y+.12)*1.3+t*.004;float f=N(p)*.5+N(p*2.1)*.27+N(p*4.3)*.14+N(p*9.)*.09;
 c=mix(c,mix(vec3(1.,.95,.87),h*1.15,k.y),smoothstep(.55-k.x*.6,.82-k.x*.4,f)*smoothstep(.03,.22,y)*.85*(1.-k.z*.8));
 c+=k.z*smoothstep(.9965,1.,H(floor(d.xz/(y+.35)*190.)))*smoothstep(.05,.3,y);
 float g=max(dot(d,s),0.);c+=vec3(1.,.75,.4)*(pow(g,8.)*.18+pow(g,900.)*6.)*(1.-k.y);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(2600,32,20),skyM);sky.frustumCulled=false;S.add(sky);
let envRT;function setSky(){const T=TR;HAZE.set(T.haze);S.fog.color.set(T.haze);S.fog.near=T.near;S.fog.far=T.far;sunDir.set(...T.dir).normalize();sun.color.set(T.sun);sun.intensity=T.si;R.toneMappingExposure=T.exp;skyM.uniforms.z.value.set(T.zen);skyM.uniforms.k.value.set(T.cloud,T.rain||T.night?1:0,T.night||0);
 const e=new THREE.Scene(),k=new THREE.Mesh(new THREE.SphereGeometry(50,32,20),skyM),g=new THREE.Mesh(new THREE.CircleGeometry(60,24).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x5d432c}));g.position.y=-3;e.add(k,g);
 if(T.night)e.add(new THREE.Mesh(new THREE.SphereGeometry(9,12,8).translate(0,30,0),new THREE.MeshBasicMaterial({color:C(0xffe2b0).multiplyScalar(14)}))); // floodlights reflected in hides and eyes
 const G=new THREE.PMREMGenerator(R);envRT?.dispose();envRT=G.fromScene(e,.02);G.dispose();S.environment=envRT.texture;S.environmentIntensity=T.env}

/* ---------- small geometry kit ---------- */
const UP=V(0,1,0);
class Kit{ // merges coloured primitives into one mesh = one draw call
 g=[];constructor(uv){this.uv=uv}
 add(g,c,m){if(g.index)g=g.toNonIndexed();if(m)g.applyMatrix4(m);if(!this.uv)g.deleteAttribute('uv');
  const n=g.attributes.position.count,a=new Float32Array(n*3);c=C(c);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);
  g.setAttribute('color',new THREE.BufferAttribute(a,3));this.g.push(g);return this}
 box(w,h,d,x,y,z,c,ry=0){return this.add(new THREE.BoxGeometry(w,h,d),c,new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z))}
 rod(a,b,r1,r2,c,n=8){const d=b.clone().sub(a),l=d.length();return this.add(new THREE.CylinderGeometry(r2,r1,l,n),c,new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1)))}
 ball(x,y,z,r,c,sy=1,n=10){return this.add(new THREE.SphereGeometry(r,n,n*.7|0),c,new THREE.Matrix4().makeScale(1,sy,1).setPosition(x,y,z))}
 tube(ps,r1,r2,c,n=12,cf){const k=new THREE.CatmullRomCurve3(ps);const N=cf?n*3:n,R=cf?12:7,g=new THREE.TubeGeometry(k,N,1,R),p=g.attributes.position,q=V(),t=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){const j=floor(i/(R+1))/N,o=k.getPointAt(j);q.fromBufferAttribute(p,i).sub(o).multiplyScalar(lerp(r1,r2,j)*(cf?1+.035*sin(j*95)*(1-j):1)).add(o);p.setXYZ(i,q.x,q.y,q.z);t[i]=j}
  const ix=g.index.array;this.add(g,c);if(cf){const a=this.g.at(-1).attributes.color;for(let i=0;i<a.count;i++){const z=C(cf(t[ix[i]]));a.setXYZ(i,z.r,z.g,z.b)}}return this}
 geo(){return mergeGeometries(this.g)}
 mesh(m){const o=new THREE.Mesh(this.geo(),m||MAT);o.castShadow=o.receiveShadow=true;return o}
}
const MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});
const canvasTex=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};

/* ---------- sculpting: blend tapered capsules into one skin, mesh it, bind it to bones ---------- */
// prim: {a,b,r,s(end radius),k(blend),bone,c(colour key),fx/fz(squash),neg(carve instead of add)}
const P=(a,b,r,s,bone,c,k=.05,fx=1,fz=1)=>({a,b,r,s,bone,c,k,fx,fz}), carve=(...a)=>({...P(...a),neg:1});
const KIND={sleeve:1,vest:1,sash:3,bead:5,shirt:1,pant:1,T:1,skin:2,lip:2,cloth:3,cap:1,hair:4,muz:5,hoof:5,horn:5}; // which surface detail the shader draws
const mir=p=>[p,{...p,a:[-p.a[0],p.a[1],p.a[2]],b:[-p.b[0],p.b[1],p.b[2]],bone:p.bone.replace('R','L')}];
const pd=(p,x,y,z)=>{const bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=p.b[2]-p.a[2];let qx=(x-p.a[0]),qy=y-p.a[1],qz=z-p.a[2];
 const t=clamp((qx*bx+qy*by+qz*bz)/(bx*bx+by*by+bz*bz+1e-9),0,1);qx=(qx-bx*t)/p.fx;qy-=by*t;qz=(qz-bz*t)/p.fz;return Math.sqrt(qx*qx+qy*qy+qz*qz)-p.r-(p.s-p.r)*t};
function sculpt(ps,h,bones,colour){
 const lo=[9,9,9],hi=[-9,-9,-9];for(const p of ps)for(let i=0;i<3;i++){const m=max(p.r,p.s)*(i?1:max(1,p.fx))+h*2;lo[i]=min(lo[i],p.a[i]-m,p.b[i]-m);hi[i]=max(hi[i],p.a[i]+m,p.b[i]+m)}
 const f=(x,y,z)=>{let d=9;for(const p of ps){const e=pd(p,x,y,z);if(p.neg){const q=max(p.k-abs(d+e),0)/p.k;d=max(d,-e)+q*q*p.k*.25;continue}const q=max(p.k-abs(d-e),0)/p.k;d=min(d,e)-q*q*p.k*.25}return d};
 const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),st=[1,n[0],n[0]*n[1]],F=new Float32Array(n[0]*n[1]*n[2]),id=new Int32Array(F.length).fill(-1),pos=[],idx=[];
 for(let k=0,o=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)F[o++]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){const o=i+j*st[1]+k*st[2];let c=0,s=[0,0,0];
  for(let a=0;a<3;a++){const b=(a+1)%3,e=(a+2)%3;for(let q=0;q<4;q++){const w=o+(q&1)*st[b]+(q>>1)*st[e],A=F[w],B=F[w+st[a]];if((A<0)!==(B<0)){c++;s[a]+=A/(A-B);s[b]+=q&1;s[e]+=q>>1}}}
  if(c){id[o]=pos.length/3;pos.push(lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h)}}
 for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const o=i+j*st[1]+k*st[2];
  for(let a=0;a<3;a++){const A=F[o]<0;if(A===(F[o+st[a]]<0))continue;const b=st[(a+1)%3],c=st[(a+2)%3],q=[id[o-b-c],id[o-c],id[o],id[o-b]];if(!A)q.reverse();idx.push(q[0],q[1],q[2],q[0],q[2],q[3])}}
 const N=pos.length/3,nor=new Float32Array(N*3),si=new Uint16Array(N*4),sw=new Float32Array(N*4),keys=[],ao=[],e=h*.6,names=bones?bones.map(b=>b[0]):[];
 for(let v=0;v<N;v++){const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e),l=hypot(gx,gy,gz)||1;nor.set([gx/l,gy/l,gz/l],v*3);
  const ds=ps.map(p=>p.neg?9:pd(p,x,y,z)),m=min(...ds),cv=ps.find(p=>p.neg&&p.c&&pd(p,x,y,z)<h*.45);keys.push((cv||ps[ds.indexOf(m)]).c);
  let oc=0;for(const[q,w]of[[.02,.5],[.06,.45],[.14,.4],[.28,.3]])oc+=w*clamp(1-f(x+gx/l*q,y+gy/l*q,z+gz/l*q)/q,0,1);ao.push(max(.22,1-oc*.8));
  if(bones){const w=new Array(names.length).fill(0);ds.forEach((d,i)=>{if(!ps[i].neg)w[names.indexOf(ps[i].bone)]+=exp((m-d)/.035)});
   const o=w.map((a,i)=>[a,i]).sort((a,b)=>b[0]-a[0]).slice(0,4),t=o.reduce((a,b)=>a+b[0],0);o.forEach(([a,i],q)=>{si[v*4+q]=i;sw[v*4+q]=a/t})}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(idx);
 if(bones){g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4))}
 g.setAttribute('aK',new THREE.Float32BufferAttribute(keys.map(k=>KIND[k]||0),1));g.userData={keys,ao};if(colour)paint(g,colour);return g}
function paint(g,colour){const n=g.userData.keys.length,a=new Float32Array(n*3),p=g.attributes.position;for(let i=0;i<n;i++){const c=colour(g.userData.keys[i],p.getX(i),p.getY(i),p.getZ(i)),o=g.userData.ao[i];a.set([c.r*Math.pow(o,.85),c.g*o,c.b*o],i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
const recolour=(g,f)=>{const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);o.userData=g.userData;return paint(o,f)};
function rig(geo,bones,mat){const B={},pt={};const list=bones.map(([n,par,...p])=>{const b=new THREE.Bone();pt[n]=p;B[n]=b;const q=par?pt[par]:[0,0,0];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);b.userData.o=b.position.clone();if(par)B[par].add(b);return b});
 const m=new THREE.SkinnedMesh(geo,mat);m.add(list[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(list));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.B=B;m.pt=pt;return m}

/* Khillar bull: faces -z, yoke sits at z=0 */
const BULLB=[['root','',0,1.05,.8],['neck','root',0,1.18,.12],['head','neck',0,1.36,-.5],['hip','root',0,1.14,.98],['hump','root',0,1.34,.38],['dew','neck',0,1.02,-.05]];
for(const [s,x] of [['L',-.17],['R',.17]])BULLB.push(['f1'+s,'root',x,.95,.3],['f2'+s,'f1'+s,x,.43,.27],['f3'+s,'f2'+s,x,.14,.3],['h1'+s,'hip',x,1.02,1.42],['h2'+s,'h1'+s,x,.5,1.59],['h3'+s,'h2'+s,x,.14,1.51]);
const HEADSTUB=P([0,1.2,-.12],[0,1.3,-.42],.2,.148,'','b',.1,.8);
const bullPrims=[P([0,1.0,.36],[0,1.0,.86],.325,.312,'root','b',.05,.86),P([0,1.0,.86],[0,1.02,1.2],.312,.285,'hip','b',.05,.86),P([0,1.1,1.36],[0,1.1,1.5],.25,.21,'hip','b',.12,.94),P([0,1.25,.55],[0,1.255,.95],.11,.1,'root','b',.12),P([0,1.255,.95],[0,1.265,1.5],.1,.095,'hip','b',.12),
 P([0,1.3,.34],[0,1.5,.42],.18,.115,'root','hump',.1,.72),P([0,1.49,.42],[0,1.57,.51],.12,.082,'hump','hump',.06,.74),P([0,.86,.2],[0,.84,.5],.17,.15,'root','b',.12,.9),
 P([0,1.11,.22],[0,1.3,-.42],.27,.158,'neck','b',.12,.76),P([0,1.3,.2],[0,1.4,-.3],.11,.08,'neck','b',.12,.8),
 P([0,.73,.2],[0,.82,-.1],.075,.045,'dew','b',.13,.42),P([0,.82,-.1],[0,1.07,-.42],.047,.03,'dew','b',.13,.42),
 ...mir(P([.13,1.24,.46],[.2,.9,.22],.095,.1,'root','b',.09)),...mir(P([.19,1.0,.48],[.2,.78,.38],.085,.07,'root','b',.08)), // shoulder blade, triceps
 ...mir(P([.12,1.315,1.2],[.175,1.265,1.27],.045,.045,'hip','b',.09)),...mir(P([.075,1.2,1.64],[.085,1.13,1.67],.05,.05,'hip','b',.08)), // hip and pin bones
 ...mir(carve([.33,1.17,1.08],[.33,1.05,1.14],.075,.06,'hip',0,.14)),
 ...mir(P([.17,1,.28],[.18,.72,.33],.14,.088,'f1R','b',.09)),...mir(P([.18,.72,.33],[.17,.46,.27],.082,.053,'f1R','b')),...mir(P([.17,.455,.262],[.17,.41,.262],.057,.051,'f2R','leg',.03)),...mir(P([.17,.42,.27],[.17,.16,.295],.043,.036,'f2R','leg',.03)),...mir(P([.17,.155,.3],[.17,.115,.285],.047,.043,'f3R','leg',.03)),
 ...[-.027,.027].flatMap(o=>mir(P([.17+o,.085,.275],[.17+o*1.15,.03,.225],.029,.034,'f3R','hoof',.012,.85))),...mir(P([.145,.12,.338],[.145,.105,.345],.013,.011,'f3R','hoof',.01)),...mir(P([.195,.12,.338],[.195,.105,.345],.013,.011,'f3R','hoof',.01)),
 ...mir(P([.15,1.05,1.4],[.185,.76,1.33],.215,.132,'h1R','b',.09)),...mir(P([.15,1.0,1.56],[.17,.74,1.52],.115,.07,'h1R','b',.09)),...mir(P([.18,.76,1.34],[.17,.52,1.57],.105,.05,'h1R','b')),...mir(P([.17,.7,1.58],[.17,.545,1.635],.028,.03,'h1R','b',.05)),
 ...mir(P([.17,.51,1.59],[.17,.44,1.58],.055,.046,'h2R','leg',.03)),...mir(P([.17,.46,1.58],[.17,.16,1.51],.043,.037,'h2R','leg',.03)),...mir(P([.17,.155,1.51],[.17,.115,1.49],.047,.043,'h3R','leg',.03)),
 ...[-.027,.027].flatMap(o=>mir(P([.17+o,.085,1.485],[.17+o*1.15,.03,1.435],.029,.034,'h3R','hoof',.012,.85))),...mir(P([.145,.12,1.548],[.145,.105,1.555],.013,.011,'h3R','hoof',.01)),...mir(P([.195,.12,1.548],[.195,.105,1.555],.013,.011,'h3R','hoof',.01))];
const bullHead=[HEADSTUB,P([0,1.415,-.55],[0,1.3,-.74],.115,.086,'','face',.05,.94),P([0,1.315,-.74],[0,1.17,-.93],.074,.06,'','face',.05,.95),...mir(P([.052,1.29,-.58],[.03,1.12,-.87],.08,.042,'','face',.05)),
 P([-.05,1.495,-.535],[.05,1.495,-.535],.045,.045,'','face',.05),...mir(P([.07,1.425,-.635],[.098,1.38,-.71],.03,.022,'','face',.03)),...mir(P([.075,1.27,-.77],[.05,1.2,-.88],.016,.012,'','face',.04)),
 P([-.028,1.135,-.955],[.028,1.135,-.955],.062,.062,'','muz',.03),P([-.014,1.075,-.9],[.014,1.07,-.93],.044,.04,'','muz',.02),...mir(P([.052,1.155,-.985],[.06,1.13,-.97],.024,.022,'','muz',.02)),
 ...mir(carve([.05,1.15,-1.016],[.068,1.128,-.994],.013,.009,'','nost',.012)),...mir(carve([.082,1.105,-.9],[.02,1.095,-1.01],.006,.005,'','nost',.008)),
 ...mir(carve([.13,1.352,-.708],[.128,1.35,-.692],.026,.026,'','lid',.02)),...mir(P([.093,1.369,-.742],[.107,1.372,-.672],.0135,.0135,'','face',.022)),...mir(P([.09,1.329,-.738],[.104,1.328,-.676],.01,.01,'','face',.022)),
 ...mir(P([.095,1.42,-.525],[.2,1.425,-.5],.028,.052,'','face',.03,1,.42)),...mir(P([.2,1.425,-.5],[.345,1.375,-.455],.052,.01,'','face',.03,1,.42)),...mir(carve([.15,1.42,-.545],[.28,1.4,-.505],.022,.012,'','earin',.015,1,.8))];
const isEar=p=>p.c==='earin'||p.fz===.42,EARP=[.09,1.42,-.525];
const coat=(base,dark,face,g)=>(k,x,y,z)=>{const n=vn(x*9+5,z*9+y*7),c=C(base);const D=C(dark);
 c.lerp(D,clamp((k==='hump'?.75:0)+.78*exp(-(((z-.12)/.4)**2))*ss(.62,1.15,y)+.3*exp(-(((z-1.55)/.25)**2))+(n-.5)*.25,0,.9));
 if(k==='face')c.lerp(C(face),.8);if(k==='leg'){c.lerp(D,.35);c.lerp(C(0x6b4a30),.45*ss(.45,.05,y))}
 if(k==='hoof')return c.set(0x2a211c).lerp(C(0x5a4636),n*.4);if(k==='muz')return c.set(0x2c2221).lerp(C(0x6d5652),n*.45);if(k==='nost')return c.set(0x0c0707);if(k==='lid')return c.set(0x1d1614);if(k==='earin')return c.set(0xb98a7c);
 if(k==='face')c.lerp(C(0x3b3230),.85*exp(-((hypot(abs(x)-.11,y-1.35,z+.706)/.042)**2))+.55*ss(-.8,-.93,z)); // dark eye rings, greying muzzle
 {const q=(vn(x*6+31,z*5+y*4)*.68+vn(x*23,z*21+y*17)*.32)*ss(1.05,1.35,y);c.lerp(C(0xd81c6c),g*ss(.38,.7,q))}return c};
const COATS=[coat(0xe4dccf,0x77706a,0xe8e0d3,.5),coat(0xc6c1ba,0x45434a,0xc8c1b8,.3),coat(0x55565a,0x222327,0xb7b2aa,.3),coat(0xe8dfd2,0xa58a72,0xb98d68,.4)];
/* fine surface detail drawn in the resting pose, so it sticks to moving bodies: hide, cloth folds, skin, turban weave */
const detailed=(m,extra)=>{m.onBeforeCompile=s=>{s.vertexShader='attribute float aK;varying vec3 vQ;flat varying float vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;vK=aK;');
 s.fragmentShader=`varying vec3 vQ;flat varying float vK;
 float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float hgt(vec3 p,float px){float fine=smoothstep(.006,.001,px);
  if(vK<.5){float neck=smoothstep(.45,.05,p.z)*smoothstep(-.55,-.3,p.z)*smoothstep(1.35,1.,p.y),rib=smoothstep(.45,.65,p.z)*smoothstep(1.2,1.,p.z)*smoothstep(.75,.9,p.y)*smoothstep(1.25,1.1,p.y);
   float leg=smoothstep(.85,.6,p.y);return n3(p*8.)*.010+neck*.0075*sin(p.z*58.+p.y*18.+n3(p*6.)*8.)*(.4+n3(p*9.))+rib*.0021*sin(p.z*70.+p.y*14.+n3(p*5.)*2.)+n3(p*vec3(70.,mix(70.,22.,leg),mix(20.,70.,leg)))*.0005+fine*n3(p*vec3(330.,mix(330.,60.,leg),mix(60.,330.,leg)))*.0008;}
  if(vK<1.5){vec3 q=p*vec3(17.,7.,17.)+n3(p*6.)*2.6;return n3(q)*.017+n3(q*2.3+4.)*.006+fine*n3(p*300.)*.0006;}
  if(vK<2.5)return n3(p*38.)*.0016+fine*n3(p*330.)*.0004;
  if(vK<3.5)return n3(p*vec3(26.,90.,26.))*.004+fine*n3(p*vec3(400.,120.,400.))*.0006;
  if(vK<4.5)return n3(p*vec3(240.,60.,240.))*.002*fine;
  return n3(p*70.)*.0022;}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float kn=n3(vQ*vec3(23.,23.,17.));diffuseColor.rgb*=vK<.5?.86+.22*kn+.1*(n3(vQ*vec3(190.,190.,45.))-.5):vK<1.5?.9+.18*kn:.92+.15*kn;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=vK<.5?.72:vK<1.5?.95:vK<2.5?.5:vK<3.5?.88:vK<4.5?.45:.38;')
 .replace('#include <normal_fragment_maps>',`{vec3 dx=dFdx(vQ),dy=dFdy(vQ);float px=max(length(dx),length(dy));if(px<.014){float h0=hgt(vQ,px);vec2 dh=vec2(hgt(vQ+dx,px)-h0,hgt(vQ+dy,px)-h0)*smoothstep(.014,.005,px);
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}}`)
 .replace('#include <opaque_fragment>',`if(vK<.5)outgoingLight+=diffuseColor.rgb*.16*pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
 #include <opaque_fragment>`); // soft rim: short hair catching the light
 if(extra)extra(s)};return m};
const skinMat=detailed(new THREE.MeshStandardMaterial({vertexColors:true})),EYE=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.06});
const bit=(geo,mat,bone,x,y,z,ry=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;bone.add(m);return m};
let drvFine,tailGeos,bullEars,bullGeos,bullHeads,headGeo,handGeos,bullLo,bullHeadLo,drvLo,headLo;
const PLAIN=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75});
const cheap=(m,lo)=>{m.userData.lod=[m.geometry,lo];return m}; // lo=null hides the part when far away
function cartLod(c){const far=c.i>0&&c.root.position.distanceTo(cam.position)>11;if(c.far===far)return;c.far=far;c.root.traverse(o=>{const l=o.userData.lod;if(!l)return;if(!l[1])o.visible=!far;else{o.geometry=l[+far];o.material=far?PLAIN:skinMat}})}
function makeBull(v,k={}){const hc=k.horn||[0xd9a53a,0xc4143c],gc=k.gar||[0xffb300,0xd4145f,0x16803c,0xffffff];const m=cheap(rig(bullGeos[v],BULLB,skinMat),bullLo[v]),B=m.B,K=new Kit;
 for(const s of[-1,1]){ // eyes, horns, tassels
  
  K.tube([V(s*.07,1.48,-.54),V(s*.17,1.62,-.5),V(s*.23,1.84,-.38),V(s*.17,2.06,-.33)],.036,.009,0,12,t=>t>.86?hc[0]:t>(k.horn?.42:.72)?hc[1]:t<.12?0x6e5c4c:0xcbb795);
  K.rod(V(s*.075,1.5,-.535),V(s*.095,1.53,-.53),.045,.043,0xff7a12)}
 const ring=(c,r,tilt,sx,sy,col,w)=>K.add(new THREE.TorusGeometry(r,w,6,22),col,new THREE.Matrix4().makeRotationX(tilt).scale(V(sx,sy,1)).setPosition(...c));
 for(let i=0;i<7;i++){const a=(i-3)*.3;K.rod(V(sin(a)*.03,1.5,-.62),V(sin(a)*.075,1.4-cos(a)*.02,-.715),.009,.012,[0xd4145f,0xffb300,0x16803c][i%3],5)}K.ball(0,1.505,-.615,.03,0xffb300,1,8); // forehead tassel
 ring([0,1.2,-.82],.1,-.85,1.02,1.08,0x1f5f8a,.011);ring([0,1.3,-.6],.155,.35,.9,1.15,0xc4143c,.011);
 const hp=m.pt.head;cheap(bit(bullHeads[v],skinMat,B.head,-hp[0],-hp[1],-hp[2]),bullHeadLo[v]);cheap(bit(new Kit().ball(-.098,1.35,-.706,.0285,0x1a0d07,1,16).ball(.098,1.35,-.706,.0285,0x1a0d07,1,16).geo(),EYE,B.head,-hp[0],-hp[1],-hp[2]),null);const hm=K.mesh();hm.position.set(-hp[0],-hp[1],-hp[2]);B.head.add(hm);
 const N=new Kit;for(let i=0;i<26;i++){const a=i/26*PI*2,x=sin(a)*.2,y=1.2+cos(a)*.275,z=-.2-cos(a)*.11;N.ball(x,y,z,.026,gc[i%4],1,6);if(cos(a)<-.7)N.ball(x,y-.055,z-.01,k.bell?.05:.032,0xd9a53a,1.1,8)}
 const np=m.pt.neck,nm=cheap(N.mesh(),null);nm.position.set(-np[0],-np[1],-np[2]);B.neck.add(nm);
 m.tail=rig(tailGeos[v===2?1:0],TAILB,MAT);m.tail.position.set(0,1.21-1.14,1.7-.98);B.hip.add(m.tail);
 m.ears=[0,1].map(k=>cheap(bit(bullEars[v][k],skinMat,B.head,(k?1:-1)*EARP[0]-hp[0],EARP[1]-hp[1],EARP[2]-hp[2]),null));m.legs=LEGS.map(n=>limb(m,...n));
 return m}
/* ---- movement: feet follow a planned path, joints are solved to reach them ---- */
const LEGS=[['h1L','h2L','h3L',-1],['h1R','h2R','h3R',-1],['f1L','f2L','f3L',1],['f1R','f2R','f3R',1]], angX=(y,z)=>Math.atan2(-z,-y);
function limb(m,a,b,c,bend){const p=m.pt,d=(u,v)=>[p[v][1]-p[u][1],p[v][2]-p[u][2]],q=d(a,b),w=d(b,c);return{A:m.B[a],J:m.B[b],F:m.B[c],bend,l1:hypot(...q),l2:hypot(...w),r1:angX(...q),r2:angX(...w),py:p[a][1],pz:p[a][2],fy:p[c][1],fz:p[c][2]}}
function reach(k,y,z,foot,tilt){ // y,z: ankle target relative to the limb's pivot; foot: wanted pitch of the foot in body space
 const D=hypot(y,z),d=clamp(D,abs(k.l1-k.l2)+.02,k.l1+k.l2-.0015);y*=d/D;z*=d/D;const t=angX(y,z)+k.bend*Math.acos(clamp((k.l1*k.l1+d*d-k.l2*k.l2)/(2*k.l1*d),-1,1)),a=t-k.r1,b=angX(y+k.l1*cos(t),z+k.l1*sin(t))-k.r2-a;
 k.A.rotation.x=a;k.J.rotation.x=b;k.F.rotation.x=foot-tilt-a-b}
const stride=v=>1+.21*v, duty=v=>lerp(lerp(.62,.42,clamp(v/4,0,1)),.26,ss(4,10,v));
// footfall order: four-beat walk, diagonal trot, rotary gallop
const beats=v=>{const w=ss(1.6,3.2,v),g=ss(5,8,v);return[0,lerp(.5,.11,g),lerp(lerp(.25,.5,w),.47,g),lerp(lerp(.75,1,w),.6,g)]};
const fr=x=>x-floor(x);
function animBull(m,ph,c,t,side){const B=m.B,v=c.v,mv=ss(0,1.2,v),g=ss(4,9,v),idle=1-mv,q=ph*2*PI,off=beats(v),du=duty(v),S=du*stride(v)*mv,fresh=c.boost>0?1:0;
 // trunk: rocks from hind to fore legs, spine coils as the hind legs swing under
 const dy=-.05*g+.042*g*sin(q+.5)+.012*mv*(1-g)*sin(q*2)+idle*.006*sin(t*1.7+side),dz=.05*g*sin(q+1.9),phi=g*(.085*sin(q-1.15)+.01)+.02*mv*(1-g)*sin(q*2+1)-(c.brake?.05*mv:0),psi=-g*(.17*sin(q+.2)-.02);
 const o=B.root.userData.o;B.root.position.set(idle*.018*sin(t*.55+side*2),o.y+dy,o.z+dz);B.root.rotation.set(phi,0,.03*mv*(1-g)*sin(q)-c.sp*.05*mv);B.hip.rotation.set(psi,-c.sp*.05,idle*.025*sin(t*.55+side*2));
 const toLocal=(y,z,a)=>[y*cos(a)+z*sin(a),z*cos(a)-y*sin(a)];
 m.legs.forEach((k,i)=>{const hind=i<2,qq=fr(ph-off[i]),st=qq<du;let z,y=0,foot;
  if(st){const s=qq/du;z=lerp(-.5,.5,s)*S;foot=-.75*ss(.6,1,s)*mv-.5*(c.ap||0);y=.07*ss(.6,1,s)*mv+.13*(c.ap||0)}
  else{const s=(qq-du)/(1-du),e=s*s*(3-2*s);z=lerp(.5,-.5,e)*S+.15*g*sin(s*PI*2)*(1-s);y=.13*(c.ap||0)+mv*(.07*(1-ss(0,.35,s))+Math.pow(sin(PI*s),.85)*lerp(.13,hind?.29:.34,g));foot=mv*(-.75-(hind?.5:.95)*sin(PI*min(1,s*1.25)))*(1-ss(.55,.95,s))+.18*mv*ss(.6,.9,s)*(1-ss(.93,1,s))}
  z-=(hind?.13:.03)*g;
  if(!hind&&idle>.5){const w=ss(.75,.95,sin(t*.43+side*2.1+i*3.1));if(w){y+=w*(.1+.08*sin(t*6));z+=w*(.1*cos(t*6)-.04);foot-=w*.5}} // pawing the soil
  let p=toLocal(k.fy+y-(o.y+dy),k.fz+z-(o.z+dz),phi),tilt=phi,by=k.py-o.y,bz=k.pz-o.z;
  if(hind){const h=B.hip.userData.o;p=toLocal(p[0]-h.y,p[1]-h.z,psi);tilt+=psi;by-=h.y;bz-=h.z}
  else{const gl=clamp(z*.24,-.11,.11);k.A.position.z=k.A.userData.o.z+gl;bz+=gl} // shoulder blade slides
  reach(k,p[0]-by,p[1]-bz,foot,tilt)});
 // head and neck counterbalance the stride; toss when idle, stretch when called
 const toss=idle*Math.pow(max(0,sin(t*.8+side*2.4)),12);
 B.neck.rotation.set(-phi*.8-.13*g-.1*g*sin(q-.5)-fresh*.07+(c.brake?.22*mv:0)+idle*(.05*sin(t*.9+side)+.3*toss)+.05*mv*(1-g)*sin(q*2+.6),-c.sp*.2+idle*.12*sin(t*.5+side*3),0);
 B.head.rotation.set(.1*g+.11*g*sin(q-1.3)+fresh*.1-(c.brake?.2*mv:0)-idle*(.05*sin(t*1.3+side*2)-.25*toss*sin(t*14)),-c.sp*.14+idle*.16*sin(t*.6+side*4),.04*g*sin(q*.5+side)+idle*.05*sin(t*.7));
 // loose flesh lags behind the bones
 B.hump.rotation.set(-.16*g*sin(q+1.1),0,.13*g*sin(q*.5+side)+.1*mv*sin(q+side)-c.sp*.1);B.dew.rotation.set(.16*g*sin(q-1.9),0,.22*mv*sin(q+.8+side)+idle*.05*sin(t*1.1+side));
 m.ears.forEach((e,k)=>{const s=k?1:-1,fl=Math.pow(max(0,sin(t*(1.1+k*.37)+side*3+k*2)),30);e.rotation.set(-.2*g,s*(-.55*g-.12*g*sin(q-1)-.5*fl*sin(t*30)),s*(-.18*g+.16*g*sin(q-1.6)+.12*idle*sin(t*.9+k)))});
 const T=m.tail.B;for(let i=0;i<4;i++){const l=i*.75,sw=idle*pow4(sin(t*.6+side*1.7))*.9+.12*mv+.1*g;T['t'+i].rotation.set([-.75,-.28,.3,.32][i]*g-(i?0:.12)-.17*g*sin(q-1-l),0,sw*sin(t*(2.4+2*g)+side*2-l)*(i?.8:.5))}}
const pow4=x=>x*x*x*x,TAILB=[['t0','',0,0,0],['t1','t0',0,-.2,.03],['t2','t1',0,-.44,.03],['t3','t2',0,-.66,.03]];
function tailGeo(col){const K=new Kit;K.tube([V(0,.03,-.05),V(0,-.05,.02),V(0,-.35,.03),V(0,-.68,.03)],.036,.013,col,12).tube([V(0,-.62,.03),V(0,-.74,.03),V(0,-.84,.03),V(0,-.95,.03)],.014,.04,0x1c1512,5).tube([V(0,-.94,.03),V(0,-1,.03),V(0,-1.08,.03)],.04,.003,0x1c1512,3);
 const g=K.geo(),p=g.attributes.position,si=[],sw=[];for(let i=0;i<p.count;i++){const x=clamp(-p.getY(i)/.22-.5,0,3),a=min(2,floor(x)),f=ss(0,1,x-a);si.push(a,a+1,0,0);sw.push(1-f,f,0,0)}g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));return g}

/* people */
const DRVB=[['root','',0,.84,.12],['body','root',0,.9,.1],['head','body',0,1.36,-.22],['a1L','body',-.2,1.26,-.17],['a2L','a1L',-.27,1.04,-.33],['a1R','body',.2,1.26,-.17],['a2R','a1R',.27,1.04,-.33]];
for(const[s,q]of[['L',-1],['R',1]])DRVB.push(['l1'+s,'root',q*.105,.8,.12],['l2'+s,'l1'+s,q*.24,.47,-.16],['l3'+s,'l2'+s,q*.26,.08,.05]);
const drvPrims=[...mir(P([.26,.045,.07],[.265,.035,-.06],.036,.032,'l3R','skin',.03)),...mir(P([.262,.04,-.07],[.275,.025,-.15],.036,.022,'l3R','skin',.03,1.25)),...mir(P([.26,.08,.05],[.255,.22,-.03],.034,.047,'l2R','skin',.03)),...mir(P([.25,.23,-.01],[.245,.36,-.09],.062,.068,'l2R','pant',.02)),...mir(P([.245,.34,-.08],[.24,.47,-.155],.064,.07,'l2R','pant',.03)),...mir(P([.24,.47,-.16],[.105,.8,.12],.075,.112,'l1R','pant',.04)),
 P([-.055,.86,.14],[.055,.86,.14],.128,.128,'root','pant'),P([-.05,.915,.12],[.05,.915,.12],.137,.137,'body','shirt',.02),P([0,.96,.08],[0,1.19,-.1],.128,.143,'body','shirt',.05,1.2),
 ...mir(P([.03,1.34,-.17],[.17,1.275,-.165],.05,.068,'body','shirt',.05)),P([0,1.3,-.165],[0,1.42,-.225],.046,.044,'head','skin',.02),...mir(P([.052,1.44,-.225],[.012,1.325,-.225],.013,.012,'head','skin',.022)),...mir(P([.02,1.21,-.2],[.13,1.235,-.215],.05,.045,'body','shirt',.05)),...mir(P([.1,1.2,-.02],[.09,1.06,.05],.075,.07,'body','shirt',.06)), // chest and back
 ...Array.from({length:12},(_,i)=>{const w=t=>{const a=t/12*PI*2;return[sin(a)*.082,1.325+.012*cos(a),-.178-cos(a)*.078]};return P(w(i),w(i+1),.026,.026,'body','cloth',.012)}), // scarf round the neck
 ...Array.from({length:28},(_,i)=>{const w=t=>{const a=t/14*PI*2,l=t/14;return[sin(a)*.166,.905+l*.034+.008*sin(a*3),.122-cos(a)*.137]};return P(w(i),w(i+1),.024,.024,'root','sash',.008)}), // waist sash, wound twice

 ...mir(P([.2,1.26,-.17],[.245,1.12,-.27],.064,.06,'a1R','sleeve',.03)),...mir(P([.235,1.15,-.25],[.27,1.04,-.33],.043,.037,'a1R','skin',.01)),...mir(P([.268,1.045,-.335],[.215,1.05,-.43],.039,.041,'a2R','skin',.02)),...mir(P([.215,1.05,-.43],[.14,1.06,-.585],.041,.025,'a2R','skin',.02,1))];
/* head: skull centre at origin, looking down -z */
const face=[P([0,.035,.02],[0,.032,-.012],.088,.083,'','skin',.03,.88),P([0,0,-.032],[0,-.058,-.044],.068,.05,'','skin',.03,.92),...mir(P([.05,-.04,0],[.02,-.088,-.058],.022,.02,'','skin',.03)),P([-.01,-.093,-.07],[.01,-.093,-.07],.018,.018,'','skin',.02),
 ...mir(P([.043,-.014,-.066],[.058,-.008,-.03],.019,.018,'','skin',.025)),P([-.034,.025,-.084],[.034,.025,-.084],.0135,.0135,'','skin',.015),P([0,.014,-.093],[0,-.024,-.113],.008,.0125,'','skin',.014),...mir(P([.0125,-.028,-.102],[.013,-.028,-.097],.0085,.0085,'','skin',.008)),
 P([-.016,-.0545,-.0935],[.016,-.0545,-.0935],.0078,.0078,'','lip',.008),P([-.013,-.066,-.0915],[.013,-.066,-.0915],.0085,.0085,'','lip',.008),carve([-.022,-.0603,-.105],[.022,-.0603,-.105],.0032,.0032,'','nost',.004),
 ...mir(carve([.031,.004,-.105],[.034,.004,-.103],.0155,.0155,'',0,.014)),...mir(P([.0175,.0064,-.0918],[.045,.0048,-.0828],.0068,.0062,'','skin',.004)),...mir(P([.019,-.0064,-.0903],[.043,-.0058,-.0823],.0052,.005,'','skin',.005)),
 ...mir(P([.015,.0285,-.0985],[.047,.0275,-.081],.0052,.0036,'','hair',.004)),...mir(P([.079,.012,.008],[.08,-.026,.002],.017,.01,'','skin',.01,.5)),P([0,-.05,.022],[0,-.16,.055],.052,.05,'','skin',.03)];
const tash=mir(P([.003,-.0425,-.107],[.036,-.0495,-.089],.0082,.0045,'','hair',.004)),hairP=[P([0,.05,.03],[0,0,.045],.088,.075,'','hair',.01,.93)];
const turban=[P([0,.085,.012],[0,.1,.01],.083,.07,'','cloth',.01)];for(let j=0;j<6;j++)for(let i=0;i<14;i++){const q=t=>{const a=t/14*PI*2,w=1-max(0,j-2)*.1;return[cos(a)*.083*w,.052+j*.0145+sin(a+j*2.1)*.016,.008+sin(a)*.1*w]};turban.push(P(q(i),q(i+1),.021,.021,'','cloth',.006))}
// faces differ: big curled moustache, full beard, stubbly chin
const curl=[...tash,...mir(P([.036,-.0495,-.089],[.056,-.036,-.076],.0052,.0022,'','hair',.003))],beard=[...tash,...mir(P([.066,-.02,-.012],[.05,-.07,-.03],.013,.02,'','hair',.012)),...mir(P([.05,-.07,-.03],[.014,-.1,-.075],.02,.02,'','hair',.012)),P([-.012,-.086,-.09],[.012,-.086,-.09],.012,.012,'','hair',.01)],goatee=[...tash,P([-.006,-.088,-.089],[.006,-.088,-.089],.0095,.0095,'','hair',.006)];
const topi=[P([0,.075,.07],[0,.078,-.055],.076,.066,'','cap',.01),P([0,.105,.06],[0,.108,-.045],.05,.045,'','cap',.015)];
// loosely closed right hand on the rein, wrist at origin
const hand=[P([0,0,.012],[0,-.002,-.055],.025,.034,'','skin',.02,.62),...[0,1,2,3].flatMap(j=>{const y=.029-j*.0195,e=j===3?.009:j?0:.003,R=j===3?.0088:.0105;return[P([.006,y,-.055],[-.004,y,-.094+e],R,R,'','skin',.006),P([-.004,y,-.094+e],[-.034,y-.002,-.09+e],R,R*.95,'','skin',.004),P([-.034,y-.002,-.09+e],[-.034,y-.003,-.066],R*.92,R*.85,'','skin',.004)]}),P([-.004,.022,-.014],[-.02,.043,-.05],.014,.0115,'','skin',.012),P([-.02,.043,-.05],[-.035,.038,-.078],.0112,.009,'','skin',.005)];
const dress=(shirt,cloth,tone=1,vest=shirt,sash=cloth)=>(k,x,y,z)=>k==='shirt'&&x!==undefined&&y>.92&&(abs(x)>.034||z>-.02)?C(vest):k==='sash'?C(sash):k==='skin'?C(0xa56c44).multiplyScalar(tone):k==='lip'?C(0x8a4a3a).multiplyScalar(tone):C({pant:0x232838,hair:0x0d0a09,nost:0x140807,shirt,sleeve:shirt,cloth}[k]??0x1a100c);
// spectators: static, low detail; key 'T' is tinted per person
function folk(kind,h,hh){const p=hh?[P([0,1.3,.01],[0,1.38,.01],.05,.05,'','skin',.02)]:[P([0,1.52,0],[0,1.45,-.03],.1,.07,'','skin',.03),P([0,1.3,0],[0,1.42,0],.05,.05,'','skin',.02)];
 if(kind===2)p.push(P([0,.12,0],[0,.95,0],.21,.15,'','T'),P([0,.95,0],[0,1.24,0],.15,.14,'','T',.05,1.15),P([0,1.565,.045],[0,1.3,.1],.112,.12,'','T',.02),...mir(P([.17,1.24,0],[.2,.98,-.14],.05,.045,'','T',.03)),...mir(P([.2,.98,-.14],[.06,1.1,-.26],.036,.034,'','skin',.02)));
 else{p.push(...mir(P([.1,.06,0],[.1,.5,0],.06,.07,'','pant',.02)),...mir(P([.1,.5,0],[.09,.88,0],.075,.1,'','pant',.03)),...mir(P([.085,kind?.78:.62,0],[.06,.92,0],kind?.095:.105,.12,'','T',.03)),P([0,.9,0],[0,1.2,0],.138,.15,'','T',.05,1.2),...mir(P([.04,1.34,0],[.15,1.28,0],.05,.065,'','T',.04)),P([-.15,1.27,0],[.15,1.27,0],.075,.075,'','T'));
  const up=P([.2,1.27,0],[.33,1.5,-.06],.058,.045,'','T',.03),fu=P([.33,1.5,-.06],[.27,1.78,-.1],.04,.045,'','skin',.02);
  if(kind)p.push(...mir(up),...mir(fu),...(hh?[]:[P([-.05,1.6,0],[.05,1.6,0],.095,.09,'','cloth',.02)]),...mir(P([.27,1.79,-.105],[.262,1.88,-.115],.036,.022,'','skin',.02,1,.6)));
  else p.push(up,fu,...mir(P([.2,1.27,0],[.25,1.02,.03],.058,.046,'','T',.03)).slice(1),P([-.25,1.02,.03],[-.2,.8,-.08],.04,.045,'','skin',.02),...(hh?[]:[P([0,1.58,-.06],[0,1.59,.07],.075,.08,'','cap',.01,1.0)]))}
 const col=k=>C({lip:0x7a4030,hair:0x0d0a09,nost:0x4a231a,skin:0x9a6540,pant:kind?0x2a3142:0xd9d2c2,T:0xffffff,cloth:0xff7212,cap:0xf5f1e6}[k]??0x120a08);let g=sculpt(p,h,null,col);
 g.setAttribute('aTint',new THREE.Float32BufferAttribute(g.userData.keys.map(k=>k==='T'?1:0),1));
 if(hh){const q=sculpt([...face.filter(p=>!p.neg&&p.c!=='lip'),...(kind===2?hairP:[...hairP,...tash,...(kind?turban:topi)]),...mir(P([.031,.003,-.0835],[.032,.003,-.0835],.0085,.0085,'','eye',.001))],hh,null,col).translate(0,1.51,-.01);
  q.setAttribute('aTint',new THREE.Float32BufferAttribute(q.attributes.aK.count,1));g=mergeGeometries([g,q])}return g}
const uP={value:V()};
const folkMat=detailed(new THREE.MeshStandardMaterial({vertexColors:true}),s=>{s.uniforms.uT=uT;s.uniforms.uP=uP;s.vertexShader='attribute float aTint;uniform float uT;uniform vec3 uP;\n'+s.vertexShader.replace('#include <color_vertex>','vColor.rgb=color.rgb*mix(vec3(1.),instanceColor.rgb,aTint);if(aK>1.5&&aK<2.5)vColor.rgb*=.62+.75*fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*4375.5);')
 .replace('#include <begin_vertex>',`#include <begin_vertex>
 float ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3;vec3 to=transpose(mat3(instanceMatrix))*(uP-instanceMatrix[3].xyz);float near=exp(-dot(to.xz,to.xz)/900.),mood=.35+.65*near,kind=fract(ph*.37),sp=6.+3.*kind;
 float hd=smoothstep(1.4,1.46,position.y)*(1.-smoothstep(.15,.19,abs(position.x))),yw=clamp(atan(-to.x,-to.z),-1.15,1.15)*hd,cy=cos(yw),sy=sin(yw);transformed.xz=mat2(cy,-sy,sy,cy)*transformed.xz;
 float arm=step(.17,abs(position.x))*smoothstep(1.4,1.9,position.y),w=sin(uT*sp*1.4+ph*3.);transformed.x+=arm*w*.16*mood;transformed.y-=arm*abs(w)*.05;transformed.z-=arm*(.5+.5*sin(uT*sp+ph))*.14*mood;
 float hop=max(0.,sin(uT*sp+ph))*step(.45-.4*near,kind);transformed.y+=hop*.2*mood;float bend=(1.-hop)*step(.45,kind)*.05*mood;transformed.y-=bend*smoothstep(.1,.9,position.y);transformed.z-=bend*1.6*exp(-(position.y-.5)*(position.y-.5)*20.);
 float ub=smoothstep(.7,1.4,position.y);transformed.x+=sin(uT*sp*.5+ph)*.05*ub;transformed.z-=.1*near*ub;`)});

// loose cloth: hangs from its top edge, ripples, streams back with speed
function ribbon(col,w,l,bone,x,y,z){const g=new THREE.PlaneGeometry(w,l,2,12).translate(0,-l/2,0),m=new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:.9});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat q=-position.y;transformed.z+=sin(uT*13.-q*15.+position.x*6.)*.13*q;transformed.x+=sin(uT*8.-q*9.)*.11*q;')};
 const o=new THREE.Mesh(g,m);o.castShadow=true;o.position.set(x,y,z);bone.add(o);return o}

/* chakdi (racing cart): origin under the yoke, axle at z=3 */
const AX=3, AY=.56, WR=.54;let wheelGeo;
function makeCart(col){const g=new THREE.Group,K=new Kit,W1=0x8a5530,W2=0x6b3d20;
 const a=V(0,1.5,-.12),b=V(0,.68,2.75);
 K.rod(a,b,.04,.062,W1);for(let i=0;i<10;i++){const t=.06+i*.085;K.rod(a.clone().lerp(b,t),a.clone().lerp(b,t+.085),.05+t*.05,.054+t*.05,i<2?0xe9dfcb:i<6?col[0]:col[1],10)}
 K.rod(V(-.88,1.47,-.03),V(.88,1.47,-.03),.05,.05,W1,10).ball(0,1.48,-.05,.085,0xf0e8d6,.8);
 for(const s of[-1,1]){for(const o of[.33,.77])K.rod(V(s*o,1.6,-.03),V(s*o,.98,-.05),.017,.014,W2);K.rod(V(s*.86,1.47,-.03),V(s*.9,1.47,-.03),.058,.058,0xd9a53a);
  K.rod(V(s*.05,1.02,1.65),V(s*.34,.66,3.25),.034,.034,col[1]);K.rod(V(s*.34,.66,2.5),V(s*.34,.66,3.3),.03,.03,W1);K.rod(V(s*.34,.6,3),V(s*.34,.6,3.0001),.05,.05,W2);
  K.rod(V(s*.06,1.05,1.9),V(s*.2,.92,2.75),.022,.022,W2);K.rod(V(s*.9,AY,AX),V(s*1.16,AY,AX),.045,.036,0x4b4f55);
  for(let i=0;i<5;i++)K.rod(V(s*(.12+i*.045),.93-i*.06,2.1+i*.24),V(s*(.12+i*.045),.76-i*.02,2.1+i*.24),.016,.016,i%2?0xffb300:col[0])}
 for(let i=0;i<6;i++){const z=2.25+i*.2,w=.18+i*.035;K.rod(V(-w,.9-i*.045,z),V(w,.9-i*.045,z),.02,.02,i%2?W1:col[0])}
 K.rod(V(-1,AY,AX),V(1,AY,AX),.045,.045,W2,10);K.box(.8,.035,.3,0,AY+.1,AX-.02,W1);
 for(let i=0;i<4;i++)K.rod(V(-.55+i*.34,AY,AX),V(-.47+i*.34,AY,AX),.05,.05,i%2?0xffb300:0x1f5f8a,10);
 g.add(K.mesh());
 if(!wheelGeo){const w=new Kit;w.add(new THREE.TorusGeometry(WR-.035,.034,8,40),W1).add(new THREE.CylinderGeometry(WR,WR,.05,40,1,true).rotateX(PI/2),0x44474c);w.rod(V(0,0,-.1),V(0,0,.1),.075,.06,0xc4143c,14).rod(V(0,0,-.12),V(0,0,.12),.04,.04,0xd9a53a);
  for(let i=0;i<12;i++){const t=i/12*PI*2;w.rod(V(cos(t)*.05,sin(t)*.05,0),V(cos(t)*(WR-.04),sin(t)*(WR-.04),0),.022,.016,i%2?W1:0xe0a030,6)}wheelGeo=w.geo().rotateY(PI/2)}
 g.wheels=[-1,1].map(s=>{const m=new THREE.Mesh(wheelGeo,MAT);m.castShadow=true;m.position.set(s*1.04,AY,AX);g.add(m);return m});return g}

/* ---------- farmland ---------- */
let WORLD=new THREE.Group;
const detail=canvasTex(512,512,(x,n)=>{const im=x.createImageData(n,n),tile=(u,v,f)=>{const i=floor(u*f),j=floor(v*f);let a=u*f-i,b=v*f-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const h=(p,q)=>h2((p%f)+f*3,(q%f)+f*7);return lerp(lerp(h(i,j),h(i+1,j),a),lerp(h(i,j+1),h(i+1,j+1),a),b)};
 for(let j=0,o=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,m=tile(u,v,8)*.5+tile(u,v,16)*.25+tile(u,v,32)*.15+tile(u,v,64)*.1,c=tile(u,v,48)*.45+tile(u,v,110)*.35+tile(u,v,256)*.2;im.data[o++]=ss(.2,.8,c)*255;im.data[o++]=ss(.25,.75,m)*255;im.data[o++]=tile(u,v,4)*255;im.data[o++]=255}x.putImageData(im,0,0)},false);
detail.wrapS=detail.wrapT=THREE.RepeatWrapping;detail.anisotropy=16;
function makeGround(){const us=[];for(let i=-46;i<=46;i++){const a=i/46;us.push(Math.sign(a)*(abs(a)*40+Math.pow(abs(a),4)*860))}
 const ds=[];for(let d=-800;d<L+1000;d+=(d<-60||d>L+130)?14:RAMPS.some(q=>d>q[0]-7.5&&d<q[0]+3)?.35:2.5)ds.push(d);
 const p=[],t=[],uv=[],ix=[],w=us.length;ds.forEach((d,j)=>us.forEach((u,i)=>{const q=at(u,d);p.push(q.x,q.y,q.z);t.push(u,d);uv.push(u/4,d/4);if(i&&j){const a=j*w+i;ix.push(a-w-1,a-w,a,a-w-1,a,a-1)}}));
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aT',new THREE.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({roughness:1,bumpMap:detail,bumpScale:5});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tD:{value:detail},uMud:{value:MUD},uP:{value:PLOTS},uR:{value:RAMPS.map(q=>V(q[1],q[0],q[2]))},uW:{value:V(TR.rain||0,TR.night||0,TR.river||0)}});
  s.vertexShader='attribute vec2 aT;varying vec2 vT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;');
  s.fragmentShader='varying vec2 vT;uniform sampler2D tD;uniform vec3 uMud[14];uniform float uP[64];uniform vec3 uR[4],uW;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  float u=vT.x,d=vT.y,au=abs(u);vec3 a=texture2D(tD,vT/2.7).rgb,b=texture2D(tD,vT/19.).rgb,c=texture2D(tD,vT/143.).rgb;
  float st=texture2D(tD,vec2(u/5.,d/70.)).g;
  vec3 tr=mix(vec3(.115,.066,.038),vec3(.33,.205,.118),clamp(b.g*.6+st*.55-.12,0.,1.))*(.6+.75*a.r);
  tr*=.86+.14*sin(u*7.+st*9.)*smoothstep(.12,.0,fwidth(u));
  float lk=smoothstep(.25,.6,a.g+a.r*.35),aa=fwidth(u)*.7;
  float ln=smoothstep(.09+aa,.05,abs(au-12.8));
  if(d<100.||d>${(L-110).toFixed(1)})ln=max(ln,smoothstep(.075+aa,.04,abs(fract((u+12.6)/4.2+.5)-.5)*4.2)*step(au,12.7));
  ln=max(ln,max(smoothstep(.26,.16,abs(d-1.7)),smoothstep(.4,.3,abs(d-${L.toFixed(1)})))*step(au,12.8));
  tr=mix(tr,vec3(.86,.82,.74),ln*lk*.92);
  for(int i=0;i<4;i++){vec2 q=vT-uR[i].xy;float w=uR[i].z-.5,in1=step(abs(q.x),w);tr=mix(tr,vec3(.40,.25,.14)*(.6+.75*a.r),in1*smoothstep(-5.,-3.5,q.y)*step(q.y,2.5)*.6);
   float ch=abs(fract((q.y-abs(q.x)*-.45)/1.5)-.5);ln=max(ln,in1*max(step(-4.2,q.y)*step(q.y,-.3)*smoothstep(.13,.08,ch)*.8,smoothstep(.16,.08,abs(q.y+.05))));}
  tr=mix(tr,vec3(.86,.82,.74),ln*lk*.92);
  float wet=0.;for(int i=0;i<14;i++){vec3 m=uMud[i];wet=max(wet,smoothstep(1.12,.72,length((vT-m.xy)*vec2(1.,.6))/m.z+(b.g-.5)*.5+(a.g-.5)*.2));}
  tr=mix(tr,vec3(.035,.022,.014)*(.7+.6*a.r),wet);
  vec3 gr=mix(vec3(.30,.215,.085),vec3(.13,.15,.04),smoothstep(.35,.75,b.g+c.b*.35-.1))*(.55+.8*a.r);
  float pi=floor((d+500.)/70.),dp=floor((au-26.)/62.),ty=uP[int(clamp(pi,0.,31.)*2.+step(0.,u))];
  if(dp>0.||pi<0.||pi>31.)ty=floor(fract(sin(pi*12.98+dp*78.2+step(0.,u)*37.7)*43758.5)*4.);
  float fr=smoothstep(.45,.05,fwidth(u)),fw=.5+.5*sin(u*7.2+b.g*1.5)*fr;vec3 fi;
  if(ty<.5)fi=mix(vec3(.028,.021,.017),vec3(.095,.068,.048),fw)*(.6+.8*a.r);
  else if(ty<1.5)fi=vec3(.10,.075,.04)*(.5+a.r);
  else if(ty<2.5)fi=mix(vec3(.07,.05,.03),mix(vec3(.09,.19,.03),vec3(.16,.26,.05),b.g),smoothstep(.3,.6,fw+a.r*.3-.1))*(.7+.5*a.r);
  else fi=mix(vec3(.17,.115,.06),vec3(.46,.34,.15),fw*.6+a.r*.4)*(.65+.5*a.g);
  vec2 e=vec2(fract((d+500.)/70.)*70.,fract((au-26.)/62.)*62.);float bd=min(min(e.x,70.-e.x),min(e.y,62.-e.y));
  fi=mix(gr,fi,smoothstep(.8,1.7,bd+(a.g-.5)));
  float ed=au+(b.g-.5)*2.4+(a.g-.5);vec3 col=mix(tr,gr,smoothstep(13.4,15.2,ed));col=mix(col,fi,smoothstep(25.,27.,ed));
  col*=.82+.36*c.g;if(d>${(L+70).toFixed(1)}||d<-45.)col=mix(col,tr,.75*step(au,40.));
  col=mix(col,vec3(.16,.12,.07)*(.6+.8*a.r),uW.z*smoothstep(-24.,-29.,u)*step(-100.,u));
  float pud=uW.x*smoothstep(.62,.8,c.g*.5+b.r*.5)*step(au,26.);col*=1.-.38*uW.x-.25*pud;wet=max(wet,max(pud,uW.x*.35));
  col*=mix(1.,.28+1.25*smoothstep(30.,3.,length(vec2(au-10.,(fract(d/44.)-.5)*44.))),uW.y);
  diffuseColor.rgb=col;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(1.,.32,wet*smoothstep(.75,.3,a.g));')};
 const o=new THREE.Mesh(g,m);o.receiveShadow=true;WORLD.add(o)}
function makeHills(){for(let l=0;l<3;l++){const R0=[950,1450,2050][l],Hm=[95,190,330][l],n=300,rows=9,p=[],c=[],ix=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){const th=i/n*PI*2,X=cos(th)*(4+l*2)+20*l+9,Y=sin(th)*(4+l*2)+7;let q=vn(X,Y)*.6+vn(X*2.7,Y*2.7)*.28+vn(X*7,Y*7)*.12;q=ss(.3,.52,q)*.75+.25*ss(.52,.68,q);// flat-topped Deccan basalt
  const f=j/rows,top=Hm*(.16+q),y=top*Math.pow(f,1.25)-12,r=R0-(1-f)*240+60*vn(X*9,f*3+Y*9);p.push(cos(th)*r,y,sin(th)*r);
  const band=.5+.5*sin(y*.23+2*vn(X*6,Y*6)),sh=.72+.56*vn(X*11,Y*11+f*1.5),k=C(0x6f6238).lerp(C(0x4d4431),band*.8).lerp(C(0x7c7a42),f>.9?.7:0).multiplyScalar(sh).lerp(HAZE.clone().lerp(C(0x8fa3b5),.45),[.25,.5,.7][l]);if(TR.night)k.multiplyScalar(.1);c.push(k.r,k.g,k.b);
  if(i&&j){const a=j*(n+1)+i,b=a-n-1;ix.push(b-1,b,a,b-1,a,a-1)}}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.position.set(0,0,-L/2);m.frustumCulled=false;WORLD.add(m)}}
const D=new THREE.Object3D,LOD=[],noFlip=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing','true'))};
function scatter(geo,mat,list,{shadow=true,tint,mid,far,hide=1e9,thin}={}){ // list:[pos,ry,scale]; bucketed along the track so the GPU can cull
 const bk={};for(const e of list)(bk[floor(-e[0].z/(mid?15:45))+(mid&&e[0].x>cx(-e[0].z)?.5:0)]??=[]).push(e);
 for(const k in bk){const m=new THREE.InstancedMesh(geo,mat,bk[k].length);if(thin)for(let i=bk[k].length-1;i>0;i--){const j=floor(h2(i,k*1)*(i+1));[bk[k][i],bk[k][j]]=[bk[k][j],bk[k][i]]}bk[k].forEach(([p,ry,s],i)=>{D.position.copy(p);D.rotation.set(0,ry,0);D.scale.setScalar(s);D.updateMatrix();m.setMatrixAt(i,D.matrix);if(tint)m.setColorAt(i,tint())});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();WORLD.add(m);if(far||thin||hide<1e9)LOD.push({m,geo,mid:mid||geo,far:far||geo,hide,shadow,thin,n:m.count})}}
// distant crowd and crops are thinned out; more so in split screen or when frames still run long at the lowest resolution
let slowPC=false;function lod(){const Q=split()?.55:slowPC?.7:1;for(const o of LOD){const b=o.m.boundingSphere,q=(b.center.distanceTo(cam.position)-b.radius)/Q;o.m.visible=q<o.hide;o.m.geometry=q>45?o.far:q>9?o.mid:o.geo;o.m.castShadow=o.shadow&&q<45;if(o.thin)o.m.count=Math.ceil(o.n*(q>230?.35:q>110?.6:1))}}
const leafTex=(cols,n,len)=>canvasTex(256,256,(x,w)=>{for(let i=0;i<n;i++){const a=rnd()*7,r=Math.sqrt(rnd())*88;x.save();x.translate(128+cos(a)*r,128+sin(a)*r);x.rotate(rnd()*7);x.fillStyle=pick(cols);x.beginPath();x.ellipse(0,0,len,len*.36,0,0,7);x.fill();x.restore()}});
function makeTree(kind){const W=new Kit,bark=[0x5b4632,0x4a3a2a,0x6d6152][kind],H=[3.1,2.5,3.4][kind],tips=[],lp=[],ln=[],lu=[],lc=[],li=[];
 W.rod(V(0,-.4,0),V(.1,H,.08),[.27,.17,.7][kind],[.18,.11,.48][kind],bark,9);
 const nb=[8,8,13][kind];for(let i=0;i<nb;i++){const a=i/nb*PI*2+rr(-.3,.3),e=[rr(.35,1.2),rr(.25,.55),rr(.2,1.1)][kind],l=[rr(2,3.1),rr(2.4,3.6),rr(3.4,5.6)][kind],m=V(cos(a)*cos(e)*l*.5,H+sin(e)*l*.5+.2,sin(a)*cos(e)*l*.5),t=V(cos(a)*cos(e)*l,H+sin(e)*l+.35,sin(a)*cos(e)*l);W.rod(V(.1,H-.25,.08),m,[.12,.075,.28][kind],.07,bark,6).rod(m,t,.07,.03,bark,5);tips.push(t,m.lerp(t,.55))}
 if(kind===2)for(let i=0;i<9;i++){const a=rr(0,7),r=rr(1.2,3.2);W.rod(V(cos(a)*r,H+.9,sin(a)*r),V(cos(a)*r*1.02,-.2,sin(a)*r),.04,.07,bark,5)}
 const ce=V(0,H+.4,0),dm=new THREE.Object3D;for(const t of tips)for(let q=0;q<[16,11,17][kind];q++){const sp=[1.15,.95,1.7][kind],c=t.clone().add(V(rr(-sp,sp),rr(-sp,sp)*[.8,.3,.7][kind],rr(-sp,sp))),s=rr(.55,.95)*[1,.85,1.35][kind];dm.rotation.set(rr(-1.1,1.1),rr(0,7),rr(-1,1));dm.updateMatrix();
  const n=c.clone().sub(ce).normalize().add(V(0,.45,0)).normalize(),b=lp.length/3,sh=rr(.6,1.15)*(.72+.28*ss(-.2,.8,n.y));for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=V(x*s,y*s,0).applyMatrix4(dm.matrix).add(c);lp.push(v.x,v.y,v.z);ln.push(n.x,n.y,n.z);lu.push((x+1)/2,(y+1)/2);lc.push(sh,sh,sh*.9)}li.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new THREE.BufferGeometry;for(const[k,a,s]of[['position',lp,3],['normal',ln,3],['uv',lu,2],['color',lc,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));g.setIndex(li);
 return[W.geo(),g,new THREE.MeshStandardMaterial({map:leafTex([['#5f7f2c','#7a9638','#4a6a24','#8ba545'],['#7d8f45','#95a55a','#69793a'],['#3f6428','#557a30','#33551f','#6f8f3d']][kind],[170,230,120][kind],[13,8,19][kind]),alphaTest:.45,side:THREE.DoubleSide,vertexColors:true,roughness:.85,onBeforeCompile:s=>{noFlip(s);s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat wq=uT*1.3+instanceMatrix[3].x*.2;transformed.xz+=vec2(sin(wq+position.y),cos(wq*.8+position.x))*.05+sin(uT*4.+position.x*5.+position.z*4.)*.014;')}})]}
function cards(tex,w,h,n){const g=mergeGeometries(Array.from({length:n},(_,i)=>new THREE.PlaneGeometry(w,h).translate(0,h/2,0).rotateY(i/n*PI)));const a=g.attributes.normal;for(let i=0;i<a.count;i++)a.setXYZ(i,-.25,.93,.25);
 const m=new THREE.MeshStandardMaterial({map:tex,alphaTest:.4,side:THREE.DoubleSide,roughness:.9});m.onBeforeCompile=s=>{noFlip(s);s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*1.8+instanceMatrix[3].x+instanceMatrix[3].z)*.05*position.y;')};return[g,m]}
const blades=(cols,n,lean)=>canvasTex(256,256,(x)=>{for(let i=0;i<n;i++){const b=rr(20,236),h=rr(90,240),k=rr(-lean,lean);x.strokeStyle=pick(cols);x.lineWidth=rr(3,8);x.lineCap='round';x.beginPath();x.moveTo(b,256);x.quadraticCurveTo(b+k*.2,256-h*.7,clamp(b+k,4,252),256-h);x.stroke()}});
const caneTex=()=>canvasTex(256,512,x=>{for(let i=0;i<9;i++){const b=22+i*26+rr(-8,8);x.strokeStyle=pick(['#8a8a3c','#7b6a3c','#9a9a4a']);x.lineWidth=9;x.beginPath();x.moveTo(b,512);x.lineTo(b+rr(-10,10),150);x.stroke()}
 for(let i=0;i<95;i++){const b=rr(15,241),y=rr(90,460),k=rr(-85,85);x.strokeStyle=pick(['#5f8a2c','#7aa23a','#4c7324','#9ab050','#b3a65a']);x.lineWidth=rr(4,9);x.beginPath();x.moveTo(b,y);x.quadraticCurveTo(b+k*.35,y-rr(50,95),clamp(b+k,4,252),y-rr(-15,60));x.stroke()}});
const tileTex=()=>{const t=canvasTex(256,256,(x)=>{x.fillStyle='#6a2c18';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const g=x.createLinearGradient(i*32,0,i*32+32,0),k=rr(-14,14);g.addColorStop(0,`rgb(${120+k},${52+k},${30+k})`);g.addColorStop(.45,`rgb(${196+k},${98+k},${58+k})`);g.addColorStop(1,`rgb(${104+k},${44+k},${26+k})`);x.fillStyle=g;x.beginPath();x.roundRect(i*32+1,j*32-6,30,34,[0,0,10,10]);x.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const banner=(w,h,bg,fg,lines)=>new THREE.MeshStandardMaterial({roughness:.9,map:canvasTex(1024,1024*h/w|0,(x,W,Hh)=>{const g=x.createLinearGradient(0,0,0,Hh);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);x.fillStyle=g;x.fillRect(0,0,W,Hh);x.strokeStyle='#ffd34d';x.lineWidth=10;x.strokeRect(12,12,W-24,Hh-24);x.textAlign='center';x.textBaseline='middle';lines.forEach(([t,s,y],i)=>{x.font=`700 ${s*Hh}px Khand,Mukta,"Noto Sans Devanagari",sans-serif`;x.lineJoin='round';x.lineWidth=s*Hh*.16;x.strokeStyle='#5a0a2a';if(!i)x.strokeText(t,W/2,y*Hh,W-70);x.fillStyle=i?'#fff':fg;x.fillText(t,W/2,y*Hh,W-70)})})});

// river, floodlight poles, rain
const glowTex=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.2,'#ffe9b8cc');g.addColorStop(.5,'#ffc86a33');g.addColorStop(1,'#ffb04000');x.fillStyle=g;x.fillRect(0,0,64,64)});
function extras(){
 if(TR.river){const p=[],n=[],uv=[],ix=[];let k=0;for(let d=-700;d<L+900;d+=8){const y=trackH(d)-1.5;for(const u of[-24,-99]){p.push(cx(d)+u,y,-d);n.push(0,1,0);uv.push(u/9,d/9)}if(k){ix.push(k-2,k,k-1,k-1,k,k+1)}k+=2}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const m=new THREE.MeshStandardMaterial({color:0x3f5f5c,roughness:.12,metalness:.35,side:THREE.DoubleSide,envMapIntensity:1.6});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader='varying vec3 vW;uniform float uT;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','vec2 q=vW.xz;float k=smoothstep(140.,10.,length(vViewPosition));normal=normalize(normal+k*.07*vec3(sin(q.x*1.7+q.y*.6+uT*1.3)+sin(q.y*3.1-uT*2.),0.,sin(q.y*1.3-q.x*.8+uT)+sin(q.x*2.9+uT*1.7)));')};
  const w=new THREE.Mesh(g,m);w.receiveShadow=true;w.frustumCulled=false;WORLD.add(w)}
 if(TR.night){const K=new Kit,P=[];for(let d=-22;d<L+90;d+=44)for(const s of[-1,1]){const p=at(s*16.1,d),t=p.clone().add(V(-s*1.1,8.6,0));K.rod(p,p.clone().add(V(0,8.4,0)),.1,.07,0x8b9096,7).rod(p.clone().add(V(0,8.3,0)),t,.05,.05,0x8b9096,5);P.push(t.x,t.y-.15,t.z)}WORLD.add(K.mesh());
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const q=(size,op,c)=>{const o=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,size,color:C(c).multiplyScalar(1.6),opacity:op,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));o.frustumCulled=false;WORLD.add(o)};q(1.7,1,0xffffff);q(7,.4,0xffd694)}
 if(TR.rain){const n=1500,p=[],e=[];for(let i=0;i<n;i++){const a=[rr(0,34),rr(0,18),rr(0,34)];p.push(...a,...a);e.push(0,1)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,1));
  const o=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:uT},vertexShader:'attribute float e;uniform float t;varying float a;void main(){vec3 b=vec3(34.,18.,34.),q=position+vec3(t*2.,-t*17.,0.);q=mod(q-cameraPosition,b)-b*.5+cameraPosition+e*vec3(-.07,.6,0.);vec4 m=viewMatrix*vec4(q,1.);a=smoothstep(.8,3.,-m.z)*smoothstep(17.,9.,-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.8,.87,.92,.34*a);}'}));o.frustumCulled=false;WORLD.add(o)}}
let FK;
function makeWorld(){
 makeGround();makeHills();extras();
 // trees, crops, grass
 const T=[0,1,2].map(makeTree),tl=[[],[],[]];
 const clear=(u,d)=>!(TR.river&&u<-25&&u>-97)&&!(d>L-20&&d<L+260&&abs(u)<95)&&!(d>-70&&d<40&&abs(u)<34);
 for(let i=0;i<360;i++){const d=rr(-300,L+500),s=rnd()<.5?-1:1,u=s*(i<130?rr(21,30):Math.pow(rnd(),1.6)*330+40);if(clear(u,d))tl[rnd()<.5?0:rnd()<.75?1:2][`push`]([at(u,d),rr(0,7),rr(.8,1.45)])}
 for(const[u,d]of[[-27,-12],[30,8],[-30,L+30],[33,L+55],[-24,L+128],[27,L+135]])tl[2].push([at(u,d),rr(0,7),1.25]);
 T.forEach(([w,l,m],i)=>{scatter(w,MAT,tl[i]);scatter(l,m,tl[i])});
 const cane=[],[cg,cm]=cards(caneTex(),1.9,3.1,2),gl=[],[gg,gm]=cards(blades(['#b79a4c','#cdb468','#8f8a3c','#a08a40','#6f7f30'],70,60),.8,.6,2);
 for(let d=-130;d<L-30;d+=1.25)for(const s of[-1,1])if(plotAt(s,d)===1&&(d+500)%70>2&&(d+500)%70<68)for(let r=0;r<7;r++)if(clear(s*30,d))cane.push([at(s*(27.5+r*1.5+rr(-.4,.4)),d+rr(-.5,.5)),rr(0,3),rr(.85,1.15)]);
 for(let i=0;i<9000;i++){const s=rnd()<.5?-1:1,d=rr(-60,L+75);gl.push([at(s*(14.6+Math.pow(rnd(),1.5)*11),d),rr(0,3),rr(.45,1.3)])}
 scatter(cg,cm,cane,{thin:1});scatter(gg,gm,gl,{shadow:false,hide:130,thin:1});
 // crowd on the banks
 const dens=d=>max(ss(-35,-10,d)*(1-ss(70,130,d)),.95*ss(L-190,L-120,d)*(1-ss(L+75,L+85,d)),...[270,480,700,840].map(c=>.6*exp(-(((d-c)/22)**2)))),fl=[[],[],[]];
 for(let d=-35;d<L+85;d+=.8)for(const s of[-1,1])for(let r=0;r<5;r++)if(rnd()<dens(d)*(.72-r*.1)){const u=s*(16.4+r*1.05+rr(-.3,.3)),dd=d+rr(-.35,.35);fl[rnd()<.5?0:rnd()<.62?1:2].push([at(u,dd),s*PI/2+rr(-.5,.5),rr(.94,1.08)])}
 for(let u=-22;u<22;u+=.8)for(let r=0;r<3;r++)if(rnd()<.7)fl[rnd()*3|0].push([at(u+rr(-.3,.3),L+88+r*1.1),PI+rr(-.4,.4),rr(.94,1.08)]);
 const shirts=[0xf3efe4,0xf3efe4,0xe8e3d6,0xe59ac0,0xd4145f,0x3d6fb0,0xe8b52c,0x7aa6c9,0x3f7d4a,0xc9702c,0x9c4a8a,0xb8c4c9].map(C);
 FK??=[0,1,2].map(i=>[folk(i,.034,.0105),folk(i,.052),folk(i,.088)]);const people=l=>l.forEach((q,i)=>scatter(FK[i][0],folkMat,q,{tint:()=>pick(shirts),mid:FK[i][1],far:FK[i][2],thin:1}));people(fl);
 // barricade
 const K=new Kit,bam=0xb79455;for(const s of[-1,1])for(let d=-40;d<L+84;d+=4){const p=at(s*15.3,d),q=at(s*15.3,d+4),y=V(0,1.15,0),m=V(0,.6,0);K.rod(p.clone().add(V(0,-.2,0)),p.clone().add(V(0,1.3,0)),.045,.035,bam,5);if(dens(d)>.15){K.rod(p.clone().add(y),q.clone().add(y),.03,.03,bam,5);K.rod(p.clone().add(m),q.clone().add(m),.026,.026,bam,5)}else K.rod(p.clone().add(y),q.clone().add(y),.012,.012,(d/4&1)?0xe8dfcc:0xd4145f,4)}
 // power line
 for(let d=-100;d<L+60;d+=45){const p=at(36,d),q=at(36,d+45);K.rod(p,p.clone().add(V(0,8,0)),.13,.09,0x9a958c,7).rod(p.clone().add(V(-.9,7.5,0)),p.clone().add(V(.9,7.5,0)),.05,.05,0x77736c,5);for(const x of[-.8,0,.8]){const a=p.clone().add(V(x,7.6,0)),b=q.clone().add(V(x,7.6,0));K.tube([a,a.clone().lerp(b,.5).add(V(0,-.9,0)),b],.028,.028,0x3a3a3a,4)}}
 // village
 const Rf=new Kit(true),wall=[0xe9dcc0,0xd8b98a,0xb7d0cf,0xe6c0a8,0xf0e6cf,0xa9b9d6];
 const house=(u,d,ry,w,l,h)=>{const p=at(u,d),c=pick(wall),M=new THREE.Matrix4().makeRotationY(ry).setPosition(p),t=(g,m)=>[g,m],lo=new Kit;lo.box(w+.5,.7,l+.5,0,.1,0,0x5d5148).box(w,h,l,0,h/2+.4,0,c).box(1.05,2.05,.12,0,1.45,l/2+.02,0x35543f).box(.9,.85,.12,w*.3,1.95,l/2+.02,0x2c4a6e).box(.9,.85,.12,-w*.3,1.95,l/2+.02,0x2c4a6e).box(w*.98,.5,1.2,0,.25,l/2+.7,0x7a6656);
  for(const s of[-1,1])lo.add(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(s>0?[w/2,h+.4,-l/2,w/2,h+.4+l*.3,0,w/2,h+.4,l/2]:[-w/2,h+.4,l/2,-w/2,h+.4+l*.3,0,-w/2,h+.4,-l/2],3)).setAttribute('normal',new THREE.Float32BufferAttribute([s,0,0,s,0,0,s,0,0],3)).setAttribute('uv',new THREE.Float32BufferAttribute(6,2)),c);
  for(const g of lo.g)K.g.push(g.applyMatrix4(M));
  const sl=hypot(l/2+.7,(l/2+.7)*.6);for(const s of[-1,1]){const g=new THREE.PlaneGeometry(w+.9,sl);const v=g.attributes.uv;for(let i=0;i<4;i++)v.setXY(i,v.getX(i)*(w+.9)/1.8,v.getY(i)*sl/1.8);g.rotateX(-PI/2+s*atan(.6)).translate(0,h+.44+l*.3-sl*.5*sin(atan(.6)),s*(l/2+.7)/2);if(s<0){}Rf.add(g,0xffffff,M)}};
 for(let i=0;i<34;i++){const s=i%2?-1:1;house(s*rr(44,92),L+rr(-10,215),s*-PI/2+rr(-.3,.3),rr(6,9),rr(5,6.5),rr(2.7,3.4))}
 for(const[u,d]of[[62,330],[-66,350],[-58,610],[70,640],[58,900]])for(let j=0;j<2;j++)house(u+j*2,d+j*13,(u>0?-1:1)*PI/2,7,5.5,2.9);
 const roof=Rf.mesh(new THREE.MeshStandardMaterial({map:tileTex(),side:THREE.DoubleSide,roughness:.85}));WORLD.add(roof);
 // temple straight ahead of the finish
 {const p=at(0,L+165),b=(w,h,d,x,y,z,c)=>K.box(w,h,d,p.x+x,p.y+y,p.z+z,c);b(20,1.4,24,0,.4,2,0x8b8378);b(17,.5,20,0,1.3,2,0xa79d8f);b(8,5,8,0,4,-3,0xf4ead6);b(8.6,.5,8.6,0,6.6,-3,0xff7a12);
  for(let i=0;i<13;i++){const w=7.4*Math.pow(1-i/15,.75);b(w,.95,w,0,7.2+i*.9,-3,i%2?0xf7efe0:0xf0a03a);b(w*.42,.98,w+.5,0,7.2+i*.9,-3,0xf7efe0);b(w+.5,.98,w*.42,0,7.2+i*.9,-3,0xf7efe0);b(w+.24,.16,w+.24,0,6.75+i*.9,-3,0xc23a2a)}
  K.ball(p.x,p.y+19.3,p.z-3,1.5,0xf0a03a,.5,18).ball(p.x,p.y+20.3,p.z-3,.6,0xe0b040,1,12).rod(V(p.x,p.y+20.5,p.z-3),V(p.x,p.y+21.9,p.z-3),.25,.02,0xe0b040);
  for(const x of[-4,-1.6,1.6,4])for(const z of[2.6,6,9.4]){K.rod(V(p.x+x,p.y+1.5,p.z+z),V(p.x+x,p.y+5,p.z+z),.28,.24,0xf4ead6,10);b(.8,.3,.8,x,4.9,z,0xff7a12)}b(10,.5,9.2,0,5.3,6,0xf7efe0);b(10.5,.25,9.7,0,5.65,6,0xc23a2a);b(7,1,6.4,0,6.1,6,0xf0a03a);b(4.6,.9,4,0,7,6,0xf7efe0);b(2.4,3.2,.2,0,3.1,1.1,0x5a2a18)
  for(const s of[-1,1]){const x=p.x+s*8,z=p.z+11;K.rod(V(x,p.y+1,z),V(x,p.y+7,z),.6,.3,0xdcd0bd,10);for(let i=0;i<5;i++)K.add(new THREE.TorusGeometry(.75-i*.07,.09,5,14).rotateX(PI/2),0xdcd0bd,new THREE.Matrix4().setPosition(x,p.y+2+i,z))}} // deepmala lamp towers
 // haystacks, well, tractors with trolleys, water tank
 for(let i=0;i<26;i++){const u=(i%2?-1:1)*rr(33,60),d=rr(0,L-30),p=at(u,d),r=rr(1.5,2.3);if(plotAt(u,d)!==1)K.add(new THREE.LatheGeometry([[0,3.4],[.35,3],[.9,2.1],[1,1.2],[.85,0]].reverse().map(([x,y])=>new THREE.Vector2(x*r,y)),14),pick([0xc9a552,0xd6b766,0xb8934a]),new THREE.Matrix4().setPosition(p.x,p.y-.1,p.z))}
 for(const[u,d,c]of[[27,20,0xc4202a],[-27,60,0x2456a8],[26,L-60,0x2456a8],[-27,L-95,0xc4202a],[28,480,0xc4202a],[-27,705,0x2f7d3a],[27,L-125,0x2f7d3a]]){const p=at(u,d),k=new Kit;
  k.box(.75,.75,1.7,0,1.25,-1.2,c).box(.8,.12,1.75,0,1.68,-1.2,c).box(1.5,.12,.9,0,1.5,.55,c).box(.5,.5,.5,0,1.5,.5,0x222222).box(.7,.6,.08,0,1.25,-2.08,0x222222).rod(V(.25,1.7,-1.5),V(.25,2.5,-1.5),.04,.04,0x222222);
  for(const s of[-1,1]){k.rod(V(s*.62,.78,.6),V(s*.98,.78,.6),.78,.78,0x1b1b1b,20).rod(V(s*.6,.78,.6),V(s*1,.78,.6),.4,.4,0xd8a020,12).rod(V(s*.5,.45,-1.7),V(s*.75,.45,-1.7),.45,.45,0x1b1b1b,16).rod(V(s*.7,.5,4.2),V(s*1,.5,4.2),.5,.5,0x1b1b1b,16);k.box(.07,.6,3.4,s*1.05,1.45,4,c).rod(V(s*.65,1.5,.95),V(s*.65,2.9,.95),.03,.03,0x333333)}k.box(2.1,.12,3.4,0,1.1,4,0x5a4a3a).box(2.1,.6,.07,0,1.45,2.3,c).box(2.1,.6,.07,0,1.45,5.7,c).box(1.6,.08,1.5,0,2.95,.4,0xff7a12).box(.1,.1,1.4,0,.75,1.8,0x333333);
  const M=new THREE.Matrix4().makeRotationY(rr(-.2,.2)).setPosition(p);for(const g of k.g)K.g.push(g.applyMatrix4(M))}
 {const p=at(-70,L+40);for(const x of[-2,2])for(const z of[-2,2])K.rod(V(p.x+x,p.y,p.z+z),V(p.x+x*.8,p.y+12,p.z+z*.8),.25,.2,0xc8c2b6);K.rod(V(p.x,p.y+12,p.z),V(p.x,p.y+15.5,p.z),3.2,3.2,0xd8d2c6,20).rod(V(p.x,p.y+15.5,p.z),V(p.x,p.y+16.6,p.z),3.3,.4,0x7f9fb5,20);
  const w=at(-40,190);K.add(new THREE.CylinderGeometry(2,2.1,1,20,1,true),0x6e675d,new THREE.Matrix4().setPosition(w.x,w.y+.4,w.z)).add(new THREE.TorusGeometry(2,.18,6,24).rotateX(PI/2),0x8d8477,new THREE.Matrix4().setPosition(w.x,w.y+.9,w.z))}
 // gates and pavilion
 const gate=(d,mat)=>{const p=at(0,d),y=trackH(d);for(const s of[-1,1])for(const o of[0,.7]){const x=p.x+s*(14.6+o);K.rod(V(x,y-.5,p.z),V(x,y+8.4,p.z),.13,.11,0xb79455);for(let i=0;i<9;i++)K.rod(V(x,y+i*.9,p.z),V(x,y+i*.9+.45,p.z),.15,.15,i%2?0xd4145f:0xff7a12)}
  for(const k of[0,PI]){const m=new THREE.Mesh(new THREE.PlaneGeometry(29,3),mat);m.position.set(p.x,y+6.9,p.z+(k?-.06:.06));m.rotation.y=k;m.castShadow=!k;WORLD.add(m)}
  for(let i=0;i<58;i++){const x=p.x-14.5+i*.5;K.ball(x,y+5.3-.35*abs(sin(i*PI/8)),p.z,.13,i%2?0xffa200:0xff6a00,1,6)}}; // marigold garland
 gate(6,banner(29,3,['#ff8a1e','#e2550a'],'#fff6d8',[['भव्य बैलगाडा शर्यत',.6,.42],[TR.mr+' · START',.24,.82]]));gate(L,banner(29,3,['#d4145f','#8d0b45'],'#ffe27a',[['विजय रेषा',.6,.42],['FINISH · यळकोट यळकोट जय मल्हार',.23,.82]]));
 for(const[u,d]of[[24,-14],[-25,L-32]]){const p=at(u,d),s=Math.sign(u);K.box(6,1,16,p.x,p.y+.4,p.z,0x7a5a3c).box(6.1,.7,16.1,p.x,p.y+.45,p.z,0xd4145f);for(const x of[-3,3])for(const z of[-8,-2.7,2.7,8])K.rod(V(p.x+x,p.y,p.z+z),V(p.x+x,p.y+5,p.z+z),.07,.07,0xe8dfcc);
  for(let i=0;i<8;i++)K.box(6.6,.12,2.02,p.x,p.y+5.05+.22*(i%2),p.z-7+i*2,i%2?0xcdb7e6:0xf5eefa);for(let i=0;i<17;i++)K.add(new THREE.CircleGeometry(.5,10,PI,PI),i%2?0xff7a12:0xffffff,new THREE.Matrix4().makeRotationY(-s*PI/2).setPosition(p.x-s*3.3,p.y+5,p.z-8+i));
  const m=new THREE.Mesh(new THREE.PlaneGeometry(15,3.2),banner(15,3.2,['#5b2a86','#d4145f'],'#ffe27a',[['महाराष्ट्राची शान',.42,.36],['ग्रामदैवत यात्रा उत्सव',.26,.76]]));m.position.set(p.x+s*2.9,p.y+3,p.z);m.rotation.y=-s*PI/2;WORLD.add(m);
  const l=[[],[],[]];for(let i=0;i<20;i++)l[i%3].push([V(p.x-s*rr(-1.5,2.2),p.y+.9,p.z+rr(-7,7)),s*PI/2,1]);people(l)}
 // saffron swallow-tail flags
 const sh=new THREE.PlaneGeometry(1.7,1.05,10,2),sp=sh.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i)+.85,y=sp.getY(i);sp.setXY(i,abs(y)<.1?x*.62:x,y*(1-x*.22))}
 const fm=new THREE.MeshStandardMaterial({color:0xff6a0a,side:THREE.DoubleSide,roughness:.8});fm.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat q=uT*7.+instanceMatrix[3].z;transformed.z+=sin(position.x*4.-q)*.16*position.x;transformed.y+=sin(position.x*3.-q)*.06*position.x;')};
 const fg=[];const flag=(p,h,s=1)=>{K.rod(p,p.clone().add(V(0,h,0)),.045,.03,bam,5);fg.push([p.clone().add(V(.03,h-.55*s,0)),rr(-.5,.1),s])};
 for(let d=-30;d<L+80;d+=dens(d)>.3?9:27)for(const s of[-1,1])flag(at(s*15.5,d),rr(3.6,4.6));{const p=at(0,L+165);flag(V(p.x,p.y+21,p.z-3),4,1.8)}
 scatter(sh,fm,fg);
 const w=K.mesh();w.frustumCulled=false;WORLD.add(w)}

/* ---------- dust, clods, gulal ---------- */
const PN=1800,pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),ps=new Float32Array(PN),pv=[];for(let i=0;i<PN;i++)pv.push({t:9,l:1,v:V(),s:1,a:0});let pi=0;
const pg=new THREE.BufferGeometry;pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('aC',new THREE.BufferAttribute(pc,4));pg.setAttribute('aS',new THREE.BufferAttribute(ps,1));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1}},vertexShader:'attribute vec4 aC;attribute float aS;varying vec4 c;uniform float k;void main(){c=aC;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;c.a*=smoothstep(1.,7.,-m.z);gl_PointSize=min(aS*k/-m.z,420.);}',
 fragmentShader:'varying vec4 c;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;float a=c.a*smoothstep(1.,.1,r);if(a<.01)discard;gl_FragColor=vec4(c.rgb*(1.1-p.y*.35),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;S.add(pts);
function puff(x,y,z,vx,vy,vz,s,l,a,c,g=0){const o=pv[pi],i=pi;pi=(pi+1)%PN;o.t=0;o.l=l;o.v.set(vx,vy,vz);o.s=s;o.a=a;o.g=g;pp.set([x,y,z],i*3);pc.set([c.r,c.g,c.b,a],i*4)}
const DUST=C(0xc09a70),CLOD=C(0x3a2417),GUL=[0xe01a72,0xd4145f,0xe01a72,0xff7a1e].map(C);
function stepDust(dt){for(let i=0;i<PN;i++){const o=pv[i];if(o.t>=o.l){ps[i]=0;continue}o.t+=dt;const f=o.t/o.l,dr=exp(-dt*(o.g?.3:1.6));o.v.x*=dr;o.v.z*=dr;o.v.y=o.v.y*dr-o.g*dt;pp[i*3]+=o.v.x*dt;pp[i*3+1]+=o.v.y*dt;pp[i*3+2]+=o.v.z*dt;ps[i]=o.g?o.s:o.s*(.5+2*Math.sqrt(f));pc[i*4+3]=o.a*(1-f)*min(1,f*8+.2)}for(const k in pg.attributes)pg.attributes[k].needsUpdate=true}
const SPARK=[0xffd45a,0xff4a8a,0x6affa0,0xff8a2a,0x7ac8ff].map(c=>C(c).multiplyScalar(2.2));
const gulal=(p,n=26)=>{const c=pick(GUL);for(let i=0;i<n;i++)puff(p.x+rr(-.3,.3),p.y+2,p.z+rr(-.3,.3),rr(-3,3),rr(2,6),rr(-3,3),rr(.5,1.1),rr(1.2,2.4),.5,c)};

/* ---------- sound (all synthesised) ---------- */
let A=null,master,crowdG,rollG,rainG,noise,muted=false,beat=0,bi=0;
function initAudio(){if(A)return A.resume();try{A=new AudioContext}catch{return}master=A.createGain();master.gain.value=muted?0:.8;master.connect(A.destination);
 noise=A.createBuffer(1,A.sampleRate*3,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const loop=(f,q,type)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(master);s.start(0,Math.random()*2);return g};
 crowdG=A.createGain();crowdG.gain.value=0;crowdG.connect(master);for(const[f,q]of[[520,2.5],[900,3],[1500,4]]){const g=loop(f,q,'bandpass');g.disconnect();g.gain.value=.5;g.connect(crowdG);const o=A.createOscillator(),k=A.createGain();o.frequency.value=rr(.3,1.1);k.gain.value=.25;o.connect(k).connect(g.gain);o.start()}
 rollG=loop(130,.7,'lowpass');rainG=loop(3400,.4,'bandpass')}
function hit(f,q,v,l,t=0,type='bandpass'){if(!A)return;const n=A.currentTime+t,s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+l);s.connect(b).connect(g).connect(master);s.start(n,Math.random()*2,l+.02)}
function tone(f1,f2,v,l,t=0,type='sine'){if(!A)return;const n=A.currentTime+t,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f1,n);o.frequency.exponentialRampToValueAtTime(f2,n+l);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+l);o.connect(g).connect(master);o.start(n);o.stop(n+l)}
function voice(){if(!A)return;const n=A.currentTime,o=A.createOscillator(),tr=A.createOscillator(),tg=A.createGain(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(170,n);o.frequency.linearRampToValueAtTime(265,n+.18);o.frequency.linearRampToValueAtTime(190,n+.6);tr.frequency.value=27;tg.gain.value=.12;tr.connect(tg).connect(g.gain);g.gain.setValueAtTime(.01,n);g.gain.linearRampToValueAtTime(.3,n+.06);g.gain.linearRampToValueAtTime(0.001,n+.62);for(const[f,q]of[[650,6],[1150,8],[2500,9]]){const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;o.connect(b).connect(g)}g.connect(master);o.start(n);tr.start(n);o.stop(n+.65);tr.stop(n+.65);tg.gain.setValueAtTime(0,n+.55)}
let heat=0; // 0 calm, 1 frenzy: tempo rises and the halgi rolls come in
function dhol(vol){if(!A||vol<.02)return;const now=A.currentTime;if(beat<now-.2)beat=now+.05;while(beat<now+.15){const s=bi++%16,t=max(0,beat-now),q=lerp(.122,.08,heat);if('x..x..x.x..x.xx.'[s]==='x')tone(120,52,.6*vol,.24,t);if('.xx.xxx..xx.x.xx'[s]==='x')hit(2100,1.4,.25*vol,.055,t);
 if(heat>.15&&'x.xxx.x.x.xxx.xx'[s]==='x'){tone(520,430,.16*vol*heat,.07,t,'triangle');hit(1250,3,.3*vol*heat,.05,t)}if(heat>.6&&(bi>>4)%2&&s>11)for(const k of[0,.5])hit(2900,2,.22*vol,.03,t+k*q);beat+=q}}

/* ---------- things on the course ---------- */
function goatGeo(c){const m=(a)=>mir(a);return sculpt([P([0,.56,-.2],[0,.57,.24],.135,.15,'','b',.06,.85),P([0,.62,-.24],[0,.82,-.4],.085,.06,'','b',.06),P([0,.86,-.42],[0,.77,-.6],.062,.036,'','b',.03),P([0,.74,-.56],[0,.66,-.55],.014,.006,'','d',.02),...m(P([.05,.87,-.41],[.15,.8,-.39],.022,.016,'','b',.02,1,.5)),...m(P([.03,.91,-.4],[.05,1.06,-.31],.016,.006,'','horn',.01)),...m(P([.045,.835,-.51],[.047,.835,-.51],.012,.012,'','eye',.002)),P([0,.66,.36],[0,.76,.44],.026,.012,'','b',.03),
 ...m(P([.08,.5,-.2],[.08,.4,-.2],.055,.035,'','b',.04)),...m(P([.08,.52,.24],[.085,.4,.27],.075,.04,'','b',.05))],.019,null,(k,x,y,z)=>k==='horn'?C(0x3c332a):k==='eye'?C(0x0a0605):C([0x2a211c,0x6b4226,0xe6dccb,0x3a2a20][c]).lerp(C(0xefe6d6),c%2&&vn(x*7+3,z*7+y*3)>.55?.85:0))}
const HALO=new THREE.RingGeometry(.62,.78,32).rotateX(-PI/2),HMAT=new THREE.MeshBasicMaterial({color:C(0xffc832).multiplyScalar(1.8),transparent:true,opacity:.75,side:THREE.DoubleSide});
let IG;
function itemGeos(){const gul=new Kit,hay=new Kit,pot=new Kit,arch=new Kit;
 gul.add(new THREE.CircleGeometry(.5,9).rotateX(-PI/2).scale(1.25,1,.8),0x3f8a2e,new THREE.Matrix4().setPosition(0,.02,0));for(const[x,y,z,q]of[[-.2,.16,0,.2],[.2,.16,.05,1],[0,.16,-.24,.5],[0,.43,-.03,.8]])gul.add(new THREE.CylinderGeometry(.13,.19,.26,12),0xf0a21c,new THREE.Matrix4().makeRotationY(q).setPosition(x,y,z));
 hay.add(new THREE.CylinderGeometry(.62,.62,1.25,18).rotateZ(PI/2),0xd2ad55);for(const x of[-.35,0,.35])hay.add(new THREE.TorusGeometry(.625,.022,5,20).rotateY(PI/2),0x8a6a2a,new THREE.Matrix4().setPosition(x,0,0));
 const lathe=[[.02,0],[.2,.02],[.32,.16],[.33,.3],[.22,.44],[.14,.5],[.19,.56],[.17,.57]].map(p=>new THREE.Vector2(...p));pot.add(new THREE.LatheGeometry(lathe,16),0xb2532a).add(new THREE.LatheGeometry(lathe,16).scale(.75,.75,.75),0xc4683a,new THREE.Matrix4().setPosition(0,.56,0)).add(new THREE.TorusGeometry(.325,.012,5,20).rotateX(PI/2),0xf3e6d0,new THREE.Matrix4().setPosition(0,.24,0));
 for(const s of[-1,1]){arch.rod(V(s*2.5,-.2,0),V(s*2.5,2.6,0),.06,.05,0xb79455,7);for(let i=0;i<13;i++)arch.ball(s*2.5,.15+i*.2,0,.11,i%2?0xffa200:0xff5a00,.8,7)}
 for(let i=0;i<=34;i++){const a=i/34*PI;arch.ball(cos(a)*2.5,2.6+sin(a)*1.25,0,.15,[0xffa200,0xff5a00,0xffd21a][i%3],1,7);if(i%4===2)for(let j=1;j<4;j++)arch.ball(cos(a)*2.5,2.6+sin(a)*1.25-j*.17,0,.075,j%2?0xf5efe0:0xd4145f,1,6)}
 const G={gul:gul.geo(),hay:hay.geo(),pot:pot.geo(),arch:arch.geo()},goats=[0,1,2,3].map(goatGeo),leg=new Kit;leg.rod(V(0,.03,0),V(0,-.33,.01),.034,.02,0x4a3526,6).rod(V(0,-.33,.01),V(0,-.4,0),.026,.03,0x17110d,6);return{G,goats,lg:leg.geo()}}
function makeItems(){const{G,goats,lg}=IG??=itemGeos();
 for(const o of ITEMS){const m=o.m=o.t==='goat'?new THREE.Mesh(goats[o.col],skinMat):new THREE.Mesh(G[o.t],MAT);m.castShadow=m.receiveShadow=true;m.rotation.order='YXZ';m.scale.setScalar({gul:1.7,pot:1.45,hay:1.15,goat:1.2,arch:1}[o.t]);if(o.t==='gul'){const h=new THREE.Mesh(HALO,HMAT);h.position.y=.02;m.add(h)}if(o.t==='goat')m.legs=[[-.08,-.2],[.08,-.2],[-.085,.27],[.085,.27]].map(([x,z])=>{const l=new THREE.Mesh(lg,MAT);l.castShadow=true;l.position.set(x,.4,z);m.add(l);return l});WORLD.add(m)}}
const freshItems=()=>{for(const o of ITEMS)Object.assign(o,{hit:0,t0:0,u:o.u0,spin:0})};
// a cart reaches an item: same rules for you and the rivals
function collect(c,o){const mine=hum(c),toast=t=>toastTo(t,c.i),p=o.m?.position;o.hit=clock||.01;o.by=c.v;
 if(o.t==='gul'){c.st=min(100,c.st+18);c.tired=false;if(mine){toast('गूळ! Stamina up');say('gul');tone(660,660,.16,.12);tone(990,990,.16,.2,.09)}}
 else if(o.t==='arch'){o.hit=0;if(clock-(c.arc||-9)<3)return;c.arc=clock;c.boost=max(c.boost,2.2);c.arm=1;c.sv=0;if(!AUTO&&p){for(let i=0;i<46;i++)puff(p.x+rr(-2.3,2.3),p.y+rr(1,3.8),p.z,rr(-2,2),rr(0,3),rr(-6,1),rr(.06,.13),rr(1,2),1,pick(PETAL),3);if(mine){toast('Flower arch! Free burst');say('arch');gulal(p,16);for(const[i,f]of[523,659,784].entries())tone(f,f,.14,.22,i*.07)}}}
 else if(o.t==='hay'){c.v*=.62+.05*c.ctl;c.jolt=1;if(mine){toast('Hay bale!');say('hay');hit(240,.8,.7,.2)}if(!AUTO&&p)for(let i=0;i<22;i++)puff(p.x,p.y+.4,p.z,rr(-3,3),rr(1,4),rr(-6,0),rr(.06,.14),rr(.6,1.3),1,STRAW,6)}
 else if(o.t==='pot'){c.v*=.84+.03*c.ctl;c.jolt=.6;if(mine){toast('Smashed the pots!');say('hay')}if(!AUTO&&p){if(mine||abs(c.d-me().d)<30){hit(1900,2,.5,.16);hit(3300,3,.35,.25,.03)}for(let i=0;i<20;i++)puff(p.x,p.y+.4,p.z,rr(-3,3),rr(1,4.5),rr(-5,1),rr(.06,.16),.9,1,CLAY,9)}}
 else if(o.t==='goat'){c.v*=.72+.04*c.ctl;c.jolt=.7;if(mine){toast('Mind the goats!');say('goat');bleat()}}}
const PETAL=[0xffa200,0xff5a00,0xffd21a,0xd4145f].map(C),STRAW=C(0xe0bc62),CLAY=C(0xb2532a);
function bleat(){if(!A)return;for(let i=0;i<7;i++)tone(430+30*(i%2),400,.09,.07,i*.065,'sawtooth')}
function stepItems(dt){const lead=max(...carts.map(c=>c.d));for(const o of ITEMS){
 if(o.t==='goat'){if(!o.t0&&lead>o.d-34&&lead<L){o.t0=clock+o.lag;if(o.lag===0&&!AUTO&&abs(me().d-o.d)<60)bleat()}if(o.t0&&clock>o.t0){const n=o.u+o.s*(o.hit&&clock-o.hit<1?8:4.6)*dt;o.u=abs(n)>13.6&&n*o.s>0?o.s*13.6:n}}
 if(o.hit)continue;for(const c of carts)if(abs(c.d+.2-o.d)<1.1&&abs(c.u-o.u)<o.r+(o.t==='arch'?0:1.05)&&!c.fin&&!(c.air&&o.t!=='arch')){collect(c,o);break}}}
function showItems(t){const pd=me().d;for(const o of ITEMS){const m=o.m,near=o.d>pd-25&&o.d<pd+240,e=o.hit?clock-o.hit:0;m.visible=near&&!(o.hit&&(o.t==='gul'||o.t==='pot'));if(!m.visible)continue;const x=cx(o.d)+o.u,g=ground(o.u,o.d);
  if(o.t==='gul'){m.position.set(x,g+.3+.12*sin(t*2.6+o.d),-o.d);m.rotation.y=t*1.4}
  else if(o.t==='hay'){const f=min(e,1.5),s=o.u>0?1:-1;m.position.set(x+s*f*3.4,g+.6+max(0,f*4.4-4.9*f*f)*(f<.9?1:0),-o.d-f*o.by*.62);m.rotation.set(-f*5,.2+o.d%1.7+f*2*s,0)}
  else if(o.t==='goat'){const run=o.t0&&clock>o.t0&&abs(o.u)<13.55||o.t0&&o.u*o.s<0,q=t*13+o.col,hop=e&&e<.7?sin(e/.7*PI)*.9:run?abs(sin(q))*.09:0;m.position.set(x,g+hop,-o.d);m.rotation.set(run?.08*sin(q*2):0,run||!o.t0?-o.s*PI/2:-o.s*PI/2+.5*sin(t*.4+o.col),0);m.legs.forEach((l,i)=>l.rotation.x=hop>.3?(i<2?.9:-.9):run?.75*sin(q+(i<2?0:2.6)+(i%2)*.5):.05*sin(t+i))}
  else{m.position.set(x,g,-o.d);m.rotation.y=o.t==='arch'?-yawAt(o.d):o.d%3}}}

/* ---------- carts and race ---------- */
/* season, money, stable. ponytail: kept in this browser only (localStorage); needs a server to follow the player to another device */
const PTS=[10,8,6,4,2,0],PRIZE=[5000,3500,2500,1500,1000,700],CROWN=10000;
const PAIRS=[{n:'White Khillar',about:'Balanced',cost:0,coat:0,spd:0,sta:0,ctl:0},{n:'Grey Khillar',about:'Faster, a little nervous',cost:9000,coat:1,spd:.22,sta:0,ctl:-.5},{n:'Black Dangi',about:'Tireless and steady',cost:9000,coat:2,spd:0,sta:2.5,ctl:.5},{n:'Tan-faced champions',about:'Fast with strong stamina',cost:22000,coat:3,spd:.24,sta:1.5,ctl:.5}];
const TRAIN={spd:['Gallop practice','Higher top speed'],sta:['Rich feed','Calls tire the bulls less'],ctl:['Calm handling','Sharper steering, less lost in a knock'],whl:['Better wheels','Mud slows the cart less']},TCOST=[2000,4000,7000];
const WEAR={paint:['Cart paint',[['Pink and saffron',0,[0xd4145f,0xff8a1e]],['Peacock blue',1000,[0x0f6f9a,0x35c4b0]],['Leaf and gold',1000,[0x16803c,0xffc21a]],['Royal purple',1500,[0x5b2a86,0xff5aa0]]]],
 horn:['Horn colour',[['Natural',0,null],['Vermilion',600,[0xffc21a,0xd01c2a]],['Turmeric',600,[0xd4145f,0xffb300]],['Blue',600,[0xf3efe4,0x1f6fc0]]]],
 gar:['Garland',[['Festival beads',0,null],['Marigold',800,[0xffa200,0xff6a00,0xffa200,0xffd21a]],['Jasmine and rose',800,[0xfffaf0,0xfffaf0,0xfffaf0,0xd4145f]]]],
 bell:['Bells',[['Small',0,0],['Big brass',1200,1]]]};
const fresh=()=>({yr:1,race:0,money:0,pts:[0,0,0,0,0,0],hist:[],best:[],pair:0,names:['सर्जा','राजा'],lv:{spd:0,sta:0,ctl:0,whl:0},wear:{paint:0,horn:0,gar:0,bell:0},own:['pair0']});
const KEY='bailgada-season',save=fresh();let sel=0,official=false,pre=null;
if(!AUTO)try{const o=JSON.parse(localStorage[KEY]||'null');if(o)for(const k in save)if(o[k]!==undefined)save[k]=typeof save[k]==='object'&&!Array.isArray(save[k])?{...save[k],...o[k]}:o[k]}catch{}
const store=()=>{if(!AUTO)try{localStorage[KEY]=JSON.stringify(save)}catch{}};
const lvl=k=>save.lv[k],look=()=>({horn:WEAR.horn[1][save.wear.horn][2],gar:WEAR.gar[1][save.wear.gar][2],bell:save.wear.bell});
const rs=n=>'₹'+n.toLocaleString('en-IN'),esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),nth=n=>['','1st','2nd','3rd'][n]||n+'th';
function dressTeam(){const t=TEAMS[0];t[0]=save.names.join('–');t[5]=WEAR.paint[1][save.wear.paint][2];t[6]=t[7]=PAIRS[save.pair].coat}
const TEAMS=[['सर्जा–राजा','You',0xd4145f,0xf3efe4,0xff7212,[0xd4145f,0xff8a1e],0,0],['वादळ–तुफान','Vadal–Tufan',0x9ccc1a,0x9ccc1a,0xff8a1e,[0xb3261e,0xe9dfcb],2,1],['हिरा–मोती','Hira–Moti',0x2f7fd0,0x2f7fd0,0xf3efe4,[0x1f5f8a,0x7fc4e8],1,0],['शंभू–नंदी','Shambhu–Nandi',0xffc21a,0xf0c030,0xd4145f,[0xe0a010,0x16803c],3,1],['सोन्या–मोन्या','Sonya–Monya',0x18a558,0x2c8a52,0xffc21a,[0x16803c,0xffb300],0,3],['बादल–बिजली','Badal–Bijli',0x8b4fd0,0xb8a0dc,0xff5a1e,[0x5b2a86,0xd4145f],2,2]];
const carts=[],all=[],views=[0,0];let drvGeo,state='menu',clock=0,T0=0,cdown=0,who=0,humans=1,mode='race',snap=[1,1];const me=()=>carts[who],hum=c=>c.i<humans&&!AUTO,lead=()=>max(...carts.slice(0,humans).map(c=>c.d)),fpp=c=>c.i<humans&&views[c.i]&&(state==='race'||state==='count'||state==='end');
function makeTeam(i){const[mr,en,dot,shirt,cloth,col,c1,c2]=TEAMS[i],o={i,mr,en,dot,root:new THREE.Group,bg:new THREE.Group};
 o.cg=makeCart(col);o.bulls=[c1,c2].map(v=>makeBull(v,i?{}:look()));o.bulls.forEach((b,k)=>{b.position.x=k?.55:-.55;o.bg.add(b)});
 const dr=dress(shirt,cloth,[1,.85,1.12,.92,1.05,.78][i],[0x7a1f2c,0x2f4a1c,0x20385c,0x7a3d12,0x1d3b2a,0x3b2858][i],[0xff7212,0xd4145f,0xffc21a,0xf3efe4,0xd4145f,0xffb300][i]),hd=[0,1,2][i%3];o.drv=cheap(rig(recolour(i?drvGeo:drvFine,dr),DRVB,skinMat),recolour(drvLo,dr));o.drv.position.set(0,AY+.12,AX-.02);
 const B=o.drv.B,E=new Kit;for(const s of[-1,1])E.ball(s*.031,.003,-.0815,.0128,0xcdc2b6,1,12).ball(s*.031,.003,-.0886,.0075,0x1c0d07,1,10);
 cheap(bit(recolour(headGeo[hd],dr),skinMat,B.head,0,.15,-.06),recolour(headLo[hd],dr));
 // expression: shouting mouth with teeth, blinking lids, tilak, earrings, bracelet
 const M=new Kit;M.ball(0,0,0,.0165,0x3a0f0e,1,12).add(new THREE.BoxGeometry(.02,.0045,.004),0xf0e8da,new THREE.Matrix4().setPosition(0,.0085,-.0145));o.mouth=bit(M.geo(),MAT,B.head,0,.0885,-.1475);o.mouth.castShadow=false;
 const W=new Kit;for(const s of[-1,1])W.ball(s*.031,.003,-.0817,.0141,dr('skin'),1,12);o.lids=bit(W.geo(),MAT,B.head,0,.15,-.06);
 const J=new Kit;J.ball(0,.04,-.0985,.0052,0xd4145f,1.7,8);for(const s of[-1,1])J.add(new THREE.TorusGeometry(.009,.0022,5,12).rotateY(PI/2),0xe8b52c,new THREE.Matrix4().setPosition(s*.086,-.035,.004));cheap(bit(J.geo(),EYE,B.head,0,.15,-.06),null);
 cheap(bit(new Kit().add(new THREE.TorusGeometry(.031,.0055,6,16),0xe8b52c).geo(),EYE,B.a2R,-.118,.017,-.226,.42),null);
 o.rib=[ribbon(cloth,.075,.42,B.head,.015,.21,.035),ribbon(cloth,.09,.5,B.body,.05,.42,.0),ribbon([0xff7212,0xd4145f,0xffc21a,0xf3efe4,0xd4145f,0xffb300][i],.085,.46,B.root,-.14,.09,.07)];
 o.flag=ribbon(cloth,.3,.62,B.a2R,-.15,.03,-.34);cheap(bit(E.geo(),EYE,B.head,0,.15,-.06),null);
 for(const[k,g,q]of[['a2L',handGeos[0],-1],['a2R',handGeos[1],1]])cheap(bit(recolour(g,dr),skinMat,B[k],-q*.133,.02,-.262,q*.42),null);
 o.dl=['L','R'].map(s=>limb(o.drv,'l1'+s,'l2'+s,'l3'+s,1));o.cg.add(o.drv);o.root.add(o.bg,o.cg);o.reins=[-1,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,1,5).rotateX(PI/2),new THREE.MeshStandardMaterial({color:pick([0x1f9a5a,0xe8c02c,0xd4145f])}));m.frustumCulled=false;o.root.add(m);return m});
 if(i){const t=canvasTex(256,64,x=>{x.font='700 40px Khand,"Noto Sans Devanagari",sans-serif';x.textAlign='center';x.lineWidth=8;x.strokeStyle='#2a1a12';x.strokeText(mr,128,44);x.fillStyle='#fff6e3';x.fillText(mr,128,44)});o.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));o.tag.scale.set(2.6,.65,1);o.tag.position.set(0,3,1.8);o.root.add(o.tag)}
 S.add(o.root);return o}
function place(c,i,lane){Object.assign(c,{u:-10.5+lane*4.2,d:0,h:0,cy:0,v:0,ph:rr(0,1),st:100,boost:0,cd:0,tired:false,fin:0,base:i?[0,11.5,11.2,10.9,11.35,10.65][i]+.08*sel+.15*(save.yr-1):11.2+.14*lvl('spd')+PAIRS[save.pair].spd,cost:i?16:16-1.3*lvl('sta')-PAIRS[save.pair].sta,ctl:i?0:lvl('ctl')+PAIRS[save.pair].ctl,whl:i?0:lvl('whl'),want:-10.5+lane*4.2,think:rr(1,3),steer:0,arm:0,rel:0,sp:0,slow:0,throttle:i>=humans||AUTO,brake:false,Y:base(-10.5+lane*4.2,0),gp:base(-10.5+lane*4.2,0),vy:0,air:false,jolt:0,arc:-9,sv:i,draft:0,rk:0,off:false,place:0,glance:0,gapT:0});if(mode==='two'&&i<2)Object.assign(c,{base:11.35,cost:16,ctl:0,whl:0})}
function reset(){const g=[2,mode==='two'?3:0,1,mode==='two'?0:3,4,5];carts.forEach(c=>place(c,c.i,g[c.i]));freshItems();for(const c of carts)pose(c,0)}
function shout(c){if(c.cd>0||c.st<14||c.fin||state!=='race')return;c.st=max(0,c.st-c.cost);c.boost=1.5;c.cd=.9;c.arm=1;c.sv=(c.sv+1)%3;if(hum(c)){voice();for(const f of[2900,3700,4300])tone(f,f*.98,save.wear.bell?.07:.03,.3,rr(0,.1))}}
function brain(c,dt){ // rival driver
 c.think-=dt;if(c.think<0){c.think=rr(1.2,3.4);c.glance=0;for(const o of carts)if(o!==c&&abs(o.d-c.d)<5&&rnd()<.5)c.glance=Math.sign(o.u-c.u)*.9;c.want=clamp(c.u+rr(-3.5,3.5),-10.8,10.8);const left=L-c.d;if(c.st>(left<260?16:rr(35,80)))shout(c)}
 for(const m of MUD)if(m.y>c.d+2&&m.y<c.d+28&&abs(m.x-c.want)<m.z+1.4)c.want=clamp(m.x+(c.u>m.x?1:-1)*(m.z+1.7),-11.2,11.2);
 for(const o of ITEMS)if(!o.hit&&o.d>c.d+2&&o.d<c.d+30){const bad=o.t==='hay'||o.t==='pot'||o.t==='goat';if(bad&&abs(o.u-c.want)<o.r+1.5)c.want=clamp(o.u+(c.u>o.u?1:-1)*(o.r+1.9),-11.2,11.2);else if(!bad&&abs(o.u-c.u)<3.2)c.want=o.u}
 for(const o of carts)if(o!==c&&o.d>c.d&&o.d<c.d+13&&abs(o.u-c.want)<2.7&&o.v<c.v+.6)c.want=clamp(o.u+(c.u>=o.u?1:-1)*3,-11.2,11.2);
 c.steer=clamp((c.want-c.u)*.35-(c.h-yawAt(c.d))*2.6,-1,1);const gap=c.d-lead();c.rub=AUTO?0:clamp(-gap*.012,-.7,.7)}
function step(dt){clock+=dt;
 for(const c of carts){const race=state==='race'||state==='end';if(c.i>=humans||AUTO)brain(c,dt);else if(c.fin){c.want=clamp(c.u,-9,9);c.steer=clamp((c.want-c.u)*.35-(c.h-yawAt(c.d))*2.6,-1,1)}
  c.boost=max(0,c.boost-dt);c.cd-=dt;c.arm=max(0,c.arm-dt*.95);c.jolt=max(0,c.jolt-dt*1.7);
  c.draft=race&&!c.fin&&carts.some(o=>o!==c&&o.d-c.d>5&&o.d-c.d<15&&abs(o.u-c.u)<1.5)?min(1,c.draft+dt*2):max(0,c.draft-dt*2); // tucked in behind a rival
  if(c.st<9)c.tired=true;if(c.st>28)c.tired=false;
  let tg=state==='parade'?c.d<-.4?2.7:0:!race?0:c.fin?max(0,min(c.v,(L+72-c.d)*.42)):c.brake?0:c.throttle?c.base+(c.rub||0)+(c.boost>0?3.1:0)+.8*c.draft:4.5;if(tg)tg-=clamp((trackH(c.d+1.5)-trackH(c.d-1.5))/3,-.1,.1)*13;if(c.tired)tg*=.8;
  const au=abs(c.u);let soft=0;if(au>12.9)soft=.22;c.wet=false;for(const m of MUD)if(hypot(c.u-m.x,(c.d-m.y)*.6)<m.z){soft=max(soft,.36*(1-.18*c.whl));c.wet=true}
  if(c.wet)c.d<L&&(tg*=1-soft);else tg*=1-soft;
  c.v+=clamp(tg-c.v,-(c.brake?8:c.fin?5:5.5)*dt,(c.boost>0?4.6:3.1)*dt);if(c.v<.03&&!tg)c.v=0;
  c.st=clamp(c.st+((c.v<7?9:4.6)+2.5*c.draft)*dt,0,100);
  const ty=yawAt(c.d),gr=clamp(c.v/6,0,1);c.sp=lerp(c.sp,c.steer,1-exp(-dt*(TR.rain?3.6:7)*(1+.15*c.ctl)));c.h+=c.sp*(.75+.05*c.ctl)*gr*dt;if(abs(c.steer)<.05)c.h=lerp(c.h,ty,1-exp(-dt*1.9*gr));c.h=clamp(c.h,ty-.5,ty+.5);
  const x=cx(c.d)+c.u+sin(c.h)*c.v*dt;c.d+=cos(c.h)*c.v*dt;c.u=x-cx(c.d);
  if(abs(c.u)>WALL){c.u=clamp(c.u,-WALL,WALL);c.h=lerp(c.h,ty,.2);c.v*=1-1.1*dt}
  c.cy+=c.v/3*sin(c.h-c.cy)*dt;
  // jumps: leave the ground when it falls away faster than gravity can follow
  const g=base(c.u,c.d),gv=clamp((g-c.gp)/dt,-5,4);c.gp=g;
  if(c.air){c.vy-=9.8*dt;c.Y+=c.vy*dt;if(c.Y<=g){c.jolt=clamp(-c.vy/4,.3,.9);c.air=false;c.Y=g;c.vy=0;if(!AUTO){const p=c.root.position;for(let i=0;i<16;i++)puff(p.x+rr(-1.2,1.2),p.y+.1,p.z+rr(-.5,3),rr(-2.5,2.5),rr(.5,1.8),rr(-1,1),rr(.6,1.1),rr(.6,1.2),.3,DUST);if(hum(c)){hit(95,.9,1,.2,0,'lowpass');hit(500,1,.3,.1)}}}}
  else if(c.vy>1.1&&c.vy-9.8*dt>gv+.5){c.air=true;c.Y+=c.vy*dt;c.st=min(100,c.st+6);if(hum(c)){toastTo('Jump!',c.i);say('jump')}}else{c.Y=g;c.vy=gv}
  if(!c.fin&&c.d>=L&&state!=='menu'){c.fin=clock-T0;c.place=carts.filter(o=>o.fin).length;if(!AUTO){const p=c.root.position;gulal(p,24)}if(c.i<humans&&carts.every(o=>o.i>=humans||o.fin))finish()}}
 if(state==='race'||state==='end')stepItems(dt);
 // cart to cart contact: 4.6 m long, 2.3 m wide
 for(let i=0;i<carts.length;i++)for(let j=i+1;j<carts.length;j++){const a=carts[i],b=carts[j],du=b.u-a.u,dd=b.d-a.d;if(abs(du)<2.35&&abs(dd)<4.7){const pu=2.35-abs(du),pl=4.7-abs(dd);if(pu<pl*.9||abs(dd)<2.5){const s=(du<0?-1:1)*pu*.5;a.u-=s;b.u+=s;a.v*=1-.5*dt;b.v*=1-.5*dt}else{const r=dd>0?a:b,f=dd>0?b:a;r.d-=pl*.6;r.v=min(r.v,f.v*.96);f.v=min(f.v+.4,14.5)}if(a.i<humans&&A&&clock-(a.bump||0)>.4){a.bump=clock;a.jolt=.5;hit(320,1,.5,.12)}}}
 if(!AUTO&&race0()){record();if(mode==='trial')trail(carts[0])}
}
const race0=()=>state==='race'||state==='end';
const order=()=>[...carts].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.d-a.d);
const q1=V(),q2=V();
function pose(c,dt){const y=c.air?c.Y:ground(c.u,c.d),run=clamp(c.v/9,0,1),K1=1-exp(-dt*14);c.bp=lerp(c.bp||0,c.air?clamp(c.vy*.075,-.24,.26):atan((ground(c.u,c.d+.6)-ground(c.u,c.d-1.6))/2.2),K1);c.ap=lerp(c.ap||0,c.air?1:0,1-exp(-dt*10));c.kp=lerp(c.kp||0,atan((y-ground(c.u,c.d-AX))/AX),K1);const pit=c.bp;
 c.root.position.set(cx(c.d)+c.u,y,-c.d);
 c.bg.rotation.set(pit,-c.h,-c.sp*.05*run,'YXZ');// each wheel rides its own clods
 const rut=s=>(vn((c.d-AX)*.9,s*9+c.i*5)-.5)*.11+(vn((c.d-AX)*3.1,s*7+c.i*3)-.5)*.045,wl=rut(1),wr=rut(2),hop=(wl+wr)/2*run*(calm?.3:1),tl=(wr-wl)/2.1*run*(calm?.3:1);c.cg.rotation.set(c.kp-hop/AX,-c.cy,tl-c.sp*.02*run,'YXZ');c.cg.position.y=.012*run*sin(c.ph*2*PI+2);
 const op=c.ph;c.ph+=c.v*dt/stride(c.v);
 c.bulls.forEach((b,k)=>animBull(b,c.ph+k*.06+c.i*.17,c,clock,k+c.i*1.3));for(const w of c.cg.wheels)w.rotation.x-=c.v*dt/WR;
 const B=c.drv.B,near=!fpp(c),q=c.ph*2*PI,bob=sin(q),a=c.arm>0?ss(0,.25,c.arm)*ss(1,.82,c.arm):0,win=c.fin&&c.v<9&&c.place<4?1:0;
 c.lean=lerp(c.lean||0,c.brake&&c.v>.5?-.42:c.boost>0?.2:0,1-exp(-dt*6));c.shift=lerp(c.shift||0,c.sp*.09*run,1-exp(-dt*5));const lk=near?clamp(c.look=lerp(c.look||0,c.glance||0,1-exp(-dt*5)),-1,1):0;
 // knees soak up the bumps: hips stay level while the feet ride the axle
 const O=B.root.userData.o,hy=-.05*run-.13*c.ap-.16*c.jolt*c.jolt-.05*max(0,c.lean)*5*run+.03*run*sin(q+1)-hop*.75+a*.07+win*.03*sin(clock*9),hz=.03*run*sin(q+.4)-c.lean*.22;B.root.position.set(c.shift,O.y+hy,O.z+hz);
 for(const k of c.dl){reach(k,k.fy-k.py-hy,k.fz-k.pz-hz,0,0);k.A.rotation.z=-c.shift/.74}
 B.body.rotation.set((near?0:.3)-.1*run-c.lean*(near?.9:.3)+.035*run*sin(q+.6)+.1*a-.3*c.jolt-(c.sv===2?.34*a:0)*(near?1:.3)+.06*sin(clock*1.4+c.i)*(1-run),-c.sp*.14-lk*.25+(c.sv===1?.18*a*sin(clock*13):0),-c.sp*.12-tl*1.2);B.head.rotation.set(.1*run+c.lean*.5-.08*a+.22*c.jolt+(c.sv===2?.3*a:0),-c.sp*.2-lk*.8+(1-run)*.3*sin(clock*.6+c.i*2),tl*.8);
 // arms: rein pumping, then one of three calls (both hands up, whirling a cloth, leaning in to urge the bulls), greeting, bracing, celebrating
 const wv=clock*13,hi=(1-run)*ss(.7,.95,sin(clock*.45+c.i*2.2))*(c.fin?0:1),whirl=max(c.sv===1?a:0,win);
 for(const[s,z]of[['L',-1],['R',1]]){const R=z>0,pump=.1*run*sin(q+(R?.5:0))+(c.boost>0?.13*sin(q*2+z):0);
  let up=c.sv===0?a:0,x=(near?0:.2)+pump-(c.brake?.55:0)+.35*c.jolt+.25*c.ap,az=0,fx=(c.brake?.5:0)-pump*.4+.2*c.ap,fz=0;const sh=up*.22*sin(clock*24+z);x+=up*1.75+sh*.6;az+=z*up*.35+z*.3*c.ap;fx+=up*.35+sh;fz-=z*up*.3;
  if(c.sv===2){const beat=max(0,sin(wv+(R?0:PI)));x+=a*(.12+.5*beat);fx+=a*(.55*beat-.35)}
  if(R){const w=whirl;x+=w*(2+.28*cos(wv));az+=w*(.2+.42*sin(wv));fx+=w*(.3+.22*cos(wv+1));x+=hi*1.95;az+=hi*(.25+.2*sin(clock*9));fx+=hi*.35;fz+=hi*.3*sin(clock*9)}
  B['a1'+s].rotation.set(x,0,az);B['a2'+s].rotation.set(fx,fz,0)}
 c.one=max(whirl,hi);c.flag.visible=whirl>.08;c.flag.rotation.set(-2.2+.5*sin(wv),0,1.2*cos(wv));c.flag.scale.setScalar(max(.01,ss(.05,.5,whirl)));
 const talk=max(a,win*.8,c.ap*.7,c.jolt*.6);c.mouth.visible=near&&!c.far&&talk>.12;c.mouth.scale.set(1,.25+talk*(.75+.25*sin(clock*21)),.8);c.lids.visible=!c.far&&near&&(fr(clock*.31+c.i*.37)<.04||c.jolt>.75);
 const st=run*1.05+.1;c.rib[0].rotation.x=-st-.25*c.ap;c.rib[1].rotation.x=-st*1.05;c.rib[2].rotation.x=-st*.85;c.rib[0].visible=c.rib[1].visible=near&&!c.far;c.rib[2].visible=!c.far;

 c.bg.updateMatrix();c.cg.updateMatrix();c.root.updateMatrixWorld(true);c.reins.forEach((r,k)=>{const s=k?1:-1;q1.set(-s*.18,.02,-.325).applyMatrix4(B[k?'a2R':'a2L'].matrixWorld);if(k&&c.one>.01){q2.set(.2,.0,-.325).applyMatrix4(B.a2L.matrixWorld);q1.lerp(q2,min(1,c.one*2))}q1.sub(c.root.position);q2.set(s*.445,1.37,-.62).applyMatrix4(c.bg.matrix);r.visible=true;r.position.copy(q1).add(q2).multiplyScalar(.5);r.scale.z=q1.distanceTo(q2);r.up.set(0,1,0);r.lookAt(c.root.localToWorld(q2.clone()))});
 const bt=beats(c.v);if(c.v>1.5&&dt&&!c.air&&!c.ghost)for(let k=0;k<2;k++)for(let i=0;i<4;i++){const e=k*.06+c.i*.17-bt[i];if(floor(c.ph+e)!==floor(op+e)){const lx=(k?.55:-.55)+(i%2?.17:-.17),lz=(i<2?1.45:.25)-duty(c.v)*stride(c.v)*.4,p=c.root.position,sx=sin(c.h),cz=cos(c.h),x=p.x+lx*cz-lz*sx,z=p.z+lx*sx+lz*cz,n=c.v/12;for(let w=0;w<2;w++)puff(x,y+.05,z,rr(-1,1),rr(.3,1),rr(-.3,1.2),rr(.25,.5)*n+.08,rr(.45,.9),.26,c.wet?CLOD:DUST);if(n>.5)puff(x,y+.06,z,rr(-1.4,1.4),rr(1.6,3.4),rr(.5,3.5),rr(.03,.075),.7,1,CLOD,9)}}
 if(c.v>2&&dt&&!c.air&&!c.ghost){const n=c.v/12,p=c.root.position,sx=sin(c.cy),cz=cos(c.cy),col=c.wet?CLOD:DUST;const pt=(lx,lz)=>[p.x+lx*cz-lz*sx,p.z+lx*sx+lz*cz];
  if(Math.random()<.9*n)for(const s of[-1,1]){const[x,z]=pt(s*1.04,AX+.2);puff(x,y+.12,z,rr(-.7,.7),rr(.4,1.3),rr(-.5,1),rr(.45,.85)*n,rr(.7,1.6),.2,col)}
 }
 if(c.i<humans&&A&&c.v>1&&!c.air)for(const o of bt)if(floor(c.ph-o)!==floor(op-o)){hit(rr(85,130),1.2,.75*run+.15,.09,0,'lowpass');hit(700,1,.07*run,.04);if(o===bt[2])for(const f of[3100,4200])tone(f*rr(.98,1.02),f,.018,.18)}}

/* ---------- commentator: captions always, spoken when the device has a Marathi or Hindi voice. The player's typed bull names are never sent to it ---------- */
const LINES={hello:()=>[`राम राम मंडळी! ${TR.mr} येथे आपलं स्वागत आहे!`],start:()=>['गाड्या सुटल्या! काय वेग आहे!','सुटली शर्यत! पळा, पळा, पळा!'],lead:n=>[`${n} सगळ्यात पुढे!`,`${n} आघाडीवर! काय जोडी आहे!`],you:()=>['तुमची जोडी सगळ्यात पुढे! वाह रे वाह!','तुम्ही आघाडी घेतली! शाब्बास!'],
 jump:()=>['काय उडी मारली!','गाडी हवेत! जबरदस्त!'],hay:()=>['अरेरे! धडक बसली!','सांभाळा, सांभाळा!'],goat:()=>['अरे, शेळ्या आल्या मध्ये!'],gul:()=>['गूळ मिळाला! बैल ताजेतवाने!'],arch:()=>['फुलांच्या कमानीतून! काय वेग!'],half:()=>['अर्धी शर्यत पार!'],final:()=>['शेवटचा टप्पा! आता कोण जिंकणार?'],
 win:()=>['जिंकली! जिंकली! तुमची जोडी पहिली!'],good:()=>['शाब्बास! पहिल्या तिघांत!'],lost:n=>[`${n} विजयी! पुढच्या वेळी नक्की!`],prize:()=>['टाळ्या! विजेत्यांचा सत्कार!'],crown:()=>['हंगामाचा महाविजेता! एकच जल्लोष!'],trial:()=>['एकटी गाडी, वेळेशी स्पर्धा! पळा!']};
let sayT=-9,capT=0;
// real recorded calls (commentary.js) for the big moments; captions alone for the rest. Without that file, the device's own voice reads them
let VB=null,vs=null,vEnd=0;const lastClip={},talking=()=>!!A&&A.currentTime<vEnd;
async function loadVoice(){if(VB||!self.VOICE)return;try{VB=await new OfflineAudioContext(1,1,44100).decodeAudioData(Uint8Array.from(atob(VOICE.mp3),c=>c.charCodeAt(0)).buffer)}catch{VB=null}}
function hush(){try{vs?.stop()}catch{}vs=null;vEnd=0;self.speechSynthesis?.cancel()}
function clip(k){const a=mode!=='trial'&&VB&&VOICE.clips[k];if(!a)return null;let i=floor(Math.random()*a.length);if(a.length>1&&i===lastClip[k])i=(i+1)%a.length;lastClip[k]=i;const[t,d,cap]=a[i];hush();vs=A.createBufferSource();vs.buffer=VB;const g=A.createGain(),e=A.createDelay(1),w=A.createGain();g.gain.value=1.5;e.delayTime.value=.19;w.gain.value=.2;vs.connect(g);g.connect(master);g.connect(e).connect(w).connect(master);vs.start(0,t,d);vEnd=A.currentTime+d;return[cap,d]} // the delay is the loudspeaker echoing off the far bank
function say(k,force,n){if(AUTO||!force&&(uT.value-sayT<3.2||talking()))return;const c=clip(k);if(!c&&!LINES[k])return;sayT=uT.value;const a=c||LINES[k](n),t=c?c[0]:a[floor(Math.random()*a.length)],e=$('cap');e.textContent=t;e.className='on';clearTimeout(capT);capT=setTimeout(()=>e.className='',c?max(2200,c[1]*1000):3000);
 if(c||muted||!A)return;tone(1320,1300,.03,.1);const y=self.speechSynthesis;if(!y||VB)return;const v=y.getVoices(),x=v.find(q=>/^mr/i.test(q.lang))||v.find(q=>/^hi/i.test(q.lang));if(!x)return;if(force)y.cancel();else if(y.speaking)return;const u=new SpeechSynthesisUtterance(t);u.voice=x;u.lang=x.lang;u.rate=1.15;u.pitch=1.05;y.speak(u)}
self.speechSynthesis?.getVoices();
let ldr=null,told=0;
function commentate(){if(state!=='race')return;const t=clock-T0,o=order()[0];if(t<.3){told=0;ldr=null;return}if(t>.4&&!(told&1)){told|=1;say(mode==='trial'?'trial':'start',1)}
 if(t>7&&carts.length>1&&o!==ldr&&!o.fin){const f=ldr;ldr=o;if(f||t>9)say(o.i<humans&&humans<2?'you':'lead',0,o.i<humans?`खेळाडू ${['एक','दोन'][o.i]}`:o.mr)}
 const d=lead();if(d>L/2&&!(told&2)){told|=2;say('half')}for(const[q,b]of[[.24,8],[.66,16]])if(d>L*q&&!(told&b)){told|=b;say('fight')}if(d>L-230&&!(told&4)){told|=4;say('final',1)}}

/* ---------- parade to the start line ---------- */
let paraT=0;
function parade(){state='parade';paraT=0;carts.forEach((c,i)=>{c.d=-13-(i%3)*1.2;c.Y=c.gp=base(c.u,c.d)});snap=[1,1];$('hud').hidden=true;$('skip').hidden=false;say('hello',1)}
function skip(){if(state==='parade'){for(const c of carts){c.d=0;c.v=0;c.Y=c.gp=base(c.u,0);c.vy=0;c.h=c.cy=0}countdown()}else if(state==='replay')endReplay()}
function countdown(){state='count';cdown=3.99;snap=[1,1];$('skip').hidden=true;$('hud').hidden=false;if(split())$('hud1').hidden=false}

/* ---------- slow-motion replay of the finish ---------- */
const REC=[],RF=['d','u','h','cy','v','sp','jolt','vy','arm','Y','ph'],RK=['air','boost','sv','fin','place','tired'];let mark=0,rt=0,run=0;
function record(){REC.push({t:clock,c:carts.map(c=>[RF.map(k=>c[k]),RK.map(k=>c[k])])});if(REC.length>480)REC.shift()}
function show(t){let i=REC.findIndex(f=>f.t>t);if(i<0)i=REC.length-1;const b=REC[i],a=REC[max(0,i-1)],f=clamp((t-a.t)/max(1e-4,b.t-a.t),0,1);carts.forEach((c,j)=>{RF.forEach((k,n)=>c[k]=lerp(a.c[j][0][n],b.c[j][0][n],f));RK.forEach((k,n)=>c[k]=a.c[j][1][n])});clock=lerp(a.t,b.t,f)}
function startReplay(){if(REC.length<30)return showEnd();state='replay';rt=max(REC[0].t,mark-1.9);snap=[1,1];$('end').hidden=$('hud').hidden=$('hud1').hidden=true;$('skip').hidden=false;$('tag').hidden=false;dhol(0)}
function endReplay(){const f=REC.at(-1);carts.forEach((c,j)=>{RF.forEach((k,n)=>c[k]=f.c[j][0][n]);RK.forEach((k,n)=>c[k]=f.c[j][1][n])});clock=f.t;state='end';$('skip').hidden=$('tag').hidden=true;$('hud').hidden=false;snap=[1,1];showEnd()}
const showEnd=()=>{table();$('end').hidden=false;$('next').focus({preventScroll:true})};

/* ---------- prize ceremony: top three carts, trophy, the crowd running in ---------- */
let CER,cerT=0;const PZ=L+44;
function makeCeremony(){const g=new THREE.Group,gold=new THREE.MeshStandardMaterial({color:0xf0b52e,metalness:1,roughness:.2,envMapIntensity:2}),pr=[[.02,0],[.2,0],[.21,.06],[.09,.1],[.05,.2],[.07,.3],[.05,.36],[.19,.52],[.25,.72],[.26,.92],[.235,.92],[.21,.74],[.02,.56]].map(p=>new THREE.Vector2(...p));
 g.cup=new THREE.Group;const cup=new THREE.Mesh(new THREE.LatheGeometry(pr,28),gold);cup.castShadow=true;g.cup.add(cup);for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.13,.022,8,18),gold);h.position.set(s*.32,.74,0);h.scale.y=1.25;g.cup.add(h)}
 const K=new Kit;K.box(1.5,.9,.8,0,.45,0,0xd4145f).box(1.6,.06,.9,0,.92,0,0xffb300);for(let i=0;i<11;i++)K.ball(-.75+i*.15,.84-.05*(i%2),-.44,.06,i%2?0xffa200:0xff5a00,1,6);const tb=K.mesh();g.add(tb,g.cup);g.cup.position.y=.95;g.cup.scale.setScalar(1.15);
 g.no=['१','२','३'].map((t,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:canvasTex(128,128,x=>{x.fillStyle=['#e0a010','#8d99a3','#a9673a'][i];x.fillRect(0,0,128,128);x.fillStyle='#fff6e3';x.font='700 108px Khand,"Noto Sans Devanagari",sans-serif';x.textAlign='center';x.fillText(t,64,100)})}));m.rotation.y=PI;m.castShadow=true;g.add(m);return m});
 g.ppl=[0,1,2].map(k=>{const n=26,m=new THREE.InstancedMesh(FK[k][1],folkMat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,C([0xf3efe4,0xe59ac0,0xd4145f,0x3d6fb0,0xe8b52c,0x7aa6c9,0x3f7d4a][(i*3+k)%7]));g.add(m);return m});return g}
function ceremony(o){CER??=makeCeremony();cerT=0;S.add(CER);S.environmentIntensity=TR.env*1.9;snap=[1,1];$('hud').hidden=$('hud1').hidden=true;
 carts.forEach(c=>{const p=o.indexOf(c);Object.assign(c,{off:p>2,v:0,sp:0,boost:0,brake:false,air:false,vy:0,h:0,cy:0,jolt:0,arm:0,glance:0,steer:0,fin:c.fin||1,place:p+1,d:p>2?L-200-p*8:PZ+(p?-1.2:0),u:p>2?0:[0,-3.7,3.7][p]});c.Y=c.gp=base(c.u,c.d)});
 const b=(m,u,d,y)=>{const p=at(u,d);m.position.set(p.x,p.y+y,p.z)};const p=at(-1.9,PZ+2.3);CER.children[0].position.copy(p);CER.cup.position.set(p.x,p.y+.95,p.z);CER.no.forEach((m,i)=>b(m,[0,-3.7,3.7][i],PZ+(i?.5:2.1),.5));
 $('end').className='side';$('end').querySelector('table').hidden=true;$('again').hidden=$('rep').hidden=true;$('end').hidden=false}
function moveCrowd(dt){cerT+=dt;CER.cup.rotation.y+=dt*.8;CER.ppl.forEach((m,k)=>{for(let i=0;i<m.count;i++){const n=i*3+k,s=n%2?1:-1,q=n/78,ang=(.62+q*1.9+h2(n,3)*.12)*s,r=8.2+h2(n,1)*3.4,u1=sin(ang)*r,d1=PZ-1.5+cos(ang)*r*.8,u0=s*(16+h2(n,5)*2),d0=PZ-14+h2(n,7)*22,f=ss(0,1,(cerT-.3-h2(n,9)*1.6)/2.6),u=lerp(u0,u1,f),d=lerp(d0,d1,f);
  D.position.copy(at(u,d));if(f>0&&f<1)D.position.y+=abs(sin(cerT*11+n))*.12;const dx=f<1?u1-u0:-u,dd=f<1?d1-d0:PZ-d;D.rotation.set(0,Math.atan2(-dx,dd),0);D.scale.setScalar(.95+.1*h2(n,2));D.updateMatrix();m.setMatrixAt(i,D.matrix)}m.instanceMatrix.needsUpdate=true})}
function prize(){state='prize';const o=order(),r=o.indexOf(me())+1;ceremony(o);$('end').querySelector('h2').textContent='Prize giving';$('best').textContent=`You take ${nth(r)} place and ${rs(PRIZE[r-1])}.`;$('next').textContent=save.race>4?'Season results':'Continue';$('next').onclick=()=>save.race>4?crown():leave();$('next').focus();say('prize',1)}

/* ---------- time trial: alone on the course with the ghost of your best run ---------- */
let ghost=null,gs=null,trace=[],tick=0;
const GK=i=>'bailgada-ghost-'+i;
function loadGhost(){gs=null;try{const o=JSON.parse(localStorage[GK(sel)]||'null');if(o&&o.t>0&&Array.isArray(o.s)&&o.s.length>20&&o.s.every(isFinite))gs=o}catch{}}
function makeGhost(){ghost=makeTeam(5);ghost.ghost=1;ghost.tag.visible=false;const m=new THREE.MeshStandardMaterial({color:0x8fe6ff,emissive:0x2a86a8,emissiveIntensity:.7,transparent:true,opacity:.34,roughness:.6,side:THREE.DoubleSide});ghost.root.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=o.receiveShadow=false}});place(ghost,5,2)}
function trail(c){if(tick++%6===0&&!c.fin)trace.push(+c.d.toFixed(2),+c.u.toFixed(2),+c.h.toFixed(3),+c.v.toFixed(2),c.air?+c.Y.toFixed(2):0)} // 10 samples a second
function moveGhost(dt){const on=mode==='trial'&&gs&&(state==='race'||state==='count'||state==='end');if(!ghost){if(!on)return;makeGhost()}ghost.root.visible=!!on;if(!on)return;const n=gs.s.length/5,t=state==='count'?0:clamp((clock-T0)*10,0,n-1.001),i=floor(t),f=t-i,g=k=>lerp(gs.s[i*5+k],gs.s[i*5+5+k],f);
 Object.assign(ghost,{d:g(0),u:g(1),h:g(2),cy:g(2),v:state==='count'||t>n-2?0:g(3),air:!!gs.s[i*5+4]});ghost.Y=ghost.air?(gs.s[i*5+9]?g(4):gs.s[i*5+4]):0;pose(ghost,dt);const c=me(),q=c.d-ghost.d;if(q>2.5&&q<13||abs(q)<5&&views[0])ghost.root.visible=false}
function ghostGap(c){if(!gs)return'No ghost yet. This run sets it';let i=0;const n=gs.s.length/5;while(i<n-1&&gs.s[i*5]<c.d)i++;const a=gs.s[max(0,i-1)*5],b=gs.s[i*5],q=(clock-T0)-(max(0,i-1)+clamp((c.d-a)/max(.01,b-a),0,1))/10;return`${q<0?'▲ Ahead of':'▼ Behind'} your ghost by ${abs(q).toFixed(1)} s`}

/* ---------- modes: race, trial, two players ---------- */
const split=()=>mode==='two'&&(state==='count'||state==='race'||state==='parade');
function setMode(m){mode=m;humans=m==='two'?2:1;who=0;for(const c of all){c.off=false;c.root.visible=m!=='trial'||!c.i}carts.splice(0,9,...m==='trial'?[all[0]]:all);if(CER)S.remove(CER);S.environmentIntensity=TR.env;$('end').className='';$('end').querySelector('table').hidden=false;$('rep').hidden=false;$('hud1').hidden=true;document.body.classList.toggle('split',m==='two')}

/* ---------- camera, input, HUD ---------- */
const keys={};let lookX0=0,lookY0=0,drag=null;const cp=V(),ct=V(),CS=[0,1].map(()=>[V(),V()]);
function camera(dt){const c=me(),p=c.root.position,view=views[who],[cpS,ctS]=CS[who],W=innerWidth/(split()?2:1),lookX=who?0:lookX0,lookY=who?0:lookY0;cam.aspect=W/innerHeight;if(state!=='menu')cam.clearViewOffset();
 if(state==='menu'){const a=2.62+(calm?0:sin(clock*.12)*.35);cp.set(p.x+sin(a)*7.2,p.y+1.75,p.z+cos(a)*7.2);ct.set(p.x+.2,p.y+.55,p.z+1);cam.fov=innerWidth<innerHeight?68:48;const w=innerWidth,h=innerHeight;const wide=w>700||w>h;if($('shop').hidden)wide?cam.setViewOffset(w,h,-w*.17,h*.17,w,h):cam.setViewOffset(w,h,0,h*.2,w,h);else wide?cam.setViewOffset(w,h,min(210,w*.25),h*.04,w,h):cam.setViewOffset(w,h,0,h*.27,w,h)}
 else if(state==='parade'){const f=ss(0,1,paraT/6.5);cp.set(lerp(9.5,-8,f),p.y+lerp(1.5,2.6,f),lerp(-4,-8.5,f));ct.set(lerp(1,-1.5,f),p.y+1,p.z+1.5);cam.fov=54}
 else if(state==='replay'){const q=carts[humans>1&&(carts[1].fin||1e9)<(carts[0].fin||1e9)?1:0],e=at(q.u>0?-11.8:11.8,L+2.6);cp.set(e.x,e.y+1.5,e.z);ct.copy(q.root.position);ct.y+=1.1;ct.z=lerp(ct.z,-L,.12);cam.fov=W<innerHeight?50:27}
 else if(state==='prize'||state==='crown'){const o=at(0,PZ),a=PI+(calm?.25:.42*sin(uT.value*.22)),r=W<innerHeight?13:8.6;cp.set(o.x+sin(a)*r,o.y+2.5,o.z+cos(a)*r);ct.set(o.x,o.y+1.25,o.z);cam.fov=52;W>700||W>innerHeight?cam.setViewOffset(W,innerHeight,W*.13,0,W,innerHeight):cam.setViewOffset(W,innerHeight,0,innerHeight*.16,W,innerHeight)}
 else if(view){const s=sin(c.cy),k=cos(c.cy),run=clamp(c.v/11,0,1),bob=calm?0:run*.022*sin(c.ph*2*PI),b=AX-.3;cp.set(p.x-b*s,p.y+2.17+bob-b*sin(c.kp)-.1*c.jolt*c.jolt,p.z+b*k);const a=lerp(c.cy,c.h,.55)+lookX,pt=-.24+lookY;ct.set(cp.x+sin(a)*10,cp.y+pt*10,cp.z-cos(a)*10);cam.fov=76+run*5}
 else{const a=lerp(yawAt(c.d+6),c.cy,.6)+lookX,s=sin(a),k=cos(a);const back=8.3+c.v*.09,up=max(.8,3.25+lookY*-5);cp.set(p.x-back*s,p.y+up,p.z+back*k);const m=ground(c.u-back*s,c.d-back*k)+.8;cp.y=max(cp.y,m);ct.set(p.x+5*s,p.y+1.15,p.z-5*k);cam.fov=58+c.v*.75+(c.boost>0?4:0)}
 if(W<innerHeight&&race1P())cam.fov+=12;
 if(snap[who]||view&&race1P()||state==='replay'){cpS.copy(cp);ctS.copy(ct);snap[who]=0}else{const f=1-exp(-dt*9);cpS.x+=(cp.x-cpS.x)*f;cpS.y+=(cp.y-cpS.y)*f*.6;cpS.z+=(cp.z-cpS.z)*(1-exp(-dt*14));ctS.lerp(ct,1-exp(-dt*12))}
 cam.near=view&&race1P()?.08:.25;cam.position.copy(cpS);cam.up.set(0,1,0);cam.lookAt(ctS);cam.updateProjectionMatrix();if(!drag&&!who){lookX0*=exp(-dt*3);lookY0*=exp(-dt*3)}
 sky.position.copy(cam.position);const fx=state==='replay'?p.x:p.x-sin(-c.h)*8,fz=state==='parade'||state==='prize'||state==='crown'||state==='replay'?p.z:p.z-10;sun.target.position.set(fx,p.y,fz);sun.position.copy(sun.target.position).addScaledVector(sunDir,80)}
const race1P=()=>state==='race'||state==='count'||state==='end';
const setView=(p=0)=>{views[p]^=1;snap=[1,1];if(!p)$('vt').textContent=views[0]?'FPP':'TPP'};
const mute=()=>{muted=!muted;if(muted)self.speechSynthesis?.cancel();if(master)master.gain.value=muted?0:.8};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='Escape'){if(state!=='menu')leave();else if(!$('shop').hidden)shop(false)}if(/^(Arrow|Space)/.test(e.code)&&(state==='race'||state==='count'))e.preventDefault();if(e.repeat)return;keys[e.code]=1;if((state==='parade'||state==='replay')&&!/^(Escape|KeyM|KeyC|Tab|Shift.*|Alt.*|Control.*|Meta.*)$/.test(e.code)&&e.target.tagName!=='BUTTON'){e.preventDefault();return skip()}const two=humans>1;if((two?/^(KeyW|Space)$/:/^(KeyW|ArrowUp|Space)$/).test(e.code))tapStart(carts[0]);if(e.code==='Space')shout(carts[0]);if(two){if(/^(ArrowUp|Enter|ShiftRight)$/.test(e.code))tapStart(carts[1]);if(/^(Enter|ShiftRight)$/.test(e.code))shout(carts[1]);if(e.code==='Slash'){e.preventDefault();if(race1P())setView(1)}}if(e.code==='KeyC'&&race1P())setView();if(e.code==='KeyM')mute()});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
R.domElement.addEventListener('pointerdown',e=>{if(state==='parade'||state==='replay')return skip();drag=[e.clientX,e.clientY]});addEventListener('pointermove',e=>{if(!drag)return;lookX0=clamp(lookX0+(e.clientX-drag[0])*.005,-2.8,2.8);lookY0=clamp(lookY0-(e.clientY-drag[1])*.004,-.6,.6);drag=[e.clientX,e.clientY]});for(const t of['pointerup','pointercancel'])addEventListener(t,()=>drag=null);
$('view').onclick=()=>{setView();$('view').blur()};
// touch: one steering pad (slide the thumb across it), brake, call
{const p=$('steer'),set=x=>{const a=x===null?0:x<0?-1:1;keys.KeyA=a<0;keys.KeyD=a>0;p.dataset.on=a};const go=e=>{const b=p.getBoundingClientRect();set(e.clientX-b.left-b.width/2)};let id=null;p.onpointerdown=e=>{id=e.pointerId;p.setPointerCapture(id);go(e)};p.onpointermove=e=>{if(e.pointerId===id)go(e)};p.onpointerup=p.onpointercancel=p.onlostpointercapture=e=>{if(e.pointerId===id){id=null;set(null)}};
 const b=$('brk');b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.KeyS=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.KeyS=0}
$('sh').onpointerdown=()=>{tapStart(carts[0]);shout(carts[0])};
const touch=matchMedia('(pointer:coarse)').matches;
if(touch)addEventListener('contextmenu',e=>e.preventDefault()); // a long press must not open a menu mid-race
// full screen. iPhone Safari has no such call for a page: explain the home-screen route there
const alone=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone,fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const FS=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen,IOS="Turn your phone sideways. To hide the address bar too, open the browser's share menu, choose \"Add to Home Screen\", then start the game from the new icon.";
const hint=t=>{$('fsn').textContent=t;$('fsn').hidden=false;if(state!=='menu')toastTo('Turn your phone sideways',0)};
async function fullscreen(){const d=document;if(fsEl())return(d.exitFullscreen||d.webkitExitFullscreen).call(d);if(!FS)return hint(IOS);
 try{await FS.call(d.documentElement,{navigationUI:'hide'})}catch{return hint(IOS)}
 try{await screen.orientation.lock('landscape')}catch{if(innerHeight>innerWidth)hint('Turn your phone sideways. If the picture stays upright, switch off rotation lock.')}} // leaving full screen releases the lock
for(const t of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{$('fs1').textContent=fsEl()?'Exit full screen':'Full screen, sideways';if(!fsEl())$('fsn').hidden=true;size()});
$('fs1').onclick=$('fs2').onclick=fullscreen;$('wno').onclick=()=>$('wide').close();$('wyes').onclick=()=>{$('wide').close();fullscreen()};
if(touch&&!alone&&!AUTO){if(!FS){$('wh').textContent='Better sideways';$('wide').querySelector('p').textContent=IOS;$('wyes').hidden=true;$('wno').textContent='OK'}$('wide').showModal()}
if(alone)$('fs1').hidden=$('fs2').hidden=true;$('snd').onclick=()=>{mute();$('snd').classList.toggle('off',muted)};
function drive(){if(AUTO)return;const k=(...a)=>a.some(x=>keys[x]),one=humans<2;for(const c of carts.slice(0,humans)){if(c.fin)continue;const p=c.i;c.brake=p?k('ArrowDown'):k('KeyS',one&&'ArrowDown');c.throttle=p?k('ArrowUp'):k('KeyW',one&&'ArrowUp')||touch;c.steer=(p?k('ArrowRight'):k('KeyD',one&&'ArrowRight'))-(p?k('ArrowLeft'):k('KeyA',one&&'ArrowLeft'))}}
const fmt=t=>`${floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
const h=(id,p=who)=>$(id+(p||'')),toastT=[0,0];
function toastTo(t,p){const e=h('toast',p);e.textContent=t;e.classList.add('on');clearTimeout(toastT[p]);toastT[p]=setTimeout(()=>e.classList.remove('on'),1500)}
function tapStart(c){if(state==='count'&&cdown<.45||state==='race'&&clock-T0<.22)c.fly=true;if(state==='race'&&c.fly&&clock-T0<.3)flyingStart(c)}
function flyingStart(c){if(!c.fly)return;c.fly=false;c.boost=1.9;c.arm=1;c.sv=0;c.v=max(c.v,3);voice();toastTo('Flying start!',c.i)}
function chatter(c,o,r){const t=clock-T0,toast=t=>toastTo(t,who);if(state!=='race'){c.rk=r;return}if(t<1)c.said=c.drafting=false;
 if(c.rk&&r!==c.rk&&t>4){if(clock-c.gapT>1.6){c.gapT=clock;toast(r<c.rk?`You passed ${o[r].mr}`:`${o[r-2].mr} passed you`)}}c.rk=r;
 if(!c.said&&c.d>L-250){c.said=true;toast('Final stretch!')}
 if(c.draft>.9&&!c.drafting){c.drafting=true;toast('Slipstream! Bulls recover faster')}if(c.draft<.05)c.drafting=false;
 const a=o[r-2],b=o[r];h('gap').textContent=mode==='trial'?ghostGap(c):[a&&!a.fin&&`▲ ${a.mr} ${max(0,a.d-c.d).toFixed(0)} m`,b&&`▼ ${b.mr} ${max(0,c.d-b.d).toFixed(0)} m`].filter(Boolean).join('   ')}
function hud(){const c=me(),o=order(),r=o.indexOf(c)+1;chatter(c,o,r);h('pos').innerHTML=mode==='trial'?'':`${r}<small>/6</small>`;h('time').textContent=state==='count'?'0:00.0':fmt(c.fin||clock-T0);h('spd').innerHTML=`${Math.round(c.v*3.6)}<small> km/h</small>`;
 const s=h('stam').querySelector('i');s.style.width=c.st+'%';s.style.background=c.tired?'#c4143c':'';h('stam').querySelector('span').textContent=c.tired?'Bulls are tired. Let them recover':"Bulls' stamina";
 for(const o of all)(who?o.dot1:o.dotEl).style.left=clamp(o.d/L*100,0,100)+'%'}
function begin(m=mode){initAudio();run++;setMode(m);reset();REC.length=trace.length=tick=0;if(m==='trial')loadGhost();for(const c of all)c.dotEl.hidden=c.dot1.hidden=!carts.includes(c);for(const p of[0,1]){carts[p]&&(carts[p].fly=false);h('gap',p).textContent=h('msg',p).textContent='';h('toast',p).classList.remove('on')}$('menu').hidden=$('end').hidden=true;$('shop').hidden=true;document.activeElement?.blur();if(official)parade();else countdown()}
// season points and money: recomputed from the state before the race until every rival is home
function settle(){if(!pre)return;Object.assign(save,structuredClone(pre));const o=order(),r=o.indexOf(me());o.forEach((c,p)=>save.pts[c.i]+=PTS[p]);save.money+=PRIZE[r];save.hist[save.race]=r+1;save.race++;store()}
function finish(){state='end';mark=clock;run++;const r=order().indexOf(me())+1,t=me().fin,H=$('end').querySelector('h2');$('end').className='';$('hud1').hidden=true;$('again').hidden=official;$('rep').hidden=false;
 if(mode==='trial'){const old=gs?.t||0,b=!old||t<old;if(b){const o={t,s:trace.slice()};try{localStorage[GK(sel)]=JSON.stringify(o)}catch{}gs=o}
  H.textContent=b?'New record!':`${(t-old).toFixed(1)} s behind your ghost`;$('best').textContent=`Your time ${fmt(t)}.`+(old?b?` ${(old-t).toFixed(1)} s faster than before. This run is your new ghost.`:` Best ${fmt(old)}.`:' This run is now your ghost. Race again to beat it.')}
 else if(mode==='two'){const o=order(),a=o.indexOf(carts[0])+1,b=o.indexOf(carts[1])+1;H.textContent=`Player ${a<b?1:2} ${min(a,b)<2?'wins!':'finishes ahead'}`;$('best').textContent=`Player 1 came ${nth(a)}, player 2 came ${nth(b)}.`;say(min(a,b)<2?'win':'good',1)}
 else{const best=save.best[sel];if(!best||t<best)save.best[sel]=t;if(official){pre=structuredClone(save);settle()}else store();
  H.textContent=r===1?'जिंकलास! You won!':`You came ${nth(r)}`;$('best').textContent=[official?`Prize money ${rs(PRIZE[r-1])}, ${PTS[r-1]} season points.`:'Practice race, no prize.',!best||t<best?'New best time here.':`Your best time here: ${fmt(best)}.`].join(' ');
  say(r===1?'win':r<4?'good':'lost',1,order()[0].mr)}
 $('next').textContent=official?'Continue':'Back to village';$('next').onclick=()=>{if(!official)return leave();settle();pre=null;r<4?prize():save.race>4?crown():leave()};
 const k=run;if(!AUTO)setTimeout(()=>{if(state==='end'&&k===run&&$('end').hidden)calm?showEnd():startReplay()},1500)}
const row=(c,i,...x)=>`<tr class="${c.i<humans?'me':''}"><td>${i+1}</td><td>${esc(c.mr)}${c.i<humans?humans>1?` (player ${c.i+1})`:' (you)':''}</td>${x.map(v=>`<td>${v}</td>`).join('')}</tr>`;
function table(){if(state!=='end')return;settle();$('end').querySelector('table').hidden=mode==='trial';$('end').querySelector('table').innerHTML=`<tr><th></th><th>Cart</th><th>Time</th>${official?'<th>Season</th>':''}</tr>`+order().map((c,i)=>row(c,i,c.fin?fmt(c.fin):'still racing',...official?[save.pts[c.i]]:[])).join('')}
// season over
function crown(){setMode('race');state='crown';$('menu').hidden=true;const o=[...carts].sort((a,b)=>save.pts[b.i]-save.pts[a.i]||a.i-b.i),r=o.indexOf(me())+1;const T=$('end').querySelector('table');ceremony(o);T.hidden=false;say('crown',1);
 $('end').querySelector('h2').textContent=r===1?'🏆 Season champion!':`Season ${save.yr}: you came ${nth(r)}`;$('best').textContent=r===1?`The village elders hand you the trophy and ${rs(CROWN)}.`:'Train your bulls and come back stronger. You keep your money, bulls and training.';
 $('end').querySelector('table').innerHTML='<tr><th></th><th>Cart</th><th>Points</th></tr>'+o.map((c,i)=>row(c,i,save.pts[c.i])).join('');
 $('again').hidden=true;$('end').hidden=false;$('next').textContent=`Start season ${save.yr+1}`;$('next').onclick=()=>{if(r===1){save.money+=CROWN;save.crowns=(save.crowns||0)+1}save.yr++;save.race=0;save.pts=[0,0,0,0,0,0];save.hist=[];store();leave()};$('next').focus()}
// village menu
function build(){setTrack(sel);setSky();S.remove(WORLD);WORLD.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLineSegments)return;o.geometry.dispose();const m=o.material;if(m!==MAT&&m!==skinMat&&m!==folkMat&&m!==HMAT){m.map?.dispose();m.dispose()}o.dispose?.()});
 WORLD=new THREE.Group;LOD.length=0;makeWorld();makeItems();S.add(WORLD);state='menu';setMode('race');reset();snap=[1,1]}
async function travel(i){if(i===sel&&WORLD.children.length)return menu();sel=i;state='menu';$('go').disabled=true;$('go').textContent=`Travelling to ${VIL[i].en}…`;$('hud').hidden=$('end').hidden=true;$('menu').hidden=false;$('vil').inert=true;await new Promise(r=>setTimeout(r,60));build();$('vil').inert=false;menu()}
function leave(){run++;if(state==='end'||state==='replay'){settle();pre=null}$('skip').hidden=$('tag').hidden=true;$('msg').textContent='';$('cap').className='';hush();if(save.race>4)return crown();travel(/race|count|parade/.test(state)||!official&&/end|replay/.test(state)?sel:save.race)}
function menu(){setMode('race');state='menu';if(save.race>4)return crown();if(carts[0].d||carts.some(c=>c.fin))reset();snap=[1,1];$('hud').hidden=$('end').hidden=true;$('menu').hidden=false;const v=VIL[sel];
 $('where').textContent=`Season ${save.yr}, race ${save.race+1} of 5. ${v.about}.`;$('go').disabled=false;$('go').textContent=sel===save.race?`Race at ${v.en}`:`Practise at ${v.en}`;$('shopb').textContent=`Bulls and cart · ${rs(save.money)}`;
 $('vil').innerHTML=VIL.map((q,i)=>`<button data-i="${i}" aria-pressed="${i===sel}"><b>${q.mr}</b><span>${q.en}</span><small>${save.hist[i]?nth(save.hist[i]):i===save.race?'Next race':'Practice'}</small></button>`).join('')}
$('vil').onclick=e=>{const b=e.target.closest('button');if(b)travel(+b.dataset.i)};
// bulls and cart: a list of offers, each {id,title,note,cost,on,buy}
function refit(){dressTeam();const o=carts[0],n=makeTeam(0);S.remove(o.root);n.dotEl=o.dotEl;n.dot1=o.dot1;carts[0]=all[0]=n;reset()} // ponytail: old driver geometry is left to the GC, a few MB per purchase
function shop(on=true){$('shop').hidden=!on;$('menu').hidden=on;if(on)drawShop();else menu();snap=[1,1]}
const buyBtn=(k,i,cost,owned,on,label)=>`<button data-k="${k}" data-i="${i}" ${on||!owned&&cost>save.money?'disabled':''}>${on?label||'In use':owned?'Use':rs(cost)}</button>`;
function drawShop(){const has=id=>save.own.includes(id);$('cash').textContent=rs(save.money);const hex=c=>'#'+c.toString(16).padStart(6,'0');
 $('stock').innerHTML='<h3>Your pair</h3>'+PAIRS.map((p,i)=>`<div class="it"><div><b>${p.n}</b><small>${p.about}</small></div>${buyBtn('pair',i,p.cost,!i||has('pair'+i),save.pair===i,'Racing')}</div>`).join('')
 +'<h3>Training</h3>'+Object.entries(TRAIN).map(([k,[n,a]])=>{const l=lvl(k);return`<div class="it"><div><b>${n}</b><small>${a}. Level ${l} of 3</small><i class="lv"><i style="width:${l/3*100}%"></i></i></div>${buyBtn('lv',k,TCOST[l],false,l>2,'Full')}</div>`}).join('')
 +Object.entries(WEAR).map(([k,[n,l]])=>`<h3>${n}</h3>`+l.map(([t,c,v],i)=>`<div class="it"><div><b>${Array.isArray(v)?[...new Set(v)].map(c=>`<i class="sw" style="background:${hex(c)}"></i>`).join(''):''}${t}</b></div>${buyBtn(k,i,c,!i||has(k+i),save.wear[k]===i)}</div>`).join('')).join('')}
$('stock').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const{k,i}=b.dataset,pay=c=>{if(c>save.money)return false;save.money-=c;initAudio();tone(990,990,.12,.15);tone(1480,1480,.1,.25,.08);return true};
 if(k==='lv'){if(!pay(TCOST[lvl(i)]))return;save.lv[i]++}else{const id=k+i,cost=k==='pair'?PAIRS[i].cost:WEAR[k][1][i][1];if(+i&&!save.own.includes(id)){if(!pay(cost))return;save.own.push(id)}if(k==='pair')save.pair=+i;else save.wear[k]=+i;refit()}
 store();drawShop();($('stock').querySelector(`button[data-k="${k}"][data-i="${i}"]:not(:disabled)`)||$('done')).focus({preventScroll:true})};
for(const i of[0,1]){$('n'+i).value=save.names[i];$('n'+i).onchange=e=>{save.names[i]=e.target.value.trim()||fresh().names[i];e.target.value=save.names[i];dressTeam();carts[0].mr=TEAMS[0][0];store()}}
$('go').onclick=()=>{official=sel===save.race;begin('race')};$('trial').onclick=()=>{official=false;begin('trial')};$('two').onclick=()=>{official=false;begin('two')};$('again').onclick=()=>begin();$('rep').onclick=startReplay;$('skip').onclick=skip;$('two').hidden=touch;$('shopb').onclick=()=>shop();$('done').onclick=()=>shop(false);$('quit').onclick=leave;

/* ---------- loop ---------- */
let last=0,acc=0,slowT=0,tabT=0;
function size(){R.setPixelRatio(dpr);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();pm.uniforms.k.value=innerHeight*dpr*.9}
addEventListener('resize',size);
function frame(now){const raw=(now-last)/1000||0,dt=min(raw,.1);last=now;uT.value+=dt;who=0;uP.value.copy(me().root.position);let pd=dt;
 if(state==='count'){const p=Math.ceil(cdown);cdown-=dt;const n=Math.ceil(cdown),m=t=>{for(const p of[0,1])h('msg',p).textContent=t};m(['','१','२','३','तयार?'][n]||'');if(n!==p&&n>0)tone(520,500,.25,.2);if(cdown<=0){state='race';T0=clock;m('पळा!');for(const c of carts.slice(0,humans))flyingStart(c);tone(780,760,.35,.5);setTimeout(()=>{if(state!=='count')m('')},1100)}}
 if(state==='parade'&&((paraT+=dt)>9||paraT>1&&carts.every(c=>c.d>-1&&c.v<.3)))skip();
 if(state==='replay'){pd=dt*.36;rt+=pd;acc=0;show(rt);if(rt>mark+.75||rt>=REC.at(-1).t)endReplay()}
 else{drive();acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}}
 for(const c of carts)if(!c.off)pose(c,pd);moveGhost(dt);commentate();
 const c=me(),show3=state==='prize'||state==='crown',nr=show3||state==='parade'?1:max(1-ss(60,150,c.d),ss(L-230,L-120,c.d),...[270,480,700,840].map(q=>.75*exp(-(((c.d-q)/40)**2))));if(show3)moveCrowd(dt);
 heat=lerp(heat,state==='race'?.12+.88*ss(L-380,L-60,lead()):state==='end'||show3?1:state==='parade'?.5:0,1-exp(-dt*2));
 if(state!=='menu'){if(c.d>L-60&&Math.random()<dt*3)gulal(at(pick([-1,1])*rr(show3?7:14,show3?12:17),clamp(c.d+rr(show3?-8:5,show3?6:40),0,L+70)),22);if((state==='count'||state==='parade')&&Math.random()<dt*(state==='parade'?3:1.4))gulal(at(pick([-1,1])*15.5,rr(-8,30)),16)}
 if(A){const q=state==='replay'?.35:1;crowdG.gain.setTargetAtTime((.05+.34*nr)*q*(talking()?.6:1),A.currentTime,.3);rainG.gain.setTargetAtTime(TR.rain?.16:0,A.currentTime,.4);rollG.gain.setTargetAtTime(c.v/12*.5*q,A.currentTime,.1);if(state!=='replay')dhol((state==='menu'?.2:.15+.55*max(nr,heat*.9))*(talking()?.45:1))}
 showItems(uT.value);
 if((state==='end'||show3)&&!calm&&Math.random()<dt*2.6){const p=at(rr(-24,24),show3?PZ-rr(14,34):min(L+75,c.d+rr(10,40))),y=p.y+rr(9,17),k=pick(SPARK);for(let i=0;i<54;i++){const t=rr(0,2*PI),f=Math.acos(rr(-1,1)),v=rr(6,8.5);puff(p.x,y,p.z,sin(f)*cos(t)*v,cos(f)*v,sin(f)*sin(t)*v,rr(.2,.36),rr(.9,1.6),1,k,4)}hit(170,.7,.55,.4);hit(2600,.8,.12,.5,.12)}
 stepDust(pd);if(state==='end'&&!$('end').hidden&&(tabT-=dt)<0){tabT=.3;table()}
 const n=split()?2:1,W=innerWidth/n;R.setScissorTest(n>1);for(who=0;who<n;who++){R.setViewport(who*W,0,W,innerHeight);R.setScissor(who*W,0,W,innerHeight);draw(dt)}who=0;
 // keep it smooth: drop resolution when frames run long
 if(!document.hidden&&raw<.5){slowT=raw>.024?slowT+raw:max(0,slowT-raw*2);if(slowT>1.5&&dpr>.75){dpr=max(.7,dpr*.82);slowT=0;size()}else if(slowT>1.5){slowPC=true;slowT=0}}}
function draw(dt){camera(dt);lod();const c=me(),chase=race1P()&&!views[who];
 for(const o of carts){cartLod(o);o.drv.B.head.scale.setScalar(o===c&&fpp(o)?.001:1);if(o.off){o.root.visible=false;continue}if(o===c){o.root.visible=true;if(o.tag)o.tag.visible=false;continue}
  const g=c.d-o.d;o.root.visible=state==='menu'?!(o.u>c.u&&o.u<c.u+9):!chase||!(g>3&&g<13&&abs(o.u-c.u)<2.1);if(o.tag){o.tag.visible=state!=='prize'&&state!=='crown';o.tag.material.opacity=ss(5,10,o.root.position.distanceTo(cam.position))}} // rival between chase camera and player: hide it
 if(!$('hud').hidden)hud();
 if(__g.drvCam){const[i,a,b]=__g.drvCam,p=carts[i].root.position;cam.fov=32;cam.near=.05;cam.position.set(p.x+a[0],p.y+a[1],p.z+a[2]);cam.lookAt(p.x+b[0],p.y+b[1],p.z+b[2]);cam.updateProjectionMatrix();lod()} // close-up inspection camera
 R.render(S,cam)}
function selftest(){const all=VIL.map((v,i)=>{sel=i;official=i===save.race;setTrack(i);return race1()});
 if(save.race!==5||save.pts.reduce((a,b)=>a+b)!==150||save.money!==save.hist.reduce((a,h)=>a+PRIZE[h-1],0))throw Error('season did not add up '+JSON.stringify(save));
 document.title='SELFTEST OK '+all.join(' | ');console.log(document.title);state='menu';official=false;pre=null;Object.assign(save,fresh())}
function race1(){const seen={air:0};pre=null;reset();state='race';T0=clock;let n=0;while(carts.some(c=>!c.fin)&&n++<60*240){step(1/60);for(const c of carts)if(c.air){seen.air++;if(!RAMPS.some(q=>c.d>q[0]-3&&c.d<q[0]+13))throw Error('jumped with no ramp at '+c.d)}for(const c of carts)if(!isFinite(c.d+c.u+c.v)||abs(c.u)>WALL+1.3)throw Error('cart left the track '+c.i)}
 const t=carts.map(c=>+c.fin.toFixed(1));settle();if(t.some(x=>x<70||x>130))throw Error('bad finish times '+t);for(const k of['gul','arch'])if(!ITEMS.some(o=>o.t===k&&(o.hit||k==='arch'&&carts.some(c=>c.arc>0))))throw Error('nobody reached '+k);if(!seen.air)throw Error('no cart ever jumped');return t}
async function boot(){const say=async t=>{$('go').textContent=t;await new Promise(r=>setTimeout(r,20))};
 await Promise.race([Promise.all(['700 40px Khand','600 20px Mukta'].map(f=>document.fonts.load(f,'भव्य a'))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
 await say('Waking the bulls…');const base=sculpt(bullPrims,.027,BULLB),bh=sculpt(bullHead.filter(p=>!isEar(p)),.0125);bullGeos=COATS.map(c=>recolour(base,c));bullHeads=COATS.map(c=>recolour(bh,c));const er=sculpt(bullHead.filter(p=>isEar(p)&&p.a[0]>0),.0125),el=sculpt(bullHead.filter(p=>isEar(p)&&p.a[0]<0),.0125);bullEars=COATS.map(c=>[el,er].map((e,i)=>{const g=recolour(e,c);g.attributes.position=g.attributes.position.clone();return g.translate(i?-EARP[0]:EARP[0],-EARP[1],-EARP[2])}));const bl=sculpt(bullPrims,.038,BULLB),hl=sculpt(bullHead,.024);bullLo=COATS.map(c=>recolour(bl,c));tailGeos=[0xe4dccf,0x55565a].map(tailGeo);bullHeadLo=COATS.map(c=>recolour(hl,c));
 await say('Calling the drivers…');drvGeo=sculpt(drvPrims,.017,DRVB);drvFine=sculpt(drvPrims,.0115,DRVB);{const q=[curl,beard,goatee].map(b=>[...face,...b,...hairP,...turban]);headGeo=q.map(p=>sculpt(p,.0066));headLo=q.map(p=>sculpt(p,.018))}drvLo=sculpt(drvPrims,.03,DRVB);handGeos=[hand.map(p=>({...p,a:[-p.a[0],p.a[1],p.a[2]],b:[-p.b[0],p.b[1],p.b[2]]})),hand].map(p=>sculpt(p,.0048));dressTeam();for(let i=0;i<6;i++){carts.push(makeTeam(i));const e=document.createElement('i');e.style.background='#'+TEAMS[i][2].toString(16).padStart(6,'0');if(!i)e.className='me';$('line').append(e);carts[i].dotEl=e}all.push(...carts);{const q=$('hud').cloneNode(true);for(const e of q.querySelectorAll('button,[id=pad]'))e.remove();for(const e of[q,...q.querySelectorAll('[id]')])e.id+='1';$('hud').after(q);[...h('line',1).children].forEach((e,i)=>{all[i].dot1=e;e.className=i===1?'me':''})}
 await say('Gathering the village…');size();loadVoice();if(AUTO)selftest();sel=min(save.race,4);build();R.setAnimationLoop(frame);
 menu();$('go').focus()}
window.__g={say,talking,get voice(){return VB&&VB.duration},get ghost(){return ghost},REC,all,views,skip,startReplay,crown,prize,heat:()=>heat,save,VIL,build,menu,shop,travel,finish,settle,refit,ITEMS,RAMPS,shout,frame,uT,drvCam:null,carts,step,pose,reset,S,R,get state(){return state},set state(s){state=s},setView,begin,cam};
boot().catch(e=>{console.error(e);$('go').textContent='Could not start: '+e.message});

