import {day} from './logic';
import type {Care} from './care';
export interface Arcade{arcade:{day:string;coins:number}}
export const freshArcade=():Arcade=>({arcade:{day:'',coins:0}});
export const CAP=30;
export function reward<S extends Arcade&Care&{coins:number}>(s:S,pts:number,now:number):S{
 const today=day(now),had=s.arcade.day===today?s.arcade.coins:0,gain=Math.max(0,Math.min(10,Math.floor(pts),CAP-had));
 const up=(p:'fox'|'crow')=>({...s.needs[p],fun:pts>0?Math.min(100,s.needs[p].fun+10):s.needs[p].fun});
 return{...s,coins:s.coins+gain,arcade:{day:today,coins:had+gain},needs:{fox:up('fox'),crow:up('crow')}};
}
