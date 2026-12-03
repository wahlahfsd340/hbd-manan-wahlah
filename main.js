(()=>{
const $=s=>document.querySelector(s), R=Math.random;
const mobile=matchMedia('(max-width:768px)').matches;
gsap.registerPlugin(ScrollTrigger);
let prog=0,finale=false,lit=true,mx=0,my=0;

/* ---------- Three.js scene ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('#bg'),antialias:!mobile,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x0a0414,.03);
const cam=new THREE.PerspectiveCamera(50,1,.1,200);
scene.add(new THREE.AmbientLight(0x9966bb,.7));
const key=new THREE.PointLight(0xffc860,1.6,50);key.position.set(4,7,6);scene.add(key);
const rim=new THREE.PointLight(0xff3a8c,1.4,50);rim.position.set(-6,3,3);scene.add(rim);
const fl=new THREE.PointLight(0xffaa44,1.2,8);fl.position.set(0,4.4,0);scene.add(fl);
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.45,...o});

// cake
const cake=new THREE.Group();scene.add(cake);
const seg=mobile?32:64;
const layers=[[2.3,.95,0xff9ec4],[1.7,.95,0xfff0d9],[1.15,.9,0xff7aa8]];
let y=0;
layers.forEach(([r,h,c],i)=>{
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),std(c));m.position.y=y+h/2;cake.add(m);
  const cream=new THREE.Mesh(new THREE.TorusGeometry(r,.1,12,seg),std(0xffffff,{roughness:.3}));
  cream.rotation.x=Math.PI/2;cream.position.y=y+h;cake.add(cream);
  for(let k=0;k<18;k++){const a=k/18*Math.PI*2;const d=new THREE.Mesh(new THREE.SphereGeometry(.13,10,10),std(0xffffff,{roughness:.3}));
    d.scale.y=1.8;d.position.set(Math.cos(a)*r,y+h-.12,Math.sin(a)*r);cake.add(d);}
  y+=h;
});
const plate=new THREE.Mesh(new THREE.CylinderGeometry(3,3.1,.15,seg),std(0xffd36b,{metalness:.9,roughness:.25}));plate.position.y=-.08;cake.add(plate);
// strawberries & cherries
for(let k=0;k<8;k++){const a=k/8*Math.PI*2,r=.85;
  const s=new THREE.Mesh(new THREE.ConeGeometry(.17,.3,12),std(0xe3122e,{emissive:0x300005}));s.rotation.x=Math.PI;
  s.position.set(Math.cos(a)*r,y+.18,Math.sin(a)*r);cake.add(s);}
for(let k=0;k<4;k++){const a=k/4*Math.PI*2+.4;
  const c=new THREE.Mesh(new THREE.SphereGeometry(.15,14,14),std(0x8a0010,{roughness:.15}));c.position.set(Math.cos(a)*.5,y+.15,Math.sin(a)*.5);cake.add(c);}
// candles
const flames=[];
for(let k=0;k<5;k++){const a=k/5*Math.PI*2;
  const cd=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.7,10),std(k%2?0xffffff:0xffd36b));
  cd.position.set(Math.cos(a)*.35,y+.35,Math.sin(a)*.35);cake.add(cd);
  const f=new THREE.Mesh(new THREE.SphereGeometry(.09,10,10),new THREE.MeshBasicMaterial({color:0xffb347}));
  f.scale.set(1,1.9,1);f.position.set(cd.position.x,y+.82,cd.position.z);cake.add(f);flames.push(f);}
fl.position.y=y+1;
cake.position.y=-1.5;

// hearts
const hs=new THREE.Shape();
hs.moveTo(.25,.25);hs.bezierCurveTo(.25,.25,.2,0,0,0);hs.bezierCurveTo(-.3,0,-.3,.35,-.3,.35);hs.bezierCurveTo(-.3,.55,-.15,.77,.25,.95);hs.bezierCurveTo(.65,.77,.8,.55,.8,.35);hs.bezierCurveTo(.8,.35,.8,0,.5,0);hs.bezierCurveTo(.35,0,.25,.25,.25,.25);
const hg=new THREE.ExtrudeGeometry(hs,{depth:.25,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});hg.center();
const hmats=[0xff2d55,0xff4d8d,0xffc13b].map(c=>std(c,{emissive:c,emissiveIntensity:.35}));
const hearts=[];
function spawnHeart(){const m=new THREE.Mesh(hg,hmats[(R()*3)|0]);const s=.25+R()*.4;m.scale.setScalar(s);
  m.position.set((R()-.5)*22,-8+R()*16,(R()-.5)*14-2);m.userData={sp:.004+R()*.012,rot:R()*.02};m.rotation.z=Math.PI;hearts.push(m);scene.add(m);}
for(let i=0;i<(mobile?18:40);i++)spawnHeart();

// balloons
const balloons=[];
[0xff3d6e,0xffd36b,0xb57bff,0xff7a2d,0x3ddcff].forEach((c,i)=>{
  const g=new THREE.Group();
  const b=new THREE.Mesh(new THREE.SphereGeometry(.7,24,24),std(c,{roughness:.15,metalness:.2}));b.scale.y=1.25;g.add(b);
  const k=new THREE.Mesh(new THREE.ConeGeometry(.1,.2,8),std(c));k.rotation.x=Math.PI;k.position.y=-.95;g.add(k);
  const l=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,2.2,4),std(0xffffff));l.position.y=-2;g.add(l);
  const a=i/5*Math.PI*2;g.position.set(Math.cos(a)*6.5,1+R()*3,Math.sin(a)*6.5-1);g.userData={ph:R()*6,a};balloons.push(g);scene.add(g);});

// particles + stars
function points(n,spread,size,color,op){const p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=(R()-.5)*spread;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color,size,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(m);return m;}
const gold=points(mobile?250:600,22,.07,0xffd36b,.9), stars=points(mobile?300:800,90,.12,0xffffff,.7);

/* ---------- 2D FX: confetti & fireworks ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let P=[],W,H;
function fit(){W=cv.width=innerWidth;H=cv.height=innerHeight;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
addEventListener('resize',fit);fit();
const COLS=['#ffd36b','#ff4d8d','#ff2d3d','#b57bff','#fff','#3ddcff'];
function burst(x,y,n=120,fw=false){n=mobile?n*.6|0:n;const c0=COLS[(R()*6)|0];
  for(let i=0;i<n;i++){const a=R()*Math.PI*2,s=fw?2+R()*6:4+R()*11;
    P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(fw?0:7),g:fw?.07:.25,c:fw?c0:COLS[(R()*6)|0],l:1,d:fw?.014:.005,w:3+R()*5,r:R()*6,fw});}}
function confettiAll(){burst(W*.2,H*.6);burst(W*.8,H*.6);burst(W*.5,H*.4,160);}
function fireworks(n=3){for(let i=0;i<n;i++)setTimeout(()=>burst(W*(.15+R()*.7),H*(.15+R()*.4),90,true),i*350);}
function drawFx(){cx.clearRect(0,0,W,H);cx.globalCompositeOperation='lighter';
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.985;p.l-=p.d;p.r+=.2;
    if(p.l<=0||p.y>H+30){P.splice(i,1);continue;}
    cx.globalAlpha=Math.min(1,p.l*1.5);cx.fillStyle=p.c;
    if(p.fw){cx.beginPath();cx.arc(p.x,p.y,2.2,0,6.3);cx.fill();}
    else{cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);cx.restore();}}
}

/* ---------- Interaction ---------- */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
addEventListener('pointerdown',e=>{
  ndc.set(e.clientX/W*2-1,-(e.clientY/H)*2+1);ray.setFromCamera(ndc,cam);
  const hit=ray.intersectObjects(hearts)[0];
  if(hit&&e.target.id==='bg'){const m=hit.object;burst(e.clientX,e.clientY,40);
    gsap.to(m.scale,{x:m.scale.x*2.2,y:m.scale.y*2.2,z:m.scale.z*2.2,duration:.25,yoyo:true,repeat:1});
    m.position.y+=3;} else if(e.target.id==='bg'||e.target.tagName==='SECTION'){burst(e.clientX,e.clientY,90,true);}
});
const glow=$('#glow');
addEventListener('pointermove',e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5;glow.style.transform=`translate(${e.clientX+300}px,${e.clientY}px)`;
  if(!mobile)gsap.to('.tilt',{rotateY:mx*30,rotateX:-my*24,duration:.6,overwrite:'auto'});});
addEventListener('deviceorientation',e=>{if(e.gamma)gsap.to('.tilt',{rotateY:e.gamma*.5,rotateX:(e.beta-45)*-.3,duration:.8,overwrite:'auto'});});

$('#blow').onclick=()=>{
  if(lit){lit=false;flames.forEach((f,i)=>gsap.to(f.scale,{x:0,y:0,z:0,duration:.5,delay:i*.12}));
    gsap.to(fl,{intensity:0,duration:.8});setTimeout(confettiAll,600);setTimeout(()=>fireworks(2),900);$('#blow').textContent='🔥 Relight the Candles';}
  else{lit=true;flames.forEach(f=>gsap.to(f.scale,{x:1,y:1.9,z:1,duration:.4}));gsap.to(fl,{intensity:1.2,duration:.5});$('#blow').textContent='🕯️ Blow the Candles';}
};
$('#giftbox').onclick=()=>{const g=$('#giftbox');if(g.classList.contains('open'))return;g.classList.add('open');
  $('#giftmsg').textContent='You are loved more than you know, Manan! 💖';confettiAll();fireworks(4);};
$('#giftbox').onkeydown=e=>{if(e.key==='Enter'||e.key===' ')$('#giftbox').click();};

/* ---------- Music (Web Audio, starts after interaction) ---------- */
let ac,master,musicOn=false,timer;
const N={C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440,B4:493.9,C5:523.3,D5:587.3,E5:659.3,F5:698.5,G5:784};
const tune=[['G4',.5],['G4',.5],['A4',1],['G4',1],['C5',1],['B4',2],['G4',.5],['G4',.5],['A4',1],['G4',1],['D5',1],['C5',2],['G4',.5],['G4',.5],['G5',1],['E5',1],['C5',1],['B4',1],['A4',1],['F5',.5],['F5',.5],['E5',1],['C5',1],['D5',1],['C5',3]];
function note(f,t,d){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+d*.45);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+d*.45+.05);}
function playLoop(){let t=ac.currentTime+.1;tune.forEach(([n,d])=>{note(N[n],t,d*.55);t+=d*.55;});timer=setTimeout(playLoop,(t-ac.currentTime+1)*1000);}
function setMusic(on){musicOn=on;$('#mute').textContent=on?'🔊':'🔇';if(on&&!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);playLoop();}
  if(master)master.gain.value=on?.7:0;if(ac&&on&&ac.state==='suspended')ac.resume();}
