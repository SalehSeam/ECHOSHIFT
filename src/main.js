import * as THREE from 'three';
import {C} from './config.js';
import {audio} from './audio.js';
import {levels} from './levels.js';
import {spawn,step,animate,flip,active,toggleTime,shift,shift4} from './player.js';

const $=s=>document.querySelector(s),touch=matchMedia('(pointer:coarse)').matches;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let sens=load('sens',1);const old=load('best',null),prog=load('prog',{unlocked:old?2:1,cur:0,best:old?{0:old}:{},fails:{}});
for(const i in prog.best)prog.unlocked=Math.max(prog.unlocked,Math.min(levels.length,+i+2));
if(prog.best[prog.cur]&&prog.cur+1<levels.length)prog.cur++;audio.muted=load('muted',false);audio.volume=load('vol',1);

const renderer=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,1,.1,200);
scene.background=new THREE.Color(0x050817);scene.fog=new THREE.FogExp2(0x050817,.025);
cam.rotation.order='YXZ';
const sun=new THREE.DirectionalLight(0xffffff,1.5);sun.position.set(5,10,4);
scene.add(new THREE.HemisphereLight(0x6688ff,0x110822,1.5),sun);
const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
addEventListener('resize',resize);resize();

let platforms=[],L=levels[0],lv=0,check,tier=0,hintOn=false;
const glow=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const gate=new THREE.Group();gate.add(new THREE.Mesh(new THREE.TorusGeometry(1.4,.09,8,48),glow(0xffb454)),new THREE.Mesh(new THREE.TorusGeometry(1.1,.03,8,48),glow(0xffffff)));
const light=new THREE.PointLight(0xffb454,30,15);gate.add(light);scene.add(gate);
const wave=new THREE.Mesh(new THREE.RingGeometry(.94,1,64),glow(0x36f4ff));wave.rotation.x=-Math.PI/2;wave.visible=false;scene.add(wave);
const rocks=[...Array(30)].map((_,i)=>{
 const m=new THREE.Mesh(new THREE.OctahedronGeometry(.5+Math.random()*2),new THREE.MeshStandardMaterial({color:0x141a35,flatShading:true}));
 m.position.set((i%2?1:-1)*(9+Math.random()*22),Math.random()*22-12,8-Math.random()*55);scene.add(m);return m});
const dots=new THREE.BufferGeometry();
dots.setAttribute('position',new THREE.Float32BufferAttribute([...Array(2100)].map((_,i)=>(Math.random()-.5)*(i%3==1?30:60)-(i%3==2?15:0)),3));
const stars=new THREE.Points(dots,new THREE.PointsMaterial({color:0x88eeff,size:.08}));scene.add(stars);

