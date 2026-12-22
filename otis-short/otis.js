import * as THREE from 'three';
import {EffectComposer,RenderPass,EffectPass,BloomEffect,BlendFunction,ToneMappingEffect,ToneMappingMode} from 'postprocessing';
import {InkPass,NOINK} from './look/ink';import {LensBlur} from './look/lensblur';import {GradeEffect,GRADES} from './look/grade';import {twoTone,TONE,CHAR,untone} from './look/shade';import {cardShade,CARD_K} from './look/cardshade';
import {Art,draw,axeArt,OTIS,AXE,FOLK,INK} from './cast.js';import timing from './timing.json';
const V=THREE.Vector3,PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,pr=(t,a,b)=>cl((t-a)/(b-a)),ss=x=>x*x*(3-2*x),ez=(t,a,b)=>ss(pr(t,a,b)),burst=x=>x>=1?1:ss(cl(x*9))*(1-Math.pow(2,-8*cl(x)))+(1-ss(cl(x*9)))*x*1.2,back=x=>{x=cl(x);return 1+2.9*Math.pow(x-1,3)+1.9*Math.pow(x-1,2)};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const T={};timing.lines.forEach(l=>T[l.id]=l);const w=(id,i,e=0)=>T[id].words[i][1+e];export const DUR=timing.dur;
const W=1080,H=1920;const cv=document.createElement('canvas');const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,stencil:false,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(44,W/H,.2,600);cam.layers.enable(NOINK);S.fog=new THREE.Fog('#b8d0ec',25,300);S.fog.color.copy(untone('#b8d0ec'));
const sun=new THREE.DirectionalLight('#fff',1);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;S.add(sun,sun.target);sun.layers.enable(NOINK);
TONE.uLitCol.value.set(1.58,1.5,1.33);TONE.uShadeCol.value.set(.34,.33,.44);TONE.uShadeLift.value.set(.05,.05,.11);TONE.uSat.value=1.12;
// ── painted textures
const canv=(a,b,f)=>{const c=document.createElement('canvas');c.width=a;c.height=b;f(c.getContext('2d'),a,b);return c};
const tex=(a,b,f,rx=1,ry=1)=>{const t=new THREE.CanvasTexture(canv(a,b,f));t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const strokes=(g,a,b,n,cs,s,al=.16,seed=1,vert=0)=>{const r=rng(seed);for(let i=0;i<n;i++){g.globalAlpha=al*(.4+r());g.strokeStyle=cs[r()*cs.length|0];g.lineWidth=(2+r()*7)*s;g.lineCap='round';const x=r()*a,y=r()*b,l=(20+r()*90)*s;g.beginPath();g.moveTo(x,y);vert?g.lineTo(x+(r()-.5)*8,y+l):g.lineTo(x+l,y+(r()-.5)*8);g.stroke()}g.globalAlpha=1};
const woodT=(c,rx=1,ry=1,n=6,sd=1)=>tex(512,512,(g,a,b)=>{const r=rng(sd),h=b/n;for(let i=0;i<n;i++){const k=new THREE.Color(c).offsetHSL((r()-.5)*.02,0,(r()-.5)*.09);g.fillStyle='#'+k.getHexString();g.fillRect(0,i*h,a,h)}strokes(g,a,b,150,['#5a2f1c','#ffdf9f','#8a4f2a'],.6,.2,sd);for(let i=0;i<n;i++){g.fillStyle='rgba(40,18,20,.75)';g.fillRect(0,i*h-2,a,4);const x=r()*a;g.fillRect(x,i*h,4,h)}},rx,ry);
const plain=(c,sd=1)=>tex(256,256,(g,a,b)=>{g.fillStyle=c;g.fillRect(0,0,a,b);strokes(g,a,b,110,['#ffffff','#2a1f40',c],.7,.11,sd)});
const lam=(o,k=1)=>twoTone(new THREE.MeshLambertMaterial(o),k);const MM={};const mt=(c)=>MM[c]||(MM[c]=lam({map:plain(c)}));
const wood=lam({map:woodT('#c98a4b',1,1,3,3)}),timber=lam({map:woodT('#b9733a',1,1,2,5)}),crate=lam({map:woodT('#d9a35c',1,1,4,8)});
const mesh=(g,m,x,y,z,p,ink=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(!ink)o.layers.set(NOINK);p.add(o);return o};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n);
// ── sky + clouds
const skyT=tex(8,512,(g,a,b)=>{const q=g.createLinearGradient(0,0,0,b);[['0','#2f6fd0'],['.3','#4f8cdb'],['.42','#7fb2ee'],['.5','#cfe2f5'],['1','#cfe2f5']].forEach(([s,c])=>q.addColorStop(+s,'#'+untone(c).getHexString()));g.fillStyle=q;g.fillRect(0,0,a,b)});
const sky=mesh(new THREE.SphereGeometry(280,24,16),new THREE.MeshBasicMaterial({map:skyT,side:1,fog:false,depthWrite:false}),0,0,0,S,0);sky.castShadow=false;sky.renderOrder=-5;
// ── cards
const unl=t=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false});
const pg=new THREE.PlaneGeometry(2,2);pg.translate(0,.95,0);const cards=[];
class Card{constructor(o,dyn=0,px=768,sc=1){this.o=o;this.px=px;this.dyn=dyn;const c=this.c=document.createElement('canvas');c.width=c.height=px;this.g=c.getContext('2d');const t=this.t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;this.mat=cardShade(new THREE.MeshLambertMaterial({map:t,alphaTest:.5,side:2}));this.m=mesh(pg,this.mat,0,0,0,S,0);this.m.receiveShadow=true;this.m.scale.setScalar(sc);cards.push(this);this.q={}}
 set(q){const k=JSON.stringify(q,(a,b)=>typeof b=='number'?Math.round(b*200)/200:typeof b=='function'?'f'+(b.k||''):b);if(k===this.k)return;this.k=k;const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.px,this.px);g.scale(this.px/1000,this.px/1000);draw(g,this.o,q);this.t.needsUpdate=true}
 at(x,y,z){this.m.position.set(x,y,z);return this}face(){const p=this.m.position,d=Math.hypot(cam.position.x-p.x,cam.position.z-p.z),yaw=Math.atan2(cam.position.x-p.x,cam.position.z-p.z);this.m.rotation.set(-cl(Math.atan2(cam.position.y-p.y-1,d),-.7,.7)*.55,yaw,0,'YXZ')}}
class Fx{constructor(f,s=1,px=256,lit=0){this.f=f;const c=this.c=document.createElement('canvas');c.width=c.height=px;this.g=c.getContext('2d');this.px=px;this.t=new THREE.CanvasTexture(c);this.t.colorSpace=THREE.SRGBColorSpace;this.m=mesh(new THREE.PlaneGeometry(1,1),unl(this.t),0,0,0,S,0);this.m.castShadow=false;this.m.renderOrder=5;if(lit){this.m.material.alphaTest=.5;this.m.material.depthWrite=true}this.s=s;this.m.visible=false}
 show(x,y,z,s,...a){this.m.visible=true;this.m.position.set(x,y,z);this.m.scale.setScalar(s*this.s);const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.px,this.px);g.scale(this.px/1000,this.px/1000);this.f(new Art(g),...a);this.t.needsUpdate=true;this.m.quaternion.copy(cam.quaternion)}hide(){this.m.visible=false}}
