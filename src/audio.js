let ctx;
export const audio={muted:false,volume:1,
 play(name){
  if(this.muted)return;
  ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
  const [a,b,d]={echo:[180,900,.7],reveal:[660,990,.35],jump:[220,420,.15],portal:[330,1320,1.2]}[name];
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
  g.gain.setValueAtTime(.12*this.volume,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d);
 }};