const hole=new THREE.Group();hole.add(new THREE.Mesh(new THREE.SphereGeometry(1.8,24,16),new THREE.MeshBasicMaterial({color:0})),new THREE.Mesh(new THREE.TorusGeometry(2.3,.15,8,48),glow(0xff2bd6)));scene.add(hole);
const clock=new THREE.Group();clock.add(new THREE.Mesh(new THREE.TorusGeometry(6,.08,8,64),glow(0x8f7bff)),...[4.5,3].map(n=>{const g=new THREE.BoxGeometry(.15,n,.15);g.translate(0,n/2,0);return new THREE.Mesh(g,glow(0x36f4ff))}));clock.position.set(-12,5,-30);clock.rotation.y=.6;scene.add(clock);
const sky=scene.background,hemi=scene.children.find(o=>o.isHemisphereLight);
function tint(){const c=p.dim?0x2a0a18:p.stop>0?0x1a1440:L.sky;sky.set(c);scene.fog.color.set(c);hemi.color.set(p.dim?0xff9a3c:0x6688ff)}
// Tesseract: 16 corners of a 4D cube, rotated in the xw and zw planes, then
// perspective-projected to 3D. The player's w coordinate turns the xw rotation.
const corners=[...Array(16)].map((_,i)=>[1,2,4,8].map(bit=>i&bit?1:-1));
const edges=corners.flatMap((_,i)=>[1,2,4,8].filter(bit=>!(i&bit)).map(bit=>[i,i|bit]));
const tess=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xb58cff}));
tess.frustumCulled=false;tess.scale.setScalar(2.5);scene.add(tess);
function project(t){
 const a=t*.3+(p.wv||0)*Math.PI/4,c=t*.2;
 const pts=corners.map(([x,y,z,w])=>{
  const x1=x*Math.cos(a)-w*Math.sin(a),w1=x*Math.sin(a)+w*Math.cos(a),z1=z*Math.cos(c)-w1*Math.sin(c),w2=z*Math.sin(c)+w1*Math.cos(c),k=3/(3.5-w2);
  return new THREE.Vector3(x1*k,y*k,z1*k)});
 tess.geometry.setFromPoints(edges.flatMap(([i,j])=>[pts[i],pts[j]]));
}
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,8),glow(0xffb454));scene.add(beacon);
function loadLevel(i){
 for(const b of platforms)scene.remove(b.mesh);
 lv=i;L=levels[i];platforms=L.platforms();
 for(const b of platforms){
  const geo=new THREE.BoxGeometry(b.w,.6,b.d),edge=b.when===1?0xddeeff:b.when===0?0xffd24a:b.dim===1?0xff7a2b:b.trap?0xff2233:b.fake?0xff2bd6:b.well?0xc28bff:b.hidden?0x36f4ff:0xffb454;
  b.mat=new THREE.MeshStandardMaterial({color:b.hidden?0x0a4a55:0x172044,emissive:b.trap?0x990014:b.well?0x2a1055:b.hidden?0x18cfe0:0x0b1030,transparent:true});
  b.line=new THREE.LineBasicMaterial({color:edge,transparent:true});
  b.mesh=new THREE.Mesh(geo,b.mat);b.mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),b.line));
  b.mesh.position.set(b.x,b.y-.3,b.z);b.mesh.visible=!b.hidden;scene.add(b.mesh);
 }
 for(const m of rocks){m.material.wireframe=!!L.glitch;m.material.emissive.set(L.glitch?0x4a1060:0)}
 hole.visible=!!L.hole;if(L.hole)hole.position.set(...L.hole.slice(0,3));clock.visible=!!L.clock;tess.visible=!!L.tess;
 gate.position.set(L.portal[0],L.portal[1]+1.6,L.portal[2]);
 scene.background.set(L.sky);scene.fog.color.set(L.sky);reset();
}
const fails=()=>prog.fails[lv]||0,unlocked=()=>Math.max(0,Math.min(L.hints.length,fails()-4));
function renderHint(){
 const n=unlocked();tier=Math.min(tier,Math.max(0,n-1));
 $('#hintBtn').hidden=!n;$('#hint').hidden=!n||!hintOn;
 $('#hintText').textContent=n?`Hint ${tier+1} of ${n}: ${L.hints[tier]}`:'';
}
function hint(next){if(!unlocked())return;if(next){tier=(tier+1)%unlocked();hintOn=true}else hintOn=!hintOn;renderHint()}
function ending(){
 const done=Object.values(prog.best),total=done.reduce((a,b)=>a+b,0),deaths=prog.deaths||0;
 return `<h1>ECHO//SHIFT</h1><h2>REALITY RESTORED</h2><p>Created by Abu Saleh Seam</p><p>Levels completed ${done.length}/10<br>Total of best times ${total.toFixed(1)} s<br>Deaths ${deaths}<br>Score ${Math.max(0,Math.round(done.length*1000-total-deaths*10))}</p><button data-a="start">Replay</button><button data-a="credits">Credits</button><button data-a="menu">Main menu</button>`;
}
let cine=0,state='menu',p=spawn(),time=0,falls=0,lastEcho=-9,origin;
const keys={},stick={x:0,y:0};
const screens={
 menu:()=>`<h1>ECHO//SHIFT</h1><p>The world only exists when you listen.</p><small>Created by Abu Saleh Seam</small><button data-a="cont">${prog.cur||prog.unlocked>1?'Continue':'Play'}</button><button data-a="levels">Level select</button><button data-a="how">How to play</button><button data-a="settings">Settings</button><button data-a="credits">Credits</button>`,
 levels:()=>`<h2>Level select</h2>${levels.map((l,i)=>`<button data-a="lv${i}" ${i<prog.unlocked?'':'disabled'}>${String(i+1).padStart(2,'0')} ${l.name}: ${prog.best[i]?'completed, '+prog.best[i].toFixed(1)+' s':i<prog.unlocked?'unlocked':'locked'}<br><small>${l.desc}</small></button>`).join('')}<button data-a="menu">Back</button>`,
 how:`<h2>How to play</h2><p>Desktop: WASD move, mouse look, Space jump, E echo pulse, Esc pause.<br>Touch: stick moves, drag to look, buttons jump and echo.<br>Flickering magenta platforms are illusions and red ones are traps. Echo reveals hidden platforms, solid only while visible. F flips gravity on violet surfaces, T stops time and Q switches dimension in later levels. R (level 10) moves through 4D slices: Q swaps between two separate realities, R slides along a fourth axis. After 5 falls in a level, H shows a hint and N the next one.</p><button data-a="menu">Back</button>`,
 settings:()=>`<h2>Settings</h2><button data-a="mute">Sound: ${audio.muted?'off':'on'}</button><button data-a="vol">Volume: ${audio.volume*100}%</button><button data-a="sens">Look speed: ${sens}×</button><button data-a="menu">Back</button>`,
 intro:()=>`<h2>Level ${String(lv+1).padStart(2,'0')}: ${L.name}</h2><p>${L.goal}</p><button data-a="start">Begin</button>`,
 pause:()=>`<h2>Paused</h2><button data-a="resume">Resume</button>${unlocked()?'<button data-a="assist">Show hint</button>':''}<button data-a="start">Restart</button><button data-a="mute">Sound: ${audio.muted?'off':'on'}</button><button data-a="menu">Main menu</button>`,
 credits:'<h2>Credits</h2><p>ECHO//SHIFT<br>Created and developed by Abu Saleh Seam<br>Built with Three.js (MIT)<br>Copyright (c) 2026 Abu Saleh Seam</p><button data-a="menu">Main menu</button>',
 won:()=>lv==9?ending():`<h2>${levels[lv+1]?'Level completed':'Signal restored'}</h2><p>Time ${time.toFixed(1)} s. Best ${prog.best[lv].toFixed(1)} s.</p>${levels[lv+1]?'<button data-a="next">Next level</button>':'<p>The last signal is restored. You completed every level so far.</p>'}<button data-a="start">Replay</button><button data-a="menu">Main menu</button>`,
 cine:'',play:''};
