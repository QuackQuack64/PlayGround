import * as THREE from 'three';

const mount=document.querySelector('#game-world');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x889184);scene.fog=new THREE.FogExp2(0x889184,.021);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,150);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdce2c9,0x3d493c,2.1));
const sun=new THREE.DirectionalLight(0xffe0b0,3.2);sun.position.set(-15,28,13);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-33;sun.shadow.camera.right=33;sun.shadow.camera.top=33;sun.shadow.camera.bottom=-33;sun.shadow.bias=-.0004;scene.add(sun);
const fill=new THREE.DirectionalLight(0xa4b8c1,1.2);fill.position.set(15,12,-18);scene.add(fill);

const mat=(color,roughness=.9,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
const mats={earth:mat(0x66705a),mud:mat(0x514e40),darkMud:mat(0x3d4038),sand:mat(0x988a6c),wood:mat(0x675744),woodLight:mat(0x897353),brick:mat(0x766453),stone:mat(0x74796b),green:mat(0x5e7659),greenDark:mat(0x3c5645),khaki:mat(0xc3ad7d),cream:mat(0xd9cfb1),red:mat(0x8f5142),gold:mat(0xe9bb73,.5,{emissive:0x654118,emissiveIntensity:.65}),glow:mat(0xd7e89a,.3,{emissive:0x99bd5c,emissiveIntensity:1.4}),blue:mat(0x66798a),charcoal:mat(0x464a49),fur:mat(0x9f8769),creamfur:mat(0xd4c7a4),black:mat(0x333331),eye:mat(0x222321,.3),muzzle:mat(0xd4bda1),bullet:mat(0xf3d68c,.3,{emissive:0xf6a942,emissiveIntensity:2}),hostileBullet:mat(0xff9272,.3,{emissive:0xb33224,emissiveIntensity:1.4})};
const geo={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,12,9),cone:new THREE.ConeGeometry(.5,1,8),cylinder:new THREE.CylinderGeometry(.5,.5,1,10),capsule:new THREE.CapsuleGeometry(.38,.65,4,8),torus:new THREE.TorusGeometry(1,.12,6,18)};
function mesh(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function box(parent,m,x,y,z,sx,sy,sz,rot=0){const o=mesh(parent,geo.box,m,x,y,z,sx,sy,sz);o.rotation.y=rot;return o;}
function cylinder(parent,m,x,y,z,rt,rb,h,n=9){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}

mesh(scene,geo.box,mats.earth,0,-.42,0,54,.8,50).receiveShadow=true;box(scene,mats.mud,0,-.08,0,53,.16,49);
box(scene,mat(0x8a8068),1,.015,-1,10,.05,39,-.16);box(scene,mat(0x817761),10,.02,-9,23,.06,6,-.08);box(scene,mats.darkMud,2,-.02,-7,44,.18,2.4,-.08);
for(let x=-19;x<=23;x+=1.7){box(scene,mats.sand,x,.1,-8.35,1.35,.48,.55);box(scene,mats.sand,x,.1,-5.65,1.35,.48,.55);}for(let z=-8.7;z<-5.4;z+=.46)box(scene,mats.woodLight,10.5,.38,z,4.1,.18,.4);

const obstacles=[];
function hedge(x,z,w,d){box(scene,mat(0x4e6047),x,.52,z,w,1.05,d);for(let i=0;i<Math.floor(w*2);i++)mesh(scene,geo.sphere,mat(i%2?0x647355:0x596a4d),x+(Math.random()-.5)*w,.7+Math.random()*.3,z+(Math.random()-.5)*d,.48,.38,.42);obstacles.push([x,z,w,d]);}
hedge(-13,9,12,1.2);hedge(13,8,10,1.15);hedge(-12,-1,9,1.2);hedge(19,-1,8,1.3);hedge(-19,-12,7,1.2);hedge(3,-17,11,1.1);
function ruin(x,z,w,d){box(scene,mats.brick,x,.9,z,w,1.8,d);box(scene,mats.darkMud,x,1.82,z,w+.15,.16,d+.15);obstacles.push([x,z,w,d]);}
ruin(-20,4,4.6,4);ruin(22,12,4.5,4.3);ruin(-23,-19,4,3);ruin(17,-20,3.5,3.2);
const coverSpots=[[-5,12],[7,12],[-7,3],[7,1],[-2,-3],[15,-4],[-9,-12],[11,-14],[-17,-5],[20,4]];
for(const [x,z] of coverSpots){box(scene,mats.wood,x,.45,z,1.45,.9,1.1,Math.random()*.4);box(scene,mats.woodLight,x,.92,z,1.5,.09,1.15);obstacles.push([x,z,1.6,1.25]);}
for(let i=0;i<27;i++){const x=(Math.random()-.5)*48,z=(Math.random()-.5)*43;if(Math.abs(z+7)<2.1)continue;const r=.35+Math.random()*.7;mesh(scene,geo.torus,mats.darkMud,x,.005,z,r,.22,r);mesh(scene,geo.sphere,mat(0x57584a),x,-.04,z,r*.82,.09,r*.82);}
for(let i=0;i<180;i++){const x=(Math.random()-.5)*52,z=(Math.random()-.5)*47;if(Math.abs(z+7)<2.1)continue;const r=.07+Math.random()*0.05;mesh(scene,geo.cone,mat(i%2?0x8c916c:0x777f5c),x,.08,z,r,.25,r);}

// Ruined watchtower and cart give the level readable landmarks.
const tower=new THREE.Group();tower.position.set(-25,-.1,-21);tower.rotation.y=.2;scene.add(tower);for(const x of [-1.7,1.7])for(const z of [-1.7,1.7])cylinder(tower,mats.woodLight,x,2,z,.09,.11,4,7);box(tower,mats.wood,0,3.8,0,4.2,.25,4.2);box(tower,mats.wood,0,4.55,0,3.2,.18,3.2);
const cart=new THREE.Group();cart.position.set(-7,0,15);cart.rotation.y=-.35;scene.add(cart);box(cart,mats.wood,0,.63,0,2.1,.32,1.2);for(const x of [-.82,.82]){const wheel=mesh(cart,geo.torus,mats.charcoal,x,.35,0,.48,.09,.48);wheel.rotation.y=Math.PI/2;}box(cart,mats.woodLight,-1.35,.25,-.18,1.2,.12,.16,-.12);

function makeDog(skin='field'){
 const g=new THREE.Group();const tunics={field:0x667d5b,desert:0xb88a5c,night:0x35485a};const helmets={field:0x52624c,desert:0x9a7652,night:0x26394a};const accents={field:0xc5b991,desert:0xd7c18a,night:0x73aaa6};
 box(g,mat(tunics[skin]),0,1.02,0,.86,1.12,.62);box(g,mat(accents[skin]),0,1.02,-.34,.58,.16,.05);mesh(g,geo.capsule,mats.creamfur,0,1.95,-.03,.52,.62,.48);mesh(g,geo.sphere,mats.creamfur,-.38,1.85,.05,.22,.38,.22).rotation.z=.22;mesh(g,geo.sphere,mats.creamfur,.38,1.85,.05,.22,.38,.22).rotation.z=-.22;
 mesh(g,geo.sphere,mats.muzzle,0,1.78,-.48,.28,.19,.25);mesh(g,geo.sphere,mats.black,0,1.84,-.71,.08,.065,.06);mesh(g,geo.sphere,mats.creamfur,-.17,2.03,-.49,.08,.08,.08);mesh(g,geo.sphere,mats.creamfur,.17,2.03,-.49,.08,.08,.08);
 mesh(g,geo.sphere,mat(helmets[skin]),0,2.48,-.04,.62,.22,.58);box(g,mat(helmets[skin]),0,2.33,-.5,.9,.09,.34);box(g,mats.woodLight,-.52,.45,-.02,.2,.9,.23);box(g,mats.woodLight,.52,.45,-.02,.2,.9,.23);box(g,mats.woodLight,-.28,.35,.5,.18,.7,.18);box(g,mats.woodLight,.28,.35,.5,.18,.7,.18);
 mesh(g,geo.cylinder,mats.woodLight,.66,.78,-.12,.09,.09,.78,8).rotation.z=-.12;box(g,mats.woodLight,.76,.78,-.55,.12,.12,.75);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}

function makeCat(){const g=new THREE.Group();box(g,mats.charcoal,0,1.02,0,.85,1.05,.62);mesh(g,geo.capsule,mats.creamfur,0,1.95,0,.46,.58,.44);for(const x of [-.28,.28]){const ear=mesh(g,geo.cone,mats.creamfur,x,2.38,-.02,.18,.46,.18);ear.rotation.z=x>0?-0.18:.18;}mesh(g,geo.sphere,mats.muzzle,0,1.82,-.43,.28,.16,.21);mesh(g,geo.sphere,mats.black,0,1.89,-.61,.07,.06,.05);mesh(g,geo.sphere,mat(0x3b463d),0,2.36,-.02,.58,.15,.5);box(g,mat(0x3b463d),-.44,.45,-.02,.2,.82,.22);box(g,mat(0x3b463d),.44,.45,-.02,.2,.82,.22);mesh(g,geo.cylinder,mats.charcoal,.55,.83,-.1,.09,.09,.7,8);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;}

let selectedSkin='field';document.querySelectorAll('.skin-option').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.skin-option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');selectedSkin=b.dataset.skin;}));
let player=makeDog(selectedSkin);scene.add(player);player.position.set(-21,0,18);
const flare=new THREE.Group();flare.position.set(21,0,18);scene.add(flare);cylinder(flare,mats.wood,0,.75,0,.14,.18,1.5,8);mesh(flare,geo.sphere,mats.gold,0,1.7,0,.55,.8,.55);mesh(flare,geo.cylinder,mats.red,0,1.82,.46,.7,.7,.13,12);mesh(flare,geo.sphere,mats.glow,0,2.45,0,.32,.32,.32);const beaconLight=new THREE.PointLight(0xcddf87,3,9);beaconLight.position.set(0,2,0);flare.add(beaconLight);

const pickupPositions=[[-17,-16],[4,-12],[16,2]];let dispatches=[];
function spawnDispatches(){dispatches.forEach(d=>scene.remove(d));dispatches=[];pickupPositions.forEach(([x,z])=>{const g=new THREE.Group();g.position.set(x,.1,z);box(g,mats.cream,0,.42,0,.62,.12,.42);box(g,mats.wood,0,.48,.02,.38,.025,.18);g.userData.baseY=.1;scene.add(g);dispatches.push(g);});}
spawnDispatches();

const enemyPositions=[[-12,-15],[12,-15],[16,-9],[-8,5],[20,9],[-18,-2],[5,15]];
let enemies=[];function spawnEnemies(){enemies.forEach(e=>scene.remove(e));enemies=[];enemyPositions.forEach(([x,z],i)=>{const g=makeCat();g.position.set(x,0,z);g.userData={origin:new THREE.Vector3(x,0,z),phase:i*.8,home:new THREE.Vector3(x,0,z),health:2,alert:false,shoot:Math.random()*2};scene.add(g);enemies.push(g);});}spawnEnemies();

let running=false,won=false,health=100,carried=0,decoys=0,startTime=0,elapsed=0,lastShot=0;const keys={};const bullets=[],enemyBullets=[],decoy={group:null,ttl:0};
const $=s=>document.querySelector(s);const startOverlay=$('#start-overlay'),endOverlay=$('#end-overlay');
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),1800);} 
function updateHUD(){const p=$('#dispatch-count');p.textContent=`${carried} / 3`;$('#progress-fill').style.width=`${carried/3*100}%`;$('#health-number').textContent=Math.max(0,Math.ceil(health));$('#health-fill').style.width=`${health}%`;$('#health-label').textContent=health>70?'FIT TO FIGHT':health>35?'WOUNDED':'CRITICAL';$('.health-panel').classList.toggle('hurt',health<35);}
function hitHealth(amount){health=Math.max(0,health-amount);updateHUD();if(health<=0)finish(false);}

