import {useGame} from './store';
import {ITEMS,WALLS,FLOORS,buy,place,store} from './decor';
export function Shop(){
 const{save,update,edit,setEdit,say}=useGame();const s=save!;
 const get=(id:string,price:number)=><button disabled={s.coins<price} onClick={()=>{update(v=>buy(v,id));say('Purchased. Retail therapy complete.')}}>Buy, {price} coins</button>;
 return <>
 <div className="card"><h3>Furniture shop and inventory ({s.coins} coins)</h3>
  <button aria-pressed={edit} onClick={()=>{setEdit(!edit);say(edit?'Room saved. Tap furniture to play with it.':'Decorate mode: drag your furniture around.')}}>{edit?'Done decorating':'Decorate room'}</button>
  {ITEMS.map(i=><div className="row" key={i.id}><span className="grow">{i.name}</span>{!s.owned.includes(i.id)?get(i.id,i.price):s.placed[i.id]?<button onClick={()=>update(v=>store(v,i.id))}>Put away</button>:<button onClick={()=>{update(v=>place(v,i.id,i.x,i.y));setEdit(true);say(i.name+' placed. Drag it where you want.')}}>Place</button>}</div>)}</div>
 {([['Wallpaper',WALLS,'wall'],['Flooring',FLOORS,'floor']] as const).map(([title,list,key])=><div className="card" key={key}><h3>{title}</h3>
  {list.map(k=><div className="row" key={k.id}><span className="grow">{k.name}</span>{s.owned.includes(k.id)?<button aria-pressed={s[key]===k.id} onClick={()=>update(v=>({...v,[key]:k.id}))}>{s[key]===k.id?'Using':'Use'}</button>:get(k.id,k.price)}</div>)}</div>)}
 </>;
}
