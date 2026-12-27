// TEMPORARY SPRITES, generated in code. To replace: load PNGs under the same keys.
export type Frame='a'|'b'|'blink'|'happy'|'sleep';
export const FRAMES:Frame[]=['a','b','blink','happy','sleep'];
function sheet(w:number,h:number){
 const px:string[][]=Array.from({length:h},()=>Array(w).fill(''));
 const set=(x:number,y:number,c:string)=>{if(px[y]?.[x]!==undefined)px[y][x]=c};
 const where=(f:(x:number,y:number)=>boolean,c:string)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(f(x,y))set(x,y,c)};
 const oval=(cx:number,cy:number,rx:number,ry:number,c:string)=>where((x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1,c);
 const tri=(p:number[],c:string)=>where((x,y)=>{const s=[0,2,4].map(i=>{const j=(i+2)%6;return(p[j]-p[i])*(y-p[i+1])-(p[j+1]-p[i+1])*(x-p[i])});return s.every(v=>v>=0)||s.every(v=>v<=0)},c);
 const canvas=()=>{const el=document.createElement('canvas');el.width=w;el.height=h;const g=el.getContext('2d')!;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=px[y][x]||([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>px[y+b]?.[x+a])?'#2b1b35':'');if(c){g.fillStyle=c;g.fillRect(x,y,1,1)}}
  return el};
 return{set,oval,tri,canvas};
}
function eyes(s:ReturnType<typeof sheet>,f:Frame,xs:number[],y:number){
 for(const x of xs){
  if(f==='blink'||f==='sleep')for(let i=-2;i<=2;i++)s.set(x+i,y+1,'#2b1b35');
  else if(f==='happy')for(let i=-2;i<=2;i++)s.set(x+i,y+Math.abs(i)-1,'#2b1b35');
  else{s.oval(x,y,2,2.6,'#2b1b35');s.set(x-1,y-1,'#fff');s.set(x-1,y-2,'#fff');s.set(x+1,y+1,'#fff')}
 }
}
export function fox(f:Frame,stage=0){
 const s=sheet(52,44),O='#f59440',D='#cf6a2c',C='#fff1d9',t=f==='b'||f==='happy'?-2:0;
 s.oval(39,30+t,11,9,O);s.oval(44,25+t,6,6,C);s.oval(36,34+t,7,4,D);
 s.oval(22,33,11,9,O);s.oval(22,35,6,7,C);s.oval(16,40,4,3,D);s.oval(28,40,4,3,D);
 s.tri([7,18,9,1,20,11],O);s.tri([37,18,35,1,24,11],O);s.tri([10,13,11,5,16,10],'#ffb3c1');s.tri([34,13,33,5,28,10],'#ffb3c1');
 s.oval(22,19,16,12,O);s.tri([3,19,12,17,12,29],O);s.tri([41,19,32,17,32,29],O);
 s.oval(14,26,7,5,C);s.oval(30,26,7,5,C);s.oval(22,27,8,5,C);
 eyes(s,f,[15,29],20);s.oval(22,24,2,1.4,'#2b1b35');s.set(21,27,'#a9503c');s.set(22,26,'#a9503c');s.set(23,27,'#a9503c');
 s.oval(10,25,2,1,'#ff9aa8');s.oval(34,25,2,1,'#ff9aa8');
 if(stage>0){s.oval(22,30,11,2.5,'#4fb6a8');s.tri([26,30,32,30,30,37],'#4fb6a8')}
 if(stage>1){s.oval(44,25+t,6,6,'#b9a0ff');s.tri([22,9,19,13,25,13],'#ffe27a');s.tri([22,16,19,12,25,12],'#ffe27a')}
 return s.canvas();
}
export function crow(f:Frame){
 const s=sheet(36,34),B='#454159',H='#7468bd',t=f==='b'?1:0,w=f==='happy'?-5:0;
 s.tri([24,22,35,30,22,29],B);s.oval(18,22,11,9,B);s.oval(18,13+t,11,10,B);
 s.tri([15,5+t,20,0+t,19,6+t],B);s.oval(14,7+t,4,2,H);
 s.oval(8,22+w,4,7,H);s.oval(28,22+w,4,7,H);s.oval(18,26,6,4,'#56516f');
 s.oval(12,13+t,3.6,3.8,'#fff');s.oval(24,13+t,3.6,3.8,'#fff');
 if(f==='blink'||f==='sleep'||f==='happy'){s.oval(12,13+t,3.6,3.8,B);s.oval(24,13+t,3.6,3.8,B);for(const x of[12,24])for(let i=-2;i<=2;i++)s.set(x+i,13+t+(f==='happy'?Math.abs(i)-1:1),'#fff')}
 else eyes(s,f,[12,24],13+t);
 s.tri([14,17+t,22,17+t,18,22+t],'#f6b73c');
 for(const x of[14,22]){s.set(x,31,'#f6b73c');s.set(x,32,'#f6b73c');s.set(x-1,32,'#f6b73c');s.set(x+1,32,'#f6b73c')}
 return s.canvas();
}
