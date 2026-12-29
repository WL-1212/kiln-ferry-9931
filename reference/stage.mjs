import { TAU, PI, axis, dice, ellipse, flare, ramp, line, rect, chain, circle, path, word, brush, diamond, tileStar, clamp } from './ink.mjs';
import { roof } from './valley.mjs';
import { deckCenter, tram } from './sim.mjs';

export const X = (course,x) => course.id==='gauge' ? 374 + x*7.6 : x*5;
export const Y = y => 482 + y*3.55;
export const scaleAt = c => X(c,1)-X(c,0);
export const port = c => c.id==='gauge' ? null : [X(c,c.depot),Y(c.floors.at(-1).y)];
const ink='#102836', ochre='#d58b44',shine='#ffe296',teal='#3a8e87';
export function span(course,phase,half) {
  const d=tram(course,phase,half);
  return {x:X(course,d.l),w:X(course,d.r)-X(course,d.l),cx:X(course,d.center),y:Y(d.y)};
}
function earthenware(c,x,y,k,aqua=false) {
  axis(c,x,y,k);
  const mid=aqua?'#49918d':'#c26138', lit=aqua?'#98debb':'#ef9750', shade=aqua?'#173b4a':'#6f3341';
  path(c,'M-16 0 C-45 -21 -51 -55 -18 -64 Q-10 -68 -13 -76 L13 -76 Q10 -68 18 -64 C51 -55 45 -21 16 0Z',ramp(c,-67,0,lit,mid,shade),ink,3);
  path(c,'M-31 -28 C-16 -4 19 -23 32 -50 Q48 -34 17 -2 H-14Z',shade+'8b');
  rect(c,-17,-80,34,7,mid,ink,2.4,2);
  line(c,-15,-79,11,-79,lit,1.4);
  path(c,'M-35 -48 Q-1 -36 35 -48 M-36 -40 Q3 -28 36 -40',null,lit,2);
  path(c,'M-28 -51 Q-27 -60 -12 -64',null,shine,3);
  c.restore();
}
function fern(c,x,y,k,tone='#3d9a83') {
  axis(c,x,y,k);
  for(let j=-3;j<=3;j++){
    axis(c,0,0,.87+Math.cos(j)*.15,1-.06*Math.abs(j),j*.39);
    path(c,'M0 0 Q-9 -12 1 -25 Q5 -16 0 0Z',j%2?ink:tone);
    path(c,'M0 -3 Q-2 -9 0 -21',null,'#95b679',.8);
    c.restore();
  }
  c.restore();
}
function cutaway(c,f,course,rng) {
  const x=Math.round(clamp(X(course,f.l),-30,1310)),end=Math.round(clamp(X(course,f.r),-30,1310)),y=Y(f.y);
  const w=end-x;
  axis(c,x,y);
  rect(c,0,0,w,362,ramp(c,0,220,'#194659','#1a3040','#091c2f'));
  c.save(); c.beginPath();c.rect(0,0,w,345);c.clip();
  for(let j=0;j<9;j++){
    for(let k=-1;k<=w/57;k++){
      const rx=k*57+(j%2?28:0),ry=32+j*23;
      const m=['#294052','#23384b','#263548','#2c4050','#233442'][Math.floor(rng()*5)];
      rect(c,rx,ry,54.6,21,m,null,0,2);
      line(c,rx+3,ry+1,rx+42,ry+1,'#445665');
      line(c,rx+3,ry+2,rx+3,ry+7,'#425767');
    }
  }
  const bays=Math.max(1,Math.floor(w/164));
  for(let j=0;j<bays;j++) {
    const cx=(j+.5)*w/bays;
    axis(c,cx,153,Math.min(1,w/180),1);
    path(c,'M-69 65 V-37 A69 68 0 0 1 69 -37 V65Z','#0b1a2b','#0d1d2c',4);
    for(let a=0;a<13;a++) {
      axis(c,0,-37,1,1,PI*(a+.5)/13-PI/2);
      path(c,'M-6 -54 L-8 -68 H8 L6 -54Z',a%2?'#405466':'#34485a',ink,1.2);
      line(c,-6,-67,6,-67,'#68817e',1); c.restore();
    }
    path(c,'M-48 65 V-36 A48 47 0 0 1 48 -36 V65Z',ramp(c,-87,32,'#131628','#672338','#c14927','#ffab31'));
    for(let q=-3;q<=3;q++) {
      const x=q*13, h=12+rng()*39;
      rect(c,x-4,-h,8,h,'#ff792d',null,0,2.5);
    }
    flare(c,0,-23,60,'#ff81247f','#ff712500');
    rect(c,-48,-34,96,6,ink);
    for(let q=-2;q<=2;q++) rect(c,q*17-2,-63,5,128,ink);
    c.restore();
  }
  for(const v of [14,w-14]){
    rect(c,v-10,32,20,235,'#0b202e');
    rect(c,v-5,32,11,231,'#365165');
    line(c,v-4,36,v-4,223,'#749087',2);
    for(let k=54;k<230;k+=54){rect(c,v-9,k,19,8,'#ae6740',ink,1.5,1.5);line(c,v-7,k+1,v+3,k+1,'#efb45c',2);}
  }
  c.restore();
  // Tile caps are exactly tangent to the landing plane.
  rect(c,0,0,w,35,'#0e2735',ink,3.5,2);
  const cells=Math.ceil(w/41);
  const dx=w/cells;
  for(let j=0;j<cells;j++) {
    const u=j*dx;
    rect(c,u+.5,.8,dx-1,21,ramp(c,1,22,'#bcf5c5','#63c7ad','#269897','#145161'),ink,1.25,1.6);
    rect(c,u+3,7,dx-5,7,'#2f8c89',null,0,3);
    path(c,'M'+(u+4)+' 4 h'+(dx-10),null,'#f2ffd2',1.3);
    line(c,u+2,8,u+2,16,'#a1d7b6',1.5);
    diamond(c,u+dx/2,14,4.8,'#98d4a2');
    diamond(c,u+dx/2,14,2,'#1d5261');
  }
  rect(c,1,24,w-2,4,'#31636c');
  line(c,0,29,w,29,ochre,2);
  line(c,0,31,w,31,ink,1.5);
  for(const l of [0,w-12]){
    rect(c,l,0,12,31,'#c98947',ink,1.3,1.5);
    rect(c,l+1,1,9,4,shine);
    circle(c,l+6,12,2.8,ink);
    circle(c,l+6,11.4,1.9,'#ffc76b');
  }
  c.restore();
}
export function lantern(c,x,y,k,angle=0) {
  axis(c,x,y,k,k,angle);
  line(c,0,0,0,23,ink,2.6);
  circle(c,0,16,4,ochre,ink,1.5);
  flare(c,0,47,66,'#ffbd4995','#ed531000');
  rect(c,-18,22,36,50,ramp(c,20,72,'#cd2921','#ff6926','#ffc642','#b51f1e'),ink,3,15);
  for(let i=-2;i<=2;i++){
    c.beginPath();c.moveTo(i*4,24);c.quadraticCurveTo(i*10,46,i*4,70);
    c.lineWidth=1.4;c.strokeStyle='#a72d26ac';c.stroke();
  }
  for(let u of [22,67]){
    rect(c,-12,u,24,6,'#5c3531',ink,2,2);
    rect(c,-10,u,20,2,'#ffa948');
  }
  path(c,'M-3 72 H3 L6 96 H-6Z','#df4524',ink,1.5);
  circle(c,0,77,3.7,'#faca69',ink,1.5);
  diamond(c,0,46,8,'#ffec91','#b23720',1.2);
  c.restore();
}
function gateway(c,x,y,course) {
  const k=course.id==='school'?1:.88;
  axis(c,x,y,k);
  rect(c,-58,-138,116,137,'#142c39');
  rect(c,-47,-114,94,114,ramp(c,-116,1,'#462936','#b84529','#ffc957'));
  for(const i of [-34,-17,0,17,34])rect(c,i-2,-108,4,94,'#6e3033');
  for(const i of [-98,-84,-70,-57,-42])rect(c,-46,i,92,4,'#6e3033');
  rect(c,-57,-30,114,29,'#663638',ink,2);
  rect(c,-62,-32,124,6,'#e29a56',ink,2);
  for(const xx of [-53,53]){
    rect(c,xx-9,-139,18,139,'#88352b',ink,3,3);
    rect(c,xx-7,-122,4,111,'#e65d31');
    rect(c,xx-9,-118,18,12,'#d99b42',ink,2);
    rect(c,xx-13,-11,26,10,'#627775',ink,2);
    circle(c,xx,-112,2,shine);
  }
  rect(c,-75,-139,150,14,'#a7442b',ink,3);
  rect(c,-74,-132,149,3,ochre);
  roof(c,0,-135,169,42,'#0d2839','#286567','#81b99f');
  rect(c,-34,-147,68,32,ink,'#edb55e',2,5);
  word(c,course.id==='school'?'试窑':'交盏',0,-129,21,shine,700,'center',brush);
  for(let xx of [-69,69]) lantern(c,xx,-128,.61,xx*.001);
  rect(c,-43,-22,86,6,'#a7512f',ink,1);
  c.restore();
}
function stalk(c,x,y,k,angle,col) {
  axis(c,x,y,k,k,angle);
  for(let i=0;i<6;i++){
    const h=i*55;
    rect(c,-4,-h-55,8,54,col,null,0,3);
    rect(c,-6,-h-55,12,3,col,null,0,1);
    if(i%2===0){
      path(c,'M4 -'+(h+18)+'q28 -20 61 -26',null,col,1.8);
      for(let u=0;u<5;u++){
        axis(c,16+u*10,-h-26-u*4,1,1,(u%2?1.12:.27));
        path(c,'M0 0 Q18 -7 42 5 Q19 0 0 0Z',col);c.restore();
      }
    }
  }
  c.restore();
}
export function foreground(c,course) {
  const rng=dice(8742);
  const flip=course.facing;
  axis(c,flip===1?0:1280,0,flip,1);
  for(const [x,y,s,a] of [[1,480,1.15,.1],[45,480,.93,.08],[-22,480,1.32,.23],[70,480,.57,-.06]])stalk(c,x,y,s,a,'#173444');
  // Tensioned cord and paper flags at the outer edges.
  path(c,'M-40 99 Q125 244 339 99 L354 87 Q397 42 421 -4',null,'#203845',3.5);
  for(let j=0;j<9;j++) {
    const t=(j+1)*.091, x=-40+330*t+49*t*t, y=99+290*t*(1-t);
    axis(c,x,y,1,1,Math.atan2(290-580*t,330+98*t));
    const hue=['#dc502e','#f2bb67','#478281'][j%3];
    path(c,'M-11 1 H11 L8 31 L1 25 L-9 34 Z',hue,ink,1.3);
    diamond(c,0,12,4,'#ffefd0');c.restore();
  }
  earthenware(c,31,480,.9,true);
  if(course.id==='school'||course.id==='gauge'){
    earthenware(c,95,481,1.14);
    earthenware(c,148,479,.65,true);
    for(let u=0;u<6;u++)fern(c,184+rng()*59,483,.64+rng()*.76);
  }
  circle(c,339,99,4,ink);circle(c,339,99,2,shine);
  c.restore();
  if(course.id!=='gauge') gateway(c,...port(course),course);
  for(const f of course.floors) {
    const a=X(course,f.l), b=X(course,f.r), y=Y(f.y);
    cutaway(c,f,course,rng);
    if(f.id!=='step' && b-a>150) {
      for(let j=0;j<3;j++){
        const left = a<4;
        const x=left ? a+17+j*20 : b-18-j*21;
        fern(c,x,y+5,.56+rng()*1.07);
      }
    }
  }
  if(course.id==='school') {
    for(let i=0;i<8;i++)fern(c,800+i*20,487,rng()*.82+.31);
  }
  // The mechanical rails are below the landing surface. Only the cart supports the player.
  const a=X(course,deckCenter(course,0)), b=X(course,deckCenter(course,16));
  const left=Math.min(a,b)-26, right=Math.max(a,b)+26;
  line(c,left-35,Y(0)+51,right+35,Y(0)+51,ink,9);
  line(c,left-35,Y(0)+48,right+35,Y(0)+48,'#94694b',2.5);
  for(let v of [left,right]){
    circle(c,v,Y(0)+51,11,ochre,ink,3);
    circle(c,v,Y(0)+51,4,ink);
    rect(c,v-6,Y(0)+60,12,145,ink);
  }
  for(let j=0;j<17;j++){
    const x=a+(b-a)*j/16;
    line(c,x,Y(0)+48,x,Y(0)+(j%4?51:55),j%4?'#c39155':shine,j%4?1.2:2);
  }
}
export function deck(c,course,center,half,phase,bright) {
  const w=span(course,phase,half).w;
  const y=Y(0);
  axis(c,center,y);
  if(bright)flare(c,0,8,w*1.05,'#fdea838c','#ffb94900');
  rect(c,-w*.3,15,w*.6,28,'#a4432c',ink,3,4);
  rect(c,-w*.18,13,w*.36,29,'#633a36',ink,1.7);
  rect(c,-w*.4,35,w*.8,8,ochre,ink,2,2);
  for(const s of [-1,1]) {
    const x=s*w*.25;
    axis(c,x,40,1,1,center*.067);
    circle(c,0,0,8,'#d47841',ink,2.6);
    line(c,-6,0,6,0,ink,2);line(c,0,-6,0,6,ink,2);
    circle(c,0,0,2.6,shine,ink,1);
    c.restore();
  }
  rect(c,-w/2,0,w,23,'#dd7229',ink,3,2);
  rect(c,-w/2,0,w,6,bright?'#fffac1':'#ffe396');
  rect(c,-w/2+3,7,w-6,10,'#763f28',ink,1.5,1.5);
  for(let j=1;j<10;j++){
    const x=-w/2+w*j/10;
    line(c,x,8,x,j%5===0?16:12,shine,1.5);
  }
  for(let x of [-w/2,w/2]) {
    rect(c,x-4,-2,8,25,'#f0ae48',ink,1.7,2);
    circle(c,x,1,5,shine,ink,2.25);
    circle(c,x,0,1.7,'#fffbd7');
  }
  c.restore();
}
function pit(c, a,b, y,t,rng) {
  const w=b-a;
  if(w<6)return;
  axis(c,a,y);
  c.beginPath();c.rect(0,-32,w,300);c.clip();
  rect(c,0,-32,w,300,ramp(c,-30,170,'#a3362800','#8c2c2a','#ff6a20','#ffbe23'));
  for(let layer=0;layer<3;layer++) for(let j=-1;j<=w/22;j++) {
    const x=j*22+rng()*6;
    const high=46+50*rng()+16*Math.sin(t*(3+rng())+j*.59)+7*layer;
    const dx=9*Math.sin(t*2.9+j*.7);
    axis(c,x+dx,153+layer*27,.62+rng()*.68,high/78,.09*Math.sin(j*3.4+2.6*t));
    path(c,'M-26 9 Q-27 -23 -7 -45 Q5 -57 -2 -89 Q24 -67 18 -32 Q29 -41 28 -50 Q47 -18 26 7Z',['#ec5120bd','#ff952e','#ffdb4e'][layer]);
    c.restore();
  }
  c.restore();
}
export function fires(c,course,t) {
  const rng=dice(71098);
  let at=0;
  for(const f of course.floors) {
    const end=clamp(X(course,f.l),0,1280);
    pit(c,at,end,482,t,rng);
    at=clamp(X(course,f.r),0,1280);
  }
  pit(c,at,1280,482,t,rng);
}
export function motes(c,t,course) {
  const seed=dice(9269);
  for(let i=0;i<63;i++){
    const u=seed()*1280, z=seed(), h=100+seed()*210;
    const a=(z+t*(.13+seed()*.17))%1;
    const x=u+Math.sin(t+u)*12, y=648-h*a;
    if(y<492&&course.floors.some(f=>x>X(course,f.l)&&x<X(course,f.r)))continue;
    c.globalAlpha=.9*Math.sin(PI*a);
    if(i%11===0)tileStar(c,x,y,4,'#ffe591');
    else ellipse(c,x,y,1,1.2+seed()*2.1,'#ffcf59',null,0,Math.sin(i+t)*.62);
  }
  c.globalAlpha=1;
}
export function signal(c,course,t) {
  const [x,y]=port(course);
  const k=course.id==='school'?1:.88;
  axis(c,x,y,k);
  for(let j=0;j<3;j++){
    const cy=-187-9*j+Math.sin(t*3)*3;
    path(c,'M-8 '+cy+' l8 5 8 -5',null,'#fff4b8',3.5);
  }
  c.restore();
}
export function frameEdges(c,course) {
  const rng=dice(2247);
  rect(c,0,551,1280,176,ramp(c,551,720,'#10243300',[.32,'#0a1b2b20'],[.6,'#0a1b2be8'],'#091c25'));
  for(let j=0;j<22;j++){
    const x=rng()*174;
    fern(c,x,665,1+rng()*1.8,'#102635');
    fern(c,1280-x,671,1+rng()*1.75,'#132838');
  }
  for(let dir of [-1,1]) {
    axis(c,dir<0?1280:0,0,dir,1);
    path(c,'M-8 172 Q39 70 191 -9 H-8Z','#0c2234df');
    path(c,'M-8 199 Q18 96 131 35 L175 -8 H-8Z','#102439');
    for(let i=0;i<18;i++) {
      const x=rng()*157, y=107-x*.66+rng()*38;
      axis(c,x,y,1,1,rng());
      path(c,'M-9 -6 Q13 -11 39 6 Q18 10 -9 -6Z',i%2?'#10283a':'#163747');
      c.restore();
    }
    c.restore();
  }
}
