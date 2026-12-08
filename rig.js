// rig.js — personagens animados. Interface única para qualquer personagem:
//   rig.root (Object3D) | rig.setLoco('idle'|'walk'|'run',vel) | rig.trigger('attack'|'dodge'|'hit'|'death',{dur}) | rig.update(dt) | rig.dispose()
// Dois tipos: GLBRig (modelo com esqueleto + AnimationMixer) e ProvRig (provisório de geometria).
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {MODELS} from './config.js';
import {chibi,anim,part,mats,slimeModel} from './models.js';
const T=THREE;
export const ANIM_STATES=['idle','walk','run','attack','dodge','hit','death'];
const LOOP=new Set(['idle','walk','run']),PRIO={attack:1,dodge:2,hit:3,death:9};
const ALIAS={idle:/idle|stand|breath|wait/i,walk:/walk/i,run:/run|sprint|jog/i,attack:/attack|slash|strike|swing|melee/i,dodge:/dodge|roll|dash|evade|dive/i,hit:/hit|hurt|damage|react|impact|flinch/i,death:/death|die|dead|defeat|fall/i};

// Associa cada estado a um clip do GLB: nome explícito (config) > nome igual ao estado > nome parecido.
export function matchClips(clips,map={}){const used=new Set(),out={};
for(const s of ANIM_STATES){const find=f=>clips.find(c=>!used.has(c)&&f(c));
const c=(map[s]&&clips.find(c=>c.name===map[s]))||find(c=>c.name.toLowerCase()===s)||find(c=>ALIAS[s].test(c.name));
if(c){used.add(c);out[s]=c}}return out}
export class Animator{
constructor(root,clips,map={}){this.mixer=new T.AnimationMixer(root);this.actions={};this.cur=null;this.loco='idle';this.lock=null;this.dead=false;
const m=matchClips(clips,map);
for(const s of ANIM_STATES){if(!m[s])continue;const a=this.mixer.clipAction(m[s]);if(!LOOP.has(s)){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}this.actions[s]=a}
this.missing=ANIM_STATES.filter(s=>!this.actions[s]);
this.mixer.addEventListener('finished',e=>{const k=this.lock;if(k&&k!=='death'&&this.actions[k]===e.action){this.lock=null;this._to(this.loco,.12)}});
this._to('idle',0)}
has(s){return !!this.actions[s]}
_to(s,fade,force){const a=this.actions[s]||(s==='run'?this.actions.walk:null)||this.actions.idle;if(!a)return;
if(a===this.cur){if(force){a.reset();a.play()}return}
a.reset();a.enabled=true;a.setEffectiveWeight(1);a.fadeIn(fade);a.play();if(this.cur)this.cur.fadeOut(fade);this.cur=a}
setLoco(s,speed=1){this.loco=s;if(this.lock)return;this._to(s,.15);if(this.cur&&(s==='walk'||s==='run'))this.cur.timeScale=speed*(s==='run'&&!this.actions.run?1.5:1)}
trigger(s,o={}){if(this.dead)return false;const a=this.actions[s];if(!a)return false;
if(this.lock&&(PRIO[s]||0)<(PRIO[this.lock]||0))return false;
this.lock=s;if(s==='death')this.dead=true;
a.timeScale=o.dur&&a.getClip().duration>0?a.getClip().duration/o.dur:1;this._to(s,.08,true);return true}
update(dt){this.mixer.update(dt)}}

class ProvRig{
constructor(cfg){const p=cfg.provisional;let g;
if(p.kind==='slime')g=slimeModel();else{g=chibi(p.skin,p.cloth,p.hair,p.s||1,p.blade,p.o||{});
if(p.ears)[-1,1].forEach(s=>{const e=part(new T.ConeGeometry(.12,.4,5),p.ears);e.position.set(s*.55,1.45,0);e.rotation.z=-s*1.4;g.add(e)});
if(p.horns)[-.3,.3].forEach(x=>{const h=part(new T.ConeGeometry(.12,.5,6),0xeeeeee);h.position.set(x,2.1,0);h.rotation.z=-x*1.2;g.add(h)})}
this.root=g;this.kind='provisional';this.mats=mats(g);this.mvg=false;this.fast=false;this.atT=0;this.atD=.3;this.huT=0;this.deadT=-1;this.missing=ANIM_STATES.slice()}
setLoco(s){this.mvg=s!=='idle';this.fast=s==='run'}
trigger(s,o={}){if(this.deadT>=0)return false;if(s==='attack'){this.atD=o.dur||.3;this.atT=this.atD}else if(s==='hit')this.huT=.15;else if(s==='death')this.deadT=0;return true}
update(dt){const L=this.root.L;
if(this.deadT>=0){this.deadT+=dt;if(L){L.body.rotation.x=-Math.min(1.45,this.deadT*6);L.body.position.y=.62-Math.min(.4,this.deadT*1.5)}return}
if(this.atT>0)this.atT-=dt;if(this.huT>0)this.huT-=dt;
anim(this.root,dt,this.mvg,this.atT>0?1-this.atT/this.atD:-1,this.huT>0,this.fast)}
dispose(){this.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m.dispose())})}}

