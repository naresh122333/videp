// Vertical versions of the Chapter 3 lesson scenes: same animation, cameras framed for 9:16.
import {T,ss,stage,lamp,boardTop,add,box,M,canvasTex} from 'engine';
import {scenes as base} from '../ch3-electricity/scenes.js';
export const vertical=(id,cams)=>o=>{const r=base[id](o);r.cams=cams(o);return r};
// closing question over a glowing lamp
export const end=({L,S,Z,label,card})=>{const sc=stage({bg:'#1c1f57',floor:'#33388f'});boardTop(sc,4.4,4);const lp=lamp(sc);label(card,[540,560],[S+.35,Z],{screen:true,raw:true,cls:'big'});return{scene:sc,cams:[[S,[2,3.4,10],[0,2.2,0]]],update(t){lp.set(ss(S+.3,S+.7,t),{t});lp.rotation.y=t*.5}}};
// closing question with the lamp symbol on a blackboard, so the picture does not give the answer away
export const endSymbol=({S,Z,label,card})=>{const sc=stage({bg:'#2b2350',floor:'#4a3b7a'}),c=canvasTex(900,900),g=c.x;add(sc,box(5,5,.2,.08),M('#8a5a2e'),[0,2.6,-1.2]);add(sc,new T.PlaneGeometry(4.6,4.6),new T.MeshStandardMaterial({map:c.t,roughness:.9}),[0,2.6,-1.08],false);
 label(card,[540,560],[S+.35,Z],{screen:true,raw:true,cls:'big'});return{scene:sc,cams:[[S,[.6,3.4,14],[0,3.6,-1]]],update(t){const k=ss(S+.3,S+1.3,t);g.fillStyle='#1f5a43';g.fillRect(0,0,900,900);g.strokeStyle='#fff';g.lineWidth=16;g.lineCap='round';if(k>0){g.beginPath();g.arc(450,450,190,-1.57,-1.57+6.284*k);g.stroke()}if(k>=1){const d=134;g.beginPath();g.moveTo(450-d,450-d);g.lineTo(450+d,450+d);g.moveTo(450+d,450-d);g.lineTo(450-d,450+d);g.moveTo(90,450);g.lineTo(260,450);g.moveTo(640,450);g.lineTo(810,450);g.stroke()}c.t.needsUpdate=true}}};
