// 窑口摆渡。一个逻辑步 = 50 ms。屏幕坐标、声音和渲染时刻均不参与碰撞。
import spec from '../starter/route.json' with { type: 'json' };

export const rules = spec;
export const TICK = rules.stepMs;
const wrap = k => ((k % rules.cycle) + rules.cycle) % rules.cycle;
const bound = (x, a, b) => Math.max(a, Math.min(b, x));
export function deckCenter(course, phase) {
  const k = wrap(phase);
  return course.anchor + course.facing * (rules.near + Math.min(k, rules.cycle - k));
}
function checkHalf(value) {
  if (!Number.isSafeInteger(value) || value < 1 || value > 9) throw new RangeError('车半宽取 1 到 9 的整数');
  return value;
}
export function tram(course, phase, half = rules.halfDeck) {
  const center = deckCenter(course, phase);
  return { id: 'tram', l: center - checkHalf(half), r: center + half, y: 0, center };
}
export const on = (floor, x) => floor.l <= x && x < floor.r;
export function land(floors, x, y0, y1) {
  // 屏幕向下为正。不能从下方或水平方向吸附。多层穿越时取最先踩到的一层。
  let best = null;
  for (const f of floors) {
    if (y0 < f.y && y1 >= f.y && on(f, x) && (!best || f.y < best.y)) best = f;
  }
  return best;
}
export function runner(x, y, face, loaded = false) {
  return { x, y, face, vy: 0, floor: 'start', loaded, air: 0, stride: 0 };
}
function direction(d = 0) {
  if (d !== -1 && d !== 0 && d !== 1) throw new RangeError('无效方向');
  return d;
}
// Mutable foot state. phase is the phase BEFORE the input. The platform advances even on takeoff.
export function move(p, course, phase, input, half = rules.halfDeck) {
  const axis = direction(input.axis);
  const target = tram(course, phase + 1, half);
  let jumped = false, hit = null, walking = false;
  if (axis) p.face = axis;
  if (p.floor && input.jump) {
    p.floor = null;
    p.vy = -(p.loaded ? rules.loadedSpeed : rules.emptySpeed);
    p.air = 0;
    jumped = true;
  }
  if (p.floor) {
    // A low lip at the ends is a guard rail. Jumping bypasses it. Feet stay in deck coordinates.
    const f = p.floor === 'tram' ? target : course.floors.find(f => f.id === p.floor);
    if (p.floor === 'tram') p.x += target.center - deckCenter(course, phase);
    const from = p.x;
    p.x = bound(p.x + axis * rules.stride, f.l, f.r - 1);
    walking = p.x !== from;
  } else {
    const y0 = p.y;
    p.x += axis * rules.stride;
    const y1 = y0 + p.vy + rules.gravity * 0.5;
    p.vy += rules.gravity;
    p.air++;
    p.y = y1;
    hit = land([...course.floors, target], p.x, y0, y1);
    if (hit) {
      p.y = hit.y;
      p.floor = hit.id;
      p.vy = 0;
    }
  }
  if (course.id !== 'gauge') p.x = bound(p.x, ...rules.world);
  p.stride = walking ? p.stride + 1 : 0;
  return { phase: wrap(phase + 1), jumped, hit: hit?.id ?? null, walking };
}
export function sample({ phase, loaded = true, half = rules.halfDeck, course = rules.gauge, start = course.start, pattern = () => course.facing }) {
  if (!Number.isInteger(phase) || phase < 0 || phase >= rules.cycle || typeof loaded !== 'boolean') {
    throw new RangeError('无效的相位或载物状态');
  }
  const player = runner(start, 0, course.facing, loaded);
  const frames = [{ phase, ...player }];
  for (let n = 1; n <= 2 * rules.emptySpeed; n++) {
    ({ phase } = move(player, course, phase, { axis: pattern(n), jump: n === 1 }, half));
    frames.push({ phase, ...player });
    if (player.floor || player.y >= 0) break;
  }
  return frames;
}
export function windows(half = rules.halfDeck) {
  return Array.from({ length: rules.cycle }, (_, phase) => phase)
    .filter(phase => sample({ phase, half }).at(-1).floor === 'tram');
}
export function forecast(s, axis = s.course.facing) {
  // A passive cue. It samples the same single-step kernel, never changes the actor or the clock.
  const p = { ...s.p };
  let k = s.phase;
  if (!p.floor) return null;
  for (let n = 1; n <= 31; n++) {
    const z = move(p, s.course, k, { axis, jump: n === 1 }, s.half);
    k = z.phase;
    if (z.hit) return { n, x: p.x, y: p.y, floor: z.hit };
    if (p.y > rules.killY) break;
  }
  return null;
}
function spawn(index) {
  const c = rules.courses[index];
  const cup = c.cargo ? { x: c.cargo.x, floor: 'start' } : null;
  const p = runner(c.start, c.floors[0].y, c.facing);
  return { course: c, p, cup, phase: c.phase, index };
}
function capture(s, mark) {
  const { x, y, floor, loaded } = s.p;
  const f = s.course.floors.find(t => t.id === floor);
  if (!f) throw new Error('只能在静台记录检查点');
  s.saved = { x: mark ? f.mark : x, y, floor, loaded, cup: s.cup && { ...s.cup } };
}
export function startGame(half = rules.halfDeck) {
  const s = { ...spawn(0), half: checkHalf(half), state: 'play', steps: 0, falls: 0,
    count: 0, timeout: 0, notice: '', ttl: 0, events: [], started: false, lastHit: null };
  capture(s, false);
  return s;
}
function note(s, name, ttl = 32) {
  s.notice = name;
  s.ttl = ttl;
  s.events.push(name);
}
function restore(s) {
  const a = s.saved;
  s.p = { ...runner(a.x, a.y, s.course.facing, a.loaded), floor: a.floor };
  s.cup = a.cup && { ...a.cup };
  s.phase = s.course.phase;
  s.state = 'play';
  s.lastHit = null;
  s.timeout = 0;
  note(s, 'restore', 23);
}
function advance(s) {
  Object.assign(s, spawn(s.index + 1));
  s.state = 'play';
  s.lastHit = null;
  s.notice = '';
  s.ttl = 0;
  s.started = false;
  capture(s, false);
  s.events.push('arrival');
}
export function canLift(s) {
  return !!s.cup && s.p.floor === s.cup.floor && Math.abs(s.p.x - s.cup.x) <= rules.reach;
}
function changeLoad(s) {
  if (!s.course.cargo) return note(s, 'training');
  if (!s.p.floor || s.p.floor === 'tram') return note(s, 'stoneOnly');
  if (s.p.loaded) {
    s.cup = { x: s.p.x, floor: s.p.floor };
    s.p.loaded = false;
    capture(s, false);
    note(s, 'down');
  } else if (canLift(s)) {
    s.cup = null;
    s.p.loaded = true;
    capture(s, false);
    note(s, 'lift');
  } else note(s, 'tooFar');
}
export function step(s, input = {}) {
  s.events = [];
  if (input.reset) {
    Object.assign(s, startGame(s.half));
    s.events.push('reset');
    return s;
  }
  if (s.state === 'complete') return s;
  if (s.state === 'pass') {
    if (input.next || input.use || input.jump) advance(s);
    return s;
  }
  if (input.recover) {
    restore(s);
    return s;
  }
  if (s.state === 'rescue') {
    if (--s.timeout === 0) restore(s);
    return s;
  }
  const axis = direction(input.axis);
  if (!s.started && !(input.use || input.jump || axis || input.next)) return s;
  s.started = true;
  s.steps++;
  if (s.ttl > 0 && --s.ttl === 0) s.notice = '';
  if (input.use) changeLoad(s);
  const prev = s.p.floor;
  const z = move(s.p, s.course, s.phase, input, s.half);
  s.phase = z.phase;
  if (z.jumped) s.events.push('jump');
  if (z.hit) {
    s.lastHit = { n: s.steps, phase: s.phase, x: s.p.x, y: s.p.y, floor: z.hit };
    s.events.push(z.hit === 'tram' ? 'board' : 'land');
    if (s.p.loaded && z.hit !== 'tram' && s.saved.floor !== z.hit) {
      capture(s, true);
      note(s, 'checkpoint', 23);
    }
  }
  if (s.p.y > rules.killY) {
    if (s.index !== 0) s.falls++;
    s.state = 'rescue';
    s.timeout = rules.rescueTicks;
    note(s, s.index ? 'miss' : 'net', rules.rescueTicks);
  } else if (s.p.floor === 'end' && s.course.facing * (s.p.x - s.course.depot) >= 0) {
    if (s.index === 0 || (s.p.loaded && s.count === s.index - 1)) {
      s.count = s.index;
      s.p.loaded = false;
      s.p.stride = 0;
      s.cup = null;
      s.state = s.index === 2 ? 'complete' : 'pass';
      note(s, s.index ? 'receive' : 'learnt');
    } else if (prev !== 'end' || s.notice !== 'noCup') {
      note(s, 'noCup');
    }
  }
  return s;
}
// Frictionless laboratory. The trace stops on the exact crossing step, even on a miss.
export function gauge(phase = rules.gauge.phase, loaded = true, half = rules.halfDeck) {
  const frames = sample({ phase, loaded, half });
  return { course: rules.gauge, p: { ...frames[0] }, base: phase, phase, frames, half,
    frame: 0, follow: 0, state: 'ready' };
}
export function measure(g) {
  if (g.state === 'running') {
    const { phase, ...p } = g.frames[++g.frame];
    g.phase = phase;
    g.p = p;
    if (g.frame === g.frames.length - 1) g.state = 'held';
  } else if (g.state === 'following') {
    g.phase = move(g.p, g.course, g.phase, {}, g.half).phase;
    if (++g.follow === 11) g.state = 'held';
  }
  return g;
}
export function gaugeKey(g, key) {
  const { base, p, half, state } = g;
  if (key === 'run') {
    Object.assign(g, gauge(base, p.loaded, half));
    g.state = 'running';
  } else if (key === 'ride' && state === 'held' && p.floor === 'tram' && !g.follow) {
    g.state = 'following';
  } else if (key === 'width') Object.assign(g, gauge(base, p.loaded, half === 4 ? 6 : 4));
  else if (key === 'load') Object.assign(g, gauge(base, !p.loaded, half));
  else if (key === 'earlier' || key === 'later') {
    Object.assign(g, gauge(wrap(base + (key === 'later' ? 1 : -1)), p.loaded, half));
  }
  return g;
}