const star=(a,k,c='#ffe27a')=>{const p=[];for(let i=0;i<20;i++){const r=(i%2?210:470)*(.75+.25*((i*7)%5)/4)*k;p.push([500+r*Math.cos(i*PI/10),500+r*Math.sin(i*PI/10)])}a.fill(p,c,20*k+4);const q=p.map(([x,y])=>[500+(x-500)*.55,500+(y-500)*.55]);a.fill(q,'#fffbe6',0)};
const puffA=(a,k)=>{a.g.globalAlpha=1-ss(cl((k-.55)/.45));const L=[[300,560,150],[480,470,190],[690,560,160],[560,620,170],[400,640,140]];const s=.5+k*.55;const f=(e,c)=>L.forEach(([x,y,r])=>a.oval(500+(x-500)*s,520+(y-520)*s,r*s+e,r*s+e,c));f(16,INK);f(0,'#f4e8d4')};
// ══ HALL ══
const hall=new THREE.Group();S.add(hall);
{const fl=mesh(new THREE.PlaneGeometry(60,70),lam({map:woodT('#cf9a5e',9,10,6,2)}),0,0,6,hall);fl.rotation.x=-PI/2;
 const cream=mt('#efe2c0'),green=mt('#3f8a78'),red=mt('#c8452f'),gold=mt('#e9b23f'),blue=mt('#8fc3e6');
 for(const s of[-1,1])for(let z=-14;z<=22;z+=6){mesh(cyl(.2,.26,11,14),green,s*8,5.5,z,hall);mesh(cyl(.42,.3,.5,14),gold,s*8,10.9,z,hall);mesh(cyl(.4,.46,.5,14),cream,s*8,.25,z,hall);const a=mesh(new THREE.TorusGeometry(2.7,.11,8,20,PI),cream,s*8,8.1,z+3,hall);a.rotation.y=PI/2}
 for(const s of[-1,1]){mesh(box(6,.4,42),cream,s*11,5,4,hall);mesh(box(.14,.14,42),gold,s*8.1,6.2,4,hall);mesh(box(.3,.3,42),green,s*8.1,11,4,hall);for(let z=-15;z<24;z+=.75)mesh(cyl(.035,.035,1,6),red,s*8.1,5.7,z,hall);mesh(box(.3,14,44),blue,s*14.4,7,4,hall);for(let z=-14;z<24;z+=3){mesh(box(.4,14,.25),cream,s*14.2,7,z,hall)}}
 // roof ribs
 for(let z=-15;z<=25;z+=5){const a=mesh(new THREE.TorusGeometry(8.1,.16,8,36,PI),cream,0,11,z,hall);a.castShadow=true}
 for(let i=0;i<9;i++){const a=PI*(i+.5)/9;mesh(box(.12,.12,42),green,8.1*Math.cos(a),11+8.1*Math.sin(a),4,hall)}
 // end window
 mesh(box(17,.5,.4),cream,0,5.2,-15.5,hall);mesh(box(17,.4,.4),green,0,11,-15.5,hall);for(let x=-8;x<=8;x+=2){mesh(box(.2,11,.3),cream,x,5.5,-15.6,hall)}mesh(new THREE.PlaneGeometry(60,30),new THREE.MeshBasicMaterial({color:untone('#a9d3f3'),fog:false}),0,14,-19,hall,0).castShadow=false;
 for(let i=0;i<9;i++){const a=PI*(i+.5)/9;const m=mesh(box(.16,8,.2),cream,4*Math.cos(a),11+4*Math.sin(a),-15.6,hall);m.rotation.z=a-PI/2}
 // bunting
 const tri=new THREE.Shape([[-.28,0],[.28,0],[0,-.62]].map(p=>new THREE.Vector2(...p)));const tg=new THREE.ExtrudeGeometry(tri,{depth:.03,bevelEnabled:false});const bc=[red,gold,blue,cream,green];for(let z=-8;z<=10;z+=9)for(let i=0;i<=18;i++){const u=i/18,x=lerp(-7.8,7.8,u),y=10.4-2.1*Math.sin(PI*u)*(z==1?.25:1);if(z==1&&Math.abs(x)<3.4)continue;mesh(tg,bc[i%5],x,y,z-(z==1?3:0),hall)}
 {const zb=19.5;mesh(box(29,.5,.5),cream,0,5.2,zb,hall);mesh(box(29,.4,.4),green,0,11,zb,hall);mesh(box(29,1.1,.4),mt('#b5563f'),0,.55,zb,hall);for(let x=-14;x<=14;x+=2)mesh(box(.24,11,.3),cream,x,5.5,zb,hall);mesh(new THREE.PlaneGeometry(60,30),new THREE.MeshBasicMaterial({color:untone('#a9d3f3'),fog:false,side:2}),0,14,zb+3,hall,0).castShadow=false;
 for(const[x,c]of[[-5,red],[-1.5,gold],[2.5,green],[6,red]]){mesh(box(1.5,2.9,.1),c,x,3.6,zb-.4,hall);mesh(box(1.1,.9,.1),cream,x,3.9,zb-.46,hall)}}
 // exhibits
 const bar=(x,y,z,r=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=r;hall.add(g);const L=[];for(let i=0;i<=8;i++){const u=i/8;L.push(new THREE.Vector2(.3+.09*Math.sin(PI*u),-.5+u))}mesh(new THREE.LatheGeometry([new THREE.Vector2(0,-.5),...L,new THREE.Vector2(0,.5)],18),wood,0,0,0,g);for(const h of[-.33,.33])mesh(cyl(.375,.375,.07,18),mt('#4a4a55'),0,h,0,g);return g};
 bar(-5.2,.5,-3);bar(-4.4,.5,-3.3);bar(-4.8,1.5,-3.1);mesh(box(1.2,1.2,1.2),crate,4.9,.6,-2.6,hall);mesh(box(1,1,1),crate,6,.5,-1.8,hall).rotation.y=.4;mesh(box(.8,.8,.8),crate,5,1.6,-2.6,hall).rotation.y=.3;
 const fw=new THREE.Group();fw.position.set(-5.2,2.1,-8);hall.add(fw);mesh(new THREE.TorusGeometry(1.8,.17,10,36),red,0,0,0,fw);for(let i=0;i<6;i++){const m=mesh(box(.14,3.5,.14),gold,0,0,0,fw);m.rotation.z=i*PI/6}mesh(cyl(.3,.3,.6),gold,0,0,0,fw).rotation.x=PI/2;mesh(box(3,.6,1.6),green,-5.2,.3,-8,hall);hall.userData.fw=fw;
 mesh(cyl(1,1.2,1,20),cream,5,.5,-8.5,hall);const L=[[0,0],[.5,0],[.35,.3],[.9,1.2],[.95,1.9],[.55,2.3],[.8,2.7],[0,2.7]].map(p=>new THREE.Vector2(...p));mesh(new THREE.LatheGeometry(L,24),blue,5,1,-8.5,hall)}
