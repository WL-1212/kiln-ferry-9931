import { TICK } from './sim.mjs';

// Replays are input, never state snapshots. Positions and outcomes still come from the game.
export function unpack(rows) {
  const result = [];
  for (const [duration, axis, action] of rows) {
    if (!Number.isInteger(duration) || duration < 1 || duration > 1000
        || ![-1,0,1].includes(axis) || ![undefined,'use','jump','next','recover','reset'].includes(action)) {
      throw new RangeError('损坏的操作片段');
    }
    for (let k = 0; k < duration; k++) {
      result.push(!k && action ? { axis, [action]: true } : { axis });
    }
  }
  return result;
}

export class Clock {
  constructor() { this.clear(); }
  clear() { this.last = null; this.fraction = 0; }
  // The fraction is purely for drawing the interval between two complete states.
  feed(ms, advance) {
    if (!Number.isFinite(ms)) throw new RangeError('时间戳须有限');
    if (this.last === null || ms < this.last) { this.last = ms; return this.fraction / TICK; }
    this.fraction += Math.min(250, ms - this.last);
    this.last = ms;
    while (this.fraction + 1e-8 >= TICK) {
      this.fraction = Math.max(0, this.fraction - TICK);
      if (advance() === false) { this.clear(); break; }
    }
    return this.fraction / TICK;
  }
}
