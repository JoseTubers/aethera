import {T,$,scene,cam} from './core.js';
const parts=[];const pg=new T.SphereGeometry(.12,5,4);
function burst(p,c,n){for(let i=0;i<n;i++){const m=new T.Mesh(pg,new T.MeshBasicMaterial({color:c,transparent:true}));m.position.copy(p);m.position.y+=1;
m.v=new T.Vector3((Math.random()-.5)*6,Math.random()*5,(Math.random()-.5)*6);m.l=.5;scene.add(m);parts.push(m)}}
function fx(dt){for(let i=parts.length-1;i>=0;i--){const m=parts[i];m.l-=dt;m.v.y-=14*dt;m.position.addScaledVector(m.v,dt);m.material.opacity=Math.max(0,m.l*2);
if(m.l<=0){scene.remove(m);m.material.dispose();parts.splice(i,1)}}}
function dmgText(p,t,cls){const v=p.clone();v.y+=2.2;v.project(cam);const d=document.createElement('div');d.className='dt '+(cls||'');d.textContent=t;
d.style.left=((v.x*.5+.5)*innerWidth)+'px';d.style.top=((-v.y*.5+.5)*innerHeight)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),800)}
let tt;function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2200)}
const slash=new T.Mesh(new T.RingGeometry(1,2.6,20,1,-Math.PI/2-1.2,2.4),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:T.DoubleSide}));slash.rotation.x=-Math.PI/2;slash.position.y=.7;
export{burst,fx,dmgText,toast,slash};
