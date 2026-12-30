import {T,V,VERT,cl,ss,mix,pop,win,M,C,add,box,cyl,grp,stage,glow,cell,lamp,led,torch,wire,path,flow,boardTop,canvasTex} from 'engine';
const RED='#dc2626',GREEN='#16a34a',vis=(o,v)=>{o.visible=v};
// circuit loop used in several scenes: cell in front, lamp at the back, + on the right
const X=2.7,ZF=1.7,ZB=-1.6,Y=.3;
const RIGHT=[[1.04,.48,ZF],[X,.48,ZF],[X,Y,ZB],[.27,.5,ZB]],LEFT=[[-.27,.5,ZB],[-X,Y,ZB],[-X,.48,ZF],[-1.03,.48,ZF]];
function drawingPin(par,p){const g=grp(par,p);add(g,cyl(.24,.24,.07),C.brass,[0,.05,0]);add(g,cyl(.1,.16,.14),C.brass,[0,.15,0]);return g}
function fingerHand(par,p){const g=grp(par,p),s=M('#c98a5b',{roughness:.6});add(g,box(1.25,.42,1.15,.2),s);[[-.45,1.0],[-.15,.55],[.15,.5],[.45,.45]].forEach(([x,l],i)=>{if(i===0){add(g,new T.CapsuleGeometry(.15,1.15,8,16),s,[x+.02,0,-1.1]).rotation.x=Math.PI/2}else add(g,new T.CapsuleGeometry(.15,l,8,16),s,[x,-.12,-.62]).rotation.x=Math.PI/2});add(g,new T.CapsuleGeometry(.16,.6,8,16),s,[-.8,-.05,.05]).rotation.set(Math.PI/2,0,.6);add(g,box(1,.4,1.5,.2),s,[0,0,1.1]);add(g,box(1.12,.5,.7,.12),M('#2f9e6e'),[0,0,1.95]);
 const w=new T.MeshPhysicalMaterial({color:'#8fd3ff',transparent:true,opacity:.75,roughness:.05});g.drops=[[-.43,-1.75],[-.1,-.9],[.3,-.5],[-.6,.1],[.45,.3]].map(([x,z],i)=>{const o=add(g,new T.SphereGeometry(.11,20,14),w,[x,-.1,z],false);o.o=i*.23;return o});return g}
function socket(par,p){const g=grp(par,p);add(g,box(2.6,2.6,.25,.15),M('#f7f8fb'));const d=M('#1b2136');for(const [x,y,r] of [[-.25,.75,.17],[-.65,.05,.12],[.15,.05,.12]]){const h=add(g,cyl(r,r,.05),d,[x-.1,y-.2,.13]);h.rotation.x=Math.PI/2}add(g,box(.55,.95,.1),M('#e3e7ef'),[.8,.05,.14]);const k=add(g,box(.42,.8,.16),M('#fff'),[.8,.05,.18]);k.rotation.x=.12;g.knob=k;return g}
function safetySwitch(par,p){const g=grp(par,p);g.card=add(g,box(1.7,.1,2.5,.04),M('#8a5a34',{roughness:.95}),[0,.02,0]);g.a=drawingPin(g,[0,.05,.75]);g.b=drawingPin(g,[0,.05,-.75]);g.pin=grp(g,[0,.27,.75]);
 const c=new T.CatmullRomCurve3([[.09,0,-1.5],[.09,0,-.2],[.1,0,.12],[0,0,.24],[-.1,0,.12],[-.09,0,-.2],[-.09,0,-1.5]].map(q=>V(...q)));add(g.pin,new T.TubeGeometry(c,100,.032,10),C.metal);add(g.pin,box(.3,.12,.24,.05),C.metal,[0,0,-1.52]);return g}

