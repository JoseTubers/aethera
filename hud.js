import {$,S} from './core.js';
export function hud(){const P=S.P,b=S.boss;$('hp').firstChild.style.width=Math.max(0,P.hp/P.max*100)+'%';$('xp').firstChild.style.width=P.xp/P.cls.xpNeed(P.lv)*100+'%';
$('lv').textContent='Nv '+P.lv+'  •  '+Math.ceil(Math.max(0,P.hp))+'/'+P.max;
if(b&&b.active)$('bh').firstChild.style.width=Math.max(0,b.hp/b.max*100)+'%'}
export function end(win){S.state=win?'win':'lose';$('mt').textContent=win?'Vitória!':'Derrotado...';$('mp').textContent=win?'Você derrotou o Cavaleiro Rubro. Nível final: '+S.P.lv:'Você caiu na masmorra.';$('go').textContent='Jogar novamente';setTimeout(()=>$('msg').style.display='flex',900)}
export function hudTick(){const P=S.P;if(P)$('dodge').style.opacity=P.dcd>0?.4:1}
