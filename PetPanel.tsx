import {useEffect} from 'react';
import {useGame} from './store';
import {Pet,Need,care,duo,decay,level,stage,STAGES,MILESTONES} from './care';
export function PetPanel(){
 const{save,update,say,pet}=useGame();const s=save!;
 useEffect(()=>{const tick=()=>update(v=>decay(v,Date.now()));tick();const id=setInterval(tick,6e4);return()=>clearInterval(id)},[update]);
 const acts:[Need,string][]=[['food','Feed'],['water','Water'],['fun','Play']];
 return <>{(['fox','crow']as Pet[]).map(p=>{const name=p==='fox'?s.foxName:s.crowName;return <div className="card" key={p}>
  <h3>{name}, level {level(s.petXp[p])}{p==='fox'?' '+STAGES[stage(s.petXp.fox)]:''}</h3>
  <p>Affection {s.pets[p]}, {s.petXp[p]%50}/50 XP to next level</p>
  {acts.map(([n,l])=><label className="need" key={n}>{n}<progress max={100} value={s.needs[p][n]}/><button onClick={()=>{update(v=>care(v,p,n));say(`${l}: ${name} is pleased.`)}}>{l}</button></label>)}
  <div className="row"><button onClick={()=>pet(p)}>Pet {name}</button></div></div>})}
 <div className="card"><h3>Friendship: {s.friendship}</h3>
  {MILESTONES.map(([n,t])=><p key={n}>{s.friendship>=n?'✓ '+t:`Locked: reach ${n}`}</p>)}
  <button onClick={()=>{const before=useGame.getState().save!.friendship;update(v=>duo(v,Date.now()));say(useGame.getState().save!.friendship>before?'Duo playtime! Friendship +3.':'They need a minute to catch their breath.')}}>Play together</button></div>
 <div className="card"><h3>Crow’s treasures ({s.treasures.length})</h3><p>Next find in {15-s.digMins} focus min.</p>
  {s.treasures.slice(0,20).map((t,i)=><p key={i}>{t.name}</p>)}</div></>;
}
