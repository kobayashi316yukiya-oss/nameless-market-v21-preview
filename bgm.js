/* Original score for The Nameless Market. No external audio or network. */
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
 battle:{bpm:122,beats:4,chords:[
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
function schedule(s,i,t){
 const beat=60/s.bpm, slots=s.beats*2,bar=Math.floor(i/slots)%s.chords.length,pos=i%slots,ch=s.chords[bar],m=s.melody[bar][pos];
 const home=active==="home";
 if(m!==REST){
  voice(m,t,beat*.39,.055,home?"triangle":"sine",.018,.12);
  voice(m+12,t,beat*.27,.009,"sine",.009,.09);
 }
 if(home){
  if(pos===0){voice(ch[0],t,beat*.88,.075,"triangle",.018,.19);voice(ch[2],t,beat*2.6,.013,"sine",.10,.21);}
  if(pos===2||pos===4){voice(ch[1],t,beat*.62,.035,"triangle",.012,.15);voice(ch[pos===2?3:4],t+.012,beat*.57,.026,"sine",.012,.15);}
  if(pos===1||pos===3||pos===5)voice(ch[2+(pos===3?2:0)],t,beat*.28,.020,"sine",.012,.08);
 }else{
  if(pos%2===0)voice(pos===4?ch[1]:ch[0],t,beat*.39,.073,"triangle",.012,.09);
  voice(ch[1+([0,2,1,3,0,1,2,3][pos])],t,beat*.30,pos%2===0?.037:.025,"triangle",.008,.09);
  if(pos===0||pos===4){voice(ch[2],t,beat*1.75,.016,"sine",.07,.17);voice(ch[3],t,beat*1.75,.012,"sine",.07,.17);}
 }
}
function stop(){
 if(handle!==null)clearInterval(handle);handle=null;active=null;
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
 if(active===desired&&handle!==null)return;
 stop();active=desired;step=0;nextAt=ctx.currentTime+.045;tick();handle=setInterval(tick,65);
}
function set(track,enabled,v){
 desired=enabled&&scores[track]?track:null;
 volume=Math.max(0,Math.min(1,Number.isFinite(v)?v:0.35));sync();
}
function unlock(context){
 if(!context)return;
 if(ctx&&ctx!==context){stop();if(bus)bus.disconnect();bus=null;}
 ctx=context;
 if(ctx.state==="running"){sync();return;}
 try{const p=ctx.resume();if(p&&p.then)p.then(sync).catch(()=>{});}catch(e){}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(ctx&&ctx.state==="running")sync();});
root.MarketMusic={set,unlock,stop};
})(window);
