import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const prog=(t,a,b)=>clamp((t-a)/(b-a)), ss=x=>x*x*(3-2*x), ease=(t,a,b)=>ss(prog(t,a,b));
export const out3=x=>1-Math.pow(1-clamp(x),3), back=x=>{x=clamp(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const C=c=>new THREE.Color(c);
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.72,...o});
export const M={
 leaf:std('#fff',{vertexColors:true,flatShading:true,roughness:.85,side:THREE.DoubleSide}),
 land:std('#fff',{vertexColors:true,flatShading:true,roughness:.95}),
 grey:std('#8b99a3'),dgrey:std('#5d6a74'),deck:std('#c08a54',{roughness:.85}),white:std('#f4efe2'),navy:std('#24406e',{roughness:.6}),
 skin:std('#f0b98a',{roughness:.5}),black:std('#17181c',{roughness:.35}),orange:std('#ff7a1a',{roughness:.6}),red:std('#d5312b'),
 wood:std('#a5703f'),steel:std('#cfd6da',{metalness:.5,roughness:.3}),glass:std('#22384a',{roughness:.15}),gold:std('#f1bd3f',{metalness:.4,roughness:.35}),
 plane:std('#66724a'),planed:std('#454f36'),blue:std('#2d5fb0'),must:std('#6e3f22'),pink:std('#e98f78'),smoke:std('#4a4a50',{roughness:1,flatShading:true}),cloud:std('#ffffff',{roughness:1,emissive:'#8fa6bd',emissiveIntensity:.25}),
 lamp:new THREE.MeshBasicMaterial({color:C('#ffcf70').multiplyScalar(4)}),blur:new THREE.MeshBasicMaterial({color:'#dfe3da',transparent:true,opacity:.28,side:2,depthWrite:false}),
 spl:std('#ffffff',{emissive:'#ffffff',emissiveIntensity:.25,flatShading:true})};
