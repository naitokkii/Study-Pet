import Phaser from 'phaser';
import {fox,crow,FRAMES,Frame} from './sprites';
import {useGame,Pet} from './store';
import {care,duo,stage} from './care';
import {seasonOf,isNight} from './world';
import {ITEMS,WALLS,FLOORS,Item,place} from './decor';
export class Room extends Phaser.Scene{
 private p!:Record<Pet,Phaser.GameObjects.Image>;private mood:Record<Pet,{f:Frame,until:number}>={fox:{f:'a',until:0},crow:{f:'a',until:0}};
 private bg!:Phaser.GameObjects.Graphics;private decor:Phaser.GameObjects.GameObject[]=[];private seen='';private busy=0;private lit=false;
 private sky!:Phaser.GameObjects.Graphics;private shade!:Phaser.GameObjects.Rectangle;
 create(){
  for(const f of FRAMES){for(const n of[0,1,2])this.textures.addCanvas('fox'+n+'-'+f,fox(f,n));this.textures.addCanvas('crow-'+f,crow(f))}
  this.bg=this.add.graphics();
  const g=this.add.graphics();
  const r=(x:number,y:number,w:number,h:number,c:number,a=1)=>g.fillStyle(c,a).fillRect(x,y,w,h);
  const box=(x:number,y:number,w:number,h:number,c:number)=>{r(x-1,y-1,w+2,h+2,0x4a3360);r(x,y,w,h,c);r(x,y,w,2,0xffffff,.35);r(x,y+h-3,w,3,0x000000,.15)};
  const tap=(x:number,y:number,w:number,h:number,m:string)=>this.add.zone(x,y,w,h).setOrigin(0).setInteractive({useHandCursor:true}).on('pointerdown',()=>useGame.getState().say(m));
    r(0,126,320,6,0xfff0e8);
  // window, curtains, fairy lights
  r(121,21,68,54,0x4a3360);box(112,18,11,62,0xb9a0e0);box(188,18,11,62,0xb9a0e0);box(108,16,95,4,0x8a5a44);
  for(let x=8;x<320;x+=18){r(x,6+(x%36?2:0),18,1,0x8a6a80);r(x+6,9,4,5,[0xffe27a,0xff9fb6,0x9fe3c0][x%3])}
  tap(122,22,66,52,'Window watching. Peak relaxation.');
  // wardrobe, perch, bookshelf
  box(8,44,44,88,0xbd8560);r(29,46,2,84,0x6e4532);box(23,84,3,10,0xffd166);box(34,84,3,10,0xffd166);tap(8,44,44,88,'Wardrobe. The fits arrive later.');
  box(78,62,5,70,0x9a6a48);box(62,60,38,5,0x9a6a48);box(68,129,25,5,0x9a6a48);
  box(262,28,50,66,0x9a6a48);for(const y of[32,54,76]){r(265,y+16,44,3,0x6e4532);[0xff8fa3,0x9fe3c0,0xffd166,0xb9a0e0,0x8fc4f0,0xff8fa3].forEach((c,i)=>box(267+i*7,y+(i%3),5,16-(i%3),c))}tap(262,28,50,66,'So many books. So little attention span.');
  // desk, chair, lamp
  box(222,104,88,7,0xaf7650);box(226,112,5,34,0x8a5a44);box(302,112,5,34,0x8a5a44);box(276,101,22,3,0xfff7fb);box(232,86,4,18,0x6e5a80);box(228,80,16,8,0xffd166);
  g.fillStyle(0xffe9a8,.22).fillTriangle(236,86,218,104,258,104);box(250,112,26,8,0xf0a3bc);box(268,90,8,30,0xf0a3bc);box(261,120,4,28,0x6e5a80);tap(222,80,88,68,'Study desk. Timer unlocks in Phase 2.');
  // bed, plant, rug
  box(6,124,8,54,0x9a6a48);box(14,144,70,30,0x9ccdf2);box(17,136,22,12,0xffffff);box(42,144,42,30,0xb9a0e0);tap(6,124,78,54,'Your bed. Comfy trap detected.');
  box(206,116,16,16,0xe8896a);for(const[x,y]of[[206,104],[214,96],[220,108],[212,108]])g.fillStyle(0x72bd8b).fillCircle(x,y,7);tap(198,90,30,42,'Plant is serving photosynthesis.');
  g.fillStyle(0xffe6ee).fillEllipse(155,170,130,40).lineStyle(2,0xf0a3bc).strokeEllipse(155,170,114,30);
  // fox bed, bowls, ball, storage
  g.fillStyle(0x8f76bd).fillEllipse(108,186,54,20).fillStyle(0xd9c8f5).fillEllipse(108,184,40,12);tap(80,176,56,22,'Fox bed. Certified loaf zone.');
  for(const[x,c,m]of[[208,0xff8fa3,'food'],[232,0x8fd3ff,'water']]as const){box(x,184,18,8,c);r(x+3,184,12,3,0x6e4532,.6);this.add.zone(x,180,18,14).setOrigin(0).setInteractive({useHandCursor:true}).on('pointerdown',()=>this.both(m,m==='food'?'Snack time for both!':'Hydration check passed.'))}
  g.fillStyle(0xffd166).fillCircle(195,162,6).fillStyle(0xff8fa3).fillRect(189,161,12,2);this.add.zone(188,155,14,14).setOrigin(0).setInteractive({useHandCursor:true}).on('pointerdown',()=>{const g=useGame.getState();g.update(v=>duo(v,Date.now()));this.react('fox');this.react('crow');g.say('Zoomies!')});
  box(276,166,36,26,0x9a86c8);box(290,172,8,5,0xffd166);tap(276,166,36,26,'Storage. The crow’s treasures are listed below.');
  this.sky=this.add.graphics();
  for(const i of ITEMS){const t=this.make.graphics({},false);for(const[x,y,w,h,c]of i.art)t.fillStyle(c).fillRect(x,y,w,h);t.generateTexture(i.id,i.w,i.h);t.destroy()}
  const pet=(k:Pet,x:number,y:number)=>this.add.image(x,y,this.key(k,'a')).setOrigin(.5,1).setDepth(2).setInteractive({useHandCursor:true,pixelPerfect:true})
   .on('pointerdown',()=>{useGame.getState().pet(k);this.react(k)});
  this.p={fox:pet('fox',145,178),crow:pet('crow',81,63)};
  this.shade=this.add.rectangle(0,0,320,200,0x1b1248,.22).setOrigin(0).setDepth(5);
  this.time.addEvent({delay:25000,loop:true,callback:()=>this.event()});
  this.time.addEvent({delay:600,loop:true,callback:()=>this.idle()});
  this.time.addEvent({delay:9000,loop:true,callback:()=>this.wander()});
 }
 private key(k:Pet,f:Frame){return(k==='fox'?'fox'+stage(useGame.getState().save?.petXp.fox??0):'crow')+'-'+f}
 private both(n:'food'|'water',m:string){const g=useGame.getState();g.update(v=>care(care(v,'fox',n),'crow',n));g.say(m)}
 private sync(){const{save:s,edit}=useGame.getState();if(!s)return;const key=JSON.stringify([s.placed,s.wall,s.floor,edit]);if(key===this.seen)return;this.seen=key;
  const w=WALLS.find(x=>x.id===s.wall)??WALLS[0],f=FLOORS.find(x=>x.id===s.floor)??FLOORS[0],g=this.bg.clear();
  g.fillStyle(w.a).fillRect(0,0,320,132).fillStyle(w.b,.5);for(let x=6;x<320;x+=20)for(let y=8;y<120;y+=20)g.fillRect(x+(y%40>10?10:0),y,2,2);
  g.fillStyle(f.a).fillRect(0,132,320,68).fillStyle(f.b);
  if(f.id==='checker'){for(let x=0;x<320;x+=17)for(let y=132;y<200;y+=17)if(((x/17)+(y-132)/17)%2===0)g.fillRect(x,y,17,17)}else for(let y=144;y<200;y+=13){g.fillRect(0,y,320,1);for(let x=(y*7)%50;x<320;x+=60)g.fillRect(x,y-12,1,12)}
  this.lit=false;this.decor.forEach(d=>d.destroy());this.decor=[];for(const k of['fox','crow']as Pet[])this.p[k].setVisible(!edit);
  for(const i of ITEMS){const at=s.placed[i.id];if(!at)continue;const o=this.add.image(at.x,at.y,i.id).setDepth(edit?3:1).setInteractive({useHandCursor:true,draggable:edit});this.decor.push(o);
   if(edit){o.setTint(0xfff3b0);o.on('drag',(_:unknown,x:number,y:number)=>o.setPosition(x,y)).on('dragend',()=>{this.seen='';useGame.getState().update(v=>place(v,i.id,o.x,o.y))})}else o.on('pointerdown',()=>this.use(i,o))}}
 private use(i:Item,o:Phaser.GameObjects.Image){useGame.getState().say(i.say);
  const go=(k:Pet,x:number,y:number,f:Frame)=>{this.busy=this.time.now+6000;this.mood[k]={f,until:this.time.now+5000};this.tweens.killTweensOf(this.p[k]);this.p[k].setTexture(this.key(k,f));this.tweens.add({targets:this.p[k],x,y,duration:800})};
  if(i.use==='nap')go('fox',o.x,o.y+4,'sleep');
  if(i.use==='perch'){go('crow',o.x,i.id==='swing'?o.y+12:o.y-i.h/2+5,'happy');if(i.id==='swing')this.tweens.add({targets:[o,this.p.crow],x:'+=7',delay:850,duration:450,yoyo:true,repeat:3})}
  if(i.use==='wiggle')this.tweens.add({targets:o,angle:12,duration:100,yoyo:true,repeat:5});
  if(i.use==='sparkle')this.tweens.add({targets:o,alpha:.3,duration:180,yoyo:true,repeat:5});
  if(i.use==='lamp'){this.lit=!this.lit;if(this.lit){const c=this.add.circle(o.x,o.y,34,0xffd978,.35).setDepth(6);this.decor.push(c)}else{this.seen=''}}
  if(i.use==='music'){this.react('fox');this.react('crow');try{const a=new AudioContext();[523,659,784,659,880,784].forEach((f,n)=>{const v=a.createOscillator(),g=a.createGain(),t=a.currentTime+n*.22;v.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);v.connect(g).connect(a.destination);v.start(t);v.stop(t+.2)});setTimeout(()=>void a.close(),2000)}catch{}}
 }
 private focusing(){const t=useGame.getState().save?.timer;return!!t&&!t.paused&&!t.isBreak}
 update(time:number){this.sync();const v=useGame.getState().save;if(!v)return;
  const night=isNight(v.settings),se=seasonOf(v.settings),w=v.weather,g=this.sky.clear();this.shade.setVisible(night);
  const rect=(c:number,x:number,y:number,a:number,b:number)=>g.fillStyle(c).fillRect(x,y,a,b);
  rect(w==='sunny'?(night?0x3b3a78:0xa8dcf7):(night?0x35365a:0xaebbd0),122,22,66,52);
  if(w==='sunny')g.fillStyle(night?0xfff1b8:0xffdc5e).fillCircle(175,33,6);else{g.fillStyle(0xe8ecf5);for(const[x,y]of[[137,33],[148,31],[167,38],[176,36]])g.fillCircle(x,y,7)}
  const leaf={spring:0xffb3cf,summer:0x5fae78,autumn:0xf08a3c,winter:0xffffff}[se];
  rect(se==='winter'?0xffffff:se==='autumn'?0xd7a75a:0x8fce8a,122,66,66,8);rect(0x8a5a44,135,48,4,20);
  if(se==='winter'){rect(0x8a5a44,128,50,18,2);rect(0x8a5a44,131,43,2,10);rect(0x8a5a44,142,45,2,8)}else{g.fillStyle(leaf);for(const[x,y]of[[137,45],[129,51],[145,51]])g.fillCircle(x,y,8)}
  const rain=w==='rain',snow=w==='snow';
  if(rain||snow||(w==='sunny'&&!night))for(let i=0;i<(rain||snow?18:5);i++){const x=123+(i*23+(rain?0:Math.sin(time/500+i)*4+4))%60,y=23+(time*(rain?.08:.012)+i*17)%46;rect(rain?0x4f7fd0:snow?0xffffff:leaf,x,y,rain?1:2,rain?5:2)}
  rect(0xfff7fb,154,22,2,52);rect(0xfff7fb,122,47,66,2)}
 private event(){const v=useGame.getState();if(!v.save?.settings.events||v.edit||this.focusing()||this.time.now<this.busy||document.hidden)return;
  const{fox,crow}=this.p,n=Phaser.Math.Between(0,3);this.busy=this.time.now+7000;this.tweens.killTweensOf([fox,crow]);
  if(n===0){v.say('Chase time! The crow started it.');this.tweens.add({targets:crow,x:250,y:165,duration:900,yoyo:true,repeat:1});this.tweens.add({targets:fox,x:225,delay:250,duration:900,yoyo:true,repeat:1})}
  if(n===1){v.say('Cuddle nap. Do not disturb.');this.tweens.add({targets:fox,x:140,y:178,duration:900});this.tweens.add({targets:crow,x:167,y:178,duration:900});for(const k of['fox','crow']as Pet[]){this.mood[k]={f:'sleep',until:this.time.now+6000};this.p[k].setTexture(this.key(k,'sleep'))}}
  if(n===2){v.say('Surprise dance party!');this.react('fox');this.react('crow');this.tweens.add({targets:[fox,crow],angle:{from:-10,to:10},duration:250,yoyo:true,repeat:5,onComplete:()=>{fox.angle=0;crow.angle=0}})}
  if(n===3){v.say('A butterfly snuck in. Both besties are investigating.');const b=this.add.text(0,100,'\u0e51',{fontSize:'14px',color:'#8b3fc4'}).setDepth(4);this.tweens.add({targets:b,x:330,y:70,duration:5000,onComplete:()=>b.destroy()});this.tweens.add({targets:[fox,crow],x:'+=30',duration:2500,yoyo:true})}
 }
 private react(k:Pet){this.mood[k]={f:'happy',until:this.time.now+1200};this.p[k].setTexture(this.key(k,'happy'));
  const h=this.add.text(this.p[k].x,this.p[k].y-46,'\u2665',{fontSize:'16px',color:'#e8437a'}).setDepth(6).setResolution(2);
  this.tweens.add({targets:h,y:h.y-18,alpha:0,duration:900,onComplete:()=>h.destroy()})}
 private idle(){for(const k of['fox','crow']as Pet[]){if(this.time.now<this.mood[k].until)continue;
  const n=Math.floor(this.time.now/600),sleep=this.focusing()||(Math.floor(this.time.now/20000)%4===3&&k==='fox');
  this.p[k].setTexture(this.key(k,(sleep?'sleep':Math.random()<.15?'blink':n%2?'b':'a') as Frame))}}
 private wander(){if(this.focusing()||useGame.getState().edit||this.time.now<this.busy)return;const duo=Math.random()<.35,fx=duo?140:Phaser.Math.Between(100,190);
  this.tweens.add({targets:this.p.fox,x:fx,duration:1600});
  this.p.fox.y=178;const to=duo?{x:180,y:178}:Math.random()<.5?{x:81,y:63}:{x:240,y:105};
  this.tweens.add({targets:this.p.crow,...to,duration:1400,ease:'Sine.inOut',onComplete:()=>{if(duo){this.react('fox');this.react('crow');useGame.getState().say('Bestie moment unlocked.')}}})}
}
