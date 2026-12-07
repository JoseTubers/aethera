import {$} from './core.js';
const In={mx:0,my:0,atk:false,dodge:false};
(function(){const j=$('joy'),k=$('knob');let id=null,cx,cy;const R=45;
function up(e){let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d}k.style.transform=`translate(${dx}px,${dy}px)`;In.mx=dx/R;In.my=-dy/R}
j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);const r=j.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;up(e)});
j.addEventListener('pointermove',e=>{if(e.pointerId===id)up(e)});
const end=e=>{if(e.pointerId===id){id=null;k.style.transform='';In.mx=In.my=0}};
j.addEventListener('pointerup',end);j.addEventListener('pointercancel',end);
const a=$('atk');a.addEventListener('pointerdown',e=>{In.atk=true;a.setPointerCapture(e.pointerId)});
const au=()=>In.atk=false;a.addEventListener('pointerup',au);a.addEventListener('pointercancel',au);
$('dodge').addEventListener('pointerdown',()=>In.dodge=true);
const K={};addEventListener('keydown',e=>{K[e.code]=1;if(e.code==='Space')In.dodge=true;if(e.code==='KeyJ')In.atk=true});
addEventListener('keyup',e=>{K[e.code]=0;if(e.code==='KeyJ')In.atk=false});
In.kb=()=>{if(K.KeyW||K.KeyA||K.KeyS||K.KeyD){In.mx=(K.KeyD?1:0)-(K.KeyA?1:0);In.my=(K.KeyW?1:0)-(K.KeyS?1:0)}else if(id===null){In.mx=In.my=0}}})();
export{In};