export function mesh(g,m,x=0,y=0,z=0,p){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o}
const G=THREE;const box=(a,b,c)=>new G.BoxGeometry(a,b,c),cyl=(a,b,h,n=20)=>new G.CylinderGeometry(a,b,h,n),sph=(r,a=24,b=16)=>new G.SphereGeometry(r,a,b),cap=(r,h)=>new G.CapsuleGeometry(r,h,6,18);
function paint(g,f){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;const q=f(x,y,z,i);for(let j=0;j<3;j++){c[(i+j)*3]=q.r;c[(i+j)*3+1]=q.g;c[(i+j)*3+2]=q.b}}g.setAttribute('color',new G.BufferAttribute(c,3));g.computeVertexNormals();return g}
function blob(r,seed,det=2,a='#2f7d3a',b='#8cc94a'){const R=rng(seed),g=new G.IcosahedronGeometry(r,det),p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!m.has(k))m.set(k,.87+R()*.26);const s=m.get(k);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s*.85,p.getZ(i)*s)}const A=C(a),B=C(b);return paint(g,(x,y)=>A.clone().lerp(B,clamp(y/r*.55+.4+R()*.22-.1)))}
// ---- plants
function palmG(seed){const R=rng(seed),gs=[],h=2.7+R()*.7,bend=.5+R()*.5;const cx=t=>bend*t*t;
 for(let i=0;i<8;i++){const t=i/8,g=cyl(.1-.035*t,.135-.035*t,h/8*1.08,8);g.rotateZ(-Math.atan(2*bend*t/h*1.4));g.translate(cx(t+.06),h*(t+.06),0);gs.push(paint(g,()=>C(i%2?'#9a6a3c':'#b98650')))}
 const n=9;for(let k=0;k<n;k++){const a=k/n*6.283+R()*.3,L=1.35+R()*.35,up=.45+R()*.35,v=[],S=9;const pt=(s,w)=>{const x=L*s,y=up*s*1.3-1.55*s*s*(.8+.3*(k%2));return[x,y-Math.abs(w)*.45,w]};
  for(let i=0;i<S;i++){const s0=i/S,s1=(i+1)/S,wd=s=>.27*Math.pow(Math.sin(Math.PI*Math.min(1,s*.93+.07)),.7);const A0=pt(s0,0),A1=pt(s1,0);for(const sg of[1,-1]){const B0=pt(s0,sg*wd(s0)*.55),B1=pt(Math.min(1.08,s1+.05),sg*wd(s1));v.push(...A0,...B0,...A1,...A1,...B0,...B1)}}
  const g=new G.BufferGeometry();g.setAttribute('position',new G.BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();g.rotateY(a);g.translate(cx(1.02),h*1.02,0);const A=C('#2c8740'),B=C('#a5d24e');gs.push(paint(g,(x,y,z)=>A.clone().lerp(B,clamp(.25+R()*.3+(y-h)*.45))))}
 for(let k=0;k<3;k++){const g=sph(.12,8,6);g.translate(cx(1)+.14*Math.cos(k*2.1),h-.08,.14*Math.sin(k*2.1));gs.push(paint(g,()=>C('#7a4a26')))}
 return mergeGeometries(gs)}
function treeG(seed){const R=rng(seed),gs=[],h=1+R()*.5;const g=cyl(.1,.17,h,7);g.translate(0,h/2,0);gs.push(paint(g,()=>C('#8a5c36')));const pal=[['#23703a','#7cc04a'],['#2f7a2f','#a9cf45'],['#1f6b4a','#66b956']][seed%3];
 for(let k=0;k<4;k++){const r=.5+R()*.25,b=blob(r,seed*9+k,2,...pal);b.translate((R()-.5)*.95,h+.15+R()*.75,(R()-.5)*.95);gs.push(b)}return mergeGeometries(gs)}
function bushG(seed){const R=rng(seed),gs=[],pal=[['#2a7a35','#8ac64a'],['#256e45','#6fbd55'],['#3b7d28','#b4d650']][seed%3];for(let k=0;k<3;k++){const b=blob(.3+R()*.17,seed*7+k,2,...pal);b.translate((R()-.5)*.6,.15+R()*.2,(R()-.5)*.6);gs.push(b)}
 if(seed%2)for(let k=0;k<4;k++){const g=new G.IcosahedronGeometry(.055,0);g.translate((R()-.5)*.8,.4+R()*.2,(R()-.5)*.8);gs.push(paint(g,()=>C('#ff6f59')))}return mergeGeometries(gs)}
export const P={palm:[1,2,3,4].map(palmG),tree:[1,2,3,4,5,6].map(treeG),bush:[1,2,3,4,5,6].map(bushG)};
export const sway=[];
export function plant(kind,i,x,y,z,s,p){const L=P[kind],o=mesh(L[i%L.length],M.leaf,x,y,z,p);o.scale.setScalar(s);o.rotation.y=i*2.399;o.userData={s,ph:i*1.7,k:kind=='palm'?.05:.025};sway.push(o);return o}
// ---- island
export function island(seed,r,h,o={}){const g=new G.Group(),R=rng(seed),N=64,K=22,v=[],pos=[],a1=R()*6,a2=R()*6;
 const edge=a=>1+.13*Math.sin(2*a+a1)+.09*Math.sin(3*a+a2)+.04*Math.sin(7*a);const sx=o.sx||1.35,sand=C(o.sand||'#f5d99b'),grass=C(o.grass||'#6fae46'),g2=C(o.g2||'#4b8f3d'),rock=C(o.rock||'#8d8375');
 const H=(u,a)=>{const n=Math.sin(5*a+u*9+a2)*.5+Math.sin(3*a-u*6+a1)*.5;if(u>.72)return lerp(-.7,.35,(1-u)/.28);const w=(.72-u)/.72;return .35+h*Math.pow(w,1.15)*(1+.28*n*Math.min(1,u*3))};
 const V=(i,j)=>{const u=i/K,a=j/N*6.2832,e=edge(a)*r*u;return[e*Math.cos(a)*sx,H(u,a),e*Math.sin(a)]};
 for(let i=0;i<K;i++)for(let j=0;j<N;j++){const a=V(i,j),b=V(i+1,j),c=V(i+1,j+1),d=V(i,j+1);if(i)v.push(...a,...d,...b);v.push(...b,...d,...c)}
 let geo=new G.BufferGeometry();geo.setAttribute('position',new G.BufferAttribute(new Float32Array(v),3));geo.computeVertexNormals();const nn=geo.attributes.normal;
 geo=paint(geo,(x,y,z,i)=>{const c=y<.42?sand.clone():(nn.getY(i)<.72?rock.clone():grass.clone().lerp(g2,R()));c.offsetHSL(0,0,(R()-.5)*.035);return c});mesh(geo,M.land,0,0,0,g);
 const n=o.trees??Math.round(r*7);for(let k=0;k<n;k++){const a=R()*6.283,u=Math.sqrt(R())*.7,e=edge(a)*r*u;const kd=u>.5?(R()<.6?'palm':'bush'):(R()<.7?'tree':'palm');plant(kd,seed*3+k,e*Math.cos(a)*sx,H(u,a)-.08,e*Math.sin(a),(kd=='palm'?.75:.95)*(.8+R()*.5)*(o.ts||1),g)}
 for(let k=0;k<(o.rocks??5);k++){const a=R()*6.283,e=edge(a)*r*.86,b=mesh(paint(new G.DodecahedronGeometry(.25+R()*.4,0),()=>rock.clone().offsetHSL(0,0,(R()-.5)*.1)),M.land,e*Math.cos(a)*sx,.05,e*Math.sin(a),g);b.rotation.set(R()*3,R()*3,0)}
 g.userData.foam={rx:r*sx*.93,rz:r*.93,land:1,wake:0};g.userData.H=H;return g}
// ---- peg sailor, faces +z, feet at 0, ~1.25 tall
export function sailor(o={}){const g=new G.Group(),b=new G.Group();g.add(b);const cp=o.captain,suit=cp?M.white:(o.shirt||M.navy);
 const body=mesh(new G.LatheGeometry([[0,0],[.27,0],[.3,.05],[.29,.3],[.235,.58],[.13,.68],[0,.69]].map(a=>new G.Vector2(...a)),28),suit,0,.02,0,b);
 if(!o.plain){const sc=mesh(new G.TorusGeometry(.15,.062,10,24),M.orange,0,.66,0,b);sc.rotation.x=1.57;const kn=mesh(new G.ConeGeometry(.075,.2,10),M.orange,.03,.53,.225,b);kn.rotation.x=-.25}
 if(cp)for(let i=0;i<3;i++)mesh(sph(.03,10,8),M.gold,-.09,.2+i*.13,.285-i*.018,b);
 const head=new G.Group();head.position.y=.9;b.add(head);mesh(sph(.265),M.skin,0,0,0,head).scale.y=.96;
 const eyes=new G.Group();head.add(eyes);const E=[-1,1].map(s=>{const w=mesh(sph(.075,14,10),M.white,s*.1,.05,.212,eyes);w.scale.z=.55;const q=mesh(sph(.04,12,8),M.black,s*.1,.05,.25,eyes);q.scale.z=.5;return[w,q,s]});
 mesh(sph(.045,12,8),M.pink,0,-.03,.265,head);
 const brow=[-1,1].map(s=>{const m=mesh(box(.1,.025,.03),M.must,s*.1,.155,.22,head);return m});
 const mouth=mesh(sph(.05,14,10),M.black,0,-.13,.222,head);mouth.scale.set(.9,.25,.4);
 if(cp){mouth.visible=false;for(const s of[-1,1]){const m=mesh(cap(.04,.1),M.must,s*.075,-.1,.25,head);m.rotation.z=s*1.15;}
  const c=mesh(cyl(.32,.25,.13,28),M.white,0,.27,0,head);mesh(cyl(.255,.255,.07,28),M.navy,0,.19,0,head);const v=mesh(cyl(.2,.2,.03,24,1,false,-1.5,3),M.black,0,.17,.12,head);v.rotation.x=.25;mesh(sph(.04,10,8),M.gold,0,.23,.275,head)}
 else{const c=o.hat||M.navy;mesh(cyl(.3,.27,.09,28),c,0,.235,0,head);mesh(cyl(.258,.258,.06,28),o.hat||M.white,0,.175,0,head);if(!o.hat)mesh(sph(.045,10,8),M.orange,0,.29,0,head)}
 const arm=s=>{const a=new G.Group();a.position.set(s*.235,.55,0);b.add(a);const m=mesh(cap(.062,.24),suit,0,-.15,0,a);const h=mesh(sph(.078,12,10),M.skin,0,-.32,0,a);a.userData.hand=h;return a};
 const L=arm(1),Rr=arm(-1);
 const q={g,b,head,L,R:Rr,E,brow,mouth,
  pose(p={}){L.rotation.set(-(p.lx||0),0,(p.lz??.18));Rr.rotation.set(-(p.rx||0),0,-(p.rz??.18));head.rotation.set(p.hx||0,p.hy||0,p.hz||0);b.rotation.set(p.bx||0,p.by||0,p.bz||0);const s=p.sq||0;b.scale.set(1+s*.5,1-s,1+s*.5);b.position.y=p.y||0;
   const wide=p.wide||1,bl=p.blink?.08:1;for(const[w,k,sg]of E){w.scale.set(wide,wide*bl,.55);k.scale.set(1,bl,.5);k.position.set(sg*.1+(p.ex||0)*.03,.05+(p.ey||0)*.03,.25)}brow.forEach((m,i)=>{m.position.y=.155+(p.br||0)*.05;m.rotation.z=(i?-1:1)*(p.sad||0)});mouth.scale.set(p.mw??.9,p.mo??.25,.4);return q}};
 return q.pose()}
export function axe(){const g=new G.Group();mesh(cyl(.03,.035,.85,10),M.wood,0,.28,0,g);const h=mesh(box(.26,.17,.05),M.steel,.09,.62,0,g);mesh(box(.07,.21,.03),M.steel,.23,.62,0,g);return g}
// ---- ship, bow +x
const hw=x=>1.75*(1-Math.pow(clamp((x-.5)/7.55),2.3))*(1-.42*Math.pow(clamp((-x-4.6)/3.4),2));
const dk=x=>(x>3.4?1.95:1.25)+.35*Math.pow(clamp((x-2)/6),2);
export function ship(o={}){const g=new G.Group(),v=[],X=[];for(let i=0;i<=40;i++)X.push(-8+16*i/40);X.push(3.39,3.41);X.sort((a,b)=>a-b);
 const YS=[0,.25,.5,.75,1];const pt=(x,s,k)=>{const h=dk(x)+.16,y=lerp(-.9,h,s),w=hw(x)*(.62+.38*Math.pow(s,.6));return[x+clamp((x-5)/3)*s*.55,y,k*w]};
 for(let i=0;i<X.length-1;i++)for(let j=0;j<4;j++)for(const k of[1,-1]){const a=pt(X[i],YS[j],k),b=pt(X[i+1],YS[j],k),c=pt(X[i+1],YS[j+1],k),d=pt(X[i],YS[j+1],k);k>0?v.push(...a,...b,...c,...a,...c,...d):v.push(...a,...c,...b,...a,...d,...c)}
 for(let j=0;j<4;j++){const a=pt(-8,YS[j],1),b=pt(-8,YS[j+1],1),c=pt(-8,YS[j+1],-1),d=pt(-8,YS[j],-1);v.push(...a,...b,...c,...a,...c,...d)}
 const hg=new G.BufferGeometry();hg.setAttribute('position',new G.BufferAttribute(new Float32Array(v),3));hg.computeVertexNormals();
 const hm=new G.MeshStandardMaterial({color:o.hull||'#8b99a3',roughness:.6,side:2});const uR={value:0};hm.onBeforeCompile=s=>{s.uniforms.uRock=uR;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vL;uniform float uRock;
float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
vec2 vor(vec3 p){vec3 b=floor(p);float d1=9.,d2=9.,id=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){vec3 c=b+vec3(i,j,k);vec3 q=c+vec3(hh(c),hh(c+3.1),hh(c+7.7))-p;float d=dot(q,q);if(d<d1){d2=d1;d1=d;id=hh(c+1.3);}else if(d<d2)d2=d;}return vec2(id,sqrt(d2)-sqrt(d1));}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.035,.03),1.-smoothstep(.14,.16,vL.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),smoothstep(.14,.15,vL.y)*(1.-smoothstep(.2,.21,vL.y)));
{vec2 w=vor(vL*vec3(1.1,1.5,1.1));float e=(vL.x+8.3)/16.9+(.05*sin(vL.y*9.)+.03*sin(vL.y*23.));float m=step(e,uRock);vec3 r=mix(vec3(.2,.17,.14),vec3(.5,.43,.34),w.x);r=mix(r,vec3(.17,.27,.09),step(.72,fract(w.x*7.3))*.7);r*=mix(.45,1.,smoothstep(.02,.1,w.y));diffuseColor.rgb=mix(diffuseColor.rgb,r,m);}`)};hm.customProgramCacheKey=()=>'hull';
 mesh(hg,hm,0,0,0,g);
 const dv=[];for(let i=0;i<X.length-1;i++){const f=(x,k)=>[x+clamp((x-5)/3)*.5,dk(x),k*hw(x)*.985];const a=f(X[i],1),b=f(X[i+1],1),c=f(X[i+1],-1),d=f(X[i],-1);dv.push(...a,...b,...c,...a,...c,...d)}const dg=new G.BufferGeometry();dg.setAttribute('position',new G.BufferAttribute(new Float32Array(dv),3));dg.computeVertexNormals();mesh(dg,M.deck,0,0,0,g);
 const W=new G.Group();g.add(W);
 mesh(box(2.6,1.3,2.3),M.white,1.9,1.9,0,W);mesh(box(2.9,.12,2.6),M.dgrey,1.9,2.6,0,W);mesh(box(1.7,.95,1.9),M.white,2.1,3.1,0,W);mesh(box(1.95,.12,2.15),M.dgrey,2.1,3.63,0,W);
 for(let i=0;i<4;i++)mesh(box(.04,.36,.34),M.glass,2.96,3.2,-.66+i*.44,W);for(const s of[1,-1])for(let i=0;i<3;i++){mesh(box(.36,.36,.04),M.glass,1.6+i*.5,3.2,s*.96,W);const p=mesh(cyl(.14,.14,.05,16),M.glass,1.1+i*.7,2,s*1.16,W);p.rotation.x=1.57}
 const fn=mesh(cyl(.46,.52,2.3,28),M.grey,-.8,2.4,0,W);mesh(cyl(.475,.48,.42,28),M.black,-.8,3.4,0,W);mesh(cyl(.492,.495,.2,28),M.orange,-.8,2.95,0,W);
 mesh(cyl(.05,.08,4,10),M.wood,.75,4,0,W);mesh(box(.05,.05,1.7),M.wood,.75,5.3,0,W);
 mesh(box(2,.75,1.8),M.white,-3.9,1.6,0,W);mesh(box(2.2,.1,2),M.dgrey,-3.9,2.02,0,W);
 for(const s of[1,-1]){const b=mesh(sph(.4,20,12),M.white,-2,2,s*1.25,W);b.scale.set(1.7,.6,.7)}
 for(let i=0;i<4;i++){const c=mesh(cyl(.17,.17,.4,14),M.dgrey,-6.6,1.45,-.75+i*.5,W);c.rotation.z=1.57}
 for(let i=0;i<17;i++)for(const s of[1,-1]){const x=-7.7+i*.68;if(x>3.2)continue;mesh(cyl(.022,.022,.55,6),M.white,x,dk(x)+.35,s*hw(x)*.95,W)}
 const gun=new G.Group();gun.position.set(5,2.08,0);W.add(gun);mesh(cyl(.42,.5,.28,20),M.dgrey,0,.12,0,gun);mesh(box(.5,.45,.5),M.grey,0,.42,0,gun);const br=new G.Group();br.position.set(.1,.5,0);gun.add(br);const bb=mesh(cyl(.06,.08,1.2,12),M.dgrey,.65,0,0,br);bb.rotation.z=-1.57;
 const fl=new G.Group();fl.position.set(-7.7,1.3,0);W.add(fl);mesh(cyl(.03,.03,1.5,8),M.wood,0,.75,0,fl);const fs=[M.red,M.white,M.blue].map((m,i)=>mesh(box(.85,.17,.03),m,-.45,1.35-i*.17,0,fl));
 // chain
 const ch=new G.Group();g.add(ch);for(let i=0;i<14;i++){const c=mesh(new G.TorusGeometry(.085,.028,6,10),M.black,7.35+i*.13,1.35-i*.2,.35,ch);c.rotation.set(i%2*1.57,0,.6)}ch.visible=false;
 // camouflage
 const camo=[],R=rng(o.seed||5),K=new G.Group();g.add(K);const top=(x,z)=>x>.55&&x<3.3&&Math.abs(z)<1.2?(x>1.2&&x<3.05&&Math.abs(z)<1?3.6:2.6):x>-5&&x<-2.9&&Math.abs(z)<1?2:x>-1.35&&x<-.25&&Math.abs(z)<.5?3.5:dk(x);
 const add=(k,x,z,s,y)=>{const m=plant(k,camo.length+(o.seed||0),x,(y??top(x,z))-.05,z,s,K);camo.push(m)};
 for(const[x,z,s]of[[-6.6,.2,1.05],[-3.8,-.4,.95],[-1.9,.5,1.15],[.6,-1.2,1.2],[4.2,.7,1.15],[6.4,0,.95],[2,.3,.8],[-5.2,-.8,.85]])add('palm',x,z,s);
 for(let i=0;i<17;i++){const x=-7.1+i*.84;add('tree',x,(i%3-1)*.62*Math.min(1,hw(x)),.8+R()*.35)}
 for(let i=0;i<34;i++){const x=-7.7+Math.floor(i/2)*.94,s=i%2?1:-1;add('bush',x+R()*.3,s*hw(x)*.93,1+R()*.5,dk(x)-.02)}
 for(let i=0;i<12;i++){const x=.3+(i%6)*.55,s=i<6?1:-1;add('bush',x,s*1.05,1.05,2.55)}for(let i=0;i<5;i++)add('bush',1.3+i*.42,(i%2-.5)*1,1,3.6);for(const s of[1,-1])for(let i=0;i<4;i++)add('bush',1.25+i*.5,s*1.12,1.25,3.0);for(let i=0;i<4;i++)add('bush',3.15,-.75+i*.5,1.2,2.6+(i%2)*.35);for(const s of[1,-1])for(let i=0;i<4;i++)add('bush',-4.7+i*.55,s*1,1,1.6);for(const s of[1,-1])add('bush',-2,s*1.3,1.5,1.9);add('bush',-.8,0,1.2,3.5);add('bush',-.8,.45,1.1,2.6);add('bush',-.8,-.45,1.1,2.6);add('bush',7.9,0,1.1,2.2);for(let i=0;i<4;i++)add('bush',-7.75,-.75+i*.5,1.15,1.2);for(let i=0;i<5;i++)add('bush',-7.0+(i%2)*.5,-.7+i*.35,1.05,1.25);
 const ord=camo.map((_,i)=>i).sort((a,b)=>camo[a].position.x-camo[b].position.x);const rank=[];ord.forEach((i,r)=>rank[i]=r/ord.length);
 g.userData.foam={rx:8.1,rz:1.75,land:0,wake:0};
 const S={g,W,gun,br,fl,ch,camo,setCamo(u){camo.forEach((m,i)=>{const p=back((u*1.25-rank[i])/.2);m.userData.k0=clamp(p,0,1.3);m.visible=u*1.25>rank[i]});W.visible=true},rock(u){uR.value=u},dk,hw};S.setCamo(0);S.flagWave=t=>fs.forEach((f,i)=>{f.rotation.y=.25*Math.sin(t*6);fl.rotation.y=.15*Math.sin(t*3)});return S}
export function plane(){const g=new G.Group();const f=mesh(cap(.3,2.6),M.plane,0,0,0,g);f.rotation.x=1.57;f.scale.set(1,1,1.05);const w=mesh(box(5.2,.1,.95),M.plane,0,-.05,.35,g);for(const s of[1,-1]){const d=mesh(cyl(.33,.33,.125,28),M.red,s*1.85,-.05,.35,g);const e=mesh(cap(.17,.5),M.planed,s*1,-.02,.8,g);e.rotation.x=1.57;const p=mesh(new G.CircleGeometry(.52,24),M.blur,s*1,0,1.28,g);p.castShadow=false}
 mesh(box(1.7,.08,.5),M.plane,0,.1,-1.45,g);mesh(box(.08,.7,.5),M.plane,0,.4,-1.5,g);const c=mesh(sph(.25,16,10),M.glass,0,.24,.55,g);c.scale.z=2;const n=mesh(sph(.28,16,10),M.glass,0,0,1.45,g);return g}
export function puff(m,seed=1,n=5){const g=new G.Group(),R=rng(seed);for(let i=0;i<n;i++){const o=mesh(sph(.5+R()*.5,14,10),m,(i-n/2)*.7,R()*.35,(R()-.5)*.6,g);o.castShadow=false}return g}
export function bird(){const g=new G.Group();const b=mesh(sph(.13,14,10),M.orange,0,.14,0,g);b.scale.set(.85,1,1.15);mesh(sph(.095,14,10),M.gold,0,.29,.06,g);const k=mesh(new G.ConeGeometry(.035,.1,8),M.black,0,.28,.18,g);k.rotation.x=1.57;for(const s of[1,-1]){mesh(sph(.018,8,6),M.black,s*.06,.32,.125,g);const w=mesh(sph(.09,10,8),M.blue,s*.11,.15,-.03,g);w.scale.set(.3,.8,1.2)}const t=mesh(box(.06,.02,.2),M.blue,0,.1,-.2,g);t.rotation.x=.4;return g}
// ---- water
export const WU={uT:{value:0},uE:{value:[...Array(8)].map(()=>new G.Vector4(0,0,1,1))},uF:{value:[...Array(8)].map(()=>new G.Vector4(1,0,0,0))},uN:{value:0},uDeep:{value:C('#0d6f94')},uShal:{value:C('#3fd3c4')},uOff:{value:new G.Vector2()}};
export function water(){const g=new G.PlaneGeometry(260,260,170,170);g.rotateX(-Math.PI/2);const m=new G.MeshStandardMaterial({color:'#fff',roughness:.22,metalness:0});m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);
 const wv=`uniform float uT;uniform vec2 uOff;float wh(vec2 p){p+=uOff;return .10*sin(p.x*.55+uT*1.1)+.08*sin(p.y*.7-uT*.9+p.x*.2)+.05*sin((p.x+p.y)*1.3+uT*1.7);}`;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;'+wv).replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=wh((modelMatrix*vec4(position,1.)).xz);vW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;'+wv+`uniform vec4 uE[8];uniform vec4 uF[8];uniform int uN;uniform vec3 uDeep,uShal;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float rip(vec2 p){return wh(p)+.055*ns(p*2.2+uT*vec2(.7,.4))+.03*ns(p*5.-uT*vec2(.6,.9));}`)
 .replace('#include <color_fragment>',`vec2 P=vW.xz,Q=P+uOff;float n1=ns(Q*1.6+uT*.5),n2=ns(Q*3.7-uT*.7);float sh=0.,fo=0.;
