import {useEffect,useState} from 'react';
import {BarChart,Bar,XAxis,YAxis,ResponsiveContainer,Tooltip,ReferenceLine} from 'recharts';
import {useGame} from './store';
import {studied} from './care';
import {unlock,alertDone} from './notify';
import {day,remaining,start,toggle,finish,Weather} from './logic';
export function StudyPanel(){
 const{save,update,say}=useGame();const s=save!,t=s.timer;
 const[now,setNow]=useState(Date.now()),[mins,setMins]=useState(25),[subj,setSubj]=useState(s.subjects[0]),[taskId,setTask]=useState(0),[title,setTitle]=useState(''),[name,setName]=useState('');
 const done=()=>{const before=useGame.getState().save!.xp;const auto=!!t&&!t.paused&&Date.now()>=t.end;update(v=>{const n=finish(v,Date.now());return studied(n,(n.xp-v.xp)/2,Date.now())});if(auto&&useGame.getState().save!.settings.chime)alertDone(t!.isBreak?'Break is over!':'Focus session done!');const gain=useGame.getState().save!.xp-before;say(t?.isBreak?'Break over. Back to it!':gain?`W! +${gain} XP, +${gain/2} coins.`:'Under a minute, so no reward this time.')};
 useEffect(()=>{const id=setInterval(()=>{setNow(Date.now());const c=useGame.getState().save?.timer;if(c&&!c.paused&&Date.now()>=c.end)done()},500);return()=>clearInterval(id)});
 const subject=s.subjects.includes(subj)?subj:s.subjects[0];
 const go=(m:number,isBreak:boolean)=>{if(t)return;unlock();const n=Date.now();setNow(n);update(v=>({...v,timer:start(Math.min(180,Math.max(1,Math.round(m)||25)),subject,isBreak,n,isBreak?undefined:taskId||undefined)}));say(isBreak?'Break time. Stretch those legs.':'Focus mode. Your besties are napping quietly.')};
 const sec=Math.ceil((t?remaining(t,now):(mins||0)*6e4)/1000);
 const week=[6,5,4,3,2,1,0].map(i=>{const d=new Date(now);d.setDate(d.getDate()-i);const k=day(d.getTime());return{d:d.toLocaleDateString(undefined,{weekday:'short'}),min:s.history.filter(h=>day(h.at)===k).reduce((a,h)=>a+h.mins,0)}});
 const today=week[6].min;
 return <>
 <div className="card"><div className="time">{String(Math.floor(sec/60)).padStart(2,'0')}:{String(sec%60).padStart(2,'0')}</div>
  {!t?<><div className="row">{[15,25,50].map(m=><button key={m} aria-pressed={mins===m} onClick={()=>setMins(m)}>{m} min</button>)}<input aria-label="Custom minutes" type="number" min={1} max={180} value={mins||''} onChange={e=>setMins(+e.target.value)}/></div>
   <div className="row"><select aria-label="Subject" value={subject} onChange={e=>{setSubj(e.target.value);setTask(0)}}>{s.subjects.map(x=><option key={x}>{x}</option>)}</select>
   <select aria-label="Task" value={taskId} onChange={e=>setTask(+e.target.value)}><option value={0}>No task</option>{s.tasks.filter(x=>!x.done&&x.subject===subject).map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></div>
   <div className="row"><button onClick={()=>go(mins,false)}>Start focus</button><button onClick={()=>go(5,true)}>5 min break</button><button onClick={()=>go(15,true)}>15 min break</button></div></>
  :<><p>{t.isBreak?'On break':'Locked in: '+t.subject}</p><div className="row"><button onClick={()=>update(v=>({...v,timer:toggle(v.timer!,Date.now())}))}>{t.paused?'Resume':'Pause'}</button><button onClick={done}>{t.isBreak?'End break':'Finish early'}</button></div></>}
 </div>
 <div className="card"><h3>Dashboard</h3><p>Level {1+Math.floor(s.xp/100)}, {s.xp} XP, {s.coins} coins</p>
  <label>Today: {today} of {s.goal} min{today>=s.goal?' (goal smashed!)':''}<progress max={s.goal} value={today}/></label>
  <label>Daily goal (minutes)<input type="number" min={5} max={600} value={s.goal||''} onChange={e=>update(v=>({...v,goal:+e.target.value}))}/></label>
  <ResponsiveContainer width="100%" height={160}><BarChart data={week}><XAxis dataKey="d" stroke="currentColor"/><YAxis width={32} stroke="currentColor" allowDecimals={false}/><Tooltip contentStyle={{color:'#3d2b52'}}/><ReferenceLine y={s.goal} stroke="#e8437a"/><Bar dataKey="min" fill="#9b7fd1"/></BarChart></ResponsiveContainer></div>
 <div className="card"><h3>Subjects and tasks</h3>
  <form className="row" onSubmit={e=>{e.preventDefault();const n=name.trim();if(n&&!s.subjects.includes(n)){update(v=>({...v,subjects:[...v.subjects,n]}));setSubj(n);setTask(0)}setName('')}}><input aria-label="New subject" placeholder="New subject" value={name} onChange={e=>setName(e.target.value)}/><button>Add subject</button>
   {s.subjects.length>1&&!t&&<button type="button" onClick={()=>update(v=>({...v,subjects:v.subjects.filter(x=>x!==subject),tasks:v.tasks.filter(x=>x.subject!==subject)}))}>Delete {subject} and its tasks</button>}</form>
  <form className="row" onSubmit={e=>{e.preventDefault();if(title.trim())update(v=>({...v,tasks:[...v.tasks,{id:Date.now(),title:title.trim(),subject,done:false}]}));setTitle('')}}><input aria-label="New task" placeholder={'Task for '+subject} value={title} onChange={e=>setTitle(e.target.value)}/><button>Add task</button></form>
  {s.tasks.map(x=><div className="row" key={x.id}><label className="task"><input type="checkbox" checked={x.done} onChange={()=>update(v=>({...v,tasks:v.tasks.map(y=>y.id===x.id?{...y,done:!y.done}:y)}))}/>{x.done?<s>{x.title}</s>:x.title} ({x.subject})</label><button aria-label={'Delete '+x.title} onClick={()=>update(v=>({...v,tasks:v.tasks.filter(y=>y.id!==x.id)}))}>✕</button></div>)}</div>
 <div className="card"><h3>History</h3>{!s.history.length&&<p>No sessions yet. Your first one is waiting.</p>}{s.history.slice(0,15).map((h,i)=><p key={i}>{day(h.at)}: {h.subject}{h.task?', '+h.task:''}, {h.mins} min</p>)}</div>
 </>;
}
export function WeatherPicker(){
 const{save,update,say}=useGame();
 return <div className="row" role="group" aria-label="Weather">{(['sunny','cloudy','rain','snow']as Weather[]).map(w=><button key={w} aria-pressed={save!.weather===w} onClick={()=>{update(v=>({...v,weather:w}));say({sunny:'Sun is out. Besties approve.',cloudy:'Cloudy and cozy.',rain:'Rain mode. Maximum lo-fi energy.',snow:'Snow! The fox is SO curious.'}[w])}}>{w}</button>)}</div>;
}