function hasObstacle(x,z,r=.7){if(x<-26||x>26||z<-23||z>23)return true;for(const [ox,oz,w,d] of obstacles)if(Math.abs(x-ox)<w/2+r&&Math.abs(z-oz)<d/2+r)return true;return false;}
function fireFriendly(){const now=performance.now()/1000;if(now-lastShot<.32)return;lastShot=now;const dir=new THREE.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));const g=mesh(scene,geo.sphere,mats.bullet,player.position.x,1.15,player.position.z,.12,.12,.12);g.userData={vel:dir.multiplyScalar(14),life:1.8};bullets.push(g);}
function fireHostile(e){const dir=new THREE.Vector3().subVectors(player.position,e.position).setY(0).normalize();const g=mesh(scene,geo.sphere,mats.hostileBullet,e.position.x,1.45,e.position.z,.12,.12,.12);g.userData={vel:dir.multiplyScalar(7),life:2.2};enemyBullets.push(g);}
function placeDecoy(){if(!running||decoys>=3&&decoy.ttl>0)return;decoys++;if(decoy.group)scene.remove(decoy.group);const g=new THREE.Group();g.position.copy(player.position);g.position.y=.18;const bun=mesh(g,geo.capsule,mat(0xb66f3c),0,.1,0,.18,.12,.55);bun.rotation.z=Math.PI/2;scene.add(g);decoy.group=g;decoy.ttl=7;toast('SAUSAGE DECOY DEPLOYED');$('#result-decoys').textContent=decoys;}

