/* Zoe Bean: Candy Adventure. A one-tap candy platformer for Zoe. */
(function(){'use strict';
const A=ART,TAU=Math.PI*2,Q=new URLSearchParams(location.search),TEST=Q.has('test');
const KID=(()=>{let k=Q.get('kid');if(k!=='alex'&&k!=='zoe'){try{k=localStorage.kidsHub}catch(e){}}return k==='alex'?'alex':'zoe'})();
const SK='zb_'+KID+'_save';
let S=(()=>{let s=null;try{s=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}return Object.assign({v:1,stars:{},best:{},outfit:'bow',char:'zoe',seen:{},bosses:{},unl:[]},s||{})})();
function save(){try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}}
window.hubSave=save;
const cv=document.getElementById('c'),cx=cv.getContext('2d');
let W=1036,H=720,SC=1,DPR=1,GY=590;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);const iw=innerWidth,ih=innerHeight;SC=Math.min(ih/720,iw/960);W=iw/SC;H=ih/SC;GY=H-128;cv.width=Math.round(iw*DPR);cv.height=Math.round(ih*DPR);cv.style.width=iw+'px';cv.style.height=ih+'px';bgCache={}}
addEventListener('resize',resize);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,pick=a=>a[Math.floor(Math.random()*a.length)];
function seeded(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const eob=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
const eoe=t=>t<=0?0:t>=1?1:Math.pow(2,-10*t)*Math.sin((t*10-0.75)*(TAU/3))+1;
const eio=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const eoc=t=>1-Math.pow(1-t,3);
const cl01=t=>t<0?0:t>1?1:t;
const FONT='"Baloo","Baloo 2","Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';

// ---------------- worlds ----------------
const WORLDS=[
 {name:'Gumdrop Meadow',speed:245,gmax:150,sky:['#ffc9e6','#ffe9f5','#fff6fb'],hill:['#ff9ccc','#ffc0e0','#b6e8ff','#c9b3ff','#ffe28a'],ground:['#ff8fc4','#ffd9ec','#fff'],liquid:['#ffb3d4','#ff86bb'],boss:'Grumpy Gumball',music:'w0'},
 {name:'Chocolate River',speed:262,gmax:170,sky:['#ffd2b8','#ffe8d6','#fff4ea'],hill:['#9a5a34','#b9774a','#ffd7a8','#f7b3c9'],ground:['#8a4f2a','#e8b78a','#fff2dc'],liquid:['#8b4a22','#6a3414'],boss:'Bubblegum Blob',music:'w1'},
 {name:'Candy Castle',speed:278,gmax:182,sky:['#c9b6ff','#f2d4ff','#ffe6f6'],hill:['#e8c8ff','#ffc8e8','#d0e4ff'],ground:['#c58bff','#ffd2f0','#fff'],liquid:['#ffd8f0','#ffb3e0'],boss:'Sour Gummy King',music:'w2'}];
const OUTFITS=[{id:'bow',n:'Pink Bow',need:0},{id:'rainbow',n:'Rainbow Bow',need:3},{id:'flowers',n:'Flower Crown',need:6},{id:'bunny',n:'Bunny Ears',need:9},{id:'tiara',n:'Princess Tiara',need:12},{id:'unicorn',n:'Unicorn Horn',need:16},{id:'glasses',n:'Heart Glasses',need:20},{id:'wings',n:'Fairy Wings',need:24},{id:'crown',n:'Queen Crown',need:30}];
const DOODLE_NEED=8;
const LV=(w,l)=>w+'-'+l;
function totalStars(){let n=0;for(const k in S.stars)n+=S.stars[k]||0;return n}
function unlocked(w,l){if(w===0&&l===0)return true;if(l>0)return !!S.stars[LV(w,l-1)];return !!S.stars[LV(w-1,3)]}
function nextLevel(){for(let w=0;w<3;w++)for(let l=0;l<4;l++)if(!S.stars[LV(w,l)])return[w,l];return[2,3]}

// ---------------- state ----------------
let scene='title',T=0,sceneT=0,DT=0.016,btns=[],pressed=null,fx=[],toasts=[],shake=0,flash=0,TR={t:0,dur:0.6,mode:'open'};
let G=null; // current level/boss state
function go(s){scene=s;sceneT=0;btns=[];pressed=null;fx=[];TR={t:0,dur:0.6,mode:'open'};if(window.__onScene)window.__onScene(s)}

// ---------------- input ----------------
function lp(e){return{x:e.clientX/SC,y:e.clientY/SC}}
function hitBtn(p){for(let i=btns.length-1;i>=0;i--){const b=btns[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)return b}return null}
cv.addEventListener('pointerdown',e=>{e.preventDefault();AU.unlock();const p=lp(e);const b=hitBtn(p);if(b){pressed={b,id:e.pointerId,t:performance.now()};return}tapAt(p)},{passive:false});
addEventListener('pointerup',e=>{if(!pressed||pressed.id!==e.pointerId)return;const p=lp(e),b=hitBtn(p),pb=pressed.b;pressed=null;if(b===pb&&!pb.off){AU.play('ui_tap',{vol:0.6});pb.fn()}});
addEventListener('pointercancel',()=>{pressed=null});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){AU.unlock();tapAt({x:W/2,y:H/2})}});
function tapAt(p){if(scene==='level'||scene==='boss'){if(G&&!G.paused)jump()}else if(scene==='party')partyTap(p);else if(scene==='title'){}}
function btn(id,x,y,w,h,fn,o){const b=Object.assign({id,x,y,w,h,fn},o||{});btns.push(b);return b}

// ---------------- drawing helpers ----------------
function rr(x,y,w,h,r){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,r);else{cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}}
function text(s,x,y,sz,col,o){o=o||{};cx.font=(o.w||900)+' '+sz+'px '+FONT;cx.textAlign=o.al||'center';cx.textBaseline='middle';if(o.stroke){cx.lineJoin='round';cx.lineWidth=o.sw||sz*0.22;cx.strokeStyle=o.stroke;cx.strokeText(s,x,y)}cx.fillStyle=col;cx.fillText(s,x,y)}
function hexRGB(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function tint(h,a){const c=hexRGB(h);return a>=0?'rgb('+c.map(v=>Math.round(v+(255-v)*a)).join(',')+')':'rgb('+c.map(v=>Math.round(v*(1+a))).join(',')+')'}
function pill(b,col,label,sz,o){o=o||{};const down=pressed&&pressed.b===b,pr=down?5:0,sc=(b.sc==null?1:b.sc)*(down?0.95:1);if(sc<=0.01)return;
  cx.save();cx.globalAlpha=b.off?0.55:1;const mx=b.x+b.w/2,my=b.y+b.h/2;cx.translate(mx,my);cx.scale(sc,sc);cx.translate(-mx,-my);const r=b.r||b.h/2;
  cx.fillStyle='rgba(150,30,100,.24)';rr(b.x+2,b.y+10,b.w-4,b.h,r);cx.fill();
  cx.fillStyle=tint(col,-0.3);rr(b.x,b.y+pr+6,b.w,b.h,r);cx.fill();
  const g=cx.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,tint(col,0.35));g.addColorStop(0.55,col);g.addColorStop(1,tint(col,-0.08));cx.fillStyle=g;rr(b.x,b.y+pr,b.w,b.h,r);cx.fill();
  const hg=cx.createLinearGradient(0,b.y,0,b.y+b.h*0.5);hg.addColorStop(0,'rgba(255,255,255,.7)');hg.addColorStop(1,'rgba(255,255,255,.06)');cx.fillStyle=hg;rr(b.x+9,b.y+pr+5,b.w-18,b.h*0.42,b.h*0.21);cx.fill();
  cx.strokeStyle='#fff';cx.lineWidth=4.5;rr(b.x,b.y+pr,b.w,b.h,r);cx.stroke();
  if(label)text(label,b.x+b.w/2,b.y+b.h/2+pr+2,sz||34,'#fff',{stroke:o.stroke||'rgba(150,20,90,.55)',sw:7});cx.restore()}
function panel(x,y,w,h,r){cx.save();cx.fillStyle='rgba(150,30,100,.16)';rr(x+1,y+7,w,h,r);cx.fill();const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,.97)');g.addColorStop(1,'rgba(255,224,242,.93)');cx.fillStyle=g;rr(x,y,w,h,r);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=3.5;rr(x,y,w,h,r);cx.stroke();cx.strokeStyle='rgba(255,143,196,.5)';cx.lineWidth=2;rr(x+4,y+4,w-8,h-8,Math.max(2,r-4));cx.stroke();cx.restore()}
function shadowEl(x,y,w,a){if(a<=0.01)return;cx.save();cx.translate(x,y);cx.scale(1,0.22);const g=cx.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'rgba(110,25,85,'+(a*1.3)+')');g.addColorStop(1,'rgba(110,25,85,0)');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,w,0,TAU);cx.fill();cx.restore()}
const SPRC={};
function sprite(key,w,h,ox,oy,draw){let s=SPRC[key];if(s)return s;const c=document.createElement('canvas'),K=2;c.width=w*K;c.height=h*K;const g=c.getContext('2d');g.scale(K,K);g.translate(ox,oy);draw(g);s=SPRC[key]={c,w,h,ox,oy};return s}
function blit(s,x,y,sx,sy,rot,al){cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);cx.scale(sx,sy);if(al!=null)cx.globalAlpha*=al;cx.drawImage(s.c,-s.ox,-s.oy,s.w,s.h);cx.restore()}
function babyBean(x,y,s,col,o){o=o||{};const sp=sprite('baby'+col,110,140,55,126,g=>A.bean(g,'baby',0,0,1,{col,t:0}));const sq=o.sq||0;blit(sp,x,y,s*(1+sq*0.34)*(o.flip?-1:1),s*(1-sq*0.34),o.rot||0)}
function candyS(x,y,s,ci){const sp=sprite('candy'+(ci%6),70,44,35,22,g=>A.candy(g,0,0,1,ci,0));blit(sp,x,y,s,s,Math.sin(T*3+ci)*0.25-Math.sin(ci)*0.25)}
function drawTrans(dt){if(!TR)return;TR.t+=dt/TR.dur;const k=cl01(TR.t),R=Math.hypot(W,H)*0.62;let r;
  if(TR.mode==='open'){if(k>=1){TR=null;return}r=eio(k)*R}else{r=(1-eio(k))*R;if(k>=1&&TR.cb){const cb=TR.cb;TR.cb=null;cb()}}
  const x=W/2,y=H/2;cx.save();const g=cx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#ff9ccf');g.addColorStop(1,'#ffc2e4');cx.fillStyle=g;cx.beginPath();cx.rect(-4,-4,W+8,H+8);if(r>0)cx.arc(x,y,r,0,TAU);cx.fill('evenodd');
  if(r>2){cx.lineWidth=16;cx.strokeStyle='#fff';cx.beginPath();cx.arc(x,y,r,0,TAU);cx.stroke();cx.lineWidth=6;cx.strokeStyle='#ff6fb4';cx.beginPath();cx.arc(x,y,r+11,0,TAU);cx.stroke();for(let i=0;i<16;i++){const a=i*TAU/16+T*0.6;A.sparkle(cx,x+Math.cos(a)*(r+30),y+Math.sin(a)*(r+30),7,'#fff',0.9)}}
  cx.restore()}
function titleText(s,x,y,sz){cx.save();cx.font='900 '+sz+'px '+FONT;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
  cx.lineWidth=sz*0.34;cx.strokeStyle='#b8327a';cx.strokeText(s,x,y+sz*0.06);cx.lineWidth=sz*0.2;cx.strokeStyle='#fff';cx.strokeText(s,x,y);
  const g=cx.createLinearGradient(0,y-sz/2,0,y+sz/2);g.addColorStop(0,'#ffb3dc');g.addColorStop(0.5,'#ff5fae');g.addColorStop(1,'#e23d8f');cx.fillStyle=g;cx.fillText(s,x,y);
  cx.globalAlpha=0.5;cx.fillStyle='#fff';cx.fillText(s,x-2,y-sz*0.04);cx.restore()}

// ---------------- backgrounds (cached layers) ----------------
let bgCache={};
function layer(key,w,h,draw){const k=key+'|'+w+'|'+h;if(bgCache[k])return bgCache[k];const c=document.createElement('canvas');c.width=Math.ceil(w*DPR*0.75);c.height=Math.ceil(h*DPR*0.75);const g=c.getContext('2d');g.scale(DPR*0.75,DPR*0.75);draw(g,w,h);bgCache[k]=c;return c}
function drawLayer(img,w,h,off,y){const x=-((off%w)+w)%w;cx.drawImage(img,x,y,w,h);cx.drawImage(img,x+w,y,w,h);if(x+2*w<W)cx.drawImage(img,x+2*w,y,w,h)}
function bgFar(wi){const Wd=WORLDS[wi];return layer('far'+wi,1400,420,(g,w,h)=>{const r=seeded(7+wi);
  if(wi===0){for(let i=0;i<9;i++){const x=i*170+r()*60-40,rad=110+r()*90,col=Wd.hill[i%Wd.hill.length];const gg=g.createRadialGradient(x-rad*0.3,h-rad*0.9,10,x,h-rad*0.4,rad*1.1);gg.addColorStop(0,'#fff');gg.addColorStop(0.25,col);gg.addColorStop(1,col);g.fillStyle=gg;g.beginPath();g.ellipse(x,h,rad,rad*1.05,0,Math.PI,0);g.fill();
    g.fillStyle='rgba(255,255,255,.75)';for(let k=0;k<8;k++){g.fillRect(x-rad*0.7+r()*rad*1.4,h-r()*rad*0.9,3,3)}}}
  else if(wi===1){for(let i=0;i<8;i++){const x=i*190+r()*60,hh=160+r()*150,ww=150+r()*80;g.fillStyle=Wd.hill[i%2];g.beginPath();g.moveTo(x-ww,h);g.quadraticCurveTo(x-ww*0.3,h-hh*1.1,x,h-hh);g.quadraticCurveTo(x+ww*0.3,h-hh*1.1,x+ww,h);g.fill();
    g.fillStyle='#fff6ea';g.beginPath();g.moveTo(x-ww*0.42,h-hh*0.78);g.quadraticCurveTo(x,h-hh*1.12,x+ww*0.42,h-hh*0.78);for(let k=4;k>=-4;k--)g.quadraticCurveTo(x+k*ww*0.1+ww*0.05,h-hh*0.62-(k%2?20:0),x+k*ww*0.1,h-hh*0.72);g.fill()}}
  else{for(let i=0;i<7;i++){const x=i*210+r()*60,hh=160+r()*170,ww=46+r()*30;g.fillStyle=Wd.hill[i%3];g.fillRect(x-ww/2,h-hh,ww,hh);g.beginPath();g.moveTo(x-ww/2-10,h-hh);g.lineTo(x,h-hh-ww*1.4);g.lineTo(x+ww/2+10,h-hh);g.fill();
    g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x-8,h-hh+30,16,22);g.fillStyle=Wd.hill[(i+1)%3];g.fillRect(x+ww/2,h-hh*0.55,90,hh*0.55);for(let k=0;k<4;k++)g.fillRect(x+ww/2+k*24,h-hh*0.55-14,14,14)}}})}