// ── hoist
const hoist=new THREE.Group();hall.add(hoist);const XR=1.55,saw=new THREE.Shape();saw.moveTo(0,0);saw.lineTo(.13,.02);saw.lineTo(0,.24);const sg=new THREE.ExtrudeGeometry(saw,{depth:.16,bevelEnabled:false});const iron=mt('#59627a'),steel=mt('#d9dfe8'),spr=mt('#ff7a2a'),toothM=mt('#ffd23f'),ropeM=lam({map:tex(64,256,(g,a,b)=>{g.fillStyle='#e8cd94';g.fillRect(0,0,a,b);g.strokeStyle='#8a6536';g.lineWidth=9;for(let i=-4;i<20;i++){g.beginPath();g.moveTo(0,i*26);g.lineTo(a,i*26+40);g.stroke()}},1,8)});
for(const s of[-1,1]){mesh(box(.28,13.4,.34),timber,s*(XR+.16),6.7,0,hoist);for(let y=.8;y<12.6;y+=.25){const m=mesh(sg,iron,s*(XR+.02),y,.08,hoist);if(s>0)m.rotation.y=PI;m.position.z=s>0?.08:-.08}const b=mesh(box(.2,3.2,.2),timber,s*2.5,1.3,0,hoist);b.rotation.z=s*.55}
mesh(box(4.4,.4,.5),timber,0,13.5,0,hoist);const pul=mesh(new THREE.TorusGeometry(.34,.1,10,24),iron,0,13,0,hoist);mesh(box(3.4,.16,1.1),wood,2.35,9.92,.75,hoist);for(const x of[2.1,3.9])mesh(box(.16,9.9,.16),timber,x,4.95,1.1,hoist);
const plat=new THREE.Group();hoist.add(plat);mesh(box(2.9,.2,2),wood,0,0,0,plat);mesh(box(3,.12,.12),mt('#c8452f'),0,0,1.02,plat);for(const s of[-1,1])mesh(box(.14,2.9,.2),timber,s*1.36,1.5,0,plat);mesh(box(2.86,.2,.24),timber,0,2.72,0,plat);
mesh(box(.75,.75,.75),crate,-.88,.48,-.45,plat);mesh(box(.55,.55,.55),crate,-.8,1.13,-.45,plat).rotation.y=.3;{const b=mesh(cyl(.3,.3,.8,18),wood,.92,.5,-.4,plat);for(const h of[-.25,.25])mesh(cyl(.32,.32,.07,18),iron,.92,.5+h,-.4,plat)}
// leaf spring, bow b: 1 = bent by the rope, 0 = straight
const leaves=[0,1,2].map(i=>mesh(new THREE.BufferGeometry(),spr,0,0,.0,plat));const paw=[-1,1].map(s=>{const g=new THREE.Group();plat.add(g);mesh(box(.34,.11,.16),steel,-s*.12,0,0,g);const sh=new THREE.Shape();sh.moveTo(0,-.1);sh.lineTo(s*.15,.0);sh.lineTo(0,.12);const m=mesh(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false}),toothM,s*.05,0,-.08,g);return g});const clampM=mesh(box(.2,.3,.26),iron,0,3,0,plat);
function setSpring(b){leaves.forEach((m,i)=>{const L=1.2-i*.3,p=[];for(let k=0;k<=12;k++){const u=k/6-1;p.push(new V(u*L*(1-.1*Math.max(0,b)),2.93-i*.075+b*.46*(1-u*u*(L/1.2)**2),0))}const c=new THREE.CatmullRomCurve3(p),N=16,P=[],I=[];for(let k=0;k<=N;k++){const q=c.getPoint(k/N),t=c.getTangent(k/N);for(const[a,z]of[[.032,.09],[-.032,.09],[-.032,-.09],[.032,-.09]])P.push(q.x-t.y*a,q.y+t.x*a,z);if(k<N)for(let j=0;j<4;j++){const a=k*4+j,d=k*4+(j+1)%4;I.push(a,a+4,d,d,a+4,d+4)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const n=g.toNonIndexed();n.computeVertexNormals();n.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count*2),2));m.geometry.dispose();m.geometry=n});paw.forEach((g,i)=>g.position.set((i?1:-1)*(1.3-.15*b),2.93,0));clampM.position.y=2.93+b*.46}
const ropeA=mesh(cyl(.055,.055,1,10),ropeM,0,0,0,hoist),ropeB=mesh(new THREE.BufferGeometry(),ropeM,0,0,0,hoist);const span=(m,y0,y1,x=0)=>{m.position.set(x,(y0+y1)/2,0);m.scale.y=Math.max(.01,y1-y0)};
const dim=mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshBasicMaterial({color:untone('#132a5c'),transparent:true,opacity:0,fog:false}),0,9.5,-1.15,hall,0);dim.castShadow=false;dim.renderOrder=3;
// easel sign
const sign=(l,bg,fg,px=[640,400])=>tex(...px,(g,a,b)=>{g.fillStyle=bg;g.fillRect(0,0,a,b);strokes(g,a,b,60,['#fff','#00000055'],1,.1,4);g.strokeStyle=fg;g.lineWidth=14;g.strokeRect(20,20,a-40,b-40);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';l.forEach((s,i)=>{let f=s[1];g.font=`900 ${f}px Mont`;const mw=a-90,mm=g.measureText(s[0]).width;if(mm>mw)g.font=`900 ${f*mw/mm}px Mont`;g.fillText(s[0],a/2,s[2])})});
let ease1,pentS,letS;const brd=(t,x,y,z,a,b,p,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);mesh(box(a,b,.08),timber,0,0,-.05,g);const m=mesh(new THREE.PlaneGeometry(a-.04,b-.04),new THREE.MeshBasicMaterial({map:t}),0,0,.0,g);m.castShadow=false;return g};
// ══ CITY ══
const CX=400,city=new THREE.Group();city.position.x=CX;S.add(city);const FH=3.2;let grow=[];
const winT=(c,trim,sd)=>tex(768,320,(g,a,b)=>{g.fillStyle=c;g.fillRect(0,0,a,b);strokes(g,a,b,120,['#fff','#3a2040'],.8,.1,sd);g.fillStyle=trim;g.fillRect(0,0,a,26);g.fillStyle='rgba(40,20,50,.5)';g.fillRect(0,26,a,7);for(let i=0;i<4;i++){const x=a*(i+.5)/4;g.fillStyle=trim;g.beginPath();g.roundRect(x-68,56,136,250,[68,68,0,0]);g.fill();g.fillStyle='#1d3557';g.beginPath();g.roundRect(x-50,74,100,220,[50,50,0,0]);g.fill();const q=g.createLinearGradient(x-50,74,x+50,290);q.addColorStop(0,'#8fc7ee');q.addColorStop(.5,'#3f78ad');q.addColorStop(1,'#24476f');g.fillStyle=q;g.beginPath();g.roundRect(x-44,80,88,208,[44,44,0,0]);g.fill();g.strokeStyle=trim;g.lineWidth=9;g.beginPath();g.moveTo(x,80);g.lineTo(x,290);g.moveTo(x-46,180);g.lineTo(x+46,180);g.stroke();g.strokeStyle='#241726';g.lineWidth=5;g.beginPath();g.roundRect(x-50,74,100,220,[50,50,0,0]);g.stroke()}});
const NF=15,mainF=[];{const gr=mesh(new THREE.PlaneGeometry(260,200),mt('#b9a78c'),0,0,-20,city);gr.rotation.x=-PI/2;const pv=mesh(box(80,.24,3),mt('#d8cbb0'),0,.12,1.6,city);
 const A=[winT('#e6c58b','#fbf0d6',1),winT('#d98a5c','#fbe9cf',2),winT('#7fa7a0','#f4ecd8',3),winT('#c96a5a','#f7e6cb',4),winT('#b9a2c9','#fbf0e2',5)].map(m=>lam({map:m}));
 // main building: two wings + open shaft
 for(let f=0;f<NF;f++){const g=new THREE.Group();g.position.y=f*FH;city.add(g);for(const s of[-1,1])mesh(box(4,FH,7),A[0],s*3.4,FH/2,-3.5,g);mesh(box(2.8,FH,.3),mt('#8a4a3a'),0,FH/2,-3,g);mesh(box(2.8,.18,.3),mt('#f4e3bd'),0,FH-.05,-2.75,g);for(const s of[-1,1])mesh(box(.14,FH,.14),mt('#e9b23f'),s*1.32,FH/2,-.1,g);mainF.push(g)}
 const R0=rng(12);for(let i=0;i<16;i++){const x=i<8?-9.8-(i%4)*8.2:9.8+(i%4)*8.2,z=-3.5-((i%8)>3?15:0),n=3+(R0()*2|0),g=new THREE.Group();city.add(g);const N=n+4+(R0()*9|0);for(let f=0;f<N;f++){const b=mesh(box(7.4,FH,7),A[(i+1)%5],x,f*FH+FH/2,z,g);b.userData={f,n};b.castShadow=f<8}const cap=mesh(box(7.9,.5,7.5),mt('#f4ead0'),x,n*FH,z,g);grow.push({g,n,N,cap,ph:R0()*.5})}}
setTimeout(()=>{},0);const car=new THREE.Group();city.add(car);mesh(box(2.4,.14,2.2),mt('#c8452f'),0,0,-1.4,car);mesh(box(2.4,.14,2.2),mt('#c8452f'),0,2.6,-1.4,car);for(const s of[-1,1])mesh(box(.1,2.6,.1),mt('#e9b23f'),s*1.12,1.3,-.35,car);const cr=mesh(cyl(.05,.05,1,8),ropeM,0,0,-1.4,city);
const roof=new THREE.Group();city.add(roof);mesh(box(11.4,.4,7.6),mt('#f4ead0'),0,.2,-3.5,roof);
const shack=new THREE.Group();roof.add(shack);mesh(box(3.6,2.4,2.6),lam({map:woodT('#9a8468',1,1,7,9)}),-1.2,1.6,-4.4,shack);{const r=mesh(box(4.2,.2,3.2),mt('#6d5a63'),-1.2,2.95,-4.4,shack);r.rotation.z=.1;mesh(box(.8,1.5,.1),mt('#5a3a2a'),-1.9,1.15,-3.05,shack);mesh(box(.7,.7,.1),mt('#2c4468'),-.4,1.7,-3.05,shack);mesh(cyl(.13,.13,1,10),iron,.2,3.4,-4.6,shack)}
const pent=new THREE.Group();roof.add(pent);{mesh(box(6.4,3,3),new THREE.MeshLambertMaterial({color:'#9fdcf5',transparent:false}),-.6,1.9,-4.8,pent).material=mt('#8fd4ee');mesh(box(7.2,.35,3.8),mt('#ffffff'),-.6,3.5,-4.8,pent);for(let i=0;i<6;i++)mesh(box(.12,3,.12),mt('#e9b23f'),-3.8+i*1.28,1.9,-3.25,pent);for(const x of[-3.5,2.6]){mesh(cyl(.4,.3,.6,16),mt('#ffffff'),x,.7,-1.5,pent);for(let k=0;k<5;k++){const m=mesh(new THREE.ConeGeometry(.2,1.3,6),mt('#3f9a4a'),x+Math.cos(k*1.26)*.25,1.5,-1.5+Math.sin(k*1.26)*.25,pent);m.rotation.set(Math.sin(k*1.26)*.5,0,-Math.cos(k*1.26)*.5)}}mesh(cyl(.05,.05,2.6,8),mt('#ffffff'),1.2,1.7,-2.2,pent);mesh(new THREE.ConeGeometry(1.5,.6,8),mt('#c8452f'),1.2,3.1,-2.2,pent)}
const stairs=new THREE.Group();roof.add(stairs);for(let i=0;i<16;i++)mesh(box(1.1,.16,.42),wood,2.6+i*.0,.3-i*.26,.35+i*.34,stairs);
// people
const otis=new Card(OTIS,1,1024),axe=new Card(AXE,1,1024);const crowd=[];{const r=rng(7);const pos=[[-1.05,4.5],[.55,4.7],[-2.5,5],[2,5.1],[-3.7,4.6],[3.4,4.7],[-.3,6],[1.3,6.3],[-1.8,6.2],[2.9,6.4],[-3.3,6.5],[4.5,5.9],[-4.8,5.8],[.4,7.4],[-1.2,7.6],[2.1,7.7],[-2.7,7.8],[3.7,7.6],[-4.2,7.7]];pos.forEach(([x,z],i)=>{const c=new Card(FOLK[[0,3,2,5,4,1,6,7][i%8]],0,i<2?1024:512,.94+r()*.1);c.p=[x,z];c.ph=r()*6;crowd.push(c)})}
const balc=[-12,-7,-2,2.5,7].flatMap((z,i)=>[-1,1].map(s=>{const c=new Card(FOLK[(i*3+(s>0?1:4))%8],0,384);c.p=[s*8.7,5.2,z];return c}));
const walkers=[0,1].map(i=>new Card(FOLK[[5,2][i]],1,768)),skeptic=new Card(FOLK[1],1,1024),sleeper=new Card(FOLK[3],1,1024);
const shop=[2,0].map(i=>new Card(FOLK[i],0,640)),tenant=new Card(FOLK[6],1,1024),rich=[0,4].map(i=>new Card(FOLK[i],1,1024)),street=[0,2,5,7].map(i=>new Card(FOLK[i],1,512));delete tenant.o;tenant.o={...FOLK[1],hat:'flat',coat:'#8a7a66',vest:'#b9a98a',hatc:'#6a5a4a'};
const burstF=new Fx(star),puffs=[0,1,2,3].map(()=>new Fx(puffA)),spark=[0,1].map(()=>new Fx((a,k)=>star(a,k,'#fff3a0')));
const bubble=new Fx((a,t,t1,t2,t3)=>{const g=a.g;const F=e=>[[500,430,440,330],[250,470,190,200],[760,470,190,210],[420,650,260,150],[640,240,240,160],[360,240,230,150]].forEach(([x,y,p,q])=>a.oval(x,y,p+e,q+e,e?INK:'#fffdf4'));F(13);F(0);a.oval(330,860,52,40,'#fffdf4',12);a.oval(280,945,28,22,'#fffdf4',11);
 const f=Math.pow(pr(t,t2-.05,t2+.42),2),y=300+f*330;for(const x of[330,670])a.line([[x,130],[x,690]],16,'#b9733a',6);a.line([[310,125],[690,125]],22,'#b9733a',6);if(t<t1+.08)a.line([[500,130],[500,y]],12,'#d9b06a',5);else{a.line([[500,130],[500+14*Math.sin(t*22),190]],12,'#d9b06a',5);a.line([[500,y],[520,y-34,545,y-18]],12,'#d9b06a',5)}
 if(f<1){a.fill([[345,y+150],[655,y+150],[655,y+174],[345,y+174]],'#d9a35c',9);a.line([[350,y+150],[350,y],[650,y],[650,y+150]],11,'#8a4f2a',4);g.save();g.translate(500,y+150-(f>0?20:0));g.scale(.16,.16);g.translate(-500,-975);draw(g,FOLK[0],{expr:t>t1?'shock':'proud',L:t>t1?[720,330]:null,R:t>t1?[280,330]:null,hat:f*200});g.restore()}else{const k=pr(t,t2+.42,t2+.9);g.save();g.translate(130,300);g.scale(.74,.62);puffA(a,.25+k*.35);g.restore();g.globalAlpha=1;const u=pr(t,t3,t3+1);a.fill([[440,560-u*150],[440,470-u*150,500,470-u*150],[560,470-u*150,560,560-u*150],[560,640-u*150],[530,615-u*150],[500,640-u*150],[470,615-u*150],[440,640-u*150]],'#dfeaf7',9);a.oval(482,535-u*150,7,10,INK);a.oval(520,535-u*150,7,10,INK);a.g.beginPath();a.g.ellipse(500,452-u*150,42,12,0,0,7);a.g.lineWidth=9;a.g.strokeStyle='#e9b23f';a.g.stroke()}},1,768,1);
const zz=new Fx((a,t)=>{a.g.font='900 300px Mont';for(let i=0;i<3;i++){const u=(t*.6+i/3)%1;a.g.globalAlpha=Math.sin(u*PI);a.g.save();a.g.translate(300+u*420,800-u*620);a.g.scale(.4+u*.7,.4+u*.7);a.g.lineWidth=46;a.g.strokeStyle=INK;a.g.strokeText('Z',0,0);a.g.fillStyle='#fff';a.g.fillText('Z',0,0);a.g.restore()}},1,384);
const bowF=new Fx((a,k)=>{const s=k;a.oval(500,500,450,450,'#fff7e2',18);const x=640-90*s;a.line([[360,180],[360+300*(.55+.2*s),260,x-20+60,500],[360+300*(.55+.2*s),740,360,820]],34,'#b9733a',10);const px=360-150*s;a.line([[360,180],[px,500],[360,820]],9,INK);a.line([[px,500],[790,500]],15,'#e0a63a',6);a.fill([[770,455],[870,500],[770,545]],'#cfd8df',10);a.oval(px-8,500,40,36,'#ffd9b3',11)},1,512,1);
const sweat=[0,1].map(()=>new Fx(a=>a.fill([[500,150],[760,560,500,820],[240,560,500,150]],'#9fdcf5',40),1,96));
const hats=[...Array(12)].map((_,i)=>new Fx(a=>{const c=['#2e2838','#4a3426','#5a2f3a','#5b6b46'][i%4];a.fill([[330,560],[310,250],[690,250],[670,560]],c,26);a.fill([[180,560],[820,560],[800,640],[200,640]],c,26)},1,128,1));
const whoF=new Fx((a,k)=>{for(let i=0;i<9;i++){const x=80+i*105;a.line([[x,120+(i*173%300)],[x,520+(i*97%380)]],14,'#ffffff')}},1,256);
const flash=new Fx((a,t)=>a.oval(500,500,90,90,'#fff'),1,64);
// state times
const YL=.45,YH=6.5,tG=w('fair',0)-.02,tRide=w('up',5)-.05,tTop=w('up',14),tC=w('nod',4)+.12,tDr=w('nod',4)+.12+.52,cutY=11.02,tSee=w('see',0)-.05,tCut2=w('snap',5),tSt=w('store',0)-.12,tSoon=w('store',13)-.05,tTopF=w('top',0)-.1,tNow=w('top',16)-.04;
const TOPY=NF*FH;const Yp=t=>{if(t<tG)return YH;if(t<tRide)return YL;let y=lerp(YL,YH,ss(pr(t,tRide,tTop+.3))*.6+.4*pr(t,tRide,tTop+.3));if(t>tDr){const q=pr(t,tDr,tDr+.15);y=YH-.24*q*q+(t>tDr+.15?.04*Math.exp(-12*(t-tDr-.15))*Math.sin((t-tDr-.15)*50):0)}return y};
const carY=t=>.35+ss(pr(t,tSt+.4,tSt+4.6))*FH*3.1;
const growU=t=>ss(pr(t,tSoon+.1,tSoon+1.7));const topY=t=>5*FH+(TOPY-5*FH)*growU(t);
// camera keys: burst in, hold with creep
const K=[];const key=(t,p,l,f=44,o={})=>K.push({t,p,l,f,...o});
key(-9,()=>[1.7,1.15,10.2],()=>[.1,6.2,0],48);
key(w('hook',10)-.05,()=>[1.1,7.3,6.2],()=>[.1,7.75,0],42);
key(w('hook',13)-.08,()=>[1.5,10.6,5.7],()=>[.68,11.15,0],42,{roll:.07});
key(tG-.08,()=>[4.6,3.1,16.5],()=>[-.2,4.6,-2],54,{roll:0});
key(w('sell',0)-.08,()=>[.3,1.7,8.6],()=>[-.95,1.5,1.6],41);
key(w('sell',8)-.1,()=>[4.4,1.5,8],()=>[4.35,1.3,1.6],38);
key(w('why',0)-.1,()=>[-3.7,2.1,9.4],()=>[-3.6,2.35,1.6],42);
key(T.up.t0-.08,t=>[1.5,Yp(t)+1.7,8.2],t=>[0,Yp(t)+1.45,0],42);
key(w('up',12)-.06,t=>[1.6,Yp(t)-1.2,8.4],t=>[0,Yp(t)+1.1,0],44,{roll:.05});
key(T.mad.t0-.1,()=>[-.3,1.75,-.5],()=>[-.25,1.45,4.6],46,{hy:1});
key(w('mad',7)-.06,()=>[.0,1.7,.9],()=>[.3,1.5,4.7],42,{roll:-.05});
key(T.rope.t0-.1,()=>[1.4,7.6,9.4],()=>[.15,9.2,0],46,{roll:0});
key(w('rope',11)-.06,()=>[1.6,10.7,5.7],()=>[.68,11.1,0],42,{roll:.05});
key(T.nod.t0-.08,()=>[.4,8,4.6],()=>[0,7.95,0],38,{roll:0});
key(w('nod',2)-.05,()=>[1.1,10.7,5.6],()=>[.5,11.1,0],42,{roll:-.07});
key(tC+.27,()=>[-1.3,7.3,7],()=>[0,7.8,0],42,{roll:.04});
key(w('drop',6)-.05,()=>[-.6,7.8,5.2],()=>[0,8.1,0],40,{roll:0});
key(tSee,()=>[0,9.35,6.6],()=>[0,9.35,0],48);
key(w('snap',9)-.05,()=>[1.0,9.5,3.0],()=>[1.32,9.3,0],36,{roll:.05});
key(w('snap',15)-.05,()=>[0,8.8,7.4],()=>[0,8.75,0],46,{roll:0});
key(T.safe.t0-.08,()=>[-1.2,6.9,6.4],()=>[0,7.8,0],42);
key(w('safe',5)-.08,()=>[2.4,8.6,9.6],()=>[0,5.6,1.5],50);
key(tSt+.0,t=>[CX+1.9,3+carY(t)*.8,16.5],t=>[CX+.05,3.2+carY(t)*.75,-1],48,{cut:1});
key(tSoon,t=>[CX+7,8+topY(t)*.62,40],t=>[CX,topY(t)*.62,0],52,{d:.6});
key(tTopF,()=>[CX+2.6,TOPY+1.5,12.2],()=>[CX+.75,TOPY+1.25,-1.5],44,{d:.7});
key(tNow,()=>[CX+1.2,TOPY+1.3,12.6],()=>[CX+.35,TOPY+1.75,-1.5],44);
const evalK=(k,t,i)=>{const p=new V(...k.p(t)),l=new V(...k.l(t));const c=cl((t-Math.max(0,k.t))*.022,0,.16);p.lerp(l,c);return[p,l,k.f,k.roll||0]};
function camAt(t){let i=K.length-1;while(i>0&&t<K[i].t)i--;let a=evalK(K[i],t);const k=K[i];if(i&&!k.cut){const u=(t-k.t)/(k.d||.42);if(u<1){const b=evalK(K[i-1],t),e=burst(u*(k.d?1:1));const da=a[0].clone().sub(a[1]),db=b[0].clone().sub(b[1]);
 if(da.dot(db)<0){// swing round: pass via polar interpolation around look
  const La=da.length(),Lb=db.length();const ya=Math.atan2(da.x,da.z);let yb=Math.atan2(db.x,db.z);let d=ya-yb;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;const y=yb+d*e,pa=Math.asin(da.y/La),pb=Math.asin(db.y/Lb),pp=lerp(pb,pa,e),L=lerp(Lb,La,e);const l=b[1].clone().lerp(a[1],e);a=[l.clone().add(new V(Math.sin(y)*Math.cos(pp),Math.sin(pp),Math.cos(y)*Math.cos(pp)).multiplyScalar(L)),l,lerp(b[2],a[2],e),lerp(b[3],a[3],e)]}
 else a=[b[0].lerp(a[0],e),b[1].lerp(a[1],e),lerp(b[2],a[2],e),lerp(b[3],a[3],e)]}}return{p:a[0],l:a[1],f:a[2],r:a[3],i}}
const KICK=[[tC,.1],[tDr+.13,.2],[tCut2+.02,.12],[w('snap',10)+.05,.07],[w('why',7)+.4,.06],[tNow,.08]];
const blinkT=(t,p)=>((t+p)%2.9)<.13;
const vis=(c,v)=>{c.m.visible=v;return v};
function pose(t){for(const c of cards)c.m.visible=false;[burstF,...puffs,...spark,bubble,zz,bowF,...sweat,...hats,whoF,flash].forEach(f=>f.hide());
 const inCity=t>=tSt;hall.visible=!inCity;city.visible=inCity;const C=camAt(t);const fr=Math.round(t*30);let kx=0;for(const[a,g]of KICK){const u=(t-a)*30;if(u>=0&&u<8)kx+=g*(1-u/8)*(fr%2?1:-1)}
 cam.position.copy(C.p);cam.up.set(Math.sin(C.r),Math.cos(C.r),0);cam.fov=C.f;cam.updateProjectionMatrix();cam.lookAt(C.l.x,C.l.y+kx,C.l.z);cam.position.y+=kx*.6;cam.updateMatrixWorld();sky.position.copy(cam.position);
 const sd=inCity?new V(.55,.75,.8):new V(.62,.95,.62);const cc=inCity?new V(CX,Math.max(8,C.l.y),-2):new V(0,6,3);const rad=inCity?(t<tSoon?17:t<tTopF?34:11):15;sun.target.position.copy(cc);sun.position.copy(cc).addScaledVector(sd.normalize(),70);sun.target.updateMatrixWorld();const sc=sun.shadow.camera;if(sc.top!=rad){sc.left=sc.bottom=-rad;sc.right=sc.top=rad;sc.near=5;sc.far=150;sc.updateProjectionMatrix()}
 if(!inCity){const Y=Yp(t);const air=Y>1||t<tG;plat.position.y=Y;hall.userData.fw.rotation.z=t*.8;
  const expl=t>tSee&&t<T.safe.t0-.1;const cutNow=expl?t>tCut2:t>tC;const since=t-(expl?tCut2:tC);const s1=t-(expl?tCut2:tDr),b=s1>0?Math.exp(-13*s1)*Math.cos(s1*46):1;setSpring(b);
  {const e=expl?1:0;spr.emissive.set('#ff6a1a').multiplyScalar(.55*e);toothM.emissive.set('#ffc21f').multiplyScalar(.5*e);steel.emissive.set('#8fa6c8').multiplyScalar(.35*e)}const sy=Y+2.93+.46*b;if(!cutNow){span(ropeA,sy,13);ropeB.visible=false;ropeA.rotation.z=0}else{const u=cl(since*3.2);span(ropeA,lerp(cutY,12.5,back(u)),13,.05*Math.sin(t*20)*Math.exp(-since*3));ropeB.visible=true;const k=ss(cl(since*3.2)),L=cutY-sy,wob=.12*Math.sin(since*22)*Math.exp(-since*3);const P=[[0,0],[-.1*k,lerp(L*.33,.42,k)],[lerp(0,-.5,k)+wob,lerp(L*.66,.5,k)],[lerp(0,-.78,k)+wob,lerp(L,-.05,k)],[lerp(0,-.8,k)+wob*1.5,lerp(L+.01,-.62,k)]].map(p=>new V(p[0],sy+.12+p[1],.14*k+.02));ropeB.geometry.dispose();ropeB.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),24,.055,8)}
  dim.material.opacity=.86*(ez(t,tSee,tSee+.3)-ez(t,T.safe.t0-.2,T.safe.t0));dim.visible=dim.material.opacity>.01;
  // Otis
  const cu=C.i;vis(otis,true);const q={blink:blinkT(t,.4),expr:'proud',look:.2,t:t*16};let ox=.0,oy=Y+.1,oz=.45;
  if(t<tG){q.expr='proud';q.L=t>w('hook',11)-.1?[700,300]:[640,730];q.R=[360,720];q.over=0;q.ly=t>w('hook',11)?-.8:.5;q.tilt=.03*Math.sin(t*3)}
  else if(t<T.up.t0-.1){ox=-.35;oy=0;oz=2.6;const s=Math.sin(t*7);q.R=[250,430+60*s];q.L=[720,600+40*s];q.expr=t<w('sell',8)?'talk':'worry';q.look=Math.sin(t*1.7)}
  else if(t<tRide+.1){const u=ez(t,T.up.t0-.1,w('up',3));ox=lerp(-.35,0,u);oz=lerp(2.6,.45,u);oy=(YL+.1)*u+.35*Math.sin(u*PI);q.walk=u<1?t*13:null;q.expr='smug'}
  else if(t<tC-.02){q.expr=t<T.nod.t0?'smug':'proud';q.L=[680,700];q.R=[320,700];q.ly=t>w('up',12)?.7:0;q.lean=.02*Math.sin(t*5);if(t>T.nod.t0-.1){const n=Math.sin(pr(t,w('nod',1)-.05,w('nod',1)+.28)*PI);q.hx=34*n;q.ly=n;q.tilt=.05*n;q.expr='smug';q.blink=n>.5;q.look=0}}
  else if(t<tSee){const u=t-tDr;q.expr=u<1.3?'shock':u<2.1?'worry':'smug';q.hat=u>0&&u<.7?150*Math.sin(cl(u/.5)*PI):0;q.R=u<1.6?[230,480]:null;q.L=u<1.6?[770,480]:null;q.sq=.12*Math.sin(cl((u-.13)/.3)*PI);q.ly=u>1.3&&u<2?-1:0;q.look=u>1.3?Math.sin(u*5)*.8:0}
  else if(expl){q.expr='shock';q.ly=-1;q.L=q.R=null;if(t>w('snap',15))q.expr='smug'}
  else{const a=t>T.safe.t0;q.expr=(t>w('safe',0)&&t<w('safe',2,1))||(t>w('safe',5)&&t<w('safe',6,1))?'talk':'proud';q.nohat=1;q.R=[300,210+18*Math.sin(t*9)];q.L=[690,600];q.over=-1;const hf=f=>{const g=f.g;g.save();g.translate(300,170+18*Math.sin(t*9));g.rotate(-.5);f.fill([[-74,20],[-84,-150],[84,-150],[74,20]],OTIS.hatc,12);f.fill([[-76,-14],[76,-14],[74,20],[-74,20]],OTIS.tie,8);f.fill([[-130,14],[130,14],[122,44],[-122,44]],OTIS.hatc,11);g.restore()};hf.k=fr;q.after=hf}
  otis.at(ox,oy,oz).set(q);
  // axeman
  if(air||t>tRide){vis(axe,!expl);const up=t<tC-.13?1:0,sw=pr(t,tC-.16,tC);let a=.2+.05*Math.sin(t*3),hx=668,hy=500;if(t>tC-.16&&t<tC+4&&!expl){const e=sw*sw;a=lerp(.5,-1.52,e);hx=lerp(668,420,e);hy=lerp(500,560,e)}else if(t>tC){a=-.5;hx=640;hy=650}
   const bf=f=>axeArt(f,hx,hy,a);bf.k=fr;const ql={R:[hx-14,hy+10],L:[hx+18,hy+46],over:2,behind:null,after:null,expr:t<tG?'grim':t<tC-.2?(t>w('rope',11)?'smug':'grim'):'worry',look:-1,ly:.2,blink:blinkT(t,1.7),lean:up?-.03:.12*sw,brow:t>w('rope',14)&&t<T.nod.t0?-12*Math.abs(Math.sin(t*6)):0};ql.behind=null;const pre=bf;ql.after=f=>{};ql.after=(()=>{const h=f=>{pre(f);for(const[x,y]of[[hx-14,hy+10],[hx+18,hy+46]])f.oval(x,y,27,25,AXE.skin,10)};h.k=fr;return h})();axe.at(.92,10.02,.72).set(ql)}
  if(t>tC-.02&&t<tC+.2&&!expl)burstF.show(.05,cutY,.5,.6+3*(t-tC),1);
  if(t>tDr+.12&&t<tDr+.9)for(let i=0;i<4;i++)puffs[i].show([-1.5,1.5,-1.2,1.3][i]*(1+(t-tDr)*.2),Y+[2.95,2.95,0,0][i],.7,1.1,pr(t,tDr+.12,tDr+.9));
  // explanation
  if(expl){const p=back(pr(t,w('see',20)-.05,w('see',20)+.2))*(1-ez(t,T.snap.t0-.15,T.snap.t0));if(p>.02)bowF.show(0,7.95,1.2,1.75*p,1-.0*t);if(t>tCut2-.02&&t<tCut2+.18)burstF.show(.0,10.25,.4,.8+2*(t-tCut2),1);if(t>tCut2){const s=cl((t-tCut2-.03)*7);for(let i=0;i<2;i++){const e=(t>w('snap',10)&&t<w('snap',10)+.3)?1:t<tCut2+.25?1:0;if(e)spark[i].show((i?1:-1)*1.5,Y+2.95,.45,.55+.1*Math.sin(t*50),.8)}}}
  // crowd
  const show=t<tG||t>tRide-.4;const cheer=t>w('safe',2),shocked=t>tC-.05,quiet=t>w('up',11);const before=t>=tG&&t<tRide-.4;
  crowd.forEach((c,i)=>{if(before&&i%4!=3)return;if(before&&t>w('sell',0)-.2)return;vis(c,true);const[x,z]=c.p;const bk=cam.position.z>z-.2;const ph=c.ph;const j=cheer?Math.abs(Math.sin(t*8+ph)):0;let e=t<tG?'shock':cheer?'laugh':shocked?'shock':quiet?(i%3?'worry':'flat'):'laugh';const q={back:bk,expr:e,ly:-1,look:-x*.12,t:0,lean:!quiet&&!shocked&&t>tG?.03*Math.round(Math.sin(t*9+ph)*2)/2:0};if(cheer){q.L=[720,300];q.R=[280,300];q.nohat=!c.o.dress}else if(shocked&&t<tSee&&!bk&&i%2){q.L=[590,470];q.R=[410,470];q.over=2}
   if(cu>=9&&t>T.mad.t0-.15&&t<T.rope.t0+.3){if(i==0){const s=t<w('mad',6);q.expr=s?'talk':'worry';q.t=t*15;q.look=.8;q.ly=0;q.L=s?[650,300+20*Math.sin(t*14)]:null}else if(i==1){const s=t>w('mad',7)-.05;q.expr=s?(t>w('mad',14)?'smug':'talk'):'flat';q.t=t*15;q.look=-.8;q.ly=0;q.R=s?[330,560+20*Math.sin(t*11)]:null}}
   c.at(x,.0+j*.22,z).set(q)});
  balc.forEach((c,i)=>{vis(c,true);c.at(...c.p).set({expr:cheer?'laugh':shocked?'shock':'flat',look:-Math.sign(c.p[0]),blink:false})});
  if(cheer)hats.forEach((h,i)=>{const u=(t-w('safe',2)-.05-i*.03);if(u>0){h.show(-3.6+i*.66+.3*Math.sin(i*5),2+7.6*u-4.4*u*u+(i%3)*.4,3.5+(i%4)*.9,.62);h.m.rotateZ(u*5*(i%2?1:-1))}});
  if(before){walkers.forEach((c,i)=>{const u=(t-tG)*1.15;vis(c,true);c.at(i?3.9-u*.95:-4.6+u*1.0,0,i?1.45:1.75).set({walk:t*9+i*2,expr:i?'flat':'smug',look:i?-1:1})});vis(sleeper,true);sleeper.at(4.35,0,1.6).set({expr:'flat',blink:true,hx:14+7*Math.sin(t*2.2),tilt:.1+.03*Math.sin(t*2.2),lean:.03*Math.sin(t*2.2)});if(t>w('sell',7))zz.show(5.05,2.35,1.7,1.1,t);
   vis(skeptic,true);const t1=w('why',7),t2=w('why',10),t3=w('why',13);skeptic.at(-3.55,0,1.6).set({expr:t<t1?'grim':t>t2?'smug':'grim',R:[420,640],L:[580,640],over:2,look:.3,ly:t<T.why.t0?0:-1,blink:blinkT(t,.9),brow:t>t2+.5?-10*Math.abs(Math.sin(t*7)):0});if(t>T.why.t0-.05){const p=back(pr(t,T.why.t0-.02,T.why.t0+.25));bubble.show(-3.55,3.35,1.5,2.45*p,t,t1,t2+.18,t3)}}
  ease1.visible=t>=tG&&t<T.mad.t0;
  if(t>w('up',4)&&t<w('up',14)){whoF.show(-1.05,Y+1,1.2,0)}
 }else{const g=growU(t);mainF.forEach((m,f)=>{const v=f<5?1:back(cl((g*(NF-5)-(f-5))));m.visible=v>.01;m.scale.y=Math.max(.01,v)});grow.forEach(b=>{const u=ss(pr(t,tSoon+.2+b.ph,tSoon+1.7+b.ph*.5)),n=lerp(b.n,b.N,u);b.g.children.forEach(m=>{if(m===b.cap){m.position.y=n*FH+.2;return}const f=m.userData.f,v=cl(n-f);m.visible=v>.01;m.scale.y=Math.max(.01,v);m.position.y=f*FH+FH*v/2});});
  roof.position.y=topY(t);const cy=carY(t);car.position.y=cy;const ct=topY(t);cr.position.y=(cy+2.6+ct)/2;cr.scale.y=Math.max(.01,ct-cy-2.6);
  shop.forEach((c,i)=>{vis(c,true);c.at(CX+(i?.48:-.5),cy+.08,-.75).set({expr:i?'proud':'shock',look:i?-.4:.6,ly:i?0:.7,R:i?[330,700]:null})});
  if(t<tTopF)street.forEach((c,i)=>{vis(c,true);const d=i%2?1:-1;c.at(CX+(i-1.5)*3.4+d*(t-tSt)*.9,.24,2.4+i*.45).set({walk:t*8+i,expr:'flat',look:d,ly:-.6})});
  const now=t>=tNow;shack.visible=!now;stairs.visible=true;pent.visible=now;const pp=back(pr(t,tNow,tNow+.3));pent.scale.set(1,Math.max(.01,pp),1);letS.visible=!now;pentS.visible=now;pentS.scale.setScalar(Math.max(.01,pp));
  if(t>tSoon+1){vis(tenant,true);const u=ez(t,tTopF,w('top',14)),puffy=.05*Math.sin(t*9);if(!now){const k=lerp(5,-.2,u);tenant.at(CX+2.6,roof.position.y+.36-Math.max(0,k)*.26*1.55,.35+Math.max(0,k)*.34*1.55+(k<0?k:0)).set({expr:'tired',walk:u<1?t*8:null,lean:.05,sq:.05+puffy,R:[330,760],L:[590,600],look:-.4,tilt:.06*Math.sin(t*4)});sweat.forEach((s,i)=>{const v=(t*1.3+i*.5)%1;const p=tenant.m.position;s.show(p.x+(i?.35:-.4),p.y+1.75-v*.5,p.z+.2,.14)})}
   else{tenant.at(CX+2.55,roof.position.y+.36,.2).set({expr:t<tNow+1.2?'shock':'tired',look:-1,R:[300,560],L:null,sq:.1*Math.sin(pr(t,tNow,tNow+.3)*PI)});rich.forEach((c,i)=>{vis(c,true);const cl2=f=>{f.fill([[640,440],[700,440],[690,500],[676,520],[664,520],[650,500]],'#ffe9a0',8);f.line([[670,520],[670,560]],8)};cl2.k='g';c.at(CX-1.85+i*1.35,roof.position.y+.4,-.9).set({expr:t>w('top',20)?'laugh':'proud',L:i?null:[668,590],R:i?[330,590]:null,t:t*12,look:i?-.5:.5,after:i?null:cl2,over:1,dy:-10*Math.abs(Math.sin(t*6+i))})});if(t<tNow+.6)for(let i=0;i<4;i++)puffs[i].show(CX-3.4+i*2,roof.position.y+.8,0,2.2,pr(t,tNow,tNow+.6))}}
 }
 for(const c of cards)if(c.m.visible)c.face();return C}