let screen;
function show(name){
 screen=name;const s=screens[name];$('#ui').innerHTML=s&&`<section>${typeof s=='function'?s():s}</section>`;
 $('#hud').hidden=name!='play';$('#touch').hidden=name!='play'||!touch;
 state=name;for(const k in keys)keys[k]=false;stick.x=stick.y=0;
 if(name!='play'&&document.pointerLockElement)document.exitPointerLock();
}
const lock=()=>{if(!touch)try{$('#c').requestPointerLock()?.catch(()=>{})}catch{}};
function reset(){
 p=spawn();check=null;time=falls=0;lastEcho=-9;origin=null;wave.visible=false;hintOn=false;tier=0;
 for(const b of platforms){b.x=b.bx;b.z=b.bz;b.lag=0;b.mesh.position.z=b.z;b.until=0;b.revealAt=Infinity;b.solid=!b.hidden&&!b.fake;b.mesh.visible=!b.hidden;b.mesh.position.x=b.x}
}
const go=i=>{loadLevel(i);prog.cur=i;save('prog',prog);show('intro')};
function echo(){
 if(state!='play'||time-lastEcho<C.cooldown)return;
 lastEcho=time;origin={x:p.x,y:p.y,z:p.z};audio.play('echo');
 for(const b of platforms){const d=Math.hypot(b.x-p.x,b.z-p.z);if(b.hidden&&d<C.range&&(b.dim==null||b.dim==(p.dim||0))&&(b.s==null||b.s==(p.wt||0)))b.revealAt=time+d/C.waveSpeed}
}
const time_=()=>{if(state=='play'&&L.keys?.includes('t'))toggleTime(p)},dim_=()=>{if(state=='play'&&L.keys?.includes('q'))shift(platforms,p,time)};
const four_=()=>{if(state=='play'&&L.keys?.includes('r'))shift4(platforms,p,time)};
const actions={vol(){audio.volume=audio.volume>=1?.25:audio.volume+.25;save('vol',audio.volume);show(screen)},cont(){go(prog.cur)},next(){go(lv+1)},assist(){hintOn=true;actions.resume()},hint(){hint()},more(){hint(true)},start(){reset();show('play');renderHint();lock()},resume(){show('play');renderHint();lock()},pause(){show('pause')},
 mute(){audio.muted=!audio.muted;save('muted',audio.muted);show(screen)},
 sens(){sens=sens>=2?.5:sens+.5;save('sens',sens);show(screen)}};