function bgMid(wi){return layer('mid'+wi,1600,360,(g,w,h)=>{const r=seeded(31+wi);
  if(wi===0){for(let i=0;i<8;i++){const x=i*200+r()*80,th=150+r()*120,rad=34+r()*22;g.fillStyle='#fff';g.fillRect(x-4,h-th,8,th);const cols=[['#ff6fae','#fff'],['#7fd6ff','#fff'],['#b48cff','#fff'],['#ffd34d','#fff']][i%4];
    for(let k=0;k<14;k++){g.fillStyle=cols[k%2];g.beginPath();g.moveTo(x,h-th);g.arc(x,h-th,rad,k*TAU/14,(k+1)*TAU/14);g.fill()}g.strokeStyle=cols[0];g.lineWidth=3;g.beginPath();g.arc(x,h-th,rad,0,TAU);g.stroke();
    // gumdrops
    const gx=x+90+r()*30,gc=['#ff7ab6','#7fe3bd','#ffd34d','#b48cff'][i%4];g.fillStyle=gc;g.beginPath();g.moveTo(gx-28,h);g.quadraticCurveTo(gx-30,h-50,gx,h-52);g.quadraticCurveTo(gx+30,h-50,gx+28,h);g.fill();g.fillStyle='rgba(255,255,255,.7)';for(let k=0;k<6;k++)g.fillRect(gx-18+r()*36,h-44+r()*36,3,3)}}
  else if(wi===1){for(let i=0;i<7;i++){const x=i*230+r()*80;// ice cream cone trees
    g.fillStyle='#e7a85a';g.beginPath();g.moveTo(x-26,h-120);g.lineTo(x,h);g.lineTo(x+26,h-120);g.fill();g.strokeStyle='#c27d32';g.lineWidth=2;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x-22+k*10,h-120);g.lineTo(x-8+k*5,h-40);g.stroke()}
    const sc=['#ffc0dc','#fff3d6','#c9f0d9','#8a4f2a'];for(let k=0;k<2;k++){g.fillStyle=sc[(i+k)%4];g.beginPath();g.arc(x,h-140-k*44,34-k*4,0,TAU);g.fill()}g.fillStyle='#ff3f6f';g.beginPath();g.arc(x,h-218,8,0,TAU);g.fill();
    const cx2=x+110;g.fillStyle='#fff';g.fillRect(cx2-5,h-170,10,170);g.strokeStyle='#ff4f7f';g.lineWidth=7;for(let k=0;k<170;k+=22){g.beginPath();g.moveTo(cx2-5,h-k);g.lineTo(cx2+5,h-k-10);g.stroke()}g.beginPath();g.lineWidth=10;g.strokeStyle='#fff';g.arc(cx2+18,h-170,23,Math.PI,0);g.stroke()}}
  else{for(let i=0;i<9;i++){const x=i*180+r()*60,hh=120+r()*110;g.fillStyle=['#ffd0ef','#e2d0ff','#d0f0ff'][i%3];g.fillRect(x-22,h-hh,44,hh);g.fillStyle='rgba(255,255,255,.8)';for(let k=0;k<12;k++){g.fillStyle=['#ff6fae','#7fd6ff','#ffd34d','#fff'][k%4];g.fillRect(x-18+r()*34,h-hh+r()*hh,6,3)}
    g.fillStyle='#ff9ccc';g.beginPath();g.arc(x,h-hh,26,Math.PI,0);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,h-hh-28,8,0,TAU);g.fill()}}})}
function cloud(c,x,y,s,col){c.save();const pf=[[0,0,40],[36,-14,34],[70,0,36],[34,10,38],[-30,8,26],[100,10,24]];c.globalAlpha=0.5;c.fillStyle='#ff9fd2';pf.forEach(p=>{c.beginPath();c.arc(x+p[0]*s,y+p[1]*s+9*s,p[2]*s,0,TAU);c.fill()});c.globalAlpha=0.94;c.fillStyle=col;pf.forEach(p=>{c.beginPath();c.arc(x+p[0]*s,y+p[1]*s,p[2]*s,0,TAU);c.fill()});c.globalAlpha=0.55;c.fillStyle='#fff';pf.slice(0,4).forEach(p=>{c.beginPath();c.arc(x+p[0]*s-6*s,y+p[1]*s-8*s,p[2]*s*0.55,0,TAU);c.fill()});c.restore()}
function photoBG(key,cam,camY,fac){const im=A.im(key);if(!im)return false;const ih=H*1.14,iw=ih*im.naturalWidth/im.naturalHeight,lim=(ih-H)/2,y=-lim+clamp(camY*0.12,-lim,lim),pos=cam*fac,base=Math.floor(pos/iw),off=-(pos-base*iw);
  for(let k=0;off+k*iw<W+2;k++){const x=off+k*iw;if((base+k)&1){cx.save();cx.translate(x+iw+1,y);cx.scale(-1,1);cx.drawImage(im,0,0,iw+1,ih);cx.restore()}else cx.drawImage(im,x,y,iw+1,ih)}return true}
function midPhoto(wi,cam,camY){const im=A.im('mid_w'+wi);if(!im)return;const mh=H*0.27,mw=mh*im.naturalWidth/im.naturalHeight,pos=cam*0.3,base=Math.floor(pos/mw),off=-(pos-base*mw),by=GY+camY*0.65+16;cx.save();cx.globalAlpha=wi===1?0.6:0.86;
  for(let k=0;off+k*mw<W+2;k++){const x=off+k*mw;if((base+k)&1){cx.save();cx.translate(x+mw+1,by-mh);cx.scale(-1,1);cx.drawImage(im,0,0,mw+1,mh);cx.restore()}else cx.drawImage(im,x,by-mh,mw+1,mh)}cx.restore()}
function drawSky(wi,cam,camY,key,nomid){camY=camY||0;const Wd=WORLDS[wi];
  if(photoBG(key||('bg_w'+wi),cam,camY,key?0.5:0.06)){const wash=cx.createLinearGradient(0,0,0,H);wash.addColorStop(0,'rgba(255,248,252,.06)');wash.addColorStop(0.55,'rgba(255,244,250,.14)');wash.addColorStop(1,'rgba(255,240,248,.34)');cx.fillStyle=wash;cx.fillRect(0,0,W,H);
    if(!nomid)midPhoto(wi,cam,camY);
    const mg=cx.createLinearGradient(0,GY-160+camY*0.5,0,GY+camY*0.5);mg.addColorStop(0,'rgba(255,255,255,0)');mg.addColorStop(1,wi===1?'rgba(255,236,220,.45)':'rgba(255,240,250,.45)');cx.fillStyle=mg;cx.fillRect(0,GY-160+camY*0.5,W,160);
    for(let i=0;i<20;i++){const x=((i*211-cam*0.7-T*12)%(W+100)+W+100)%(W+100)-50,y=70+(i*97)%(GY-150)+Math.sin(T*0.8+i)*14+camY*0.7;A.sparkle(cx,x,y,2.2+(i%3)*1.4,'#fff',0.3+0.35*Math.sin(T*2+i))}return}
const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,Wd.sky[0]);g.addColorStop(0.6,Wd.sky[1]);g.addColorStop(1,Wd.sky[2]);cx.fillStyle=g;cx.fillRect(0,0,W,H);
  if(wi===2){for(let i=0;i<30;i++){const x=((i*137)%W),y=(i*61)%(H*0.45);A.sparkle(cx,x,y+camY*0.1,3+(i%3),'#fff',0.5+0.5*Math.sin(T*2+i))}}
  else{cx.save();const sg=cx.createRadialGradient(W-130,110,10,W-130,110,150);sg.addColorStop(0,'rgba(255,248,190,.95)');sg.addColorStop(0.35,'rgba(255,240,170,.55)');sg.addColorStop(1,'rgba(255,240,170,0)');cx.fillStyle=sg;cx.fillRect(W-300,0,300,280);cx.restore()}
  for(let i=0;i<6;i++){const x=((i*260-cam*0.08-T*8)%(W+300)+W+300)%(W+300)-150,y=60+((i*53)%140)+camY*0.1;cloud(cx,x,y,0.8+(i%3)*0.25,i%2?'#fff':(wi===1?'#ffe2ef':'#ffd6ee'))}
  const far=bgFar(wi);drawLayer(far,1400,420,cam*0.2,GY-380+camY*0.35);
  const mg=cx.createLinearGradient(0,GY-200+camY*0.5,0,GY+camY*0.5);mg.addColorStop(0,'rgba(255,255,255,0)');mg.addColorStop(1,wi===1?'rgba(255,236,220,.55)':'rgba(255,240,250,.55)');cx.fillStyle=mg;cx.fillRect(0,GY-200+camY*0.5,W,200);
  const mid=bgMid(wi);drawLayer(mid,1600,360,cam*0.45,GY-330+camY*0.65);
  for(let i=0;i<20;i++){const x=((i*211-cam*0.7-T*12)%(W+100)+W+100)%(W+100)-50,y=70+(i*97)%(GY-150)+Math.sin(T*0.8+i)*14+camY*0.7;A.sparkle(cx,x,y,2.2+(i%3)*1.4,'#fff',0.3+0.35*Math.sin(T*2+i))}}
