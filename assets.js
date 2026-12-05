// assets.js — carrega GLB do pacote "Stylized Trees and Rocks Kit" (3DAssets.dev, CC0) e distribui pelo mundo.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const T=THREE,CDN=id=>`https://cdn.3dassets.dev/assets/${id}/v1/model.glb`;

export const KIT={
oakYoung:38722,oakMature:38720,oakAncient:38719,pineTall:38716,pineWide:38718,pineWind:38721,birchYoung:38725,birchMature:38726,birchLean:38724,
stumpOak:38733,stumpMossy:38736,roots:38734,
bushRound:38735,bushFlat:38738,bushFlower:38739,bushBerry:38740,bushTall:38737,saplings:38741,
grassShort:38743,grassTall:38745,grassPatch:38746,fernClump:38747,fernSingle:38748,flowerRed:38749,flowerYellow:38751,flowerWhite:38750,mushrooms:38752,moss:38753,pebbles:38754,
boulderS:38755,boulderM:38756,boulderL:38757,boulderMoss:38758,slabUp:38760,slabFlat:38759,rockPile:38761,cliff:38762};
const NOCAST=new Set(['grassShort','grassTall','grassPatch','fernClump','fernSingle','flowerRed','flowerYellow','flowerWhite','mushrooms','moss','pebbles','slabFlat']);

// Extrai as malhas de cada GLB mantendo a matriz de cada nó (necessário para modelos quantizados).
function prep(root){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),parts=[];let tris=0;
root.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.isMeshStandardMaterial){m.roughness=1;m.metalness=0}
parts.push({geo:o.geometry,mat:m,rel:new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)});
tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});
return{parts,tris,size:new T.Box3().setFromObject(root).getSize(new T.Vector3())}}

export async function loadKit(onProgress){
const loader=new GLTFLoader(),keys=Object.keys(KIT),kit={},fail=[],errs=[];let n=0;
await Promise.all(keys.map(async k=>{try{kit[k]=prep((await Promise.race([loader.loadAsync(CDN(KIT[k])),new Promise((_,r)=>setTimeout(()=>r(new Error('tempo esgotado')),25000))])).scene)}catch(e){fail.push(k);errs.push(k+': '+(e.message||e));console.warn('GLB falhou:',k,e)}onProgress&&onProgress(++n,keys.length)}));
return{kit,fail,err:errs[0]}}

