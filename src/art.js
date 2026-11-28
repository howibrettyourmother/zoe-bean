/* Zoe Bean art: everything is drawn with canvas paths (no photos). */
window.ART=(function(){
const TAU=Math.PI*2;
function beanPath(c,w,h){const hw=w/2;c.beginPath();c.moveTo(0,-h);
  c.bezierCurveTo(hw*0.95,-h,hw*1.04,-h*0.84,hw,-h*0.62);
  c.bezierCurveTo(hw*0.97,-h*0.5,hw*0.88,-h*0.44,hw*0.9,-h*0.34);
  c.bezierCurveTo(hw*0.95,-h*0.12,hw*0.55,0,0,0);
  c.bezierCurveTo(-hw*0.62,0,-hw*1.02,-h*0.16,-hw*1.02,-h*0.46);
  c.bezierCurveTo(-hw*1.02,-h*0.8,-hw*0.62,-h,0,-h);c.closePath()}
const PAL={zoe:['#ffd3e6','#ff92c2','#e2569a'],doodle:['#ffd08a','#ffa340','#d9700f'],
  mint:['#d9fff0','#7fe3bd','#3fb98c'],lav:['#f0e3ff','#c5a3ff','#8f6ad8'],lemon:['#fff8cf','#ffe36b','#e0b52a'],sky:['#dff3ff','#8fd0ff','#4f9ee0'],peach:['#ffe6d6','#ffb38a','#ea7f4f']};
function eye(c,x,y,r,blink,col){c.save();c.translate(x,y);if(blink)c.scale(1,0.12);
  c.fillStyle='#3b2416';c.beginPath();c.ellipse(0,0,r,r*1.18,0,0,TAU);c.fill();
  const g=c.createRadialGradient(0,r*0.3,0,0,r*0.2,r);g.addColorStop(0,col||'#a0622e');g.addColorStop(1,'rgba(90,50,20,0)');c.fillStyle=g;c.beginPath();c.ellipse(0,0,r*0.9,r*1.05,0,0,TAU);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-r*0.32,-r*0.42,r*0.36,0,TAU);c.fill();c.beginPath();c.arc(r*0.35,r*0.3,r*0.16,0,TAU);c.fill();c.restore()}
function shade(c,w,h,p){const g=c.createRadialGradient(-w*0.18,-h*0.66,w*0.05,0,-h*0.48,h*0.62);g.addColorStop(0,p[0]);g.addColorStop(0.5,p[1]);g.addColorStop(1,p[2]);return g}
function gloss(c,w,h){c.save();c.globalAlpha=0.55;c.fillStyle='#fff';c.beginPath();c.ellipse(-w*0.2,-h*0.78,w*0.13,h*0.08,-0.5,0,TAU);c.fill();c.globalAlpha=0.35;c.beginPath();c.ellipse(w*0.28,-h*0.2,w*0.06,h*0.1,0.3,0,TAU);c.fill();c.restore()}
function bow(c,x,y,s,rot,colA,colB,rainbow){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  let g;if(rainbow){g=c.createLinearGradient(-30,-14,30,14);['#ff6b8b','#ffb04a','#ffe95a','#6be38a','#5ab8ff','#b77bff'].forEach((q,i)=>g.addColorStop(i/5,q))}else{g=c.createLinearGradient(0,-16,0,16);g.addColorStop(0,colA||'#ff9cc9');g.addColorStop(1,colB||'#f2559b')}
  c.fillStyle=g;c.strokeStyle='rgba(160,30,90,.35)';c.lineWidth=2;
  for(const sd of[-1,1]){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(sd*12,-22,sd*34,-20,sd*32,-2);c.bezierCurveTo(sd*34,14,sd*12,18,0,0);c.fill();c.stroke();
    c.beginPath();c.moveTo(sd*3,4);c.lineTo(sd*12,24);c.lineTo(sd*19,20);c.closePath();c.fill()}
  c.beginPath();c.ellipse(0,0,7,8,0,0,TAU);c.fill();c.stroke();
  c.fillStyle='rgba(255,255,255,.85)';[[-20,-6,2.2],[-12,-10,1.6],[16,-8,2],[22,2,1.5],[-24,4,1.4],[10,6,1.4]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],p[2],0,TAU);c.fill()});c.restore()}
function heartPath(c,x,y,s){c.beginPath();c.moveTo(x,y+s*0.35);c.bezierCurveTo(x-s*1.1,y-s*0.4,x-s*0.5,y-s*1.1,x,y-s*0.45);c.bezierCurveTo(x+s*0.5,y-s*1.1,x+s*1.1,y-s*0.4,x,y+s*0.35);c.closePath()}
function star(c,x,y,r,fill,stroke,lw){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.48:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||3;c.lineJoin='round';c.stroke()}}
function outfitBack(c,w,h,o,t){if(o==='wings'){c.save();for(const sd of[-1,1]){c.save();c.scale(sd,1);c.rotate(Math.sin(t*10)*0.12);const g=c.createLinearGradient(0,-h,w,-h*0.3);g.addColorStop(0,'#ffc0f0');g.addColorStop(1,'#a8d8ff');c.fillStyle=g;c.globalAlpha=0.9;
  c.beginPath();c.moveTo(w*0.25,-h*0.6);c.bezierCurveTo(w*0.9,-h*1.25,w*1.25,-h*0.8,w*0.85,-h*0.52);c.bezierCurveTo(w*1.1,-h*0.35,w*0.7,-h*0.15,w*0.3,-h*0.45);c.fill();c.restore()}c.restore()}}
