import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const host = document.querySelector('#game-view');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#34434e');
scene.fog = new THREE.Fog('#34434e', 28, 58);
const camera = new THREE.OrthographicCamera(-15, 15, 12, -12, 0.1, 100);
camera.position.set(0, 23, 20);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdce8e5, 0x39434c, 2.1));
const moon = new THREE.DirectionalLight(0xd7e7ff, 3.2);
moon.position.set(-8, 18, 10); moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -17; moon.shadow.camera.right = 17; moon.shadow.camera.top = 15; moon.shadow.camera.bottom = -15;
scene.add(moon);
const warm = new THREE.PointLight(0xffc879, 75, 17, 2); warm.position.set(8, 5, -5); scene.add(warm);

const mat = (color, roughness=0.85, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const materials = {
  floor: mat('#52636a'), tile: mat('#6c7775'), darkTile: mat('#4a5b62'), line: mat('#938f7b'),
  roof: mat('#35424b'), wood: mat('#765d48'), woodLight: mat('#a17c56'), leaf: mat('#607d69'), leaf2: mat('#819478'),
  cream: mat('#e7d9b8'), gold: mat('#e5b66f', .48), fish: mat('#f6a75e', .4), cat: mat('#d89461'), catCream: mat('#f2d2a8'),
  dog1: mat('#a97753'), dog2: mat('#798d91'), dog3: mat('#c6b994'), dark: mat('#293744'), eye: mat('#15242b'),
  crate: mat('#916c49'), shadow: new THREE.MeshBasicMaterial({color:'#355467', transparent:true, opacity:.5, depthWrite:false}),
  glow: new THREE.MeshBasicMaterial({color:'#ffe0a3', transparent:true, opacity:.3, depthWrite:false}),
};
function box(parent, x,y,z, sx,sy,sz, material, cast=true, receive=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m}
function sphere(parent,x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,x,y,z,rt,rb,h,material,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cone(parent,x,y,z,r,h,material,segments=10){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}

// A raised, tiled market rooftop.
box(scene,0,-.48,0,27,.9,19,materials.roof);
const ground=box(scene,0,0,0,26.4,.16,18.4,materials.floor,false,true); ground.position.y=.02;
for(let x=-12;x<=12;x+=2){for(let z=-8;z<=8;z+=2){if((Math.floor((x+12)/2)+Math.floor((z+8)/2))%2===0){let t=box(scene,x,.108,z,1.96,.025,1.96,materials.tile,false,true);t.material=materials.tile}}}
// Perimeter parapets, corner posts and a little city skyline beyond the play area.
for(let x=-13.1;x<=13.1;x+=1.25){box(scene,x,.28,-9.25,1.15,.56,.52,materials.darkTile);box(scene,x,.28,9.25,1.15,.56,.52,materials.darkTile)}
for(let z=-8.7;z<=8.7;z+=1.25){box(scene,-13.25,.28,z,.52,.56,1.15,materials.darkTile);box(scene,13.25,.28,z,.52,.56,1.15,materials.darkTile)}
for(let i=0;i<18;i++){
 const x=-21+(i%9)*5.2, z=-15-Math.floor(i/9)*2.3, h=2.5+(i*7%6);
 const b=box(scene,x,h/2-1,z,3.4,h,2.4,mat(i%3?'#293744':'#39434a'),false,false);
 for(let j=0;j<3;j++){box(scene,x-1+j, h/2-1,z+1.22,.33,.42,.05,mat('#d8bb7b'),false,false).material.transparent=true;b.updateMatrix()}
}
// String lights draped across the back of the bazaar.
for(let x=-10;x<=10;x+=2){cylinder(scene,x,4.1,-6.3,.04,.04,1,materials.gold);sphere(scene,x,3.62,-6.3,.12,.17,.12,materials.gold)}
// Rooftop stall with awning and produce crates.
box(scene,7.7,.8,-5.7,5.1,.24,2.3,materials.wood);
for(let x=5.5;x<=9.9;x+=4.4)for(let z=-6.4;z<=-5;z+=1.4)box(scene,x,1.8,z,.16,2.1,.16,materials.woodLight);
const awning=box(scene,7.7,2.75,-5.7,5.5,.22,2.5,mat('#a8614b'));
for(let x=5.4;x<10.2;x+=.72)box(scene,x,2.6,-5.7,.36,.32,2.51,x%2>0?mat('#dec38d'):mat('#a8614b'));
// Warm market lanterns.
for(const [x,z] of [[5.4,-4.2],[10,-4.2],[-7,-5.5]]){box(scene,x,2.1,z,.28,.36,.28,materials.gold);const l=new THREE.PointLight(0xffb865,35,7);l.position.set(x,2,z);scene.add(l)}
// Shadow awnings create safe charging pools: pounce recharges only while within these circles.
const shadowZones=[[-8,1.2,2.25],[2.4,5.1,2.05],[9,2.3,1.75],[-2,-3.6,1.8]];
for(const [x,z,r] of shadowZones){
 const patch=new THREE.Mesh(new THREE.CircleGeometry(r,32),materials.shadow);patch.rotation.x=-Math.PI/2;patch.position.set(x,.115,z);scene.add(patch);
 const ring=new THREE.Mesh(new THREE.RingGeometry(r-.07,r+.02,40),new THREE.MeshBasicMaterial({color:'#8fc7c4',transparent:true,opacity:.35,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.13,z);scene.add(ring);
 // soft-looking market shade umbrella
 cylinder(scene,x,1.5,z,.08,.09,2.8,materials.woodLight);
 const canopy=new THREE.Mesh(new THREE.ConeGeometry(r*.95,.65,8),mat('#526f76'));canopy.position.set(x,2.9,z);canopy.rotation.y=Math.PI/8;canopy.castShadow=true;scene.add(canopy);
}
// Scatter props and solid crate obstacles.
const obstacles=[];
function addObstacle(x,z,sx,sz,kind='crate'){
 if(kind==='crate'){
  box(scene,x,.48,z,sx,.92,sz,materials.crate);box(scene,x,.96,z,sx+.05,.08,sz+.05,materials.woodLight);
  box(scene,x,.49,z,sx+.03,.05,.06,materials.woodLight);box(scene,x,.49,z,.06,.05,sz+.03,materials.woodLight);
 } else {
  cylinder(scene,x,.55,z,.16,.24,1.1,materials.woodLight);
  const plant=sphere(scene,x,.95,z,.65,.5,.6,kind==='bush'?materials.leaf:materials.leaf2);plant.position.y=1.08;
  sphere(scene,x-.34,1.1,z+.05,.34,.35,.34,materials.leaf);
 }
 obstacles.push({x,z,rx:sx/2+.48,rz:sz/2+.48});
}
addObstacle(-4.8,2.4,1.35,1.2);addObstacle(4.6,1.6,1.25,1.2);addObstacle(-1.2,-1.6,1.1,1.1);addObstacle(7,-1.9,1.3,1.1);
addObstacle(-10,-4.6,.8,.8,'bush');addObstacle(11,5,.9,.8,'bush');addObstacle(-5,-6,.8,.8,'bush');addObstacle(2,-6.2,.9,.8,'bush');
// Decorated rooftop edge pots.
for(const [x,z] of [[-11,6],[-8,-7],[5,7],[11,-7],[-11,-1],[11,0]]){cylinder(scene,x,.3,z,.35,.43,.6,materials.wood);sphere(scene,x,.7,z,.47,.48,.45,materials.leaf2)}
// Glowing moon gate at the far end of the rooftop.
const gate=new THREE.Group();gate.position.set(0,.1,-7.6);scene.add(gate);
for(const x of [-1.2,1.2])box(gate,x,1.35,0,.22,2.7,.24,materials.gold);
const lintel=box(gate,0,2.68,0,2.65,.25,.3,materials.gold);
const gateGlow=new THREE.Mesh(new THREE.TorusGeometry(1.05,.055,8,40),new THREE.MeshBasicMaterial({color:'#edc576'}));gateGlow.position.set(0,1.35,.18);gate.add(gateGlow);
const gateDisc=new THREE.Mesh(new THREE.CircleGeometry(.9,32),new THREE.MeshBasicMaterial({color:'#eabf73',transparent:true,opacity:.12,side:THREE.DoubleSide}));gateDisc.position.set(0,1.35,.11);gate.add(gateDisc);
const gateLight=new THREE.PointLight(0xf3c579,0,6);gateLight.position.set(0,2,-7.2);scene.add(gateLight);

function makeAnimal(type,color){
 const group=new THREE.Group(); const isCat=type==='cat'; const coat=mat(color), lighter=isCat?materials.catCream:mat('#e0d4bc');
 sphere(group,0,.52,0,isCat?.49:.56,isCat?.38:.4,isCat?.58:.65,coat);
 sphere(group,0,.78,-.34,isCat?.36:.4,isCat?.38:.38,coat);
 if(isCat){
  for(const x of [-.23,.23]){const ear=cone(group,x,1.18,-.39,.17,.45,coat);ear.rotation.z=x<0?.19:-.19;const inner=cone(group,x,1.17,-.36,.085,.28,materials.catCream);inner.rotation.z=x<0?.19:-.19}
  sphere(group,0,.69,-.7,.12,.085,.04,mat('#ad725f'));
  const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,.48,.48),new THREE.Vector3(.28,.78,.8),new THREE.Vector3(.56,.7,1.03),new THREE.Vector3(.61,.45,1.1)]),16,.095,8,false),coat);tail.castShadow=true;group.add(tail);group.userData.tail=tail;
 } else {
  sphere(group,0,.74,-.66,.22,.22,.3,coat);
  for(const x of [-.3,.3]){sphere(group,x,1,-.4,.14,.19,.13,coat);sphere(group,x,.99,-.5,.075,.11,.04,mat('#cb8a7b'))}
  sphere(group,0,.62,-.91,.17,.11,.16,lighter);
 }
 for(const x of [-.17,.17]){sphere(group,x,.82,-.67,.065,.07,.035,materials.eye);sphere(group,x-.018,.85,-.7,.018,.02,.012,mat('#fff4cf'))}
 for(const x of [-.31,.31])for(const z of [-.24,.3])sphere(group,x,.25,z,.13,.29,.14,coat);
 if(!isCat){const collar=cylinder(group,0,.68,-.36,.275,.275,.09,materials.gold);collar.rotation.x=Math.PI/2;}
 group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(group);return group;
}
const player=makeAnimal('cat','#d89461');player.position.set(-10,0,6.8);player.rotation.y=Math.PI;
// Fish charms, deliberately placed along a winding route through shadow and open lanes.
const fishSpots=[[-7,5],[-3,4],[1,6],[5,4],[10,1],[7,-3],[3,-4],[-2,-5],[-8,-2],[-10,2]];
const fishItems=[];
for(let i=0;i<fishSpots.length;i++){
 const [x,z]=fishSpots[i],g=new THREE.Group();g.position.set(x,.75,z);scene.add(g);
 const body=sphere(g,0,0,0,.34,.17,.13,materials.fish);body.rotation.z=-.12;
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.18,.27,3),materials.gold);tail.rotation.z=-Math.PI/2;tail.position.x=-.37;g.add(tail);
 sphere(g,.13,.045,-.115,.035,.035,.025,materials.eye);
 const aura=new THREE.Mesh(new THREE.CircleGeometry(.42,20),new THREE.MeshBasicMaterial({color:'#e8b967',transparent:true,opacity:.12,side:THREE.DoubleSide}));aura.rotation.x=-Math.PI/2;aura.position.y=-.48;g.add(aura);
 fishItems.push({group:g,x,z,got:false,phase:i*.8});
}
// Three suspicious dogs follow small patrol loops, then investigate loud pounces.
const dogDefs=[{x:1,z:1,route:[[1,1],[5,1],[5,5],[1,5]],color:'#a97753'},{x:-6,z:-2,route:[[-6,-2],[-2,-2],[-2,-5],[-6,-5]],color:'#798d91'},{x:8,z:5,route:[[8,5],[11,5],[11,2],[8,2]],color:'#c6b994'}];
const dogs=dogDefs.map((d,i)=>{const g=makeAnimal('dog',d.color);g.position.set(d.x,0,d.z);const bubble=new THREE.Mesh(new THREE.RingGeometry(1.85,1.95,40),new THREE.MeshBasicMaterial({color:'#e78169',transparent:true,opacity:.07,side:THREE.DoubleSide}));bubble.rotation.x=-Math.PI/2;bubble.position.y=.13;g.add(bubble);return {group:g,route:d.route,target:1,speed:1.25+i*.11,state:'patrol',stun:0,alert:0,ring:bubble};});
// Background rooftop details: vents and tiny crates.
for(const [x,z] of [[-9,0],[4,-7],[11,-4],[-3,7]]){box(scene,x,.4,z,.8,.7,.65,materials.darkTile);box(scene,x,.79,z,.88,.12,.72,materials.woodLight)}

