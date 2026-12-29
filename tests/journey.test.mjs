import test from 'node:test';
import assert from 'node:assert/strict';
import { startGame, step, forecast, canLift, rules } from '../reference/sim.mjs';
import { Clock, unpack } from '../reference/time.mjs';
import tape from '../starter/takes.json' with {type:'json'};

const input = unpack(tape.clean);
function run(inputs, state = startGame()) {
  for (const cmd of inputs) step(state, cmd);
  return state;
}
function cut(n) { return run(input.slice(0,n)); }
test('T04 一条连续输入依次通过试火、东窑和西窑。校对两件与重开', () => {
  const first = cut(46);
  assert.deepEqual([first.state,first.index,first.count,first.steps],['pass',0,0,46]);
  const east = cut(149);
  assert.deepEqual([east.state,east.index,east.count,east.steps,east.p.loaded],['pass',1,1,148,false]);
  for(let i=0;i<50;i++) step(east,{axis:1});
  assert.equal(east.count, 1);
  assert.equal(east.steps, 148);
  const west = run(input.slice(149), east);
  assert.deepEqual([west.state,west.index,west.count,west.steps,west.falls],['complete',2,2,257,0]);
  for (let i=0; i<50; i++) step(west,{axis:-1,use:true,jump:true,next:true});
  assert.deepEqual([west.state,west.count,west.steps],['complete',2,257]);
  step(west,{reset:true});
  const fresh=startGame();
  assert.deepEqual({...west,events:[]},fresh);
  console.log('clean route: cups 2, steps 257, falls 0');
});
test('T04A 陷落只算一次。安全教学、扣回检查点、手中杯和独立复位', () => {
  const trial=startGame();
  for (let i=0;i<27;i++) step(trial,{jump:i===0,axis:i<9?1:0});
  assert.equal(trial.state,'rescue');
  assert.equal(trial.falls,0);
  for(let i=0;i<rules.rescueTicks;i++)step(trial,{axis:1});
  assert.equal(trial.p.x,75);
  const a=run(unpack(tape.miss));
  assert.deepEqual([a.state,a.p.floor,a.p.x,a.p.loaded,a.falls,a.count,a.cup],['play','start',36,true,1,0,null]);
  for (let n=0;n<80;n++) step(a,{});
  assert.equal(a.falls,1);
  const cp=cut(129);
  assert.equal(cp.saved.floor,'step');
  for(let i=0;i<20;i++)step(cp,{jump:i===0,axis:i<4?1:0});
  assert.equal(cp.state,'rescue');
  assert.equal(cp.falls,1);
  step(cp,{recover:true});
  assert.deepEqual([cp.p.floor,cp.p.x,cp.p.loaded,cp.count,cp.phase],['step',174,true,0,0]);
  const west=cut(203);
  for(let i=0;i<20;i++)step(west,{jump:i===0,axis:i<5?-1:0});
  assert.equal(west.state,'rescue');
  for(let i=0;i<14;i++)step(west,{axis:-1,use:true});
  assert.deepEqual([west.p.floor,west.p.x,west.count,west.p.loaded,west.falls,west.phase],['step',144,1,true,1,11]);
  step(west,{reset:true});
  assert.deepEqual([west.count,west.falls,west.steps,west.phase],[0,0,0,0]);
});
test('T04B 空柜、不在手边、放下、重复拾取、随车与空中防误放', () => {
  const a=cut(47);
  assert.equal(canLift(a),true);
  run(unpack([[12,1],[24,1,'jump'],[33,1,'jump']]),a);
  assert.equal(a.p.floor,'end');
  assert.equal(a.count,0);
  assert.equal(a.notice,'noCup');
  assert.equal(a.state,'play');
  assert.equal(canLift(a),false);
  step(a,{use:true});
  assert.equal(a.p.loaded,false);
  step(a,{recover:true});
  step(a,{use:true});
  assert.equal(a.p.loaded,true);
  step(a,{use:true});
  const spot=a.cup.x;
  assert.deepEqual(a.cup,{floor:'start',x:36});
  run(unpack([[7,1]]),a);
  assert.equal(canLift(a),false);
  step(a,{recover:true});
  assert.equal(a.cup.x,spot);
  assert.ok(canLift(a));
  step(a,{use:true});
  assert.equal(a.cup,null);
  const b=cut(89);
  step(b,{use:true,jump:true});
  assert.equal(b.p.loaded,true);
  run(input.slice(90,93),b);
  assert.equal(b.p.floor,'tram');
  step(b,{use:true});
  assert.equal(b.p.loaded,true);
  assert.equal(b.cup,null);
  assert.equal(b.notice,'stoneOnly');
});
test('T04C 20、30、60、90、120、144 Hz 和不规则刷新逐个落点、用步与交件一致', () => {
  const tests=[20,30,60,90,120,144].map(f=>[1000/f]).concat([[8,15,4,70,22,140,3]]);
  const outcomes=tests.map(schedule=>{
    let time=0,index=0,frame=0;
    const clock = new Clock(), a=startGame(), log=[];
    clock.feed(time,()=>{ throw new Error('未启动就前进'); });
    while(index<input.length && time<20000) {
      time+=schedule[(frame++)%schedule.length];
      const alpha=clock.feed(time,()=>{
        step(a, input[index++]);
        if (a.events.includes('board')||a.events.includes('land')||a.events.includes('receive')) {
          log.push([a.steps,a.p.floor,a.p.x,a.p.y,a.phase,a.count]);
        }
        return index<input.length;
      });
      assert.ok(alpha>=0 && alpha<1);
    }
    assert.equal(index,259);
    assert.equal(a.steps,257);
    assert.equal(a.state,'complete');
    return log;
  });
  for (const log of outcomes) assert.deepEqual(log,[
    [24,'end',147,0,24,0], [92,'tram',120,0,14,0], [119,'step',161,0,9,0],
    [143,'end',219,-10,1,0], [148,'end',234,-10,6,1], [173,'step',162,0,4,1],
    [217,'tram',96,0,16,1], [243,'end',66,-17,10,1], [257,'end',24,-17,24,2]
  ]);
  console.log('clock schedules:', outcomes.length, 'identical landing and delivery traces');
});
test('T04D 固定步不吞掉暂停后的第一键。重载和无效输入受限', () => {
  const clock=new Clock();
  let ticks=0;
  const touch=()=>{ticks++};
  clock.feed(5,touch);clock.feed(5045,touch);
  assert.equal(ticks,5);
  clock.clear();clock.feed(8000,touch);
  assert.equal(ticks,5);
  clock.feed(8050,touch);assert.equal(ticks,6);
  assert.throws(()=>unpack([[0,1,'jump']]));
  assert.throws(()=>unpack([[1,0,'skip']]));
  assert.throws(()=>step(startGame(),{axis:9}));
});
test('T04E 窄车仍可走通。双向 64 个相位只能在预告成功时登车', () => {
  const narrow=run(input,startGame(4));
  assert.equal(narrow.state,'complete');
  const result=[[],[]];
  for (const [j,at] of [59,181].entries()) {
    const ready=cut(at),d=ready.course.facing;
    for(let k=0;k<32;k++) {
      const a=structuredClone(ready);
      a.phase=k;
      const before=JSON.stringify(a);
      const tip=forecast(a);
      assert.equal(JSON.stringify(a),before);
      run(unpack([[16,d,'jump']]),a);
      assert.equal(tip?.floor??null, a.p.floor);
      if (a.p.floor==='tram') result[j].push(k);
    }
  }
  if(rules.halfDeck===4) {
    assert.deepEqual(result[0],[0,1,2,3,29,30,31]);
    assert.deepEqual(result[1],[0,1,2,3,4,28,29,30,31]);
  } else {
    assert.deepEqual(result[0],[0,1,2,3,4,5,27,28,29,30,31]);
    assert.deepEqual(result[1],[0,1,2,3,4,5,6,26,27,28,29,30,31]);
  }
  console.log('east / half',rules.halfDeck,'launch phases',result[0].join(','));
});
