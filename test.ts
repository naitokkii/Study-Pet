import assert from 'assert';import {fresh,start,toggle,finish,remaining} from './src/logic';
let t=start(25,'Math',false,0);t=toggle(t,5*6e4);assert.equal(remaining(t,1e9),20*6e4);
assert.equal(finish({...fresh(),timer:t},1e9).xp,10);
const r=finish({...fresh(),timer:toggle(t,1e9)},2e9);assert.equal(r.coins,25);assert.equal(finish(r,3e9).coins,25);
assert.equal(finish({...fresh(),timer:start(5,'x',true,0)},1e9).xp,0);console.log('timer tests pass')
import {freshCare,care,duo,decay,studied,stage} from './src/care';
const c=freshCare(0);assert.equal(decay(c,1000*36e5).needs.fox.food,10);
assert.equal(care(care(care(c,'fox','food'),'fox','food'),'fox','food').petXp.fox,5);
const d=duo(c,1e6);assert.equal(d.friendship,3);assert.equal(duo(d,1e6+1).friendship,3);
assert.equal(studied(c,50,0).treasures.length,3);assert.equal(studied(c,50,0).digMins,5);assert.equal(stage(450),2);console.log('pet tests pass')
import {freshDecor,buy,place,store} from './src/decor';
let q={...freshDecor(),coins:25};q=buy(q,'lamp');assert.equal(q.coins,5);assert.equal(buy(q,'lamp').coins,5);assert.equal(buy(q,'tower'),q);
q=place(q,'lamp',999,0);assert.deepEqual(q.placed.lamp,{x:310,y:120});assert.equal(store(q,'lamp').placed.lamp,undefined);console.log('shop tests pass')
import {track,claim,freshProgress} from './src/goals';
const b:any={...fresh(),...freshCare(0),...freshDecor(),...freshProgress()},T=Date.UTC(2026,11,27,12);
const k:any={...b,history:[{at:T,subject:'a',mins:25}]};const u=track(b,k,T);assert.deepEqual(u.unlocked,['first']);assert.equal(u.coins,15);assert.equal(track(u,u,T).coins,15);
const c1=claim(u,'focus',T);assert.equal(c1.coins,25);assert.equal(claim(c1,'focus',T).coins,25);
const a:any={...b,tasks:[{id:1,title:'x',subject:'a',done:false}]},z:any={...a,tasks:[{...a.tasks[0],done:true}]};
const y=track(a,z,T);assert.equal(y.daily.tasks.length,1);assert.equal(track(a,{...z,daily:y.daily},T).daily.tasks.length,1);console.log('quest tests pass')
import {reward,freshArcade} from './src/arcade';
let m:any={...freshCare(0),...freshArcade(),coins:0};for(let i=0;i<5;i++)m=reward(m,99,T);assert.equal(m.coins,30);assert.equal(reward(m,5,T+864e5).coins,35);console.log('arcade tests pass')
