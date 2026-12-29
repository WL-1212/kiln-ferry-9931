// Lettering and enamel panels, painted in the same coordinate space as the game.
import { axis, ellipse, flare, circle, ring, rect, word, line, path, chain, diamond, tileStar,
         ramp, clamp, cream, gold, base, brush, sans, number, song, pad } from './ink.mjs';
import { guidance, highlight, measureReport, subtitle } from './directions.mjs';
import { vessel } from './potter.mjs';
import { X,Y } from './stage.mjs';

const deep='#102d3b', jade='#99e1c3', coral='#f15c34', frost='#d0e7d9';

function tablet(c,x,y,w,h,fill,edge,corner=9,thick=1.7) {
  const z=corner;
  chain(c,[x+z,y,x+w-z,y,x+w,y+z,x+w,y+h-z,x+w-z,y+h,x+z,y+h,x,y+h-z,x,y+z],fill,edge,thick);
}
function shineLine(c,x,y,len,col) {
  line(c,x+8,y,x+len-8,y,col,1);
  diamond(c,x+4,y,3,col);
  diamond(c,x+len-4,y,3,col);
}
function chop(c,x,y,s=1) {
  axis(c,x,y,s);
  tablet(c,-20,-24,40,48,'#bc3d26','#441c20',5,2);
  tablet(c,-18,-22,36,44,'#db5028','#ffad62',4,1.5);
  // Carved flame and bowl.
  path(c,'M-13 1 Q-15 -5 -8 -12 Q-9 -7 -6 -5 Q1 -12 -2 -18 Q5 -16 6 -8 L10 -13 Q15 -8 12 1 H7 Q10 -2 8 -5 Q4 0 2 0 Q4 -4 1 -7 Q2 -4 -4 1Z',cream);
  path(c,'M-14 5 H14 Q11 13 4 14 L6 17 H-6 L-4 14 Q-11 13 -14 5Z',cream);
  path(c,'M-10 7 Q0 10 10 7',null,coral,1.7);
  c.restore();
}
function title(c,s,g) {
  c.save();
  c.shadowColor='#091b2b'; c.shadowBlur=6; c.shadowOffsetY=3;
  chop(c,51,52);
  word(c,'窑口摆渡',84,54,47,cream,800,'left',brush);
  c.restore();
  const title=g?'试跳尺':subtitle(s);
  const n=g?'尺':['序','壹','贰'][s.index];
  const width=title.length>4?190:127;
  tablet(c,84,87,width,31,'#122f3be8','#d49150',5,1.35);
  rect(c,88,90,27,25,'#d84a2c',null,0,3);
  word(c,n,101.5,103,19,cream,800,'center',brush);
  word(c,title,126,103.5,17.8,'#ffdf98',650,'left',sans,width-54);
  shineLine(c,219+(width-127),102,62,'#ffe4a9');
}
function pauseIcon(c,x,y) {
  rect(c,x-8,y-10,5,20,cream,null,0,1.7);
  rect(c,x+3,y-10,5,20,cream,null,0,1.7);
}
function soundIcon(c,x,y,sound) {
  axis(c,x-1,y);
  path(c,'M-12 -4 H-7 L-1 -10 V10 L-7 4 H-12Z',cream);
  if(sound) path(c,'M4 -6 Q10 0 4 6 M8 -10 Q18 0 8 10',null,cream,2.4);
  else path(c,'M4 -4 L12 4 M4 4 L12 -4',null,cream,2.4);
  c.restore();
}
function faceButton(c,v,id,x,y,icon,label) {
  const col=v.hover===id?'#487264':'#122e3d';
  circle(c,x,y+2,22,'#060d1c80');
  circle(c,x,y,22,col,v.hover===id?'#ffe9b0':'#dab169',1.6);
  icon(c,x,y);
  v.areas.push({id,x:x-23,y:y-23,w:46,h:46,label});
}
function icon(c,x,y,type) {
  axis(c,x,y);
  if(type==='steps'){
    path(c,'M-4 -9 Q1 -10 0 -4 L-1 1 H-8 Q-11 -7 -4 -9 M-8 3 H-2 L-2 7 Q-10 10 -8 3 M6 -3 Q11 -5 12 4 L5 7 Q1 1 6 -3 M6 9 L13 6 Q16 11 11 13Z',gold);
  }else if(type==='falls'){
    path(c,'M-10 -8 L-2 -5 L2 -9 L10 -4 V3 Q10 6 5 10 H-5 Q-8 9 -10 4 Z',null,gold,2.2);
    path(c,'M-2 -5 L1 -1 L-2 3 L2 8 M-12 -12 L-5 -10 M5 -14 L10 -11',null,gold,2);
  }else{
    path(c,'M-11 -1 Q-8 5 0 6 Q8 5 9 2 M-2 5 L8 -5 M-4 2 L3 -7 M-6 1 L-1 -8 M-9 0 L-6 -6 M3 6 H-7',null,jade,2.3);
  }
  c.restore();
}
function status(c,v) {
  const s=v.game;
  tablet(c,641,29,482,53,'#07162370',null,11);
  tablet(c,641,26,482,53,'#102c39ef','#d6ad70',11);
  if (!v.g) {
    if(s.p.loaded) vessel(c,671,62,.76,s.course.cargo.pattern,false);
    else icon(c,672,54,'hand');
    word(c,s.p.loaded?'捧盏':'空手',692,53,18,s.p.loaded?cream:jade);
    line(c,746,38,746,66,'#799180');
    word(c,'送达',764,53,16,frost);
    word(c,''+s.count,808,53,26,gold,800,'left',number);
    word(c,'/2',826,54,17,cream,600,'left',number);
    line(c,864,38,864,66,'#799180');
    icon(c,890,51,'steps');
    word(c,'用步',910,53,15,frost);
    word(c,pad(s.steps,3),953,53,20,cream,700,'left',number,53);
    line(c,1017,38,1017,66,'#799180');
    icon(c,1041,52,'falls');
    word(c,'跌落',1060,53,14,frost);
    word(c,String(s.falls),1095,53,20,cream,700,'left',number,20);
  } else {
    const g=v.g;
    if(g.p.loaded)vessel(c,680,63,.76,'bud',false);else icon(c,680,54,'hand');
    word(c,g.p.loaded?'载物':'空手',705,53,19,jade);
    line(c,767,36,767,68,'#799180');
    word(c,'起跳相位',791,53,18,frost);
    word(c,pad(g.base),879,53,25,gold,800,'left',number);
    line(c,935,36,935,68,'#799180');
    word(c,'车半宽',959,53,18,frost);
    word(c,String(g.half),1035,53,25,gold,800,'left',number);
    word(c,'单位',1067,54,15,frost);
  }
  faceButton(c,v,'sound',1161,52,(ctx,x,y)=>soundIcon(ctx,x,y,v.sound),v.sound?'关闭音效 M':'打开音效 M');
  faceButton(c,v,'pause',1222,52,pauseIcon,'暂停和查看按键 Esc');
}
function key(c,x,y,label,w=35,warm=false,held=false) {
  const bg=warm?'#ffdb8e':held?'#65c9a7':'#f8e7be';
  rect(c,x,y+3,w,30,warm?'#ba6936':'#64796f','#0d2430',1.7,6);
  rect(c,x,y,w,30,bg,held?'#fff6c8':'#fff0cb',1.15,6);
  const arrow=label==='→'||label==='←';
  if(arrow){
    axis(c,x+w/2,y+15,label==='←'?-1:1,1);
    path(c,'M-9 0 H9 M3 -6 L9 0 L3 6',null,base,2.7);
    c.restore();
  }else word(c,label,x+w/2,y+15.8,label.length===1?19:16,base,800,'center',/[a-zA-Z]/.test(label)?number:sans);
}
function bind(c,v,id,x,y,label,hotkey,w,primary=false,extra='') {
  const bg=primary?'#ffcc74':v.hover===id?'#355e5d':'#153b47';
  const color=primary?deep:cream;
  tablet(c,x,y+3,w,44,'#06162188',null,9);
  tablet(c,x,y,w,44,bg,primary?'#fff1ad':v.hover===id?'#ffedb1':'#648883',8);
  if(hotkey) {
    rect(c,x+10,y+8,31,28,primary?'#693917':'#102838',primary?'#bb6d30':'#98b5a1',1.1,5);
    word(c,hotkey,x+25.5,y+22.5,17,cream,700,'center',number);
  }
  word(c,label,x+(w+(hotkey?36:0))/2,y+23,17,color,700,'center');
  v.areas.push({id,x,y,w,h:44,label:extra||label+' '+hotkey});
}
function keys(c,v) {
  const y=663;
  rect(c,0,612,1280,108,ramp(c,612,720,'#0a202c00','#091f2cf2','#071c2b'));
  if(v.g){
    key(c,38,y,'[',31);key(c,75,y,']',31);
    word(c,'相位',118,y+16,18,cream);
    key(c,190,y,'E');word(c,'取放',239,y+16,18,cream);
    key(c,314,y,'H');word(c,'半宽',362,y+16,18,cream);
    key(c,437,y,'空格',69,true);word(c,'向右试跳',519,y+16,18,cream);
    key(c,629,y,'N');word(c,'随车 11 步',678,y+16,18,cream);
    bind(c,v,'run',890,655,'再次试跳','',146,true,'向右试跳，自动保持右移');
    bind(c,v,'gauge',1053,655,'返回关卡','C',177);
    return;
  }
  key(c,38,y,'←',33,false,v.left); key(c,78,y,'→',33,false,v.right);
  word(c,'移动',126,y+16,18,cream);
  key(c,205,y,'空格',71,true,v.jump);
  word(c,'跳跃',291,y+16,18,cream);
  key(c,365,y,'E');word(c,'取放',415,y+16,18,cream);
  key(c,491,y,'X');word(c,'回检查点',542,y+16,18,cream);
  key(c,651,y,'R');word(c,'重来',701,y+16,18,cream);
  line(c,793,661,793,695,'#567568',1);
  bind(c,v,'gauge',848,655,'试跳尺','C',160);
  bind(c,v,'demo',1027,655,v.demo?'退出示范':'看示范','V',205,v.demo);
}
function bubble(c,s,h) {
  const b=highlight(s,h);
  const {x,y,w,h:height,point}=b;
  axis(c,x,y);
  tablet(c,-w/2,4,w,height,'#10263660',null,9);
  const color=h.hot?'#ffcf71':'#dfc59a';
  tablet(c,-w/2,0,w,height,'#102a39f7',color,9,2);
  chain(c,[point-8,height,point+8,height,point,height+9],color);
  if(h.key) key(c,14-w/2,9,h.key,33,!!h.hot);
  word(c,h.line,h.key?20:0,25,17.5,h.hot?'#ffecad':cream,700,'center',sans,w-(h.key?64:26));
  if(h.ticks) {
    const n=h.ticks.length;
    const dx=(w-34)/n;
    for(let i=0;i<n;i++) {
      const xx=17-w/2+i*dx;
      const good=h.ticks[i], active=i===s.phase;
      rect(c,xx,active?45:49,dx-1.6,active?16:9,active?'#fffbe0':good?'#f7b94b':'#56727a',null,0,1.3);
    }
  }
  c.restore();
}
function rescue(c,s) {
  const text=s.index?'踩空了，回到检查点':'安全网接住你了，不计跌落';
  tablet(c,451,294,378,60,'#122c39','#ffba58',10,2);
  word(c,text,640,326,22,cream,650,'center');
}
function measureHud(c,g) {
  // Numbers below the field keep the observer's sightline clear at both edges.
  const z=measureReport(g);
  tablet(c,354,86,574,43,'#102a38ed','#ecbc71',7,1.5);
  word(c,z.line,641,108,20,cream,700,'center');
  const y=585;
  tablet(c,66,y-12,1148,60,'#0c2636fa','#86ae9f',10,1.5);
  const values=[['步',g.frame+g.follow],['相位 k',z.phase],['脚 x',g.p.x],['脚 y',g.p.y],['车心',z.cx],['车面','['+(z.cx-g.half)+', '+(z.cx+g.half)+')']];
  for (const [i,[label,val]]of values.entries()) {
    const x=103+i*174;
    if(i)line(c,x-32,y+2,x-32,y+34,'#60877b');
    word(c,label,x,y+18,17,jade);
    word(c,''+val,x+68,y+18,20,gold,700,'left',number);
  }
}
function panel(c,v) {
  const s=v.game;
  const pause=v.paused;
  const win=s.state==='complete';
  const before=s.index===0;
  const top=pause?123:166, bot=pause?594:556;
  rect(c,0,0,1280,720,'#081e30aa');
  tablet(c,331,top+9,618,bot-top,'#06142166',null,23);
  tablet(c,331,top,618,bot-top,ramp(c,top,bot,'#194250','#0e2839'),'#f8c670',23,3);
  tablet(c,340,top+9,600,bot-top-18,null,'#7c967e',17,1.1);
  for(const x of [365,915])for(const y of [top+34,bot-34])tileStar(c,x,y,6,gold);
  if(pause) {
    word(c,'歇一歇',640,top+62,45,cream,800,'center',brush);
    shineLine(c,394,top+104,492,'#c68f56');
    for(const [j,[a,b]] of [
      ['方向键 / A D','水平移动，铜边会拦住脚步'],
      ['空格 / 按住 F','起跳 / 单手朝门楼跳，松开缩短跳程'],
      ['E / 回车','青釉台取放，交接时进入下一程'],
      ['X / R','回到检查点 / 从试火台重新开始'],
      ['C / V','进出试跳尺 / 观看或退出完整示范'],
      ['M / Esc','切换音效 / 暂停或继续']
    ].entries()) {
      word(c,a,391,top+143+j*38,18,gold,700);
      word(c,b,548,top+143+j*38,18,cream,550);
    }
    bind(c,v,'resume',508,bot-85,'继续游戏','',264,true,'继续游戏 Esc');
    return;
  }
  const title=win?'两盏平安':before?'身手不错':'桃花盏入柜';
  if(before)chop(c,640,top+58,.97);
  else if(win) {
    vessel(c,609,top+80,1.27,'bud');vessel(c,671,top+80,1.27,'wave');
  } else vessel(c,640,top+80,1.45,'bud');
  word(c,title,640,top+125,49,cream,800,'center',brush);
  if(win) {
    const medal=s.falls===0?'全程无缺口':'两件齐全';
    word(c,medal+'   ·   '+(s.steps<=260?'赶上头炉':'窑火未歇'),640,top+180,20,jade,700,'center');
    word(c,'送达 2/2     用步 '+s.steps+'     跌落 '+s.falls,640,top+242,24,gold,700,'center',sans,502);
    if(!v.demo)bind(c,v,'reset',502,bot-92,'再走一趟','R',276,true);
    else bind(c,v,'demo',502,bot-92,'返回我的进度','V',276,true);
  }else{
    const a=before?'下一程 · 东窑':'下一程 · 西窑';
    word(c,a+'    /    送达 '+s.count+'/2',640,top+180,20,jade,700,'center');
    word(c,before?'捧盏后跳得更近，在铜边等金灯亮。':'这趟往左走。先上小台，再登车。',640,top+235,21,cream,500,'center');
    if(v.demo)word(c,'示范继续中',640,bot-66,19,gold,600,'center');
    else bind(c,v,'next',496,bot-92,before?'去接桃花盏':'去接浪花盏','E',288,true);
  }
}
export function overlays(c,v) {
  v.areas=[];
  const s=v.game;
  title(c,s,v.g);
  if(v.paused || (!v.g && (s.state==='pass'||s.state==='complete'))) {
    panel(c,v);
    return;
  }
  status(c,v);
  if(v.g)measureHud(c,v.g);
  else {
    if (s.state==='rescue')rescue(c,s);
    else if (s.state==='play' && !v.demo) {
      const h=guidance(s);
      if(h)bubble(c,s,h);
    }
    if(v.demo) {
      tablet(c,427,84,425,44,'#102c3dee',gold,8);
      const h=guidance(s);
      word(c,'示范中  ·  '+(h&&!h.ticks?h.line:'按 V 回到自己的进度'),640,107,18,cream,650,'center');
      rect(c,447,119,386*v.progress,3,gold);
    }
  }
  keys(c,v);
}