document.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a?.startsWith('lv')&&a!='levels')go(+a.slice(2));else if(a)actions[a]?actions[a]():show(a)});
$('#c').addEventListener('click',()=>state=='play'&&lock());
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state=='play')show('pause')});
addEventListener('keydown',e=>{
 if(e.code=='Escape'&&!e.repeat){if(state=='play')show('pause');else if(state=='pause')actions.resume();return}
 if(state!='play')return;e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code=='KeyE')echo();if(e.code=='KeyF')flip(p);if(e.code=='KeyT')time_();if(e.code=='KeyQ')dim_();if(e.code=='KeyR')four_();if(e.code=='KeyH')hint();if(e.code=='KeyN')hint(true)});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>state=='play'&&show('pause'));
const look=(dx,dy)=>{p.yaw-=dx*.0025*sens;p.pitch=Math.max(-1.5,Math.min(1.5,p.pitch-dy*.0025*sens))};
addEventListener('mousemove',e=>document.pointerLockElement&&state=='play'&&look(e.movementX*p.g,e.movementY*p.g));
let drag;
$('#c').addEventListener('pointerdown',e=>{if(touch)drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(drag?.id==e.pointerId){look((e.clientX-drag.x)*2*p.g,(e.clientY-drag.y)*2*p.g);drag.x=e.clientX;drag.y=e.clientY}});
const pad=$('#stick');
const tilt=e=>{const r=pad.getBoundingClientRect(),c=v=>Math.max(-1,Math.min(1,v/45));stick.x=c(e.clientX-r.x-55);stick.y=c(e.clientY-r.y-55);pad.firstChild.style.translate=`${stick.x*30}px ${stick.y*30}px`};
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);tilt(e)};
pad.onpointermove=e=>pad.hasPointerCapture(e.pointerId)&&tilt(e);
pad.onlostpointercapture=()=>{stick.x=stick.y=0;pad.firstChild.style.translate=''};
$('#jump').onpointerdown=()=>keys.Space=true;
$('#jump').onpointerup=$('#jump').onpointercancel=()=>keys.Space=false;
$('#echo').onpointerdown=echo;$('#flip').onpointerdown=()=>flip(p);$('#time').onpointerdown=time_;$('#dim').onpointerdown=dim_;$('#four').onpointerdown=four_;

