import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const root = $('world');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9d7ec);
scene.fog = new THREE.FogExp2(0xb9d7ec, 0.00105);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);

const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const rand = (a,b)=>a+Math.random()*(b-a);
const mat = (color, roughness=.8, metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const mats = {
 road:mat(0x343b43), sidewalk:mat(0xa6a9a7), line:mat(0xf0f0e9), grass:mat(0x47724f),
 glass:new THREE.MeshStandardMaterial({color:0x273b58,roughness:.22,metalness:.5}),
 dark:mat(0x101521,.5,.3), white:mat(0xe6e8ed,.42,.25), tire:mat(0x111318), lamp:new THREE.MeshStandardMaterial({color:0xffe6a3,emissive:0xffbd63,emissiveIntensity:1.8})
};
const hemi = new THREE.HemisphereLight(0xc9dcff,0x293044,2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe4c2,2.5); sun.position.set(-90,140,75); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-180;sun.shadow.camera.right=180;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180; scene.add(sun);
const ambient = new THREE.AmbientLight(0x7183b8,.25);scene.add(ambient);

const world = new THREE.Group();scene.add(world);
const buildings=[];
const roadWidth=22, block=58, grid=5, citySpan=grid*block+(grid+1)*roadWidth;
function box(parent,w,h,d,material,x,y,z,cast=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
}
function makeBuilding(x,z){
 const h=rand(16,82), w=rand(20,35), d=rand(20,35);
 const palette=[0xc9c3b6,0xb7c4c8,0xd1c7b7,0x9eabb0,0xd8d5ca,0xaab7a8];
 const body=mat(palette[Math.floor(rand(0,palette.length))],.62,.18);
 const b=box(world,w,h,d,body,x,h/2,z); buildings.push({mesh:b,x,z,halfW:w/2,halfD:d/2});
 const floors=Math.floor(h/4.2);
 for(let f=1;f<floors;f++){
  const y=f*4.2;
  for(let side of [-1,1]){
   const winMat=new THREE.MeshStandardMaterial({color:0x6a9bc0,emissive:Math.random()>.48?0x284d72:0x050b18,emissiveIntensity:.7,roughness:.28,metalness:.35});
   const win=box(world,w*.72,.95,.12,winMat,x,y,z+side*(d/2+.07),false);
   const win2=box(world,.12,.95,d*.72,winMat,x+side*(w/2+.07),y,z,false);
  }
 }
 if(Math.random()>.55) box(world,w*.28,rand(2,7),d*.28,mat(0x222b3e,.45,.2),x,h+rand(1,3),z);
}
function makeTree(x,z){
 const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
 const trunk= new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,3,7),mat(0x594637));trunk.position.y=1.5;g.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(rand(2.2,3.3),8,7),mat(Math.random()>.5?0x315e50:0x3c695b));crown.position.y=4.2;crown.scale.y=1.25;crown.castShadow=true;g.add(crown);
}
function makeLamp(x,z){
 const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.17,6,7),mats.dark);pole.position.y=3;g.add(pole);
 const arm=box(g,1.4,.13,.13,mats.dark,.6,5.8,0,false);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.25,8,8),mats.lamp);bulb.position.set(1.15,5.65,0);g.add(bulb);
}
function buildCity(){
 const ground=box(world,citySpan+230,.8,citySpan+230,mat(0x263a3c),0,-.55,0,false);
 for(let i=0;i<=grid;i++){
  const p=-citySpan/2+roadWidth/2+i*(block+roadWidth);
  box(world,roadWidth,.12,citySpan,mats.road,p,.02,0,false);
  box(world,citySpan,.12,roadWidth,mats.road,0,.025,p,false);
  for(let k=-grid*2;k<=grid*2;k++){
   const q=k*block/2;
   if(Math.abs(q)<citySpan/2){
    box(world,.18,.025,4.2,mats.line,p,.1,q,false);
    box(world,4.2,.025,.18,mats.line,q,.1,p,false);
   }
  }
  for(let s of [-1,1]){
   makeLamp(p+s*13,-citySpan/2+18);makeLamp(p+s*13,citySpan/2-18);
  }
 }
 for(let ix=0;ix<grid;ix++)for(let iz=0;iz<grid;iz++){
  const cx=-citySpan/2+roadWidth+block/2+ix*(block+roadWidth);
  const cz=-citySpan/2+roadWidth+block/2+iz*(block+roadWidth);
  if(ix===0&&iz===0){
   const park=box(world,block*.9,.2,block*.9,mats.grass,cx,.06,cz,false);
   for(let n=0;n<12;n++)makeTree(cx+rand(-23,23),cz+rand(-23,23));
   continue;
  }
  if(ix===4&&iz===3){
   box(world,block*.88,.2,block*.88,mat(0x40484c),cx,.08,cz,false);
   for(let n=0;n<8;n++)box(world,3,.12,12,mats.line,cx-20+n*5,.2,cz-12,false);
   continue;
  }
  const count=rand(2,5)|0;
  for(let n=0;n<count;n++){
   const x=cx+rand(-15,15),z=cz+rand(-15,15);
   if(Math.random()>.75)makeTree(x,z);else makeBuilding(x,z);
  }
  for(let n=0;n<3;n++)makeTree(cx+rand(-25,25),cz+(n-1)*17);
 }
 // Outer skyline silhouettes
 for(let i=0;i<36;i++){const a=i/36*Math.PI*2,r=citySpan*.72,x=Math.cos(a)*r,z=Math.sin(a)*r;makeBuilding(x,z);}
 // roadside markings and decorative storefronts
 for(let i=-2;i<=2;i++){
  const x=i*(block+roadWidth);
  box(world,10,5,8,mat(0x39465b,.45,.2),x,2.6,-citySpan/2+30);
  box(world,10,5,8,mat(0x35445c,.45,.2),x,2.6,citySpan/2-30);
 }
}
buildCity();

