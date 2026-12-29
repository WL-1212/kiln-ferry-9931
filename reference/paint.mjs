import { axis, line, ellipse, circle, rect, word, path, diamond, flare, ramp, clamp, lerp, surface, gold, cream, base, number, tileStar, dice } from './ink.mjs';
import { valley, flight } from './valley.mjs';
import { X, Y, scaleAt, span, fires, foreground, frameEdges, deck, signal, lantern, motes } from './stage.mjs';
import { potter, carryingMark, vessel } from './potter.mjs';
import { deckCenter } from './sim.mjs';
import { guidance } from './directions.mjs';
import { overlays } from './inlay.mjs';

export function pose(s) {
  return { course:s.course.id, x:s.p.x, y:s.p.y, center:deckCenter(s.course,s.phase), state:s.state };
}
function fixedLayer(z,fn) {
  const ctx=surface(1280,720,z);
  fn(ctx);
  return ctx.canvas;
}
function light(c,course,t) {
  const d=course.facing;
  axis(c,d===1?0:1280,0,d,1);
  lantern(c,40,147,.93,.06*Math.sin(t*2.1));
  c.restore();
}
function landing(c,a,x,y,t,impact) {
  if(impact<=0)return;
  for(let j=-3;j<=3;j++) {
    if(!j)continue;
    const vx=(20+j*12)*(1-impact)*Math.sign(j);
    const px=x+Math.sign(j)*(16+Math.abs(vx));
    const py=y-11*Math.sin(impact*3.14)-Math.abs(j)*2;
    if(a.p.floor==='tram')tileStar(c,px,py,impact*5,'#ffdf7f');
    else ellipse(c,px,py,impact*7,impact*2.8,'#fff0baad');
  }
}
function marks(c,a,t) {
  const here=a.course.anchor;
  const d=a.course.facing;
  const hint=guidance(a);
  const cue=hint?.ticks;
  const good=cue&&hint.hot;
  const next=a.course.floors.find(f=>f.id===a.p.floor);
  if(!next || next.id==='end')return good;
  const x=d>0?X(a.course,next.r)-8:X(a.course,next.l)+8;
  const y=Y(next.y);
  const color=good?'#ffeb7d':'#ffe69b';
  if(good)flare(c,x,y+3,45,'#ffc254ae','#ed7a3300');
  for(let j=0;j<3;j++) {
    const u=x-d*(26+j*15);
    axis(c,u,y+11,d,1);
    path(c,'M-3 -5 L3 0 L-3 5',null,base,4);
    path(c,'M-3 -5 L3 0 L-3 5',null,color,2.3);
    c.restore();
  }
  if(cue) {
    const pos=X(a.course,here)+d*68;
    line(c,x,y+20,pos,y+36,base,6);
    line(c,x,y+20,pos,y+36,'#b47a4b',2);
    line(c,pos,y+36,pos,y-17,base,6);
    line(c,pos,y+32,pos,y-17,'#c1925a',2);
    circle(c,pos,y-18,9,good?'#fff36b':'#415262',base,3);
    if (good)flare(c,pos,y-18,24,'#ffdf49b4','#ffba4600');
  }
  return good;
}
function trace(c,s) {
  const k=s.course,y=Y(0);
  const limit=s.state==='ready'?0:s.frame;
  for(let n=1;n<=limit;n++) {
    const p=s.frames[n];
    const x=X(k,p.x),y0=Y(p.y);
    if(n%4===0||n===limit)circle(c,x,y0,4,'#ffe188',base,1.8);
    else circle(c,x,y0,2.8,'#fbefba',base,1.4);
  }
  for(const x of [0,32,48,64,88]) {
    const px=X(k,x);
    rect(c,px-19,y+60,38,24,'#0b2834',null,0,4);
    line(c,px,y+37,px,y+61,'#f7cd80',1.2);
    word(c,''+x,px,y+72,15,gold,700,'center',number);
  }
  const x=X(k,s.p.x),py=Y(s.p.y);
  line(c,x,py,x,y+23,cream,1.5);
  circle(c,x,py,4,'#f34830','#fff6d3',1.6);
}
function cargo(c,a,t) {
  const {floor,x}=a.cup;
  const f=a.course.floors.find(z=>z.id===floor);
  const ax=X(a.course,x), ay=Y(f.y);
  const h=ay-9+2.5*Math.sin(t*3.8);
  ellipse(c,ax,ay-1,20,4,'#11142175');
  flare(c,ax,h-22,54,'#ffe2adbc','#ffe8a000');
  vessel(c,ax,h,1.05,a.course.cargo.pattern);
  for(let j=0;j<3;j++){
    const r=Math.sin(t*4+j*1.5);
    tileStar(c,ax+[22,-19,9][j],h-42+j*5+r*3,3+r*1.6,'#fff7bc');
  }
}
function fiber(seed=7759) {
  const c=surface(224,224);
  const data=c.createImageData(224,224), rand=dice(seed);
  for(let i=0;i<data.data.length;i+=4) {
    const a=rand()>.55?252:15;
    data.data.set([a,a,a,Math.floor(10*rand())],i);
  }
  c.putImageData(data,0,0);
  return c.canvas;
}
export function painter(canvas) {
  const c=canvas.getContext('2d',{alpha:false});
  const grain=c.createPattern(fiber(),'repeat');
  let backdrop,stonework,edges,cached='',zoom=0;
  function scene(k,z) {
    if(cached===k.id && zoom===z)return;
    const rate=Math.min(1.5,Math.max(1,z));
    backdrop=fixedLayer(rate,b=>valley(b,k.light));
    stonework=fixedLayer(rate,b=>foreground(b,k));
    edges=fixedLayer(rate,b=>frameEdges(b,k));
    cached=k.id;zoom=z;
  }
  return function draw(v, seconds=0, alpha=1) {
    const a=v.g||v.game, k=a.course, z=canvas.width/1280;
    scene(k,z);
    const p=a.p, t=v.reduced?1.5:seconds;
    const previous=v.prev?.course===k.id?v.prev:null;
    const curr=pose(a);
    const from=previous&&previous.state===curr.state&&!v.paused&&Math.abs(previous.x-p.x)<=5 ? previous : curr;
    const cx=lerp(from.center,curr.center,alpha), px=lerp(from.x,curr.x,alpha),py=lerp(from.y,curr.y,alpha);
    const x=X(k,px),y=Y(py);
    c.setTransform(z,0,0,canvas.height/720,0,0);
    c.lineJoin='round'; c.lineCap='round';
    c.drawImage(backdrop,0,0,1280,720);
    flight(c,k.light,t);fires(c,k,t);
    c.drawImage(stonework,0,0,1280,720);
    light(c,k,t);
    if(!v.g) signal(c,k,t);
    const lit=!v.g&&a.state==='play'&&marks(c,a,t);
    deck(c,k,X(k,cx),a.half,a.phase,lit||p.floor==='tram');
    if(a.cup) cargo(c,a,t);
    const stamp=a.course.cargo?.pattern||'bud';
    if(p.floor)ellipse(c,x,y-1,20,3,'#051e28a8');
    const hit=v.reduced?0:Math.max(0,1-(seconds-(v.touched??-10))/.23);
    if(a.state!=='rescue'){
      potter(c,x,y,p,t,stamp,1,hit);
      if(p.loaded)carryingMark(c,x,y-116,stamp,t);
      landing(c,a,x,y,t,hit);
    }
    if(v.g)trace(c,v.g);
    motes(c,t,k);
    c.drawImage(edges,0,0,1280,720);
    rect(c,0,0,1280,720,grain);
    overlays(c,v);
  };
}