const state={started:false,paused:false,over:false,fish:0,lives:3,power:100,pouncing:0,pounceVector:new THREE.Vector3(),invulnerable:0,keys:{},sound:true,lastTime:0};
const el={overlay:document.querySelector('#overlay'),title:document.querySelector('#overlay-title'),copy:document.querySelector('#overlay-copy'),play:document.querySelector('#play-btn'),count:document.querySelector('#fish-count'),pips:[...document.querySelectorAll('#fish-pips i')],meter:document.querySelector('#meter-fill'),powerState:document.querySelector('#power-state'),powerHint:document.querySelector('#power-hint'),alert:document.querySelector('#alert-pill'),alertText:document.querySelector('#alert-text'),toast:document.querySelector('#toast'),objective:document.querySelector('#objective-toast'),pause:document.querySelector('#pause-btn'),sound:document.querySelector('#sound-btn')};
let audioCtx=null;
function beep(freq=520,duration=.1,type='sine',volume=.05){if(!state.sound)return;try{audioCtx??=new AudioContext();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(volume,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+duration)}catch{}}
function notify(text){el.toast.textContent=text;el.toast.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.toast.classList.remove('show'),1400)}
function startGame(){state.started=true;state.paused=false;state.over=false;el.overlay.classList.add('hidden');if(audioCtx?.state==='suspended')audioCtx.resume();}
function endGame(win){state.over=true;state.started=false;el.title.innerHTML=win?'Moon feast,<br><em>secured.</em>':'The dogs got<br><em>the upper paw.</em>';el.copy.textContent=win?'You slipped past the pack, pocketed the fish and vanished through the moon gate. A legendary rooftop run.':'The pack caught your scent. Take a breath, find the shadow pools, and try the heist again.';el.play.innerHTML=win?'RUN IT BACK <span>↗</span>':'TRY AGAIN <span>↗</span>';el.overlay.classList.remove('hidden');}
function resetGame(){state.fish=0;state.lives=3;state.power=100;state.pouncing=0;state.invulnerable=0;player.position.set(-10,0,6.8);player.rotation.y=Math.PI;fishItems.forEach(f=>{f.got=false;f.group.visible=true});dogs.forEach((d,i)=>{d.group.position.set(d.route[0][0],0,d.route[0][1]);d.target=1;d.state='patrol';d.stun=0;d.alert=0});updateHud();startGame()}
function updateHud(){el.count.textContent=state.fish;el.pips.forEach((p,i)=>p.classList.toggle('filled',i<state.fish));el.meter.style.width=`${state.power}%`;el.powerState.textContent=state.power>=99?'READY':state.power>0?'CHARGED':'EMPTY';el.powerState.style.color=state.power>0?'#a8d3bd':'#da9e80';el.powerHint.textContent=state.power>=99?'Press SPACE to shadow pounce':'Recharge in a blue shadow patch';}
function pounce(){if(!state.started||state.paused||state.power<99||state.pouncing>0)return;let dx=(state.keys.d?1:0)-(state.keys.a?1:0),dz=(state.keys.s?1:0)-(state.keys.w?1:0);if(!dx&&!dz){dx=-Math.sin(player.rotation.y);dz=-Math.cos(player.rotation.y)}const v=new THREE.Vector3(dx,0,dz).normalize();state.pounceVector.copy(v);state.pouncing=.42;state.power=0;dogs.forEach(d=>{if(d.group.position.distanceTo(player.position)<8){d.state='chase';d.alert=4}});beep(240,.16,'sawtooth',.035);updateHud()}
function approachObstacle(pos, next){for(const o of obstacles){const dx=next.x-o.x,dz=next.z-o.z;if(Math.abs(dx)<o.rx&&Math.abs(dz)<o.rz){if(Math.abs(dx/o.rx)>Math.abs(dz/o.rz))next.x=pos.x;else next.z=pos.z}}}
function inShadow(x,z){return shadowZones.some(([sx,sz,r])=>(x-sx)**2+(z-sz)**2<r*r)}
function movePlayer(dt){
 if(state.invulnerable>0)state.invulnerable-=dt;
 if(state.pouncing>0){state.pouncing-=dt;const step=state.pounceVector.clone().multiplyScalar(12*dt);const next=player.position.clone().add(step);approachObstacle(player.position,next);player.position.x=next.x;player.position.z=next.z;player.position.y=Math.max(0,Math.sin((.42-state.pouncing)/.42*Math.PI)*.75);}
 else {
  let dx=(state.keys.d?1:0)-(state.keys.a?1:0),dz=(state.keys.s?1:0)-(state.keys.w?1:0);const len=Math.hypot(dx,dz);
  if(len){dx/=len;dz/=len;const next=player.position.clone();next.x+=dx*4.1*dt;next.z+=dz*4.1*dt;approachObstacle(player.position,next);player.position.x=next.x;player.position.z=next.z;player.rotation.y=Math.atan2(-dx,-dz);}
  if(inShadow(player.position.x,player.position.z)&&state.power<100)state.power=Math.min(100,state.power+39*dt);
 }
 player.position.x=THREE.MathUtils.clamp(player.position.x,-12.25,12.25);player.position.z=THREE.MathUtils.clamp(player.position.z,-8.15,8.15);
 player.rotation.x=state.invulnerable>0&&Math.floor(performance.now()/90)%2===0?.08:0;
}
function updateDogs(dt){let danger=false;
 for(const d of dogs){const p=d.group.position,dist=p.distanceTo(player.position);if(d.stun>0){d.stun-=dt;d.group.rotation.z=Math.sin(performance.now()*.02)*.12;continue}d.group.rotation.z=0;
  if(dist<4.5||d.alert>0){d.state='chase';d.alert=Math.max(0,d.alert-dt);danger=true}
  else if(d.state==='chase'&&dist>7){d.state='patrol'}
  let target;
  if(d.state==='chase')target=player.position;else{target=new THREE.Vector3(d.route[d.target][0],0,d.route[d.target][1]);if(p.distanceTo(target)<.28)d.target=(d.target+1)%d.route.length}
  const vec=target.clone().sub(p);vec.y=0;const distance=vec.length();if(distance>.05){vec.normalize();const speed=d.state==='chase'?2.35:d.speed;const step=Math.min(distance,speed*dt);const next=p.clone().add(vec.multiplyScalar(step));approachObstacle(p,next);p.x=next.x;p.z=next.z;d.group.rotation.y=Math.atan2(-(target.x-p.x),-(target.z-p.z))}
  d.ring.material.opacity=d.state==='chase'?.25:.07;
  if(dist<.85){
   if(state.pouncing>0){d.stun=3;d.state='patrol';d.group.position.add(state.pounceVector.clone().multiplyScalar(1.2));d.group.rotation.z=.25;beep(800,.2,'triangle',.045);notify('Nice pounce! The dog is seeing stars.');}
   else if(state.invulnerable<=0){state.lives--;state.invulnerable=1.5;const knock=p.clone().sub(player.position).normalize();player.position.add(knock.multiplyScalar(-1.05));beep(130,.25,'square',.045);notify(`Ouch! ${state.lives} ${state.lives===1?'life':'lives'} left`);if(state.lives<=0)endGame(false)}
  }
 }
 if(danger){el.alert.classList.add('alert');el.alertText.textContent='DOGS ON YOUR SCENT';}else{el.alert.classList.remove('alert');el.alertText.textContent='THE ROOFTOPS ARE QUIET'}
}
function collectAndGoal(t){
 fishItems.forEach(f=>{if(f.got)return;f.group.rotation.y+=.012;f.group.position.y=.73+Math.sin(t*2.4+f.phase)*.09;if(player.position.distanceTo(f.group.position)<.82){f.got=true;f.group.visible=false;state.fish++;beep(660+state.fish*100,.13,'sine',.05);updateHud();if(state.fish===5){el.objective.classList.add('show');setTimeout(()=>el.objective.classList.remove('show'),3400);gateLight.intensity=70;gateGlow.material.color.set('#fff0b2');notify('The moon gate is open!');}else notify('Fish snagged! Keep moving.')}});
 gateGlow.rotation.z=Math.sin(t*1.7)*.08;gateGlow.scale.setScalar(1+Math.sin(t*3)*.035);
 if(state.fish>=5&&Math.hypot(player.position.x,player.position.z+7.6)<1.3)endGame(true);
}
function animate(){requestAnimationFrame(animate);const now=performance.now()/1000;let dt=Math.min(.04,now-(state.lastTime||now));state.lastTime=now;
 if(state.started&&!state.paused&&!state.over){movePlayer(dt);updateDogs(dt);collectAndGoal(now);updateHud();}
 if(window.innerWidth<720){camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x,3,dt);camera.position.z=THREE.MathUtils.damp(camera.position.z,player.position.z+20,3,dt);camera.lookAt(camera.position.x,0,camera.position.z-20)}
 fishItems.forEach(f=>{if(!f.got)f.group.rotation.z=Math.sin(now*2+f.phase)*.08});
 const tail=player.userData.tail;if(tail)tail.rotation.x=Math.sin(now*7)*.12;
 dogs.forEach((d,i)=>{if(d.stun>0){d.group.position.y=.08+Math.sin(now*12+i)*.09}else d.group.position.y=Math.sin(now*5+i)*.025});
 renderer.render(scene,camera);
}
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);const viewH=window.innerWidth<720?24:21.5;const aspect=w/h;camera.left=-viewH*aspect/2;camera.right=viewH*aspect/2;camera.top=viewH/2;camera.bottom=-viewH/2;camera.updateProjectionMatrix()}
window.addEventListener('resize',resize);resize();animate();