function resetGame(){health=100;carried=0;decoys=0;won=false;elapsed=0;startTime=performance.now();player.position.set(-21,0,18);player.rotation.y=0;spawnDispatches();spawnEnemies();bullets.splice(0).forEach(b=>scene.remove(b));enemyBullets.splice(0).forEach(b=>scene.remove(b));if(decoy.group)scene.remove(decoy.group);decoy.group=null;decoy.ttl=0;updateHUD();endOverlay.classList.add('hidden');running=true;}
function finish(win){if(!running)return;running=false;won=win;const stamp=$('#end-stamp'),k=$('#end-kicker'),title=$('#end-title'),copy=$('#end-copy'),icon=$('#end-icon');if(win){stamp.textContent='MISSION SUCCESS';k.textContent='DISPATCH DELIVERED';title.innerHTML='Well played,<br><em>good dog.</em>';copy.textContent='Every message made it home. The squad is already celebrating.';icon.textContent='🏁';}else{stamp.textContent='MISSION FAILED';k.textContent='RETURN TO COVER';title.innerHTML='Head back to the<br><em>field, soldier.</em>';copy.textContent='The patrol got the better of you. Try another route and use the sausage decoy.';icon.textContent='✚';}$('#result-dispatches').textContent=`${carried} / 3`;const s=Math.floor(elapsed);$('#result-time').textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;$('#result-decoys').textContent=decoys;endOverlay.classList.remove('hidden');}