for(int i=0;i<8;i++){if(i>=uN)break;vec4 E=uE[i],F=uF[i];vec2 d=P-E.xy;vec2 l=vec2(d.x*F.x-d.y*F.y,d.x*F.y+d.y*F.x);float d0=(length(l/E.zw)-1.)*min(E.z,E.w);
 if(F.w<.5){vec2 q=abs(l)-E.zw*vec2(.9,.8);d0=length(max(q,0.))+min(max(q.x,q.y),0.)-.25;}
 if(F.w>.5)sh=max(sh,1.-smoothstep(0.,5.,d0+n1*.8));else sh=max(sh,.35*(1.-smoothstep(0.,2.,d0)));
 fo=max(fo,1.-smoothstep(.0,.12,d0-.12-n1*.38));float rg=sin(d0*3.4-uT*1.5+n1*2.5);fo=max(fo,step(.82,rg)*step(.42,n2)*(1.-smoothstep(.3,2.8,d0))*.75);
 if(F.z>.01){float b=-(l.x+E.z*.7);float w=E.w*(.85)+b*.16;float ed=1.-smoothstep(.12,.55,abs(abs(l.y)-w)-.15*n1);float tr=(1.-smoothstep(w*.5,w*.95,abs(l.y)))*step(.45,n2*.6+n1*.5);float k=step(0.,b)*exp(-b*.075)*F.z;fo=max(fo,max(ed*step(.3,n1),tr*.75)*k);
  float bx=l.x-E.z*.55;float bw=1.-smoothstep(.0,.5,abs(abs(l.y)-(E.w*.95-(bx)*.32))-.18);fo=max(fo,bw*step(0.,bx)*step(bx,E.z*.52)*F.z);}}