$('#mute').onclick=()=>setMusic(!musicOn);
$('#open').onclick=()=>{if(!ac)setMusic(true);confettiAll();fireworks(3);
  setTimeout(()=>$('#cake').scrollIntoView({behavior:'smooth'}),700);};

/* ---------- Scroll animations ---------- */
ScrollTrigger.create({trigger:document.body,start:'top top',end:'bottom bottom',onUpdate:s=>prog=s.progress});
gsap.from('.frame',{scrollTrigger:{trigger:'#photo',start:'top 70%',end:'center center',scrub:1},scale:.3,rotateY:-100,opacity:0});
gsap.to('.frame',{rotateY:12,rotateZ:1.5,duration:4,yoyo:true,repeat:-1,ease:'sine.inOut'});
document.querySelectorAll('.wish').forEach(p=>{
  const words=p.textContent.split(/(\s+)/);p.innerHTML=words.map(w=>`<span>${w}</span>`).join('');
  gsap.from(p.children,{scrollTrigger:{trigger:p,start:'top 80%'},y:50,opacity:0,rotateX:-80,stagger:.06,duration:.8,ease:'back.out(1.7)'});
});
ScrollTrigger.create({trigger:'#final',start:'top 60%',onEnter:()=>{finale=true;confettiAll();fireworks(5);
  setInterval(()=>{if(document.hidden)return;fireworks(2);},2200);
  const n=mobile?35:80;for(let i=0;i<n;i++)setTimeout(riseHeart,i*120);setInterval(riseHeart,mobile?400:200);
  gsap.from('#final .gold',{scale:.4,opacity:0,duration:1.6,ease:'elastic.out(1,.6)'});}});
