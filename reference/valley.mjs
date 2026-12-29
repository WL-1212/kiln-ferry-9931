// The distance plates are painted once per crossing. The nearest roofline belongs to the playfield.
import {TAU, axis, dice, ellipse, flare, ramp, line, rect, chain, circle, path, tint, tileStar} from './ink.mjs';

const colors={
  apricot:{
    sky:['#17435b','#5d9696','#ecb879','#ffe59a','#ffbb69','#b45741'],
    sun:[723,222,84,'#fffbd0','#ffd67c'], glow:'#ffcb65', haze:'#ffdb91',
    clouds:['#fff4bf','#eeac6c'], hills:['#d08862','#c3795d','#93615a','#574556'],
    roofs:['#a36b58','#694351','#344456','#1a3442'],brick:['#ea9557','#c75e40','#953b33'],
    light:'#ffd784',rim:'#7ac4ad', steam:'#fff0bc', soot:'#423d52'
  },
  ember:{
    sky:['#293651','#71475d','#e47551','#ffba59','#ffcc77','#b34232'],
    sun:[526,282,113,'#fffbc4','#ffbe50'], glow:'#ff9c53', haze:'#ffbc76',
    clouds:['#ffe394','#fa8752'],hills:['#cf7956','#b95143','#8f4442','#5a3544'],
    roofs:['#ba5540','#793746','#513044','#202c3b'],brick:['#ff934a','#c34f32','#933330'],
    light:'#ffed8b',rim:'#6fab9d', steam:'#ffd78e',soot:'#49324c'
  },
  indigo:{
    sky:['#0d213f','#213964','#325586','#518c9e','#8eeee0','#6f6386'],
    sun:[641,180,78,'#ffffd0','#c1f8e8'],glow:'#8fdeda',haze:'#77d9ce',
    clouds:['#c1edd9','#74c6c9'],hills:['#5095a4','#41708d','#35466c','#253455'],
    roofs:['#416885','#354968','#182f50','#0e2038'],brick:['#b55b52','#75404c','#472b48'],
    light:'#ffb864',rim:'#5397b3',steam:'#85c8dc',soot:'#203555'
  }
};

