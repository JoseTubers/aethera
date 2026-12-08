import * as THREE from 'three';
export const T=THREE,$=id=>document.getElementById(id);
// Estado compartilhado entre os módulos (substitui as variáveis globais do game.js antigo)
export const S={P:null,foes:[],boss:null,state:'menu',zone:'p',ring:null,yaw:Math.PI/4,pitch:.873,shake:0,zm:1,gateOpen:false,portalOpen:false,portalHint:0};
const scene=new T.Scene();scene.background=new T.Color(0x0b0a14);scene.fog=new T.Fog(0x0b0a14,12,40);
const cam=new T.PerspectiveCamera(36,1,.1,150);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,1.25));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.85;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.useLegacyLights=true;document.body.prepend(R.domElement);
function rs(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const amb=new T.AmbientLight(0x7a7aa8,1);scene.add(amb);
export{scene,cam,R,amb,rs};
