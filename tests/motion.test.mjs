import test from 'node:test';
import assert from 'node:assert/strict';
import {rules, land, move, runner, sample, tram, windows, gauge, gaugeKey, measure} from '../reference/sim.mjs';
import takes from '../starter/takes.json' with {type:'json'};

// An independent table of measured centre marks, with no call to the running game's oscillator.
const marks = [32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,
               48,47,46,45,44,43,42,41,40,39,38,37,36,35,34,33];
test('T02 空手与载物的每一步都符合离散抛物线', () => {
  for (const loaded of [false, true]) {
    const speed = loaded ? 8 : 12;
    const frames = sample({phase: 5, loaded, half: 6});
    assert.equal(frames.length, speed * 2 + 1);
    frames.forEach(({ x, y }, n) => {
      assert.equal(x, 3 * n);
      assert.equal(y, n * n / 2 - speed * n);
    });
    assert.equal(frames.at(-1).floor, loaded ? 'tram' : 'end');
    assert.equal(frames.at(-1).x, loaded ? 48 : 72);
  }
});
test('T02A 上升、水平离开、向下穿过多层、左闭右开', () => {
  const floor = { l: 64, r: 88, y: 0 };
  const lower = { l: 64, r: 88, y: 4 };
  assert.equal(land([floor], 66, 1, -3), null);
  assert.equal(land([floor], 66, 0, 2), null);
  assert.equal(land([lower,floor], 64, -1, 7), floor);
  assert.equal(land([floor], 87.999, -1, 0), floor);
  assert.equal(land([floor], 88, -1, 0), null);
  const p = runner(0,0,1,true);
  for (let k = 0; k < 16; k++) {
    const info = move(p, rules.gauge, k+5, {axis: 1, jump: true}, 6);
    assert.equal(info.jumped, k === 0);
    assert.equal(p.y, (k+1)**2 / 2 - 8*(k+1));
  }
  assert.equal(p.floor, 'tram');
});
test('T03 第 16 步判车、跟车 11 步和相邻相位的失手', () => {
  const g = gauge(5, true, 6);
  gaugeKey(g, 'run');
  for (let i = 0; i < 16; i++) measure(g);
  assert.equal(g.state, 'held');
  assert.deepEqual([g.phase, g.p.x, g.p.floor, marks[g.phase]], [21,48,'tram',43]);
  gaugeKey(g, 'ride');
  for (let i = 0; i < 11; i++) {
    measure(g);
    assert.equal(g.p.x, marks[g.phase] + 5);
  }
  assert.equal(g.p.x, 37);
  gaugeKey(g, 'later');
  gaugeKey(g, 'run');
  for (let i = 0; i < 16; i++) measure(g);
  assert.deepEqual([g.base, g.p.x, marks[g.phase], g.p.floor], [6,48,42,null]);
  gaugeKey(g, 'ride');
  assert.equal(g.state, 'held');
  assert.equal(g.follow, 0);
});
test('T03A 枚举 4,800 种空手与载物、起跳相位、变向步和后续方向', () => {
  let cases = 0;
  for (const loaded of [true, false]) for (let k=0; k<32; k++) {
    for (let cut=0; cut<=24; cut++) for (const tail of [-1,0,1]) {
      const n = loaded ? 16 : 24;
      const straight = Math.min(n, cut);
      const x = (straight + (n-straight)*tail) * 3;
      const center = marks[(k+n) % marks.length];
      const expect = x <= 0 ? 'start' : x >= 64 && x < 88 ? 'end' :
        center-6 <= x && x < center+6 ? 'tram' : null;
      const frames = sample({ phase:k, loaded, half:6, pattern:i => i<=cut ? 1 : tail });
      const p = frames.at(-1);
      assert.deepEqual([frames.length-1,p.x,p.floor], [n,x,expect]);
      cases++;
    }
  }
  assert.equal(cases, 4800);
  console.log('landing oracle:', cases, 'independent checks');
});
test('T05 改动实际车面宽度、落点和相位，同时验证整周随车偏移', () => {
  assert.deepEqual(windows(6), [0,1,2,3,4,5,27,28,29,30,31]);
  assert.deepEqual(windows(4), [0,1,2,3,29,30,31]);
  for (let half=1; half<=9; half++) {
    assert.equal(windows(half).length, 2*half-1);
    for (const k of windows(half)) {
      const p = sample({phase:k,half}).at(-1);
      const dx = p.x - marks[p.phase];
      for (let i = 0; i < 96; i++) {
        const action = move(p, rules.gauge, k+16+i, {}, half);
        const platform = tram(rules.gauge, action.phase, half);
        assert.equal(p.x - marks[action.phase], dx);
        assert.equal(platform.r - platform.l, 2*half);
      }
    }
  }
});
test('T05A 校准参数来源、非法值与各个外部用例', () => {
  assert.equal(gauge().half, rules.halfDeck);
  assert.equal(gauge().base, rules.gauge.phase);
  assert.throws(() => sample({phase: -1}));
  assert.throws(() => sample({phase: 32}));
  assert.throws(() => sample({phase: 2, half:0}));
  assert.throws(() => sample({phase: 2, pattern:()=>4}));
  for (const v of takes.gauge) {
    const g = gauge(v.phase, v.loaded, v.half);
    gaugeKey(g, 'run');
    for (let f=0;f<32;f++) measure(g);
    const n = v.loaded ? 16 : 24;
    assert.equal(g.frame, n);
    const goal = !v.loaded ? 'end' : (Math.abs(48-marks[(v.phase+n)%32]) < v.half ? 'tram' : null);
    assert.equal(g.p.floor, goal);
    if (v.follow) {
      gaugeKey(g, 'ride');
      for (let f=0;f<v.follow;f++) measure(g);
      assert.equal(g.p.x,37);
    }
  }
});