function outfitFront(c,w,h,o,t){
  const B=()=>bow(c,-w*0.24,-h*0.95,w/72,-0.35);
  switch(o){
  case 'rainbow':bow(c,-w*0.2,-h*0.97,w/58,-0.35,0,0,true);break;
  case 'flowers':{const cols=['#ff7ab6','#ffd34d','#b38bff','#7fe0ff','#ff9a6b'];for(let i=0;i<5;i++){const a=-Math.PI*0.85+i*Math.PI*0.175,x=Math.cos(a)*w*0.42,y=-h*0.62+Math.sin(a)*h*0.42;c.fillStyle=cols[i];for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.256)*w*0.06,y+Math.sin(k*1.256)*w*0.06,w*0.055,0,TAU);c.fill()}c.fillStyle='#fff6a8';c.beginPath();c.arc(x,y,w*0.045,0,TAU);c.fill()}break}
  case 'tiara':{c.save();c.translate(0,-h*0.93);const g=c.createLinearGradient(0,-h*0.2,0,0);g.addColorStop(0,'#fff');g.addColorStop(1,'#c9d3e8');c.fillStyle=g;c.strokeStyle='#9aa7c4';c.lineWidth=2;c.beginPath();c.moveTo(-w*0.32,0);c.lineTo(-w*0.24,-h*0.12);c.lineTo(-w*0.12,-h*0.05);c.lineTo(0,-h*0.2);c.lineTo(w*0.12,-h*0.05);c.lineTo(w*0.24,-h*0.12);c.lineTo(w*0.32,0);c.closePath();c.fill();c.stroke();
    c.fillStyle='#ff4fa0';c.beginPath();c.arc(0,-h*0.11,w*0.05,0,TAU);c.fill();c.fillStyle='#8fd0ff';c.beginPath();c.arc(-w*0.2,-h*0.05,w*0.03,0,TAU);c.arc(w*0.2,-h*0.05,w*0.03,0,TAU);c.fill();c.restore();bow(c,-w*0.47,-h*0.84,w/110,-0.8);break}
  case 'unicorn':{c.save();c.translate(w*0.02,-h*0.97);const g=c.createLinearGradient(-8,0,8,-h*0.4);g.addColorStop(0,'#ffd86b');g.addColorStop(1,'#fff3c0');c.fillStyle=g;c.beginPath();c.moveTo(-w*0.1,0);c.lineTo(0,-h*0.42);c.lineTo(w*0.1,0);c.closePath();c.fill();c.strokeStyle='rgba(200,140,30,.6)';c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(-w*0.1*(1-i/4),-h*0.105*i);c.lineTo(w*0.1*(1-i/4),-h*0.105*i+6);c.stroke()}c.restore();
    const mc=['#ff8fc8','#b78bff','#7fd6ff','#ffe066'];mc.forEach((q,i)=>{c.strokeStyle=q;c.lineWidth=w*0.07;c.lineCap='round';c.beginPath();c.moveTo(w*0.1+i*w*0.06,-h*0.95+i*h*0.03);c.quadraticCurveTo(w*0.45+i*w*0.04,-h*0.9,w*0.42+i*w*0.03+Math.sin(t*6+i)*3,-h*0.55);c.stroke()});break}
  case 'glasses':{B();c.save();c.translate(0,-h*0.56);for(const sd of[-1,1]){c.fillStyle='rgba(255,60,150,.92)';heartPath(c,sd*w*0.21,w*0.02,w*0.19);c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(sd*w*0.21-w*0.06,-w*0.05,w*0.035,0,TAU);c.fill()}c.strokeStyle='#ff3c96';c.lineWidth=3;c.beginPath();c.moveTo(-w*0.06,-w*0.02);c.quadraticCurveTo(0,-w*0.06,w*0.06,-w*0.02);c.stroke();c.restore();break}
  case 'bunny':{for(const sd of[-1,1]){c.save();c.translate(sd*w*0.17,-h*0.9);c.rotate(sd*0.18+Math.sin(t*5+sd)*0.05);c.fillStyle='#fff';c.strokeStyle='#f3bcd5';c.lineWidth=2;c.beginPath();c.ellipse(0,-h*0.26,w*0.11,h*0.27,0,0,TAU);c.fill();c.stroke();c.fillStyle='#ffb6d5';c.beginPath();c.ellipse(0,-h*0.26,w*0.055,h*0.2,0,0,TAU);c.fill();c.restore()}bow(c,0,-h*0.93,w/90,0);break}
  case 'crown':{c.save();c.translate(0,-h*0.9);const g=c.createLinearGradient(0,-h*0.3,0,0);g.addColorStop(0,'#fff27a');g.addColorStop(1,'#f0a818');c.fillStyle=g;c.strokeStyle='#c27c08';c.lineWidth=2.5;c.beginPath();c.moveTo(-w*0.3,0);c.lineTo(-w*0.34,-h*0.24);c.lineTo(-w*0.16,-h*0.12);c.lineTo(0,-h*0.3);c.lineTo(w*0.16,-h*0.12);c.lineTo(w*0.34,-h*0.24);c.lineTo(w*0.3,0);c.closePath();c.fill();c.stroke();
    c.fillStyle='#ff4f9a';heartPath(c,0,-h*0.09,w*0.07);c.fill();c.fillStyle='#7fd6ff';c.beginPath();c.arc(-w*0.2,-h*0.06,w*0.035,0,TAU);c.arc(w*0.2,-h*0.06,w*0.035,0,TAU);c.fill();c.restore();break}
  case 'wings':B();break;
  default:B()}}
