import * as THREE from 'three';
// Local capsule geometry: avoids relying on an addon path that is absent in Three.js 0.160.x.
class CapsuleGeometry extends THREE.LatheGeometry {
  constructor(radius, length, capSegments = 6, radialSegments = 12) {
    const points = [];
    const half = length / 2;
    for (let i = 0; i <= capSegments; i++) {
      const a = (i / capSegments) * Math.PI / 2;
      points.push(new THREE.Vector2(radius * Math.sin(a), -half - radius * Math.cos(a)));
    }
    points.push(new THREE.Vector2(radius, half));
    for (let i = 1; i <= capSegments; i++) {
      const a = (i / capSegments) * Math.PI / 2;
      points.push(new THREE.Vector2(radius * Math.cos(a), half + radius * Math.sin(a)));
    }
    super(points, radialSegments);
  }
}
import './style.css';

const root = document.querySelector('#game-root');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#9bd4e6');
scene.fog = new THREE.Fog('#b9dfe5', 38, 105);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe8f8ff, 0x71845b, 2.0));
const sun = new THREE.DirectionalLight(0xffedc7, 3.1);
sun.position.set(-18, 32, 15); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-45; sun.shadow.camera.right=45; sun.shadow.camera.top=45; sun.shadow.camera.bottom=-45;
scene.add(sun);

const mat = (color, roughness=.82, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const materials = {
  grass:mat('#6b9c62'), stone:mat('#d6cbb2'), wall:mat('#f0e4c9'), teal:mat('#247d79'),
  darkTeal:mat('#14514f'), gold:mat('#e5b84e',.38,.45), roof:mat('#b86d49'),
  path:mat('#c8b995'), white:mat('#fff8e9'), wood:mat('#81563b'), leaf:mat('#3f8050')
};
function mesh(geometry, material, x,y,z, parent=scene){const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,material,x,y,z,parent=scene){return mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent)}
function cylinder(rt,rb,h,material,x,y,z,segments=32,parent=scene){return mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material,x,y,z,parent)}
function sphere(r,material,x,y,z,parent=scene){return mesh(new THREE.SphereGeometry(r,24,16),material,x,y,z,parent)}

const ground=box(180,.5,180,materials.grass,0,-.35,0); ground.receiveShadow=true;
box(14,.08,48,materials.path,0,.01,8);
box(38,.08,13,materials.path,0,.015,-4);

// Mosque main hall, layered roof, dome and minarets.
box(21,8,15,materials.wall,0,4.2,-18);
box(22,.7,16,materials.teal,0,8.35,-18);
for(let i=-1;i<=1;i++) box(2.7,6.4,.55,materials.darkTeal,i*6.8,3.4,-10.15);
box(7,5,1,materials.white,0,2.5,-10.05);
const dome=cylinder(0,3.9,5.2,materials.teal,0,11.2,-18,48); dome.rotation.x=Math.PI;
sphere(3.8,materials.teal,0,12.2,-18);
cylinder(.12,.12,1.8,materials.gold,0,16,-18,16);
sphere(.28,materials.gold,0,17,-18);
for(const x of [-9.2,9.2]){
  cylinder(.9,1.15,15,materials.white,x,7.5,-18);
  cylinder(1.2,1.2,.55,materials.gold,x,12.2,-18);
  cylinder(.62,.85,3.5,materials.teal,x,16.7,-18);
  cylinder(.08,.08,1.3,materials.gold,x,19.1,-18,12);
  sphere(.2,materials.gold,x,19.8,-18);
  for(let y=4;y<12;y+=2.4) box(1.1,.18,1.1,materials.gold,x,y,-18);
}
for(let x=-7;x<=7;x+=3.5) for(let z=-24;z<=-12;z+=4){
  const win=box(1.15,2.1,.13,materials.darkTeal,x,4.8,z); win.material=materials.darkTeal;
  box(1.32,.12,.2,materials.gold,x,5.9,z-.08);
}

// Pesantren buildings.
function building(x,z,w,d,h,labelColor){
  box(w,h,d,materials.wall,x,h/2,z);
  box(w+1,.45,d+1,materials.teal,x,h+.15,z);
  const roof=mesh(new THREE.ConeGeometry(w*.72,2.2,4),materials.roof,x,h+1.4,z); roof.rotation.y=Math.PI/4;
  for(let px=x-w/3;px<=x+w/3;px+=w/3) box(1.2,2.1,.12,materials.darkTeal,px,1.8,z-d/2-.07);
  box(w*.45,.35,.25,materials.gold,x,h*.72,z-d/2-.18);
}
building(-20,-5,10,8,5); building(20,-5,10,8,5); building(-18,14,12,9,5.5); building(18,14,12,9,5.5);
box(7,.35,.25,materials.gold,0,6.7,-9.9);

