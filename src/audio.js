/* Zoe Bean audio: one WebAudio context, buffers for sfx/voice/music, a few synth sounds. */
window.AU=(function(){
  let ctx=null,master,musG,sfxG,vG,muted=false,buf={},loading={},mus=null,musName='',voice=null,voiceUntil=0;
  try{muted=localStorage.zb_muted==='1'}catch(e){}
  const S=['jump','collect','pop','boing','splash','star','win','levelup','sparkle','thud','whoosh','ui_tap','meow','giggle1','giggle2','toot','tada','poof','squeak','magic','kiss','slide'];
  const V=['title','map','go','go_d','tap','tap2','yum1','yum2','yum3','yum4','baby1','baby2','baby3','ouch1','ouch2','ouch3','stomp1','stomp2','sticky','splash','bridge','check','doodle','zoehelp','shield','heart','refill','win','s3','s2','s1','unlock','dunlock','w1','w2','w3','b1','b2','b3','bjump','cupcake','rainbow','rainbow_z','bhit1','bhit2','bsweet','party','partyready','ward','pretty1','pretty2','pretty3','locked','castle','ready','nextworld','allstars','doodlepick','zoepick','leave','bt1','bt2','bt3','bs1'];
  const M={title:'a/m/title.m4a',w0:'a/m/park.m4a',w1:'a/m/cozy.m4a',w2:'a/m/home.m4a',boss:'a/m/win.m4a',song:'a/m/song.m4a'};
  function init(){if(ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    try{ctx=new AC()}catch(e){return false}
    master=ctx.createGain();master.gain.value=muted?0:1;master.connect(ctx.destination);
    musG=ctx.createGain();musG.gain.value=0.5;musG.connect(master);
    sfxG=ctx.createGain();sfxG.gain.value=0.75;sfxG.connect(master);
    vG=ctx.createGain();vG.gain.value=1;vG.connect(master);return true}
  function unlock(){if(!init())return;try{if(ctx.state!=='running')ctx.resume()}catch(e){}
    try{const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();s.buffer=b;s.connect(master);s.start(0)}catch(e){}
    if(!unlock.did){unlock.did=1;S.forEach(n=>load('s:'+n,'a/s/'+n+'.mp3'));V.forEach(n=>load('v:'+n,'a/v/'+n+'.mp3'))}}
  function load(k,url){if(buf[k])return Promise.resolve(buf[k]);if(loading[k])return loading[k];if(!ctx)return Promise.resolve(null);
    loading[k]=fetch(url).then(r=>r.arrayBuffer()).then(ab=>new Promise((res)=>{ctx.decodeAudioData(ab,b=>{buf[k]=b;res(b)},()=>res(null))})).catch(()=>null);return loading[k]}
  function play(n,o){o=o||{};if(!ctx||muted)return;const b=buf['s:'+n];if(!b)return;try{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=o.rate||1;g.gain.value=o.vol==null?1:o.vol;s.connect(g);g.connect(sfxG);s.start()}catch(e){}}
  function say(n,o){o=o||{};if(!ctx)return 0;const b=buf['v:'+n];if(!b)return 0;const now=ctx.currentTime;
    if(voice&&now<voiceUntil){if(!o.force)return 0;try{voice.stop()}catch(e){}}
    try{const s=ctx.createBufferSource();s.buffer=b;s.connect(vG);s.start();voice=s;voiceUntil=now+b.duration;
      musG.gain.cancelScheduledValues(now);musG.gain.setTargetAtTime(musName==='song'?0.75:0.22,now,0.05);musG.gain.setTargetAtTime(musName==='song'?1:0.5,now+b.duration,0.25)}catch(e){}return b.duration}
  function busy(){return ctx&&ctx.currentTime<voiceUntil}
  function music(n,o){o=o||{};if(!ctx)return;if(musName===n&&mus)return;stopMusic();musName=n;const my=n;
    load('m:'+n,M[n]).then(b=>{if(!b||musName!==my||mus)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=o.loop!==false;
      g.gain.value=0;g.gain.setTargetAtTime(1,ctx.currentTime,0.3);s.connect(g);g.connect(musG);s.start();musG.gain.value=n==='song'?1:0.5;mus={s,g,t0:ctx.currentTime,dur:b.duration};
      if(o.onend)s.onended=()=>{if(mus&&mus.s===s){mus=null;musName='';o.onend()}}})}
  function stopMusic(){if(mus){const m=mus;mus=null;try{m.s.onended=null;m.g.gain.setTargetAtTime(0,ctx.currentTime,0.12);m.s.stop(ctx.currentTime+0.5)}catch(e){}}musName=''}
  function songPos(){return mus&&musName==='song'?ctx.currentTime-mus.t0:-1}
  function preM(n){if(ctx)load('m:'+n,M[n])}
  function tone(f,d,o){o=o||{};if(!ctx||muted)return;try{const t=ctx.currentTime,os=ctx.createOscillator(),g=ctx.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(o.vol||0.25,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);os.connect(g);g.connect(sfxG);os.start(t);os.stop(t+d+0.02)}catch(e){}}
  function chime(i){const sc=[784,880,988,1175,1319,1568,1760,1976];tone(sc[Math.min(sc.length-1,i)],0.18,{vol:0.13,type:'triangle'})}

  function bell(f,d,v){if(!ctx||muted)return;try{const t=ctx.currentTime;[[1,1],[2.01,0.35],[3.02,0.15]].forEach(p=>{const os=ctx.createOscillator(),g=ctx.createGain();os.type='sine';os.frequency.value=f*p[0];g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime((v||0.2)*p[1],t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+(d||0.7));os.connect(g);g.connect(sfxG);os.start(t);os.stop(t+(d||0.7)+0.05)})}catch(e){}}
  const PENT=[523,587,659,784,880,1047,1175,1319,1568];
  function pick(i){bell(PENT[Math.min(PENT.length-1,Math.max(0,i))]*1.0,0.45,0.13)}
  function jumpS(d){tone(d?520:360,0.16,{to:d?1040:760,type:'sine',vol:0.13})}
  function landS(){tone(190,0.12,{to:90,type:'sine',vol:0.16})}
  function star(i){bell([659,784,988][i]||988,1.1,0.2);setTimeout(()=>bell([1319,1568,1976][i]||1976,0.9,0.1),90)}
  function setMuted(m){muted=!!m;try{localStorage.zb_muted=muted?'1':'0'}catch(e){}if(master)master.gain.value=muted?0:1}
  return {bell,pick,jumpS,landS,star,init,unlock,play,say,busy,music,stopMusic,songPos,preM,tone,chime,setMuted,get muted(){return muted},get ctx(){return ctx},get musName(){return musName}};
})();
