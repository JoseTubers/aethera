import {$,S,scene,cam,R} from './core.js';
import './input.js';
import {updateCamera,attachCameraControls} from './camera.js';
import {fx} from './fx.js';
import {setZone,worldTick} from './world.js';
import {hudTick} from './hud.js';
import {reset,step} from './flow.js';
import {MODELS} from './config.js';
import {loadRigModels,modelReport,getModelStatus} from './rig.js';
import {loadKit,populate} from './assets.js';
import {plainG,obs,free,hh,rnd} from './biome-plains.js';
window.__boot=1;
attachCameraControls(R.domElement);
// Teste de modelos pelo link (sem editar código): ?modelo=arquivo.glb&altura=2&giro=180
const q=new URLSearchParams(location.search);
if(q.get('modelo'))MODELS.player.url=q.get('modelo');
if(q.get('anim'))MODELS.player.animUrl=q.get('anim');
if(q.get('altura'))MODELS.player.height=+q.get('altura')||2;
if(q.get('giro'))MODELS.player.yaw=(+q.get('giro')||0)*Math.PI/180;
let last=performance.now(),fpsT=0,fpsN=0,lastAd=0,pr=Math.min(devicePixelRatio,1.25);
function setPR(v){pr=v;R.setPixelRatio(v);R.setSize(innerWidth,innerHeight)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
step(now,dt);fx(dt);worldTick(now);updateCamera(dt);hudTick();
R.render(scene,cam);fpsN++;if(now-fpsT>500){const i=R.info.render,f=fpsN*1000/(now-fpsT);if(now-lastAd>2000){lastAd=now;if(f<30&&pr>.8)setPR(Math.max(.8,pr-.15));else if(f>52&&pr<1.5)setPR(Math.min(1.5,pr+.1))}
$('dbg').textContent=Math.round(f)+' fps | x'+pr.toFixed(2)+' | '+i.calls+' draws | '+(i.triangles/1000).toFixed(0)+'k tris';fpsT=now;fpsN=0}}
const go=$('go');go.onclick=()=>reset();setZone();cam.position.set(0,6,28);cam.lookAt(0,3,0);requestAnimationFrame(loop);
/* ===== Carregamento: vegetação (GLB) e modelos dos personagens (GLB, se configurados) ===== */
go.disabled=true;window.__boot=2;
Promise.all([loadKit((n,t)=>go.textContent='Carregando modelos '+n+'/'+t+'...'),loadRigModels()]).then(([{kit,fail,err}])=>{
if(!Object.keys(kit).length)throw new Error('nenhum modelo carregou: '+err);
const st=populate(kit,{plainG,obs,free,hh,rnd});console.log('Kit carregado',st,'falhas:',fail);
if(fail.length)$('mp').textContent+=' Aviso: '+fail.length+' modelo(s) não carregaram ('+fail.join(', ')+').';
const rep=modelReport();console.log(rep);$('mp').textContent+=' Personagens -> '+rep;
if(q.get('info')){const pre=document.createElement('pre');pre.style.cssText='position:fixed;left:6px;right:6px;top:6px;max-height:55%;overflow:auto;z-index:98;background:rgba(0,0,0,.9);color:#cfe;font:11px monospace;padding:8px;border-radius:6px;white-space:pre-wrap';pre.textContent='(toque para fechar)\n'+JSON.stringify(getModelStatus(),null,1);pre.onclick=()=>pre.remove();document.body.appendChild(pre)}
go.disabled=false;go.textContent='Jogar'}).catch(e=>{console.error(e);$('mp').textContent='Falha ao baixar os modelos 3D ('+e.message+'). Verifique a internet e toque para tentar de novo.';go.disabled=false;go.textContent='Tentar de novo';go.onclick=()=>location.reload()});