// Courtyard fountain.
cylinder(3.1,3.1,.55,materials.stone,0,.35,3,48);
cylinder(2.3,2.3,.25,mat('#76b9c2',.25),0,.75,3,48);
cylinder(.35,.5,1.3,materials.stone,0,1.25,3);
sphere(.55,mat('#6bb7c7',.22),0,2,3);
const water=sphere(.22,mat('#d6f8ff',.15),0,2.55,3);

// Trees, garden beds and lanterns.
for(let i=0;i<34;i++){
  const x=(Math.sin(i*19.2)*.5+.5)*88-44, z=(Math.cos(i*13.7)*.5+.5)*76-39;
  if(Math.abs(x)<14 && z>-28 && z<23) continue;
  cylinder(.28,.42,2.5,materials.wood,x,1.1,z,10);
  sphere(1.55,materials.leaf,x,3,z);
  sphere(1.05,mat('#4c9258'),x-.65,3.5,z+.15);
}
for(const x of [-12,12]) for(const z of [-2,10,23]){
  cylinder(.12,.18,3,materials.wood,x,1.5,z,12);
  box(.65,.7,.65,materials.gold,x,3.2,z);
  sphere(.2,mat('#fff0a6',.2),x,3.2,z);
}

// Decorative moving flags and clouds.
const flags=[];
for(const x of [-8,8]){
  cylinder(.07,.07,6,materials.gold,x,3,-3,12);
  const flag=mesh(new THREE.PlaneGeometry(2.2,1.2),materials.teal,x+1.1,5,-3); flags.push(flag);
}
const clouds=[];
for(let i=0;i<7;i++){
  const g=new THREE.Group(); scene.add(g);
  sphere(1.2,mat('#ffffff'),0,0,0,g); sphere(.9,mat('#ffffff'),1,0,0,g); sphere(.75,mat('#ffffff'),-.9,.1,0,g);
  g.position.set(-38+i*13,20+(i%3)*3,-35-(i%2)*12); clouds.push(g);
}