export const scenes={
intro({L,E,S,Z,at,label,title}){
 const sc=stage({bg:'#0a1026',floor:'#5b4636',key:.0,envI:.0,floorY:0}),wall=add(sc,box(18,8,.2),M('#7f8fc4',{roughness:.95}),[0,4,-5]);
 add(sc,box(3,2.6,.12),M('#fff'),[-4.6,3.9,-4.88]);const sky=add(sc,box(2.7,2.3,.14),new T.MeshBasicMaterial({color:'#0c1c4d'}),[-4.6,3.9,-4.86],false);add(sc,new T.CircleGeometry(.36,40),new T.MeshBasicMaterial({color:'#fff3c4'}),[-4.1,4.4,-4.77],false);for(const [x,y] of [[-5.4,4.6],[-5.1,3.6],[-4.6,3.3],[-3.8,3.5],[-5.6,4]])add(sc,new T.CircleGeometry(.03,12),new T.MeshBasicMaterial({color:'#fff'}),[x,y,-4.77],false);add(sc,box(.08,2.3,.18),M('#fff'),[-4.6,3.9,-4.84]);
 add(sc,box(7,.2,3,.08),M('#a8703c'),[0,1.4,.6]);for(const [x,z] of [[-3.1,-.6],[3.1,-.6],[-3.1,1.8],[3.1,1.8]])add(sc,box(.2,1.4,.2),M('#8a5a2e'),[x,.7,z]);
 const cols=['#e8323c','#2563eb','#16a34a'];cols.forEach((c,i)=>add(sc,box(1.5-.1*i,.2,1.05),M(c),[2.4,1.6+.2*i,.5]).rotation.y=.2-.15*i);
 const tq=torch(sc,[-.6,2.17,.9]);tq.scale.setScalar(.62);tq.rotation.y=Math.PI/2-.35;
 const amb=new T.AmbientLight('#aab4dc',.3);sc.add(amb);const moon=new T.DirectionalLight('#a9b8e8',1.1);moon.position.set(-5,6,3);sc.add(moon);const bulb=new T.PointLight('#ffe2b0',0,30,1.3);bulb.position.set(0,6.4,1);sc.add(bulb);
 const sp=new T.SpotLight('#ffe6a8',0,30,.42,.45,1.1);sp.castShadow=false;sc.add(sp,sp.target);
 const cone=new T.Mesh(cyl(.35,2.6,7,48,true),new T.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide}));cone.geometry.translate(0,-3.5,0);sc.add(cone);
 const on1=at(1,/^(వెలుగు|there)/),off1=at(1,/^(ఆగిపోతుంది|gone)/),on2=L[2]+.2;
 label(title,[960,330],[on2+1.8,Z-.3],{screen:true,cls:'big'});
 return{scene:sc,cams:[[S,[.5,4.6,12],[0,2.9,-1]],[at(0,/^(టార్చ్|torch)/i)-.6,[1.4,3.6,6.4],[-.4,2.2,.4]],[on2,[.6,4.2,11.5],[0,3.2,-2]]],update(t){
  const cut=S+1.5,fl=t<cut?1:t<cut+.35?(Math.sin(t*60)>0?.7:.1):0;bulb.intensity=fl*60;amb.intensity=.9+fl*.6;
  const lit=Math.max(win(on1,off1+.15,t,.12),ss(on2,on2+.12,t));tq.set(0,lit,lit,t);sp.intensity=lit*34;cone.visible=lit>0;cone.material.opacity=.09*lit;
  tq.updateWorldMatrix(true,true);const a=tq.localToWorld(V(3,0,0)),sw=Math.sin((t-on2)*1.1)*(t>on2?1:0)*(1-ss(on2+3,on2+5,t));tq.rotation.y=Math.PI/2-.12+sw*.4;tq.rotation.z=.1*ss(on2,on2+1,t);
  const dir=tq.localToWorld(V(4,0,0)).sub(a).normalize();sp.position.copy(a);sp.target.position.copy(a).addScaledVector(dir,5);sp.target.updateMatrixWorld();cone.position.copy(a);cone.quaternion.setFromUnitVectors(V(0,-1,0),dir)}}},
safety({L,E,S,Z,at,label,tr}){
 const sc=stage({bg:'#3a1626',floor:'#5b2438'}),s=socket(sc,[-2.6,1.9,0]);s.scale.setScalar(1.15);s.rotation.y=.25;const pl=add(sc,box(3.4,.25,1.4,.1),M(C.cream),[-2.6,-.05,0]);
 const g=grp(sc,[2.6,1.2,0]);cell(g,[0,.55,0]);cell(g,[0,-.55,.4]);const sign=grp(sc,[0,1.9,-1.2]);const sh=new T.Shape();sh.moveTo(0,1.3);sh.lineTo(-1.3,-.95);sh.lineTo(1.3,-.95);sh.closePath();add(sign,new T.ExtrudeGeometry(sh,{depth:.15,bevelSize:.08,bevelThickness:.05}),M('#ffc61a'));const b=new T.Shape([[.15,.75],[-.45,-.1],[-.05,-.1],[-.2,-.75],[.45,.12],[.05,.12]].map(q=>new T.Vector2(...q)));add(sign,new T.ExtrudeGeometry(b,{depth:.05,bevelEnabled:false}),M('#1b1b1b'),[0,-.15,.21]);
 label('no',[-1.2,3.4,.4],[at(1,/^(ఎప్పుడూ|Never)/),Z]);label('yes',[4.1,2.6,.5],[at(2,/^(టార్చ్|cells)/),Z]);label(tr('ప్లగ్ పాయింట్','Plug point'),[-2.6,.0,1.4],[L[1]+.4,Z]);label(tr('టార్చ్ సెల్స్','Torch cells'),[2.6,-.2,1.2],[L[2]+.6,Z]);
 return{scene:sc,cams:[[S,[0,2.6,7.5],[0,1.8,-1]],[L[1],[-1.6,2.4,8.2],[-1.9,1.6,0]],[L[2],[0,2.9,11.3],[0,1.4,0]]],update(t){sign.scale.setScalar(Math.max(.001,pop(S+.4,t)*(1-ss(L[1]-.2,L[1]+.3,t))));sign.rotation.y=Math.sin(t*2)*.15;vis(pl,t>L[1]-.1);s.scale.setScalar(Math.max(.001,1.15*pop(L[1]-.1,t)));g.scale.setScalar(Math.max(.001,pop(L[2],t)));g.rotation.y=Math.sin(t)*.25;g.position.y=1.2+Math.sin(t*1.7)*.08}}},