function riseHeart(){const e=document.createElement('div');e.className='rise';e.textContent=['❤️','💖','💛','💗'][(R()*4)|0];
  e.style.left=R()*100+'vw';e.style.fontSize=14+R()*26+'px';document.body.appendChild(e);
  gsap.to(e,{y:-(innerHeight+120),x:(R()-.5)*120,rotate:(R()-.5)*60,duration:5+R()*4,ease:'none',onComplete:()=>e.remove()});}

/* ---------- Loop ---------- */
const clock=new THREE.Clock();let zoom=1;
renderer.setAnimationLoop(()=>{
  const t=clock.getElapsedTime();
  zoom+=((finale?.7:1)-zoom)*.02;
  const portrait=W/H<1?1.55:1,r=(10.5-prog*1.5)*zoom*portrait;
  const a=t*.12+prog*Math.PI*3;
  cam.position.set(Math.sin(a)*r+mx*.8,3.2+prog*2+Math.sin(t*.3)*.3-my*.6,Math.cos(a)*r);
  cam.lookAt(0,portrait>1?2.2:1.9,0);
  flames.forEach((f,i)=>{if(lit){f.scale.y=1.9+Math.sin(t*14+i*2)*.3;f.scale.x=1+Math.sin(t*11+i)*.08;}});
  if(lit)fl.intensity=1.1+Math.sin(t*12)*.2;
  hearts.forEach(h=>{h.position.y+=h.userData.sp*(finale?3:1)*6;h.rotation.y+=h.userData.rot;if(h.position.y>9){h.position.y=-9;}});
  balloons.forEach(b=>{b.position.y+=Math.sin(t+b.userData.ph)*.004;b.rotation.y+=.01;b.rotation.z=Math.sin(t*.8+b.userData.ph)*.06;});
  gold.rotation.y=t*.03;gold.position.y=Math.sin(t*.4)*.3;stars.rotation.y=t*.005;
  renderer.render(scene,cam);drawFx();
});

/* ---------- Loader & hero intro ---------- */
function ready(){if(ready.done)return;ready.done=true;
  gsap.to('#loader',{opacity:0,duration:.8,onComplete:()=>$('#loader').remove()});
  gsap.from('#hero>*',{y:60,opacity:0,stagger:.2,duration:1.2,ease:'power3.out',delay:.4});
  setTimeout(confettiAll,900);}
const img=$('.frame img');
addEventListener('load',()=>setTimeout(ready,600));setTimeout(ready,4000);
})();
