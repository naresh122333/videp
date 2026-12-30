// Shared 3D parts and timing helpers. Everything is a pure function of time.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {T};
// ?v=1 switches to vertical 9:16
export const VERT=new URLSearchParams(location.search).get('v')==='1',W=VERT?1080:1920,H=VERT?1920:1080;
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k;
export const pop=(a,t,d=.5)=>{t=cl((t-a)/d);return t<=0?0:1+2.7*(t-1)**3+1.7*(t-1)**2};
export const win=(a,b,t,f=.3)=>ss(a,a+f,t)*(1-ss(b-f,b,t));
export const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.45,...o});
export const C={metal:M('#cfd5df',{metalness:.9,roughness:.25}),brass:M('#e0a935',{metalness:.85,roughness:.3}),red:'#e8323c',blue:'#2563eb',cream:'#f3d9a8',navy:'#22315f'};
export const add=(par,g,m,p=[0,0,0],sh=true)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.castShadow=sh;o.receiveShadow=true;par.add(o);return o};
export const box=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)),cyl=(a,b,h,s=48,open=false)=>new T.CylinderGeometry(a,b,h,s,1,open);
export const grp=(par,p=[0,0,0])=>{const g=new T.Group();g.position.set(...p);par.add(g);return g};
export const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
export function stage({bg='#16255a',floor='#2a3f86',key=2.2,envI=.45,floorY=-.3}={}){
 const s=new T.Scene();s.background=new T.Color(bg);s.fog=new T.Fog(bg,VERT?30:18,VERT?62:40);s.environment=env;s.environmentIntensity=envI;
 const k=new T.DirectionalLight('#fff1dd',key);k.position.set(-4,9,6);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-9,right:9,top:9,bottom:-9});k.shadow.bias=-.0005;k.shadow.normalBias=.03;s.add(k);s.key=k;
 if(floor)add(s,new T.PlaneGeometry(120,120),M(floor,{roughness:.9}),[0,floorY,0]).rotation.x=-Math.PI/2;return s}
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c)})();
export const glow=(par,p,col='#ffb63a')=>{const o=new T.Sprite(new T.SpriteMaterial({map:glowT,color:col,transparent:true,toneMapped:false,depthWrite:false}));o.position.set(...p);par.add(o);o.set=(v,size)=>{o.visible=v>.001;o.material.opacity=v;o.scale.set(size,size,1)};return o};
// cell along x, + terminal at x=1.04, - terminal at x=-1.03
export function cell(par,p=[0,0,0]){const g=grp(par,p),c=(r,h,m,x)=>{add(g,cyl(r,r,h),m,[x,0,0]).rotation.z=Math.PI/2};
 c(.46,1.25,M(C.navy),-.35);c(.462,.6,M('#ff8a1f'),.56);c(.4,.06,C.metal,.88);c(.15,.16,C.metal,.96);c(.4,.06,C.metal,-1);
 const w=M('#fff',{emissive:'#fff',emissiveIntensity:.3});for(const a of [0,1,2,3]){const h=grp(g);h.rotation.x=a*Math.PI/2;add(h,box(.3,.03,.08,.01),w,[.56,.465,0]);add(h,box(.08,.03,.3,.01),w,[.56,.465,0]);add(h,box(.3,.03,.08,.01),w,[-.62,.465,0])}return g}