cell({L,E,S,Z,at,label,tr}){
 const sc=stage(),tq=torch(sc,[0,1,0]),g=grp(sc,[0,.75,0]),a=cell(g),b=cell(g),lp=lamp(sc,[3.2,0,0]);boardTop(sc,9.5,4.4);
 const strip=add(sc,box(.12,.6,.5),C.brass,[2.2,.62,0]);strip.visible=false;const wr=wire(sc,[[2.12,.75,0],[2.55,.62,0],[2.93,.5,0]],C.red),wl=wire(sc,[[-2.08,.75,0],[-3.6,.75,0],[-3.6,.2,1.6],[3.5,.2,1.6],[3.5,.5,0]],C.blue);
 const ph=grp(sc,[0,2,0]);add(ph,box(2,3.7,.22,.2),M('#161b2e'));add(ph,box(1.75,3.4,.05,.12),M('#0f7a4c',{emissive:'#0f7a4c',emissiveIntensity:.3}),[0,0,.11]);const bt=add(ph,box(1.2,2,.14,.08),M('#ff8a1f'),[0,-.2,.2]);add(ph,box(.4,.12,.14,.03),C.metal,[0,.86,.2]);
 const tp=at(1,/^(పాజిటివ్|positive)/),tn=at(1,/^(నెగటివ్|negative)/),j=at(2,/^(కలిపితే|next)/),fl=at(3,/^(తిప్పి|backwards)/),back=at(3,/^(అందుకే|So)/),f1=L[3]-.2;
 label('+',()=>a.localToWorld(V(1.04,.75,0)),[tp,L[2]-.1],{bg:C.red});label(tr('మెటల్ క్యాప్','Metal cap'),()=>a.localToWorld(V(1.0,-.85,0)),[at(1,/^(మెటల్|metal)/),tn-1.5]);
 label('−',()=>a.localToWorld(V(-1.05,.75,0)),[tn,L[2]-.1],{bg:C.blue});label(tr('మెటల్ డిస్క్','Metal disc'),()=>a.localToWorld(V(-1.05,-.85,0)),[at(1,/^(మెటల్|metal)/,1),L[2]-.1]);
 label(tr('బ్యాటరీ (Battery)','Battery'),[-.05,1.9,0],[at(2,/^(బ్యాటరీ|battery)/),f1]);label(tr('ఎలక్ట్రిక్ సెల్స్','Electric cells'),[0,2.2,0],[at(0,/^(ఎలక్ట్రిక్|electric)/),L[1]-.1]);
 label('no',[3.2,3,0],[fl+.9,back+.5]);label('yes',[3.2,3,0],[back+1,L[4]-.2]);label(tr('ఒకే సెల్','Single cell'),[2.3,2,.3],[at(4,/^(ఒకే|single)/),Z]);
 return{scene:sc,cams:[[S,[2,4,12],[0,1.4,0]],[L[1],[1.2,2.1,5.6],[0,.75,0]],[L[2],[0,3.2,8.4],[0,.7,0]],[f1,[.4,4,9.6],[.2,1,0]],[L[4],[1,2.8,9.5],[.4,2,0]]],update(t){
  const o=ss(S+.8,S+2.4,t),s1=t<L[1];vis(tq,s1);tq.set(o,0,0,t);tq.position.y=1+o*.1;const ph1=t>=L[4]-.05;vis(g,!s1&&!ph1);
  const k=ss(L[2]-.1,j,t);a.position.x=mix(0,-1.07*1,k)*1;b.position.x=mix(6,1.0,ss(L[2],j,t));a.position.x=mix(0,-1.07,k);vis(b,t>=L[2]);a.rotation.y=t<L[2]?(-.75*win(L[1]+1,tn-1.7,t,.6)+.75*win(tn-1.6,L[2],t,.6)):0;
  const f=ss(fl-.1,fl+.6,t)*(1-ss(back,back+.7,t));b.rotation.y=Math.PI*f;b.position.y=Math.sin(Math.PI*f)*1.1;
  const c=t>=f1&&!ph1;[lp,wr,wl,strip].forEach(x=>vis(x,c));lp.set(c&&f<.02?ss(f1,f1+.4,t):0,{t});
  vis(ph,ph1);ph.rotation.y=Math.sin((t-L[4])*1.2)*.35;ph.scale.setScalar(Math.max(.001,pop(L[4],t)*.95));bt.position.z=.2+.5*ss(L[4]+1.5,L[4]+2.5,t)}}},
lamp({L,E,S,Z,at,label,tr}){
 const sc=stage({bg:'#121a40',floor:'#22306e'}),lp=lamp(sc);boardTop(sc,3.6,3.2);const h=at(2,/^(వేడెక్కి|hot)/),br=at(3,/^(తెగిపోతే|breaks)/),fu=at(3,/^(ఫ్యూజ్|fused)/);
 label(tr('ఫిలమెంట్ (Filament)','Filament'),[1.15,1.75,0],[at(1,/^(ఫిలమెంట్|filament)/),h-.4]);label(tr('ఇన్‌కాండిసెంట్ ల్యాంప్','Incandescent lamp'),[0,2.75,0],[at(2,/^(ఇన్‌కాండిసెంట్|incandescent)/),L[3]-.1]);label(tr('ఫ్యూజ్ అయింది','Fused'),[.85,1.75,0],[fu-.1,Z],{bg:RED});
 return{scene:sc,cams:[[S,[2.6,2.8,6.6],[0,1.1,0]],[L[0]+.8,[.7,1.8,3.1],[0,1.4,0],2],[at(2,/^(ఇన్‌కాండిసెంట్|incandescent)/)-1,[2,2.4,6],[0,1.45,0]],[L[3],[.4,1.8,2.9],[0,1.42,0]]],update(t){const v=ss(L[2]+.6,h+.8,t),f=t>=br;const flick=f?Math.max(0,1-(t-br)*6):0;lp.set(f?flick:v,{fused:f,t,halo:.75})}}},