function drawFore(wi,cam){const im=layer('bokeh',128,128,(g)=>{const r=g.createRadialGradient(64,64,4,64,64,60);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(0.8,'rgba(255,200,235,.35)');r.addColorStop(0.93,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.beginPath();g.arc(64,64,62,0,TAU);g.fill()});
  cx.save();for(let i=0;i<6;i++){const sz=70+(i*37)%70,x=((i*397-cam*1.5+T*6)%(W+300)+W+300)%(W+300)-150,y=(i*173)%(H*0.62)+30+Math.sin(T*0.6+i)*18;cx.globalAlpha=0.2+0.05*(i%3);cx.drawImage(im,x-sz,y-sz,sz*2,sz*2)}cx.restore()}

// ---------------- level generator ----------------
const GRAV=2500,JV=880,JV2=800,TRAMPV=1280;
function genLevel(w,l){const R=seeded(1000+w*97+l*31+7);const Wd=WORLDS[w];
  const L={w,l,ground:[],gaps:[],plats:[],items:[],haz:[],taffy:[],tramps:[],checks:[],end:0,ncandy:0,hints:[]};
  let x=0,gs=0,ci=0;
  const flat=n=>{x+=n};
  const gap=g=>{L.ground.push({x0:gs,x1:x});L.gaps.push({x0:x,x1:x+g,falls:0});x+=g;gs=x};
  const candy=(cx0,h)=>{L.items.push({k:'candy',x:cx0,h,c:(ci++)%6,ph:R()*6});L.ncandy++};
  const line=(x0,n,h,st)=>{for(let i=0;i<n;i++)candy(x0+i*(st||75),h)};
  const arc=(x0,wd,n,base,peak)=>{for(let i=0;i<n;i++){const t=n===1?0.5:i/(n-1);candy(x0+wd*t,base+peak*4*t*(1-t))}};
  const gmin=110+w*10,gmax=Wd.gmax+l*8;
  const C={
   start(){line(x+260,4,46,80);flat(720)},
   run(){if(R()<0.5)line(x+90,5,46,80);else arc(x+90,400,6,46,70);flat(580)},
   gap(){flat(230);const g=Math.round(lerp(gmin,gmax,R()));arc(x-50,g+100,5,70,90);L.hints.push({x:x,k:'gap'});gap(g);flat(230)},
   blob(){const x0=x;flat(640);L.haz.push({k:'blob',x:x0+380,ph:R()*6,hop:w>0||l>1});arc(x0+300,170,4,80,90);L.hints.push({x:x0+380,k:'blob'})},
   gob(){const x0=x;flat(760);L.haz.push({k:'gob',x:x0+720,r:30,rot:0,sp:120+w*15,act:false});line(x0+120,3,46,80)},
   taffy(){const x0=x;flat(720);L.taffy.push({x0:x0+200,x1:x0+430});arc(x0+170,300,5,70,100)},
   plats(){const x0=x;flat(980);L.plats.push({x0:x0+160,x1:x0+400,h:125},{x0:x0+500,x1:x0+760,h:225});line(x0+200,4,171,62);line(x0+540,4,271,66);if(R()<0.5)candy(x0+900,46)},
   tramp(){const x0=x;flat(820);L.tramps.push({x:x0+260,sq:0});arc(x0+300,430,6,160,190)},
   drops(){const x0=x;flat(780);L.haz.push({k:'drop',x:x0+330,y:-560,vy:0,st:0},{k:'drop',x:x0+600,y:-560,vy:0,st:0});line(x0+150,6,46,90)},
   river(){flat(220);const g1=Math.round(lerp(gmin,gmax-20,R()));arc(x-40,g1+80,4,70,80);gap(g1);flat(150);candy(x-75,46);const g2=Math.round(lerp(gmin,gmax-20,R()));arc(x-40,g2+80,4,70,80);gap(g2);flat(220)},
   check(){L.checks.push({x:x+200,on:false});flat(420)},
   heart(){L.items.push({k:'heart',x:x+260,h:120});flat(460)},
   doodle(){L.items.push({k:'doodle',x:x+260,h:95});flat(520)},
   baby(kind){const x0=x;const col=['mint','lav','lemon','sky','peach'][(w*3+l+L.items.filter(i=>i.k==='baby').length)%5];
     if(kind===0){L.items.push({k:'baby',x:x0+300,h:58,col});flat(540)}
     else if(kind===1){L.items.push({k:'baby',x:x0+300,h:150,col});line(x0+150,2,46,70);flat(560)}
     else{L.plats.push({x0:x0+180,x1:x0+440,h:125});L.items.push({k:'baby',x:x0+330,h:125+58,col});line(x0+210,2,171,60);flat(600)}},
   goal(){flat(260);L.end=x+260;flat(1600)}};
  let pool;
  if(w===0&&l===0)pool=['run','gap','run','blob','gap','plats','tramp','run'];
  else if(w===0)pool=['run','gap','gap','blob','blob','taffy','plats','tramp'].concat(l>1?['gob']:[]);
  else if(w===1)pool=['run','gap','river','river','blob','gob','gob','taffy','plats','tramp'];
  else pool=['run','gap','river','blob','gob','taffy','plats','tramp','drops','drops','gap'];
  const N=14+w*2+l*2,seq=['start'],bk=[0,1,2].sort(()=>R()-0.5);
  const special={[Math.round(N*0.2)]:'baby0',[Math.round(N*0.36)]:'check',[Math.round(N*0.44)]:'doodle',[Math.round(N*0.52)]:'baby1',[Math.round(N*0.62)]:'heart',[Math.round(N*0.7)]:'check',[Math.round(N*0.84)]:'baby2'};
  let last='';for(let i=1;i<=N;i++){if(special[i]){seq.push(special[i]);continue}let c;do{c=pool[Math.floor(R()*pool.length)]}while(c===last&&pool.length>1);last=c;seq.push(c)}
  if(w===0&&l===0){seq.splice(1,0,'run')}
  seq.push('goal');
  for(const s of seq){if(s.startsWith('baby'))C.baby(bk[+s[4]]);else C[s]()}
  L.ground.push({x0:gs,x1:x+400});L.ground[0].x0=-2000;return L}

// ---------------- level play ----------------
const MAXH=5;
function startLevel(w,l){AU.unlock();const L=genLevel(w,l);const P={x:120,y:0,vy:0,on:true,j:0,coy:0,buf:0,sq:0,inv:0,bump:0,stuck:0,hist:[],face:'',faceT:0};
  G={kind:'level',w,l,L,P,cam:0,camY:0,zoom:1,hearts:MAXH,score:0,got:0,babies:[],helper:0,shield:false,lastCheck:120,t:0,done:false,doneT:0,frozen:0.6,hint:null,hintDone:{},paused:false,hits:0,said:{},combo:0,comboT:0};
  go('level');AU.music(WORLDS[w].music);
  const intro=l===0?['w1','w2','w3'][w]:(S.char==='doodle'?'go_d':'go');setTimeout(()=>{AU.say(intro);if(w===0&&l===0&&!S.seen.tap)setTimeout(()=>AU.say('tap'),1300)},250)}
function hero(){return S.char==='doodle'?'doodle':'zoe'}
function jump(){const P=G.P;if(G.kind==='boss'){bossJump();return}if(G.done||G.frozen>0){P.buf=0.15;return}
  if(G.hint){G.hint=null;S.seen.tap=1}
  if(P.on||P.coy>0){P.vy=-JV*(P.stuck>0?0.86:1);P.on=false;P.coy=0;P.j=1;P.sq=0.42;AU.jumpS(false);AU.play('jump',{vol:0.6,rate:rnd(0.95,1.1)});puff(P.x,P.y,6)}
  else if(P.j<2){P.vy=-JV2;P.j=2;P.sq=0.25;AU.jumpS(true);AU.play('boing',{vol:0.5,rate:1.25});spin(P);fx.push({k:'ring',x:P.x,y:P.y-40,life:0.4,t:0,col:'#fff',r:34});for(let i=0;i<8;i++)fx.push({k:'spark',x:P.x,y:P.y-40,vx:rnd(-160,160),vy:rnd(-160,160),life:0.5,t:0,col:pick(['#fff','#ffd6f0','#fff4a8'])})}
  else P.buf=0.15}
function spin(P){P.rot=TAU}
function puff(x,y,n){for(let i=0;i<n;i++)fx.push({k:'puff',x:x+rnd(-14,14),y:y-4,vx:rnd(-60,60),vy:rnd(-60,-10),life:0.45,t:0,r:rnd(6,11)})}
function burst(x,y,n,cols){for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(120,320);fx.push({k:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(0.4,0.8),t:0,col:pick(cols||['#fff','#ff9ccc','#fff27a','#9ad6ff'])})}}
function confetti(n){for(let i=0;i<n;i++)fx.push({k:'conf',sx:rnd(0,W),sy:rnd(-200,-10),vx:rnd(-40,40),vy:rnd(120,260),life:3.5,t:0,col:pick(['#ff6fae','#ffd34d','#7fd6ff','#b48cff','#7fe3bd','#fff']),r:rnd(0,6)})}
function pickupFX(it,kind){const col=A.CC[(it.c||0)%6],wy=-it.h,sx=it.x-G.cam,sy=GY+wy+G.camY;
  const cols=kind==='candy'?[col[0],col[1],'#fff']:kind==='baby'?['#fff','#ffd6f0','#c8f7ff','#fff27a']:kind==='heart'?['#ff5f9a','#fff','#ffc0dd']:['#ffb050','#fff','#ffe0a0'];
  const n=kind==='candy'?9:26;for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(120,340);fx.push({k:'bit',x:it.x,y:wy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,life:rnd(0.5,0.9),t:0,col:pick(cols),rot:rnd(0,TAU),vr:rnd(-14,14),sz:rnd(2.5,kind==='candy'?5:6.5)})}
  const ns=kind==='candy'?3:10;for(let i=0;i<ns;i++){const a=rnd(0,TAU),v=rnd(80,260);fx.push({k:'spark',x:it.x,y:wy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(0.4,0.8),t:0,col:pick(['#fff','#fff4a8',cols[0]])})}
  fx.push({k:'ring',x:it.x,y:wy,life:kind==='candy'?0.35:0.55,t:0,col:'#fff',r:kind==='candy'?26:52});const g=G;
  if(kind==='candy')fx.push({k:'fly',sx,sy,tx:W-212,ty:45,life:0.6,t:0,col:col[0],cb:()=>{g.sb=1}});
  else if(kind==='baby'){const i=Math.min(2,G.babies.length-1);fx.push({k:'fly',sx,sy,tx:W-440+40+i*48,ty:46,life:0.75,t:0,col:'#fff',cb:()=>{g.sb=1}})}
  else if(kind==='heart')fx.push({k:'fly',sx,sy,tx:232+Math.min(MAXH-1,G.hearts-1)*42,ty:47,life:0.6,t:0,col:'#ff7fb0'})}
function surfaceAt(x,prevY,y){// returns surface y (<=0) the player lands on, or null
  let best=null;for(const p of G.L.plats){if(x>=p.x0-14&&x<=p.x1+14){const sy=-p.h;if(prevY<=sy+1&&y>=sy&&(best===null||sy<best))best=sy}}
  if(best!==null)return best;for(const g of G.L.ground)if(x>=g.x0-16&&x<=g.x1+16){if(prevY<=1&&y>=0)return 0}return null}
function supported(x,y){if(y===0){for(const g of G.L.ground)if(x>=g.x0-16&&x<=g.x1+16)return true;for(const p of G.L.plats)if(p.h===0&&x>=p.x0-14&&x<=p.x1+14)return true;return false}for(const p of G.L.plats)if(-p.h===y&&x>=p.x0-14&&x<=p.x1+14)return true;return false}
function hurt(src){const P=G.P;if(P.inv>0||G.done)return;
  if(G.shield){G.shield=false;G.helper=Math.min(G.helper,1.2);AU.play('toot',{vol:0.9});AU.say('shield',{force:true});P.inv=1;burst(P.x,P.y-40,16,['#c8ffb0','#fff','#ffe0f0']);if(src)src.dead=true;return}
  G.hearts--;G.hits++;P.inv=1.7;P.bump=0.32;P.vy=-430;P.on=false;P.face='ouch';P.faceT=0.8;shake=8;AU.play('thud',{vol:0.6});AU.play('squeak',{vol:0.5});AU.say(pick(['ouch1','ouch2','ouch3']));
  if(G.hearts<=0)outOfHearts()}
function outOfHearts(){const P=G.P;G.hearts=MAXH;AU.say('refill',{force:true});AU.play('magic');P.hist=[];P.x=Math.max(120,G.lastCheck);P.y=0;P.vy=0;P.on=true;P.inv=2;P.bump=0;G.frozen=1.2;G.cam=P.x-W*0.28;resetHazardsNear(P.x);burst(P.x,-40,26,['#ff5f9a','#fff','#ffb3d4'])}
function resetHazardsNear(x){for(const h of G.L.haz)if(h.k==='gob'&&h.act&&Math.abs(h.x-x)<W){h.dead=true}}
function fell(){const P=G.P;const gp=G.L.gaps.find(g=>P.x>=g.x0-30&&P.x<=g.x1+60)||G.L.gaps.filter(g=>g.x0<P.x).pop();
  AU.play('splash');AU.say('splash');shake=6;for(let i=0;i<14;i++)fx.push({k:'drop2',x:P.x,y:30,vx:rnd(-160,160),vy:rnd(-520,-200),life:0.8,t:0,col:WORLDS[G.w].liquid[0]});
  G.hearts--;G.hits++;if(gp){gp.falls++;P.x=Math.max(gp.x0-170,0);if(gp.falls>=2&&!gp.bridge){gp.bridge=true;G.L.plats.push({x0:gp.x0-10,x1:gp.x1+10,h:0,bridge:true});setTimeout(()=>AU.say('bridge',{force:true}),900)}}
  P.hist=[];P.y=0;P.vy=0;P.on=true;P.j=0;P.inv=1.6;P.bump=0;G.frozen=0.9;G.babyWarp=true;if(G.hearts<=0){G.hearts=MAXH;setTimeout(()=>AU.say('refill'),1300)}}
function updLevel(dt){const L=G.L,P=G.P,Wd=WORLDS[G.w];G.t+=dt;
  if(G.frozen>0){G.frozen-=dt;if(G.frozen<=0&&P.buf>0){P.buf=0;jump()}}
  // tutorial hint (first level): slow down before the first gap/blob until she taps
  let slow=1;if(G.w===0&&G.l===0&&!S.seen.tap){const h=L.hints.find(h=>!G.hintDone[h.x]&&h.x>P.x);if(h&&h.x-P.x<(h.k==='gap'?150:200)&&P.on){G.hint=h;slow=0.25}if(G.hint&&!P.on){G.hintDone[G.hint.x]=1;G.hint=null}if(h&&h.x<P.x)G.hintDone[h.x]=1}
  dt*=slow;
  const prevY=P.y;let sp=Wd.speed;
  P.stuck=0;if(P.on&&P.y===0)for(const t of L.taffy)if(P.x>t.x0&&P.x<t.x1){P.stuck=1;sp*=0.42;if(!G.said.sticky){G.said.sticky=1;AU.say('sticky')}if(Math.random()<dt*6)AU.play('slide',{vol:0.25,rate:rnd(0.8,1.2)})}
  if(G.frozen>0)sp=0;if(G.done)sp=Wd.speed*0.8;if(P.bump>0){P.bump-=dt;sp=-200}
  P.x+=sp*dt;if(P.x<20)P.x=20;
  if(!P.on){P.vy+=GRAV*dt;P.y+=P.vy*dt;P.coy-=dt;const s=surfaceAt(P.x,prevY,P.y);if(s!==null&&P.vy>=0){P.y=s;if(P.vy>500){P.sq=0.5;puff(P.x,s,6);AU.landS();AU.play('pop',{vol:0.2,rate:0.7})}P.vy=0;P.on=true;P.j=0;
      // trampolines
      if(s===0)for(const t of L.tramps)if(Math.abs(P.x-t.x)<52){P.vy=-TRAMPV;P.on=false;P.j=1;t.sq=1;AU.play('boing',{vol:0.9});spin(P);burst(t.x,-44,10,['#fff','#ffc0dd'])}
      if(P.on&&P.buf>0){P.buf=0;jump()}}}
  else{if(!supported(P.x,P.y)){P.on=false;P.coy=0.11;P.j=0}else for(const t of L.tramps)if(P.y===0&&Math.abs(P.x-t.x)<40){P.vy=-TRAMPV;P.on=false;P.j=1;t.sq=1;AU.play('boing',{vol:0.9});spin(P)}}
  if(P.y>240)fell();
  if(P.buf>0)P.buf-=dt;if(P.inv>0)P.inv-=dt;P.sq*=Math.pow(0.002,dt);if(P.rot){P.rot=Math.max(0,P.rot-dt*14)}if(P.faceT>0)P.faceT-=dt;
  for(const t of L.tramps)t.sq*=Math.pow(0.002,dt);
  P.hist.push({x:P.x,y:P.y,t:G.t});if(P.hist.length>240)P.hist.shift();
  G.cam+=(P.x-W*0.28+36-G.cam)*(1-Math.exp(-dt*7));G.camY+=(clamp(-P.y*0.34,0,90)-G.camY)*(1-Math.exp(-dt*3.2));G.zoom+=((G.done?1.09:1)-G.zoom)*(1-Math.exp(-dt*2.4));
  // checkpoints
  for(const c of L.checks)if(!c.on&&P.x>c.x){c.on=true;G.lastCheck=c.x;AU.play('levelup',{vol:0.7});AU.say('check');burst(c.x,-170,20)}
  // items
  const pcx=P.x,pcy=P.y-40,mag=G.helper>0;if(G.comboT>0)G.comboT-=dt;else G.combo=0;
  for(const it of L.items){if(it.got)continue;const iy=-it.h;
    if(mag&&it.k==='candy'&&it.x-P.x<300&&it.x-P.x>-60){it.x=lerp(it.x,pcx,Math.min(1,dt*6));it.h=lerp(it.h,-pcy,Math.min(1,dt*6))}
    const d=Math.hypot(it.x-pcx,iy-pcy),rad=it.k==='baby'?66:it.k==='candy'?50:56;
    if(d<rad){it.got=true;
      if(it.k==='candy'){G.got++;G.score+=10;G.combo++;G.comboT=0.6;AU.play('collect',{vol:0.3,rate:1+Math.min(G.combo,10)*0.04});AU.pick(Math.min(8,G.combo-1));pickupFX(it,'candy');if(G.combo===8&&!AU.busy())AU.say(pick(['yum1','yum2','yum3','yum4']))}
      else if(it.k==='baby'){G.babies.push({col:it.col,hop:Math.random()*6});G.score+=100;AU.play('pop');AU.play(pick(['giggle1','giggle2']),{vol:0.7});AU.say('baby'+Math.min(3,G.babies.length),{force:true});pickupFX(it,'baby');shake=3;P.face='open';P.faceT=1}
      else if(it.k==='heart'){G.hearts=Math.min(MAXH,G.hearts+1);G.score+=20;AU.play('kiss');AU.say('heart');pickupFX(it,'heart')}
      else if(it.k==='doodle'){G.helper=11;G.shield=true;AU.play(hero()==='doodle'?'giggle1':'meow',{vol:0.9});AU.say(hero()==='doodle'?'zoehelp':'doodle',{force:true});pickupFX(it,'doodle')}}}
  if(G.helper>0){G.helper-=dt;if(G.helper<=0)G.shield=false}
  // hazards
  for(const h of L.haz){if(h.dead)continue;
    if(h.k==='blob'){h.ph+=dt;h.y=h.hop?-Math.abs(Math.sin(h.ph*2.6))*44:0}
    else if(h.k==='gob'){if(!h.act&&h.x-G.cam<W+60)h.act=true;if(h.act){h.x-=h.sp*dt;h.rot-=h.sp*dt/h.r;let og=false;for(const g of L.ground)if(h.x>=g.x0&&h.x<=g.x1)og=true;if(!og){h.fy=(h.fy||0)+400*dt;if(h.fy>200)h.dead=true}if(h.x<G.cam-200)h.dead=true}h.y=-h.r+(h.fy||0)}
    else if(h.k==='drop'){if(h.st===0&&P.x>h.x-340){h.st=1;AU.play('whoosh',{vol:0.4})}if(h.st===1){h.vy+=1100*dt;h.y+=h.vy*dt;if(h.y>=-14){h.st=2;h.dead=true;burst(h.x,-8,10,['#c8ff90','#fff']);AU.play('pop',{vol:0.4,rate:0.8})}}}
    const hy=h.k==='blob'?h.y-24:h.k==='gob'?h.y:h.y,hr=h.k==='gob'?h.r:h.k==='blob'?24:16;
    const d=Math.hypot(h.x-pcx,hy-pcy);if(d<hr+26){
      if(P.vy>80&&pcy<hy-8&&h.k!=='drop'){// stomp
        P.vy=-640;P.on=false;P.j=1;P.sq=0.4;AU.play('boing',{vol:0.8,rate:0.9});AU.say(pick(['stomp1','stomp2']));G.score+=25;burst(h.x,hy,14,['#c8ff90','#fff','#eaffb0']);if(h.k==='blob')h.dead=true;shake=4}
      else hurt(h)}}
  // goal
  if(!G.done&&P.x>L.end){G.done=true;G.doneT=0;AU.play('tada');AU.say('win',{force:true});confetti(70);P.face='open';P.faceT=3}
  if(G.done){G.doneT+=dt;if(G.doneT>2.2&&!G.res)finishLevel()}}