// C = {plainG, obs, free(x,z,pad), hh(x,z), rnd()} vindos do jogo.
export function populate(kit,C){
const{obs,free,hh,rnd,plainG}=C,L={},R=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)],has=k=>!!kit[k];
const put=(k,x,z,s,dy=-.04)=>{if(!has(k))return;(L[k]=L[k]||[]).push([x,hh(x,z)+dy,z,s,rnd()*6.283])};
const trunk=v=>Math.min(v.size.x,v.size.z)*.15,wide=v=>Math.max(v.size.x,v.size.z)*.4;
const solid=(k,x,z,s,f)=>{if(!has(k))return;put(k,x,z,s);obs.push([x,z,Math.max(.3,f(kit[k])*s)])};
const loose=(x,z)=>Math.abs(x)>3&&Math.abs(x)<45&&Math.abs(z+16)>5.5&&Math.hypot(x,z+42)>7&&z>-51&&z<31;
const around=(c,r)=>{const a=rnd()*6.283,d=Math.sqrt(rnd())*r;return[c.x+Math.cos(a)*d,c.z+Math.sin(a)*d]};
const G=[];for(let i=0;i<500&&G.length<9;i++){const x=R(-40,40),z=R(-48,26);if(free(x,z,3.5)&&G.every(g=>Math.hypot(g.x-x,g.z-z)>14))G.push({x,z,t:G.length%3})}
const SET=[['oakYoung','oakMature'],['pineTall','pineWide','pineWind'],['birchMature','birchYoung','birchLean']];
G.forEach((g,gi)=>{if(g.t===0&&gi===0&&free(g.x,g.z,2))solid('oakAncient',g.x,g.z,1.2,trunk);
for(let k=0;k<11;k++){const[x,z]=around(g,8);if(!free(x,z,1.3))continue;const key=pick(SET[g.t].filter(has));if(key)solid(key,x,z,R(.95,1.45),trunk)}});
for(let i=0,k=0;i<300&&k<16;i++){const x=R(-42,42),z=R(-49,28);if(!free(x,z,1.5))continue;k++;
const key=pick((z<-20?SET[1]:[...SET[0],...SET[2]]).filter(has));if(key)solid(key,x,z,R(.95,1.4),trunk)}
if(G.length)for(let i=0,k=0;i<100&&k<8;i++){const[x,z]=around(pick(G),10);if(free(x,z,1)){k++;solid(pick(['stumpOak','stumpMossy']),x,z,R(1,1.5),v=>wide(v)*.8)}}
for(let i=0,k=0;i<300&&k<24;i++){const x=R(-44,44),z=R(-50,28);if(!free(x,z,1.2))continue;k++;solid(pick(['boulderS','boulderM','boulderM','boulderL','boulderMoss']),x,z,R(1,1.6),wide)}
for(let i=0,k=0;i<200&&k<7;i++){const x=R(-44,44),z=R(-50,28);if(free(x,z,1.5)){k++;solid('rockPile',x,z,R(1,1.5),wide)}}
for(let i=0,k=0;i<200&&k<8;i++){const x=R(-44,44),z=R(-50,28);if(free(x,z,1.5)){k++;solid('slabUp',x,z,R(1,1.5),wide)}}
for(let i=0;i<8;i++){const x=R(-42,42),z=-16+(rnd()<.5?-1:1)*R(4.8,7);if(loose(x,z))put('slabFlat',x,z,R(1,1.6))}
for(let i=0,k=0;i<100&&k<3;i++){const x=(rnd()<.5?-1:1)*R(33,42),z=R(-48,20);if(free(x,z,2)){k++;solid('cliff',x,z,R(1.3,1.8),wide)}}
const near=(n,r,f)=>{for(let i=0,k=0;i<n*8&&k<n;i++){const[x,z]=G.length&&rnd()<.6?around(pick(G),r):[R(-44,44),R(-50,28)];if(loose(x,z)){k++;f(x,z)}}};
near(60,10,(x,z)=>put(pick(['bushRound','bushRound','bushFlat','bushFlower','bushBerry','bushTall']),x,z,R(1,1.7)));
near(8,10,(x,z)=>put('saplings',x,z,R(1,1.4)));
near(40,9,(x,z)=>put(pick(['fernClump','fernSingle']),x,z,R(1,1.7)));
near(10,8,(x,z)=>put('mushrooms',x,z,R(1.2,2)));near(8,9,(x,z)=>put('moss',x,z,R(1.2,2)));near(5,9,(x,z)=>put('roots',x,z,R(1,1.4)));
for(let i=0,k=0;i<2500&&k<280;i++){const x=R(-45,45),z=R(-50,30);if(!loose(x,z))continue;k++;const q=rnd();put(q<.6?'grassShort':q<.85?'grassTall':'grassPatch',x,z,R(1.2,2.2),0)}
for(let p=0,k=0;p<200&&k<14;p++){const x=R(-40,40),z=R(-48,28);if(!loose(x,z)||Math.abs(z+16)<9)continue;k++;
for(let j=0;j<6;j++){const[fx,fz]=[x+R(-2.5,2.5),z+R(-2.5,2.5)];if(loose(fx,fz))put(pick(['flowerRed','flowerYellow','flowerWhite']),fx,fz,R(1.3,2),0)}}
for(let z=-48;z<28;z+=3){if(Math.abs(z+16)<5)continue;put('pebbles',(rnd()<.5?-1:1)*R(2.9,3.6),z+R(-1,1),R(1.1,1.8),0)}
const dm=new T.Object3D(),M=new T.Matrix4();let inst=0,tris=0,meshes=0;
for(const k in L){const v=kit[k],a=L[k];inst+=a.length;tris+=a.length*v.tris;
v.parts.forEach(p=>{const m=new T.InstancedMesh(p.geo,p.mat,a.length);
a.forEach((o,i)=>{dm.position.set(o[0],o[1],o[2]);dm.rotation.set(0,o[4],0);dm.scale.setScalar(o[3]);dm.updateMatrix();m.setMatrixAt(i,M.multiplyMatrices(dm.matrix,p.rel))});
m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.castShadow=!NOCAST.has(k);m.receiveShadow=true;plainG.add(m);meshes++})}
return{variants:Object.keys(L).length,instances:inst,tris,meshes,groves:G.length}}
