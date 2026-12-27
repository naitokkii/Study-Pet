import {useEffect,useRef,useState} from 'react';
import {useGame} from './store';
import {lofi,ambience,volumes} from './audio';
import {isNight} from './world';
interface Track{id?:number;name:string;blob:Blob}
const open=()=>new Promise<IDBDatabase>((ok,no)=>{const r=indexedDB.open('study-pet-music',1);r.onupgradeneeded=()=>r.result.createObjectStore('tracks',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function tx<T>(mode:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest<T>){const db=await open();return new Promise<T>((ok,no)=>{const t=db.transaction('tracks',mode),r=f(t.objectStore('tracks'));t.oncomplete=()=>{db.close();ok(r.result)};t.onerror=t.onabort=()=>no(t.error)})}
export function Music(){
 const{save,update}=useGame();const st=save!.settings;
 const[tracks,setTracks]=useState<Track[]>([]),[cur,setCur]=useState<Track>(),[url,setUrl]=useState(''),[beat,setBeat]=useState(false),[amb,setAmb]=useState(false),[err,setErr]=useState('');
 const audio=useRef<HTMLAudioElement>(null);
 const load=()=>tx<Track[]>('readonly',s=>s.getAll()).then(setTracks).catch(()=>setErr('Could not open your playlist storage.'));
 useEffect(()=>{load();return()=>{lofi(false);ambience(false,()=>'',()=>false)}},[]);
 useEffect(()=>{if(!cur){setUrl('');return}const u=URL.createObjectURL(cur.blob);setUrl(u);return()=>URL.revokeObjectURL(u)},[cur]);
 useEffect(()=>{volumes(st.music,st.ambient);if(audio.current)audio.current.volume=st.music});
 const playTrack=(t?:Track)=>{if(t){lofi(false);setBeat(false)}setErr('');setCur(t)};
 const next=()=>{if(tracks.length)playTrack({...tracks[(tracks.findIndex(t=>t.id===cur?.id)+1)%tracks.length]})};
 const add=async(files:FileList|null)=>{try{for(const f of Array.from(files??[]))await tx('readwrite',s=>s.add({name:f.name,blob:f}))}catch{setErr('Could not save that song. Storage may be full.')}load()};
 const slider=(k:'music'|'ambient',l:string)=><label>{l}<input type="range" min={0} max={1} step={.05} value={st[k]} onChange={e=>update(v=>({...v,settings:{...v.settings,[k]:+e.target.value}}))}/></label>;
 return <div className="card"><h3>Music and sounds</h3>
  <div className="row"><button aria-pressed={beat} onClick={()=>{if(!beat)playTrack(undefined);lofi(!beat);volumes(st.music,st.ambient);setBeat(!beat)}}>{beat?'Stop':'Play'} lo-fi loop</button>
  <button aria-pressed={amb} onClick={()=>{ambience(!amb,()=>useGame.getState().save!.weather,()=>isNight(useGame.getState().save!.settings));volumes(st.music,st.ambient);setAmb(!amb)}}>{amb?'Stop':'Play'} ambient sounds</button></div>
  {slider('music','Music volume')}{slider('ambient','Ambient volume')}
  <h3>My playlist</h3><label>Add songs from your device<input type="file" accept="audio/*" multiple onChange={e=>{void add(e.target.files);e.target.value=''}}/></label>
  {tracks.map(t=><div className="row" key={t.id}><span className="grow">{t.name}</span><button onClick={()=>playTrack({...t})}>Play</button><button aria-label={'Remove '+t.name} onClick={async()=>{if(cur?.id===t.id)setCur(undefined);await tx('readwrite',s=>s.delete(t.id!));load()}}>✕</button></div>)}
  {url&&<><p>Now playing: {cur!.name}</p><audio ref={audio} src={url} controls autoPlay onEnded={next} onError={()=>setErr('This browser could not play that file.')}/><div className="row"><button onClick={next}>Skip</button></div></>}
  {err&&<p role="alert">{err}</p>}</div>;
}
export function Options(){
 const{save,update}=useGame();const st=save!.settings;
 const set=(o:Partial<typeof st>)=>update(v=>({...v,settings:{...v.settings,...o}}));
 return <div className="card"><h3>World</h3>
  <label>Season<select value={st.season} onChange={e=>set({season:e.target.value as typeof st.season})}>{['auto','spring','summer','autumn','winter'].map(x=><option key={x}>{x}</option>)}</select></label>
  <label>Time of day<select value={st.time} onChange={e=>set({time:e.target.value as typeof st.time})}>{['auto','day','night'].map(x=><option key={x}>{x}</option>)}</select></label>
  <label className="task"><input type="checkbox" checked={st.events} onChange={e=>set({events:e.target.checked})}/>Random events</label>
  <label className="task"><input type="checkbox" checked={st.chime} onChange={e=>set({chime:e.target.checked})}/>Timer chime and alerts</label></div>;
}
