import {S,$,scene} from './core.js';
import {In} from './input.js';
import {mv,H,cleared} from './world.js';
import {burst,dmgText,toast,slash} from './fx.js';
import {createRig} from './rig.js';
import {getClass} from './classes.js';
import {hud,end} from './hud.js';
// Combate do jogador. Os números vêm da classe (classes.js); o tipo de ataque vem do registro ATTACK_TYPES.
export const ATTACK_TYPES={};
export const registerAttack=(name,fn)=>{ATTACK_TYPES[name]=fn};
const targets=()=>[...S.foes,...(S.boss&&S.boss.active?[S.boss]:[])];
registerAttack('melee',(P,c)=>{const tg=targets();let best=null,bd=c.assist;
tg.forEach(e=>{const d=Math.hypot(e.x-P.x,e.z-P.z)-e.r;if(d<bd){bd=d;best=e}});
if(best){const d=Math.hypot(best.x-P.x,best.z-P.z)||1;P.fx=(best.x-P.x)/d;P.fz=(best.z-P.z)/d}
tg.forEach(e=>{const ex=e.x-P.x,ez=e.z-P.z,d=Math.hypot(ex,ez)||1;if(d-e.r<c.reach&&((ex*P.fx+ez*P.fz)/d>c.arc||d-e.r<c.closeReach))hitFoe(e,P.atk*(.9+Math.random()*.3))})});
export function createPlayer(id){const cls=getClass(id),rig=createRig(cls.model);rig.root.add(slash);scene.add(rig.root);
return{g:rig.root,rig,cls,x:0,z:18,r:cls.stats.radius,hp:cls.stats.hp,max:cls.stats.hp,lv:1,xp:0,atk:cls.stats.atk,cd:0,dcd:0,inv:0,dash:0,at:0,dx:0,dz:-1,fx:0,fz:-1,mats:rig.mats,flash:0}}
export function hurt(d){const P=S.P;if(P.inv>0||S.state!=='play')return;P.hp-=d;P.inv=P.cls.combat.hurtInv;P.flash=.15;S.shake=.4;dmgText(P.g.position,d,'r');burst(P.g.position,0xff4466,8);hud();
if(P.hp<=0){P.g.visible=true;P.rig.trigger('death');end(false)}else P.rig.trigger('hit')}
export function hitFoe(e,d){const P=S.P;e.hp-=d;e.flash=.1;const a=Math.atan2(e.x-P.x,e.z-P.z),k=e.boss?.8:7;e.kx=Math.sin(a)*k;e.kz=Math.cos(a)*k;burst(e.g.position,0xffee88,5);dmgText(e.g.position,Math.round(d));
if(e.wind)e.wind=Math.max(e.wind,.2);
if(e.hp<=0){burst(e.g.position,0xffffff,16);scene.remove(e.g);e.rig.dispose();e.dead=true;gain(e.xp);
if(e.boss){$('bb').style.display='none';end(true)}else{S.foes=S.foes.filter(f=>f!==e);if(!S.foes.length)cleared()}}
else if(e.boss)hud();else e.rig.trigger('hit')}
export function gain(x){const P=S.P,c=P.cls;P.xp+=x;while(P.xp>=c.xpNeed(P.lv)){P.xp-=c.xpNeed(P.lv);P.lv++;P.max+=c.growth.hp;P.hp=P.max;P.atk+=c.growth.atk;toast('NÍVEL '+P.lv+'!  +HP +ATQ');burst(P.g.position,0x8ad0ff,24)}hud()}
export const flashM=(e,dt)=>{if(e.flash>0)e.flash-=dt;const c=e.flash>0?0xaa2222:(e.charge?0xcc7700:0);e.mats.forEach(m=>m.emissive.setHex(c))};
export function updP(dt){const P=S.P,c=P.cls.combat;P.cd-=dt;P.dcd-=dt;P.inv-=dt;if(P.at>0)P.at-=dt;In.kb();
const fw=[-Math.sin(S.yaw),-Math.cos(S.yaw)],rt=[Math.cos(S.yaw),-Math.sin(S.yaw)];
let jx=In.mx,jy=In.my;const jm=Math.hypot(jx,jy);if(jm>.15){const q=Math.round(Math.atan2(jy,jx)/(Math.PI/4))*(Math.PI/4),m=Math.min(1,jm);jx=Math.cos(q)*m;jy=Math.sin(q)*m}
let mx=rt[0]*jx+fw[0]*jy,mz=rt[1]*jx+fw[1]*jy;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
if(l>.1){P.dx=mx/Math.max(l,1);P.dz=mz/Math.max(l,1);const n=Math.hypot(P.dx,P.dz);P.dx/=n;P.dz/=n}
if(In.dodge){In.dodge=false;if(P.dcd<=0&&S.state==='play'){P.dcd=c.dash.cd;P.dash=c.dash.time;P.inv=c.dash.inv;P.fx=P.dx;P.fz=P.dz;burst(P.g.position,0x8ad0ff,6);P.rig.trigger('dodge',{dur:c.dash.time})}}
if(P.dash>0){P.dash-=dt;mv(P,P.dx*c.dash.speed*dt,P.dz*c.dash.speed*dt)}
else{const s=P.at>0?c.atkMoveSpeed:P.cls.stats.speed;if(l>.1){mv(P,mx*s*dt,mz*s*dt);if(P.at<=0){P.fx=P.dx;P.fz=P.dz}}
if(In.atk&&P.cd<=0&&S.state==='play'){P.cd=c.atkCd;P.at=c.atkTime;ATTACK_TYPES[c.attack](P,c);P.rig.trigger('attack',{dur:c.atkTime})}}
P.g.position.set(P.x,0,P.z);{const ta=Math.atan2(P.fx,P.fz);if(P.ry===undefined)P.ry=ta;let df=ta-P.ry;df=Math.atan2(Math.sin(df),Math.cos(df));P.ry+=df*Math.min(1,dt*14);P.g.rotation.y=P.ry}
slash.material.opacity=P.at>0?.55*(P.at/c.atkTime):0;
P.rig.setLoco(P.dash>0?'run':(l>.1?'walk':'idle'));P.rig.update(dt);
P.g.position.y=H(P.x,P.z)+(P.rig.kind==='provisional'&&l>.1?Math.abs(Math.sin(performance.now()*.014))*.12:0);
P.g.visible=P.inv<=0||Math.floor(performance.now()/60)%2===0||P.dash>0;flashM(P,dt)}