diffuseColor.rgb=mix(uDeep,uShal,clamp(sh*.92+n1*.10+wh(P)*.5,0.,1.));fo=smoothstep(.35,.6,fo);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.99,1.),fo);`)
 .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
{float dd=length(vViewPosition);float fd=1./(1.+dd*.045);vec2 e=vec2(.06+dd*.002,0.);float a=rip(P);vec3 wn=normalize(vec3((a-rip(P+e))/e.x*fd,1.,(a-rip(P+e.yx))/e.x*fd));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.95,fo);')};
 const o=new G.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;return o}
export const SU={top:{value:C('#2a8ad6')},hor:{value:C('#bfe9f2')},sunC:{value:C('#fff')},sunD:{value:new G.Vector3(0,1,0)},night:{value:0},uT:WU.uT};
export function sky(){const m=new G.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:SU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform vec3 top,hor,sunC,sunD;uniform float night;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.6));float s=dot(n,normalize(sunD));float r=mix(.9985,.9955,night);c+=sunC*(smoothstep(r,r+.0004,s)*3.+pow(max(s,0.),40.)*.35+pow(max(s,0.),6.)*.12);
if(night>.01){vec2 u=vec2(atan(n.z,n.x)*40.,n.y*55.);vec2 i=floor(u),f=fract(u)-.5;float k=h(i);c+=night*step(.9,k)*(1.-smoothstep(.02,.09,length(f+vec2(h(i+3.)-.5,h(i+7.)-.5)*.6)))*smoothstep(.04,.2,y)*1.6;}gl_FragColor=vec4(c,1.);}`});const o=new G.Mesh(new G.SphereGeometry(100,32,24),m);o.frustumCulled=false;o.renderOrder=-1;return o}