circuit({L,E,S,Z,at,label,tr}){
 const sc=stage();boardTop(sc,7.4,5);cell(sc,[0,.48,ZF]);const lp=lamp(sc,[0,0,ZB]),r=wire(sc,RIGHT,C.red),l=wire(sc,LEFT,C.blue),wrong=wire(sc,[[-.27,.5,ZB],[-1.6,Y,ZB],[-1.6,.25,.2],[1.5,.25,.2],[1.5,.48,ZF-.05],[1.04,.48,ZF-.05]],C.blue),dots=flow(sc,[RIGHT,LEFT]);
 const no1=at(1,/^(వెలగలేదు|not)/),two=at(1,/^(రెండు|both)/),no2=at(1,/^(వెలగలేదు|nothing)/),n2=Math.max(no2,two+2.4),lit=at(2,/^(వెలిగింది|glows)/),lx=at(2,/^(రెండో|other)/);
 label(tr('ఒక్క వైర్','One wire'),[3.4,1.1,-.2],[L[1]+.2,two-.2]);label('no',[0,3,ZB],[[no1,two-.2],[n2,L[2]-.1]]);label('yes',[1.6,2.9,ZB],[lit+.2,L[3]-.1]);label(tr('ఒకే టెర్మినల్','Same terminal'),[2.4,1.4,ZF],[two+.8,L[2]-.1]);
 label(tr('ఎలక్ట్రిక్ సర్క్యూట్','Electric circuit'),[0,.05,-.25],[at(3,/^(ఎలక్ట్రిక్|electric)/),L[4]-.1],{bg:GREEN});label('+',[1.3,1.25,ZF],[at(4,/^(పాజిటివ్|positive)/),Z],{bg:C.red});label('−',[-1.3,1.25,ZF],[at(4,/^(నెగటివ్|negative)/),Z],{bg:C.blue});label(tr('కరెంట్ దిశ →','Current: + to −'),[0,.05,-.25],[L[4]+.8,Z]);
 return{scene:sc,cams:[[S,[0,4.6,9.5],[0,.7,0]],[L[1],[1.4,5,9],[0,.8,0]],[L[2],[-1.2,5.2,9.4],[0,.7,0]],[L[3],[0,7.4,8.4],[0,.3,-.1]],[L[4],[1.6,5.4,8.8],[0,.6,0]]],update(t){
  vis(r,t>=L[1]);r.scale.setScalar(1);vis(wrong,t>=two&&t<L[2]);vis(l,t>=lx);const v=ss(lit,lit+.35,t);lp.set(v,{t});dots(ss(L[3],L[3]+.4,t),t-L[3]);const p=win(at(3,/^(పూర్తి|complete)/),L[4],t)*(.35+.35*Math.sin(t*5));r.pulse(p);l.pulse(p)}}},
led({L,E,S,Z,at,label,tr}){
 const sc=stage({bg:'#13234f'});boardTop(sc,8.6,5);const d=led(sc,[0,.2,ZB]);cell(sc,[-1.07,.48,ZF]);cell(sc,[1,.48,ZF]);
 const rt=[[2.04,.48,ZF],[3.4,.48,ZF],[3.4,Y,ZB],[.42,.75,ZB]],lf=[[-.42,.75,ZB],[-3.4,Y,ZB],[-3.4,.48,ZF],[-2.1,.48,ZF]],a=wire(sc,rt,C.red),b=wire(sc,lf,C.blue);const clip=grp(sc);for(const x of [-.3,.3])add(clip,box(.24,.75,.24),x>0?M(C.red):M(C.blue),[x,.42,ZB+.02]);const dots=flow(sc,[rt,lf],40);
 const lp=lamp(sc,[0,0,ZB]);const on=at(2,/^(వెలుగుతుంది|glows)/),sw=at(2,/^(తిప్పి|Swap)/),off=at(2,/^(వెలగదు|not)/),inc=at(3,/^(ఇన్‌కాండిసెంట్|incandescent)/);
 const cv=canvasTex(512,512),x=cv.x;x.fillStyle='#1d4ed8';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=18;x.beginPath();x.arc(256,256,232,0,7);x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(256,80);x.lineTo(380,230);x.lineTo(300,230);x.lineTo(300,420);x.lineTo(212,420);x.lineTo(212,230);x.lineTo(132,230);x.fill();cv.t.needsUpdate=true;
 const sg=grp(sc,[-2.1,0,-.2]);add(sg,cyl(.06,.06,1.8),C.metal,[0,.9,0]);const dsk=add(sg,cyl(.75,.75,.08),[M('#fff'),new T.MeshStandardMaterial({map:cv.t,roughness:.5}),M('#fff')],[0,2.2,0]);dsk.rotation.set(Math.PI/2,Math.PI/2,0);
 label(tr('LED · ఫిలమెంట్ లేదు','LED · no filament'),[0,4.15,ZB],[at(0,/^(ఎల్ఈడీ|LED)/),L[1]-.1]);label(tr('పొడవైన కాలు +','Longer leg +'),[1.75,1.5,ZB],[at(1,/^(పొడవైనది|longer)/),L[2]+1.2],{bg:C.red});label(tr('పొట్టి కాలు −','Shorter leg −'),[-1.75,1.5,ZB],[at(1,/^(పొట్టిది|shorter)/),L[2]+1.2],{bg:C.blue});
 label('yes',[1.6,3.4,ZB],[[on+.2,sw-.1],[inc+1.2,Z]]);label('no',[1.6,3.4,ZB],[off,L[3]-.1]);label(tr('ఒకే దిశ','One way'),[-2.1,3.4,-.2],[at(3,/^(ఒకే|one-way)/),inc-.1]);label(tr('ఎటు కలిపినా ✓','Either way ✓'),[0,VERT?4.7:3.75,ZB],[inc+1.2,Z],{bg:GREEN});
 return{scene:sc,cams:[[S,[1,3.4,7.4],[0,2,ZB]],[L[1],[.6,2.6,5.6],[0,1.95,ZB]],[L[2],[1.6,5,10.2],[0,1.2,-.2]],[L[3],[0,4.6,10],[0,1.4,-.2]]],update(t){
  const u=ss(sw,sw+.8,t)*(1-ss(L[3]-.1,L[3]+.7,t));d.rotation.y=Math.PI*u;d.position.y=.2+Math.sin(Math.PI*u)*.8;const c=t>=L[2]-.1;a.visible=b.visible=c;const x1=ss(inc-.5,inc+.1,t),x2=ss(inc,inc+.6,t),v=ss(on-.1,on+.2,t)*(u<.02?1:0)*(x1>0?0:1),lv=ss(inc+.6,inc+.8,t);d.position.y+=x1*5;vis(d,x1<1);vis(clip,x1<1);d.set(v,t);dots(Math.max(v,lv),t-on);
  sg.scale.setScalar(Math.max(.001,pop(L[3]+.2,t)*(1-x1)));vis(lp,x2>0);lp.scale.setScalar(1.4);lp.position.y=(1-x2)*5;lp.rotation.y=Math.PI*ss(inc+1.3,inc+2.3,t);lp.set(lv,{t,halo:.8})}}},