document.querySelector('#play-btn').addEventListener('click',()=>{if(state.over)resetGame();else startGame()});
el.pause.addEventListener('click',()=>{if(!state.started)return;state.paused=!state.paused;el.pause.textContent=state.paused?'▶':'Ⅱ';if(state.paused){el.title.innerHTML='Take a<br><em>breather.</em>';el.copy.textContent='The rooftop is holding its breath. Ready when you are.';el.play.innerHTML='BACK TO THE HEIST <span>↗</span>';el.overlay.classList.remove('hidden');}else el.overlay.classList.add('hidden')});
el.sound.addEventListener('click',()=>{state.sound=!state.sound;el.sound.textContent=state.sound?'♫':'♪';el.sound.style.color=state.sound?'#dce4df':'#879390';if(state.sound)beep(540,.08)});
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='w'||k==='arrowup')state.keys.w=true;if(k==='s'||k==='arrowdown')state.keys.s=true;if(k==='a'||k==='arrowleft')state.keys.a=true;if(k==='d'||k==='arrowright')state.keys.d=true;if(k===' '||k==='shift')pounce();if(k==='escape'&&state.started)el.pause.click()});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')state.keys.w=false;if(k==='s'||k==='arrowdown')state.keys.s=false;if(k==='a'||k==='arrowleft')state.keys.a=false;if(k==='d'||k==='arrowright')state.keys.d=false});
document.querySelectorAll('.dpad button').forEach(btn=>{const key={up:'w',down:'s',left:'a',right:'d'}[btn.dataset.dir];btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);state.keys[key]=true});const release=()=>state.keys[key]=false;btn.addEventListener('pointerup',release);btn.addEventListener('pointercancel',release);btn.addEventListener('lostpointercapture',release)});
document.querySelector('#pounce-btn').addEventListener('pointerdown',e=>{e.preventDefault();pounce()});
updateHud();