// lamp: base on y=0, terminals at (+-.27,.5,0), bulb centre y=1.45
export function lamp(par,p=[0,0,0],{light=true,base=true}={}){const g=grp(par,p);
 if(base)add(g,cyl(.62,.7,.22),M('#33426f'),[0,.11,0]);add(g,cyl(.27,.27,.5),M('#c4cad6',{metalness:.9,roughness:.35}),[0,.46,0]);
 for(let i=0;i<4;i++)add(g,new T.TorusGeometry(.275,.025,8,40),M('#9aa2b2',{metalness:.9}),[0,.32+i*.1,0]).rotation.x=Math.PI/2;
 const pr=[[.25,.7],[.29,.85],[.5,1.12],[.62,1.45],[.56,1.78],[.36,2.02],[0,2.12]].map(q=>new T.Vector2(...q));
 const gm=new T.MeshPhysicalMaterial({color:'#fff',roughness:.05,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,emissive:'#ffc84a',emissiveIntensity:0});add(g,new T.LatheGeometry(new T.SplineCurve(pr).getPoints(40),64),gm,[0,0,0],false);
 const fm=M('#6b6b6b',{emissive:'#ff7a1a',emissiveIntensity:0}),fil=(a,b)=>{const q=[];for(let i=0;i<=80;i++){const u=mix(a,b,i/80);q.push(V(-.24+.48*u,1.45+.05*Math.sin(u*50),.05*Math.cos(u*50)))}return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(q),200,.015,10),fm,[0,0,0],false)};
 const whole=fil(0,1),broken=[fil(0,.42),fil(.6,1)];broken[0].rotation.z=-.06;
 for(const s of [-1,1])add(g,new T.TubeGeometry(new T.LineCurve3(V(.08*s,.7,0),V(.24*s,1.45,0)),2,.017,8),C.brass,[0,0,0],false);
 const gl=glow(g,[0,1.45,0]),pl=new T.PointLight('#ffc45a',0,14,1.6);pl.position.y=1.6;if(light)g.add(pl);
 const hot=new T.Color('#ffb52e'),warm=new T.Color('#ff3b00');
 g.set=(v,{fused=false,t=0,halo=1}={})=>{whole.visible=!fused;broken.forEach(o=>o.visible=fused);fm.emissive.copy(warm).lerp(hot,ss(.2,.8,v));fm.emissiveIntensity=v*9;gm.emissiveIntensity=v*.45;pl.intensity=v*24;gl.set(v*.6*halo,4.4*(1+.02*Math.sin(t*5)))};g.set(0);return g}
// LED: legs end at y=0 (long, x=+.3) and y=.45 (short, x=-.3)
export function led(par,p=[0,0,0],col='#ff3344'){const g=grp(par,p),m=new T.MeshPhysicalMaterial({color:col,roughness:.15,transparent:true,opacity:.78,emissive:col,emissiveIntensity:.05});
 add(g,cyl(.62,.62,.9),m,[0,2.55,0]);add(g,new T.SphereGeometry(.62,48,24,0,Math.PI*2,0,Math.PI/2),m,[0,3,0]);add(g,cyl(.74,.74,.16),m,[0,2.08,0]);
 add(g,box(.09,2.2,.09,.02),C.metal,[.3,1.1,0]);add(g,box(.09,1.75,.09,.02),C.metal,[-.3,1.325,0]);
 add(g,box(.16,.5,.1,.02),C.metal,[.24,2.4,0]);add(g,box(.4,.5,.1,.02),C.metal,[-.2,2.45,0]);
 const gl=glow(g,[0,2.8,0],col),pl=new T.PointLight(col,0,14,1.6);pl.position.set(0,2.8,1);g.add(pl);
 g.set=(v,t=0)=>{m.emissiveIntensity=.05+v*2.2;pl.intensity=v*26;gl.set(v*.65,4.6*(1+.02*Math.sin(t*5)))};g.set(0);return g}