function face(c,w,h,o){const bl=o.blink;const ey=-h*0.56,ex=w*0.2,er=w*0.105;
  if(o.outfit!=='glasses'){eye(c,-ex,ey,er,bl,o.eyeCol);eye(c,ex,ey,er,bl,o.eyeCol);
    c.strokeStyle='#5a3420';c.lineWidth=Math.max(1.5,w*0.025);c.lineCap='round';
    if(o.kind==='zoe'||o.kind==='baby'){for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*(ex+er*0.7),ey-er*0.8);c.lineTo(sd*(ex+er*1.25),ey-er*1.15);c.stroke()}}
    c.beginPath();c.arc(-ex,ey-er*1.9,er*0.8,Math.PI*1.2,Math.PI*1.8);c.stroke();c.beginPath();c.arc(ex,ey-er*1.9,er*0.8,Math.PI*1.2,Math.PI*1.8);c.stroke()}
  c.fillStyle='rgba(255,90,140,.38)';c.beginPath();c.ellipse(-w*0.32,-h*0.42,w*0.1,h*0.05,0,0,TAU);c.fill();c.beginPath();c.ellipse(w*0.32,-h*0.42,w*0.1,h*0.05,0,0,TAU);c.fill();
  const my=-h*0.38;c.strokeStyle='#6b2a2a';c.lineWidth=Math.max(1.5,w*0.03);
  if(o.mouth==='open'||o.mouth==='ouch'){c.fillStyle='#8a2a3a';c.beginPath();if(o.mouth==='ouch')c.ellipse(0,my+2,w*0.07,w*0.08,0,0,TAU);else{c.moveTo(-w*0.11,my-2);c.quadraticCurveTo(0,my+w*0.2,w*0.11,my-2);c.closePath()}c.fill();c.fillStyle='#ff7f9a';c.beginPath();c.ellipse(0,my+w*0.07,w*0.05,w*0.03,0,0,TAU);c.fill()}
  else{c.beginPath();c.arc(0,my-w*0.04,w*0.09,0.2*Math.PI,0.8*Math.PI);c.stroke()}}
function catFace(c,w,h,o){const ey=-h*0.56,ex=w*0.2,er=w*0.1;
  // muzzle
  c.fillStyle='#fff6ea';c.beginPath();c.ellipse(0,-h*0.36,w*0.27,h*0.12,0,0,TAU);c.fill();c.beginPath();c.moveTo(-w*0.06,-h*0.44);c.quadraticCurveTo(0,-h*0.9,w*0.06,-h*0.44);c.fill();
  eye(c,-ex,ey,er,o.blink,'#7bbf3a');eye(c,ex,ey,er,o.blink,'#7bbf3a');
  c.fillStyle='#ff8fb0';c.beginPath();c.moveTo(-w*0.05,-h*0.44);c.lineTo(w*0.05,-h*0.44);c.lineTo(0,-h*0.4);c.closePath();c.fill();
  c.strokeStyle='#6b3a1a';c.lineWidth=Math.max(1.5,w*0.025);c.lineCap='round';
  if(o.mouth==='open'||o.mouth==='ouch'){c.fillStyle='#8a2a3a';c.beginPath();c.ellipse(0,-h*0.35,w*0.06,w*0.06,0,0,TAU);c.fill()}
  else{c.beginPath();c.arc(-w*0.045,-h*0.4,w*0.045,0.1*Math.PI,0.9*Math.PI);c.stroke();c.beginPath();c.arc(w*0.045,-h*0.4,w*0.045,0.1*Math.PI,0.9*Math.PI);c.stroke()}
  c.strokeStyle='rgba(90,60,40,.75)';c.lineWidth=Math.max(1,w*0.015);for(const sd of[-1,1])for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(sd*w*0.16,-h*0.4+i*h*0.025);c.lineTo(sd*w*0.5,-h*0.42+i*h*0.05);c.stroke()}
  c.fillStyle='rgba(255,110,120,.3)';c.beginPath();c.ellipse(-w*0.33,-h*0.42,w*0.08,h*0.04,0,0,TAU);c.fill();c.beginPath();c.ellipse(w*0.33,-h*0.42,w*0.08,h*0.04,0,0,TAU);c.fill()}
