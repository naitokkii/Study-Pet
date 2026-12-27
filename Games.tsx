import {useEffect,useRef,useState} from 'react';
import {useGame} from './store';
import {reward,CAP} from './arcade';
import {day} from './logic';
type P={done:(pts:number,text:string)=>void};
const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];
const shuffle=<T,>(a:T[])=>[...a].sort(()=>Math.random()-.5);
// shared falling-lane loop for Berry Catch and Rhythm Time
function Lanes({done,rhythm}:P&{rhythm?:boolean}){
 const n=rhythm?3:4,keys=rhythm?['a','s','d']:['ArrowLeft','ArrowRight'];
 const g=useRef({t:0,score:0,pos:1,items:[] as{l:number;y:number}[]}),[,draw]=useState(0);
 const hit=(l:number)=>{const s=g.current;if(rhythm){const i=s.items.findIndex(x=>x.l===l&&x.y>=6);if(i>=0){s.items.splice(i,1);s.score++}else s.score=Math.max(0,s.score-1)}else s.pos=Math.max(0,Math.min(n-1,l));draw(x=>x+1)};
 useEffect(()=>{const id=setInterval(()=>{const s=g.current;s.t++;
   s.items.forEach(x=>x.y++);if(!rhythm)s.score+=s.items.filter(x=>x.y===7&&x.l===s.pos).length;s.items=s.items.filter(x=>x.y<8);
   if(s.t%(rhythm?3:5)===0&&s.t<142)s.items.push({l:Math.floor(Math.random()*n),y:0});
   if(s.t>=150){clearInterval(id);done(s.score/(rhythm?4:2),`Score ${s.score}.`)}draw(x=>x+1)},200);
  const key=(e:KeyboardEvent)=>{const i=keys.indexOf(e.key);if(i<0)return;e.preventDefault();hit(rhythm?i:g.current.pos+(i?1:-1))};
  addEventListener('keydown',key);return()=>{clearInterval(id);removeEventListener('keydown',key)}},[]);
 const s=g.current;
 return <><p>Score {s.score}, {Math.max(0,30-Math.floor(s.t/5))}s left. {rhythm?'Hit a lane when its note reaches the bottom two rows (keys A S D).':'Tap a lane to move the basket (or arrow keys).'}</p>
  <div className="grid" style={{gridTemplateColumns:`repeat(${n},1fr)`}}>{Array.from({length:8*n},(_,i)=>{const l=i%n,y=Math.floor(i/n),it=s.items.some(x=>x.l===l&&x.y===y);
   return <button className={'cell'+(rhythm&&y>=6?' zone':'')} key={i} aria-label={'Lane '+(l+1)} onPointerDown={()=>hit(l)}>{it?(rhythm?'♪':'🍓'):!rhythm&&y===7&&l===s.pos?'🧺':''}</button>})}</div></>;
}
function Memory({done}:P){
 const[cards]=useState(()=>shuffle(['🍓','🌙','🌵','🍄','⭐','🍂'].flatMap(x=>[x,x]))),[open,setOpen]=useState<number[]>([]),[got,setGot]=useState<number[]>([]),[moves,setMoves]=useState(0);
 useEffect(()=>{if(open.length<2)return;const[a,b]=open,same=cards[a]===cards[b];const id=setTimeout(()=>{setOpen([]);if(same){const all=[...got,a,b];setGot(all);if(all.length===cards.length)done(Math.max(3,16-moves),`Solved in ${moves} moves.`)}},700);return()=>clearTimeout(id)},[open]);
 return <><p>Moves: {moves}</p><div className="grid" style={{gridTemplateColumns:'repeat(4,1fr)'}}>{cards.map((c,i)=>{const up=open.includes(i)||got.includes(i);return <button className="cell" key={i} aria-label={up?c:'Hidden card '+(i+1)} onClick={()=>{if(up||open.length>1)return;if(open.length)setMoves(m=>m+1);setOpen([...open,i])}}>{up?c:'?'}</button>})}</div></>;
}
function Garden({done}:P){
 // 0 empty, 1 thirsty, 2 growing, 3 ripe
 const g=useRef({t:0,n:0,plots:Array.from({length:6},()=>({s:0,at:0}))}),[,draw]=useState(0);
 useEffect(()=>{const id=setInterval(()=>{const s=g.current;s.t++;s.plots.forEach(p=>{if(p.s===2&&s.t>=p.at)p.s=3});if(s.t>=45){clearInterval(id);done(s.n,`Harvested ${s.n} crops.`)}draw(x=>x+1)},1000);return()=>clearInterval(id)},[]);
 const s=g.current;
 return <><p>Plant, water, harvest. {s.n} picked, {45-s.t}s left.</p><div className="grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>{s.plots.map((p,i)=><button className="cell" key={i} onClick={()=>{if(p.s===0)p.s=1;else if(p.s===1){p.s=2;p.at=s.t+3+Math.floor(Math.random()*4)}else if(p.s===3){p.s=0;s.n++}draw(x=>x+1)}}>{['Plant','💧 Water','🌱','🥕'][p.s]}</button>)}</div></>;
}
const WORDS=['library','science','history','grammar','biology','algebra','notebook','chapter','journal','physics','geography','language'];
const scramble=(w:string):string=>{const x=shuffle([...w]).join('');return x===w?scramble(w):x};
function Words({done}:P){
 const[list]=useState(()=>shuffle(WORDS).slice(0,5).map(w=>[w,scramble(w)])),[i,setI]=useState(0),[text,setText]=useState(''),[score,setScore]=useState(0),[note,setNote]=useState('');
 const answer=(skip:boolean)=>{if(i>=5)return;const ok=!skip&&text.trim().toLowerCase()===list[i][0];if(!ok&&!skip){setNote('Not quite, try again.');return}
  const total=score+(ok?1:0);setScore(total);setNote(ok?'Correct!':'It was '+list[i][0]);setText('');setI(i+1);if(i===4)done(total*2,`${total} of 5 words.`)};
 return i<5?<form onSubmit={e=>{e.preventDefault();answer(false)}}><p>Word {i+1}/5: <b>{list[i][1].toUpperCase()}</b></p><div className="row"><input aria-label="Your answer" autoCapitalize="none" autoComplete="off" value={text} onChange={e=>setText(e.target.value)}/><button>Check</button><button type="button" onClick={()=>answer(true)}>Skip</button></div><p>{note}</p></form>:null;
}
const GAMES=['Berry Catch','Memory Match','Garden Time','Word Scramble','Rhythm Time'];
export function Games(){
 const{save,update,say}=useGame();const s=save!,t=s.timer;
 const[game,setGame]=useState(''),[run,setRun]=useState(0),[result,setResult]=useState('');
 if(t&&!t.paused&&!t.isBreak)return <div className="card"><p>Arcade’s closed while you focus. Play on your break.</p></div>;
 const done=(pts:number,text:string)=>{const before=useGame.getState().save!.coins;update(v=>reward(v,pts,Date.now()));const msg=`${text} +${useGame.getState().save!.coins-before} coins.`;setResult(msg);say(msg)};
 const start=(x:string)=>{setGame(x);setRun(r=>r+1);setResult('')};
 const earned=s.arcade.day===day(Date.now())?s.arcade.coins:0;
 return <div className="card"><h3>Arcade</h3><p>Game coins today: {earned}/{CAP}. You can keep playing after the cap.</p>
  <div className="row">{GAMES.map(x=><button key={x} aria-pressed={game===x} onClick={()=>start(x)}>{x}</button>)}</div>
  <div key={run}>{game==='Berry Catch'&&<Lanes done={done}/>}{game==='Rhythm Time'&&<Lanes rhythm done={done}/>}{game==='Memory Match'&&<Memory done={done}/>}{game==='Garden Time'&&<Garden done={done}/>}{game==='Word Scramble'&&<Words done={done}/>}</div>
  {result&&<div className="row"><span className="grow">{result}</span><button onClick={()=>start(game)}>Play again</button></div>}</div>;
}
