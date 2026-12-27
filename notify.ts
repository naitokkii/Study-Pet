let audio:AudioContext|undefined;
export const unlock=()=>{try{audio??=new AudioContext();void audio.resume()}catch{}
 try{if('Notification'in window&&Notification.permission==='default')void Notification.requestPermission().catch(()=>{})}catch{}};
export function alertDone(text:string){
 try{const a=audio!;[660,880,1100].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.18;o.frequency.value=f;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.3)})}catch{}
 try{if('Notification'in window&&Notification.permission==='granted')new Notification('Study Pet',{body:text})}catch{}
 document.title='⏰ '+text;addEventListener('pointerdown',()=>{document.title='Study Pet'},{once:true});
}