/* kind: 'zoe' | 'doodle' | 'baby'.  (x,y)=bottom centre, s=scale (1 => 84px tall). o: {sq, run, t, blink, mouth, outfit, col, flip, rot, alpha} */
function bean0(c,kind,x,y,s,o){o=o||{};const t=o.t||0,h=84,w=kind==='doodle'?68:62;
  c.save();c.translate(x,y);c.scale(s*(o.flip?-1:1),s);if(o.alpha!=null)c.globalAlpha=o.alpha;
  const sq=o.sq||0;c.scale(1+sq*0.34,1-sq*0.34);if(o.rot){c.translate(0,-h/2);c.rotate(o.rot);c.translate(0,h/2)}
  // shadow-free; feet
  const fp=o.run?Math.sin(t*16):0,p=kind==='zoe'?PAL.zoe:kind==='doodle'?PAL.doodle:PAL[o.col||'mint'];
  c.fillStyle=p[2];for(const sd of[-1,1]){c.beginPath();c.ellipse(sd*w*0.2+(sd===1?fp:-fp)*5,-3-Math.max(0,sd*fp)*5,w*0.14,h*0.06,0,0,TAU);c.fill()}
  if(kind==='doodle'){// tail
    c.strokeStyle=p[1];c.lineWidth=w*0.13;c.lineCap='round';const tw=Math.sin(t*5)*0.3;c.beginPath();c.moveTo(-w*0.38,-h*0.2);c.bezierCurveTo(-w*0.8,-h*0.2,-w*0.8+tw*20,-h*0.6,-w*0.62+tw*26,-h*0.78);c.stroke();
    c.strokeStyle=p[2];c.lineWidth=w*0.05;c.beginPath();c.moveTo(-w*0.72+tw*10,-h*0.42);c.lineTo(-w*0.62+tw*10,-h*0.46);c.stroke();c.beginPath();c.moveTo(-w*0.68+tw*20,-h*0.62);c.lineTo(-w*0.58+tw*20,-h*0.62);c.stroke();
    // ears
    for(const sd of[-1,1]){c.fillStyle=p[1];c.beginPath();c.moveTo(sd*w*0.1,-h*0.95);c.quadraticCurveTo(sd*w*0.3,-h*1.22,sd*w*0.42,-h*1.12);c.quadraticCurveTo(sd*w*0.46,-h*0.92,sd*w*0.4,-h*0.8);c.closePath();c.fill();
      c.fillStyle='#ffb3c4';c.beginPath();c.moveTo(sd*w*0.17,-h*0.93);c.quadraticCurveTo(sd*w*0.3,-h*1.1,sd*w*0.38,-h*1.05);c.quadraticCurveTo(sd*w*0.4,-h*0.93,sd*w*0.36,-h*0.86);c.closePath();c.fill()}}
  if(kind==='zoe')outfitBack(c,w,h,o.outfit,t);
  // arms
  const wave=o.arms==='up'?-1:0;c.fillStyle=p[1];for(const sd of[-1,1]){c.save();c.translate(sd*w*0.48,-h*0.42);c.rotate(sd*(0.5+wave*1.3+(o.run?Math.sin(t*16+sd)*0.35:Math.sin(t*3)*0.1)));c.beginPath();c.ellipse(0,h*0.07,w*0.08,h*0.11,0,0,TAU);c.fill();c.restore()}
  beanPath(c,w,h);c.fillStyle=shade(c,w,h,p);c.fill();c.strokeStyle='rgba(120,30,60,.18)';if(kind==='doodle')c.strokeStyle='rgba(140,70,10,.25)';c.lineWidth=2;c.stroke();
  if(kind==='doodle'){c.save();beanPath(c,w,h);c.clip();c.strokeStyle='rgba(205,100,10,.55)';c.lineWidth=w*0.06;c.lineCap='round';
    [[-0.18,-0.98,-0.12,-0.82],[0,-1.02,0,-0.84],[0.18,-0.98,0.12,-0.82]].forEach(q=>{c.beginPath();c.moveTo(w*q[0],h*q[1]);c.lineTo(w*q[2],h*q[3]);c.stroke()});
    for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*w*0.5,-h*0.62);c.lineTo(sd*w*0.36,-h*0.6);c.stroke();c.beginPath();c.moveTo(sd*w*0.5,-h*0.5);c.lineTo(sd*w*0.38,-h*0.5);c.stroke()}
    c.fillStyle='rgba(255,250,240,.85)';c.beginPath();c.ellipse(0,-h*0.12,w*0.26,h*0.13,0,0,TAU);c.fill();c.restore()}
  c.save();beanPath(c,w,h);c.clip();
  const rim=c.createRadialGradient(0,-h*0.5,w*0.18,0,-h*0.5,w*0.62);rim.addColorStop(0,'rgba(255,255,255,0)');rim.addColorStop(0.78,'rgba(255,255,255,0)');rim.addColorStop(1,'rgba(255,255,255,.38)');c.fillStyle=rim;c.fillRect(-w,-h*1.1,w*2,h*1.2);
  const bl=c.createLinearGradient(0,-h*0.3,0,0);bl.addColorStop(0,'rgba(255,255,255,0)');bl.addColorStop(1,kind==='doodle'?'rgba(255,225,150,.45)':'rgba(255,200,230,.5)');c.fillStyle=bl;c.fillRect(-w,-h*0.3,w*2,h*0.3);
  c.restore();
  gloss(c,w,h);
  if(kind==='doodle')catFace(c,w,h,o);else face(c,w,h,{blink:o.blink,mouth:o.mouth,outfit:kind==='zoe'?o.outfit:null,kind});
  if(kind==='zoe')outfitFront(c,w,h,o.outfit||'bow',t);
  if(kind==='baby'){c.strokeStyle=p[2];c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,-h*0.98);c.bezierCurveTo(w*0.12,-h*1.12,w*0.22,-h*1.0,w*0.1,-h*0.95);c.stroke();
    c.fillStyle='#ffffff';c.beginPath();c.arc(0,-h*0.36,w*0.08,0,TAU);c.fill();c.fillStyle='#ff9ec4';c.beginPath();c.ellipse(0,-h*0.36,w*0.14,w*0.05,0,0,TAU);c.fill();c.fillStyle='#ffd1e4';c.beginPath();c.arc(0,-h*0.36,w*0.04,0,TAU);c.fill()}
  c.restore()}
// -------- candy props ---------
const CC=[['#ff8fc2','#ff5aa0'],['#8ff0cf','#3ec99a'],['#c7a6ff','#9a6cf0'],['#ffe27a','#f2b829'],['#9ad6ff','#4fa7f0'],['#ffb08a','#f27a4a']];
function candy0(c,x,y,s,ci,t){const q=CC[ci%CC.length];c.save();c.translate(x,y);c.rotate(Math.sin(t*3+ci)*0.25);c.scale(s,s);
  c.fillStyle=q[1];for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*12,0);c.lineTo(sd*26,-11);c.quadraticCurveTo(sd*22,0,sd*26,11);c.closePath();c.fill()}
  const g=c.createRadialGradient(-4,-5,1,0,0,15);g.addColorStop(0,'#fff');g.addColorStop(0.35,q[0]);g.addColorStop(1,q[1]);c.fillStyle=g;c.beginPath();c.ellipse(0,0,15,12,0,0,TAU);c.fill();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2.5;c.beginPath();c.arc(0,0,8,-2.6,-1.2);c.stroke();c.restore()}
