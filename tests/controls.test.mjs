import test from 'node:test';
import assert from 'node:assert/strict';
import { Session,actionFor } from '../reference/session.mjs';
import { geometry, highlight, guidance, spoken, measureReport } from '../reference/directions.mjs';
import { startGame, step, gauge, gaugeKey, measure, rules } from '../reference/sim.mjs';
import { unpack } from '../reference/time.mjs';
import takes from '../starter/takes.json' with {type:'json'};
const give=(v,code)=>{v.press(code);v.release(code);};
const loop=(v,n)=>{for(let k=0;k<n;k++)v.tick();};
test('T01 关键帧的交互区域、脚底、车沿及两个尺寸的安全区',()=>{
  let a=startGame();
  let carried=0;
  for(const cmd of unpack(takes.clean)){
    const z=geometry(a);
    for(const [w,h] of [[1280,720],[1024,768]]) {
      const scale=Math.min(w/1280,h/720),off=(h-720*scale)/2;
      const x=z.body.x*scale, y=z.body.y*scale+off;
      assert.ok(x>=0 && x<w && y<=off+550*scale && y>off+135*scale);
      assert.ok(z.car.x>0 && z.car.x+z.car.w<=1280 && z.car.y<550);
      if(a.state==='play' && a.p.floor){
        const m=highlight(a,guidance(a));
        assert.ok(m.x-m.w/2>0 && m.x+m.w/2<1280);
        assert.ok(m.y+m.h<z.body.y-100 && m.y>120);
      }
    }
    if(a.p.loaded)carried++;
    step(a,cmd);
  }
  assert.ok(carried>180);
  assert.equal(a.state,'complete');
});
test('T01A 试跳尺改半宽会收窄显示尺寸，不改变中心和静台',()=>{
  const a=geometry(gauge(5,true,6)), b=geometry(gauge(5,true,4));
  assert.ok(Math.abs(a.car.w-91.2)<1e-7 && Math.abs(b.car.w-60.8)<1e-7);
  assert.equal(a.car.cx,b.car.cx);
  assert.deepEqual(a.zone,b.zone);
  assert.ok(a.car.x<b.car.x && a.car.x+a.car.w>b.car.x+b.car.w);
});
test('T06 试跳尺按键、读数、随车和返回后主线不变',()=>{
  const v=new Session();
  give(v,'ArrowRight');loop(v,1);
  const saved=JSON.stringify(v.game);
  give(v,'KeyC');
  assert.equal(v.g.half,rules.halfDeck);
  if(v.g.half===4)give(v,'KeyH');
  v.press('ArrowRight');give(v,'Space');loop(v,16);
  assert.deepEqual([v.g.frame,v.g.p.x,v.g.p.floor],[16,48,'tram']);
  v.release('ArrowRight');give(v,'KeyN');loop(v,11);
  assert.equal(v.g.p.x,37);
  assert.match(spoken(v.game,v.g,false,false),/随车 11 步/);
  give(v,'BracketRight');give(v,'Space');loop(v,16);
  assert.equal(v.g.p.floor,null);
  assert.match(measureReport(v.g).line,/右沿不计/);
  give(v,'BracketLeft');give(v,'KeyE');give(v,'Space');loop(v,24);
  assert.deepEqual([v.g.p.x,v.g.p.floor],[72,'end']);
  give(v,'KeyH');give(v,'KeyE');give(v,'Space');loop(v,16);
  assert.equal(v.g.p.floor,null);
  give(v,'KeyC');
  assert.equal(v.g,null);
  assert.equal(JSON.stringify(v.game),saved);
});
test('T06A 焦点丢失松键，暂停冻结，示范不冒充玩家成绩',()=>{
  const audio=[];
  const v=new Session({effect:s=>audio.push(s)});
  give(v,'KeyM');
  v.press('ArrowRight');v.press('Space');loop(v,8);
  assert.deepEqual(audio,['on','jump']);
  v.cancel();
  assert.equal(v.paused,true);
  assert.ok(!v.right && !v.jump);
  const spot=JSON.stringify(v.game);
  loop(v,23);assert.equal(JSON.stringify(v.game),spot);
  give(v,'Escape');
  give(v,'KeyV');loop(v,330);
  assert.equal(v.game.count,2);
  assert.equal(v.game.steps,257);
  assert.equal(v.demo,true);
  give(v,'KeyV');
  assert.equal(JSON.stringify(v.game),spot);
  give(v,'KeyR');assert.equal(v.game.steps,0);
  assert.equal(v.game.count,0);
  assert.equal(v.game.phase,rules.courses[0].phase);
  give(v,'KeyM');assert.deepEqual(audio,['on','jump','off']);
  assert.equal(actionFor('ShiftLeft'),null);
});
test('T06B 独立使用键位从开局到终局，长按不产生二段跳',()=>{
  const v=new Session();
  for(const [n,dir,act]of takes.clean){
    const x=dir===1?'KeyD':dir===-1?'KeyA':null;
    if(x)v.press(x);
    const k=({use:'KeyE',jump:'Space',next:'Enter'})[act];
    if(k)v.press(k);
    for(let i=0;i<n;i++){
      if(k)v.press(k);
      v.tick();
    }
    if(k)v.release(k);if(x)v.release(x);
  }
  assert.equal(v.game.state,'complete');
  assert.equal(v.game.falls,0);
  assert.equal(v.game.steps,257);
  assert.equal(v.game.count,2);
  const one=new Session();
  for(const [n,dir,act]of takes.clean){
    const h=act==='jump'?'KeyF':dir===1?'ArrowRight':dir===-1?'ArrowLeft':null;
    if(h)one.press(h);
    if(act==='use')give(one,'KeyE');
    if(act==='next')give(one,'Enter');
    loop(one,n);
    if(h)one.release(h);
  }
  assert.deepEqual(one.game,v.game);
  console.log('held F and separate direction + jump: identical final state');
});