function cloud(c,x,y,sx,sy,hi,lo) {
  axis(c,x,y,sx,sy);
  path(c,'M-162 0 Q-151 -5 -116 -6 L-62 -8 C-54 -27 -31 -22 -25 -20 C-16 -59 39 -65 54 -26 C80 -36 91 -27 93 -15 C121 -14 127 -12 152 -5 L103 -4 Q76 4 25 1 L-50 3Z',lo);
  path(c,'M-142 -3 L-55 -10 Q-48 -21 -30 -18 L-20 -14 C-27 -43 25 -67 48 -29 C38 -37 21 -42 12 -36 Q1 -29 9 -19 Q17 -11 24 -18 Q27 -23 19 -26 C34 -28 37 -13 25 -9 L91 -8 Q125 -7 132 -4 L-2 -4 Z',hi);
  path(c,'M42 -18 Q70 -40 90 -17 Q75 -26 66 -14 H107 L113 -11 H50 Q28 -11 42 -18Z',hi);
  line(c,-84,8,54,8,hi,1.5);line(c,64,8,78,8,hi,1.5); line(c,-12,14,124,14,hi);
  c.restore();
}
function pine(c,x,y,h,ink) {
  axis(c,x,y,h/36,h/36);
  path(c,'M-1 0 L-1 -6 L-10 -5 L-5 -12 L-10 -11 L-3 -21 L-7 -19 L0 -36 L7 -20 L4 -21 L9 -13 L4 -15 L11 -7 L5 -8 L7 -4 L1 -6 L2 0Z',ink);
  c.restore();
}
function ridge(c,rng,origin,peaks,col,top,haze,woods=false) {
  let edge=[], h=origin;
  for(let i=-10;i<=321;i++) {
    const x=i*4;
    let height=origin;
    for (const [mid,w,amp] of peaks) {
      height-=Math.pow(Math.max(0,1-Math.abs((mid-x)/w)),1.2)*amp;
    }
    h=h*.74+height*.26;
    const wind=3*Math.sin(x*.041)+1.9*Math.sin(x*.12)+rng()*3;
    edge.push([x,h+wind]);
  }
  chain(c,[-50,600,...edge.flat(),1320,600],ramp(c,top,origin+70,col,tint(col,haze,.58)));
  for(let j=2;j<edge.length-2;j++) {
    let [x,y]=edge[j];
    if(woods && rng()<.51)pine(c,x,y+3,3+rng()*14,col);
    if(rng()<.23){
      const length=4+rng()*55;
      chain(c,[x,y,x+5,y+1,x-18-length*.5,y+length],tint(col,haze,.21)+'4a');
    }
    if(edge[j+1][1]<y) line(c,x,y,x+4,edge[j+1][1],haze+'50',1);
  }
}
function layers(c,b,rng,mirror) {
  c.save();
  if(mirror) { c.translate(1280,0);c.scale(-1,1); }
  ridge(c,rng,355,[[120,365,192],[361,155,123],[488,123,78],[635,119,36],[856,198,115],[968,199,98],[1242,226,165]],b.hills[0],135,b.haze);
  for(let i=0;i<28;i++){
    const y=278+rng()*80;
    ellipse(c,1280*rng(),y,70+120*rng(),.6+2.5*rng(),b.haze+'68');
  }
  ridge(c,rng,386,[[-45,320,213],[226,230,126],[464,170,75],[705,116,30],[893,170,67],[1120,350,182],[1302,174,101]],b.hills[1],186,b.haze,true);
  ridge(c,rng,418,[[22,307,197],[216,169,79],[399,228,99],[572,161,39],[864,165,56],[1074,272,119],[1197,165,100]],b.hills[2],217,b.haze,true);
  c.restore();
}
function roof(c,x,y,width,rise,dark,mid,rim) {
  // Upturned ends and a row of glazed rain channels.
  axis(c,x,y,width/120,rise/24);
  path(c,'M-63 -17 Q-54 -8 -18 -24 Q0 -28 18 -24 Q54 -8 63 -17 L44 0 L-44 0Z',dark);
  path(c,'M-64 -18 Q-46 -8 -18 -24 L16 -24 Q48 -8 64 -18 Q58 -4 46 -3 L-46 -3 Q-60 -9 -64 -18Z',mid);
  for(let x=-45;x<=45;x+=5){
    line(c,x*.34,-24,x,-5-Math.abs(x)*.04,dark,1.1);
    ellipse(c,x,-5-Math.abs(x)*.04,2,1.8,rim);
  }
  path(c,'M-65 -19 Q-59 -3 -22 -5 H22 Q59 -3 65 -19',null,rim,1.6);
  path(c,'M-63 -18 Q-45 -10 -18 -24 L18 -24 Q45 -10 63 -18',null,rim,1.1);
  path(c,'M-26 -29 Q-24 -24 -13 -26 H13 Q24 -24 26 -29 L23 -23 H-23Z',dark);
  c.restore();
}
function building(c,x,floor,scale,stories,b,rng,depth=2) {
  const ink=b.roofs[depth], dark=b.roofs[depth+1], wall=tint(b.brick[depth],b.haze,(2-depth)*.12);
  axis(c,x,floor,scale);
  rect(c,-47,-65,94,84,ink);
  for(let n=0;n<stories;n++) {
    const w=82-8*n, y=-42-n*32;
    rect(c,-w/2,y,w,42,wall);
    rect(c,-w/2,y,w,10,dark);
    rect(c,-w/2,y,7,42,dark);
    rect(c,w/2-7,y,7,42,dark);
    for (let k=-2;k<=2;k++){
      const left=k*(w-12)/5-4;
      rect(c,left-1,y+12,11,19,dark);
      if(rng()>.42 || n===0) {
        rect(c,left+1,y+14,7,15,b.light);
        line(c,left+4.5,y+14,left+4.5,y+29,ink,1.4);
        line(c,left+1,y+21,left+8,y+21,ink,1.5);
      }
    }
    rect(c,-w*.54,y+32,w*1.08,5,dark);
    roof(c,0,y,w+33,n===stories-1?29:19,dark,ink,tint(b.rim,b.light,.25));
  }
  if(stories>1){
    line(c,0,-76-(stories-1)*32,0,-87-(stories-1)*32,dark,3);
    circle(c,0,-87-(stories-1)*32,2,b.light);
  }
  c.restore();
}
function smoke(c,x,y,s,plume) {
  axis(c,x,y,s);
  path(c,'M-8 0 C-19 -17 -8 -28 9 -34 C37 -44 28 -54 39 -67 Q54 -91 94 -90 C130 -91 92 -116 152 -131 Q197 -141 281 -123 Q210 -132 202 -102 C192 -64 130 -83 114 -59 C101 -36 64 -56 53 -31 C45 -16 11 -23 7 2Z',plume+'48');
  path(c,'M-4 -4 C-13 -41 52 -20 49 -59 C48 -78 71 -79 87 -79 C66 -76 51 -74 56 -51 Q57 -38 30 -29 Q8 -24 -4 -4',plume+'56');
  path(c,'M5 2 C-2 -21 47 -11 53 -37 C62 -70 111 -39 121 -69 Q112 -36 72 -48 C46 -48 64 -19 33 -15 Q12 -13 5 2',plume+'83');
  c.restore();
}
function stack(c,x,y,scale,b,sunSide=-1) {
  const dark=b.roofs[2], side=tint(b.hills[2],b.brick[1],.38);
  axis(c,x,y,sunSide*scale,scale);
  smoke(c,0,4,.96,b.steam);
  chain(c,[-18,0,17,0,26,163,-28,163],dark);
  chain(c,[-16,0,6,0,9,155,-24,155],side);
  chain(c,[-17,0,-10,0,-15,155,-25,155],b.brick[0]);
  for(let j=9;j<148;j+=7) {
    const w=17+j*.05;
    line(c,-w,j,w,j,dark,1.25);
    for(let k=-12+(j%2)*7;k<12;k+=13)line(c,k,j,k,j+6,dark,1);
    if(j%35===9) {rect(c,-w-2,j,2*w+4,4,dark);line(c,-w-2,j,-9,j,b.light,1.5);}
  }
  for(let j=-3;j<3;j++){
    rect(c,j*6,-6,5,8,dark);
    rect(c,j*6,-6,3,2,b.brick[0]);
  }
  rect(c,-21,-2,42,6,dark);
  rect(c,-21,-3,28,3,b.brick[0]);
  c.restore();
}
function oven(c,x,y,k,b,rng) {
  axis(c,x,y,k);
  const shade=b.roofs[3], terra=b.brick[1];
  path(c,'M-105 160 L-83 8 Q-74 -83 -14 -93 L14 -93 Q79 -76 87 8 L109 160Z',shade);
  path(c,'M-86 0 Q-72 -85 -15 -92 L13 -92 Q65 -53 47 4Z',b.brick[2]);
  c.save();
  const edge=new Path2D('M-85 -3 Q-66 -88 -14 -92 H15 Q54 -60 47 -3Z');
  c.clip(edge);
  rect(c,-86,-96,140,92,ramp(c,-94,0,b.brick[0],b.brick[1],b.brick[2]));
  for(let row=0;row<12;row++) {
    let y0=-92+row*8;
    for(let i=0;i<10;i++) {
      let x0=-105+i*18+9*(row%2);
      rect(c,x0,y0,17,7,rng()>.56?b.light+'22':shade+'33');
      line(c,x0,y0,x0+17,y0,shade+'8f');
    }
  }
  c.restore();
  path(c,'M-86 -2 Q-79 -72 -20 -92 L12 -92',null,b.light,2.3);
  path(c,'M-64 -57 Q0 -42 65 -57 M-82 -26 Q-20 -11 81 -23',null,shade,4);
  for(let x0 of [-42,-18,6,30]) {
    rect(c,x0,-66,7,19,shade,null,0,3);
    rect(c,x0+1,-60,5,10,b.light,null,0,3);
  }
  rect(c,-30,-98,60,12,shade);
  rect(c,-31,-98,52,5,terra);
  path(c,'M-78 135 V61 A64 64 0 0 1 50 61 V135 Z',b.brick[2],shade,6);
  path(c,'M-58 153 V63 A44 44 0 0 1 30 63 V153Z',ramp(c,20,94,'#531f34','#ee5425','#ffb333'),shade,9);
  for(let i=-1;i<=1;i++) {
    axis(c,-15+23*i,102,1);
    path(c,'M-13 0 Q-21 -20 7 -61 Q-4 -35 12 -26 Q20 -15 15 0Z','#ffdb69'); c.restore();
  }
  flare(c,-12,63,63,'#ffdb6aa0','#fe821f00');
  c.restore();
}
function village(c,b,rng,mirror) {
  c.save();
  if(mirror){c.translate(1280,0);c.scale(-1,1);}
  for(let i=0;i<37;i++){
    const x=i*36;
    const y=397+Math.sin(x*.014)*15+26*rng();
    if(i%6===0)stack(c,x,y-90,.51,b,i>18?1:-1);
    building(c,x,y,.4+rng()*.24,1+Math.floor(rng()*2),b,rng,0);
  }
  rect(c,0,239,1280,295,ramp(c,239,534,b.haze+'00',b.haze+'21',b.haze+'e2'));
  // A distant aqueduct between the two groups of workshops.
  const col=b.roofs[1];
  rect(c,320,403,770,9,col);
  rect(c,320,398,770,3,col);
  for(let i=0;i<10;i++) {
    const x=314+i*82;
    rect(c,x,391,3,17,col);
    axis(c,x,409);
    path(c,'M0 96V0 H82 V96 H73 V45 A32 32 0 0 0 9 45 V96Z',col);
    c.restore();
  }
  for(let i=0;i<23;i++) {
    const x=i*60;
    if(x>450&&x<820)continue;
    const y=444+rng()*28;
    if(i%4===0)stack(c,x,y-139,.76,b,i>11?1:-1);
    building(c,x,y,.73+rng()*.32,i%5===0?3:2,b,rng,1);
  }
  stack(c,198,245,.86,b,-1);
  stack(c,297,308,.68,b,-1);
  stack(c,968,268,.84,b,1);
  stack(c,1193,203,1.28,b,1);
  oven(c,198,414,.91,b,rng); oven(c,965,411,.88,b,rng);
  building(c,44,477,1.31,4,b,rng);
  building(c,852,463,1.08,2,b,rng);
  building(c,1246,468,1.26,3,b,rng);
  rect(c,0,220,1280,300,ramp(c,220,520,b.haze+'00',b.haze+'25',b.haze+'50'));
  for(let i=0;i<48;i++){
    let x=-30+rng()*1350;
    pine(c,x,515,rng()*70+37,b.roofs[2]);
  }
  c.restore();
}
export function valley(c,mode) {
  const b=colors[mode], rng=dice({apricot:7123,ember:525183,indigo:1402}[mode]);
  rect(c,0,0,1280,720,ramp(c,0,454,...b.sky));
  const [x,y,r,core,rim]=b.sun;
  flare(c,x,y,398,b.glow+'a0',b.glow+'65',b.glow+'00');
  if(mode==='indigo'){
    for(let i=0;i<190;i++) {
      const sx=rng()*1280, sy=rng()*270;
      if(i%18) circle(c,sx,sy,rng()*1+.2,'#ffefd4a0');
      else tileStar(c,sx,sy,3+rng()*2,'#fff2c4');
    }
  }
  circle(c,x,y,r+34,null,core+'33',1);
  circle(c,x,y,r+13,null,core+'68',1.2);
  circle(c,x,y,r,ramp(c,y-r,y+r,core,rim));
  if(mode==='indigo'){
    for(let j=0;j<8;j++) {
      const a=rng()*TAU;
      circle(c,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.66,5+13*rng(),'#52aaa42a');
    }
  }
  c.save();c.globalAlpha=.62;
  for(const [a,b1,sc,k]of [[54,168,1.4,.79],[350,213,1,.66],[532,154,.56,.47],
    [960,176,1.33,.82],[1280,115,1,.6],[692,252,1.76,.5],[878,235,.6,.5],[490,265,1.16,.75]]) {
    const dx=mode==='ember'?-70:mode==='indigo'?44:0;
    cloud(c,a+dx,b1,sc,k,b.clouds[0],b.clouds[1]);
  }
  c.restore();
  layers(c,b,rng,mode==='ember');
  village(c,b,rng,mode==='indigo');
  rect(c,0,377,1280,343,ramp(c,377,656,b.hills[3]+'00',b.roofs[3]+'aa',b.roofs[3]));
  rect(c,0,0,1280,130,ramp(c,0,130,'#0b2234ab','#0b223400'));
}
export function flight(c,mode,t) {
  const k = mode==='indigo' ? -1 : 1;
  for (let j=0;j<5;j++) {
    const x=694+Math.sin(t*.103)*205+j*23;
    const y=197+Math.sin(j*.9+t*.65)*11-j*7;
    const h=Math.sin(t*3.1+j*.7)*5.2-2;
    axis(c,x,y,(.87-j*.07)*k,.85-j*.06);
    c.beginPath();c.moveTo(-14,h-1);c.quadraticCurveTo(-3,h-1,0,1);
    c.quadraticCurveTo(5,h-4,14,h-4);
    c.quadraticCurveTo(5,h,1,4);c.lineTo(-2,4);
    c.quadraticCurveTo(-4,h+1,-14,h-1);c.fillStyle=colors[mode].soot;c.fill();
    c.restore();
  }
}
export { roof };