function babyPos(i){const P=G.P,h=P.hist,lag=0.22*(i+1);let p=h[h.length-1]||P;for(let k=h.length-1;k>=0;k--){if(G.t-h[k].t>=lag){p=h[k];break}p=h[k]}if(G.babyWarp){G.babyWarp=false}return{x:p.x-28*(i+1)*0.4-18,y:p.y}}

// ---------------- level drawing ----------------
let sprinkle=null;
function sprinklePat(wi){const c=document.createElement('canvas');c.width=c.height=90;const g=c.getContext('2d');const r=seeded(99+wi);const cols=['#ff4f9a','#ffd34d','#5ab8ff','#7fe3bd','#b48cff','#fff'];for(let i=0;i<16;i++){g.save();g.translate(r()*90,r()*90);g.rotate(r()*TAU);g.fillStyle=cols[i%cols.length];g.fillRect(-5,-1.5,10,3);g.restore()}return cx.createPattern(c,'repeat')}
function drawGroundSpan(x0,x1,wi){const Wd=WORLDS[wi];const sx0=x0-G.cam,sx1=x1-G.cam;if(sx1<-50||sx0>W+50)return;const a=Math.max(sx0,-50),b=Math.min(sx1,W+50);
  const g=cx.createLinearGradient(0,GY,0,H);g.addColorStop(0,Wd.ground[1]);g.addColorStop(1,Wd.ground[0]);cx.fillStyle=g;cx.fillRect(a,GY+10,b-a,H-GY);
  if(wi===1){cx.strokeStyle='rgba(120,60,20,.35)';cx.lineWidth=3;for(let x=Math.floor((a+G.cam)/40)*40;x<b+G.cam;x+=40){cx.beginPath();cx.moveTo(x-G.cam,GY+20);cx.lineTo(x-G.cam+60,H);cx.moveTo(x-G.cam+60,GY+20);cx.lineTo(x-G.cam,H);cx.stroke()}}
  else{if(!sprinkle||sprinkle.wi!==wi){sprinkle={p:sprinklePat(wi),wi}}cx.save();cx.translate(-G.cam%90,0);cx.fillStyle=sprinkle.p;cx.globalAlpha=0.55;cx.fillRect(a+G.cam%90,GY+40,b-a,H-GY);cx.restore()}
  cx.fillStyle=Wd.ground[2];rr(sx0-6,GY-6,sx1-sx0+12,26,13);cx.fill();
  cx.fillStyle=wi===1?'#fff2dc':wi===2?'#ffd2f0':'#fff';for(let x=Math.ceil(x0/46)*46;x<x1-20;x+=46){const sx=x-G.cam;if(sx<-40||sx>W+40)continue;const dl=14+((x*7)%23);cx.beginPath();cx.ellipse(sx+12,GY+16+dl/2,9,dl/2+4,0,0,TAU);cx.fill()}
  cx.globalAlpha=0.9;for(let x=Math.ceil(x0/28)*28;x<x1;x+=28){const sx=x-G.cam;if(sx<-20||sx>W+20)continue;cx.fillStyle=['#ff4f9a','#ffd34d','#5ab8ff','#7fe3bd','#b48cff'][(x/28)%5|0];cx.fillRect(sx,GY-((x*13)%9)+2,9,3)}cx.globalAlpha=1}
function drawLiquid(wi){const Wd=WORLDS[wi];const y=GY+70;const g=cx.createLinearGradient(0,y,0,H);g.addColorStop(0,Wd.liquid[0]);g.addColorStop(1,Wd.liquid[1]);cx.fillStyle=g;cx.beginPath();cx.moveTo(0,H);for(let x=0;x<=W+20;x+=20)cx.lineTo(x,y+Math.sin(x*0.03+T*3)*6);cx.lineTo(W,H);cx.fill();
  if(wi===2){for(let i=0;i<10;i++)cloud(cx,((i*170-G.cam*0.9)%(W+200)+W+200)%(W+200)-100,y+20+(i%3)*14,0.9,'#fff')}else{cx.strokeStyle='rgba(255,255,255,.4)';cx.lineWidth=3;for(let i=0;i<8;i++){const x=((i*150-G.cam*0.5+T*30)%(W+100)+W+100)%(W+100)-50;cx.beginPath();cx.moveTo(x,y+26+(i%3)*12);cx.quadraticCurveTo(x+16,y+20+(i%3)*12,x+32,y+26+(i%3)*12);cx.stroke()}}}
function drawLevel(){const L=G.L,P=G.P,wi=G.w;let ox=0,oy=0;if(shake>0){ox=rnd(-shake,shake);oy=rnd(-shake,shake)}
  cx.save();cx.translate(ox,oy);drawSky(wi,G.cam,G.camY);cx.save();cx.translate(0,G.camY);if(G.zoom>1.001){const zx=W*0.3,zy=GY-40;cx.translate(zx,zy);cx.scale(G.zoom,G.zoom);cx.translate(-zx,-zy)}drawLiquid(wi);
  for(const g of L.ground)drawGroundSpan(g.x0,g.x1,wi);
  const X=x=>x-G.cam,Y=y=>GY+y;
  if(X(L.end)<W+400)A.castle(cx,X(L.end)+40,Y(10),wi===2?1:0.85,T,wi===2);
  for(const t of L.taffy)if(X(t.x1)>-20&&X(t.x0)<W+20){cx.save();cx.translate(X(0),Y(4));A.taffy(cx,t.x0,t.x1,T,P.stuck);cx.restore();if(P.stuck&&P.x>t.x0&&P.x<t.x1){cx.strokeStyle='rgba(230,140,240,.8)';cx.lineWidth=4;cx.beginPath();cx.moveTo(X(P.x-14),Y(0));cx.quadraticCurveTo(X(P.x-30),Y(-30),X(P.x-8),Y(-50));cx.stroke()}}
  for(const p of L.plats){if(X(p.x1)<-30||X(p.x0)>W+30)continue;if(p.bridge){cx.fillStyle='#fff';for(let x=p.x0;x<p.x1;x+=36){cx.beginPath();cx.ellipse(X(x+18),Y(6),20,15,0,0,TAU);cx.fill()}cx.fillStyle='#ffc0dd';for(let x=p.x0;x<p.x1;x+=36){cx.beginPath();cx.ellipse(X(x+18),Y(-6),16,5,0,0,TAU);cx.fill()}continue}
    const y=Y(-p.h);if(wi===2){cloud(cx,X(p.x0)+20,y+8,0.62,'#ffe6f6');cloud(cx,X(p.x1)-90,y+8,0.62,'#ffe6f6');cx.fillStyle='#ffe6f6';rr(X(p.x0),y-6,p.x1-p.x0,30,15);cx.fill();cx.fillStyle='#ffc8ea';rr(X(p.x0)+6,y,p.x1-p.x0-12,6,3);cx.fill()}
    else{cx.fillStyle=wi===1?'#e7b06a':'#fff';rr(X(p.x0),y-4,p.x1-p.x0,30,14);cx.fill();cx.fillStyle=wi===1?'#8a4f2a':'#ff8fc4';rr(X(p.x0),y-8,p.x1-p.x0,16,8);cx.fill();cx.fillStyle='#fff';for(let x=p.x0+16;x<p.x1-10;x+=30){cx.beginPath();cx.arc(X(x),y+2,6,0,Math.PI);cx.fill()}
      if(wi===1){cx.strokeStyle='rgba(150,90,30,.5)';cx.lineWidth=2;for(let x=p.x0+12;x<p.x1;x+=18){cx.beginPath();cx.moveTo(X(x),y+10);cx.lineTo(X(x),y+24);cx.stroke()}}}}
  for(const t of L.tramps)if(X(t.x)>-80&&X(t.x)<W+80)A.marsh(cx,X(t.x),Y(2),t.sq);
  for(const c of L.checks)if(X(c.x)>-80&&X(c.x)<W+80)A.lolly(cx,X(c.x),Y(2),c.on,T);
  for(const it of L.items){if(it.got)continue;const sx=X(it.x);if(sx<-60||sx>W+60)continue;const sy=Y(-it.h)+Math.sin(T*3+(it.ph||0))*5;
    if(it.k==='candy')candyS(sx,sy,1.15,it.c);
    else if(it.k==='heart')A.heartItem(cx,sx,sy+10,1.1,T);
    else if(it.k==='doodle'){A.bubble(cx,sx,sy,44,T);A.bean(cx,hero()==='doodle'?'zoe':'doodle',sx,sy+32,0.6,{t:T,outfit:S.outfit})}
    else if(it.k==='baby'){A.bubble(cx,sx,sy,46,T);babyBean(sx,sy+30,0.62,it.col,{rot:Math.sin(T*2)*0.15,sq:Math.sin(T*3+it.x)*0.06});if(Math.sin(T*4)>0.7)A.sparkle(cx,sx+30,sy-30,7,'#fff')}}
  for(const h of L.haz){if(h.dead)continue;const sx=X(h.x);if(sx<-80||sx>W+80)continue;
    if(h.k==='blob'){shadowEl(sx,Y(2),36*(1+h.y/260),0.3);A.blob(cx,sx,Y(h.y),1.2,T+h.ph)}
    else if(h.k==='gob'){shadowEl(sx,Y(2),h.r*1.1,0.3);A.gob(cx,sx,Y(h.y),h.r,h.rot)}
    else if(h.k==='drop'){if(h.st<2){cx.fillStyle='rgba(60,120,20,.25)';const sh=h.st===1?clamp(1-(-h.y)/560,0.3,1):0.35;cx.beginPath();cx.ellipse(sx,Y(2),26*sh+6,7,0,0,TAU);cx.fill();cloud(cx,sx-50,Y(-560)-20,0.55,'#e4ffd0');if(h.st===1)A.drop(cx,sx,Y(h.y),1.3)}}}
  for(let i=G.babies.length-1;i>=0;i--){const b=G.babies[i],p=babyPos(i),hp=Math.abs(Math.sin(T*9+b.hop)),fb=floorBelow(p.x,p.y);if(fb!==null)shadowEl(X(p.x-i*8),Y(fb)+2,17*(1-hp*0.2),0.25);babyBean(X(p.x-i*8),Y(p.y)-hp*11,0.5,b.col,{sq:hp<0.14?0.28:-0.14*hp})}
  if(G.helper>0){const hx=X(P.x-70),hy=Y(Math.min(P.y,0)-30)+Math.sin(T*6)*8;const blink=G.helper<2&&Math.sin(T*20)>0;if(!blink){cloud(cx,hx-30,hy+6,0.4,'#fff');A.bean(cx,hero()==='doodle'?'zoe':'doodle',hx,hy,0.62,{t:T,mouth:'open',outfit:S.outfit,arms:'up'});if(G.shield){cx.strokeStyle='rgba(255,200,240,.7)';cx.lineWidth=3;cx.beginPath();cx.arc(X(P.x),Y(P.y-42),58,0,TAU);cx.stroke()}}}
  const fl=P.inv>0&&Math.sin(T*30)>0&&!G.done;const blink=(T%3.4)<0.12;
  {const fb=floorBelow(P.x,P.y);if(fb!==null){const dist=fb-P.y;shadowEl(X(P.x),Y(fb)+2,36*clamp(1-dist/420,0.35,1),0.34*clamp(1-dist/480,0.25,1))}}
  if(!fl){const run=P.on&&!G.frozen&&!G.done;const sqv=P.sq+(P.on?(run?Math.sin(T*18)*0.07:Math.sin(T*3)*0.02):-clamp(Math.abs(P.vy)/2100,0,0.34));const tilt=(P.rot?-P.rot:0)+(P.on?0:clamp(P.vy/3400,-0.18,0.22));
    A.bean(cx,hero(),X(P.x),Y(P.y),1,{t:T,run,sq:sqv,rot:tilt,blink,mouth:P.faceT>0?P.face:(P.on?'':'open'),outfit:S.outfit,air:!P.on&&!G.done,arms:(P.on&&!G.done)?'':'up'})}
  drawFx('w');cx.restore();drawFore(wi,G.cam);cx.restore();
  if(G.hint){const a=0.6+0.4*Math.sin(T*8);cx.save();cx.globalAlpha=a;cx.fillStyle='rgba(255,255,255,.9)';rr(W/2-150,H*0.3-50,300,100,50);cx.fill();text('TAP! 👆',W/2,H*0.3,56,'#ff4f9a',{stroke:'#fff',sw:8});cx.restore()}
  drawHUD(true);drawFx('u')}
