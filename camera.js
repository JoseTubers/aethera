import {T,S,cam} from './core.js';
import {H} from './world.js';
// Câmera: segue o jogador. 1 dedo arrastando na área livre gira (lados) e inclina (cima/baixo); 2 dedos (pinça) dão zoom.
export const PITCH={min:.6,max:1.2},ZOOM={min:.6,max:1.6};   // inclinação em rad (~34° a ~69°); padrão isométrico ~50°
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function dragCamera(dx,dy){S.yaw-=dx*.008;S.pitch=clamp(S.pitch+dy*.004,PITCH.min,PITCH.max)}
export function pinchCamera(ratio){S.zm=clamp(S.zm*ratio,ZOOM.min,ZOOM.max)}
export function attachCameraControls(el){const pts=new Map();let d0=0;
el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
if(pts.size===1){dragCamera(e.clientX-p[0],e.clientY-p[1]);p[0]=e.clientX;p[1]=e.clientY}
else if(pts.size===2){p[0]=e.clientX;p[1]=e.clientY;const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>0&&d>0)pinchCamera(d0/d);d0=d}});
const up=e=>{pts.delete(e.pointerId);d0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>pinchCamera(1+Math.sign(e.deltaY)*.08),{passive:true})}
export const camOffset=(yaw,pitch,zm)=>{const D=20*zm,hz=D*Math.cos(pitch);return[Math.sin(yaw)*hz,D*Math.sin(pitch),Math.cos(yaw)*hz]};
export function updateCamera(dt){const P=S.P;if(!P)return;const tx=P.x,tz=P.z;S.shake=Math.max(0,S.shake-dt);const s=S.shake*.4;
const o=camOffset(S.yaw,S.pitch,S.zm);cam.position.lerp(new T.Vector3(tx+o[0],o[1]+H(tx,tz),tz+o[2]),Math.min(1,dt*8));cam.position.x+=(Math.random()-.5)*s;cam.position.y+=(Math.random()-.5)*s;
cam.lookAt(tx,1+H(tx,tz),tz)}
