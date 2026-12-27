import type {Save} from './store';
import {day} from './logic';
import {level} from './care';
export interface Progress{daily:{day:string;care:number;duo:number;tasks:number[]};claimed:string[];unlocked:string[]}
export const freshProgress=():Progress=>({daily:{day:'',care:0,duo:0,tasks:[]},claimed:[],unlocked:[]});
export const weekKey=(t:number)=>{const d=new Date(t);d.setDate(d.getDate()-(d.getDay()+6)%7);return day(d.getTime())};
const mins=(s:Save,from:string)=>s.history.filter(h=>day(h.at)>=from).reduce((a,h)=>a+h.mins,0);
export interface Quest{id:string;name:string;goal:number;reward:number;weekly?:boolean;have:(s:Save,now:number)=>number}
const today=(s:Save,now:number)=>s.daily.day===day(now)?s.daily:{day:day(now),care:0,duo:0,tasks:[] as number[]};
export const QUESTS:Quest[]=[
 {id:'focus',name:'Focus for 25 minutes',goal:25,reward:10,have:(s,n)=>mins(s,day(n))},
 {id:'task',name:'Finish a task',goal:1,reward:5,have:(s,n)=>today(s,n).tasks.length},
 {id:'care',name:'Earn 3 affection from your besties',goal:3,reward:5,have:(s,n)=>today(s,n).care},
 {id:'duo',name:'Play together once',goal:1,reward:5,have:(s,n)=>today(s,n).duo},
 {id:'wfocus',name:'Focus for 120 minutes',goal:120,reward:40,weekly:true,have:(s,n)=>mins(s,weekKey(n))},
 {id:'wsess',name:'Complete 5 sessions',goal:5,reward:30,weekly:true,have:(s,n)=>s.history.filter(h=>day(h.at)>=weekKey(n)).length},
];
export const claimKey=(q:Quest,now:number)=>q.id+':'+(q.weekly?weekKey(now):day(now));
export function claim<S extends Save>(s:S,id:string,now:number):S{
 const q=QUESTS.find(q=>q.id===id)!,key=claimKey(q,now);
 return s.claimed.includes(key)||q.have(s,now)<q.goal?s:{...s,coins:s.coins+q.reward,claimed:[...s.claimed,key]};
}
export const ACHIEVEMENTS:[string,string,string,(s:Save)=>boolean][]=[
 ['first','First lock-in','Finish one focus session',s=>s.history.length>0],
 ['hours','Scholar era','Focus 300 minutes in total',s=>s.history.reduce((a,h)=>a+h.mins,0)>=300],
 ['bond','Partners in mischief','Reach 30 friendship',s=>s.friendship>=30],
 ['fox','Growing up so fast','Fox reaches level 5',s=>level(s.petXp.fox)>=5],
 ['loot','Shiny collector','Own 3 crow treasures',s=>s.treasures.length>=3],
 ['decor','Interior designer','Own 3 furniture pieces',s=>s.owned.filter(i=>!['pink','oak','mint','night','cherry','checker'].includes(i)).length>=3],
 ['streak','Three-day streak','Focus 3 days in a row',s=>{const d=new Set(s.history.map(h=>day(h.at)));return s.history.some(h=>[1,2].every(i=>{const x=new Date(h.at);x.setDate(x.getDate()-i);return d.has(day(x.getTime()))}))}],
];
export const ACH_REWARD=15;
// runs on every save: counts today's actions and unlocks achievements once
export function track(prev:Save|undefined,next:Save,now:number):Save{
 const d={...today(next,now)};
 if(prev){
  if(next.pets.fox+next.pets.crow>prev.pets.fox+prev.pets.crow)d.care++;
  if(next.lastDuo!==prev.lastDuo)d.duo++;
  const done=next.tasks.filter(t=>t.done&&prev.tasks.some(p=>p.id===t.id&&!p.done)&&!d.tasks.includes(t.id)).map(t=>t.id);
  if(done.length)d.tasks=[...d.tasks,...done];
 }
 const fresh=ACHIEVEMENTS.filter(a=>!next.unlocked.includes(a[0])&&a[3](next)).map(a=>a[0]);
 return{...next,daily:d,unlocked:[...next.unlocked,...fresh],coins:next.coins+fresh.length*ACH_REWARD};
}
