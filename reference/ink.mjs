// Small vector vocabulary shared by the landscapes, actors and type.
export const PI = Math.PI, TAU = PI*2;
export const base = '#112936';
export const cream = '#fff2cc';
export const gold = '#f7c56d';
export const brush = '"STKaiti","Kaiti SC","KaiTi","Songti SC","Noto Serif CJK SC",serif';
export const song = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
export const sans = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
export const number = '"SF Mono","Menlo","Consolas",monospace';
export const lerp = (a,b,t) => a+(b-a)*t;
export const clamp = (a,lo,hi) => Math.min(hi, Math.max(lo,a));
export function dice(seed) {
  let x=seed>>>0;
  return () => ((x=(Math.imul(x,1664525)+1013904223)>>>0) / 4294967296);
}
export function tint(a,b,p) {
  let s='#';
  for (let j=1;j<7;j+=2) {
    s+=Math.round(lerp(parseInt(a.slice(j,j+2),16),parseInt(b.slice(j,j+2),16),p)).toString(16).padStart(2,'0');
  }
  return s;
}
export function axis(c,x,y,sx=1,sy=sx,a=0) {
  c.save(); c.translate(x,y);
  if(a)c.rotate(a);
  c.scale(sx,sy);
}
export function ramp(c,y,y2,...cols) {
  const g=c.createLinearGradient(0,y,0,y2);
  cols.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(cols.length-1),v));
  return g;
}
export function flare(c,x,y,r,...cols) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));
  ellipse(c,x,y,r,r,g);
}
function draw(c,fill,stroke,w,p) {
  if(fill){ c.fillStyle=fill; p?c.fill(p):c.fill(); }
  if(stroke){
    c.strokeStyle=stroke;c.lineWidth=w||1;
    p?c.stroke(p):c.stroke();
  }
}
export function rect(c,x,y,w,h,fill,stroke=null,lw=1,r=0) {
  if(!stroke&&!r){c.fillStyle=fill;c.fillRect(x,y,w,h);return;}
  c.beginPath();
  if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
  draw(c,fill,stroke,lw);
}
export function ellipse(c,x,y,w,h,fill,stroke,lw,a=0) {
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);
  draw(c,fill,stroke,lw);
}
export function circle(c,x,y,r,fill,stroke,w) {ellipse(c,x,y,r,r,fill,stroke,w);}
export function line(c,x1,y1,x2,y2,col,w=1) {
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
}
export function chain(c,coords,fill,stroke,lw=1) {
  c.beginPath();
  c.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
  if(fill)c.closePath();
  draw(c,fill,stroke,lw);
}
const inkPaths = new Map();
export function path(c,d,fill,stroke,lw=1) {
  let p=inkPaths.get(d);
  if(!p) {
    p=new Path2D(d);
    if(inkPaths.size<1200)inkPaths.set(d,p);
  }
  draw(c,fill,stroke,lw,p);
}
export function word(c,str,x,y,size,color=cream,weight=600,align='left',font=sans,limit) {
  c.font=weight+' '+size+'px '+font;
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
  if(limit)c.fillText(str,x,y,limit);else c.fillText(str,x,y);
}
export function tileStar(c,x,y,r,fill,stroke,lw=1) {
  chain(c,[x-r,y,x-r*.26,y-r*.26,x,y-r,x+r*.26,y-r*.26,x+r,y,x+r*.26,y+r*.26,x,y+r,x-r*.26,y+r*.26],fill,stroke,lw);
}
export function diamond(c,x,y,r,fill,stroke,w) {
  chain(c,[x,y-r,x+r,y,x,y+r,x-r,y],fill,stroke,w);
}
export function ring(c,x,y,r,color,w=1) {circle(c,x,y,r,null,color,w);}
export function pad(n,w=2) {return String(n).padStart(w,'0');}
export function surface(width,height,zoom=1) {
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(width*zoom);canvas.height=Math.round(height*zoom);
  const c=canvas.getContext('2d');
  c.lineJoin='round';c.lineCap='round';c.scale(zoom,zoom);
  return c;
}