function G0cam(){return G&&G.cam||0}
function floorBelow(x,y){let best=null;for(const p of G.L.plats){if(x>=p.x0-14&&x<=p.x1+14&&-p.h>=y-2&&(best===null||-p.h<best))best=-p.h}for(const g of G.L.ground)if(x>=g.x0-16&&x<=g.x1+16&&y<=2){if(best===null||0<best)best=0;break}return best}
function drawFx(m){const cam=G0cam(),U=m!=='w';for(const f of fx){const a=1-f.t/f.life;const ui=f.k==='conf'||f.k==='fly'||f.k==='uiring'||(f.k==='spark'&&f.ui);if(ui!==U)continue;
  switch(f.k){
  case 'spark':if(f.ui)A.sparkle(cx,f.x,f.y,(f.sz||7)*a+2,f.col,a);else A.sparkle(cx,f.x-cam,GY+f.y,8*a+2,f.col,a);break;
  case 'puff':cx.globalAlpha=a*0.8;cx.fillStyle='#fff';cx.beginPath();cx.arc(f.x-cam,GY+f.y,f.r*(1.5-a),0,TAU);cx.fill();cx.globalAlpha=1;break;
  case 'drop2':cx.globalAlpha=a;cx.fillStyle=f.col;cx.beginPath();cx.arc(f.x-cam,GY+f.y,7,0,TAU);cx.fill();cx.globalAlpha=1;break;
  case 'bit':cx.save();cx.translate(f.x-cam,GY+f.y);cx.rotate(f.rot);cx.globalAlpha=Math.min(1,a*2.2);cx.fillStyle=f.col;if(f.sz>4.6){cx.beginPath();cx.arc(0,0,f.sz*0.7,0,TAU);cx.fill()}else cx.fillRect(-f.sz,-f.sz*0.4,f.sz*2,f.sz*0.8);cx.restore();break;
  case 'ring':case 'uiring':{const px=f.k==='ring'?f.x-cam:f.x,py=f.k==='ring'?GY+f.y:f.y;cx.save();cx.globalAlpha=a*0.85;cx.strokeStyle=f.col;cx.lineWidth=7*a+1;cx.beginPath();cx.arc(px,py,f.r*(1-a)*1.7+8,0,TAU);cx.stroke();cx.restore();break}
  case 'conf':cx.save();cx.translate(f.sx,f.sy);cx.rotate(f.t*6+f.r);cx.globalAlpha=Math.min(1,a*2);cx.fillStyle=f.col;cx.fillRect(-6,-3,12,6);cx.restore();break;
  case 'fly':for(let i=3;i>=0;i--){const kk=eio(cl01((f.t-i*0.03)/f.life));const x=lerp(f.sx,f.tx,kk),y=lerp(f.sy,f.ty,kk)-Math.sin(kk*Math.PI)*70;A.sparkle(cx,x,y,12-i*2.4,i?f.col:'#fff',1-i*0.2)}break}}}
function updFx(dt){for(const f of fx){f.t+=dt;const k=f.k;if(k==='conf'){f.sx+=f.vx*dt;f.sy+=f.vy*dt}else if(k==='ring'||k==='uiring'){}else if(k==='fly'){if(f.t>=f.life&&!f.fired){f.fired=1;if(f.cb)f.cb()}}else{f.x+=f.vx*dt;f.y+=f.vy*dt;if(k==='drop2')f.vy+=1400*dt;else if(k==='bit'){f.vy+=1500*dt;f.rot+=f.vr*dt}else if(k==='spark'){f.vx*=0.94;f.vy*=0.94}}}
  if(fx.length>280)fx.splice(0,fx.length-280);fx=fx.filter(f=>f.t<f.life);if(shake>0)shake=Math.max(0,shake-dt*30)}
function sp1(o,tg,dt,k,d){o.v+=((tg-o.s)*k-o.v*d)*dt;o.s+=o.v*dt}
function heartBreak(i){const x=232+i*42,y=47;fx.push({k:'uiring',x,y,life:0.5,t:0,col:'#ff5f9a',r:30});for(let n=0;n<12;n++){const a=rnd(0,TAU),v=rnd(60,200);fx.push({k:'spark',ui:true,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0.6,t:0,col:pick(['#ff5f9a','#fff','#ffc0dd']),sz:8})}}
function hudState(dt){if(!G.hs){G.hs=[];for(let i=0;i<MAXH;i++)G.hs.push({s:1,v:0});G.bs=[0,1,2].map(()=>({s:1,v:0}));G.lastH=G.hearts;G.lastB=G.babies?G.babies.length:0;G.ds=G.score;G.sb=0}
  if(G.hearts<G.lastH){for(let i=G.hearts;i<G.lastH;i++){G.hs[i].v=-10;heartBreak(i)}}else if(G.hearts>G.lastH){for(let i=G.lastH;i<G.hearts;i++){G.hs[i].s=0.2;G.hs[i].v=5}}G.lastH=G.hearts;
  const nb=G.babies?G.babies.length:0;if(nb>G.lastB){for(let i=G.lastB;i<nb&&i<3;i++){G.bs[i].s=1.8;G.bs[i].v=-5}}G.lastB=nb;
  G.hs.forEach(o=>sp1(o,1,dt,300,15));G.bs.forEach(o=>sp1(o,1,dt,300,15));G.ds+=(G.score-G.ds)*(1-Math.exp(-dt*9));if(G.sb>0)G.sb=Math.max(0,G.sb-dt*3.5)}
function drawHUD(babies){const top=16;hudState(DT);
  panel(200,top,40+MAXH*42,58,29);for(let i=0;i<MAXH;i++){const o=G.hs[i],full=i<G.hearts;cx.save();cx.globalAlpha=full?1:0.4;const bob=full?Math.sin(T*4+i)*1.5:0;A.heartItem(cx,232+i*42,top+31+bob,0.82*Math.max(0.05,o.s)*(full?1:0.8),0);cx.restore()}
  if(babies){const bx=W-440;panel(bx,top,176,58,29);for(let i=0;i<3;i++){const has=i<G.babies.length;cx.save();cx.globalAlpha=has?1:0.28;babyBean(bx+40+i*48,top+52,0.5*(has?Math.max(0.05,G.bs[i].s):1),has?G.babies[i].col:'lav');cx.restore()}}
  panel(W-250,top,230,58,29);const sc=1+(G.sb||0)*0.22;cx.save();cx.translate(W-212,top+29);cx.scale(sc,sc);A.sparkle(cx,0,0,19,'#ffcf3a');A.sparkle(cx,0,0,9,'#fff');cx.restore();cx.save();cx.translate(W-120,top+31);cx.scale(sc,sc);text(String(Math.round(G.ds)),0,0,38,'#e23d8f',{stroke:'#fff',sw:6});cx.restore()}

// ---------------- boss ----------------
const BOSS=[{sp:250,iv:2.4,taunt:'bt1'},{sp:270,iv:2.2,taunt:'bt2'},{sp:300,iv:1.9,taunt:'bt3'}];
function startBoss(w){AU.unlock();G={kind:'boss',w,l:3,P:{x:Math.max(230,W*0.22),y:0,vy:0,on:true,j:0,sq:0,inv:0,rot:0,face:'',faceT:0,buf:0},hearts:MAXH,hits:0,bh:0,proj:[],st:'intro',stT:0,throws:0,next:1.2,cup:null,beam:null,score:0,t:0,bossHit:0,paused:false,babies:[],cam:0};
  go('boss');AU.music('boss');setTimeout(()=>{AU.say('b'+(w+1),{force:true});setTimeout(()=>AU.say(BOSS[w].taunt,{force:true}),2300)},300)}
function bossX(){return W-Math.max(210,W*0.2)}
function bossJump(){const P=G.P;if(G.st==='won')return;if(P.on){P.vy=-JV;P.on=false;P.j=1;P.sq=0.42;AU.jumpS(false);AU.play('jump',{vol:0.6});puff(P.x,0,5)}else if(P.j<2){P.vy=-JV2;P.j=2;P.rot=TAU;AU.jumpS(true);AU.play('boing',{vol:0.5,rate:1.25})}}
function bossHurt(p){const P=G.P;if(P.inv>0||G.st==='won')return;G.hearts--;G.hits++;P.inv=1.8;P.face='ouch';P.faceT=0.8;shake=8;AU.play('thud',{vol:0.6});AU.say(pick(['ouch1','ouch2','ouch3']));if(p)p.dead=true;burst(P.x,-40,10,['#c8ff90','#fff']);
  if(G.hearts<=0){G.hearts=MAXH;setTimeout(()=>{AU.say('refill',{force:true});AU.play('magic')},500)}}
function updBoss(dt){const P=G.P,bx=bossX(),B=BOSS[G.w];G.t+=dt;G.stT+=dt;G.cam=0;
  P.vy+=GRAV*dt;P.y+=P.vy*dt;if(P.y>=0){if(!P.on&&P.vy>500){P.sq=0.5;puff(P.x,0,5);AU.landS()}P.y=0;P.vy=0;P.on=true;P.j=0}
  if(P.inv>0)P.inv-=dt;P.sq*=Math.pow(0.002,dt);if(P.rot)P.rot=Math.max(0,P.rot-dt*14);if(P.faceT>0)P.faceT-=dt;if(G.bossHit>0)G.bossHit-=dt;
  if(G.st==='intro'){if(G.stT>4.6){G.st='fight';G.stT=0;AU.say('bjump')}}
  else if(G.st==='fight'){if(!G.cup&&!G.beam){G.next-=dt;if(G.next<=0){
        if(G.throws>=3){G.cup={x:P.x,y:-H,t:0};G.throws=0;AU.play('magic');AU.say('cupcake',{force:true})}
        else{G.throws++;G.next=B.iv+rnd(-0.2,0.3);const k=G.w===1?'bub':(G.w===2&&Math.random()<0.4?'blob':'gob');const r=k==='bub'?28:k==='blob'?24:30;
          G.proj.push({k,x:bx-90,y:k==='bub'?-46:-r,r,vx:-(B.sp+rnd(-20,30)),rot:0,ph:Math.random()*6});AU.play(k==='bub'?'pop':'whoosh',{vol:0.6,rate:0.8});G.throwAnim=0.4}}}
    if(G.cup){const c=G.cup;c.t+=dt;c.y=lerp(c.y,-160+Math.sin(c.t*3)*10,Math.min(1,dt*3));
      if(Math.hypot(c.x-P.x,c.y-(P.y-40))<64){G.cup=null;G.beam={t:0};AU.play('tada',{vol:0.6});AU.say(hero()==='doodle'?'rainbow_z':'rainbow',{force:true});setTimeout(()=>AU.play('toot',{vol:1}),350);burst(P.x,-150,20)}
      else if(c.t>7){G.cup=null;G.next=1;G.throws=2;AU.play('poof',{vol:0.5})}}
    if(G.beam){G.beam.t+=dt;if(G.beam.t>0.9&&!G.beam.hit){G.beam.hit=true;G.bh++;G.bossHit=1.2;G.score+=300;shake=10;AU.play('giggle2',{vol:0.8});burst(bx,-120,30);
        if(G.bh>=3){G.st='won';G.stT=0;G.proj.forEach(p=>p.dead=true);setTimeout(()=>{AU.say('bsweet',{force:true});setTimeout(()=>AU.say('bs1',{force:true}),2200)},900);AU.play('levelup');confetti(90)}else setTimeout(()=>AU.say(G.bh===1?'bhit1':'bhit2',{force:true}),300)}
      if(G.beam.t>1.6){G.beam=null;G.next=1.4}}}
  else if(G.st==='won'){if(G.stT>5.5&&!G.res)finishLevel()}
  if(G.throwAnim>0)G.throwAnim-=dt;
  for(const p of G.proj){if(p.dead)continue;p.x+=p.vx*dt;p.rot+=p.vx*dt/p.r;if(p.k==='bub')p.y=-46+Math.sin(G.t*4+p.ph)*8;
    const py=P.y-40;if(Math.hypot(p.x-P.x,p.y-py)<p.r+24){if(P.vy>80&&py<p.y-6){p.dead=true;P.vy=-620;P.on=false;P.j=1;AU.play('boing');G.score+=25;burst(p.x,p.y,12)}else bossHurt(p)}
    if(!p.dodged&&p.x<P.x-50){p.dodged=true;G.score+=20}if(p.x<-80)p.dead=true}
  G.proj=G.proj.filter(p=>!p.dead)}
function drawBoss(){const P=G.P,bx=bossX();let ox=0,oy=0;if(shake>0){ox=rnd(-shake,shake);oy=rnd(-shake,shake)}cx.save();cx.translate(ox,oy);G.cam=0;
  drawSky(G.w,T*20);drawGroundSpan(-100,W+100,G.w);
  const won=G.st==='won';const bs=Math.min(W/1036,1)*(G.w===2?0.95:1.05)*(won?0.9+0.05*Math.sin(T*8):1);
  A.boss(cx,G.w,bx,GY+6-(won?Math.abs(Math.sin(T*6))*30:0),bs,T,{hit:G.bossHit>0,sweet:won,look:-8});
  if(G.throwAnim>0)A.sparkle(cx,bx-100,GY-80,20,'#fff');
  const mx=bx-80,my=GY-(G.w===2?330:260)*bs-30;cx.fillStyle='rgba(255,255,255,.75)';rr(mx-20,my-28,200,56,28);cx.fill();for(let i=0;i<3;i++){cx.save();cx.globalAlpha=i<G.bh?1:0.3;A.heartItem(cx,mx+20+i*60,my+2,0.8,0);cx.restore()}
  for(const p of G.proj){if(p.k==='gob')A.gob(cx,p.x,GY+p.y,p.r,p.rot);else if(p.k==='blob')A.blob(cx,p.x,GY+p.y+p.r,1.1,T+p.ph);else{A.bubble(cx,p.x,GY+p.y,p.r,T);cx.fillStyle='#ff6fbf';cx.beginPath();cx.arc(p.x,GY+p.y,p.r*0.55,0,TAU);cx.fill()}}
  if(G.cup){const c=G.cup;cx.save();cx.globalAlpha=0.35+0.25*Math.sin(T*8);cx.fillStyle='#fff';cx.beginPath();cx.arc(c.x,GY+c.y,62,0,TAU);cx.fill();cx.restore();A.cupcake(cx,c.x,GY+c.y+6,1.3,T);if(Math.sin(T*6)>0)text('⬆',c.x,GY+c.y+90,44,'#fff',{stroke:'#ff4f9a',sw:8})}
  if(G.beam){const b=G.beam,hx=P.x+70,hy=GY-30;A.bean(cx,hero()==='doodle'?'zoe':'doodle',hx,GY,0.85,{t:T,flip:true,mouth:'open',outfit:S.outfit});
    if(b.t>0.35){const k=Math.min(1,(b.t-0.35)/0.5),ex=lerp(hx,bx-60,k);const cols=['#ff6b8b','#ffb04a','#ffe95a','#6be38a','#5ab8ff','#b77bff'];cols.forEach((q,i)=>{cx.strokeStyle=q;cx.lineWidth=9;cx.lineCap='round';cx.beginPath();cx.moveTo(hx-10,hy-20+i*8);cx.quadraticCurveTo((hx+ex)/2,hy-160+i*8,ex,hy-90+i*8);cx.stroke()});for(let i=0;i<3;i++)A.sparkle(cx,ex+rnd(-20,20),hy-90+rnd(-20,20),10,'#fff')}}
  const fl=P.inv>0&&Math.sin(T*30)>0;shadowEl(P.x,GY+2,38*clamp(1+P.y/420,0.35,1),0.34*clamp(1+P.y/480,0.25,1));if(!fl)A.bean(cx,hero(),P.x,GY+P.y,1.05,{t:T,sq:P.sq+(P.on?Math.sin(T*3)*0.02:-clamp(Math.abs(P.vy)/2100,0,0.34)),rot:(P.rot?-P.rot:0)+(P.on?0:clamp(P.vy/3400,-0.18,0.22)),blink:(T%3.4)<0.12,mouth:P.faceT>0?P.face:(won?'open':''),outfit:S.outfit,air:!P.on&&!won,arms:(won||!P.on)?'up':''});
  drawFx('w');cx.restore();drawFore(G.w,T*60);drawHUD(false);drawFx('u');
  if(G.st==='intro'){const a=Math.min(1,G.stT*2)*Math.min(1,(4.6-G.stT)*2);cx.save();cx.globalAlpha=Math.max(0,a);titleText(WORLDS[G.w].boss+'!',W/2,H*0.26,64);cx.restore()}}

