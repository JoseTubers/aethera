import {T,S,R,cam} from './core.js';
import {H} from './world.js';
// Câmera isométrica: ângulo fixo, zoom por pinça/roda, acompanha o jogador
(function(){const c=R.domElement,P2=new Map();let d0=0;
c.addEventListener('pointerdown',e=>{P2.set(e.pointerId,[e.clientX,e.clientY]);if(P2.size===2){const[a,b]=[...P2.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
c.addEventListener('pointermove',e=>{if(!P2.has(e.pointerId))return;P2.set(e.pointerId,[e.clientX,e.clientY]);if(P2.size===2){const[a,b]=[...P2.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>0&&d>0)S.zm=Math.min(1.6,Math.max(.6,S.zm*d0/d));d0=d}});
const u=e=>{P2.delete(e.pointerId);d0=0};c.addEventListener('pointerup',u);c.addEventListener('pointercancel',u);
c.addEventListener('wheel',e=>{S.zm=Math.min(1.6,Math.max(.6,S.zm*(1+Math.sign(e.deltaY)*.08)))},{passive:true})})();
export function updateCamera(dt){const P=S.P;if(!P)return;const tx=P.x,tz=P.z;S.shake=Math.max(0,S.shake-dt);const s=S.shake*.4;
const D=20*S.zm;cam.position.lerp(new T.Vector3(tx+Math.sin(S.yaw)*D*.643,D*.766+H(tx,tz),tz+Math.cos(S.yaw)*D*.643),Math.min(1,dt*8));cam.position.x+=(Math.random()-.5)*s;cam.position.y+=(Math.random()-.5)*s;
cam.lookAt(tx,1+H(tx,tz),tz)}