switch({L,E,S,Z,at,label,tr}){
 const sc=stage();boardTop(sc,8.4,5.4);cell(sc,[0,.48,ZF]);const lp=lamp(sc,[0,0,ZB]),z1=.75,q=ZB*.5+ZF*.5-.05,A=q+z1,B=q-z1;
 const r1=[[1.04,.48,ZF],[X,.48,ZF],[X,.22,A]],r2=[[X,.22,B],[X,Y,ZB],[.27,.5,ZB]],l1=[[-.27,.5,ZB],[-X,Y,ZB],[-X,.22,B]],l2=[[-X,.22,A],[-X,.48,ZF],[-1.03,.48,ZF]],br=[[X,.36,A],[X,.36,B]],bl=[[-X,.36,B],[-X,.36,A]];
 const ws=[wire(sc,r1),wire(sc,r2),wire(sc,l1,C.blue),wire(sc,l2,C.blue)],plR=wire(sc,[[X,.22,A],[X,.22,B]]),plL=wire(sc,[[-X,.22,B],[-X,.22,A]],C.blue),sw=safetySwitch(sc,[X,0,q]),dots=flow(sc,[r1,br,r2,l1,bl,l2],38);
 const off=at(2,/^(గ్యాప్|gap)/),on=at(3,/^(తాకితే|touches)/),mv=L[4]+.5,items=[at(1,/^(అట్టముక్క|cardboard)/),at(1,/^(డ్రాయింగ్|drawing)/),at(1,/^(సేఫ్టీ|safety)/)];
 label(tr('అట్టముక్క','Cardboard'),[X+1.2,.5,q+1.4],[items[0],L[2]-.1]);label(tr('డ్రాయింగ్ పిన్','Drawing pin'),[X+1.3,.7,q-1],[items[1],L[2]-.1]);label(tr('సేఫ్టీ పిన్','Safety pin'),[X-1.5,1,q+.2],[items[2],L[2]-.1]);
 label(tr('గ్యాప్','Gap'),[X+.9,.9,B+.2],[off,L[3]],{bg:RED});label(tr('ఓపెన్ సర్క్యూట్ · OFF','Open circuit · OFF'),[960,110],[at(2,/^(ఓపెన్|open)/)-.4,L[3]],{screen:true,bg:RED});label(tr('క్లోజ్డ్ సర్క్యూట్ · ON','Closed circuit · ON'),[960,110],[[at(3,/^(క్లోజ్డ్|closed)/)-.4,mv-.2],[mv+1.7,Z]],{screen:true,bg:GREEN});
 return{scene:sc,cams:[[S,[2.4,4.6,9.6],[.4,.7,0]],[L[1],[5,3.4,4.6],[X-.1,.3,q]],[L[2],[3.6,4.6,7.2],[1.5,1.05,-.1]],[L[3]+.3,[1.4,5.4,8.9],[.2,.6,0]]],update(t){
  const b=k=>t<L[1]-.3?1:Math.max(.001,pop(items[k]-.2,t)),dr=k=>t<L[1]-.3?0:(1-ss(items[k]-.2,items[k]+.3,t))*2;sw.card.scale.setScalar(b(0));for(const p of [sw.a,sw.b]){p.scale.setScalar(b(1));p.position.y=.05+dr(1)}sw.pin.scale.setScalar(b(2));sw.pin.position.y=.27+dr(2);
  const m=ss(mv,mv+1.3,t),shut=ss(on-.35,on,t)*(1-win(mv-.4,mv+1.8,t,.35));sw.pin.rotation.y=.95*(1-shut);sw.position.x=mix(X,-X,m);sw.position.y=Math.sin(Math.PI*m)*2.6;vis(plR,m>.02);vis(plL,m<.98);
  const v=shut>.98?1:0,k=v*ss(on,on+.3,t);lp.set(k,{t});dots(k,t-on)}}},
