import { rules, forecast, canLift, sample, deckCenter } from './sim.mjs';
import { X,Y,span } from './stage.mjs';
import { clamp, pad } from './ink.mjs';

export function subtitle(s) {
  if (s.state==='complete') return '两盏送达';
  if (s.state==='pass') return s.index===0 ? '试跳成功' : '头盏入柜';
  return ['试火台','东窑 · 桃花盏','西窑 · 浪花盏'][s.index];
}
const glyph = dir => dir>0?'→':'←';
const arrows = dir => dir>0?'向右':'向左';
const allHints = new Map();
function limit(s) {
  const f = s.course.floors.find(v=>v.id===s.p.floor);
  return s.course.facing>0 ? f.r-1 : f.l;
}
function lamps(s) {
  const key=s.course.id+'/'+s.half;
  if(!allHints.has(key)) {
    const list=Array.from({length:rules.cycle},(_,phase)=>
      sample({phase,course:s.course,start:s.course.anchor,half:s.half}).at(-1).floor==='tram');
    allHints.set(key,list);
  }
  return allHints.get(key);
}
export function guidance(s) {
  if (s.state==='rescue') return {line:s.index ? '失足，回到检查点' : '安全网接住了，再试一次', rescue:true};
  if (s.state!=='play'||!s.p.floor) return null;
  const sign=s.course.facing, key=glyph(sign), walk=arrows(sign);
  if (s.notice==='stoneOnly' && s.p.floor==='tram') return {line:'在青釉台上才能取放瓷盏'};
  if (!s.index) {
    if (s.p.floor==='end') return {line:walk+'走进试窑',key};
    if (s.p.x<70) return {line:walk+'走到铜边',key};
    return {line:'按住方向，再按空格跳',key,hot:true};
  }
  if (!s.p.loaded) {
    if (canLift(s)) return {line:'捧起'+s.course.cargo.name,key:'E',hot:true};
    if (s.cup?.floor!==s.p.floor) return {line:'回到瓷盏旁',key:'X'};
    return {line:'靠近'+s.course.cargo.name,key:glyph(s.cup.x-s.p.x)};
  }
  if (s.p.floor==='end')return {line:walk+'进门交盏',key};
  if (s.p.floor==='tram') return {line:'按住方向，按空格上岸',key,hot:true};
  if(s.p.x!==limit(s))return {line:walk+'走到底，铜边会挡住你',key};
  if (s.p.x===s.course.anchor) {
    const ticks=lamps(s);
    const hot=ticks[s.phase];
    return {line:hot?'亮了！现在按空格':'按住方向，等金灯亮',key,hot,ticks};
  }
  return {line:'按住方向，再按空格跳',key,hot:!!forecast(s)};
}
export function measureReport(g) {
  const phase=g.phase, cx=deckCenter(g.course,phase), stop=g.frames.at(-1);
  const label=({start:'起点',tram:'落车',end:'静台'})[stop.floor]||'落空';
  let line='按空格试跳，自动保持右移';
  if (g.state==='running')line='测量中，向右每步前进 3';
  if (g.state==='following')line='松开方向，跟车中';
  if (g.state==='held') {
    line=label+'  ·  ';
    if(g.follow)line+='随车 11 步，偏移 '+(g.p.x-cx);
    else if(stop.floor==='tram')line+='按 N 原地随车 11 步';
    else if(!stop.floor && g.p.x===cx+g.half)line+='脚在车右沿，右沿不计';
    else if(!stop.floor)line+='脚在台面范围之外';
    else line+='已到青釉台';
  }
  return {phase,cx,label,line};
}
export function report(s) {
  return subtitle(s)+'，'+(s.p.loaded?'手持瓷盏':'空手')+'，已送达 '+s.count+'/2，'+s.steps+' 步，跌落 '+s.falls+' 次';
}
export function spoken(game,g,paused,demo) {
  if(paused)return '已暂停。按 Esc 继续。游戏中按 C 进出试跳尺，按 V 进出示范。';
  if(g) {
    const z=measureReport(g);
    return '试跳尺，起跳相位 '+g.base+'，'+(g.p.loaded?'载物':'空手')+'，半宽 '+g.half+'。'+z.line+'。脚 x '+g.p.x+'，车心 '+z.cx;
  }
  let v=report(game);
  if(demo)return '示范回放，'+v+'。按 V 返回原进度';
  const h=guidance(game);
  if(h)v+='。'+(h.key?h.key+' ':'')+h.line;
  if(game.state==='pass')v+='。按回车进入下一段';
  if(game.state==='complete')v+='。按 R 重来';
  return v;
}
export function highlight(s,h) {
  if(!h||h.rescue)return null;
  const px=X(s.course,s.p.x),py=Y(s.p.y);
  const width=h.ticks?275:Math.max(162,Math.min(290,80+h.line.length*18));
  const tall=h.ticks?72:50;
  const x=clamp(px,24+width/2,1256-width/2);
  const y=py-(s.p.loaded?155:119)-tall;
  return {x,y,w:width,h:tall,point:clamp(px-x,-width/2+18,width/2-18)};
}
export function geometry(s) {
  const pet=s.p;
  const car=span(s.course,s.phase,s.half);
  const body={x:X(s.course,pet.x),y:Y(pet.y)};
  return {car,body,zone:s.course.floors.map(f=>[X(s.course,f.l),X(s.course,f.r),Y(f.y)]),
    radius:s.half,phaseLabel:pad(s.phase)};
}
