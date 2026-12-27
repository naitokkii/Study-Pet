type R=[number,number,number,number,number]; // x,y,w,h,color
export interface Item{id:string;name:string;price:number;zone:'wall'|'floor';w:number;h:number;x:number;y:number;use:'lamp'|'music'|'nap'|'perch'|'wiggle'|'sparkle';say:string;art:R[]}
export const ITEMS:Item[]=[
 {id:'lamp',name:'Mushroom lamp',price:20,zone:'floor',w:20,h:24,x:250,y:150,use:'lamp',say:'Click. Cozy glow toggled.',art:[[2,3,16,9,0xe8647c],[5,0,10,3,0xe8647c],[5,4,3,3,0xfff7fb],[13,6,3,3,0xfff7fb],[7,12,6,12,0xfff1d9]]},
 {id:'cushion',name:'Fox cloud cushion',price:30,zone:'floor',w:36,h:14,x:250,y:185,use:'nap',say:'The fox claims the cloud.',art:[[3,3,30,11,0xbfe3ff],[0,6,36,6,0xbfe3ff],[7,0,9,5,0xffffff],[20,1,9,4,0xffffff]]},
 {id:'swing',name:'Moon swing perch',price:40,zone:'wall',w:26,h:30,x:205,y:55,use:'perch',say:'Crow goes wheee.',art:[[2,0,2,26,0x6e5a80],[22,0,2,26,0x6e5a80],[0,25,26,4,0xffd166]]},
 {id:'tower',name:'Crow branch tower',price:60,zone:'floor',w:30,h:48,x:130,y:120,use:'perch',say:'Crow has the high ground.',art:[[12,4,6,40,0x9a6a48],[0,3,30,5,0x9a6a48],[4,44,22,4,0x6e4532],[18,22,10,4,0x9a6a48],[24,17,6,6,0x72bd8b]]},
 {id:'music',name:'Music box',price:50,zone:'floor',w:22,h:18,x:165,y:130,use:'music',say:'A lil tune for the besties.',art:[[0,6,22,12,0xb9a0e0],[0,3,22,4,0x8f76bd],[9,10,4,4,0xffd166],[14,0,2,5,0xffd166]]},
 {id:'cactus',name:'Silly cactus',price:25,zone:'floor',w:18,h:26,x:100,y:150,use:'wiggle',say:'The cactus is dancing. Normal.',art:[[6,0,6,19,0x5fae78],[0,6,6,4,0x5fae78],[12,9,6,4,0x5fae78],[3,18,12,8,0xe8896a],[7,4,1,2,0x24182e],[10,4,1,2,0x24182e]]},
 {id:'stars',name:'Star garland',price:35,zone:'wall',w:44,h:12,x:70,y:30,use:'sparkle',say:'Sparkle mode.',art:[[0,0,44,1,0x8a6a80],[4,2,6,6,0xffe27a],[19,4,6,6,0xff9fb6],[34,2,6,6,0x9fe3c0]]},
];
export interface Skin{id:string;name:string;price:number;a:number;b:number}
export const WALLS:Skin[]=[{id:'pink',name:'Strawberry milk',price:0,a:0xf6d3df,b:0xffffff},{id:'mint',name:'Mint choc',price:30,a:0xcfeedd,b:0x8a6a58},{id:'night',name:'Galaxy',price:45,a:0x55508c,b:0xffe27a}];
export const FLOORS:Skin[]=[{id:'oak',name:'Oak',price:0,a:0xd4a276,b:0xae7d57},{id:'cherry',name:'Cherry wood',price:30,a:0xb9716b,b:0x8d4f50},{id:'checker',name:'Lilac checker',price:45,a:0xdccdf2,b:0xbba6df}];
export interface Decor{coins:number;owned:string[];placed:Record<string,{x:number;y:number}>;wall:string;floor:string}
export const freshDecor=()=>({owned:['pink','oak'],placed:{} as Decor['placed'],wall:'pink',floor:'oak'});
export function buy<S extends Decor>(s:S,id:string):S{
 const it=[...ITEMS,...WALLS,...FLOORS].find(i=>i.id===id);
 return!it||s.owned.includes(id)||s.coins<it.price?s:{...s,coins:s.coins-it.price,owned:[...s.owned,id]};
}
export function place<S extends Decor>(s:S,id:string,x:number,y:number):S{
 const i=ITEMS.find(i=>i.id===id);if(!i||!s.owned.includes(id))return s;
 const snap=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,Math.round(v/4)*4));
 const[lo,hi]=i.zone==='wall'?[i.h/2,126-i.h/2]:[132-i.h/2,200-i.h/2];
 return{...s,placed:{...s.placed,[id]:{x:snap(x,i.w/2,320-i.w/2),y:snap(y,lo,hi)}}};
}
export function store<S extends Decor>(s:S,id:string):S{const placed={...s.placed};delete placed[id];return{...s,placed}}