diagram({L,E,S,Z,at,label,tr}){
 const sc=stage({bg:'#2b2350',floor:'#4a3b7a'}),bw=9.6,bh=5.4;add(sc,box(bw+.4,bh+.4,.2,.08),M('#8a5a2e'),[0,2.9,-1.2]);const cv=canvasTex(1920,1080),bd=add(sc,new T.PlaneGeometry(bw,bh),new T.MeshStandardMaterial({map:cv.t,roughness:.9}),[0,2.9,-1.08],false);
 const ce=cell(sc,[-2.2,3,.9]),lp=lamp(sc,[2.2,2.1,.9],{light:false,base:false}),ld=led(sc,[0,0,0]);const g=cv.x;
 const lw=(a,b,k)=>{if(k<=0)return;g.beginPath();g.moveTo(...a);g.lineTo(mix(a[0],b[0],cl(k)),mix(a[1],b[1],cl(k)));g.stroke()};
 const txt=(s,x,y,c='#fff',z=64)=>{g.fillStyle=c;g.font=`700 ${z}px "Baloo Tammudu 2",Inter`;g.textAlign='center';g.fillText(s,x,y)};
 const cellS=(x,y,s,k)=>{lw([x-2.2*s,y],[x-.25*s,y],k*3);g.lineWidth*=1.3;lw([x-.25*s,y-s],[x-.25*s,y+s],k*3-1);lw([x+.25*s,y-s*.5],[x+.25*s,y+s*.5],k*3-1.5);g.lineWidth/=1.3;lw([x+.25*s,y],[x+2.2*s,y],k*3-2)};
 const lampS=(x,y,s,k)=>{if(k<=0)return;g.beginPath();g.arc(x,y,s,-1.57,-1.57+6.284*cl(k*1.5));g.stroke();const d=s*.707;lw([x-d,y-d],[x+d,y+d],k*3-1.6);lw([x+d,y-d],[x-d,y+d],k*3-2)};
 const arrow=(a,b,k)=>{lw(a,b,k);if(k>=1){const q=Math.atan2(b[1]-a[1],b[0]-a[0]);g.beginPath();g.moveTo(...b);for(const e of [2.6,-2.6])g.lineTo(b[0]+26*Math.cos(q+e),b[1]+26*Math.sin(q+e));g.closePath();g.fillStyle='#fff';g.fill()}};
 const c1=at(1,/^(పొడవైన|long)/),c2=at(1,/^(పొట్టి|short)/),tri=at(2,/^(త్రిభుజం|triangle)/),ar=at(2,/^(బాణాలు|arrows)/),sy=Math.min(at(0,/^(గుర్తులు|symbols)/),at(0,/^(అందుకే|That)/)+.1),nm=at(3,/^(సర్క్యూట్|circuit)/);
 label(tr('సర్క్యూట్ డయాగ్రమ్','Circuit diagram'),[960,100],[at(3,/^(డయాగ్రమ్|diagram)/)-.5,Z],{screen:true,bg:GREEN});
 return{scene:sc,cams:[[S,[.8,3.2,9.6],[0,2.9,-1]],[L[1],[-.5,3,9.1],[0,2.85,-1]],[L[3],[.3,3,9.4],[0,2.85,-1]]],update(t){
  const m=ss(sy-.3,sy+.8,t);ce.scale.setScalar(Math.max(.001,1.25*(1-m)));ce.position.set(mix(-2.2,-2.4,m),mix(3.1,2.9,m),mix(1,-1,m));ce.rotation.y=.4+m*6;lp.scale.setScalar(Math.max(.001,1.1*(1-m)));lp.position.set(mix(2.2,2.4,m),mix(1.9,2.9,m),mix(1,-1,m));lp.rotation.y=m*6;lp.set(.5,{t,halo:.5});
  const dm=ss(L[2]+.3,tri-.4,t);ld.visible=t>L[2]-.2&&dm<1;ld.scale.setScalar(Math.max(.001,pop(L[2]-.1,t)*(1-dm)*.95));ld.position.set(0,mix(1.2,2.9,dm),mix(.9,-1,dm));ld.rotation.y=dm*6;ld.set(.4,t);
  g.fillStyle='#1f5a43';g.fillRect(0,0,1920,1080);g.strokeStyle='#fff';g.lineCap='round';g.lineWidth=11;
  if(t<L[1]-.1){const k=ss(sy+.5,sy+1.5,t);cellS(480,540,110,k);lampS(1440,540,120,k);lw([1200,540],[1320,540],k*3-2);lw([1560,540],[1680,540],k*3-2);if(k>=1){txt(tr('సెల్','Cell'),480,800);txt(tr('ల్యాంప్','Lamp'),1440,800)}}
  else if(t<L[2]-.1){cellS(960,520,230,1);g.lineWidth=20;if(t>c1){g.strokeStyle='#ff9a9a';lw([902,290],[902,750],1);txt('+',800,330,'#ff9a9a',130);txt(tr('పొడవైన గీత','Long line'),620,850,'#ff9a9a',72)}if(t>c2){g.strokeStyle='#9cc4ff';lw([1018,405],[1018,635],1);txt('−',1130,330,'#9cc4ff',130);txt(tr('పొట్టి గీత','Short line'),1300,850,'#9cc4ff',72)}}
  else if(t<L[3]-.1){const k=ss(tri-.6,tri+.5,t);lw([560,600],[840,600],k*3);if(k>.3){g.lineJoin='round';g.beginPath();g.moveTo(840,470);g.lineTo(840,730);g.lineTo(1060,600);g.closePath();if(t>tri){g.fillStyle='#ffd54acc';g.fill()}g.stroke()}lw([1060,470],[1060,730],k*3-1);lw([1060,600],[1340,600],k*3-2);const a=ss(ar-.6,ar+.2,t);arrow([960,420],[1050,280],a);arrow([1050,450],[1140,310],a);if(t>tri+.4){g.strokeStyle='#ffd54a';const w=((t*180)%420);lw([700+0,840],[1180,840],1);g.strokeStyle='#fff';g.fillStyle='#ffd54a';g.beginPath();g.moveTo(1240,840);g.lineTo(1170,800);g.lineTo(1170,880);g.fill();txt(tr('కరెంట్ దిశ','Current'),940,950,'#ffd54a',68)}}
  else{const k=ss(L[3],L[3]+1.8,t)*4,x0=480,x1=1440,y0=330,y1=780;lampS(960,y0,85,k);lw([875,y0],[x0,y0],k-1);lw([x0,y0],[x0,y1],k-1.4);lw([1045,y0],[x1,y0],k-1);lw([x1,y0],[x1,y1],k-1.4);cellS(720,y1,80,cl(k-2));lw([x0,y1],[545,y1],k-2);lw([895,y1],[1080,y1],k-2.4);if(k>2.8){for(const x of [1100,1290]){g.beginPath();g.arc(x,y1,17,0,7);g.stroke()}const c=ss(L[3]+2.3,L[3]+2.8,t);lw([1117,y1-6],[mix(1270,1274,c),mix(y1-95,y1-4,c)],1);lw([1307,y1],[x1,y1],k-3);if(c>=1){g.fillStyle='#ffd54a66';g.beginPath();g.arc(960,y0,130,0,7);g.fill();txt('+',610,720,'#ff9a9a',70);txt('−',830,720,'#9cc4ff',70)}}}
  cv.t.needsUpdate=true}}},