// Three playable stylized characters. Production-ready detailed GLB models can replace these rigs.
const palette=[{shirt:'#1b6e73',cap:'#e9e1c9',skin:'#d99d76'},{shirt:'#a65d3e',cap:'#e9e1c9',skin:'#d99d76'},{shirt:'#754a83',cap:'#17191d',skin:'#d99d76'}];
function makeCharacter(index){
  const group=new THREE.Group(); scene.add(group);
  const p=palette[index];
  const skin=mat(p.skin,.72), shirt=mat(p.shirt,.78), pants=mat(index===2?'#292b39':'#263c4a');
  const dark=mat('#241d1b'), eyeWhite=mat('#fffdf7'), iris=mat('#382a27'), shoe=mat('#282a2b');
  const cloth=mat(index===2?'#17191d':p.cap,.9);
  const smooth=(geo,m,x,y,z,parent=group)=>{const o=mesh(geo,m,x,y,z,parent);o.geometry.computeVertexNormals();return o};
  const ell=(m,x,y,z,sx,sy,sz,parent=group)=>{const o=sphere(1,m,x,y,z,parent);o.scale.set(sx,sy,sz);return o};
  const limb=(m,x,y,z,r1,r2,len,parent=group)=>smooth(new CapsuleGeometry(r1,len,6,12),m,x,y,z,parent);
  // Rounded tunic and layered lower garment.
  const torso=smooth(new CapsuleGeometry(.48,.72,8,16),shirt,0,1.25,0);
  const hem=smooth(new THREE.CylinderGeometry(.52,.62,.25,32),shirt,0,.72,0); hem.scale.z=.72;
  smooth(new CapsuleGeometry(.38,.56,6,14),pants,0,.34,-.015);
  // Neck, head, ears and soft anime face.
  limb(skin,0,1.98,0,.14,.18,.18);
  ell(skin,0,2.42,.025,.39,.47,.34);
  for(const side of [-1,1]) ell(skin,side*.385,2.42,0,.075,.12,.09);
  // Large expressive eyes with highlights, brows and a small nose.
  for(const side of [-1,1]){
    ell(eyeWhite,side*.145,2.48,.326,.092,.125,.035);
    ell(iris,side*.145,2.475,.357,.052,.083,.025);
    ell(dark,side*.145,2.47,.377,.027,.052,.014);
    ell(eyeWhite,side*.125,2.515,.391,.018,.023,.01);
    const brow=smooth(new CapsuleGeometry(.025,.105,4,8),dark,side*.145,2.655,.326);
    brow.rotation.z=side*-.12;
  }
  ell(mat('#c77d70'),0,2.34,.361,.035,.045,.025);
  const mouth=smooth(new THREE.TorusGeometry(.065,.012,8,20,Math.PI),dark,0,2.255,.347);
  mouth.rotation.z=Math.PI;
  // Sleeves, arms and hands: rounded forms, not block geometry.
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const upper=limb(shirt,side*.55,1.38,.005,.145,.39,.25);
    upper.rotation.z=side*-.34; arms.push({mesh:upper,side,phase:0});
    const fore=limb(shirt,side*.68,1.02,.075,.12,.29,.18);
    fore.rotation.z=side*-.12; arms.push({mesh:fore,side,phase:Math.PI});
    ell(skin,side*.69,.79,.105,.12,.13,.12);
    const leg=limb(pants,side*.22,.37,0,.17,.31,.17);
    leg.rotation.z=side*.025; legs.push({mesh:leg,side});
    smooth(new THREE.SphereGeometry(1,20,14),shoe,side*.22,.13,.11).scale.set(.19,.12,.31);
  }
  if(index===0){
    // Dzakir: short, softly curled dark hair with individual curls.
    ell(dark,0,2.75,-.025,.405,.24,.35);
    for(let n=0;n<9;n++){
      const a=Math.PI+(n/8)*Math.PI;
      ell(dark,Math.cos(a)*.34,2.72+Math.sin(a)*.16,.015,.105,.12,.12);
    }
    for(let n=0;n<5;n++) ell(dark,-.22+n*.11,2.83,.12,.09,.1,.11);
    // Simple modest collar detail.
    smooth(new THREE.TorusGeometry(.17,.025,8,24),materials.gold,0,1.82,.02).rotation.x=Math.PI/2;
  }else if(index===1){
    // Rubia: straight dark hair framing the sides of the face.
    ell(dark,0,2.75,-.095,.41,.24,.34);
    for(const side of [-1,1]){
      const lock=limb(dark,side*.36,2.37,-.035,.105,.38,.12);
      lock.rotation.z=side*-.04;
    }
    ell(dark,0,2.64,.12,.39,.16,.22);
    // Neat tunic placket.
    box(.055,.58,.035,materials.gold,0,1.32,.445);
  }else{
    // Zianka: black hijab hood and flowing shoulder drape.
    ell(cloth,0,2.55,-.07,.46,.57,.39);
    ell(cloth,0,2.08,-.015,.47,.38,.31);
    const drape=smooth(new THREE.SphereGeometry(1,28,20),cloth,0,1.72,-.015);
    drape.scale.set(.58,.55,.38);
    ell(skin,0,2.43,.275,.29,.34,.12);
    // Rebuild visible face details in front of the hijab opening.
    for(const side of [-1,1]){
      ell(eyeWhite,side*.12,2.48,.378,.075,.105,.025);
      ell(iris,side*.12,2.475,.4,.041,.07,.018);
      ell(dark,side*.12,2.47,.416,.022,.045,.01);
      ell(eyeWhite,side*.105,2.5,.431,.014,.018,.008);
    }
    ell(mat('#c77d70'),0,2.34,.395,.03,.04,.018);
    smooth(new THREE.TorusGeometry(.055,.01,8,18,Math.PI),dark,0,2.255,.39).rotation.z=Math.PI;
  }
  group.userData={index,torso,arms,legs};
  group.position.set(index*1.5,0,8+index);
  return group;
}
const characters=[0,1,2].map(makeCharacter);
let active=0; characters.forEach((c,i)=>c.visible=i===0);

