/*KFX-BEGIN*/
/*KFXZB*/
/* kfx.js v1 - recorded sound effects for the Wilson kids' games.
   One AAC sprite (audio/fx/fx.m4a + fx.json) of CC0 recordings (Kenney, OpenGameArt, Freesound CC0; see CREDITS-AUDIO.md).
   KFX.init({ctx:()=>AudioContext, out:()=>node, base:'audio/fx/', v:'ver', muted:()=>bool, duck:(depth,ms)=>{}})
   KFX.play('coin',{vol,rate})   KFX.bind(SFX,{gameName:'bankName'|['bankName',{opts}]|fn(args)->spec},{ok:fn})
   Keeps polyphony low (global + per-sound caps), gaps repeated triggers, varies pitch a little and never repeats the same take twice. */
(function(W){'use strict';
var K=W.KFX={stats:{play:0,drop:0,steal:0,decoded:0,err:0},ready:false};
var cfg={max:6},C=null,bus=null,ab=null,buf=null,idx=null,idxP=null,fetching=false,decoding=false,live=[],tlast={},lastI={},unlockedOnce=false;
var TONAL={chime:1,bell:1,star:1,correct:1,sparkle:1,magic:1,gem:1,coin:1,coins:1,pickup:1,power:1,shield:1,drip:1};
var JING={win:1,fanfare:1,levelup:1,sting:1,sad:1,fail:1,cheer:1,wow:1,airhorn:1,boom:1,roar:1,firework:1,rumble:1,stomp:1};
function prof(n){
  if(JING[n])return{gap:350,conc:1,jit:n==='boom'||n==='roar'||n==='stomp'?0.04:0,duck:n==='boom'||n==='stomp'||n==='rumble'?0.55:0.45,pri:3};
  if(TONAL[n])return{gap:70,conc:n==='coin'?3:2,jit:0.025,pri:2};
  if(n==='click'||n==='tap'||n==='tick'||n==='back'||n==='toggle'||n==='swipe'||n==='pop'||n==='squeak'||n==='pat'||n==='rustle')return{gap:55,conc:2,jit:0.06,pri:1};
  return{gap:80,conc:2,jit:0.05,pri:2};
}
function getC(){var c=null;try{c=cfg.ctx&&cfg.ctx()}catch(e){}if(c!==C){C=c;bus=null}return C}
function mkBus(){
  if(bus||!C)return bus;
  try{
    bus=C.createGain();bus.gain.value=cfg.gain==null?0.9:cfg.gain;
    var comp=C.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=8;comp.ratio.value=6;comp.attack.value=0.003;comp.release.value=0.14;
    bus.connect(comp);var o=typeof cfg.out==='function'?cfg.out():cfg.out;comp.connect(o||C.destination);
  }catch(e){bus=null}
  return bus;
}
function fetchSprite(){
  if(fetching||!cfg.base)return;fetching=true;var q=cfg.v?('?v='+cfg.v):'';
  try{
    fetch(cfg.base+'fx.json'+q).then(function(r){return r.json()}).then(function(j){idx=j}).catch(function(){K.stats.err++});
    fetch(cfg.base+'fx.m4a'+q).then(function(r){return r.arrayBuffer()}).then(function(a){ab=a;K.warm()}).catch(function(){K.stats.err++});
  }catch(e){K.stats.err++}
}
K.warm=function(){
  getC();if(!C||buf||decoding||!ab)return;decoding=true;
  var done=function(b){decoding=false;if(b){buf=b;K.ready=true;K.stats.decoded=1}else K.stats.err++};
  try{var p=C.decodeAudioData(ab.slice(0),done,function(){done(null)});if(p&&p.catch)p.catch(function(){})}catch(e){decoding=false}
};
K.init=function(o){
  for(var k in o)cfg[k]=o[k];
  fetchSprite();
  if(!unlockedOnce){unlockedOnce=true;
    ['pointerdown','touchend','click','keydown'].forEach(function(ev){W.addEventListener(ev,K.kick,{capture:true,passive:true})});
    document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(K.kick,60)});
    W.addEventListener('pageshow',function(){setTimeout(K.kick,60)});
  }
};
/* gesture/visibility: make sure the context is running and the sprite is decoded (iOS needs resume() inside a tap) */
K.kick=function(){getC();if(!C)return;try{if(C.state!=='running'&&!document.hidden){var p=C.resume();p&&p.catch&&p.catch(function(){})}}catch(e){}K.warm()};
function pick(n,len){
  if(len<2)return 0;var i,t=0;do{i=(Math.random()*len)|0}while(i===lastI[n]&&++t<6);lastI[n]=i;return i}
