// classes.js — registro de classes. Nesta etapa existe SÓ a classe base (os números de antes, agora em dados).
// Para adicionar Guerreiro, Assassino, Mago, Arqueiro, Paladino e Berserker: registerClass({...}) com os mesmos campos
// e, se o ataque for diferente, registerAttack('nome',fn) em combat.js. O modelo vem de MODELS[model] (config.js).
export const CLASSES={};
export const DEFAULT_CLASS='aventureiro';
const REQUIRED=['id','name','model','stats','growth','xpNeed','combat'];
export function registerClass(def){for(const k of REQUIRED)if(def[k]===undefined)throw new Error('classe "'+def.id+'" sem o campo '+k);CLASSES[def.id]=Object.freeze(def);return def}
export const getClass=id=>CLASSES[id]||CLASSES[DEFAULT_CLASS];
registerClass({id:'aventureiro',name:'Aventureiro',model:'player',
stats:{hp:100,atk:12,speed:5.5,radius:.5},growth:{hp:15,atk:3},xpNeed:l=>20+l*18,
combat:{attack:'melee',atkCd:.42,atkTime:.3,assist:4.5,reach:2.5,closeReach:1.2,arc:.1,atkMoveSpeed:2.2,hurtInv:.6,dash:{time:.22,speed:14,cd:.9,inv:.45}}});