const carDefs=[
 {id:'coupe',name:'NOVA GT',type:'SPORTWAGEN',price:0,speed:190,accel:30,handling:1.08,color:0x8c65ff},
 {id:'hyper',name:'VORTEX X',type:'SUPERCAR',price:6500,speed:270,accel:42,handling:.92,color:0xe84d6b},
 {id:'suv',name:'TITAN X7',type:'SUV',price:4200,speed:165,accel:25,handling:.82,color:0x58a7c7},
 {id:'sedan',name:'ELEGANCE S',type:'LIMOUSINE',price:2800,speed:180,accel:28,handling:1.02,color:0xd9dce6},
 {id:'electric',name:'PULSE E',type:'ELEKTRO',price:5200,speed:220,accel:48,handling:1.16,color:0x65e6c0}
];
const saveKey='cityRushSaveV1';
let save;
try{save=JSON.parse(localStorage.getItem(saveKey))||null}catch(e){save=null}
if(!save)save={cash:2500,xp:0,level:1,owned:['coupe'],selected:'coupe',distance:0,upgrades:{}};
function persist(){localStorage.setItem(saveKey,JSON.stringify(save));updateStats();}
let currentDef=carDefs.find(c=>c.id===save.selected)||carDefs[0];
function createCar(def){
 const group=new THREE.Group();
 const paint=new THREE.MeshStandardMaterial({color:def.color,metalness:.72,roughness:.24});
 box(group,2.35,.72,4.5,paint,0,.9,0);
 box(group,1.8,.72,2.05,mat(0x18263a,.22,.35),0,1.52,-.15);
 box(group,1.94,.18,1.4,paint,0,1.35,1.18);
 box(group,2.1,.18,.7,mats.dark,0,.63,-1.92);
 box(group,2.1,.16,.55,mats.white,0,.7,2.02);
 const windshield=box(group,1.62,.58,.08,mat(0x1a3148,.18,.4),0,1.58,.9);windshield.rotation.x=-.24;
 for(const x of [-1,1])for(const z of [-1.45,1.45]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.32,16),mats.tire);wheel.rotation.z=Math.PI/2;wheel.position.set(x*1.17,.48,z);wheel.castShadow=true;group.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.34,12),mat(0x9ca9bb,.3,.8));hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);group.add(hub);
 }
 const headMat=new THREE.MeshStandardMaterial({color:0xe8f5ff,emissive:0x8fcaff,emissiveIntensity:1.6});
 for(let x of [-.78,.78])box(group,.42,.18,.08,headMat,x,.95,2.27,false);
 const tailMat=new THREE.MeshStandardMaterial({color:0xff394f,emissive:0xff1730,emissiveIntensity:1.2});
 for(let x of [-.78,.78])box(group,.42,.16,.08,tailMat,x,.95,-2.27,false);
 return group;
}
let player=createCar(currentDef);world.add(player);
const carState={speed:0,heading:0,steer:0,dist:0,cameraMode:0};
player.position.set(40,0,40);
const traffic=[];
function createTraffic(){
 for(let i=0;i<20;i++){
  const def={color:[0xdddddf,0x4c86a8,0xb85c68,0x454e61][i%4]};
  const g=createCar({...def,speed:100,accel:20,handling:1});
  const axis=i%2, lane=rand(-5,5), pos=rand(-citySpan/2,citySpan/2);
  if(axis===0){g.position.set(pos,0,lane);g.rotation.y=0;}else{g.position.set(lane,0,pos);g.rotation.y=Math.PI/2;}
  world.add(g);traffic.push({mesh:g,axis,speed:rand(8,18),origin:pos});
 }
}
createTraffic();