function sparkle(c,x,y,r,col,a){c.save();c.globalAlpha=a==null?1:a;c.fillStyle=col||'#fff';c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();c.restore()}
function blob0(c,x,y,s,t,mood){c.save();c.translate(x,y);c.scale(s,s);const sq=Math.sin(t*6)*0.08;c.scale(1+sq,1-sq);
  const g=c.createRadialGradient(-8,-30,3,0,-20,34);g.addColorStop(0,'#eaffb0');g.addColorStop(0.5,'#a6e83f');g.addColorStop(1,'#5fb82a');c.fillStyle=g;
  c.beginPath();c.moveTo(-30,0);c.bezierCurveTo(-34,-30,-18,-46,0,-46);c.bezierCurveTo(18,-46,34,-30,30,0);c.quadraticCurveTo(0,6,-30,0);c.fill();
  c.fillStyle='rgba(255,255,255,.8)';[[-14,-34],[10,-38],[18,-18],[-20,-14],[2,-26]].forEach(p=>{c.fillRect(p[0],p[1],3,3)});
  c.fillStyle='#fff';c.beginPath();c.ellipse(-10,-24,6,7,0,0,TAU);c.ellipse(10,-24,6,7,0,0,TAU);c.fill();c.fillStyle='#2b3a10';c.beginPath();c.arc(-9,-23,3.2,0,TAU);c.arc(9,-23,3.2,0,TAU);c.fill();
  c.strokeStyle='#2b3a10';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-17,-35);c.lineTo(-5,-31);c.moveTo(17,-35);c.lineTo(5,-31);c.stroke();
  c.beginPath();if(mood==='happy')c.arc(0,-14,6,0.2,Math.PI-0.2);else{c.moveTo(-6,-10);c.quadraticCurveTo(0,-15,6,-10)}c.stroke();c.restore()}
function gob0(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot);const cols=['#ff6fa8','#ffffff','#7fd0ff','#ffffff','#ffd34d','#ffffff','#b48cff'];
  for(let i=0;i<cols.length;i++){c.fillStyle=cols[i];c.beginPath();c.arc(0,0,r*(1-i/cols.length),0,TAU);c.fill()}
  c.strokeStyle='rgba(255,80,150,.6)';c.lineWidth=r*0.18;c.beginPath();c.arc(0,0,r*0.6,0,Math.PI*0.6);c.stroke();
  c.restore();c.save();c.globalAlpha=0.5;c.fillStyle='#fff';c.beginPath();c.ellipse(x-r*0.35,y-r*0.4,r*0.25,r*0.14,-0.6,0,TAU);c.fill();c.restore()}
function taffy(c,x0,x1,t,stuck){const g=c.createLinearGradient(0,-26,0,6);g.addColorStop(0,'#ffb8f0');g.addColorStop(1,'#c46ee0');c.fillStyle=g;
  c.beginPath();c.moveTo(x0,4);for(let x=x0;x<=x1;x+=18){c.quadraticCurveTo(x+9,-18-Math.sin(t*3+x*0.05)*5,x+18,-6)}c.lineTo(x1,4);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();for(let x=x0+10;x<x1-10;x+=34){c.moveTo(x,-8);c.quadraticCurveTo(x+8,-14,x+16,-8)}c.stroke()}
function drop0(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);const g=c.createRadialGradient(-5,-6,2,0,0,22);g.addColorStop(0,'#f6ffd0');g.addColorStop(1,'#8fd63a');c.fillStyle=g;c.beginPath();c.moveTo(0,-30);c.bezierCurveTo(14,-10,20,6,0,14);c.bezierCurveTo(-20,6,-14,-10,0,-30);c.fill();
  c.fillStyle='#2b3a10';c.beginPath();c.arc(-6,0,2.6,0,TAU);c.arc(6,0,2.6,0,TAU);c.fill();c.strokeStyle='#2b3a10';c.lineWidth=2;c.beginPath();c.moveTo(-4,7);c.quadraticCurveTo(0,4,4,7);c.stroke();c.restore()}
function marsh0(c,x,y,sq){c.save();c.translate(x,y);c.scale(1+sq*0.2,1-sq*0.35);c.fillStyle='#fff';c.strokeStyle='#f1c6dc';c.lineWidth=3;c.beginPath();c.roundRect?c.roundRect(-46,-44,92,44,16):c.rect(-46,-44,92,44);c.fill();c.stroke();c.fillStyle='#ffb3d6';c.beginPath();c.ellipse(0,-44,46,12,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-14,-46,14,4,0,0,TAU);c.fill();c.restore()}
function lolly0(c,x,y,on,t){c.save();c.translate(x,y);c.fillStyle='#fff';c.fillRect(-4,-150,8,150);c.strokeStyle='#ff9cc9';c.lineWidth=3;for(let i=0;i<150;i+=16){c.beginPath();c.moveTo(-4,-i);c.lineTo(4,-i-8);c.stroke()}
  c.translate(0,-170);c.rotate(on?t*3:0);const cols=on?['#ff5aa0','#fff','#ffd34d','#fff','#7fd0ff','#fff']:['#e9d6e2','#fff','#e2e2ee','#fff'];
  for(let i=0;i<cols.length;i++){c.fillStyle=cols[i];c.beginPath();c.moveTo(0,0);c.arc(0,0,34,i*TAU/cols.length,(i+1)*TAU/cols.length);c.fill()}c.strokeStyle=on?'#ff5aa0':'#d9c3d0';c.lineWidth=4;c.beginPath();c.arc(0,0,34,0,TAU);c.stroke();c.restore();
  if(on){c.save();c.translate(x,y-150);c.fillStyle='#ff5aa0';c.beginPath();c.moveTo(4,-26);c.lineTo(44,-14);c.lineTo(4,-2);c.fill();c.restore()}}
