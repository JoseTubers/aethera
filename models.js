import {T} from './core.js';
// Modelos PROVISÓRIOS feitos de geometria (usados só enquanto não houver GLB configurado em config.js)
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
function slimeModel(){const g=new T.Group(),b=part(new T.SphereGeometry(.6,12,8),0x6ad6ff);b.scale.y=.85;b.position.y=.5;g.add(b);
[-.2,.2].forEach(s=>{const e=new T.Mesh(new T.SphereGeometry(.07,6,5),new T.MeshBasicMaterial({color:0x111111}));e.position.set(s,.6,.5);g.add(e)});return g}
const mats=g=>{const a=[];g.traverse(o=>{const m=o.material;if(m&&m.emissive&&!m.isMeshBasicMaterial)a.push(m)});return a};
export{part,eyeMat,chibi,anim,mats,slimeModel};