// post
let comp,ink,lens,scl=1;const o2=document.createElement('canvas'),cx=o2.getContext('2d',{willReadFrequently:false}),acc=document.createElement('canvas'),ax=acc.getContext('2d');
const DOFK=[8,11,12,0,11,13,11,9,10,13,14,8,12,14,12,10,13,0,9,0,11,5,3,0,8,8];
window.init=async s=>{scl=s;await document.fonts.load('900 80px Mont');const a=W*s|0,b=H*s|0;R.setPixelRatio(1);R.setSize(a,b,false);o2.width=acc.width=a;o2.height=acc.height=b;
 ease1=brd(sign([['OTIS',150,120],['SAFETY HOIST',92,235],['FOR SALE',80,322]],'#fbf0d2','#b8322a'),-1.95,1.05,2.0,1.25,.8,hall,.18);for(const s2 of[-.45,.45])mesh(box(.07,1.2,.07),timber,s2,-.6,-.1,ease1);
 letS=brd(sign([['TO LET',150,130],['CHEAP!',150,280]],'#d9c8a4','#4a3426'),1.75,1.55,-2.6,1.7,1.1,roof,-.08);mesh(box(.1,1.4,.1),timber,0,-.8,-.1,letS);pentS=brd(sign([['PENTHOUSE',150,130],['$$$$$',150,280]],'#173a5e','#ffd76a'),-.6,4.35,-2.8,3.3,1.25,roof,0);
 for(const[x,l]of[[-3.4,'FINE CHINA'],[3.4,'GLASSWARE']])brd(sign([[l,150,100]],'#173a5e','#ffd76a',[768,200]),x*.82,FH+.05,.12,2.6,.68,city);CARD_K.uPx.value=s;comp=new EffectComposer(R,{multisampling:4,frameBufferType:THREE.HalfFloatType});comp.addPass(new RenderPass(S,cam));ink=new InkPass(S,cam);comp.addPass(ink);lens=new LensBlur({maxCoC:20,nearScale:1.1});comp.addPass(new EffectPass(cam,lens.pre));comp.addPass(new EffectPass(cam,lens.main));const bl=new BloomEffect({blendFunction:BlendFunction.ADD,intensity:.5,luminanceThreshold:1,luminanceSmoothing:.2,mipmapBlur:true,levels:6,radius:.6});comp.addPass(new EffectPass(cam,bl,new ToneMappingEffect({mode:ToneMappingMode.NEUTRAL}),new GradeEffect(GRADES.day,1)));comp.setSize(a,b,false);
 return{DUR,keys:K.map(k=>Math.max(0,k.t))}};
