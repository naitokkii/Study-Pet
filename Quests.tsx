import {useGame} from './store';
import {QUESTS,ACHIEVEMENTS,ACH_REWARD,claim,claimKey} from './goals';
export function Quests(){
 const{save,update,say}=useGame();const s=save!,now=Date.now();
 return <>{[false,true].map(w=><div className="card" key={String(w)}><h3>{w?'Weekly quests':'Daily quests'}</h3>
  {QUESTS.filter(q=>!!q.weekly===w).map(q=>{const have=Math.min(q.goal,q.have(s,now)),done=s.claimed.includes(claimKey(q,now));return <div className="row" key={q.id}>
   <label className="grow">{q.name} ({have}/{q.goal})<progress max={q.goal} value={have}/></label>
   <button disabled={done||have<q.goal} onClick={()=>{update(v=>claim(v,q.id,Date.now()));say(`Quest cleared: +${q.reward} coins.`)}}>{done?'Claimed':`Claim ${q.reward}`}</button></div>})}</div>)}
  <div className="card"><h3>Achievements ({s.unlocked.length}/{ACHIEVEMENTS.length})</h3><p>Each one pays {ACH_REWARD} coins automatically.</p>
  {ACHIEVEMENTS.map(([id,n,how])=><p key={id}>{s.unlocked.includes(id)?'🏆':'🔒'} <b>{n}</b>: {how}</p>)}</div></>;
}
