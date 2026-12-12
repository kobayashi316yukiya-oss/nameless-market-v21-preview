/* Original scores for Battle Market. The HELL recording is bundled for offline play. */
(function(root){
"use strict";
const REST=-1;
const scores={
 home:{bpm:100,beats:3, chords:[
 [50,57,62,66,69],[45,57,61,64,69],[47,54,59,62,66],[43,55,59,62,67],
 [50,57,62,66,69],[42,54,57,61,66],[43,55,59,62,67],[45,57,61,64,69],
 [47,54,59,62,66],[42,54,57,61,66],[43,55,59,62,67],[50,57,62,66,69],
 [52,59,64,67,71],[43,55,59,62,67],[45,57,61,64,69],[50,57,62,66,69]],
 melody:[
 [66,69,74,73,69,66],[64,69,73,71,69,64],[66,71,74,76,74,71],[67,71,74,71,69,67],
 [66,69,74,76,78,74],[73,69,66,64,66,69],[71,74,79,78,74,71],[69,73,76,74,73,69],
 [74,78,81,78,76,74],[73,76,78,76,73,69],[71,74,79,76,74,71],[69,74,78,76,74,69],
 [67,71,76,79,76,71],[67,71,74,76,74,71],[69,73,76,74,73,69],[74,REST,69,66,62,REST]]},
 battle:{bpm:144,beats:4,chords:[
 [47,54,59,62,66],[43,50,55,59,62],[50,57,62,66,69],[45,52,57,61,64],
 [47,54,59,62,66],[43,50,55,59,62],[52,59,64,67,71],[42,49,54,58,61],
 [47,54,59,62,66],[50,57,62,66,69],[43,50,55,59,62],[45,52,57,61,64],
 [52,59,64,67,71],[43,50,55,59,62],[42,49,54,58,61],[47,54,59,62,66]],
 melody:[
 [66,69,71,REST,74,73,69,66],[67,71,74,REST,71,69,67,REST],[66,69,74,73,69,66,64,66],[64,69,73,71,69,REST,64,61],
 [66,69,71,74,78,76,74,71],[67,71,74,79,74,71,69,67],[67,71,76,74,71,67,64,67],[66,70,73,76,73,70,66,REST],
 [74,78,83,81,78,74,71,REST],[69,74,78,76,74,69,66,69],[71,74,79,78,74,71,67,71],[69,73,76,74,73,69,64,69],
 [71,76,79,76,74,71,67,64],[67,71,74,79,78,74,71,67],[66,70,73,76,78,76,73,70],[71,REST,66,69,71,REST,62,REST]]}
};
let ctx=null,bus=null,active=null,desired=null,volume=0.35,handle=null,step=0,nextAt=0;
const voices=new Set();
let hellBuffer=null,hellLoad=null,hellSource=null;
const HELL_TRACK='./audio/hell-battle.mp3';
function frequency(m){return 440*Math.pow(2,(m-69)/12);}
function voice(m,t,d,level,type,attack,release){
 if(m===REST)return;
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(frequency(m),t);
 const end=t+d+release;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+attack);
 g.gain.exponentialRampToValueAtTime(Math.max(.0002,level*.22),t+d);
 g.gain.exponentialRampToValueAtTime(.0001,end);
 o.connect(g);g.connect(bus);voices.add(o);
 o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};
 o.start(t);o.stop(end+.01);
}
// Battle-only arrangement: filtered strings, timpani and light snare.
let noiseBuffer=null,noiseContext=null;
function strings(m,t,d,level){
 const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
 o.type="sawtooth";o.frequency.setValueAtTime(frequency(m),t);
 f.type="lowpass";f.frequency.value=1550;f.Q.value=.45;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.018);
 g.gain.exponentialRampToValueAtTime(level*.58,t+d*.72);
 g.gain.exponentialRampToValueAtTime(.0001,t+d+.075);
 o.connect(f);f.connect(g);g.connect(bus);voices.add(o);
 o.onended=()=>{voices.delete(o);o.disconnect();f.disconnect();g.disconnect();};
 o.start(t);o.stop(t+d+.085);
}
function drum(t,strong){
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type="sine";o.frequency.setValueAtTime(strong?124:105,t);
 o.frequency.exponentialRampToValueAtTime(strong?43:49,t+.105);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(strong?.18:.095,t+.008);
 g.gain.exponentialRampToValueAtTime(.0001,t+.23);
 o.connect(g);g.connect(bus);voices.add(o);
 o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};
 o.start(t);o.stop(t+.24);
}
function snare(t,level,high){
 if(noiseContext!==ctx){noiseContext=ctx;noiseBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.17),ctx.sampleRate);
 const a=noiseBuffer.getChannelData(0);let seed=42311;for(let j=0;j<a.length;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[j]=seed/2147483648-1;}}
 const o=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.buffer=noiseBuffer;
 f.type="highpass";f.frequency.value=high?6500:1400;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+(high?.045:.13));
 o.connect(f);f.connect(g);g.connect(bus);voices.add(o);
 o.onended=()=>{voices.delete(o);o.disconnect();f.disconnect();g.disconnect();};
 o.start(t);o.stop(t+(high?.055:.15));
}
function schedule(s,i,t){
 const beat=60/s.bpm, slots=s.beats*2,bar=Math.floor(i/slots)%s.chords.length,pos=i%slots,ch=s.chords[bar],m=s.melody[bar][pos];
 const home=active==="home";
 if(m!==REST){
  if(home){voice(m,t,beat*.39,.055,"triangle",.018,.12);voice(m+12,t,beat*.27,.009,"sine",.009,.09);}
  else{const lift=bar>=8;strings(m,t,beat*.40,lift?.042:.034);voice(m,t,beat*.39,.049,"triangle",.012,.09);if(lift||pos%2===0)voice(m+12,t,beat*.28,.012,"sine",.009,.07);}
 }
 if(home){
  if(pos===0){voice(ch[0],t,beat*.88,.075,"triangle",.018,.19);voice(ch[2],t,beat*2.6,.013,"sine",.10,.21);}
  if(pos===2||pos===4){voice(ch[1],t,beat*.62,.035,"triangle",.012,.15);voice(ch[pos===2?3:4],t+.012,beat*.57,.026,"sine",.012,.15);}
  if(pos===1||pos===3||pos===5)voice(ch[2+(pos===3?2:0)],t,beat*.28,.020,"sine",.012,.08);
 }else{
  const climax=bar>=8&&bar<15, build=bar===7||bar===15;
  // Continuous sixteenth-note string ostinato.
  const pattern=[1,3,2,4,1,2,3,4], p=pattern[pos];
  strings(ch[p],t,beat*.18,climax?.034:.026);
  strings(ch[pattern[(pos+3)%8]],t+beat*.25,beat*.17,climax?.029:.021);
  if(pos%2===0){voice(pos===4?ch[1]:ch[0],t,beat*.39,.086,"triangle",.009,.08);voice(ch[0]-12,t,beat*.32,.027,"sine",.009,.09);}
  if(pos===0||pos===4){strings(ch[2],t,beat*1.62,.017);strings(ch[3],t,beat*1.62,.013);}
  if(pos===0||pos===4||climax&&pos===6)drum(t,pos===0);
  if(pos===2||pos===6)snare(t,.042,false);
  if(pos%2===1)snare(t,.016,true);
  if(build&&pos>=4){snare(t+beat*.25,.027,false);if(pos===7)drum(t+beat*.25,false);}
  if(climax&&pos===0&&m!==REST)strings(m-12,t,beat*.42,.025);
 }
}
function playHell(context){
 if(!hellBuffer){
  if(!hellLoad){
   const load=fetch(HELL_TRACK)
    .then(response=>{
     if(!response.ok)throw Error('HELL BGM could not be loaded');
     return response.arrayBuffer();
    })
    .then(bytes=>context.decodeAudioData(bytes))
    .then(buffer=>{
     if(ctx!==context)return;
     hellBuffer=buffer;
     playHell(context);
    })
    .catch(()=>{})
    .finally(()=>{if(hellLoad===load)hellLoad=null;});
   hellLoad=load;
  }
  return;
 }
 if(active!=='hell'||document.hidden||context.state!=='running'||hellSource)return;
 const source=context.createBufferSource();
 source.buffer=hellBuffer;
 source.loop=true;
 source.connect(bus);
 source.onended=()=>source.disconnect();
 source.start();
 hellSource=source;
}
function stop(){
 if(handle!==null)clearInterval(handle);handle=null;active=null;
 if(hellSource){hellSource.stop();hellSource=null;}
 for(const o of voices){try{o.stop();}catch(e){}}voices.clear();
}
function tick(){
 if(!active||!ctx||ctx.state!=="running")return;
 const s=scores[active],interval=30/s.bpm;
 if(nextAt<ctx.currentTime-.08)nextAt=ctx.currentTime+.04;
 while(nextAt<ctx.currentTime+.20){schedule(s,step,nextAt);step=(step+1)%(s.chords.length*s.beats*2);nextAt+=interval;}
}
function sync(){
 if(!ctx||ctx.state!=="running"||!desired||document.hidden){stop();return;}
 if(!bus){bus=ctx.createGain();bus.gain.value=volume;bus.connect(ctx.destination);}
 bus.gain.setTargetAtTime(volume,ctx.currentTime,.04);
 if(active!==desired){
  stop();
  active=desired;
 }
 if(active==='hell'){
  if(!hellSource&&!hellLoad)playHell(ctx);
  return;
 }
 if(handle!==null)return;
 step=0;nextAt=ctx.currentTime+.045;tick();handle=setInterval(tick,65);
}
function set(track,enabled,v){
 desired=enabled&&(track==='hell'||Object.hasOwn(scores,track))?track:null;
 volume=Math.max(0,Math.min(1,Number.isFinite(v)?v:0.35));sync();
}
function unlock(context){
 if(!context)return;
 if(ctx&&ctx!==context){stop();if(bus)bus.disconnect();bus=null;hellBuffer=null;hellLoad=null;}
 ctx=context;
 if(ctx.state==="running"){sync();return;}
 try{const p=ctx.resume();if(p&&p.then)p.then(sync).catch(()=>{});}catch(e){}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(ctx&&ctx.state==="running")sync();});
root.MarketMusic={set,unlock,stop};
})(window);