const checkpoints=[];
function addMissionMarkers(){
 const positions=[[45,0,38],[155,0,-85],[-110,0,165],[0,0,-220],[235,0,210]];
 for(const p of positions){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.45,10,36),new THREE.MeshBasicMaterial({color:0x9d79ff}));
  ring.rotation.x=Math.PI/2;ring.position.set(p[0],1.2,p[2]);world.add(ring);checkpoints.push(ring);
 }
}
addMissionMarkers();
checkpoints.forEach(c=>c.visible=false);
const missions=[
 {id:'sprint',name:'DOWNTOWN SPRINT',desc:'Fahre durch alle 5 violetten Checkpoints.',reward:1800,xp:120,kind:'checkpoints'},
 {id:'explore',name:'CITY EXPLORER',desc:'Lege 2,5 Kilometer in der Stadt zurück.',reward:950,xp:80,kind:'distance'},
 {id:'delivery',name:'NIGHT DELIVERY',desc:'Erreiche den Park im Nordwesten der Stadt.',reward:1250,xp:100,kind:'destination'}
];
let activeMission=null,missionProgress=0,missionStartDistance=0;
function startMission(id){
 activeMission=missions.find(m=>m.id===id)||null;missionProgress=0;missionStartDistance=carState.dist;
 $('hud-mission').textContent=activeMission?activeMission.name:'Keine Mission';
 if(activeMission){showToast('MISSION GESTARTET: '+activeMission.name);if(activeMission.kind==='checkpoints')checkpoints.forEach((c,i)=>c.visible=i===0);}
 closePanel();startDriving();
}
function completeMission(){
 if(!activeMission)return;
 save.cash+=activeMission.reward;save.xp+=activeMission.xp;
 const name=activeMission.name;activeMission=null;$('hud-mission').textContent='Keine Mission';
 checkpoints.forEach(c=>c.visible=false);
 addXP(0);persist();showToast('MISSION ERFOLGREICH · +$'+activeMissionReward(name));
}
function activeMissionReward(name){const m=missions.find(x=>x.name===name);return m?m.reward:0}
function addXP(v){save.xp+=v;while(save.xp>=save.level*250){save.xp-=save.level*250;save.level++;save.cash+=500;showToast('LEVEL UP! LEVEL '+save.level+' · +$500');}persist();}
function updateStats(){
 $('hud-cash').textContent='$ '+save.cash.toLocaleString('en-US');$('hud-level').textContent=save.level;
 $('xp-bar').style.width=(save.xp/(save.level*250)*100)+'%';
 $('distance-value').innerHTML=(save.distance/1000).toFixed(1)+' <span>KM</span>';
}
updateStats();

