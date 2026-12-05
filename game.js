
import * as THREE from 'three';
import {loadKit,populate} from './assets.js';
window.__boot=1;
const $=id=>document.getElementById(id),T=THREE;
/* ===== Input ===== */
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
/* ===== Render base ===== */
const scene=new T.Scene();scene.background=new T.Color(0x0b0a14);scene.fog=new T.Fog(0x0b0a14,12,40);
const cam=new T.PerspectiveCamera(55,1,.1,220);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.useLegacyLights=true;document.body.prepend(R.domElement);
function rs(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const amb=new T.AmbientLight(0x7a7aa8,1);scene.add(amb);
let yaw=0,shake=0;
(function(){let id=null,lx=0;const c=R.domElement;c.addEventListener('pointerdown',e=>{if(id===null){id=e.pointerId;lx=e.clientX}});
c.addEventListener('pointermove',e=>{if(e.pointerId===id){yaw-=(e.clientX-lx)*.008;lx=e.clientX}});
const u=e=>{if(e.pointerId===id)id=null};c.addEventListener('pointerup',u);c.addEventListener('pointercancel',u)})();
/* ===== World ===== */
const n0=scene.children.length;let zone='p';
const rects=[[-12,12,-12,12],[-2,2,-25,-11],[-12,12,-48,-24]];let gateOpen=false,gate;
const walk=(x,z,r)=>{if(zone==='p')return walkP(x,z,r);if(!gateOpen&&z<-17&&Math.abs(x)<3)return false;return rects.some(q=>x>q[0]+r&&x<q[1]-r&&z>q[2]+r&&z<q[3]-r)};
const mv=(e,dx,dz)=>{if(walk(e.x+dx,e.z,e.r))e.x+=dx;if(walk(e.x,e.z+dz,e.r))e.z+=dz};
const wallM=new T.MeshToonMaterial({color:0x4a4668}),floorM=new T.MeshToonMaterial({color:0x2e2a44});
function wall(x1,z1,x2,z2){const l=Math.hypot(x2-x1,z2-z1),m=new T.Mesh(new T.BoxGeometry(Math.abs(x2-x1)||.6,4,Math.abs(z2-z1)||.6),wallM);m.position.set((x1+x2)/2,2,(z1+z2)/2);scene.add(m)}
rects.forEach(q=>{const f=new T.Mesh(new T.PlaneGeometry(q[1]-q[0],q[3]-q[2]),floorM);f.rotation.x=-Math.PI/2;f.position.set((q[0]+q[1])/2,0,(q[2]+q[3])/2);scene.add(f)});
[[-12,-12,-12,12],[12,-12,12,12],[-12,12,12,12],[-12,-12,-2,-12],[2,-12,12,-12],[-2,-24,-2,-12],[2,-24,2,-12],
[-12,-24,-2,-24],[2,-24,12,-24],[-12,-48,-12,-24],[12,-48,12,-24],[-12,-48,12,-48]].forEach(w=>wall(...w));
gate=new T.Mesh(new T.BoxGeometry(4,4,.5),new T.MeshToonMaterial({color:0x8a4bff,emissive:0x4a1b9f}));gate.position.set(0,2,-18);scene.add(gate);
const lights=[];
function torch(x,z,c){const p=new T.Mesh(new T.CylinderGeometry(.2,.25,1.6,6),wallM);p.position.set(x,.8,z);scene.add(p);
const f=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:c}));f.position.set(x,1.8,z);scene.add(f);
const l=new T.PointLight(c,1.4,16,1);l.position.set(x,2.2,z);l.b=1.4;scene.add(l);lights.push(l)}
torch(-10,10,0xff9a40);torch(10,10,0xff9a40);torch(-10,-10,0xff9a40);torch(10,-10,0xff9a40);torch(-10,-36,0xb06bff);torch(10,-36,0xb06bff);
const dun=scene.children.slice(n0);
/* ===== Bioma: Planícies Reais ===== */
const plainG=new T.Group();scene.add(plainG);let portalOpen=false,portalHint=0;
const sun=new T.DirectionalLight(0xfff0cc,1.15);sun.position.set(30,45,20);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-24;sc.right=sc.top=24;sc.near=1;sc.far=120;sun.shadow.bias=-.0006;scene.add(sun.target);
const hemi=new T.HemisphereLight(0xbfe4ff,0x5f8f4a,.7);scene.add(hemi);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const hh=(x,z)=>{const e=sm(50,40,Math.abs(x)),m=sm(3,13,Math.abs(x))*sm(6,16,Math.hypot(x,z+42))*(1-Math.exp(-(((z+16)/7)**2)))*e*sm(-55,-45,z)*sm(35,26,z);
return(Math.sin(x*.11)*Math.cos(z*.09)*1.8+Math.sin(x*.05+z*.07)*1.3)*m-2.2*Math.exp(-(((z+16)/2.4)**2))*e};
const H=(x,z)=>zone!=='p'?0:(Math.abs(x)<2.2&&Math.abs(z+16)<4?.3:hh(x,z));
(function(){const g=new T.PlaneGeometry(100,90,50,45);g.rotateX(-Math.PI/2);g.translate(0,0,-10);const p=g.attributes.position,c=[],a=new T.Color(),b=new T.Color();
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=hh(x,z);p.setY(i,h);a.setHex(0x6fbf5a).lerp(b.setHex(0x3e8a48),sm(-1,3,h)).lerp(b.setHex(0xa4cf5c),.5*sm(.2,.8,Math.sin(x*.31)*Math.cos(z*.27)+Math.sin(x*.9+z*.7)*.3));
if(Math.abs(x)<2.4+Math.sin(z*.3)*.5&&z>-40)a.lerp(b.setHex(0xe0cd94),.85);if(h<-.8)a.setHex(0xd9c68e);c.push(a.r,a.g,a.b)}
g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const tm=new T.Mesh(g,new T.MeshToonMaterial({vertexColors:true}));tm.receiveShadow=true;plainG.add(tm)})();
const wt=new T.Mesh(new T.PlaneGeometry(100,7),new T.MeshToonMaterial({color:0x4fc3ff,transparent:true,opacity:.8}));wt.rotation.x=-Math.PI/2;wt.position.set(0,-1.1,-16);plainG.add(wt);
[[0,-155,400,200],[0,135,400,200],[-150,-10,200,90],[150,-10,200,90]].forEach(([x,z,w,d])=>{const f=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshToonMaterial({color:0x6cc058}));f.rotation.x=-Math.PI/2;f.position.set(x,-.05,z);plainG.add(f)});
const obs=[],dm=new T.Object3D();
function inst(geo,col,L){const m=new T.InstancedMesh(geo,new T.MeshToonMaterial({color:col}),L.length);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;L.forEach((o,i)=>{dm.position.set(o[0],o[1],o[2]);dm.scale.set(o[3],o[4]||o[3],o[5]||o[3]);dm.rotation.y=o[6]||0;dm.updateMatrix();m.setMatrixAt(i,dm.matrix)});plainG.add(m)}
const free=(x,z,pad)=>Math.abs(x)>3.5+pad&&Math.abs(z+16)>5+pad&&Math.hypot(x,z+42)>9&&obs.every(o=>Math.hypot(x-o[0],z-o[1])>o[2]+pad+.5);
function house(x,z,ry){const g=new T.Group(),w=part(new T.BoxGeometry(4,2.6,3.4),0xf3e3c3);w.position.y=1.3;const r=part(new T.ConeGeometry(3.4,1.9,4),0xc0553a);r.position.y=3.5;r.rotation.y=Math.PI/4;r.scale.z=.85;
const d=part(new T.BoxGeometry(.8,1.5,.1),0x7a4a2a,0);d.position.set(0,.75,1.72);g.add(w,r,d);g.position.set(x,hh(x,z),z);g.rotation.y=ry;plainG.add(g);obs.push([x,z,3])}
house(-20,18,.4);house(21,6,-.5);
const fs=[];for(let z=26;z>-44;z-=1.5){if(Math.abs(z+16)<4.5)continue;for(let k=0;k<2;k++){const x=(k-.5)*1.5+(rnd()-.5)*.5;fs.push([x,hh(x,z)+.04,z+(rnd()-.5)*.4,.6+rnd()*.15,1,.5+rnd()*.15,rnd()*6])}}
inst(new T.CylinderGeometry(1,1,.08,7),0xb7b2a2,fs);
const lp=[];for(let z=22;z>-42;z-=14){if(Math.abs(z+16)<6)continue;[-3.2,3.2].forEach(x=>lp.push([x,hh(x,z),z]))}
inst(new T.CylinderGeometry(.06,.08,2.2,6),0x4a3a30,lp.map(p=>[p[0],p[1]+1.1,p[2],1]));inst(new T.SphereGeometry(.22,8,6),0xffe9b0,lp.map(p=>[p[0],p[1]+2.3,p[2],1]));
(function(){const g=new T.SphereGeometry(200,16,12),p=g.attributes.position,c=[],a=new T.Color(),b=new T.Color(0x5aa0e8),d=new T.Color(0xcfe6f5);for(let i=0;i<p.count;i++){a.copy(d).lerp(b,sm(0,.6,p.getY(i)/200));c.push(a.r,a.g,a.b)}
g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));m.renderOrder=-1;m.frustumCulled=false;plainG.add(m)})();
const mt=[];for(let i=0;i<16;i++){const a=i/16*6.283,x=Math.cos(a)*88,z=-10+Math.sin(a)*72;if(Math.abs(x)<22&&z<-50)continue;const h=16+rnd()*16,w=13+rnd()*9;mt.push([x,h/2-1,z,w,h,w,rnd()*6])}
inst(new T.ConeGeometry(1,1,6),0x7f93cf,mt);
(function(){const g=new T.Group(),M1=new T.MeshToonMaterial({color:0xefeaff}),M2=new T.MeshToonMaterial({color:0x4a6fe0});const mesh=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o)};
mesh(new T.ConeGeometry(32,18,8),new T.MeshToonMaterial({color:0x5a9a52}),0,9,0);mesh(new T.BoxGeometry(16,10,9),M1,0,23,0);mesh(new T.CylinderGeometry(3,3.4,24,10),M1,0,30,0);mesh(new T.ConeGeometry(4.2,9,10),M2,0,46.5,0);
[[-9,-4],[9,-4],[-9,4],[9,4]].forEach(([x,z])=>{mesh(new T.CylinderGeometry(2,2.3,15,8),M1,x,25.5,z);mesh(new T.ConeGeometry(3,6,8),M2,x,36,z)});g.position.set(0,0,-82);plainG.add(g)})();
(function(){const b=new T.Mesh(new T.BoxGeometry(4.4,.25,8.4),new T.MeshToonMaterial({color:0x9a6a3a}));b.position.set(0,.2,-16);plainG.add(b);
[-2.1,2.1].forEach(x=>{const r=part(new T.BoxGeometry(.18,.7,8.4),0x6f4a28,0);r.position.set(x,.7,-16);plainG.add(r)})})();
const pm=new T.MeshBasicMaterial({color:0x444455,transparent:true,opacity:.6,side:T.DoubleSide}),pl=new T.PointLight(0xb06bff,0,18,1),ppl=new T.Mesh(new T.PlaneGeometry(4.6,5.6),pm);
(function(){const st=new T.MeshToonMaterial({color:0x8d8aa8}),add=(g,x,y,z)=>{const m=new T.Mesh(g,st);m.position.set(x,y,z);plainG.add(m)},y=hh(0,-42);
add(new T.BoxGeometry(1.1,6,1.1),-2.8,y+3,-42);add(new T.BoxGeometry(1.1,6,1.1),2.8,y+3,-42);add(new T.BoxGeometry(7.6,1.2,1.4),0,y+6.4,-42);add(new T.BoxGeometry(9,.5,3),0,y+.25,-41);
ppl.position.set(0,y+3.1,-42);plainG.add(ppl);pl.position.set(0,y+3,-40);plainG.add(pl);obs.push([-2.8,-42,.9],[2.8,-42,.9])})();
const setPortal=()=>{pm.color.setHex(portalOpen?0xb06bff:0x444455);pm.opacity=portalOpen?.85:.6;pl.intensity=portalOpen?2:0};
const walkP=(x,z,r)=>{if(Math.abs(x)>46-r||z<-52+r||z>32-r)return false;if(Math.abs(z+16)<3.4&&Math.abs(x)>2.2-r)return false;return obs.every(o=>Math.hypot(x-o[0],z-o[1])>o[2]+r)};
function setZone(){const p=zone==='p';dun.forEach(o=>o.visible=!p);plainG.visible=p;sun.visible=p;hemi.visible=p;amb.color.setHex(p?0xffffff:0x7a7aa8);amb.intensity=p?.4:1;
scene.background.setHex(p?0xcfe6f5:0x0b0a14);scene.fog.color.setHex(p?0xcfe6f5:0x0b0a14);scene.fog.near=p?40:12;scene.fog.far=p?130:40}
function slime(x,z){const g=new T.Group(),b=part(new T.SphereGeometry(.6,12,8),0x6ad6ff);b.scale.y=.85;b.position.y=.5;g.add(b);
[-.2,.2].forEach(s=>{const e=new T.Mesh(new T.SphereGeometry(.07,6,5),new T.MeshBasicMaterial({color:0x111111}));e.position.set(s,.6,.5);g.add(e)});
scene.add(g);return{g,x,z,r:.55,hp:22,max:22,spd:2.6,range:1.3,dmg:6,cd:1,wind:0,kx:0,kz:0,flash:0,aggro:false,xp:12,mats:mats(g)}}
const spot=(a,b)=>{for(let i=0;i<60;i++){const x=(rnd()-.5)*70,z=a+rnd()*(b-a);if(free(x,z,1.2)&&Math.hypot(x,z-18)>8)return[x,z]}return[20,0]};
function plainFoes(){const a=[];for(let i=0;i<5;i++)a.push(slime(...spot(-10,24)));for(let i=0;i<4;i++)a.push(mk(...spot(-48,-24)));return a}
function dungFoes(){const a=[];for(let i=0;i<5;i++)a.push(mk(-8+i*4+(Math.random()-.5)*2,-4-Math.random()*5));return a}
function enter(){zone='d';setZone();foes.forEach(e=>scene.remove(e.g));foes=dungFoes();gateOpen=false;gate.visible=true;boss.g.visible=true;P.x=0;P.z=8;P.hp=P.max;hud();toast('Ruínas Antigas: encontre o chefe')}
function cleared(){if(zone==='p'){portalOpen=true;setPortal();toast('O portal da masmorra despertou!')}else if(!gateOpen){gateOpen=true;gate.visible=false;toast('O portão do chefe se abriu!')}}
function plainsTick(t){if(zone!=='p'||!P)return;sun.target.position.set(P.x,0,P.z);sun.position.set(P.x+30,45,P.z+20);ppl.scale.setScalar(1+Math.sin(t*.004)*.04);ppl.rotation.z=Math.sin(t*.001)*.03;wt.position.y=-1.1+Math.sin(t*.002)*.05;
if(state==='play'&&Math.hypot(P.x,P.z+42)<3.2){if(portalOpen)enter();else if(t>portalHint){portalHint=t+3000;toast('O portal está selado. Derrote os monstros das planícies!')}}}
/* ===== Models ===== */
function part(g,c,o=1.07){const m=new T.Mesh(g,new T.MeshToonMaterial({color:c}));m.castShadow=true;if(o){const l=new T.Mesh(g,new T.MeshBasicMaterial({color:0x1a1426,side:T.BackSide}));l.scale.setScalar(o);m.add(l)}return m}
const eyeM={};
function eyeMat(col){if(eyeM[col])return eyeM[col];const c=document.createElement('canvas');c.width=64;c.height=80;const x=c.getContext('2d'),C='#'+col.toString(16).padStart(6,'0');
x.fillStyle='#fff';x.beginPath();x.ellipse(32,40,28,36,0,0,7);x.fill();
const gd=x.createLinearGradient(0,12,0,74);gd.addColorStop(0,'#1a1030');gd.addColorStop(.4,C);gd.addColorStop(1,'#fff');x.fillStyle=gd;x.beginPath();x.ellipse(32,44,22,29,0,0,7);x.fill();
x.fillStyle='#120a20';x.beginPath();x.ellipse(32,46,10,14,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(24,32,7,0,7);x.fill();x.beginPath();x.arc(40,57,3.5,0,7);x.fill();
x.strokeStyle='#120a20';x.lineWidth=6;x.beginPath();x.ellipse(32,40,28,36,0,3.5,5.9);x.stroke();
const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return eyeM[col]=new T.MeshBasicMaterial({map:tx,transparent:true})}
function chibi(skin,cloth,hair,s=1,blade=0xdddddd,o={}){
const g=new T.Group(),L={},trim=o.trim||0xd8b050,boot=o.boot||0x3a2f44,at=(p,par,x,y,z)=>{p.position.set(x,y,z);par.add(p);return p};
L.body=new T.Group();at(L.body,g,0,.62,0);
at(part(new T.CylinderGeometry(.21,.25,.5,10),cloth),L.body,0,.27,0);at(part(new T.CylinderGeometry(.24,.4,.28,12),cloth),L.body,0,.05,0);at(part(new T.CylinderGeometry(.26,.26,.07,12),trim,0),L.body,0,.14,0);
L.head=new T.Group();at(L.head,L.body,0,.98,0);const hd=at(part(new T.SphereGeometry(.46,18,14),skin),L.head,0,0,0);hd.scale.set(1,.93,.96);
[-1,1].forEach(sx=>{const e=new T.Mesh(new T.PlaneGeometry(.2,.25),eyeMat(o.eye||0x7a5cff));at(e,L.head,sx*.17,-.03,.42);e.rotation.y=sx*.38;
const br=at(new T.Mesh(new T.BoxGeometry(.13,.02,.02),new T.MeshBasicMaterial({color:0x1a1426})),L.head,sx*.17,.14,.4);br.rotation.z=-sx*.15});
at(new T.Mesh(new T.PlaneGeometry(.07,.025),new T.MeshBasicMaterial({color:0x8a3a3a})),L.head,0,-.2,.4);
const hm=(gm,x,y,z,rx)=>{const m=at(part(gm,hair),L.head,x,y,z);if(rx)m.rotation.x=rx;return m};
hm(new T.SphereGeometry(.5,16,12,Math.PI,Math.PI,0,2.5),0,.02,-.03);hm(new T.SphereGeometry(.5,16,10,0,6.3,0,1.2),0,.04,-.01);
for(let i=0;i<5;i++){const a=(i-2)*.38,b=hm(new T.ConeGeometry(.1,.34,5),Math.sin(a)*.44,.3-Math.abs(i-2)*.05,Math.cos(a)*.38,Math.PI);b.scale.set(1.1,1,.8)}
hm(new T.ConeGeometry(.07,.35,5),0,.56,.02,.5);
if(o.long){[-1,1].forEach(sx=>hm(new T.ConeGeometry(.17,.8,6),sx*.36,-.42,-.05,Math.PI));hm(new T.ConeGeometry(.3,1,7),0,-.5,-.3,Math.PI)}
[-1,1].forEach(sx=>{const a=new T.Group();at(a,L.body,sx*.31,.48,0);at(part(new T.CylinderGeometry(.075,.065,.32,8),cloth),a,0,-.17,0);at(part(new T.SphereGeometry(.075,8,6),skin,1.1),a,0,-.36,0);at(part(new T.SphereGeometry(.09,8,6),trim,1.1),a,0,-.02,0);if(sx<0)L.la=a;else L.ra=a});
const sw=new T.Group();at(sw,L.ra,0,-.36,0);at(part(new T.BoxGeometry(.2,.04,.07),trim,0),sw,0,-.06,0);at(part(new T.BoxGeometry(.07,.8,.025),blade,1.15),sw,0,-.5,0);g.sw=sw;
[-1,1].forEach(sx=>{const l=new T.Group();at(l,g,sx*.13,.62,0);at(part(new T.CylinderGeometry(.095,.085,.3,8),0x2a2233),l,0,-.16,0);at(part(new T.CylinderGeometry(.115,.1,.26,8),boot),l,0,-.4,0);at(part(new T.BoxGeometry(.19,.1,.3),boot),l,0,-.55,.05);if(sx<0)L.ll=l;else L.rl=l});
if(o.cape){L.cape=new T.Group();at(L.cape,L.body,0,.5,-.22);at(part(new T.BoxGeometry(.55,.75,.04),o.cape,1.04),L.cape,0,-.37,0)}
g.L=L;g.scale.setScalar(s);return g}
function anim(g,dt,mv,at,hu,da){const L=g.L;if(!L)return;const t=performance.now()*.001;g.ph=(g.ph||0)+dt*(mv?(da?22:12):0);const w=mv?Math.sin(g.ph):0,k=mv?1:0;
L.ll.rotation.x=w*.8;L.rl.rotation.x=-w*.8;L.la.rotation.x=-w*.7*k+(mv?0:Math.sin(t*1.6)*.05);
L.ra.rotation.x=at>=0?-2.8+at*2.4:-.8+w*.4*k-(mv?0:Math.sin(t*1.6)*.04);L.ra.rotation.z=at>=0?-.2:-.12;
L.body.position.y=.62+Math.sin(t*2)*.015+(mv?Math.abs(w)*.06:0);L.head.rotation.z=mv?w*.05:Math.sin(t*1.3)*.04;L.head.rotation.x=hu?-.3:0;
L.body.rotation.x=hu?-.3:(at>=0?.25:(mv?.12:0));if(L.cape)L.cape.rotation.x=.15+(mv?.35+Math.abs(w)*.15:Math.sin(t*2)*.04);g.sw.rotation.y=0}
function chibiOld(skin,cloth,hair,s=1,blade=0xdddddd){const g=new T.Group(),add=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};
add(part(new T.CylinderGeometry(.3,.4,.7,10),cloth),0,.55,0);
add(part(new T.SphereGeometry(.5,14,12),skin),0,1.4,0);
add(part(new T.SphereGeometry(.54,14,10,0,6.28,0,1.55),hair),0,1.44,-.04);
add(part(new T.ConeGeometry(.12,.4,6),hair),0,2,0);
[-.18,.18].forEach(x=>add(new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:0x111111})),x,1.38,.46));
[-.15,.15].forEach(x=>add(part(new T.CylinderGeometry(.1,.1,.35,6),cloth),x,.17,0));
const sw=new T.Group();sw.position.set(.5,.9,0);const b=part(new T.BoxGeometry(.12,.12,1.1),blade,0);b.position.z=.6;sw.add(b);g.add(sw);g.sw=sw;
g.scale.setScalar(s);return g}
const mats=g=>{const a=[];g.traverse(o=>o.material&&o.material.isMeshToonMaterial&&a.push(o.material));return a};
/* ===== FX ===== */
const parts=[];const pg=new T.SphereGeometry(.12,5,4);
function burst(p,c,n){for(let i=0;i<n;i++){const m=new T.Mesh(pg,new T.MeshBasicMaterial({color:c,transparent:true}));m.position.copy(p);m.position.y+=1;
m.v=new T.Vector3((Math.random()-.5)*6,Math.random()*5,(Math.random()-.5)*6);m.l=.5;scene.add(m);parts.push(m)}}
function fx(dt){for(let i=parts.length-1;i>=0;i--){const m=parts[i];m.l-=dt;m.v.y-=14*dt;m.position.addScaledVector(m.v,dt);m.material.opacity=Math.max(0,m.l*2);
if(m.l<=0){scene.remove(m);m.material.dispose();parts.splice(i,1)}}}
function dmgText(p,t,cls){const v=p.clone();v.y+=2.2;v.project(cam);const d=document.createElement('div');d.className='dt '+(cls||'');d.textContent=t;
d.style.left=((v.x*.5+.5)*innerWidth)+'px';d.style.top=((-v.y*.5+.5)*innerHeight)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),800)}
let tt;function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2200)}
const slash=new T.Mesh(new T.RingGeometry(1,2.6,20,1,-Math.PI/2-1.2,2.4),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:T.DoubleSide}));slash.rotation.x=-Math.PI/2;slash.position.y=.7;
/* ===== Game state ===== */
let P,foes=[],boss,state='menu',ring=null;
function reset(){zone='p';setZone();portalOpen=false;setPortal();foes.forEach(e=>scene.remove(e.g));if(boss)scene.remove(boss.g);if(P)scene.remove(P.g);if(ring)scene.remove(ring);ring=null;
gateOpen=false;gate.visible=true;
const g=chibi(0xffe3d0,0x2a2438,0x15131f,1,0xcfd8ff,{eye:0x9a6bff,cape:0x5a2fa8,trim:0x8a6bff,boot:0x2a2233});g.add(slash);scene.add(g);
P={g,x:0,z:18,r:.5,hp:100,max:100,lv:1,xp:0,atk:12,cd:0,dcd:0,inv:0,dash:0,at:0,dx:0,dz:-1,fx:0,fz:-1,mats:mats(g),flash:0};
foes=plainFoes();
const bg=chibi(0xc47a7a,0x2a1a3a,0x8a1a2a,2.4,0xff6a3a,{eye:0xffcc33,cape:0x5a0f1f,long:1,trim:0xc04a4a,boot:0x1a1020});[-.3,.3].forEach(x=>{const h=part(new T.ConeGeometry(.12,.5,6),0xeeeeee);h.position.set(x,2.1,0);h.rotation.z=-x*1.2;bg.add(h)});scene.add(bg);
boss={g:bg,x:0,z:-40,r:1.4,hp:320,max:320,boss:true,st:'chase',cd:2,t:0,kx:0,kz:0,flash:0,active:false,xp:120,mats:mats(bg),hit:false};bg.position.set(0,0,-40);bg.visible=false;
state='play';hud();$('bb').style.display='none';$('msg').style.display='none'}
function mk(x,z){const g=chibi(0x8fbf5a,0x6a4a2a,0x2a2a1a,.9,0x8a6a3a,{eye:0xff5a3a,boot:0x4a3a22,trim:0x9a7a3a});[-1,1].forEach(s=>{const e=part(new T.ConeGeometry(.12,.4,5),0x8fbf5a);e.position.set(s*.55,1.45,0);e.rotation.z=-s*1.4;g.add(e)});scene.add(g);
return{g,x,z,r:.5,hp:30,max:30,spd:3,range:1.5,dmg:8,cd:1,wind:0,kx:0,kz:0,flash:0,aggro:false,xp:20,mats:mats(g)}}
const need=l=>20+l*18;
function hud(){$('hp').firstChild.style.width=Math.max(0,P.hp/P.max*100)+'%';$('xp').firstChild.style.width=P.xp/need(P.lv)*100+'%';$('lv').textContent='Nv '+P.lv+'  •  '+Math.ceil(Math.max(0,P.hp))+'/'+P.max;
if(boss&&boss.active)$('bh').firstChild.style.width=Math.max(0,boss.hp/boss.max*100)+'%'}
function hurt(d){if(P.inv>0||state!=='play')return;P.hp-=d;P.inv=.6;P.flash=.15;shake=.4;dmgText(P.g.position,d,'r');burst(P.g.position,0xff4466,8);hud();
if(P.hp<=0)end(false)}
function end(win){state=win?'win':'lose';$('mt').textContent=win?'Vitória!':'Derrotado...';$('mp').textContent=win?'Você derrotou o Cavaleiro Rubro. Nível final: '+P.lv:'Você caiu na masmorra.';$('go').textContent='Jogar novamente';setTimeout(()=>$('msg').style.display='flex',900)}
function hitFoe(e,d){e.hp-=d;e.flash=.1;const a=Math.atan2(e.x-P.x,e.z-P.z),k=e.boss?.8:7;e.kx=Math.sin(a)*k;e.kz=Math.cos(a)*k;burst(e.g.position,0xffee88,5);dmgText(e.g.position,Math.round(d));
if(e.wind)e.wind=Math.max(e.wind,.2);
if(e.hp<=0){burst(e.g.position,0xffffff,16);scene.remove(e.g);e.dead=true;gain(e.xp);
if(e.boss){$('bb').style.display='none';end(true)}else{foes=foes.filter(f=>f!==e);if(!foes.length)cleared()}}else if(e.boss)hud()}
function gain(x){P.xp+=x;while(P.xp>=need(P.lv)){P.xp-=need(P.lv);P.lv++;P.max+=15;P.hp=P.max;P.atk+=3;toast('NÍVEL '+P.lv+'!  +HP +ATQ');burst(P.g.position,0x8ad0ff,24)}hud()}
const flashM=(e,dt)=>{if(e.flash>0)e.flash-=dt;const c=e.flash>0?0xaa2222:(e.charge?0xcc7700:0);e.mats.forEach(m=>m.emissive.setHex(c))};
/* ===== Player ===== */
function updP(dt){P.cd-=dt;P.dcd-=dt;P.inv-=dt;if(P.at>0)P.at-=dt;In.kb();
const fw=[-Math.sin(yaw),-Math.cos(yaw)],rt=[Math.cos(yaw),-Math.sin(yaw)];
let mx=rt[0]*In.mx+fw[0]*In.my,mz=rt[1]*In.mx+fw[1]*In.my;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
if(l>.1){P.dx=mx/Math.max(l,1);P.dz=mz/Math.max(l,1);const n=Math.hypot(P.dx,P.dz);P.dx/=n;P.dz/=n}
if(In.dodge){In.dodge=false;if(P.dcd<=0&&state==='play'){P.dcd=.9;P.dash=.22;P.inv=.45;P.fx=P.dx;P.fz=P.dz;burst(P.g.position,0x8ad0ff,6)}}
if(P.dash>0){P.dash-=dt;mv(P,P.dx*14*dt,P.dz*14*dt)}
else{const s=P.at>0?2.2:5.5;if(l>.1){mv(P,mx*s*dt,mz*s*dt);if(P.at<=0){P.fx=P.dx;P.fz=P.dz}}
if(In.atk&&P.cd<=0&&state==='play'){P.cd=.42;P.at=.3;
let best=null,bd=4.5;[...foes,...(boss.active?[boss]:[])].forEach(e=>{const d=Math.hypot(e.x-P.x,e.z-P.z)-e.r;if(d<bd){bd=d;best=e}});
if(best){const d=Math.hypot(best.x-P.x,best.z-P.z)||1;P.fx=(best.x-P.x)/d;P.fz=(best.z-P.z)/d}
[...foes,...(boss.active?[boss]:[])].forEach(e=>{const ex=e.x-P.x,ez=e.z-P.z,d=Math.hypot(ex,ez)||1;
if(d-e.r<2.5&&((ex*P.fx+ez*P.fz)/d>.1||d-e.r<1.2))hitFoe(e,P.atk*(.9+Math.random()*.3))})}}
P.g.position.set(P.x,0,P.z);P.g.rotation.y=Math.atan2(P.fx,P.fz);
const a=P.at>0?1-P.at/.3:-1;P.g.sw.rotation.y=P.at>0?-1.4+a*2.8:0;slash.material.opacity=P.at>0?.55*(P.at/.3):0;anim(P.g,dt,l>.1,a,P.flash>0,P.dash>0);
P.g.position.y=H(P.x,P.z)+(l>.1?Math.abs(Math.sin(performance.now()*.014))*.12:0);
P.g.visible=P.inv<=0||Math.floor(performance.now()/60)%2===0||P.dash>0;flashM(P,dt)}
/* ===== AI ===== */
function updFoe(e,dt){e.cd-=dt;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;mv(e,e.kx*dt,e.kz*dt);e.kx*=Math.max(0,1-8*dt);e.kz*=Math.max(0,1-8*dt);
if(e.wind>0){e.wind-=dt;e.g.scale.setScalar(.9+Math.sin(e.wind*30)*.08+.1);if(e.wind<=0){e.g.scale.setScalar(.9);if(d<e.range+.7)hurt(e.dmg);e.cd=1.3}}
else{if(d<11)e.aggro=true;if(e.aggro){if(d>e.range){mv(e,dx/d*e.spd*dt,dz/d*e.spd*dt)}else if(e.cd<=0)e.wind=.5}}
e.g.position.set(e.x,H(e.x,e.z)+Math.abs(Math.sin(performance.now()*.01+e.x))*.1,e.z);if(e.aggro)e.g.rotation.y=Math.atan2(dx,dz);anim(e.g,dt,e.aggro&&d>e.range&&e.wind<=0,e.wind>0?1-e.wind/.5:-1,e.flash>0,false);flashM(e,dt)}
function updBoss(b,dt){const dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz)||1,p2=b.hp<b.max/2;
if(!b.active){if(zone==='d'&&P.z<-26){b.active=true;$('bb').style.display='block';toast('Cavaleiro Rubro apareceu!');hud()}return}
mv(b,b.kx*dt,b.kz*dt);b.kx*=Math.max(0,1-6*dt);b.kz*=Math.max(0,1-6*dt);b.cd-=dt;b.charge=false;
if(b.st==='chase'){mv(b,dx/d*(p2?3.6:2.6)*dt,dz/d*(p2?3.6:2.6)*dt);b.g.rotation.y=Math.atan2(dx,dz);
if(b.cd<=0&&d<10){b.t=0;b.hit=false;if(d<6||Math.random()<.5){b.st='slam';ring=new T.Mesh(new T.CircleGeometry(6,32),new T.MeshBasicMaterial({color:0xff2244,transparent:true,opacity:.35}));ring.rotation.x=-Math.PI/2;ring.position.set(b.x,.06,b.z);scene.add(ring)}else b.st='charge'}}
else if(b.st==='slam'){b.t+=dt;b.charge=true;ring.scale.setScalar(.2+b.t/.9*.8);
if(b.t>=.9){if(Math.hypot(P.x-b.x,P.z-b.z)<6)hurt(25);burst(b.g.position,0xff8844,24);shake=.6;scene.remove(ring);ring=null;b.st='chase';b.cd=p2?1:2}}
else{b.t+=dt;if(b.t<.7){b.charge=true;b.g.rotation.y=Math.atan2(dx,dz);b.cx=dx/d;b.cz=dz/d}
else if(b.t<1.3){mv(b,b.cx*14*dt,b.cz*14*dt);if(d<b.r+.8&&!b.hit){b.hit=true;hurt(22)}}else{b.st='chase';b.cd=p2?1:2}}
b.g.position.set(b.x,0,b.z);anim(b.g,dt,b.st==='chase'||(b.st==='charge'&&b.t>=.7),b.st==='slam'?b.t/.9:(b.st==='charge'&&b.t<.7?b.t/.7:-1),b.flash>0,false);flashM(b,dt)}
/* ===== Loop ===== */
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
lights.forEach(l=>l.intensity=l.b+Math.sin(now*.01+l.position.x)*.25);
if(state==='play'||state==='win'||state==='lose'){if(state==='play'){updP(dt);foes.slice().forEach(e=>updFoe(e,dt));if(!boss.dead)updBoss(boss,dt)}}
fx(dt);plainsTick(now);
if(P){const tx=P.x,tz=P.z;shake=Math.max(0,shake-dt);const s=shake*.4;
const cd=zone==='p'?9.5:8;cam.position.lerp(new T.Vector3(tx+Math.sin(yaw)*cd,(zone==='p'?6:8.5)+H(tx,tz),tz+Math.cos(yaw)*cd),Math.min(1,dt*8));cam.position.x+=(Math.random()-.5)*s;cam.position.y+=(Math.random()-.5)*s;
cam.lookAt(tx,(zone==='p'?2.5:1)+H(tx,tz),tz);$('dodge').style.opacity=P.dcd>0?.4:1}
R.render(scene,cam);fpsN++;if(now-fpsT>500){const i=R.info.render;$('dbg').textContent=Math.round(fpsN*1000/(now-fpsT))+' fps | '+i.calls+' draws | '+(i.triangles/1000).toFixed(0)+'k tris';fpsT=now;fpsN=0}}
let fpsT=0,fpsN=0;$('go').onclick=()=>reset();setZone();cam.position.set(0,6,28);cam.lookAt(0,3,0);requestAnimationFrame(loop);
/* ===== Carregamento dos modelos GLB (CDN) ===== */
const go=$('go');go.disabled=true;window.__boot=2;
loadKit((n,t)=>go.textContent='Carregando modelos '+n+'/'+t+'...').then(({kit,fail,err})=>{
if(!Object.keys(kit).length)throw new Error('nenhum modelo carregou: '+err);
const st=populate(kit,{plainG,obs,free,hh,rnd});
console.log('Kit carregado',st,'falhas:',fail);
if(fail.length)$('mp').textContent+=' Aviso: '+fail.length+' modelo(s) não carregaram ('+fail.join(', ')+').';
go.disabled=false;go.textContent='Jogar'}).catch(e=>{console.error(e);$('mp').textContent='Falha ao baixar os modelos 3D ('+e.message+'). Verifique a internet e toque para tentar de novo.';go.disabled=false;go.textContent='Tentar de novo';go.onclick=()=>location.reload()});