// ---------------- results ----------------
let RES=null;
function finishLevel(){G.res=true;const w=G.w,l=G.l,key=LV(w,l);let st;
  if(G.kind==='boss'){st=G.hits<=1?3:G.hits<=3?2:1}else{st=1+(G.got>=Math.ceil(G.L.ncandy*0.65)?1:0)+(G.babies.length>=3?1:0)}
  const before=totalStars(),hadDoodle=before>=DOODLE_NEED,prev=S.stars[key]||0;if(st>prev)S.stars[key]=st;S.best[key]=Math.max(S.best[key]||0,G.score);
  const after=totalStars();const newOut=OUTFITS.filter(o=>o.need>before&&o.need<=after);const newDoodle=!hadDoodle&&after>=DOODLE_NEED;
  const firstBoss=G.kind==='boss'&&!S.bosses[w];if(G.kind==='boss')S.bosses[w]=1;save();
  RES={w,l,st,score:G.score,babies:G.babies.slice(),cand:G.kind==='level'?G.got/G.L.ncandy:-1,boss:G.kind==='boss',newOut,newDoodle,firstBoss,nextWorld:G.kind==='boss'&&w<2&&firstBoss};
  G.cam=0;go('result');AU.music('title')}
function drawResult(){const R=RES;drawSky(R.w,T*30,0);drawGroundSpan(-100,W+100,R.w);
  const cw=Math.min(680,W-80),ch=480,x0=(W-cw)/2,yb=(H-ch)/2-4;const kc=cl01(sceneT/0.65),y0=yb+(1-eob(kc))*(H*0.9);
  const ray=cl01((sceneT-0.5)/0.8);if(ray>0){cx.save();cx.globalAlpha=0.3*ray*(R.st>=2?1:0.65);cx.translate(W/2,y0+190);cx.rotate(T*0.22);for(let i=0;i<14;i++){cx.rotate(TAU/14);cx.fillStyle=i%2?'#fff':'#ffd2ea';cx.beginPath();cx.moveTo(0,0);cx.lineTo(W,-80);cx.lineTo(W,80);cx.closePath();cx.fill()}cx.restore()}
  cx.fillStyle='rgba(120,20,80,.22)';rr(x0+4,y0+14,cw,ch,50);cx.fill();const cg=cx.createLinearGradient(0,y0,0,y0+ch);cg.addColorStop(0,'#fffafd');cg.addColorStop(1,'#ffe3f2');cx.fillStyle=cg;rr(x0,y0,cw,ch,50);cx.fill();
  cx.strokeStyle='#ff8fc4';cx.lineWidth=7;rr(x0,y0,cw,ch,50);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=3;rr(x0+8,y0+8,cw-16,ch-16,42);cx.stroke();
  for(let i=0;i<5;i++)A.sparkle(cx,x0+30+i*(cw-60)/4,y0+20+(i%2)*8,6+(i%3)*2,'#ffd23f',0.6+0.4*Math.sin(T*3+i));
  const tk=eoe(cl01((sceneT-0.45)/0.7));cx.save();cx.translate(W/2,y0+62);cx.scale(tk,tk);cx.rotate((1-tk)*-0.2);titleText(R.st===3?'AMAZING!':R.st===2?'Hooray!':'Yay!',0,0,66);cx.restore();
  const tS=0.95,gap=0.6;let lastT=tS;
  for(let i=0;i<3;i++){const sx=W/2+(i-1)*140,sy=y0+190-(i===1?20:0),tt=sceneT-(tS+i*gap),on=i<R.st;
    if(on){lastT=tS+i*gap;if(tt>0){const k=cl01(tt/0.75),sc=eoe(k),rot=(1-eob(k))*-0.9;
        if(!R['s'+i]){R['s'+i]=1;AU.star(i);AU.play('star',{vol:0.6,rate:1+i*0.12});shake=0;fx.push({k:'uiring',x:sx,y:sy,life:0.7,t:0,col:'#ffd23f',r:90});fx.push({k:'uiring',x:sx,y:sy,life:0.5,t:0,col:'#fff',r:60});for(let n=0;n<22;n++){const a=rnd(0,TAU),v=rnd(120,380);fx.push({k:'spark',ui:true,x:sx,y:sy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(0.5,0.95),t:0,col:pick(['#ffd23f','#fff','#ff9ccc','#fff4a8']),sz:11})}if(i===2||i===R.st-1)setTimeout(()=>{if(scene==='result'&&R.st===3)confetti(70)},200)}
        cx.save();cx.translate(sx,sy);cx.scale(sc,sc);cx.rotate(rot);const gl=cx.createRadialGradient(0,0,10,0,0,100);gl.addColorStop(0,'rgba(255,225,100,.55)');gl.addColorStop(1,'rgba(255,225,100,0)');cx.fillStyle=gl;cx.beginPath();cx.arc(0,0,100,0,TAU);cx.fill();
        const sg=cx.createRadialGradient(-14,-18,4,0,0,60);sg.addColorStop(0,'#fff8b8');sg.addColorStop(0.45,'#ffd23f');sg.addColorStop(1,'#f5a01a');A.star(cx,0,0,58,sg,'#e8941a',6);cx.fillStyle='rgba(255,255,255,.7)';cx.beginPath();cx.ellipse(-16,-20,10,6,-0.7,0,TAU);cx.fill();cx.restore();
        if(tt>0.5)A.sparkle(cx,sx+30+Math.sin(T*5+i)*3,sy-34,7+Math.sin(T*6+i)*3,'#fff',0.9)}
      else{cx.save();cx.globalAlpha=0.5;A.star(cx,sx,sy,50,'#f6e3ee','#e2c4d6',5);cx.restore()}}
    else{cx.save();cx.globalAlpha=0.9;A.star(cx,sx,sy+Math.sin(T*2+i)*1.5,50,'#f6e3ee','#e2c4d6',5);cx.restore()}}
  const fin=lastT+0.9,ex=cl01((sceneT-0.9)/0.6);
  if(!R.boss){cx.save();cx.globalAlpha=ex;for(let i=0;i<3;i++){const has=i<R.babies.length;cx.save();cx.globalAlpha*=has?1:0.25;const hp=has?Math.abs(Math.sin(T*5+i)):0;babyBean(W/2-120+i*54,y0+312-hp*10,0.66,R.babies[i]?R.babies[i].col:'lav',{sq:has?(hp<0.15?0.25:-0.12*hp):0});cx.restore()}
    const jx=W/2+120,jy=y0+312,fh=74*clamp(R.cand,0,1)*eoc(cl01((sceneT-1.0)/1.2));cx.fillStyle='rgba(220,240,255,.65)';rr(jx-36,jy-70,72,74,18);cx.fill();cx.save();rr(jx-36,jy-70,72,74,18);cx.clip();for(let k=0;k<14;k++){const q=A.CC[k%6];cx.fillStyle=q[0];cx.beginPath();cx.arc(jx-26+(k%5)*13,jy+4-fh+10+Math.floor(k/5)*14,8,0,TAU);cx.fill()}cx.fillStyle='rgba(255,140,200,.4)';cx.fillRect(jx-36,jy+4-fh,72,fh);cx.restore();cx.strokeStyle='#9ad6ff';cx.lineWidth=4;rr(jx-36,jy-70,72,74,18);cx.stroke();cx.fillStyle='#ff8fc4';rr(jx-30,jy-82,60,16,8);cx.fill();cx.restore()}
  else{const hp=Math.abs(Math.sin(T*4));A.boss(cx,R.w,W/2+70,y0+352,0.5,T,{sweet:true});A.bean(cx,hero(),W/2-110,y0+352-hp*14,0.9,{t:T,mouth:'open',outfit:S.outfit,arms:'up',sq:hp<0.12?0.25:-0.12*hp})}
  const sc2=eoc(cl01((sceneT-1.0)/1.6)),shown=Math.round(R.score*sc2),pop=sc2>=1?1+Math.max(0,0.3-(sceneT-2.6))*0.8:1;A.sparkle(cx,W/2-64,y0+392,15,'#ffcf3a');cx.save();cx.translate(W/2+20,y0+394);cx.scale(pop,pop);text(String(shown),0,0,42,'#e23d8f',{stroke:'#fff',sw:7});cx.restore();
  // cheering heroes beside the card
  const hh=Math.abs(Math.sin(T*(R.st===3?5:3.2)));const hk=eob(cl01((sceneT-0.5)/0.6));const hx=Math.max(70,x0-52);shadowEl(hx,y0+ch-4,40,0.25);shadowEl(W-hx,y0+ch-4,36,0.25);
  A.bean(cx,hero(),hx,y0+ch-8-hh*(R.st===3?34:14),1.15*hk,{t:T,mouth:'open',outfit:S.outfit,arms:'up',sq:hh<0.1?0.3:-0.14*hh,blink:(T%3)<0.1});A.bean(cx,hero()==='doodle'?'zoe':'doodle',W-hx,y0+ch-8-Math.abs(Math.sin(T*(R.st===3?5:3.2)+1))*(R.st===3?30:12),1.0*hk,{t:T,mouth:'open',flip:true,outfit:S.outfit,arms:'up'});
  const tb=fin+0.2;if(sceneT>tb&&!btns.length){const by=y0+ch-66,bw=Math.min(190,(cw-80)/3);
    btn('map',x0+30,by,bw-20,88,()=>openMap(),{r:44});btn('again',x0+30+bw,by,bw-20,88,()=>{if(R.boss)startBoss(R.w);else startLevel(R.w,R.l)},{r:44});
    const nl=R.boss?null:[R.w,R.l+1];
    if(R.boss)btn('next',x0+30+bw*2,by,bw+10,88,()=>startParty(),{r:44,lab:'💃 Party'});else if(nl)btn('next',x0+30+bw*2,by,bw+10,88,()=>{if(nl[1]===3)startBoss(nl[0]);else startLevel(nl[0],nl[1])},{r:44,lab:'Next ▶'})}
  btns.forEach((b,i)=>{b.sc=eob(cl01((sceneT-tb-i*0.12)/0.45));const by0=b.y;if(b.id==='map')pill(b,'#7cc4ff','🌈',44,{stroke:'rgba(30,80,150,.5)'});else if(b.id==='again')pill(b,'#b794ff','↻',50,{stroke:'rgba(80,40,150,.5)'});else{const br=1+Math.sin(T*5)*0.03;const o=b.sc;b.sc=o*br;pill(b,'#ff5fae',b.lab,36);b.sc=o}});
  if(sceneT>lastT+0.9&&!R.said){R.said=1;AU.say(R.st===3?'s3':R.st===2?'s2':'s1',{force:true});AU.play('win',{vol:0.4})}
  if(sceneT>lastT+3.4&&!R.said2){R.said2=1;if(R.newDoodle){AU.say('dunlock',{force:true});AU.play('meow')}else if(R.newOut.length)AU.say('unlock',{force:true});else if(R.nextWorld)AU.say('nextworld',{force:true})}
  if(sceneT>lastT+0.8&&(R.newOut.length||R.newDoodle)){const k=eob(cl01((sceneT-lastT-0.8)/0.5)),tx=W/2,ty=y0-44+Math.sin(T*4)*3;cx.save();cx.translate(tx,ty);cx.scale(k,k);cx.fillStyle='rgba(120,20,80,.2)';rr(-208,-28,420,68,34);cx.fill();cx.fillStyle='#fff';rr(-210,-34,420,68,34);cx.fill();cx.strokeStyle='#ffd23f';cx.lineWidth=5;rr(-210,-34,420,68,34);cx.stroke();
    if(R.newDoodle){A.bean(cx,'doodle',-170,28,0.6,{t:T});text('Doodle Bean can play!',20,2,30,'#e23d8f')}else{A.bean(cx,'zoe',-170,28,0.6,{t:T,outfit:R.newOut[R.newOut.length-1].id});text('New: '+R.newOut[R.newOut.length-1].n+'!',20,2,30,'#e23d8f')}cx.restore()}
  drawFx('u')}