// torch along x, lens at +x. set(open 0..1, lit 0..1, slide 0..1)
export function torch(par,p=[0,0,0],{cells=true}={}){const g=grp(par,p),shell=M('#e8323c',{roughness:.35}),dark=M('#20283f'),b=grp(g),h=grp(g),cap=grp(g),x=(o)=>{o.rotation.z=Math.PI/2;return o};
 x(add(b,cyl(.62,.62,4.3,48,true),Object.assign(shell.clone(),{side:T.DoubleSide}),[-.2,0,0]));for(let i=0;i<5;i++)x(add(b,new T.TorusGeometry(.625,.03,8,48),dark,[-1.8+i*.35,0,0])).rotation.set(0,Math.PI/2,0);
 const sl=add(b,box(.42,.14,.26),M('#fff'),[.7,.68,0]);add(b,box(1,.08,.36),dark,[.8,.62,0]);
 x(add(cap,cyl(.64,.64,.3),dark,[-2.45,0,0]));
 const cone=add(h,cyl(1.05,.62,.9,48,true),Object.assign(shell.clone(),{side:T.DoubleSide}),[2.35,0,0]);cone.rotation.z=-Math.PI/2;x(add(h,cyl(1.08,1.08,.25,48,true),Object.assign(dark.clone(),{side:T.DoubleSide}),[2.9,0,0]));
 const refl=add(h,cyl(.98,.2,.6,48,true),M('#f2f4f8',{metalness:.95,roughness:.12,side:T.DoubleSide}),[2.55,0,0]);refl.rotation.z=-Math.PI/2;
 const bm=M('#fff6d8',{emissive:'#ffd36b',emissiveIntensity:0});add(h,new T.SphereGeometry(.17,24,16),bm,[2.55,0,0]);x(add(h,cyl(.12,.12,.4),C.metal,[2.3,0,0]));
 const lens=x(add(h,cyl(1,1,.03),new T.MeshPhysicalMaterial({color:'#dff1ff',transparent:true,opacity:.22,roughness:.05,depthWrite:false,emissive:'#ffe9a8',emissiveIntensity:0}),[2.95,0,0],false));
 const cs=cells?[cell(g,[-1.25,0,0]),cell(g,[.82,0,0])]:[],gl=glow(h,[3.1,0,0],'#ffd978');
 g.cells=cs;g.set=(o,lit,slide=lit,t=0)=>{b.position.set(0,o*2.1,-o*.6);cap.position.x=-o*1.3;h.position.x=o*1.3;sl.position.x=.62+.36*slide;bm.emissiveIntensity=lit*8;lens.material.emissiveIntensity=lit*1.4;gl.set(lit*.7,3.4)};g.set(0,0);return g}
export function wire(par,pts,col=C.red,r=.07){const c=path(pts),m=M(col,{emissive:col,emissiveIntensity:0}),o=add(par,new T.TubeGeometry(c,160,r,14),m);o.curve=c;o.pulse=v=>m.emissiveIntensity=v;return o}
export function path(p,r=.3){const c=new T.CurvePath();p=p.map(q=>V(...q));let a=p[0];for(let i=1;i<p.length;i++){const q=p[i];if(i<p.length-1){const n=p[i+1],rr=Math.min(r,a.distanceTo(q)*.49,q.distanceTo(n)*.49),x=q.clone().add(a.clone().sub(q).setLength(rr)),y=q.clone().add(n.clone().sub(q).setLength(rr));c.add(new T.LineCurve3(a,x));c.add(new T.QuadraticBezierCurve3(x,q,y));a=y}else c.add(new T.LineCurve3(a,q))}return c}
// dots that travel along a list of paths, + to -
export function flow(par,paths,n=34,speed=1.4){const cs=paths.map(p=>p.getPointAt?p:path(p)),L=cs.map(c=>c.getLength()),tot=L.reduce((a,b)=>a+b),m=new T.MeshBasicMaterial({color:'#ffe600',toneMapped:false}),d=[...Array(n)].map(()=>add(par,new T.SphereGeometry(.105,18,12),m,[0,0,0],false));
 const at=s=>{s=((s%tot)+tot)%tot;for(let i=0;i<cs.length;i++){if(s<L[i])return cs[i].getPointAt(s/L[i]);s-=L[i]}return cs.at(-1).getPointAt(1)};
 return(v,t)=>d.forEach((o,j)=>{o.visible=v>.01;if(o.visible){o.scale.setScalar(v);o.position.copy(at(j*tot/n+t*speed)).y+=.06}})}
export const boardTop=(par,w,d,col=C.cream)=>add(par,box(w,.3,d,.14),M(col,{roughness:.7}),[0,-.15,0]);
export const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{x,t,w,h}};