let last=performance.now();
renderer.setAnimationLoop(now=>{
 const dt=Math.min((now-last)/1000,.033);last=now;
 if(state=='play'){
  time+=dt;
  animate(platforms,p,time,dt);tint();
  p.warp=L.zone&&p.z<L.zone[0]&&p.z>L.zone[1]?.65:1;
  for(const b of platforms){
   b.mesh.position.x=b.x;
   if(b.fake){
    const near=Math.abs(p.x-b.x)<b.w/2+1.3&&Math.abs(p.z-b.z)<b.d/2+1.3&&Math.abs(p.y-b.y)<3,seen=time-lastEcho<C.reveal;
    b.mesh.visible=!near;b.mesh.position.x=b.x+(Math.random()<.04?.15:0);
    b.line.opacity=seen?1:.5+.5*Math.sin(time*17);b.mat.emissive.setHex(seen?0x99106f:0x0b1030);continue}
   b.mesh.position.z=b.z;b.mesh.scale.set(Math.max(.25,b.k),1,Math.max(.25,b.k));const on=active(b,p);
   if(!b.hidden){b.solid=on;b.mat.opacity=on?1:.08;b.line.opacity=on?1:.25;continue}
   if(time>=b.revealAt){b.until=time+C.reveal;b.revealAt=Infinity;audio.play('reveal')}
   const left=b.until-time,o=Math.max(0,Math.min(1,left/2));
   b.solid=b.mesh.visible=on&&o>.05;b.mat.opacity=o*.75;b.line.opacity=o;
  }
  const k=c=>keys[c]?1:0;
  if(step(p,{f:k('KeyW')-k('KeyS')-stick.y,r:k('KeyD')-k('KeyA')+stick.x,jump:keys.Space},platforms,dt))audio.play('jump');
  if(p.on?.cp)check=p.on;
  if(p.y<-12||p.y>18||p.on?.trap||(L.hole&&Math.hypot(p.x-L.hole[0],p.y+.8-L.hole[1],p.z-L.hole[2])<L.hole[3]+.3)){
   falls++;prog.deaths=(prog.deaths||0)+1;prog.fails[lv]=fails()+1;save('prog',prog);
   const {yaw}=p;p=spawn(check||undefined);p.yaw=yaw;lastEcho=-9;
   if(fails()>=5){tier=unlocked()-1;if(fails()==5){hintOn=true}renderHint()}
  }
  const [x,y,z]=L.portal;
  if(p.g==1&&Math.hypot(p.x-x,p.z-z)<1.2&&Math.abs(p.y-y)<2){
   prog.best[lv]=Math.min(prog.best[lv]??time,time);prog.fails[lv]=0;prog.unlocked=Math.max(prog.unlocked,Math.min(levels.length,lv+2));prog.cur=Math.min(levels.length-1,lv+1);save('prog',prog);audio.play('portal');
   if(lv==4||lv>=7){cine=0;show('cine')}else show('won');
  }
  $('#title').textContent=`Level ${String(lv+1).padStart(2,'0')}: ${L.name}`;$('#goal').textContent=L.goal;
  $('#falls').textContent=`${L.mech}. Falls ${falls}.${L.keys?.includes('q')?' Dimension '+(p.dim?'B.':'A.'):''}${L.tess?' Slice w='+(p.wt||0)+'.':''}${p.stop>0?' Time stopped '+Math.ceil(p.stop)+' s.':''} ${check?'Checkpoint saved.':''}${unlocked()?' ECHO ASSIST AVAILABLE':''}`;
  const target=platforms.find(b=>b.z<p.z-2&&(b.hidden||b.cp));
  beacon.visible=hintOn&&unlocked()>=3&&!!target;if(beacon.visible)beacon.position.set(target.bx,target.y,target.z);
  const ready=Math.min(1,(time-lastEcho)/C.cooldown);
  $('#fill').style.width=ready*100+'%';$('#echoText').textContent=ready<1?'Echo recharging':'Echo ready';
  const r=(time-lastEcho)*C.waveSpeed;
  wave.visible=!!origin&&r<C.range;
  if(wave.visible){wave.position.set(origin.x,origin.y+.1,origin.z);wave.scale.setScalar(Math.max(.1,r));wave.material.opacity=1-r/C.range}
 }
 const t=now/1000;
 if(L.tess){tess.position.set(9,6,p.z-20);project(t)}
 hole.children[1].rotation.set(1.2,t,0);if(!(p.stop>0)){clock.children[1].rotation.z=-t;clock.children[2].rotation.z=-t/12}
 if(state=='cine'){
  cine+=dt;gate.scale.setScalar(1+cine*.5);light.intensity=30+cine*80;
  wave.visible=true;wave.position.copy(gate.position);wave.rotation.x=0;wave.scale.setScalar(1+(cine*8)%14);wave.material.opacity=1-(cine*8)%14/14;
  if(cine>4){gate.scale.setScalar(1);light.intensity=30;wave.visible=false;wave.rotation.x=-Math.PI/2;audio.play('portal');show('won')}
 }
 gate.children[0].rotation.z=t;gate.children[1].rotation.y=t*.7;
 stars.rotation.y=Math.sin(t*.05)*.2;rocks.forEach((m,i)=>{m.rotation.y=t*.1+i;m.rotation.x=t*.05});
 if(['menu','levels','how','settings','intro'].includes(state)){cam.position.set(Math.sin(t*.2)*5,5,9);cam.lookAt(0,0,-18)}
 else if(state=='cine'){cam.position.lerp(gate.position,dt*.6);cam.lookAt(gate.position)}
 else{cam.position.set(p.x,p.y+C.eye*p.g,p.z);cam.rotation.set(p.pitch,p.yaw,p.g>0?0:Math.PI)}
 renderer.render(scene,cam);
});
loadLevel(prog.cur);show('menu');
