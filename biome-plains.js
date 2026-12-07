import {T,S,scene} from './core.js';
import {part} from './models.js';
// Bioma: Planícies Reais (terreno, rio, ponte, casas, castelo distante, portal). A vegetação vem dos GLB (assets.js)
const plainG=new T.Group();scene.add(plainG);
const sun=new T.DirectionalLight(0xfff0cc,1);sun.position.set(30,45,20);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-24;sc.right=sc.top=24;sc.near=1;sc.far=120;sun.shadow.bias=-.0006;scene.add(sun.target);
const hemi=new T.HemisphereLight(0xbfe4ff,0x5f8f4a,.45);scene.add(hemi);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const hh=(x,z)=>{const e=sm(50,40,Math.abs(x)),m=sm(3,13,Math.abs(x))*sm(6,16,Math.hypot(x,z+42))*(1-Math.exp(-(((z+16)/7)**2)))*e*sm(-55,-45,z)*sm(35,26,z);
return(Math.sin(x*.11)*Math.cos(z*.09)*1.8+Math.sin(x*.05+z*.07)*1.3)*m-2.2*Math.exp(-(((z+16)/2.4)**2))*e};
(function(){const g=new T.PlaneGeometry(100,90,50,45);g.rotateX(-Math.PI/2);g.translate(0,0,-10);const p=g.attributes.position,c=[],a=new T.Color(),b=new T.Color();
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=hh(x,z);p.setY(i,h);a.setHex(0x6fbf5a).lerp(b.setHex(0x3e8a48),sm(-1,3,h)).lerp(b.setHex(0xa4cf5c),.5*sm(.2,.8,Math.sin(x*.31)*Math.cos(z*.27)+Math.sin(x*.9+z*.7)*.3));
if(Math.abs(x)<2.4+Math.sin(z*.3)*.5&&z>-40)a.lerp(b.setHex(0xe0cd94),.85);if(h<-.8)a.setHex(0xd9c68e);c.push(a.r,a.g,a.b)}
g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const tm=new T.Mesh(g,new T.MeshToonMaterial({vertexColors:true}));tm.receiveShadow=true;plainG.add(tm)})();
const wt=new T.Mesh(new T.PlaneGeometry(100,7),new T.MeshToonMaterial({color:0x4fc3ff,transparent:true,opacity:.8}));wt.rotation.x=-Math.PI/2;wt.position.set(0,-1.1,-16);plainG.add(wt);
[[0,-155,400,200],[0,135,400,200],[-150,-10,200,90],[150,-10,200,90]].forEach(([x,z,w,d])=>{const f=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshToonMaterial({color:0x6cc058}));f.rotation.x=-Math.PI/2;f.position.set(x,-.05,z);plainG.add(f)});
const obs=[],dm=new T.Object3D();
function inst(geo,col,L){const m=new T.InstancedMesh(geo,new T.MeshToonMaterial({color:col}),L.length);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;L.forEach((o,i)=>{dm.position.set(o[0],o[1],o[2]);dm.scale.set(o[3],o[4]||o[3],o[5]||o[3]);dm.rotation.y=o[6]||0;dm.updateMatrix();m.setMatrixAt(i,dm.matrix)});plainG.add(m)}
const free=(x,z,pad)=>Math.abs(x)>3.5+pad&&Math.abs(z+16)>5+pad&&Math.hypot(x,z+42)>9&&obs.every(o=>Math.hypot(x-o[0],z-o[1])>o[2]+pad+.5);
function house(x,z,ry){const g=new T.Group(),w=part(new T.BoxGeometry(4,2.6,3.4),0xf3e3c3,1.025);w.position.y=1.3;const r=part(new T.ConeGeometry(3.4,1.9,4),0xc0553a,1.03);r.position.y=3.5;r.rotation.y=Math.PI/4;r.scale.z=.85;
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
const setPortal=()=>{pm.color.setHex(S.portalOpen?0xb06bff:0x444455);pm.opacity=S.portalOpen?.85:.6;pl.intensity=S.portalOpen?2:0};
const walkP=(x,z,r)=>{if(Math.abs(x)>46-r||z<-52+r||z>32-r)return false;if(Math.abs(z+16)<3.4&&Math.abs(x)>2.2-r)return false;return obs.every(o=>Math.hypot(x-o[0],z-o[1])>o[2]+r)};
const spot=(a,b)=>{for(let i=0;i<60;i++){const x=(rnd()-.5)*70,z=a+rnd()*(b-a);if(free(x,z,1.2)&&Math.hypot(x,z-18)>8)return[x,z]}return[20,0]};
const PORTAL={x:0,z:-42,r:3.2};
export{plainG,sun,hemi,rnd,sm,hh,wt,ppl,obs,free,spot,setPortal,walkP,PORTAL};
