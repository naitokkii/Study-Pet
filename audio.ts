let ctx:AudioContext|undefined,musicGain:GainNode,ambGain:GainNode,tune=0,amb=0,noise:AudioBufferSourceNode|undefined,filter:BiquadFilterNode;
function init(){if(!ctx){ctx=new AudioContext();musicGain=ctx.createGain();ambGain=ctx.createGain();musicGain.connect(ctx.destination);ambGain.connect(ctx.destination)}void ctx.resume();return ctx}
export function volumes(m:number,a:number){if(ctx){musicGain.gain.value=m;ambGain.gain.value=a}}
function note(f:number,at:number,len:number,vol:number,out:GainNode,type:OscillatorType='triangle'){const c=ctx!,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(vol,at+.05);g.gain.exponentialRampToValueAtTime(.001,at+len);o.connect(g).connect(out);o.start(at);o.stop(at+len)}
// original lo-fi loop, generated in code
export function lofi(on:boolean){clearInterval(tune);tune=0;if(!on)return;const c=init();let bar=0;
 const chords=[[220,262,330],[175,220,262],[196,247,294],[165,196,247]];
 const play=()=>{const t=c.currentTime+.05,ch=chords[bar++%4];ch.forEach(f=>note(f,t,3,.07,musicGain,'sine'));[0,2,1,2,0,1].forEach((n,i)=>note(ch[n]*2,t+i*.5,.6,.06,musicGain))};
 play();tune=window.setInterval(play,3200)}
export function ambience(on:boolean,weather:()=>string,night:()=>boolean){clearInterval(amb);noise?.stop();noise=undefined;if(!on)return;const c=init();
 const buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 noise=c.createBufferSource();noise.buffer=buf;noise.loop=true;filter=c.createBiquadFilter();const g=c.createGain();noise.connect(filter).connect(g).connect(ambGain);noise.start();
 const step=()=>{const w=weather();filter.type=w==='rain'?'highpass':'lowpass';filter.frequency.value=w==='rain'?1800:w==='snow'?350:250;g.gain.value=w==='rain'?.12:w==='snow'?.2:.04;
  if(w!=='rain'&&w!=='snow'&&Math.random()<.5){const t=c.currentTime;for(let i=0;i<3;i++)night()?note(4200,t+i*.09,.06,.04,ambGain,'sine'):note(2000+Math.random()*900,t+i*.14,.11,.08,ambGain,'sine')}};
 step();amb=window.setInterval(step,1500)}
