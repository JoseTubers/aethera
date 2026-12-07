import {T,S,$,scene} from './core.js';
import {mv,H} from './world.js';
import {spot} from './biome-plains.js';
import {burst,toast} from './fx.js';
import {createRig} from './rig.js';
import {hud} from './hud.js';
import {hurt,flashM} from './combat.js';
// Inimigos comuns e o chefe. Cada um usa um rig (config.js: goblin, slime, boss).
const ent=(rig,o)=>Object.assign({g:rig.root,rig,mats:rig.mats},o);
export function mk(x,z){const rig=createRig('goblin');scene.add(rig.root);return ent(rig,{x,z,r:.5,hp:30,max:30,spd:3,range:1.5,dmg:8,cd:1,wind:0,kx:0,kz:0,flash:0,aggro:false,xp:20})}
export function slime(x,z){const rig=createRig('slime');scene.add(rig.root);return ent(rig,{x,z,r:.55,hp:22,max:22,spd:2.6,range:1.3,dmg:6,cd:1,wind:0,kx:0,kz:0,flash:0,aggro:false,xp:12})}
export function makeBoss(){const rig=createRig('boss');scene.add(rig.root);rig.root.position.set(0,0,-40);rig.root.visible=false;
return ent(rig,{x:0,z:-40,r:1.4,hp:320,max:320,boss:true,st:'chase',cd:2,t:0,kx:0,kz:0,flash:0,active:false,xp:120,hit:false})}
export function plainFoes(){const a=[];for(let i=0;i<5;i++)a.push(slime(...spot(-10,24)));for(let i=0;i<4;i++)a.push(mk(...spot(-48,-24)));return a}
export function dungFoes(){const a=[];for(let i=0;i<5;i++)a.push(mk(-8+i*4+(Math.random()-.5)*2,-4-Math.random()*5));return a}
export function updFoe(e,dt){const P=S.P;e.cd-=dt;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;mv(e,e.kx*dt,e.kz*dt);e.kx*=Math.max(0,1-8*dt);e.kz*=Math.max(0,1-8*dt);
if(e.wind>0){e.wind-=dt;e.g.scale.setScalar(.9+Math.sin(e.wind*30)*.08+.1);if(e.wind<=0){e.g.scale.setScalar(.9);if(d<e.range+.7)hurt(e.dmg);e.cd=1.3}}
else{if(d<11)e.aggro=true;if(e.aggro){if(d>e.range){mv(e,dx/d*e.spd*dt,dz/d*e.spd*dt)}else if(e.cd<=0){e.wind=.5;e.rig.trigger('attack',{dur:.5})}}}
e.g.position.set(e.x,H(e.x,e.z)+(e.rig.kind==='provisional'?Math.abs(Math.sin(performance.now()*.01+e.x))*.1:0),e.z);if(e.aggro)e.g.rotation.y=Math.atan2(dx,dz);
e.rig.setLoco(e.aggro&&d>e.range&&e.wind<=0?'walk':'idle');e.rig.update(dt);flashM(e,dt)}
export function updBoss(b,dt){const P=S.P,dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz)||1,p2=b.hp<b.max/2;
if(!b.active){if(S.zone==='d'&&P.z<-26){b.active=true;$('bb').style.display='block';toast('Cavaleiro Rubro apareceu!');hud()}return}
mv(b,b.kx*dt,b.kz*dt);b.kx*=Math.max(0,1-6*dt);b.kz*=Math.max(0,1-6*dt);b.cd-=dt;b.charge=false;
if(b.st==='chase'){mv(b,dx/d*(p2?3.6:2.6)*dt,dz/d*(p2?3.6:2.6)*dt);b.g.rotation.y=Math.atan2(dx,dz);
if(b.cd<=0&&d<10){b.t=0;b.hit=false;if(d<6||Math.random()<.5){b.st='slam';b.rig.trigger('attack',{dur:.9});S.ring=new T.Mesh(new T.CircleGeometry(6,32),new T.MeshBasicMaterial({color:0xff2244,transparent:true,opacity:.35}));S.ring.rotation.x=-Math.PI/2;S.ring.position.set(b.x,.06,b.z);scene.add(S.ring)}else{b.st='charge';b.rig.trigger('attack',{dur:.7})}}}
else if(b.st==='slam'){b.t+=dt;b.charge=true;S.ring.scale.setScalar(.2+b.t/.9*.8);
if(b.t>=.9){if(Math.hypot(P.x-b.x,P.z-b.z)<6)hurt(25);burst(b.g.position,0xff8844,24);S.shake=.6;scene.remove(S.ring);S.ring=null;b.st='chase';b.cd=p2?1:2}}
else{b.t+=dt;if(b.t<.7){b.charge=true;b.g.rotation.y=Math.atan2(dx,dz);b.cx=dx/d;b.cz=dz/d}
else if(b.t<1.3){mv(b,b.cx*14*dt,b.cz*14*dt);if(d<b.r+.8&&!b.hit){b.hit=true;hurt(22)}}else{b.st='chase';b.cd=p2?1:2}}
b.g.position.set(b.x,0,b.z);b.rig.setLoco(b.st==='chase'?'walk':(b.st==='charge'&&b.t>=.7?'run':'idle'));b.rig.update(dt);flashM(b,dt)}