// ---------------- map ----------------
function openMap(){if(G)G.cam=0;go('map');AU.music('title');if(!S.seen.map2){S.seen.map2=1;save();setTimeout(()=>AU.say('map'),300)}}
function nodePos(w,l){const cw=(W-60)/3,x0=30+w*cw,top=206,bot=H-96,sp=(bot-top)/3;const xs=[0.28,0.7,0.3,0.64];return{x:x0+cw*xs[l],y:top+sp*l}}
function drawMap(){if(photoBG('bg_map',T*6,0,1)){cx.fillStyle='rgba(255,246,252,.30)';cx.fillRect(0,0,W,H)}else{const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffd6ee');g.addColorStop(1,'#fff3fa');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(let i=0;i<5;i++)cloud(cx,((i*300+T*12)%(W+300))-150,40+(i%2)*30,0.7,'#fff')}
  const cw=(W-60)/3;const nl=nextLevel();
  for(let w=0;w<3;w++){const x0=30+w*cw,Wd=WORLDS[w],open=unlocked(w,0),y0=96;const gg=cx.createLinearGradient(0,y0,0,H-20);gg.addColorStop(0,Wd.sky[0]);gg.addColorStop(1,Wd.sky[2]);cx.fillStyle=gg;rr(x0+8,y0,cw-16,H-y0-16,34);cx.fill();
    cx.save();rr(x0+8,y0,cw-16,H-y0-16,34);cx.clip();
    if(w===0){for(let i=0;i<4;i++){cx.fillStyle=Wd.hill[i];cx.beginPath();cx.ellipse(x0+i*cw/3,H-16,80,90,0,Math.PI,0);cx.fill()}}
    else if(w===1){cx.fillStyle='#8b4a22';cx.beginPath();cx.moveTo(x0,H-60);for(let x=0;x<=cw;x+=20)cx.lineTo(x0+x,H-60+Math.sin(x*0.05+T*2)*6);cx.lineTo(x0+cw,H);cx.lineTo(x0,H);cx.fill()}
    else{A.castle(cx,x0+cw/2,H-14,0.55,T,true)}
    cx.restore();cx.strokeStyle='#fff';cx.lineWidth=5;rr(x0+8,y0,cw-16,H-y0-16,34);cx.stroke();
    text(Wd.name,x0+cw/2,y0+36,Math.min(32,cw*0.1),'#fff',{stroke:w===1?'#8a4f2a':'#d0458f',sw:8});
    cx.setLineDash([4,18]);cx.lineCap='round';cx.strokeStyle='rgba(255,255,255,.95)';cx.lineWidth=10;cx.beginPath();for(let l=0;l<4;l++){const p=nodePos(w,l);l?cx.lineTo(p.x,p.y):cx.moveTo(p.x,p.y)}cx.stroke();cx.setLineDash([]);for(let l=0;l<3;l++)if(S.stars[LV(w,l)]){const a=nodePos(w,l),b2=nodePos(w,l+1);cx.strokeStyle='#ff5fae';cx.lineWidth=11;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b2.x,b2.y);cx.stroke()}
    for(let l=0;l<4;l++){const p=nodePos(w,l),un=unlocked(w,l),st=S.stars[LV(w,l)]||0,boss=l===3,r=boss?54:46,cur=nl[0]===w&&nl[1]===l;const b=btns.find(b=>b.id==='n'+w+l);const pr=pressed&&b&&pressed.b===b?4:0;
      const pop=eob(cl01((sceneT-0.15-(w*4+l)*0.045)/0.4));if(cur&&pop>=1){cx.save();cx.globalAlpha=0.55+0.3*Math.sin(T*4);cx.strokeStyle='#fff';cx.lineWidth=6;cx.beginPath();cx.arc(p.x,p.y,r+11+Math.sin(T*4)*4,0,TAU);cx.stroke();cx.restore();for(let q=0;q<3;q++){const a=T*1.5+q*2.1;A.sparkle(cx,p.x+Math.cos(a)*(r+16),p.y+Math.sin(a)*(r+16),7,'#fff',0.9)}}const pulse=(cur?1+Math.sin(T*5)*0.06:1)*pop;cx.save();cx.translate(p.x,p.y+pr);cx.scale(Math.max(0.001,pulse),Math.max(0.001,pulse));
      cx.fillStyle='rgba(120,20,80,.25)';cx.beginPath();cx.arc(0,7,r,0,TAU);cx.fill();
      const ng=cx.createRadialGradient(-r*0.3,-r*0.4,4,0,0,r);ng.addColorStop(0,'#fff');ng.addColorStop(0.4,un?(boss?'#ffd23f':['#ff8fc4','#e7a86a','#c49bff'][w]):'#e8dce4');ng.addColorStop(1,un?(boss?'#f0a020':['#f2559b','#a8642e','#9a6cf0'][w]):'#cbbcc6');cx.fillStyle=ng;cx.beginPath();cx.arc(0,0,r,0,TAU);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=5;cx.stroke();
      if(!un){text('🔒',0,2,r*0.8,'#fff')}else if(boss){A.boss(cx,w,0,r*0.62,0.24,T,{sweet:!!S.bosses[w]})}else{A.candy(cx,0,0,1.5,l*2+w,T)}
      cx.restore();
      if(un)for(let i=0;i<3;i++)A.star(cx,p.x+(i-1)*30,p.y+r+18,13,i<st?'#ffd23f':'rgba(255,255,255,.7)',i<st?'#f0a020':'#e2c4d6',3)}
    if(!open){cx.fillStyle='rgba(255,255,255,.35)';rr(x0+8,y0,cw-16,H-y0-16,34);cx.fill()}}
  const cp=nodePos(nl[0],nl[1]);const side=cp.x>30+(nl[0]+0.5)*cw?-1:1;
  {const hz=cp.x+side*84,hd=cp.x+side*140,h1=Math.abs(Math.sin(T*4)),h2=Math.abs(Math.sin(T*4+1));shadowEl(hz,cp.y+42,36,0.26*(1-h1*0.5));shadowEl(hd,cp.y+46,32,0.26*(1-h2*0.5));
  A.bean(cx,'zoe',hz,cp.y+40-h1*12,0.78,{t:T,outfit:S.outfit,blink:(T%3)<0.1,arms:'up',mouth:'open',sq:h1<0.1?0.22:-0.1*h1});
  A.bean(cx,'doodle',hd,cp.y+44-h2*12,0.66,{t:T,blink:(T%3.6)<0.1,flip:side<0,sq:h2<0.1?0.22:-0.1*h2})}
  const ts=totalStars();panel(W/2-90,14,180,62,31);A.star(cx,W/2-48,45,22,'#ffd23f','#f0a020',3);text(String(ts),W/2+22,48,38,'#e23d8f',{stroke:'#fff',sw:6});
  if(!btns.length){for(let w=0;w<3;w++)for(let l=0;l<4;l++){const p=nodePos(w,l),r=l===3?62:56;btn('n'+w+l,p.x-r,p.y-r,r*2,r*2,()=>{if(!unlocked(w,l)){AU.say('locked');AU.play('thud',{vol:0.4});return}if(l===3)startBoss(w);else startLevel(w,l)})}
    btn('ward',W-110,12,92,72,()=>openWard(),{r:36});if(Object.keys(S.bosses).length)btn('party',W-216,12,92,72,()=>startParty(),{r:36})}
  for(const b of btns){if(b.id==='ward'){pill(b,'#ff8fc4','');A.bow(cx,b.x+b.w/2,b.y+b.h/2+(pressed&&pressed.b===b?4:0),0.95,-0.2)}else if(b.id==='party'){pill(b,'#b48cff','💃',40)}}}

