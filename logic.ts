export type Weather='sunny'|'cloudy'|'rain'|'snow';
export interface Timer{total:number;left:number;end:number;paused:boolean;isBreak:boolean;subject:string;taskId?:number}
export interface Task{id:number;title:string;subject:string;done:boolean}
export interface Session{at:number;subject:string;task?:string;mins:number}
export interface Study{weather:Weather;subjects:string[];tasks:Task[];history:Session[];xp:number;coins:number;goal:number;timer:Timer|null}
export const fresh=():Study=>({weather:'sunny',subjects:['General'],tasks:[],history:[],xp:0,coins:0,goal:60,timer:null});
export const day=(t:number)=>new Date(t).toLocaleDateString('en-CA');
export const remaining=(t:Timer,now:number)=>t.paused?t.left:Math.max(0,t.end-now);
export const start=(mins:number,subject:string,isBreak:boolean,now:number,taskId?:number):Timer=>({total:mins*6e4,left:mins*6e4,end:now+mins*6e4,paused:false,isBreak,subject,taskId});
export const toggle=(t:Timer,now:number):Timer=>t.paused?{...t,paused:false,end:now+t.left}:{...t,paused:true,left:remaining(t,now)};
export function finish<S extends Study>(s:S,now:number):S{
 const t=s.timer;if(!t)return s;
 const mins=Math.floor((t.total-remaining(t,now))/6e4);
 if(t.isBreak||mins<1)return{...s,timer:null};
 const session={at:t.paused?now:Math.min(now,t.end),subject:t.subject,task:s.tasks.find(x=>x.id===t.taskId)?.title,mins};
 return{...s,timer:null,xp:s.xp+mins*2,coins:s.coins+mins,history:[session,...s.history]};
}
