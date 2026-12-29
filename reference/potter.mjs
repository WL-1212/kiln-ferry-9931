// All local coordinates in this sheet use the soles at (0, 0).
import {PI, axis, ellipse, flare, ramp, line, rect, circle, path, tileStar} from './ink.mjs';
const dark='#112936', edge='#1b2636', rust='#b63b26';

export function vessel(c,x,y,scale=1,kind='bud',rim=true) {
  axis(c,x,y,scale);
  if(rim)flare(c,0,-11,36,'#ffefd3bd','#ffd66f00');
  rect(c,-9,-6,18,6,'#fff2d8',edge,1.85,2);
  rect(c,-8,-3.2,16,1.8,'#d38957');
  path(c,'M-21 -22 Q-18 -6 -7 -4 Q0 -2 7 -4 Q18 -6 21 -22 Z',ramp(c,-22,-3,'#fffef2','#ffebdb','#f0ab9e','#a65052'),edge,2.25);
  path(c,'M-20 -20 Q-7 -10 17 -16 Q16 -6 1 -6 Q-12 -6 -15 -12Z','#fff4e7');
  path(c,'M-18 -16 Q-2 -9 18 -16',null,'#317281',1.2);
  if(kind==='wave') {
    path(c,'M-12 -14 Q-10 -7 -3 -12 Q0 -15 3 -10 Q6 -8 13 -14 Q9 -5 0 -6 Q-9 -7 -12 -14Z','#29798a');
    path(c,'M-10 -10 Q-3 -12 -2 -9 Q-1 -8 1 -10 Q5 -12 9 -10',null,'#f9cd76',1.1);
  } else {
    path(c,'M-11 -8 Q-1 -16 9 -9 M1 -12 L7 -15',null,'#933b46',1.15);
    for(const [px,py] of [[-5,-11],[3,-13],[7,-9],[0,-9]]) {
      circle(c,px,py,2.2,'#e96459');
      circle(c,px,py,.9,'#ffc369');
    }
  }
  ellipse(c,0,-22,21,5,'#fff5e1',edge,2);
  ellipse(c,0,-22.4,17.4,3.15,'#e8a99d','#d69a52',1.1);
  path(c,'M-16 -21 Q-5 -24 14 -22 Q5 -18 -16 -21Z','#ffe7d2');
  path(c,'M-18 -19 L-15 -14',null,'#fff',2.5);
  c.restore();
}
function boot(c,x,y,turn) {
  axis(c,x,y,1,1,turn);
  path(c,'M-6 -1 L-5 14 Q2 18 7 13 L6 0Z','#255068',edge,2.6);
  rect(c,-5,8,11,5,'#edd6a4',dark,1);
  path(c,'M-6 13 L3 13 Q12 13 11 19 L-5 19 Q-7 17 -6 13Z',edge,edge,1.8);
  line(c,-5,18,10,18,'#e9b56e',2.1);
  c.restore();
}
function forearm(c,near,lift,move,vy) {
  const sign=near?-1:1;
  const u=lift?(near?10:32):sign*(12+move*.88);
  const v=lift?-28:vy-(near?0:4);
  const start=near?-10:9;
  const fill=near?'#45938d':'#276364';
  c.lineCap='round';
  line(c,start,-33,u,v,edge,13);
  line(c,start,-33,u,v,fill,8.8);
  line(c,start,-34,u,v-2,near?'#99e3bd':'#53aea0',2);
  circle(c,u,v,6,edge);
  circle(c,u+.4,v-.45,4,'#ffb974');
  circle(c,u+1.1,v-2,2.2,'#ffdf99');
}
function scarf(c,t,travel,lift) {
  const fan=Math.sin(t*4.3)*3.3;
  axis(c,-8,-41,1+travel*.23,1,Math.sin(t*3.8)*.06+(lift?.22:0));
  path(c,'M-1 5 Q-14 5 -24 11 Q-34 18 -50 9 L-45 6 L-53 0 Q-42 4 -33 1 Q-17 -9 -2 -3Z','#981f26',edge,2.7);
  path(c,'M-3 2 Q-23 1 -26 7 Q-39 13 -48 8 Q-37 8 -30 3 Q-12 -8 -5 -3Z','#fa512c');
  line(c,-29,4,-38,7,'#ffaf46',1.5);
  c.restore();
  axis(c,-15,-36,1,1,fan*.066);
  path(c,'M0 -4 Q-6 16 -21 21 L-20 15 L-28 17 Q-18 6 -16 -2Z','#ee5428',edge,2.2);
  path(c,'M-21 14 Q-14 8 -9 -1',null,'#ffa23c',2);
  c.restore();
}
function head(c,t,up,quiet) {
  axis(c,0,0,1,1,up);
  // Hair knot, latch, two folded tails and a white clay bead.
  path(c,'M-18 -69 Q-35 -74 -26 -84 Q-19 -95 -6 -86 Q2 -80 -7 -69Z','#132939',edge,2.8);
  path(c,'M-26 -82 Q-19 -91 -11 -84 Q-21 -83 -25 -76Z','#476377');
  path(c,'M-24 -76 Q-20 -80 -10 -76 L-8 -70 L-18 -67Z','#ed5e2a',edge,2);
  line(c,-18,-78,-13,-72,'#ffb340',2.5);
  line(c,-31,-73,-9,-77,'#ffd772',2);
  circle(c,-30,-73,3.1,'#fef4cf',edge,1.2);
  path(c,'M-21 -49 Q-29 -72 -9 -78 C11 -85 28 -73 23 -54 Q28 -42 10 -37 Q-14 -34 -21 -49Z','#122834',edge,2.8);
  path(c,'M-20 -65 C-17 -79 6 -82 14 -73 Q-3 -75 -15 -59Z','#375367');
  path(c,'M-1 -73 Q6 -81 18 -69 Q8 -70 6 -66Z','#4e6774');
  // Face and ear, looking in the direction of travel.
  path(c,'M-13 -56 Q-5 -75 16 -68 Q21 -65 22 -56 L24 -53 Q24 -42 12 -40 Q-10 -37 -14 -49Z',ramp(c,-69,-39,'#f2a161','#ffcc86','#ffdfad'),edge,2.25);
  ellipse(c,-13,-52,6.6,6,'#fbab68',edge,2);
  path(c,'M-16 -52 Q-12 -55 -11 -50',null,'#ce6139',1.7);
  circle(c,-15,-45,2.4,'#ffd96c',edge,1.25);
  path(c,'M-19 -60 Q-14 -72 12 -71 Q15 -65 7 -61 L7 -65 Q2 -59 -5 -58 L-6 -50 L-11 -48 L-14 -57Z','#172d3b');
  path(c,'M-22 -63 Q0 -77 24 -69 L26 -65 Q5 -72 -18 -58Z','#ef5c2d',edge,1.7);
  path(c,'M-20 -64 Q-3 -75 21 -70',null,'#ffb947',2.1);
  circle(c,13,-69,3.5,'#ffd270',edge,1.1);
  ellipse(c,2,-48,4.8,2.1,'#f2895d');
  ellipse(c,20,-49,2.9,1.7,'#ef8a5d');
  const blink=quiet && ((t%3.8)<.106);
  for(const [x,y,sz]of [[6,-55,1],[18,-55.5,.83]]){
    if(blink)line(c,x-2.5,y+1,x+2.5,y+1,edge,2.5);
    else{
      ellipse(c,x,y,2.6*sz,4.2*sz,'#202737');
      circle(c,x+.75,y-1.6,1.05,'#fff4ce');
    }
  }
  path(c,'M2 -61 L8 -61.3 M16 -61.5 L20 -62',null,edge,1.65);
  path(c,'M9 -46 Q12 -43.4 15 -46.6',null,'#87352e',1.5);
  c.restore();
}
export function potter(c,x,y,p,t,pattern='bud',scale=1,compress=0) {
  const air=!p.floor, walk=!air && p.stride>0, swing=walk? Math.sin(t*16):0;
  const hop=air?0:Math.abs(swing)*2.35 + Math.sin(t*3.5)*.9;
  const lean=air?.075:walk?.095:0;
  const lift=air && p.vy<0;
  axis(c,x,y,p.face*scale*(1+compress*.05),scale*(1-compress*.08),lean*p.face);
  scarf(c,t,walk||air?1:0,lift);
  boot(c,7,-20,air?-.84:-swing*.9-.05);
  boot(c,-7,-20,air?.78:swing*.9+.1);
  axis(c,0,-hop);
  forearm(c,false,p.loaded,swing*12,air?-42:-21);
  path(c,'M-12 -38 L8 -41 Q17 -36 13 -24 L16 -17 Q4 -10 -17 -17 L-14 -24Z',ramp(c,-38,-15,'#a2f5c1','#43b19a','#317181'),edge,2.6);
  path(c,'M-3 -37 L9 -19 M8 -36 L-2 -22',null,'#ffde8b',2.8);
  rect(c,-15,-25,30,6,'#bb472c',edge,1.8,1.5);
  rect(c,0,-25,7,6,'#f9cd67',edge,1.2,1);
  path(c,'M-14 -22 L-7 -23 L-6 -12 L-17 -12Z','#885232',edge,2);
  line(c,-15,-19,-9,-20,'#ffcb71',1.4);
  rect(c,-15,-42,29,9,'#fb6533',edge,1.9,4);
  path(c,'M-10 -38 Q3 -32 12 -39',null,'#ffb43a',1.9);
  head(c,t,air?(lift?-.10:.12):swing*.031,!air);
  if(p.loaded) vessel(c,23,-27,.69,pattern,false);
  forearm(c,true,p.loaded,swing*12,air?-35:-21);
  c.restore();
  c.restore();
}
export function carryingMark(c,x,y,pattern,t) {
  axis(c,x,y+Math.sin(t*3)*2);
  circle(c,0,0,16,'#173945','#ffcd66',2.2);
  path(c,'M-4 15 L0 20 L4 15Z','#ffcd66');
  vessel(c,0,6,.5,pattern,false);
  tileStar(c,11,-11,4,'#fff6c6');
  c.restore();
}
