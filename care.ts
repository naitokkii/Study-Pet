export type Pet='fox'|'crow';export type Need='food'|'water'|'fun';
export interface Care{needs:Record<Pet,Record<Need,number>>;petXp:Record<Pet,number>;pets:Record<Pet,number>;friendship:number;lastDuo:number;lastTick:number;digMins:number;treasures:{name:string;at:number}[]}
export const freshCare=(now=Date.now()):Care=>({needs:{fox:{food:80,water:80,fun:80},crow:{food:80,water:80,fun:80}},petXp:{fox:0,crow:0},pets:{fox:0,crow:0},friendship:0,lastDuo:0,lastTick:now,digMins:0,treasures:[]});
export const level=(xp:number)=>1+Math.floor(xp/50);
export const stage=(xp:number)=>level(xp)>=10?2:level(xp)>=5?1:0;
export const STAGES=['Kit','Young fox','Spirit fox'];
export const MILESTONES:[number,string][]=[[10,'Snack buddies'],[30,'Partners in mischief'],[60,'Soul besties']];
const RATE={food:5,water:6,fun:4};
export function decay<S extends Care>(s:S,now:number):S{
 const h=Math.max(0,now-s.lastTick)/36e5,needs={fox:{...s.needs.fox},crow:{...s.needs.crow}};
 for(const p of['fox','crow']as Pet[])for(const n of['food','water','fun']as Need[])needs[p][n]=Math.max(10,needs[p][n]-RATE[n]*h);
 return{...s,needs,lastTick:now};
}
// XP and affection only when the need was actually low, so spam earns nothing
export function care<S extends Care>(s:S,p:Pet,n:Need):S{
 const v=s.needs[p][n],earned=v<90;
 return{...s,needs:{...s.needs,[p]:{...s.needs[p],[n]:Math.min(100,v+20)}},petXp:{...s.petXp,[p]:s.petXp[p]+(earned?5:0)},pets:{...s.pets,[p]:s.pets[p]+(earned?1:0)}};
}
export function duo<S extends Care>(s:S,now:number):S{
 if(now-s.lastDuo<6e4)return s;
 return{...care(care(s,'fox','fun'),'crow','fun'),friendship:s.friendship+3,lastDuo:now};
}
const LOOT=['Shiny button','Blue bead','Bottle cap','Acorn hat','Silver spoon','Lost marble','Tiny key'];
const RARE=['Moon pebble','Golden feather','Star shard'];
export function studied<S extends Care>(s:S,mins:number,now:number,rnd=Math.random):S{
 if(mins<1)return s;
 let dig=s.digMins+mins;const found=[...s.treasures];
 while(dig>=15){dig-=15;const list=rnd()<Math.min(.4,.05+level(s.petXp.crow)*.02)?RARE:LOOT;found.unshift({name:list[Math.floor(rnd()*list.length)],at:now})}
 return{...s,digMins:dig,treasures:found,petXp:{fox:s.petXp.fox+mins,crow:s.petXp.crow+mins},friendship:s.friendship+Math.floor(mins/5)};
}