K.play=function(name,o){
  o=o||{};getC();
  if(!C||C.state!=='running'||document.hidden)return false;
  if(cfg.muted&&cfg.muted())return false;
  if(!buf||!idx){K.warm();return false}
  var v=idx[name];if(!v||!v.length){K.stats.miss=(K.stats.miss||0)+1;return false}
  mkBus();if(!bus)return false;
  var P=prof(name),t=C.currentTime;
  if(t-(tlast[name]||-9)<P.gap/1000){K.stats.drop++;return false}
  live=live.filter(function(x){return x.end>t});
  var same=live.filter(function(x){return x.name===name});
  if(same.length>=P.conc)steal(same[0],t);
  if(live.length>=(cfg.max||6)){var lo=live[0];for(var i=1;i<live.length;i++)if(live[i].pri<lo.pri||(live[i].pri===lo.pri&&live[i].t0<lo.t0))lo=live[i];
    if(lo.pri>P.pri){K.stats.drop++;return false}steal(lo,t)}
  var seg=v[pick(name,v.length)],rate=(o.rate||1)*(1+(Math.random()*2-1)*(o.jit==null?P.jit:o.jit));
  var s=C.createBufferSource(),g=C.createGain();s.buffer=buf;s.playbackRate.value=rate;
  g.gain.value=(o.vol==null?1:o.vol);s.connect(g);g.connect(bus);
  try{s.start(t,seg[0],seg[1])}catch(e){return false}
  var rec={name:name,s:s,g:g,t0:t,end:t+seg[1]/rate+0.03,pri:P.pri};live.push(rec);
  s.onended=function(){try{g.disconnect()}catch(e){}};
  tlast[name]=t;K.stats.play++;
  if(P.duck&&cfg.duck&&!o.noduck){try{cfg.duck(P.duck,seg[1]/rate*1000)}catch(e){}}
  return true;
};
function steal(x,t){try{x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(0,t,0.008);x.s.stop(t+0.05)}catch(e){}x.end=t;K.stats.steal++}
/* bind(SFX, MAP, {ok}) - replace the game's synth effects with recordings; unmapped names keep their old behavior */
K.bind=function(SFX,MAP,opt){
  opt=opt||{};var bound=[];
  Object.keys(MAP).forEach(function(k){
    if(!(k in SFX))return;var m=MAP[k];
    SFX[k]=function(){
      try{
        if(opt.ok&&!opt.ok())return;
        var spec=typeof m==='function'?m.apply(null,arguments):m;if(!spec)return;
        if(typeof spec==='string')K.play(spec);
        else if(spec instanceof Array)K.play(spec[0],spec[1]);
        else if(spec.n)K.play(spec.n,spec);
      }catch(e){}
    };bound.push(k);
  });
  K.bound=(K.bound||[]).concat(bound);return bound;
};
})(window);