class GLBRig{
constructor(tpl,cfg){const inner=SkeletonUtils.clone(tpl.root);inner.scale.multiplyScalar(tpl.k);inner.position.multiplyScalar(tpl.k).add(tpl.off);
inner.traverse(o=>{if(o.isMesh){o.castShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false;o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone()}});
const pivot=new T.Group();pivot.rotation.y=cfg.yaw||0;pivot.add(inner);const g=new T.Group();g.add(pivot);
this.root=g;this.kind='glb';this.an=new Animator(inner,tpl.clips,cfg.clips||{});this.missing=this.an.missing;this.mats=mats(g)}
setLoco(s,v){this.an.setLoco(s,v)}
trigger(s,o){return this.an.trigger(s,o)}
update(dt){this.an.update(dt)}
bone(n){return this.root.getObjectByName(n)}
attach(n,obj){const b=this.bone(n);if(b){b.add(obj);return true}return false}
dispose(){this.root.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.dispose())})}}

// Normaliza o GLB: escala para a altura configurada, pés no chão (y=0) e centrado em x/z.
// Quantas trilhas de animação encontram um osso/nó com o mesmo nome no corpo (detecta esqueleto incompatível).
export function trackCompat(root,clips){const names=new Set();root.traverse(o=>names.add(o.name));let tot=0,ok=0;const miss=new Set();
for(const c of clips)for(const t of c.tracks){tot++;const n=t.name.split('.')[0];if(names.has(n))ok++;else miss.add(n)}
return{tracks:tot,found:ok,missingBones:[...miss].slice(0,20)}}
function prep(gltf,cfg,clips=gltf.animations){const root=gltf.scene;root.updateMatrixWorld(true);
const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),ctr=box.getCenter(new T.Vector3()),k=(cfg.height||2)/(size.y||1);
const bones=new Set(),st={height:+size.y.toFixed(2),scale:+k.toFixed(3),meshes:0,skinned:0,tris:0,clips:clips.map(a=>a.name+' ('+a.duration.toFixed(2)+'s)'),bones:[]};
root.traverse(o=>{if(o.isMesh){st.meshes++;if(o.isSkinnedMesh){st.skinned++;o.skeleton.bones.forEach(b=>bones.add(b.name))}st.tris+=Math.round((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3)}});
st.bones=[...bones];st.compat=trackCompat(root,clips);
return{root,clips,k,off:new T.Vector3(-ctr.x*k,-box.min.y*k,-ctr.z*k),stats:st}}

const TPL={},STATUS={};
export async function loadRigModels(){const loader=new GLTFLoader();
const get=u=>Promise.race([loader.loadAsync(u),new Promise((_,r)=>setTimeout(()=>r(new Error('tempo esgotado ao baixar '+u)),30000))]);
await Promise.all(Object.keys(MODELS).filter(k=>MODELS[k].url).map(async k=>{const cfg=MODELS[k];try{
const gltf=await get(cfg.url);let clips=gltf.animations;
if(cfg.animUrl){const g2=await get(cfg.animUrl);clips=g2.animations}   // animações vindas de outro GLB (mesmo esqueleto)
TPL[k]=prep(gltf,cfg,clips);STATUS[k]={mode:'glb',animFrom:cfg.animUrl||'(no próprio modelo)',...TPL[k].stats}}
catch(e){console.warn('Modelo '+k+' falhou:',e);STATUS[k]={mode:'provisional',error:String(e&&e.message||e)}}}));
return STATUS}
export const getModelStatus=()=>STATUS;
export function createRig(key){const cfg=MODELS[key];return TPL[key]?new GLBRig(TPL[key],cfg):new ProvRig(cfg)}
// Texto honesto sobre o que está em uso (mostrado no menu)
export function modelReport(){const out=[];for(const k of Object.keys(MODELS)){const s=STATUS[k];
if(!MODELS[k].url)out.push(k+': provisório (nenhum GLB configurado)');
else if(s&&s.mode==='glb'){const m=matchClips(TPL[k].clips,MODELS[k].clips);const c=s.compat,bad=c.tracks>0&&c.found/c.tracks<.9;out.push(k+': GLB '+s.tris+' tris, '+s.skinned+' malha(s) com esqueleto, '+s.clips.length+' clips, trilhas '+c.found+'/'+c.tracks+(bad?' ESQUELETO INCOMPATIVEL':'')+', sem: ['+ANIM_STATES.filter(x=>!m[x]).join(', ')+']')}
else out.push(k+': falhou ('+(s&&s.error)+'), usando provisório')}
return out.join(' | ')}