// Collectible stars and books.
const collectibles=[];
for(let i=0;i<12;i++){
  const star=mesh(new THREE.OctahedronGeometry(.48),materials.gold,-13+(i%4)*8,1.3+Math.sin(i)*.35,-8+Math.floor(i/4)*9);
  star.userData={kind:'star',baseY:star.position.y,phase:i};
  collectibles.push(star);
}
for(let i=0;i<4;i++){
  const book=box(.65,.85,.2,mat('#8e4335'),-10+i*6,1.1,17);
  book.rotation.y=-.25; book.userData={kind:'book',baseY:1.1,phase:i}; collectibles.push(book);
}
let stars=0, books=0;
const keys=new Set(), touchMove=new Set();
const toast=document.querySelector('#toast');
let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2100)}
function updateHUD(){
 document.querySelector('#star-count').textContent=stars;
 document.querySelector('#book-count').textContent=books;
 document.querySelector('#mission-text').textContent=stars===12&&books===4?'Hebat! Semua koleksi ditemukan. Petualangan selesai!':`Temukan bintang (${stars}/12) dan kitab (${books}/4) di halaman pesantren.`;
}
function switchCharacter(i){active=i;characters.forEach((c,n)=>c.visible=n===i);document.querySelectorAll('[data-character]').forEach(b=>b.classList.toggle('active',Number(b.dataset.character)===i));notify(['Dzakir memimpin petualangan!','Rubia siap menjelajah!','Zianka ikut berpetualang!'][i]);}
document.querySelectorAll('[data-character]').forEach(b=>b.addEventListener('click',()=>switchCharacter(Number(b.dataset.character))));
addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(['1','2','3'].includes(e.key))switchCharacter(Number(e.key)-1);if(e.code==='Space')jump();});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let velocityY=0, grounded=true;
function jump(){if(grounded){velocityY=8;grounded=false}}
document.querySelector('#jump-button').addEventListener('pointerdown',jump);
document.querySelectorAll('[data-move]').forEach(b=>{
 const k=b.dataset.move;
 b.addEventListener('pointerdown',e=>{e.preventDefault();touchMove.add(k);});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>touchMove.delete(k)));
});
const clock=new THREE.Clock();
const cameraOffset=new THREE.Vector3(0,7,12);
function animate(){
 requestAnimationFrame(animate);
 const t=clock.getElapsedTime(), dt=Math.min(clock.getDelta(),.04);
 const player=characters[active];
 let dx=0,dz=0;
 if(keys.has('w')||keys.has('arrowup')||touchMove.has('forward'))dz-=1;
 if(keys.has('s')||keys.has('arrowdown')||touchMove.has('back'))dz+=1;
 if(keys.has('a')||keys.has('arrowleft')||touchMove.has('left'))dx-=1;
 if(keys.has('d')||keys.has('arrowright')||touchMove.has('right'))dx+=1;
 const moving=Math.hypot(dx,dz)>0;
 if(moving){
   const len=Math.hypot(dx,dz);dx/=len;dz/=len;
   player.position.x+=dx*8*dt;player.position.z+=dz*8*dt;
   player.rotation.y=Math.atan2(dx,dz);

 }
 player.position.x=THREE.MathUtils.clamp(player.position.x,-39,39);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-38,39);
 velocityY-=19*dt;player.position.y+=velocityY*dt;
 if(player.position.y<=0){player.position.y=0;velocityY=0;grounded=true}
 player.rotation.z=moving?Math.sin(t*12)*.035:0;
 const gait=moving?Math.sin(t*11):0;
 player.userData.torso.position.y=1.25+(moving?Math.abs(gait)*.045:Math.sin(t*2)*.012);
 player.userData.arms.forEach(a=>{a.mesh.rotation.x=(moving?gait*.48:Math.sin(t*1.8)*.025)*(a.side===1?1:-1);});
 player.userData.legs.forEach(l=>{l.mesh.rotation.x=moving?gait*.52*(l.side===1?-1:1):0;});
 const target=player.position.clone().add(new THREE.Vector3(0,2,0));
 const desired=target.clone().add(cameraOffset);
 camera.position.lerp(desired,1-Math.pow(.001,dt));
 camera.lookAt(target);
 collectibles.forEach((item)=>{
   if(!item.visible)return;
   item.rotation.y+=dt*1.6;item.position.y=item.userData.baseY+Math.sin(t*2+item.userData.phase)*.18;
   if(item.position.distanceTo(player.position.clone().add(new THREE.Vector3(0,1,0)))<1.35){
     item.visible=false;
     if(item.userData.kind==='star'){stars++;notify('Bintang pesantren ditemukan! ✦')}
     else{books++;notify('Kitab berhasil dikumpulkan! 📚')}
     updateHUD();
   }
 });
 flags.forEach((f,i)=>{f.rotation.y=Math.sin(t*2+i)*.12;f.rotation.z=Math.sin(t*3+i)*.08});
 clouds.forEach((c,i)=>{c.position.x+=dt*(.35+i*.025);if(c.position.x>48)c.position.x=-48});
 water.scale.y=1+Math.sin(t*2)*.06;
 renderer.render(scene,camera);
}
updateHUD(); notify('Selamat datang di Pesantren UMMIKULSTUM!');
camera.position.set(0,9,21); animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});