// ---------------- wardrobe ----------------
function openWard(){if(G)G.cam=0;go('ward');AU.say('ward')}
function drawWard(){if(photoBG('bg_title',T*6,0,1)){cx.fillStyle='rgba(255,244,251,.42)';cx.fillRect(0,0,W,H)}else{const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffd0ec');g.addColorStop(1,'#fff0f8');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  for(let i=0;i<14;i++)A.sparkle(cx,(i*173)%W,(i*97)%H,6+(i%3)*3,'#fff',0.4+0.4*Math.sin(T*2+i));
  const ts=totalStars(),lw=W*0.42,dOn=ts>=DOODLE_NEED||S.char==='doodle';
  cx.fillStyle='rgba(255,255,255,.6)';cx.beginPath();cx.ellipse(lw/2+10,H-150,lw*0.4,40,0,0,TAU);cx.fill();
  const big=Math.min(2.6,(H-260)/110);
  A.bean(cx,'zoe',lw/2-(dOn?50:-10),H-150-Math.abs(Math.sin(T*3))*12,big,{t:T,outfit:S.outfit,blink:(T%3)<0.1,mouth:sceneT<1?'open':'',arms:sceneT<1?'up':''});
  if(dOn)A.bean(cx,'doodle',lw/2+130,H-150-Math.abs(Math.sin(T*3+1))*10,big*0.62,{t:T,blink:(T%3.5)<0.1,flip:true});
  titleText('Wardrobe',W/2+70,54,48);
  const gx=lw+10,gw=W-gx-24,cell=Math.min((gw-30)/3,(H-210)/3),sx=gx+(gw-cell*3)/2,sy=100;
  if(!btns.length){OUTFITS.forEach((o,i)=>{btn('o'+o.id,sx+(i%3)*cell+6,sy+Math.floor(i/3)*cell+6,cell-12,cell-12,()=>{if(totalStars()<o.need){AU.say('locked');AU.play('thud',{vol:0.4});return}S.outfit=o.id;save();AU.play('magic',{vol:0.7});AU.say(pick(['pretty1','pretty2','pretty3']),{force:true});sceneT=0;for(let k=0;k<20;k++){const a=rnd(0,TAU),s=rnd(120,320);fx.push({k:'spark',ui:true,x:lw/2,y:H-300,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:0.8,t:0,col:pick(['#fff','#ff9ccc','#fff27a']),sz:10})}},{o})});
    btn('cz',30,H-104,170,84,()=>{S.char='zoe';save();AU.say('zoepick',{force:true})},{r:42});btn('cd',214,H-104,190,84,()=>{if(totalStars()<DOODLE_NEED&&S.char!=='doodle'){AU.say('locked');return}S.char='doodle';save();AU.play('meow');AU.say('doodlepick',{force:true})},{r:42});
    btn('done',W-180,H-100,160,82,()=>openMap(),{r:41})}
  for(const b of btns){const pr=pressed&&pressed.b===b?4:0;if(b.o){const o=b.o,lock=ts<o.need,sel=S.outfit===o.id;cx.fillStyle=sel?'#fff':'rgba(255,255,255,.75)';rr(b.x,b.y+pr,b.w,b.h,24);cx.fill();cx.strokeStyle=sel?'#ff4f9a':'#ffc0dd';cx.lineWidth=sel?7:4;rr(b.x,b.y+pr,b.w,b.h,24);cx.stroke();
      cx.save();if(lock)cx.globalAlpha=0.35;A.bean(cx,'zoe',b.x+b.w/2,b.y+b.h*0.88+pr,b.h/130,{t:T,outfit:o.id});cx.restore();
      if(lock){text('🔒',b.x+b.w/2,b.y+b.h*0.42+pr,b.h*0.3,'#fff');cx.fillStyle='#fff';rr(b.x+b.w/2-44,b.y+b.h-38+pr,88,32,16);cx.fill();A.star(cx,b.x+b.w/2-20,b.y+b.h-22+pr,12,'#ffd23f','#f0a020',2);text(String(o.need),b.x+b.w/2+16,b.y+b.h-20+pr,24,'#e23d8f')}}
    else if(b.id==='cz'){pill(b,S.char==='zoe'?'#ff5fae':'#f5c6dd','Zoe Bean',28)}
    else if(b.id==='cd'){const lock=ts<DOODLE_NEED&&S.char!=='doodle';pill(b,S.char==='doodle'?'#ff9a3c':'#f7d9bd',lock?'🔒 Doodle':'Doodle Bean',28,{stroke:'rgba(150,70,10,.5)'});if(lock){cx.fillStyle='#fff';rr(b.x+b.w-40,b.y-22,80,34,17);cx.fill();A.star(cx,b.x+b.w-18,b.y-5,12,'#ffd23f','#f0a020',2);text(String(DOODLE_NEED),b.x+b.w+14,b.y-3,22,'#e23d8f')}}
    else if(b.id==='done')pill(b,'#5fd38a','Done ✓',34,{stroke:'rgba(20,110,50,.5)'})}
  drawFx('u')}

// ---------------- title ----------------
function titleLetters(str,x,y,sz,t0){cx.save();cx.font='900 '+sz+'px '+FONT;const ws=[...str].map(c=>cx.measureText(c).width);const tot=ws.reduce((a,b)=>a+b,0);cx.restore();let px=x-tot/2;
  [...str].forEach((ch,i)=>{const k=cl01((sceneT-t0-i*0.075)/0.6),sc=eoe(k),w=ws[i];if(ch!==' '&&sc>0){cx.save();cx.translate(px+w/2,y+(1-eob(k))*-90+Math.sin(T*3+i*0.7)*4);cx.scale(sc,sc*(1+(1-k)*0.3));cx.rotate((1-k)*(i%2?0.5:-0.5)+Math.sin(T*2+i)*0.03);titleText(ch,0,0,sz);cx.restore()}px+=w})}
function drawTitle(){const keep=G;G={cam:T*40,camY:0};drawSky(0,T*14,0,'bg_title',true);drawGroundSpan(-200+T*40,W+200+T*40,0);G=keep;
  const ts=Math.min(130,W*0.13);titleLetters('Zoe Bean',W/2,H*0.2,ts,0.2);
  const sk=eob(cl01((sceneT-1.0)/0.5));cx.save();cx.globalAlpha=cl01(sk);cx.translate(0,(1-sk)*30);text('Candy Adventure',W/2,H*0.2+Math.min(84,W*0.085),Math.min(44,W*0.045),'#fff',{stroke:'#c23f86',sw:9});cx.restore();
  const e1=eob(cl01((sceneT-0.35)/0.8)),e2=eob(cl01((sceneT-0.6)/0.8));const p1=T*3.2,p2=T*3.2+1.2,h1=Math.abs(Math.sin(p1)),h2=Math.abs(Math.sin(p2));
  const zx=lerp(-200,W/2-90,e1),dx=lerp(W+200,W/2+110,e2);shadowEl(zx,GY+4,52*(1-h1*0.4),0.3);shadowEl(dx,GY+4,46*(1-h2*0.4),0.3);
  A.bean(cx,'zoe',zx,GY-h1*30,1.65,{t:T,outfit:S.outfit,blink:(T%3)<0.1,mouth:'open',arms:Math.sin(p1)>0?'up':'',sq:h1<0.1?0.28:-0.2*h1});
  A.bean(cx,'doodle',dx,GY-h2*26,1.4,{t:T,blink:(T%3.7)<0.1,mouth:Math.sin(T*1.3)>0.6?'open':'',flip:true,sq:h2<0.1?0.28:-0.2*h2});
  candyS(W/2-300,GY-200+Math.sin(T*2)*10,1.6,0);candyS(W/2+300,GY-240+Math.sin(T*2+1)*10,1.6,1);candyS(W/2-380,GY-90,1.4,2);candyS(W/2+390,GY-110,1.4,3);
  for(let i=0;i<10;i++)A.sparkle(cx,W/2+Math.cos(T*0.7+i*0.63)*W*0.4,H*0.42+Math.sin(T*0.9+i)*H*0.18,6+(i%3)*3,'#fff',0.6+0.4*Math.sin(T*3+i));
  if(!btns.length)btn('play',W/2-150,H*0.39,300,112,()=>{AU.say(S.stars['0-0']?'title':'go',{force:true});AU.play('magic',{vol:0.6});if(!S.stars['0-0']&&!S.seen.first){S.seen.first=1;save();startLevel(0,0)}else openMap()},{r:56});
  const b=btns[0];b.sc=eoe(cl01((sceneT-1.2)/0.7))*(1+Math.sin(T*5)*0.035);pill(b,'#ff5fae','▶  Play',54);drawFx('u')}

// ---------------- dance party (Zoe Bean song) ----------------
let PT=null;
function startParty(){AU.unlock();if(G)G.cam=0;PT={dancers:[],taps:0};const add=(kind,o)=>PT.dancers.push(Object.assign({kind,tw:0,j:0,ph:Math.random()*6},o));
  add('zoe',{x:0.5,s:1.9});add('doodle',{x:0.3,s:1.45});['mint','lav','lemon','sky'].forEach((c,i)=>add('baby',{x:[0.14,0.4,0.6,0.86][i],s:0.8,col:c,back:true}));
  for(let w=0;w<3;w++)if(S.bosses[w])add('boss',{w,x:[0.72,0.9,0.06][w],s:0.4,back:true});
  go('party');AU.stopMusic();AU.say('partyready',{force:true});setTimeout(()=>{if(scene!=='party')return;AU.music('song',{loop:false,onend:()=>{if(scene==='party'){confetti(80);AU.play('tada');setTimeout(()=>{if(scene==='party')openMap()},2500)}}});setTimeout(()=>{if(scene==='party')AU.say('party')},2600)},1300)}
function partyTap(p){PT.taps++;AU.play(pick(['sparkle','pop','magic']),{vol:0.5,rate:rnd(0.9,1.3)});for(let i=0;i<14;i++){const a=rnd(0,TAU),s=rnd(100,300);fx.push({k:'spark',ui:true,x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:0.8,t:0,col:pick(['#fff','#ff9ccc','#fff27a','#9ad6ff','#c4a6ff']),sz:10})}
  let best=null,bd=1e9;for(const d of PT.dancers){const dx=d.x*W,dy=d.back?GY-50:GY+20;const dd=Math.hypot(p.x-dx,p.y-(dy-60*d.s));if(dd<bd){bd=dd;best=d}}
  const tgt=bd<150?best:PT.dancers[0];tgt.tw=1;tgt.j=1;if(tgt.kind==='doodle')AU.play('meow',{vol:0.6});else if(tgt.kind==='baby')AU.play(pick(['giggle1','giggle2']),{vol:0.5});else if(tgt.kind==='boss')AU.play('boing',{vol:0.5});
  if(PT.taps%12===0)confetti(30)}
function drawParty(dt){const pos=AU.songPos(),beat=pos>0?pos*124/60:T*2,bp=beat%1,pulse=Math.pow(1-bp,3);
  const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3a1450');g.addColorStop(1,'#8a2a7a');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  const cols=['rgba(255,110,180,.28)','rgba(120,200,255,.28)','rgba(255,230,110,.25)','rgba(190,140,255,.28)'];for(let i=0;i<4;i++){const a=Math.sin(T*0.9+i*1.7)*0.6;cx.save();cx.translate(W*(0.15+i*0.23),-10);cx.rotate(a);cx.fillStyle=cols[i];cx.beginPath();cx.moveTo(-14,0);cx.lineTo(14,0);cx.lineTo(150,H*1.1);cx.lineTo(-150,H*1.1);cx.fill();cx.restore()}
  cx.strokeStyle='#ccc';cx.lineWidth=3;cx.beginPath();cx.moveTo(W/2,0);cx.lineTo(W/2,60);cx.stroke();const dg=cx.createRadialGradient(W/2-12,80,4,W/2,94,40);dg.addColorStop(0,'#fff');dg.addColorStop(1,'#b8a4d8');cx.fillStyle=dg;cx.beginPath();cx.arc(W/2,94,38,0,TAU);cx.fill();for(let i=0;i<8;i++)A.sparkle(cx,W/2+Math.cos(T*2+i)*30,94+Math.sin(T*2+i*1.3)*30,4+pulse*5,'#fff',0.8);
  const fy=GY-40;for(let i=0;i<12;i++)for(let r=0;r<3;r++){const on=((i+r+Math.floor(beat))%3)===0;cx.fillStyle=on?['#ff6fae','#7fd6ff','#ffd34d','#b48cff'][(i+r)%4]:'rgba(255,255,255,.12)';cx.globalAlpha=on?0.55+pulse*0.4:1;const tw=W/12;cx.fillRect(i*tw+2,fy+r*((H-fy)/3)+2,tw-4,(H-fy)/3-4)}cx.globalAlpha=1;
  titleText('Dance Party!',W/2,190,Math.min(80,W*0.08));
  const sorted=PT.dancers.slice().sort((a,b)=>(b.back?1:0)-(a.back?1:0));
  for(const d of sorted){d.tw=Math.max(0,d.tw-dt*1.6);d.j=Math.max(0,d.j-dt*2.2);const x=d.x*W,base=d.back?GY-50:GY+20,hop=Math.abs(Math.sin((beat+d.ph*0.1)*Math.PI))*18*(d.kind==='baby'?1.2:1)+Math.sin(d.j*Math.PI)*90;const rot=d.tw>0?(1-d.tw)*TAU:Math.sin(beat*Math.PI)*0.12;
    if(d.kind==='boss')A.boss(cx,d.w,x,base-hop,d.s,T,{sweet:true});else A.bean(cx,d.kind,x,base-hop,d.s,{t:T,outfit:S.outfit,col:d.col,rot,mouth:'open',arms:Math.sin(beat*Math.PI)>0?'up':'',blink:(T%3)<0.1,run:d.kind==='baby'})}
  if(sceneT<8){cx.save();cx.globalAlpha=0.6+0.4*Math.sin(T*6);text('Tap to make them twirl! 👆',W/2,262,34,'#fff',{stroke:'#c23f86',sw:8});cx.restore()}
  if(Math.random()<dt*4)fx.push({k:'spark',ui:true,x:rnd(0,W),y:rnd(0,GY-100),vx:0,vy:20,life:1,t:0,col:'#fff',sz:6});
  if(!btns.length)btn('done',W-180,H-100,160,82,()=>{AU.stopMusic();openMap()},{r:41});pill(btns[0],'#5fd38a','Done ✓',34,{stroke:'rgba(20,110,50,.5)'});
  drawFx('u')}

// ---------------- back pill (top-left, always visible) ----------------
function hubUrl(){return KID==='alex'?'/alex-games/':'/doodle-and-zoe/'}
function leaveGame(){save();try{window.dispatchEvent(new Event('hubsave'))}catch(e){}const u=hubUrl();if(TEST){window.__left=u;return}TR={t:0,dur:0.45,mode:'close',cb:()=>{if(self!==top){try{parent.postMessage('hubClose',location.origin)}catch(e){}setTimeout(()=>{try{location.href=u}catch(e){}},700);return}location.href=u}}}
let backOv=null;
function closeBackOv(){if(backOv){backOv.remove();backOv=null}if(G)G.paused=false}
function openBackOv(){if(backOv)return;if(G)G.paused=true;AU.play('pop');backOv=document.createElement('div');backOv.id='zbLeave';
  backOv.innerHTML='<div class="zl-card"><div class="zl-t">Take a break?</div><button class="zl-b zl-stay" type="button">▶ Keep playing</button><button class="zl-b zl-map" type="button">🗺 Map</button><button class="zl-b zl-go" type="button">🏠 Go home</button></div>';document.body.appendChild(backOv);
  const born=Date.now(),on=(sel,fn)=>{const el=backOv.querySelector(sel);let t0=born+300;const f=e=>{e.stopPropagation();const n=Date.now();if(n-t0<350)return;t0=n;AU.play('ui_tap',{vol:0.6});fn()};el.addEventListener('pointerdown',e=>e.stopPropagation());el.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')f(e)});el.addEventListener('click',f)};
  on('.zl-stay',closeBackOv);on('.zl-map',()=>{closeBackOv();openMap()});on('.zl-go',()=>{closeBackOv();leaveGame()});backOv.addEventListener('pointerdown',e=>e.stopPropagation())}
function backPressed(){if(scene==='level'||scene==='boss')openBackOv();else if(scene==='ward'||scene==='result')openMap();else if(scene==='party'){AU.stopMusic();openMap()}else leaveGame()}
(function(){const st=document.createElement('style');st.textContent=`
#zbBack{position:fixed;z-index:2147483000;left:calc(10px + env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));height:64px;min-width:64px;padding:0 22px 0 16px;border-radius:32px;background:linear-gradient(#fff,#ffe1f1);box-shadow:0 5px 0 #f06fb0,0 8px 14px rgba(150,30,100,.35),0 0 0 4px #fff;display:flex;align-items:center;gap:8px;font:900 27px/1 Baloo,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif;color:#c23f86;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;box-sizing:border-box}
#zbBack:active{transform:scale(.94)}#zbBack .ar{font-size:26px;color:#ff4f9a}#zbBack .hm{font-size:30px}
#zbLeave{position:fixed;inset:0;z-index:2147483600;background:rgba(80,10,60,.5);display:flex;align-items:center;justify-content:center;touch-action:none}
#zbLeave .zl-card{background:#fff7fb;border-radius:38px;padding:26px 34px 32px;box-shadow:0 10px 40px rgba(0,0,0,.4),0 0 0 6px #ff8fc4;display:flex;flex-direction:column;gap:14px;align-items:stretch;min-width:320px;animation:zlIn .25s ease-out}
#zbLeave .zl-t{font:900 36px/1.1 Baloo,"Arial Rounded MT Bold",system-ui,sans-serif;color:#c23f86;text-align:center}
#zbLeave .zl-b{font:900 30px/1 Baloo,"Arial Rounded MT Bold",system-ui,sans-serif;border:0;border-radius:42px;height:82px;color:#fff;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;box-shadow:0 5px 0 rgba(0,0,0,.2)}
#zbLeave .zl-stay{background:#5fd38a}#zbLeave .zl-map{background:#c4a6ff}#zbLeave .zl-go{background:#ff5fae}#zbLeave .zl-b:active{transform:translateY(3px)}
@keyframes zlIn{0%{transform:scale(.7);opacity:0}100%{transform:scale(1);opacity:1}}`;document.head.appendChild(st);
  const b=document.createElement('div');b.id='zbBack';b.setAttribute('role','button');b.setAttribute('aria-label','Back');b.innerHTML='<span class="ar">◀</span><span class="hm">🏠</span><span class="tx">Back</span>';
  let bt=0;const fire=e=>{e.stopPropagation();const n=Date.now();if(n-bt<400)return;bt=n;AU.unlock();AU.play('ui_tap',{vol:0.6});backPressed()};
  b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')return;fire(e)});b.addEventListener('click',fire);document.body.appendChild(b)})();

// ---------------- autopilot (tests only) ----------------
let AUTO=false,TS=1;
function autoPilot(){if(G.kind==='boss'){const P=G.P;if(!P.on)return;for(const p of G.proj){const d=p.x-P.x,tt=d/(-p.vx);if(d>0&&tt<0.3&&tt>0.12){jump();return}}if(G.cup&&G.cup.y>-200&&G.cup.t>0.8)jump();return}
  const P=G.P,L=G.L,sp=WORLDS[G.w].speed*(P.stuck?0.42:1);if(!P.on||G.frozen>0)return;
  const g=L.gaps.find(g=>g.x0>P.x-5&&!g.bridge);if(g&&g.x0-P.x<Math.max(26,sp*0.08)&&(P.y===0)){jump();return}
  for(const h of L.haz){if(h.dead)continue;const rel=h.k==='gob'?sp+h.sp:sp,d=h.x-P.x;if(d>0&&d<rel*0.42&&d>rel*0.26){jump();return}}
  for(const it of L.items){if(it.got||it.k==='candy')continue;const d=it.x-P.x;if(P.y===0&&it.h>100&&it.h<200&&d>sp*0.3&&d<sp*0.36){jump();return}}
  for(const p of L.plats){if(p.bridge)continue;const d=p.x0-P.x;if(-P.y<p.h-60&&d>40&&d<sp*0.3&&p.h-(-P.y)<150){jump();return}}
  if(P.stuck&&Math.random()<0.05)jump()}

// ---------------- main loop ----------------
let last=performance.now(),acc=0;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(0.05,(now-last)/1000);last=now;if(document.hidden)return;dt*=TS;DT=dt;T+=dt;sceneT+=dt;
  cx.setTransform(SC*DPR,0,0,SC*DPR,0,0);
  if(scene==='level'||scene==='boss'){if(!G.paused){acc+=dt;let n=0;while(acc>=1/120&&n<40){if(AUTO)autoPilot();if(scene==='level')updLevel(1/120);else if(scene==='boss')updBoss(1/120);else break;acc-=1/120;n++}if(n>=40)acc=0}updFx(dt);if(scene==='level')drawLevel();else if(scene==='boss')drawBoss();else if(scene==='result')drawResult()}
  else{updFx(dt);if(scene==='title')drawTitle();else if(scene==='map')drawMap();else if(scene==='ward')drawWard();else if(scene==='result')drawResult();else if(scene==='party')drawParty(dt)}drawTrans(dt)}
let booted=false;const boot=()=>{if(booted)return;booted=true;resize();go('title');requestAnimationFrame(frame)};A.load().then(boot,boot);setTimeout(boot,8000);
function rotChk(){const r=document.getElementById('rot');if(r)r.style.display=innerHeight>innerWidth*1.05?'flex':'none'}addEventListener('resize',rotChk);rotChk();
if(TEST)window.__ZB={get scene(){return scene},get G(){return G},get S(){return S},get RES(){return RES},set auto(v){AUTO=!!v},set TS(v){TS=v},startLevel,startBoss,startParty,openMap,openWard,genLevel,
  setStars(n){S.stars={};S.bosses={};let k=0;for(let w=0;w<3;w++)for(let l=0;l<4;l++){if(k>=n)break;S.stars[LV(w,l)]=Math.min(3,n-k);k+=3;if(l===3)S.bosses[w]=1}save()},btns:()=>btns.map(b=>({id:b.id,x:(b.x+b.w/2)*SC,y:(b.y+b.h/2)*SC})),get SC(){return SC},save,get left(){return window.__left}};
})();
