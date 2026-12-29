'use strict';
(() => {
const $=s=>document.querySelector(s), root=document.documentElement;
const settings={ magnetic:7, ripple:640, scramble:580, scrambleStep:46, touchLight:1450, beamTouch:3500,
  particles:230, mobileParticles:90, speed:.93, fps:40, maxParallax:68 };
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const hero=$('.hero'), stage=$('.specimen'), pause=$('.play'), canvas=$('#drift'),ctx=canvas.getContext('2d');
const orbiters=[...document.querySelectorAll('.orbiter')];
let enabled=!reduce.matches, userSetting=null;
try{userSetting=localStorage.getItem('biolabs-motion')}catch{}
if(userSetting==='off')enabled=false;
if(!reduce.matches&&userSetting==='on')enabled=true;
let W=0,H=0,stars=[],visible=true,running=0,last=0,t=0,fx=0,fy=0,tx=0,ty=0;
const lightTimers=new WeakMap(),flashTimers=new WeakMap();
let scrambleTimer;
function setMotion(on,save=false){
 enabled=on;
 if(save){
  userSetting=on?'on':'off';
  root.toggleAttribute('data-opt-in',on);
  try{localStorage.setItem('biolabs-motion',userSetting)}catch{}
 }
 root.dataset.motion=on?'on':'off';
 pause.setAttribute('aria-label',on?'暫停動態':'播放動態');pause.title=pause.getAttribute('aria-label');
 if(!on){
  document.querySelectorAll('.ripple').forEach(e=>e.remove());
  document.querySelectorAll('.lit,.flash').forEach(e=>e.classList.remove('lit','flash'));
  document.querySelectorAll('.attract').forEach(el=>el.style.transform='');
  clearTimeout(scrambleTimer);
  const el=$('[data-scramble]');if(el?.dataset.label)el.textContent=el.dataset.label;
  fx=fy=tx=ty=0;
 }
 position();render();cycle();
}
pause.onclick=()=>setMotion(!enabled,true);
reduce.addEventListener('change',()=>{root.removeAttribute('data-opt-in');setMotion(!reduce.matches&&userSetting!=='off')});
function size(){
 W=hero.clientWidth;H=hero.clientHeight;
 const d=Math.min(devicePixelRatio||1,1.8);
 canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
 if(ctx)ctx.setTransform(d,0,0,d,0,0);
 stars=Array.from({length:W<740?settings.mobileParticles:settings.particles},()=>({
   x:Math.random()*W,y:Math.random()*H,z:.25+Math.random()*.96,p:Math.random()*6.28
 }));
 render();
}
function position(){
 const p=enabled?Math.min(1,Math.max(0,scrollY/(H||1))):0;
 hero.style.setProperty('--depth',Math.round(p*settings.maxParallax*2)+'px');
 stage.style.setProperty('--lift',Math.round(p*settings.maxParallax)+'px');
}
function render(){
 stage.style.setProperty('--art-x',fx.toFixed(2)+'px');stage.style.setProperty('--art-y',fy.toFixed(2)+'px');
 for(const [i,el] of orbiters.entries()){
  const a=.078*t+(i?3.09:.12),x=353*Math.cos(a),y=151*Math.sin(a);
  el.style.left=(50+(x*.891+y*.454)/6)+'%';el.style.top=(50+(y*.891-x*.454)/6)+'%';
  el.style.opacity=y<0&&Math.hypot(x,y)<249?0:.92;
 }
 if(!ctx||!H)return;
 ctx.clearRect(0,0,W,H);
 for(const s of stars){
  const x=s.x+Math.sin(t*.22+s.p)*14*s.z+fx*s.z*1.9;
  const y=((s.y-t*(2+s.z*5))%H+H)%H+fy*s.z*1.3;
  const opacity=(.4+Math.sin(t*.85+s.p)*.28)*s.z;
  const radius=s.z*s.z;
  if(s.z>1.06){
   ctx.fillStyle='rgba(92,203,255,'+opacity*.16+')';ctx.beginPath();ctx.arc(x,y,radius*3,0,6.284);ctx.fill();
  }
  ctx.fillStyle='rgba(152,222,255,'+opacity+')';ctx.beginPath();ctx.arc(x,y,Math.max(.47,radius),0,6.284);ctx.fill();
 }
 // Project drifting ribbons into the lower part of the scene.
 const mobile=W<741;
 for(let j=0;j<2;j++){
  const count=mobile?10:17;
  for(let k=0;k<count;k++){
   const v=k/count;
   ctx.beginPath();
   for(let x=-12;x<=W+14;x+=10){
    const u=x/W;
    const phase=6.4*u+.15*t+j*2.5;
    const y=H*(mobile?.783:.809)+H*((mobile?.053:.086)*Math.sin(phase+v*.91)+.040*Math.sin(phase*1.65-v*1.4)-.029+v*.086)-.105*H*Math.pow(u,3);
    if(x===-12)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }
   ctx.lineWidth=k===0?1.1:.68;
   ctx.strokeStyle=j?'rgba(114,144,255,'+(.065+.093*Math.pow(1-v,3))+')':'rgba(66,230,236,'+(.04+.142*Math.pow(1-v,3))+')';
   ctx.stroke();
  }
 }
}
function draw(time){
 const delta=Math.min(70,time-last);
 if(delta>=1000/settings.fps){
  last=time;t+=delta*.001*settings.speed;
  fx+=(tx-fx)*.11;fy+=(ty-fy)*.11;
  render();
 }
 running=requestAnimationFrame(draw);
}
function cycle(){
 cancelAnimationFrame(running);
 if(enabled&&visible&&!document.hidden){last=performance.now();running=requestAnimationFrame(draw)}
}
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;cycle()}).observe(hero);
document.addEventListener('visibilitychange',cycle);
new ResizeObserver(()=>{size();position()}).observe(hero);
window.addEventListener('scroll',()=>{if(visible)position()},{passive:true});
function highlight(el,e,touch=false){
 const r=el.getBoundingClientRect();
 const x=e.clientX-r.left,y=e.clientY-r.top;
 el.style.setProperty('--px',x+'px');el.style.setProperty('--py',y+'px');
 el.classList.add('lit');
 if(el===hero){
  tx=(x/r.width-.5)*20;ty=(y/r.height-.5)*16;
  $('.sky-mist').style.setProperty('--mx',x+'px');$('.sky-mist').style.setProperty('--my',y+'px');
 }
 if(touch){
  clearTimeout(lightTimers.get(el));
  lightTimers.set(el,setTimeout(()=>{el.classList.remove('lit');if(el===hero)tx=ty=0},el.matches('.track')?settings.beamTouch:settings.touchLight));
 }
}
function shine(b){
 clearTimeout(flashTimers.get(b));b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');
 flashTimers.set(b,setTimeout(()=>b.classList.remove('flash'),960));
}
document.addEventListener('pointermove',e=>{
 if(!enabled||e.pointerType==='touch')return;
 const el=e.target.closest('.spot,.hero');
 if(el)highlight(el,e);
 const b=e.target.closest('.attract');
 if(b){
   const r=b.getBoundingClientRect(),s=settings.magnetic;
   b.style.transform='translate('+((e.clientX-r.left)/r.width-.5)*2*s+'px,'+((e.clientY-r.top)/r.height-.5)*s+'px)';
 }
},{passive:true});
document.addEventListener('pointerover',e=>{
 if(!enabled||e.pointerType==='touch')return;
 const b=e.target.closest('.btn');
 if(b&&!b.contains(e.relatedTarget))shine(b);
});
document.addEventListener('pointerout',e=>{
 if(e.pointerType==='touch')return;
 const el=e.target.closest('.spot,.hero');
 if(el&&!el.contains(e.relatedTarget)){el.classList.remove('lit');if(el===hero)tx=ty=0}
 const b=e.target.closest('.attract');if(b&&!b.contains(e.relatedTarget))b.style.transform='';
});
document.addEventListener('pointerdown',e=>{
 if(!enabled||e.button!==0)return;
 const b=e.target.closest('.btn,.topic,.choice,.pick,.switch button');
 if(e.pointerType==='touch'){
  const el=e.target.closest('.spot,.hero');if(el)highlight(el,e,true);
  if(b?.matches('.btn'))shine(b);
  if(b?.matches('.attract')){
   const r=b.getBoundingClientRect();
   b.animate([{transform:'translate(0)'},{transform:'translate('+((e.clientX-r.left)/r.width-.5)*12+'px,2px) scale(.97)'},{transform:'translate(0)'}],{duration:380});
  }
 }
 if(!b)return;
 const r=b.getBoundingClientRect(),wave=document.createElement('i');
 const diameter=Math.ceil(Math.hypot(r.width,r.height)*2);
 wave.className='ripple';wave.style.cssText='width:'+diameter+'px;height:'+diameter+'px;left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px';
 b.append(wave);setTimeout(()=>wave.remove(),settings.ripple+80);
},{passive:true});
document.addEventListener('weekchange',()=>{
 const el=$('[data-scramble]');if(!enabled||!el)return;
 clearTimeout(scrambleTimer);
 const correct=el.textContent,chars='ACGT0123456789',start=performance.now();
 el.dataset.label=correct;
 function frame(){
  const p=(performance.now()-start)/settings.scramble;
  if(p>=1){el.textContent=correct;return}
  el.textContent=Array.from(correct,(c,i)=>i<Math.floor(p*correct.length)||c===' '||c==='/'?c:chars[Math.floor(Math.random()*chars.length)]).join('');
  scrambleTimer=setTimeout(frame,settings.scrambleStep);
 }
 frame();
});
size();setMotion(enabled);
})();