/*KFX-END*/
/* Zoe Bean audio: one WebAudio context, buffers for sfx/voice/music, a few synth sounds. */
window.AU=(function(){
  let ctx=null,master,musG,msd,sfxG,vG,muted=false,buf={},loading={},mus=null,musName='',voice=null,voiceUntil=0;
  try{muted=localStorage.zb_muted==='1'}catch(e){}
  const S=['giggle1','giggle2','meow'];
  const V=['title','map','go','go_d','tap','tap2','yum1','yum2','yum3','yum4','baby1','baby2','baby3','ouch1','ouch2','ouch3','stomp1','stomp2','sticky','splash','bridge','check','doodle','zoehelp','shield','heart','refill','win','s3','s2','s1','unlock','dunlock','w1','w2','w3','b1','b2','b3','bjump','cupcake','rainbow','rainbow_z','bhit1','bhit2','bsweet','party','partyready','ward','pretty1','pretty2','pretty3','locked','castle','ready','nextworld','allstars','doodlepick','zoepick','leave','bt1','bt2','bt3','bs1'];
  const M={title:'a/m/title.m4a',w0:'a/m/park.m4a',w1:'a/m/cozy.m4a',w2:'a/m/home.m4a',boss:'a/m/win.m4a',song:'a/m/song.m4a'};
  function init(){if(ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    try{ctx=new AC()}catch(e){return false}
    master=ctx.createGain();master.gain.value=muted?0:1;const lim=ctx.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=0.002;lim.release.value=0.12;master.connect(lim);lim.connect(ctx.destination);
    musG=ctx.createGain();musG.gain.value=0.5;msd=ctx.createGain();musG.connect(msd);msd.connect(master);
    sfxG=ctx.createGain();sfxG.gain.value=0.75;sfxG.connect(master);
    vG=ctx.createGain();vG.gain.value=1;vG.connect(master);return true}
  function unlock(){if(!init())return;kfxInit();try{if(ctx.state!=='running')ctx.resume()}catch(e){}
    try{const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();s.buffer=b;s.connect(master);s.start(0)}catch(e){}
    if(!unlock.did){unlock.did=1;S.forEach(n=>load('s:'+n,'a/s/'+n+'.mp3'));V.forEach(n=>load('v:'+n,'a/v/'+n+'.mp3'))}}
  function load(k,url){if(buf[k])return Promise.resolve(buf[k]);if(loading[k])return loading[k];if(!ctx)return Promise.resolve(null);
    loading[k]=fetch(url).then(r=>r.arrayBuffer()).then(ab=>new Promise((res)=>{ctx.decodeAudioData(ab,b=>{buf[k]=b;res(b)},()=>res(null))})).catch(()=>null);return loading[k]}
  const SM={"jump":["jump",{}],"boing":["boing",{}],"collect":null,"pop":["pop",{}],"splash":["splash",{}],"star":["star",{}],"win":["win",{}],"levelup":["levelup",{}],"sparkle":["sparkle",{}],"thud":["thud",{}],"whoosh":["whoosh",{}],"ui_tap":["tap",{}],"toot":["toot",{}],"tada":["fanfare",{}],"poof":["swipe",{"rate":0.8}],"squeak":["squeak",{}],"magic":["magic",{}],"kiss":["pop",{"rate":1.35}],"slide":["swipe",{"rate":0.9}]};
  /*KFX-ZB*/let kfxOn=false;function kfxInit(){if(kfxOn||!ctx)return;kfxOn=true;try{KFX.init({ctx:()=>ctx,out:()=>sfxG,muted:()=>muted,base:'a/fx/',v:'20261128audio',gain:0.85,duck:(d,ms)=>{try{if(!ctx||!msd||ctx.currentTime<voiceUntil)return;const T=ctx.currentTime;msd.gain.cancelScheduledValues(T);msd.gain.setValueAtTime(msd.gain.value,T);msd.gain.linearRampToValueAtTime(Math.max(0.25,Math.min(1,d)),T+0.04);msd.gain.linearRampToValueAtTime(1,T+0.04+Math.max(0.25,ms/1000))}catch(e){}}})}catch(e){}}
  function K(n,o){kfxInit();return KFX.play(n,o)}
  const KV=v=>v==null?1:Math.min(1,0.5+0.5*v);
  function play(n,o){o=o||{};if(!ctx||muted)return;kfxInit();const m=SM[n];
    if(m){const so={vol:KV(o.vol)};for(const k in m[1])so[k]=m[1][k];if(o.rate)so.rate=(so.rate||1)*o.rate;K(m[0],so);return}
    if(n==='collect')return; /* the pitched pick() bell covers candy pickups */
    const b=buf['s:'+n];if(!b)return;try{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=o.rate||1;g.gain.value=o.vol==null?1:o.vol;s.connect(g);g.connect(sfxG);s.start()}catch(e){}}
  function say(n,o){o=o||{};if(!ctx)return 0;const b=buf['v:'+n];if(!b)return 0;const now=ctx.currentTime;
    if(voice&&now<voiceUntil){if(!o.force)return 0;try{voice.stop()}catch(e){}}
    try{const s=ctx.createBufferSource();s.buffer=b;s.connect(vG);s.start();voice=s;voiceUntil=now+b.duration;
      musG.gain.cancelScheduledValues(now);musG.gain.setTargetAtTime(musName==='song'?0.3:0.2,now,0.05);musG.gain.setTargetAtTime(musName==='song'?0.4:0.5,now+b.duration,0.25)}catch(e){}return b.duration}
  function busy(){return ctx&&ctx.currentTime<voiceUntil}
  function music(n,o){o=o||{};if(!ctx)return;if(musName===n&&mus)return;stopMusic();musName=n;const my=n;
    load('m:'+n,M[n]).then(b=>{if(!b||musName!==my||mus)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=o.loop!==false;
      g.gain.value=0;g.gain.setTargetAtTime(1,ctx.currentTime,0.3);s.connect(g);g.connect(musG);s.start();musG.gain.value=n==='song'?0.4:0.5;mus={s,g,t0:ctx.currentTime,dur:b.duration};
      if(o.onend)s.onended=()=>{if(mus&&mus.s===s){mus=null;musName='';o.onend()}}})}
  function stopMusic(){if(mus){const m=mus;mus=null;try{m.s.onended=null;m.g.gain.setTargetAtTime(0,ctx.currentTime,0.12);m.s.stop(ctx.currentTime+0.5)}catch(e){}}musName=''}
  function songPos(){return mus&&musName==='song'?ctx.currentTime-mus.t0:-1}
  function preM(n){if(ctx)load('m:'+n,M[n])}
  function tone(f,d,o){o=o||{};if(!ctx||muted)return;try{const t=ctx.currentTime,os=ctx.createOscillator(),g=ctx.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(o.vol||0.25,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);os.connect(g);g.connect(sfxG);os.start(t);os.stop(t+d+0.02)}catch(e){}}
  function chime(i){K('chime',{rate:Math.pow(2,Math.min(7,i)*2/12),jit:0,vol:.8})}

  function bell(f,d,v){if(!ctx||muted)return;K('bellnote',{rate:Math.max(.5,Math.min(3,f/523)),jit:0,vol:Math.min(1,.6+(v||.1)*2)})}
  const PENT=[523,587,659,784,880,1047,1175,1319,1568];
  function pick(i){const f=PENT[Math.min(PENT.length-1,Math.max(0,i))];if(!ctx||muted)return;K('bellnote',{rate:f/523,jit:0,vol:.85})}
  function jumpS(d){}
  function landS(){if(!ctx||muted)return;K('land',{vol:.8})}
  function star(i){if(!ctx||muted)return;K('star',{rate:[1,1.12,1.26][i]||1.26,jit:0})}
  function setMuted(m){muted=!!m;try{localStorage.zb_muted=muted?'1':'0'}catch(e){}if(master)master.gain.value=muted?0:1}
  return {bell,pick,jumpS,landS,star,init,unlock,play,say,busy,music,stopMusic,songPos,preM,tone,chime,setMuted,get muted(){return muted},get ctx(){return ctx},get musName(){return musName}};
})();