function heartItem0(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s*(1+Math.sin(t*6)*0.08),s*(1+Math.sin(t*6)*0.08));const g=c.createRadialGradient(-6,-10,2,0,-4,24);g.addColorStop(0,'#ffd0e0');g.addColorStop(1,'#ff3f7f');c.fillStyle=g;heartPath(c,0,0,26);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-9,-12,5,3,-0.6,0,TAU);c.fill();c.restore()}
function bubble(c,x,y,r,t){c.save();c.globalAlpha=0.9;const g=c.createRadialGradient(x-r*0.3,y-r*0.3,r*0.1,x,y,r);g.addColorStop(0,'rgba(255,255,255,.25)');g.addColorStop(0.8,'rgba(255,190,240,.25)');g.addColorStop(1,'rgba(255,140,220,.7)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2.5;c.stroke();
  c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(x-r*0.4,y-r*0.45,r*0.18,r*0.1,-0.7,0,TAU);c.fill();c.restore()}
function cupcake0(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#ffd27a';c.beginPath();c.moveTo(-24,0);c.lineTo(24,0);c.lineTo(18,28);c.lineTo(-18,28);c.closePath();c.fill();c.strokeStyle='#e8a83a';c.lineWidth=2;for(let i=-16;i<=16;i+=8){c.beginPath();c.moveTo(i*1.2,2);c.lineTo(i,26);c.stroke()}
  c.fillStyle='#ff9ccc';c.beginPath();c.arc(-14,-4,13,0,TAU);c.arc(14,-4,13,0,TAU);c.arc(0,-14,16,0,TAU);c.arc(0,-28,10,0,TAU);c.fill();
  ['#fff27a','#7fd0ff','#b48cff','#fff'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(-12+i*7,-20+(i%2)*8,4,2)});c.fillStyle='#ff3f6f';c.beginPath();c.arc(0,-40,6,0,TAU);c.fill();c.restore()}
// gate / castle at the end of a level
function castle0(c,x,y,s,t,big){c.save();c.translate(x,y);c.scale(s,s);const tw=(tx,w,h,col)=>{c.fillStyle=col;c.fillRect(tx-w/2,-h,w,h);c.fillStyle='#ff7ab6';c.beginPath();c.moveTo(tx-w/2-8,-h);c.lineTo(tx,-h-w*1.1);c.lineTo(tx+w/2+8,-h);c.fill();c.fillStyle='#fff';for(let i=0;i<3;i++)c.fillRect(tx-w/2+4+i*(w-8)/3,-h+10,(w-8)/3-4,6);
  c.fillStyle='#ffd34d';c.beginPath();c.moveTo(tx,-h-w*1.1);c.lineTo(tx+20,-h-w*1.1+8);c.lineTo(tx,-h-w*1.1+16);c.fill()};
  tw(-120,60,230,'#ffd6ea');tw(120,60,230,'#ffd6ea');if(big){tw(-40,70,310,'#ffe3f1');tw(40,70,310,'#ffe3f1')}
  c.fillStyle='#fff0f7';c.fillRect(-100,-170,200,170);c.fillStyle='#ffc1dd';for(let i=-100;i<100;i+=25){c.beginPath();c.arc(i+12.5,-170,12.5,Math.PI,0);c.fill()}
  c.fillStyle='#b05a8a';c.beginPath();c.moveTo(-45,0);c.lineTo(-45,-80);c.arc(0,-80,45,Math.PI,0);c.lineTo(45,0);c.fill();
  const rb=['#ff6b8b','#ffb04a','#ffe95a','#6be38a','#5ab8ff','#b77bff'];rb.forEach((q,i)=>{c.strokeStyle=q;c.lineWidth=8;c.beginPath();c.arc(0,-80,62+i*8,Math.PI,0);c.stroke()});
  ['#ff6fa8','#7fe3bd','#ffd34d','#b48cff'].forEach((q,i)=>{c.fillStyle=q;c.beginPath();c.arc(-80+i*53,-130,10,0,TAU);c.fill()});
  for(let i=0;i<6;i++)sparkle(c,Math.sin(t*2+i)*150,-200-((t*40+i*60)%200),6+i%3*2,'#fff',0.8);c.restore()}