conductors({L,E,S,Z,at,label,tr}){
 const sc=stage();const bt=boardTop(sc,9,5.6);const cg=grp(sc);cell(cg,[-1.9,.48,-1.5]);const lp=lamp(cg,[1.9,0,-1.5]);
 const p1=[[-.86,.48,-1.5],[1.63,.5,-1.5]],p2=[[2.17,.5,-1.5],[3.6,.3,-1.5],[3.6,.3,1.3],[1.25,.42,1.3]],p3=[[-1.25,.42,1.3],[-3.6,.3,1.3],[-3.6,.48,-1.5],[-2.93,.48,-1.5]],gp=[[1.25,.5,1.3],[-1.25,.5,1.3]];wire(cg,p1);wire(cg,p2);wire(cg,p3,C.blue);for(const x of [-1.2,1.2]){add(cg,box(.5,.34,.4),x>0?M(C.red):M(C.blue),[x,.2,1.3]);add(cg,box(.4,.1,.36),C.metal,[x,.42,1.3])}const dots=flow(cg,[p1,p2,gp,p3],40);
 const key=grp(sc),km=M('#d9a93a',{metalness:.9,roughness:.25});const kr=add(key,new T.TorusGeometry(.38,.13,16,40),km,[-1.05,.12,0]);kr.rotation.x=Math.PI/2;add(key,box(2.1,.16,.2),km,[.35,.12,0]);add(key,box(.16,.14,.42),km,[1.25,.12,.2]);add(key,box(.16,.14,.32),km,[.95,.12,.16]);
 const sca=grp(sc);add(sca,box(3,.1,.55),new T.MeshPhysicalMaterial({color:'#52b8ff',transparent:true,opacity:.85,roughness:.15}),[0,.09,0]);for(let i=0;i<29;i++)add(sca,box(.02,.02,i%5?.12:.24,.005),M('#0b2545'),[-1.4+i*.1,.15,-.15]);
 const er=grp(sc);add(er,box(2.7,.5,.7,.12),M('#f7f7f7',{roughness:.8}),[0,.28,0]);add(er,box(1.5,.54,.74,.05),M('#2f6fd6',{roughness:.7}),[.3,.28,0]);const st=grp(sc);add(st,cyl(.13,.13,3),M('#b07a45',{roughness:.9}),[0,.16,0]).rotation.z=Math.PI/2;
 const it=[key,sca,er,st],ti=[/^(మెటల్|metal)/,/^(ప్లాస్టిక్|plastic)/,/^(రబ్బరు|rubber)/,/^(చెక్క|wooden)/].map(r=>at(1,r)-.35),nx=[...ti.slice(1),L[2]-.2],names=[['తాళం చెవి · మెటల్','Key · metal'],['స్కేల్ · ప్లాస్టిక్','Scale · plastic'],['రబ్బరు','Eraser · rubber'],['పుల్ల · చెక్క','Stick · wood']];
 names.forEach((n,i)=>{label(tr(...n),[0,.1,2.1],[ti[i]+.3,nx[i]]);label(i?'no':'yes',[0,2,1.3],[ti[i]+1,nx[i]])});
 const row=(par,a,y)=>a.map((o,i)=>{const h=grp(par,[(i-(a.length-1)/2)*2.7,y,0]);o(h);return h});
 const con=grp(sc),cp=M('#c8743a',{metalness:.9,roughness:.3});row(con,[h=>{const k=key.clone();h.add(k);k.position.set(0,0,0);k.rotation.set(.7,.4,0);k.visible=true},h=>{for(let i=0;i<3;i++)add(h,cyl(.6,.6,.1),i%2?C.metal:C.brass,[i*.15-.1,.05+i*.12,0])},h=>{add(h,new T.TorusGeometry(.55,.12,12,48),cp,[0,.15,0]).rotation.x=1.2;add(h,new T.TorusGeometry(.55,.12,12,48),cp,[0,.42,0]).rotation.x=1.2}],.6);
 const ins=grp(sc);row(ins,[h=>{const k=sca.clone();h.add(k);k.scale.setScalar(.7);k.rotation.set(1.1,.3,0)},h=>{const k=er.clone();h.add(k);k.scale.setScalar(.7);k.rotation.set(.3,.4,0)},h=>{add(h,cyl(.42,.34,1.2,48,true),new T.MeshPhysicalMaterial({color:'#dff3ff',transparent:true,opacity:.4,roughness:.03,side:T.DoubleSide}),[0,.5,0])}],.6);
 const wg=grp(sc,[0,1.3,0]);const wx=(r,l,m,x,y=0,z=0)=>{add(wg,cyl(r,r,l),m,[x,y,z]).rotation.z=Math.PI/2};wx(.62,4.4,M('#e8323c',{roughness:.6}),-1.3);[[0,0],[.3,0],[-.3,0],[.15,.26],[-.15,.26],[.15,-.26],[-.15,-.26]].forEach(([y,z])=>wx(.145,3.2,cp,1.8,y,z));
 const hd=grp(sc);const so=socket(hd,[-.6,1.9,-1.6]);so.scale.setScalar(1.2);const hh=fingerHand(hd,[.9,1.9,1.6]);hh.scale.setScalar(.95);const sh=at(5,/^(తడి|wet)/);
 label(tr('కండక్టర్లు · మెటల్స్','Conductors · metals'),[960,130],[at(2,/^(కండక్టర్లు|conductors)/)-.2,L[3]-.1],{screen:true,bg:GREEN});label(tr('ఇన్సులేటర్లు','Insulators'),[960,130],[at(3,/^(ఇన్సులేటర్లు|insulators)/)-.2,L[4]-.1],{screen:true,bg:RED});[['ప్లాస్టిక్','Plastic'],['రబ్బరు','Rubber'],['గాజు','Glass']].forEach((n,i)=>label(tr(...n),[(i-1)*2.7,.05,1],[at(3,[/^(ప్లాస్టిక్|Plastic)/,/^(రబ్బరు|rubber)/,/^(గాజు|glass)/][i]),L[4]-.1]));
 label(tr('మెటల్ (కాపర్) · కండక్టర్','Copper · conductor'),[2,2.45,0],[at(4,/^(కాపర్|copper)/i),L[5]-.1]);label(tr('ప్లాస్టిక్ · ఇన్సులేటర్','Plastic · insulator'),[-1.7,2.45,0],[at(4,/^(ప్లాస్టిక్|plastic)/),L[5]-.1]);label('no',[1.7,3.7,-1],[sh+.4,Z]);
 return{scene:sc,cams:[[S,[0,4.6,9.2],[0,.7,0]],[L[1],[.8,4,8.2],[.1,.8,.1]],[L[2],[0,3.2,8.6],[0,.9,0]],[L[4],[1,2.8,8],[.2,1.3,0]],[L[5],[-2.6,4.1,8.6],[.1,1.7,-.3]]],update(t){
  const tst=t<L[2]-.1;vis(cg,tst);it.forEach((o,i)=>{const a=ss(ti[i],ti[i]+.6,t),b=ss(nx[i]-.15,nx[i]+.25,t);o.visible=tst&&a>0&&b<1;o.position.set(b*5,.44+(1-a)*3+b*2,1.3+b*1)});const v=win(ti[0]+.6,nx[0]-.1,t,.15);lp.set(v,{t});dots(v,t);
  vis(con,t>=L[2]-.1&&t<L[3]-.1);con.children.forEach((h,i)=>{h.scale.setScalar(Math.max(.001,pop(L[2]+i*.25,t)));h.rotation.y=(t-L[2])*.7});vis(ins,t>=L[3]-.1&&t<L[4]-.1);ins.children.forEach((h,i)=>{h.scale.setScalar(Math.max(.001,pop(L[3]+i*.25,t)));h.rotation.y=(t-L[3])*.6});
  vis(wg,t>=L[4]-.1&&t<L[5]-.1);wg.rotation.set(.1,-.35+Math.sin(t*.8)*.12,.08);const h5=t>=L[5]-.1;vis(hd,h5);vis(bt,!h5&&t<L[4]-.1);hh.position.z=mix(4.6,1.75,ss(sh-.6,sh+.5,t))+ss(sh+1,sh+1.6,t)*1.1;hh.drops.forEach(o=>{const u=((t+o.o)%1.1)/1.1;o.position.y=-.15-u*u*1.8;o.scale.setScalar(1-u*.5)})}}},
