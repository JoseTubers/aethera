import {T,S,scene} from './core.js';
// Masmorra: Ruínas Antigas (3 salas, corredor, portão do chefe, tochas)
const n0=scene.children.length;
const rects=[[-12,12,-12,12],[-2,2,-25,-11],[-12,12,-48,-24]];let gate;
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
const walkD=(x,z,r)=>{if(!S.gateOpen&&z<-17&&Math.abs(x)<3)return false;return rects.some(q=>x>q[0]+r&&x<q[1]-r&&z>q[2]+r&&z<q[3]-r)};
export{dun,gate,lights,rects,walkD};