const CH=[];timing.lines.forEach(l=>{let c=[];l.words.forEach((x,i)=>{c.push(x);const s=c.map(y=>y[0]).join(' '),n=l.words[i+1];if(!n||/[.,?]$/.test(x[0])||c.length>=3||(s+' '+n[0]).length>13){CH.push({w:c,a:c[0][1]-.03});c=[]}})});CH.forEach((c,i)=>c.b=Math.min(c.w.at(-1)[2]+.25,CH[i+1]?CH[i+1].a:1e9));
function caps(t){const c=CH.find(c=>t>=c.a&&t<c.b);if(!c)return;const s=c.w.map(x=>x[0]).join(' ').replace(/[.,]$/,'');cx.save();cx.scale(scl,scl);cx.translate(W/2,1395);cx.font='900 84px Mont';const m=cx.measureText(s).width;if(m>900)cx.scale(900/m,900/m);cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=17;cx.strokeStyle='#120c16';cx.strokeText(s,0,0);cx.fillStyle='#fff';cx.fillText(s,0,0);cx.restore()}
function one(t,nl){const C=pose(t);const fd=new V();cam.getWorldDirection(fd);const f=C.l.clone().sub(cam.position).dot(fd);lens.focus=Math.max(.5,f);lens.cInf=nl?0:DOFK[C.i]??8;comp.render()}
window.grab=(t,q=.95,mb=1)=>{const a=camAt(t),b=camAt(t+1/60);const sp=a.i==b.i?a.p.clone().sub(a.l).normalize().distanceTo(b.p.clone().sub(b.l).normalize())*3+a.l.distanceTo(b.l)/a.p.distanceTo(a.l)+a.p.distanceTo(b.p)*.12:0;const n=mb&&sp>.02?Math.min(12,3+(sp*70|0)):1;if(n==1){one(t);cx.drawImage(cv,0,0)}else for(let i=0;i<n;i++){one(t+i/n/72,sp>.06);cx.globalAlpha=1/(i+1);cx.drawImage(cv,0,0)}cx.globalAlpha=1;
 const fl=t-tSt;if(Math.abs(fl)<.14){cx.fillStyle=`rgba(255,255,255,${1-Math.abs(fl)/.14})`;cx.fillRect(0,0,o2.width,o2.height)}return o2.toDataURL('image/jpeg',q).slice(23)};document.body.appendChild(o2);
