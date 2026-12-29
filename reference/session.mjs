import { startGame, step, gauge, gaugeKey, measure } from './sim.mjs';
import { unpack, Clock } from './time.mjs';
import { pose } from './paint.mjs';
import takes from '../starter/takes.json' with { type:'json' };

const demonstration = unpack(takes.clean);
const controls = {
  ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', Space:'jump',
  KeyF:'forward',KeyE:'use', Enter:'next', KeyX:'recover', KeyR:'reset', KeyC:'gauge', KeyV:'demo',
  KeyM:'sound', KeyP:'pause', Escape:'pause', BracketLeft:'earlier', BracketRight:'later',
  KeyH:'width', KeyN:'ride'
};
export const actionFor = code => Object.hasOwn(controls,code)?controls[code]:null;

export class Session {
  constructor({ reduced=false, effect=()=>{} }={}) {
    this.effect=effect;
    this.real=this.game=startGame();
    this.g=null;
    this.prev=null;
    this.demo=false;
    this.paused=false;
    this.sound=false;
    this.reduced=reduced;
    this.seconds=0;
    this.touched=-5;
    this.clock=new Clock();
    this.down=new Set();
    this.progress=0;
    this.index=0;
    this.delay=0;
    this.areas=[];
    this.hover='';
    this.flush();
  }
  flush() {
    this.intents={};
    this.tap=0;
    this.down.clear();
    this.left=false;
    this.right=false;
    this.jump=false;
  }
  cut() {
    this.flush();
    this.prev=null;
    this.touched=-5;
    this.clock.clear();
  }
  cancel() {
    const moving=this.g ? ['running','following'].includes(this.g.state) :
      (this.game.started && this.game.state!=='complete')||this.demo;
    this.cut();
    if (moving)this.paused=true;
  }
  orient() {
    const p=Array.from(this.down,actionFor);
    this.left=p.includes('left');
    this.right=p.includes('right');
    const forward=p.includes('forward') && !this.g && !this.demo;
    if(forward && !this.left && !this.right) {
      if(this.game.course.facing>0)this.right=true;
      else this.left=true;
    }
    this.jump=p.includes('jump')||forward;
  }
  press(code) {
    const id=actionFor(code);
    if (!id||this.down.has(code))return;
    this.down.add(code);
    this.orient();
    this.act(id);
  }
  release(code) {
    this.down.delete(code);
    this.orient();
  }
  act(id) {
    if(id==='sound') {
      this.sound=!this.sound;
      this.effect(this.sound?'on':'off');
      return;
    }
    if(id==='pause'||id==='resume') {
      this.paused=id==='pause'?!this.paused:false;
      this.cut();
      return;
    }
    if(this.paused)return;
    if(id==='reset') {
      this.real=this.game=startGame();
      this.g=null;this.demo=false;
      this.progress=0;
      this.cut();
      return;
    }
    if(id==='gauge'||id==='demo') {
      this.game=this.real;
      if(id==='gauge') { this.demo=false; this.g=this.g?null:gauge(); }
      else {
        this.demo=!this.demo;this.g=null;
        if(this.demo){this.game=startGame();this.index=0;this.delay=0;this.progress=0;}
      }
      this.cut();
      return;
    }
    if(this.g) {
      const mutator={jump:'run',run:'run',next:'run',use:'load',width:'width',ride:'ride',earlier:'earlier',later:'later'};
      if(Object.hasOwn(mutator,id)){
        gaugeKey(this.g,mutator[id]);this.prev=null;this.clock.clear();
      }
      return;
    }
    if(this.demo || this.game.state==='complete')return;
    // Hold F to press the indicated direction and jump with one finger.
    if(id==='forward' && this.game.state==='play') {
      this.intents.jump=true;
      this.tap=Number(this.right)-Number(this.left);
    } else if (id==='left'||id==='right') {
      this.tap=Number(this.right)-Number(this.left);
    } else if(['jump','next','recover','use'].includes(id)) {
      this.intents[id]=true;
    }
  }
  effectAt(ev) {
    if(ev==='board'||ev==='land')this.touched=this.seconds;
    if(this.sound && !this.demo)this.effect(ev);
  }
  tick() {
    if(this.paused)return;
    this.prev=pose(this.g||this.game);
    if(this.g) {
      const was=this.g.state;
      measure(this.g);
      if(was==='running'&&this.g.state==='held')this.effectAt(this.g.p.floor==='tram'?'board':this.g.p.floor?'land':'miss');
      return;
    }
    let cmd;
    if(this.demo) {
      if(this.delay>0){this.delay--;return;}
      if(this.index>=demonstration.length)return;
      cmd=demonstration[this.index++];
      this.progress=this.index/demonstration.length;
    }else {
      cmd={...this.intents,axis:this.left||this.right?Number(this.right)-Number(this.left):this.tap};
    }
    this.intents={};this.tap=0;
    const old=this.game.state;
    step(this.game,cmd);
    if(this.game.state!==old) {
      this.flush();
      if(this.demo && this.game.state==='pass')this.delay=32;
    }
    for(const ev of this.game.events)this.effectAt(ev);
  }
  frame(ms) {
    if (this.paused) return 1;
    const delta=this.clock.last===null?0:Math.max(0,ms-this.clock.last);
    this.seconds+=Math.min(120,delta)/1000;
    return this.clock.feed(ms,()=>this.tick());
  }
}