// bosses
function boss0f(c,kind,x,y,s,t,o){o=o||{};c.save();c.translate(x,y);c.scale(s,s);const wob=o.hit?Math.sin(t*40)*0.08:Math.sin(t*3)*0.04;c.scale(1+wob,1-wob);const sweet=o.sweet;
  if(kind===0){const g=c.createRadialGradient(-30,-140,10,0,-95,100);g.addColorStop(0,'#e6f6ff');g.addColorStop(0.5,sweet?'#ffa6d6':'#62b6ff');g.addColorStop(1,sweet?'#ff6fb4':'#2f7fd8');c.fillStyle=g;c.beginPath();c.arc(0,-95,95,0,TAU);c.fill();
    c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-38,-150,26,14,-0.6,0,TAU);c.fill();c.fillStyle=sweet?'#d94f94':'#2a5fa8';c.beginPath();c.ellipse(-35,-2,22,10,0,0,TAU);c.ellipse(35,-2,22,10,0,0,TAU);c.fill()}
  else if(kind===1){const g=c.createRadialGradient(-20,-120,10,0,-80,110);g.addColorStop(0,'#ffe6f4');g.addColorStop(1,sweet?'#ff8fd0':'#ff4fb0');c.fillStyle=g;c.beginPath();c.moveTo(-100,0);c.bezierCurveTo(-120,-80,-80,-180,0,-180);c.bezierCurveTo(80,-180,120,-80,100,0);
    for(let i=0;i<5;i++)c.quadraticCurveTo(80-i*45,18,60-i*45-5,0);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-40,-140,24,12,-0.6,0,TAU);c.fill()}
  else{const col=sweet?['#ffe0f0','#ff9ccc','#e2569a']:['#f0ffd0','#8fe04a','#4f9f20'];const g=c.createRadialGradient(-20,-150,10,0,-100,130);g.addColorStop(0,col[0]);g.addColorStop(0.5,col[1]);g.addColorStop(1,col[2]);c.fillStyle=g;c.globalAlpha=0.95;
    c.beginPath();c.ellipse(0,-60,78,66,0,0,TAU);c.fill();c.beginPath();c.arc(0,-160,62,0,TAU);c.fill();c.beginPath();c.arc(-50,-205,22,0,TAU);c.arc(50,-205,22,0,TAU);c.fill();
    c.beginPath();c.ellipse(-80,-80,20,34,0.5+Math.sin(t*6)*0.3,0,TAU);c.ellipse(80,-80,20,34,-0.5-Math.sin(t*6)*0.3,0,TAU);c.fill();c.beginPath();c.ellipse(-40,-6,26,16,0,0,TAU);c.ellipse(40,-6,26,16,0,0,TAU);c.fill();c.globalAlpha=1;
    c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-28,-190,16,9,-0.6,0,TAU);c.fill();
    c.save();c.translate(0,-215);const cg=c.createLinearGradient(0,-50,0,0);cg.addColorStop(0,'#fff27a');cg.addColorStop(1,'#f0a818');c.fillStyle=cg;c.strokeStyle='#c27c08';c.lineWidth=3;c.beginPath();c.moveTo(-44,0);c.lineTo(-50,-44);c.lineTo(-22,-22);c.lineTo(0,-54);c.lineTo(22,-22);c.lineTo(50,-44);c.lineTo(44,0);c.closePath();c.fill();c.stroke();c.fillStyle='#ff3f7f';c.beginPath();c.arc(0,-16,7,0,TAU);c.fill();c.restore();c.translate(0,-62)}
  // face (shared)
  const fy=kind===2?-98:kind===1?-100:-105;c.fillStyle='#fff';c.beginPath();c.ellipse(-28,fy,17,20,0,0,TAU);c.ellipse(28,fy,17,20,0,0,TAU);c.fill();c.fillStyle='#2a1a3a';c.beginPath();c.arc(-24+(o.look||0),fy+3,9,0,TAU);c.arc(32+(o.look||0),fy+3,9,0,TAU);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-27,fy-1,3,0,TAU);c.arc(29,fy-1,3,0,TAU);c.fill();c.strokeStyle='#2a1a3a';c.lineWidth=6;c.lineCap='round';
  if(sweet||o.hit){c.beginPath();c.arc(0,fy+34,22,0.15*Math.PI,0.85*Math.PI);c.stroke();c.fillStyle='rgba(255,80,140,.5)';c.beginPath();c.ellipse(-55,fy+22,14,8,0,0,TAU);c.ellipse(55,fy+22,14,8,0,0,TAU);c.fill()}
  else{c.beginPath();c.moveTo(-50,fy-30);c.lineTo(-14,fy-18);c.moveTo(50,fy-30);c.lineTo(14,fy-18);c.stroke();c.beginPath();c.moveTo(-22,fy+42);c.quadraticCurveTo(0,fy+26,22,fy+42);c.stroke()}
  c.restore()}
// ---------- generated-illustration layer (images in g/), code-drawn art above is the fallback ----------
const IM={},MT={};
function I(n){const m=IM[n];return m&&m.complete&&m.naturalWidth?m:null}
function load(){return fetch('g/meta.json').then(r=>r.json()).then(m=>{Object.assign(MT,m);const names=Object.keys(m).map(n=>[n,'g/'+n+(n.startsWith('mid_')||!/^bg_/.test(n)?'.webp':'.jpg')]).concat(['bg_w0','bg_w1','bg_w2','bg_title','bg_map'].map(n=>[n,'g/'+n+'.jpg']));
  return Promise.all(names.map(([n,u])=>new Promise(res=>{const im=new Image();im.onload=im.onerror=()=>res();im.src=u;IM[n]=im})))}).catch(()=>{})}
function dimg(c,n,x,y,w,ax,ay,h){const im=I(n);if(!im)return false;const m=MT[n];h=h||w*m.h/m.w;c.drawImage(im,x-w*ax,y-h*ay,w,h);return true}
const FCH={zoe:0.32,doodle:0.31,baby:0.42};
const PROT={idle:0,run1:0.1,run2:0.1,jump:0,hurt:0.5,cheer:0};
// outfit: [name,widthUnits,anchorX,anchorY,dx,dy,rot,behind]
const OUTF={bow:[['bow',.62,.5,.6,-.24,.14,-.35]],rainbow:[['rainbow',.68,.5,.6,-.24,.14,-.35]],flowers:[['flowers',1.04,.5,.5,0,.2,0]],bunny:[['bunny',.98,.5,.86,0,.12,0]],
  tiara:[['tiara',.8,.5,.82,0,.12,0],['bow',.46,.5,.6,-.42,.3,-.5]],unicorn:[['unicorn',.46,.5,.88,.04,.14,.08]],glasses:[['bow',.58,.5,.6,-.24,.14,-.35],['glasses',.86,.5,.5,0,.52,0,'face']],
  wings:[['wings',2.0,.5,.5,0,1.15,0,'back'],['bow',.58,.5,.6,-.24,.14,-.35]],crown:[['crown',.84,.5,.84,0,.12,0]]};
