import {$,S,scene} from './core.js';
import {setZone} from './world.js';
import {setPortal,PORTAL} from './biome-plains.js';
import {gate} from './dungeon-ruins.js';
import {toast} from './fx.js';
import {hud} from './hud.js';
import {createPlayer,updP} from './combat.js';
import {plainFoes,dungFoes,makeBoss,updFoe,updBoss} from './enemies.js';
import {DEFAULT_CLASS} from './classes.js';
// Fluxo do jogo: iniciar/reiniciar, entrar na masmorra, passo de atualização
const free=e=>{scene.remove(e.g);e.rig.dispose()};
export function reset(){S.zone='p';setZone();S.portalOpen=false;setPortal();
S.foes.forEach(free);if(S.boss)free(S.boss);if(S.P)free(S.P);if(S.ring)scene.remove(S.ring);S.ring=null;
S.gateOpen=false;gate.visible=false;
S.P=createPlayer(DEFAULT_CLASS);S.foes=plainFoes();S.boss=makeBoss();
S.state='play';hud();$('bb').style.display='none';$('msg').style.display='none'}
function enter(){S.zone='d';setZone();S.foes.forEach(free);S.foes=dungFoes();S.gateOpen=false;gate.visible=true;S.boss.g.visible=true;S.P.x=0;S.P.z=8;S.P.hp=S.P.max;hud();toast('Ruínas Antigas: encontre o chefe')}
function portalCheck(now){if(S.zone!=='p')return;const P=S.P;
if(Math.hypot(P.x-PORTAL.x,P.z-PORTAL.z)<PORTAL.r){if(S.portalOpen)enter();else if(now>S.portalHint){S.portalHint=now+3000;toast('O portal está selado. Derrote os monstros das planícies!')}}}
export function step(now,dt){if(S.state==='play'){updP(dt);S.foes.slice().forEach(e=>updFoe(e,dt));if(!S.boss.dead)updBoss(S.boss,dt);portalCheck(now)}
else if(S.P)S.P.rig.update(dt)}