let driving=false,paused=false,night=false,soundOn=false;
const keys={};
const touch={left:false,right:false,accelerate:false,brake:false};
function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2400);}
function switchScreen(screen){
 $('main-menu').classList.toggle('active',screen==='home');
 $('panel-screen').classList.toggle('active',!['home','drive'].includes(screen));
 if(screen!=='home'&&screen!=='drive')renderPanel(screen);
 document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('selected',b.dataset.screen===screen));
}
function startDriving(){driving=true;paused=false;$('main-menu').classList.remove('active');$('panel-screen').classList.remove('active');$('pause-screen').classList.remove('active');$('hud').classList.add('visible');}
function pauseGame(){if(!driving)return;paused=true;driving=false;$('pause-screen').classList.add('active');}
function resumeGame(){paused=false;driving=true;$('pause-screen').classList.remove('active');}
function closePanel(){ $('panel-screen').classList.remove('active'); }
function renderPanel(which){
 const titles={garage:'DEINE GARAGE',missions:'MISSIONEN',shop:'CITY SHOP',settings:'EINSTELLUNGEN'};
 $('panel-kicker').textContent=which.toUpperCase();$('panel-title').textContent=titles[which]||'CITY RUSH';
 const content=$('panel-content');content.innerHTML='';
 if(which==='garage'){
  const grid=document.createElement('div');grid.className='card-grid';
  carDefs.forEach(c=>{
   const card=document.createElement('article');card.className='game-card'+(c.id===save.selected?' car-selected':'');
   card.innerHTML='<div class="car-visual">🚘</div><h3>'+c.name+'</h3><p>'+c.type+' · Höchstgeschwindigkeit '+c.speed+' km/h</p><div class="card-meta"><span>ACC '+c.accel+'</span><span>HANDLING '+c.handling.toFixed(2)+'</span></div>';
   const b=document.createElement('button');b.className='small-btn';b.textContent=c.id===save.selected?'AUSGEWÄHLT':save.owned.includes(c.id)?'FAHRZEUG WÄHLEN':'GESPERRT';
   b.disabled=!save.owned.includes(c.id)||c.id===save.selected;b.onclick=()=>{save.selected=c.id;currentDef=c;world.remove(player);player=createCar(c);world.add(player);player.position.set(40,0,40);persist();renderPanel('garage');showToast(c.name+' AUSGEWÄHLT');};card.appendChild(b);grid.appendChild(card);
  });content.appendChild(grid);
 }else if(which==='missions'){
  const grid=document.createElement('div');grid.className='card-grid';
  missions.forEach(m=>{const c=document.createElement('article');c.className='game-card';c.innerHTML='<h3>'+m.name+'</h3><p>'+m.desc+'</p><div class="card-meta"><span>+$'+m.reward.toLocaleString()+'</span><span>+'+m.xp+' XP</span></div>';
   const b=document.createElement('button');b.className='small-btn';b.textContent=activeMission&&activeMission.id===m.id?'AKTIV':'MISSION STARTEN';b.disabled=!!activeMission;b.onclick=()=>startMission(m.id);c.appendChild(b);grid.appendChild(c);});content.appendChild(grid);
 }else if(which==='shop'){
  const grid=document.createElement('div');grid.className='card-grid';
  carDefs.filter(c=>!save.owned.includes(c.id)).forEach(c=>{const card=document.createElement('article');card.className='game-card';card.innerHTML='<div class="car-visual">🏎️</div><h3>'+c.name+'</h3><p>'+c.type+' · '+c.speed+' km/h Spitze</p><div class="card-meta"><span>KAUFPREIS</span><strong>$ '+c.price.toLocaleString()+'</strong></div>';const b=document.createElement('button');b.className='small-btn';b.textContent='KAUFEN';b.disabled=save.cash<c.price;b.onclick=()=>{if(save.cash>=c.price){save.cash-=c.price;save.owned.push(c.id);persist();renderPanel('shop');showToast(c.name+' GEKAUFT');}};card.appendChild(b);grid.appendChild(card);});
  const upgrade=document.createElement('article');upgrade.className='game-card';upgrade.innerHTML='<h3>PERFORMANCE UPGRADE</h3><p>Verbessere Beschleunigung und Höchstgeschwindigkeit deines ausgewählten Fahrzeugs.</p><div class="card-meta"><span>LEVEL '+(save.upgrades[save.selected]||0)+'/3</span><strong>$ '+(1800*(1+(save.upgrades[save.selected]||0))).toLocaleString()+'</strong></div>';
  const ub=document.createElement('button');ub.className='small-btn';ub.textContent='UPGRADE KAUFEN';ub.disabled=(save.upgrades[save.selected]||0)>=3||save.cash<1800*(1+(save.upgrades[save.selected]||0));ub.onclick=()=>{const level=save.upgrades[save.selected]||0,cost=1800*(1+level);if(save.cash>=cost&&level<3){save.cash-=cost;save.upgrades[save.selected]=level+1;persist();renderPanel('shop');showToast('UPGRADE INSTALLIERT');}};upgrade.appendChild(ub);grid.appendChild(upgrade);content.appendChild(grid);
 }else if(which==='settings'){
  const rows=[['Tag / Nacht','Wechsle die Lichtstimmung'],['Fortschritt zurücksetzen','Löscht Spielstand und Geld']];
  rows.forEach((r,i)=>{const row=document.createElement('div');row.className='settings-row';row.innerHTML='<div><strong>'+r[0]+'</strong><br><span>'+r[1]+'</span></div>';const b=document.createElement('button');b.className='small-btn';b.textContent=i===0?(night?'NACHT':'TAG'):'RESET';b.onclick=()=>{if(i===0){night=!night;setLighting();renderPanel('settings');}else if(confirm('Wirklich den gesamten CITY-RUSH-Spielstand zurücksetzen?')){localStorage.removeItem(saveKey);location.reload();}};row.appendChild(b);content.appendChild(row);});
  const info=document.createElement('p');info.className='hero-sub';info.textContent='CITY RUSH · Three.js · Lokaler Spielstand auf diesem Gerät';content.appendChild(info);
 }
}
function setLighting(){
 if(night){scene.background.set(0x111a32);scene.fog.color.set(0x111a32);scene.fog.density=.0018;hemi.intensity=.55;sun.intensity=.55;sun.color.set(0x8e9bff);ambient.intensity=.45;mats.lamp.emissiveIntensity=2.8;}
 else{scene.background.set(0xb9d7ec);scene.fog.color.set(0xb9d7ec);scene.fog.density=.00105;hemi.intensity=2.25;sun.intensity=3.0;sun.color.set(0xffe4c2);ambient.intensity=.25;mats.lamp.emissiveIntensity=.3;}
 $('weather-label').textContent=night?'NEON NIGHT':'CLEAR DAY';
}
setLighting();