function beanI(c,kind,x,y,s,o,t){
  let key,pose='idle';
  if(kind==='baby')key='baby_'+(o.col||'mint');
  else{ if(o.pose)pose=o.pose;else if(o.mouth==='ouch')pose='hurt';else if(o.run)pose=Math.sin(t*14)>0?'run1':'run2';else if(o.arms==='up')pose=o.air?'jump':'cheer';key=kind+'_'+pose}
  const im=I(key);if(!im)return false;const m=MT[key],f=FCH[kind],w=m.w*f,h=m.h*f;
  c.save();c.translate(x,y);c.scale(s*(o.flip?-1:1),s);if(o.alpha!=null)c.globalAlpha=o.alpha;
  const sq=o.sq||0;c.scale(1+sq*0.34,1-sq*0.34);if(o.rot){c.translate(0,-h/2);c.rotate(o.rot);c.translate(0,h/2)}
  const U=54,hx=kind==='zoe'?(m.hx-m.ax)*f:0,hy=kind==='zoe'?-(m.h-m.hy)*f:0,pr=PROT[pose]||0;
  const oft=kind==='zoe'?(OUTF[o.outfit||'bow']||OUTF.bow):null;
  const place=(q)=>{const im2=I('o_'+q[0]);if(!im2)return;const mm=MT['o_'+q[0]],ww=q[1]*U,hh=ww*mm.h/mm.w;c.save();c.translate(hx+(q[4]*Math.cos(pr)-q[5]*Math.sin(pr))*U,hy+(q[4]*Math.sin(pr)+q[5]*Math.cos(pr))*U);
    let rot=q[6]+pr;if(q[0]==='bunny')rot+=Math.sin(t*5)*0.05;c.rotate(rot);if(q[0]==='wings'){c.scale(1+Math.sin(t*9)*0.07,1)}c.drawImage(im2,-ww*q[2],-hh*q[3],ww,hh);c.restore()};
  if(oft)for(const q of oft)if(q[7]==='back')place(q);
  c.drawImage(im,-m.ax*f,-h,w,h);
  if(oft)for(const q of oft)if(q[7]!=='back')place(q);
  c.restore();return true}
function bean(c,kind,x,y,s,o){o=o||{};if(!beanI(c,kind,x,y,s,o,o.t||0))bean0(c,kind,x,y,s,o)}
function candy(c,x,y,s,ci,t){const n='candy'+(ci%6);if(!I(n))return candy0(c,x,y,s,ci,t);c.save();c.translate(x,y);c.rotate(Math.sin(t*3+ci)*0.25);dimg(c,n,0,0,58*s,.5,.5);c.restore()}
function blob(c,x,y,s,t,mood){const n=mood==='happy'?'blob_happy':'blob';if(!I(n))return blob0(c,x,y,s,t,mood);const sq=Math.sin(t*6)*0.08;c.save();c.translate(x,y);c.scale((1+sq)*s,(1-sq)*s);const m=MT[n];dimg(c,n,-(m.ax-m.w/2)/m.w*70,2,70,.5,1);c.restore()}
function gob(c,x,y,r,rot){if(!I('gob'))return gob0(c,x,y,r,rot);c.save();c.translate(x,y);c.rotate(rot*0.3);dimg(c,'gob',0,0,r*2.1,.5,.5);c.restore()}
function drop(c,x,y,s){if(!I('drop'))return drop0(c,x,y,s);c.save();c.translate(x,y);dimg(c,'drop',0,6*s,46*s,.5,.55);c.restore()}
function marsh(c,x,y,sq){const n=sq>0.5?'marsh_sq':'marsh';if(!I(n))return marsh0(c,x,y,sq);c.save();c.translate(x,y);c.scale(1+sq*0.2,1-sq*0.35);dimg(c,n,0,2,96,.5,1,50);c.restore()}
function lolly(c,x,y,on,t){const n=on?'lolly_on':'lolly_off';if(!I(n))return lolly0(c,x,y,on,t);const m=MT[n],h=206,w=h*m.w/m.h;c.save();c.translate(x,y+2);
  if(on){c.rotate(Math.sin(t*2)*0.02);const g=c.createRadialGradient(0,-170,10,0,-170,70);g.addColorStop(0,'rgba(255,240,170,.55)');g.addColorStop(1,'rgba(255,240,170,0)');c.fillStyle=g;c.fillRect(-80,-250,160,160)}
  c.drawImage(I(n),-m.axb/m.w*w,-h,w,h);c.restore()}
function heartItem(c,x,y,s,t){if(!I('heart'))return heartItem0(c,x,y,s,t);const k=s*(1+Math.sin(t*6)*0.06);c.save();c.translate(x,y);dimg(c,'heart',0,0,46*k,.5,.5);c.restore()}
function cupcake(c,x,y,s,t){if(!I('cupcake'))return cupcake0(c,x,y,s,t);c.save();c.translate(x,y);dimg(c,'cupcake',0,28*s,66*s,.5,1);c.restore()}
function castle(c,x,y,s,t,big){const n=big?'castle_l':'castle_s';if(!I(n))return castle0(c,x,y,s,t,big);const m=MT[n],h=(big?400:310)*(big?s:s/0.85),w=h*m.w/m.h;c.save();c.translate(x,y+6);c.drawImage(I(n),-w/2,-h,w,h);
  for(let i=0;i<6;i++)sparkle(c,Math.sin(t*2+i)*w*0.42,-h*0.9-((t*40+i*60)%140)+60,5+i%3*2,'#fff',0.8);c.restore()}
const BH=[212,204,288];
function boss(c,kind,x,y,s,t,o){o=o||{};const n='boss'+kind+'_'+(o.sweet?'sweet':o.hit?'hit':'idle');if(!I(n))return boss0f(c,kind,x,y,s,t,o);const wob=o.hit?Math.sin(t*40)*0.08:Math.sin(t*3)*0.04;
  c.save();c.translate(x,y);c.scale(s,s);c.scale(1+wob,1-wob);const m=MT[n],h=BH[kind],w=h*m.w/m.h;c.drawImage(I(n),-m.ax/m.w*w,-h+6,w,h);c.restore()}
return {TAU,bean,bow,heartPath,star,candy,sparkle,blob,gob,taffy,drop,marsh,lolly,heartItem,bubble,cupcake,castle,boss,CC,PAL,load,im:I,meta:MT};
})();