recap({L,E,S,Z,at,label,tr}){
 const sc=stage({bg:'#1c1f57',floor:'#33388f'});add(sc,box(9.6,.3,4.4,.14),M(C.cream,{roughness:.7}),[0,-.15,0]);const tq=torch(sc,[-.3,.95,0]);const on=at(0,/^(ల్యాంప్|lamp)/)-.2,sl=at(0,/^(స్విచ్|switch)/);
 const Q=[[1,2,['1. సెల్‌లో మెటల్ క్యాప్ ఏ టెర్మినల్?','1. Which terminal is the metal cap?'],['పాజిటివ్ (+)','Positive (+)']],[3,4,['2. స్విచ్ OFF: సర్క్యూట్ ఓపెనా, క్లోజ్డా?','2. Switch OFF: open or closed circuit?'],['ఓపెన్','Open']],[5,6,['3. రబ్బరు: కండక్టరా, ఇన్సులేటరా?','3. Rubber: conductor or insulator?'],['ఇన్సులేటర్','Insulator']]];
 const qs=[/^(మొదటి|Question)/,/^(రెండో|Question)/,/^(మూడో|Question)/];
 Q.forEach(([a,b,q,r],i)=>{const e=L[Math.min(b+1,7)]-.25;label(tr(...q),[960,250],[at(a,qs[i]),e],{screen:true,cls:'q'});label('3',[960,480],[E[a]+.35,L[b]-.1],{screen:true,cls:'cnt',text:t=>String(Math.max(1,Math.ceil(L[b]-.45-t)))});label(tr(...r),[960,480],[L[b]-.05,e],{screen:true,cls:'ans'})});
 label(tr('మీ స్కోర్ ఎంత? కామెంట్ చేయండి!','What is your score? Comment below!'),[960,300],[L[7],Z],{screen:true,cls:'big'});
 return{scene:sc,cams:[[S,[2.4,3.6,10],[0,1.3,0]],[L[1],[1.4,5.4,11.6],[0,2.9,0]],[L[7],[2.6,3.8,10.6],[0,2.1,0]]],update(t){tq.set(1-ss(S+.4,sl+.4,t),ss(on,on+.15,t),ss(on-.15,on,t),t)}}},
};