document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>switchScreen(b.dataset.screen)));
$('play-btn').onclick=startDriving;$('panel-close').onclick=()=>closePanel();$('resume-btn').onclick=resumeGame;$('hud-pause').onclick=pauseGame;$('pause-home-btn').onclick=()=>{driving=false;paused=false;$('pause-screen').classList.remove('active');$('hud').classList.remove('visible');switchScreen('home');};
$('sound-btn').onclick=()=>{soundOn=!soundOn;$('sound-btn').style.color=soundOn?'#9df4d0':'#fff';showToast(soundOn?'SOUND AN':'SOUND AUS');};
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='Escape'){if(driving)pauseGame();else if(paused)resumeGame();}if(e.code==='KeyC')carState.cameraMode=(carState.cameraMode+1)%3;});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-control]').forEach(b=>{
 const k=b.dataset.control;
 const down=e=>{e.preventDefault();touch[k]=true;};const up=e=>{e.preventDefault();touch[k]=false;};
 b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);
});
function control(k1,k2){return !!(keys[k1]||keys[k2]);}
const clock=new THREE.Clock();
let lastHud=0;
function update(dt){
 if(!driving)return;
 const accel=control('KeyW','ArrowUp')||touch.accelerate;
 const brake=control('KeyS','ArrowDown')||touch.brake;
 const left=control('KeyA','ArrowLeft')||touch.left;
 const right=control('KeyD','ArrowRight')||touch.right;
 const hand=keys.Space;
 const upLevel=save.upgrades[save.selected]||0;
 const maxSpeed=currentDef.speed+upLevel*12;
 if(accel)carState.speed+=currentDef.accel*dt*(1+upLevel*.08);
 else carState.speed*=Math.pow(.985,dt*60);
 if(brake)carState.speed-=42*dt;
 if(hand)carState.speed*=Math.pow(.94,dt*60);
 carState.speed=clamp(carState.speed,-22,maxSpeed);
 const steerInput=(right?1:0)-(left?1:0);
 carState.steer=lerp(carState.steer,steerInput,.12);
 const turnFactor=clamp(Math.abs(carState.speed)/32,0,1);
 carState.heading+=carState.steer*currentDef.handling*turnFactor*dt*(carState.speed>=0?1:-1)*1.5;
 const old=player.position.clone();
 const moveX=Math.sin(carState.heading)*carState.speed*dt*.42;
 const moveZ=Math.cos(carState.heading)*carState.speed*dt*.42;
 const blocked=(x,z)=>buildings.some(b=>{
   const dx=Math.max(Math.abs(x-b.x)-b.halfW,0);
   const dz=Math.max(Math.abs(z-b.z)-b.halfD,0);
   return dx*dx+dz*dz<5.2*5.2;
  });
 if(!blocked(player.position.x+moveX,player.position.z))player.position.x+=moveX;
 else carState.speed=0;
 if(!blocked(player.position.x,player.position.z+moveZ))player.position.z+=moveZ;
 else carState.speed=0;
 player.rotation.y=carState.heading;
 // Soft boundaries keep free-roam inside the generated city footprint.
 const limit=citySpan*.68;
 player.position.x=clamp(player.position.x,-limit,limit);player.position.z=clamp(player.position.z,-limit,limit);
 const moved=old.distanceTo(player.position);carState.dist+=moved;save.distance+=moved;
 traffic.forEach(t=>{if(t.axis===0){t.mesh.position.x+=t.speed*dt;if(t.mesh.position.x>citySpan/2)t.mesh.position.x=-citySpan/2;}else{t.mesh.position.z+=t.speed*dt;if(t.mesh.position.z>citySpan/2)t.mesh.position.z=-citySpan/2;}});
 if(activeMission){
  if(activeMission.kind==='distance'&&carState.dist-missionStartDistance>=2500)completeMission();
  if(activeMission.kind==='destination'&&player.position.distanceTo(new THREE.Vector3(-citySpan*.38,0,-citySpan*.38))<20)completeMission();
  if(activeMission.kind==='checkpoints'){
   const idx=missionProgress,cp=checkpoints[idx];
   if(cp&&player.position.distanceTo(cp.position)<12){cp.visible=false;missionProgress++;if(missionProgress>=checkpoints.length)completeMission();else checkpoints[missionProgress].visible=true;showToast('CHECKPOINT '+missionProgress+'/'+checkpoints.length);}
  }
 }
 if(Math.floor(carState.dist/500)>Math.floor((carState.dist-moved)/500))addXP(10);
 const desired=new THREE.Vector3();
 if(carState.cameraMode===0)desired.set(player.position.x-Math.sin(carState.heading)*13,7.5,player.position.z-Math.cos(carState.heading)*13);
 else if(carState.cameraMode===1)desired.set(player.position.x+Math.sin(carState.heading)*1.5,2.5,player.position.z+Math.cos(carState.heading)*1.5);
 else desired.set(player.position.x,28,player.position.z-4);
 camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(player.position.x,carState.cameraMode===2?0:1.1,player.position.z);
}
function drawMap(){
 const c=$('minimap'),ctx=c.getContext('2d'),w=c.width,h=c.height;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#111b2b';ctx.fillRect(0,0,w,h);
 const scale=w/(citySpan*1.05);ctx.save();ctx.translate(w/2-player.position.x*scale,h/2-player.position.z*scale);
 ctx.fillStyle='#333e50';
 for(let i=0;i<=grid;i++){const p=-citySpan/2+roadWidth/2+i*(block+roadWidth);ctx.fillRect(p*scale-roadWidth*scale/2,-citySpan*scale/2,roadWidth*scale,citySpan*scale);ctx.fillRect(-citySpan*scale/2,p*scale-roadWidth*scale/2,citySpan*scale,roadWidth*scale);}
 ctx.fillStyle='#6b83a6';buildings.forEach(b=>ctx.fillRect(b.position.x*scale-2,b.position.z*scale-2,4,4));
 checkpoints.forEach((p,i)=>{if(p.visible){ctx.fillStyle='#a98aff';ctx.beginPath();ctx.arc(p.position.x*scale,p.position.z*scale,4,0,Math.PI*2);ctx.fill();}});
 ctx.restore();ctx.fillStyle='#72f1cf';ctx.beginPath();ctx.arc(w/2,h/2,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e7e8ff';ctx.lineWidth=2;ctx.stroke();
}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05);
 update(dt);
 if(!driving){const t=performance.now()*.00008;camera.position.lerp(new THREE.Vector3(Math.sin(t)*citySpan*.42,90,Math.cos(t)*citySpan*.42),.006);camera.lookAt(0,0,0);}
 renderer.render(scene,camera);
 if(performance.now()-lastHud>100){
  lastHud=performance.now();$('speed-value').textContent=String(Math.round(Math.abs(carState.speed))).padStart(3,'0');$('speed-bar').style.width=(Math.abs(carState.speed)/Math.max(1,currentDef.speed)*100)+'%';$('gear-label').textContent=carState.speed<0?'R':'D';$('distance-value').innerHTML=(save.distance/1000).toFixed(1)+' <span>KM</span>';drawMap();
 }
}
camera.position.set(0,95,160);camera.lookAt(0,0,0);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
$('loading').classList.add('done');setTimeout(()=>$('loading').remove(),600);
switchScreen('home');
animate();
