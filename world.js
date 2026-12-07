import {S,scene,amb} from './core.js';
import {toast} from './fx.js';
import {dun,gate,lights,walkD} from './dungeon-ruins.js';
import {plainG,sun,hemi,hh,wt,ppl,walkP,setPortal} from './biome-plains.js';
// Mundo: colisão, altura do chão, troca de zona e animações ambientais
export const walk=(x,z,r)=>S.zone==='p'?walkP(x,z,r):walkD(x,z,r);
export const mv=(e,dx,dz)=>{if(walk(e.x+dx,e.z,e.r))e.x+=dx;if(walk(e.x,e.z+dz,e.r))e.z+=dz};
export const H=(x,z)=>S.zone!=='p'?0:(Math.abs(x)<2.2&&Math.abs(z+16)<4?.3:hh(x,z));
export function setZone(){const p=S.zone==='p';dun.forEach(o=>o.visible=!p);plainG.visible=p;sun.visible=p;hemi.visible=p;amb.color.setHex(p?0xffffff:0x7a7aa8);amb.intensity=p?.25:1;
scene.background.setHex(p?0xcfe6f5:0x0b0a14);scene.fog.color.setHex(p?0xcfe6f5:0x0b0a14);scene.fog.near=p?55:12;scene.fog.far=p?130:40}
export function cleared(){if(S.zone==='p'){S.portalOpen=true;setPortal();toast('O portal da masmorra despertou!')}else if(!S.gateOpen){S.gateOpen=true;gate.visible=false;toast('O portão do chefe se abriu!')}}
export function worldTick(t){lights.forEach(l=>l.intensity=l.b+Math.sin(t*.01+l.position.x)*.25);
if(S.zone==='p'){ppl.scale.setScalar(1+Math.sin(t*.004)*.04);ppl.rotation.z=Math.sin(t*.001)*.03;wt.position.y=-1.1+Math.sin(t*.002)*.05;
if(S.P){sun.target.position.set(S.P.x,0,S.P.z);sun.position.set(S.P.x+30,45,S.P.z+20)}}}