let deployed=false;

function deploySoldier(){
  if(deployed) return;

  scene.remove(player);

  player=makeDog(selectedSkin);
  player.position.set(-21,0,18);
  player.rotation.set(0,0,0);
  scene.add(player);

  deployed=true;
  startOverlay.classList.add('hidden');
  startOverlay.setAttribute('aria-hidden','true');
  resetGame();
  toast(`DEPLOYED · ${selectedSkin.toUpperCase()} KIT`);
}

const startButton=$('#start-button');
startButton.addEventListener('click',deploySoldier);

window.addEventListener('keydown',e=>{
  keys[e.code]=true;

  if(e.code==='Enter' && !deployed && !startOverlay.classList.contains('hidden')){
    e.preventDefault();
    deploySoldier();
  }

  if(e.code==='KeyE') placeDecoy();
  if(e.code==='Space'){
    e.preventDefault();
    fireFriendly();
  }
});

$('#restart-button').addEventListener('click',()=>resetGame());window.addEventListener('keyup',e=>{keys[e.code]=false;});window.addEventListener('mousedown',e=>{if(running&&!e.target.closest('button'))fireFriendly();});
$('#fire-touch').addEventListener('pointerdown',e=>{e.preventDefault();fireFriendly();});$('#decoy-touch').addEventListener('pointerdown',e=>{e.preventDefault();placeDecoy();});document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();keys['mobile-'+b.dataset.dir]=true;}));document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('pointerup',()=>{keys['mobile-'+b.dataset.dir]=false;}));document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('pointercancel',()=>{keys['mobile-'+b.dataset.dir]=false;}));

const mini=$('#mini-map'),ctx=mini.getContext('2d');
function drawMini(){ctx.clearRect(0,0,150,112);ctx.fillStyle='#2d3a33';ctx.fillRect(0,0,150,112);ctx.strokeStyle='rgba(220,220,180,.12)';ctx.lineWidth=1;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(i*30,0);ctx.lineTo(i*30,112);ctx.stroke();}ctx.fillStyle='#b8bc80';ctx.fillRect(96,50,54,12);dispatches.forEach(d=>{ctx.fillStyle='#dccf91';ctx.beginPath();ctx.arc(75+d.position.x*2.25,56+d.position.z*1.7,3,0,Math.PI*2);ctx.fill();});enemies.forEach(e=>{ctx.fillStyle='#9e5e4e';ctx.beginPath();ctx.arc(75+e.position.x*2.25,56+e.position.z*1.7,2.5,0,Math.PI*2);ctx.fill();});ctx.fillStyle='#dce9ad';ctx.beginPath();ctx.arc(75+player.position.x*2.25,56+player.position.z*1.7,4,0,Math.PI*2);ctx.fill();}

