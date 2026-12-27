import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Phaser from 'phaser';
import {useGame} from './store';
import {Room} from './room';
import {Shop} from './Shop';
import {Games} from './Games';
import {Quests} from './Quests';
import {Music,Options} from './Music';
import {PetPanel} from './PetPanel';
import {StudyPanel,WeatherPicker} from './Study';
function Adopt(){
 const[f,setF]=useState(''),[c,setC]=useState('');const adopt=useGame(s=>s.adopt);
 return <form className="card" onSubmit={e=>{e.preventDefault();if(f.trim()&&c.trim())adopt(f.trim(),c.trim())}}>
  <h2>Two besties need a home</h2><p>A curious fox and a clever crow. What are their names?</p>
  <label>Fox name<input required maxLength={14} value={f} onChange={e=>setF(e.target.value)}/></label>
  <label>Crow name<input required maxLength={14} value={c} onChange={e=>setC(e.target.value)}/></label>
  <button>Adopt them both</button></form>;
}
function Game(){
 const el=useRef<HTMLDivElement>(null),{msg,edit}=useGame(),[tab,setTab]=useState('Pets');
 useEffect(()=>{const g=new Phaser.Game({type:Phaser.AUTO,parent:el.current!,width:320,height:200,pixelArt:true,scene:Room});return()=>g.destroy(true)},[]);
 return <><div id="game" className={edit?'edit':''} ref={el}/><WeatherPicker/><nav className="row">{['Pets','Study','Quests','Games','Shop','Settings'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);if(t!=='Shop')useGame.getState().setEdit(false)}}>{t}</button>)}</nav><div className="card" role="status">{msg}</div><div className="page" hidden={tab!=='Pets'}><PetPanel/></div><div className="page" hidden={tab!=='Study'}><StudyPanel/></div><div className="page" hidden={tab!=='Quests'}><Quests/></div>{tab==='Games'&&<Games/>}<div className="page" hidden={tab!=='Shop'}><Shop/></div><div className="page" hidden={tab!=='Settings'}><Music/><Options/></div></>;
}
function App(){
 const{ready,save,warn,load}=useGame();useEffect(()=>{load()},[load]);
 return <main><h1>Study Pet</h1>{warn&&<div className="card">{warn}</div>}{!ready?<p>Waking up the besties…</p>:save?<Game/>:<Adopt/>}</main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
