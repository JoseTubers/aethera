// config.js — modelos dos personagens.
// url = null  -> usa o personagem PROVISÓRIO (geometria), só até existir um GLB.
// url = '...' -> carrega um GLB com esqueleto (GLTFLoader + AnimationMixer).
// height: altura final em unidades do jogo (1 unidade = 1 m). yaw: giro extra em radianos se o modelo não olhar para +Z.
// animUrl: (opcional) GLB só com as animações, para corpos que compartilham o MESMO esqueleto (mesmos nomes de ossos).
// clips: mapa opcional estado -> nome exato do clip no GLB. Sem ele, o rig procura por nome (idle, walk, run, attack, dodge, hit, death).
export const MODELS={
player:{url:null,animUrl:null,height:2,yaw:0,clips:{},provisional:{kind:'chibi',skin:0xffe3d0,cloth:0x2a2438,hair:0x15131f,s:1,blade:0xcfd8ff,o:{eye:0x9a6bff,cape:0x5a2fa8,trim:0x8a6bff,boot:0x2a2233}}},
goblin:{url:null,height:1.6,yaw:0,clips:{},provisional:{kind:'chibi',skin:0x8fbf5a,cloth:0x6a4a2a,hair:0x2a2a1a,s:.9,blade:0x8a6a3a,ears:0x8fbf5a,o:{eye:0xff5a3a,boot:0x4a3a22,trim:0x9a7a3a}}},
boss:{url:null,height:4.8,yaw:0,clips:{},provisional:{kind:'chibi',skin:0xc47a7a,cloth:0x2a1a3a,hair:0x8a1a2a,s:2.4,blade:0xff6a3a,horns:true,o:{eye:0xffcc33,cape:0x5a0f1f,long:1,trim:0xc04a4a,boot:0x1a1020}}},
slime:{url:null,height:1,yaw:0,clips:{},provisional:{kind:'slime'}}
};