const clock=new THREE.Clock();let mouseDown=false;
function update(dt,t){if(running){elapsed=(performance.now()-startTime)/1000;let dx=0,dz=0;if(keys.KeyW||keys.mobile-up)dz-=1;if(keys.KeyS||keys.mobile-down)dz+=1;if(keys.KeyA||keys.mobile-left)dx-=1;if(keys.KeyD||keys.mobile-right)dx+=1;if(dx||dz){const len=Math.hypot(dx,dz);dx/=len;dz/=len;const nx=player.position.x+dx*7*dt,nz=player.position.z+dz*7*dt;if(!hasObstacle(nx,player.position.z))player.position.x=nx;if(!hasObstacle(player.position.x,nz))player.position.z=nz;player.rotation.y=Math.atan2(dx,dz);player.position.y=Math.sin(t*11)*.025;}}
 dispatches=dispatches.filter(d=>{d.rotation.y+=dt*.7;d.position.y=.1+Math.sin(t*2+d.position.x)*.12;if(running&&d.position.distanceTo(player.position)<1.35){scene.remove(d);carried++;toast(`DISPATCH SECURED · ${carried}/3`);updateHUD();return false;}return true;});
 if(running&&flare.position.distanceTo(player.position)<2.2&&carried===3)finish(true);
 let alertCount=0;for(const e of enemies){const toP=new THREE.Vector3().subVectors(player.position,e.position).setY(0);const dist=toP.length();let target=e.userData.home;if(decoy.group&&decoy.ttl>0)target=decoy.group.position;else if(dist<12){e.userData.alert=true;target=player.position;}else if(dist>16)e.userData.alert=false;if(e.userData.alert||decoy.ttl>0)alertCount++;if(decoy.group&&decoy.ttl>0&&dist<15)target=decoy.group.position;if(dist<13&&!decoy.group){e.rotation.y=Math.atan2(toP.x,toP.z);e.userData.shoot-=dt;if(e.userData.shoot<=0){fireHostile(e);e.userData.shoot=.8+Math.random();}}if(running&&(target.distanceTo(e.position)>1.2)){const dir=new THREE.Vector3().subVectors(target,e.position).setY(0).normalize();const nx=e.position.x+dir.x*1.55*dt,nz=e.position.z+dir.z*1.55*dt;if(!hasObstacle(nx,e.position.z))e.position.x=nx;if(!hasObstacle(e.position.x,nz))e.position.z=nz;e.rotation.y=Math.atan2(dir.x,dir.z);}e.position.y=Math.abs(Math.sin(t*3+e.userData.phase))*0.03;}
 $('#threat-label').textContent=alertCount?'PATROL ALERT':'SEARCHING';
 if(decoy.group){decoy.ttl-=dt;if(decoy.ttl<=0){scene.remove(decoy.group);decoy.group=null;}}
 for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.position.addScaledVector(b.userData.vel,dt);b.userData.life-=dt;let remove=b.userData.life<=0||hasObstacle(b.position.x,b.position.z,.05);for(let j=enemies.length-1;j>=0&&!remove;j--){if(b.position.distanceTo(enemies[j].position)<.85){enemies[j].userData.health--;remove=true;if(enemies[j].userData.health<=0){scene.remove(enemies[j]);enemies.splice(j,1);toast('PATROL OUT OF ACTION');}}}if(remove){scene.remove(b);bullets.splice(i,1);}}
 for(let i=enemyBullets.length-1;i>=0;i--){const b=enemyBullets[i];b.position.addScaledVector(b.userData.vel,dt);b.userData.life-=dt;let remove=b.userData.life<=0||hasObstacle(b.position.x,b.position.z,.05);if(b.position.distanceTo(player.position)<.75){remove=true;hitHealth(12);}if(remove){scene.remove(b);enemyBullets.splice(i,1);}}
 const bearing=Math.atan2(flare.position.x-player.position.x,flare.position.z-player.position.z)-player.rotation.y;$('#compass-arrow').style.transform=`rotate(${bearing}rad)`;$('#bearing-label').textContent=carried===3?'RETURN TO FLARE':`${3-carried} DISPATCH${3-carried===1?'':'ES'} LEFT`;drawMini();
}

function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;update(dt,t);const target=player.position.clone().add(new THREE.Vector3(0,7,10));camera.position.lerp(target,.075);camera.lookAt(player.position.x,1.1,player.position.z-1);renderer.render(scene,camera);}animate();

function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}window.addEventListener('resize',resize);
setTimeout(()=>{const loading=$('#loading');if(loading)loading.classList.add('hidden');},500);
updateHUD();