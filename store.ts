import {create} from 'zustand';
import {Care,Pet,freshCare} from './care';
import {Decor,freshDecor} from './decor';
import {Settings,freshSettings} from './world';
import {Arcade,freshArcade} from './arcade';
import {Progress,freshProgress,track} from './goals';
export type {Pet};
import {Study,fresh} from './logic';
export interface Save extends Study,Care,Arcade,Progress,Omit<Decor,'coins'>{version:7;settings:Settings;foxName:string;crowName:string;adoptedAt:number}
const open=()=>new Promise<IDBDatabase>((ok,no)=>{const r=indexedDB.open('study-pet',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('save');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function io(value?:Save){const db=await open();return new Promise<Save|undefined>((ok,no)=>{
 const tx=db.transaction('save',value?'readwrite':'readonly'),s=tx.objectStore('save');
 const r=value?s.put(value,'main'):s.get('main');
 tx.oncomplete=()=>{db.close();ok(value??r.result)};tx.onerror=tx.onabort=()=>no(tx.error)})}
interface State{edit:boolean;setEdit(v:boolean):void;ready:boolean;save?:Save;msg:string;warn:string;load():Promise<void>;adopt(f:string,c:string):void;pet(p:Pet):void;say(m:string):void;update(fn:(s:Save)=>Save):void}
export const useGame=create<State>((set,get)=>{
 let canSave=true;
 const persist=(next:Save)=>{const save=track(get().save,next,Date.now());set({save});if(canSave)io(save).catch(()=>set({warn:'Saving failed. Progress may not survive a refresh.'}))};
 const last={fox:0,crow:0};
 return{edit:false,setEdit:edit=>set({edit}),ready:false,msg:'Tap your besties or anything in the room.',warn:'',
  load:async()=>{try{const raw=await io();set({save:raw&&{...fresh(),...freshCare(),...freshDecor(),...freshProgress(),...freshArcade(),...raw,version:7,settings:{...freshSettings(),...(raw as Partial<Save>).settings}},ready:true})}catch{canSave=false;set({ready:true,warn:'Could not read your save, so nothing will be overwritten.'})}},
  adopt:(f,c)=>persist({...fresh(),...freshCare(),...freshDecor(),...freshProgress(),...freshArcade(),version:7,settings:freshSettings(),foxName:f,crowName:c,adoptedAt:Date.now()}),
  pet:p=>{const s=get().save;if(!s)return;
   set({msg:p==='fox'?`${s.foxName} leans into the head pats.`:`${s.crowName} does a smug little caw.`});
   if(Date.now()-last[p]<2000)return;last[p]=Date.now();persist({...s,pets:{...s.pets,[p]:s.pets[p]+1}})},
  say:msg=>set({msg}),update:fn=>{const s=get().save;if(s)persist(fn(s))}}});
