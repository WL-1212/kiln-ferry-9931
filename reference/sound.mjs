// Short, non-musical action effects. Nothing is recorded, fetched or stored.
export function effects() {
  let audio=null;
  const strikes={ on:[920,.16,.043],lift:[1150,.22,.044],down:[733,.17,.038],
    land:[132,.085,.047],board:[512,.14,.067],jump:[222,.084,.052],
    receive:[1370,.44,.055],learnt:[940,.23,.048],miss:[113,.28,.042],
    restore:[410,.09,.032],net:[260,.12,.035] };
  return function play(kind) {
    try {
      if(kind==='off'){
        if(audio) { const a=audio;audio=null;a.close().catch(()=>{}); }
        return;
      }
      if(!Object.hasOwn(strikes,kind))return;
      if(!audio && kind==='on')audio=new AudioContext();
      if(!audio)return;
      if(audio.state==='suspended'&&kind==='on')audio.resume().catch(()=>{});
      const at=audio.currentTime;
      const [freq,len,level]=strikes[kind];
      for (const factor of [1,2.71,4.23]) {
        const osc=audio.createOscillator(),gain=audio.createGain();
        osc.frequency.value=freq*factor;
        if(kind==='jump'||kind==='miss')osc.frequency.exponentialRampToValueAtTime(freq*factor*(kind==='jump'?2.3:.45),at+len);
        gain.gain.value=.0001;
        gain.gain.exponentialRampToValueAtTime(level/(factor*factor),at+.004);
        gain.gain.exponentialRampToValueAtTime(.0001,at+len);
        osc.connect(gain).connect(audio.destination);
        osc.start(at);osc.stop(at+len+.008);
      }
    } catch { /* Motion remains available if the device has no audio output. */ }
  };
}
