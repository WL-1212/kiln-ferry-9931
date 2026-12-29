import { painter } from './paint.mjs';
import { Session, actionFor } from './session.mjs';
import { spoken } from './directions.mjs';
import { effects } from './sound.mjs';

const canvas=document.querySelector('#scene');
const controls=document.querySelector('#actions');
const voice=document.querySelector('#status');
const still=window.matchMedia('(prefers-reduced-motion: reduce)');
const session=new Session({ reduced:still.matches, effect:effects() });
const render=painter(canvas);
let topology='',spokenState='',dirty=true,last=-100,wasLive=false;
function fit() {
  const scale=Math.max(1,Math.min(2,canvas.clientWidth/1280*(window.devicePixelRatio||1)));
  const n=Math.round(scale*80);
  canvas.width=n*16;
  canvas.height=n*9;
  dirty=true;
}
function announce() {
  const s=session.game,g=session.g;
  const id=[session.paused,session.demo,s.state,s.index,s.p.loaded,s.p.floor,s.falls,s.started,s.steps===0,
    g?.base,g?.state,g?.p.loaded,g?.half,g?.follow===11].join('|');
  if(spokenState===id)return;
  spokenState=id;
  voice.textContent=spoken(s,g,session.paused,session.demo);
  canvas.setAttribute('aria-label',g?'窑口摆渡试跳尺':'窑口摆渡，'+s.course.name+'，'+(s.course.facing===1?'向右通行':'向左通行'));
}
function controlsFor(areas) {
  const token=areas.map(z=>z.id+z.label).join('/');
  if(token===topology)return;
  topology=token;
  const focus=document.activeElement?.dataset?.action;
  controls.replaceChildren();
  for(const a of areas) {
    const button=document.createElement('button');
    button.type='button';button.dataset.action=a.id;
    button.style.left=(100*a.x/1280)+'%';button.style.top=(100*a.y/720)+'%';
    button.style.width=(100*a.w/1280)+'%';button.style.height=(100*a.h/720)+'%';
    button.setAttribute('aria-label',a.label);
    button.textContent=a.label;
    button.title=a.label;
    button.onpointerenter=()=>{session.hover=a.id;dirty=true;};
    button.onpointerleave=()=>{session.hover='';dirty=true;};
    button.addEventListener('click',()=>{
      session.act(a.id);
      session.hover='';
      dirty=true;
      canvas.focus({preventScroll:true});
    });
    controls.append(button);
    if(focus===a.id)button.focus({preventScroll:true});
  }
}
function keyDown(event) {
  if(event.altKey||event.metaKey||event.ctrlKey||event.isComposing)return;
  if((event.code==='Enter'||event.code==='Space') && event.target instanceof HTMLButtonElement)return;
  if(!actionFor(event.code))return;
  event.preventDefault();
  if(event.repeat)return;
  if(event.target instanceof HTMLButtonElement)canvas.focus({preventScroll:true});
  session.press(event.code);
  dirty=true;
}
function drawNow(alpha=1) {
  render(session,session.seconds,alpha);
  controlsFor(session.areas);
  announce();
  document.querySelector('#boot')?.remove();
  dirty=false;
}
function animate(ms) {
  const s=session.game;
  const input=session.left||session.right||session.tap!==0||Object.keys(session.intents).length>0;
  const live=!session.paused && (session.g ? ['running','following'].includes(session.g.state)
    : ((s.started||input)&&['play','rescue'].includes(s.state))||(input&&s.state==='pass')||(session.demo&&s.state!=='complete'));
  const rate=session.paused?Infinity:live?1000/90:session.reduced?Infinity:1000/28;
  if(dirty||ms-last>=rate-.2) {
    if(!wasLive && live && ms-last>65)session.clock.clear();
    wasLive=live;
    const alpha=session.frame(ms);
    drawNow(alpha);
    last=ms;
  }
  requestAnimationFrame(animate);
}
function disengage() { session.cancel();drawNow(); }
window.addEventListener('blur',disengage);
document.addEventListener('visibilitychange',()=>{ if(document.hidden)disengage(); });
window.addEventListener('keydown',keyDown);
window.addEventListener('keyup',event=>{session.release(event.code);dirty=true;});
window.addEventListener('resize',fit);
still.addEventListener('change',event=>{session.reduced=event.matches;dirty=true;});
window.addEventListener('pageshow',()=>{session.clock.clear();dirty=true;});
fit();
// Paint even in an inactive tab. The first frame must not depend on an animation callback.
drawNow();
requestAnimationFrame(animate);
