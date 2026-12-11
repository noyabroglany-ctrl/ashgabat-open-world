export class AudioManager {
 constructor(){this.context=null;this.master=null;this.ambient=null;this.engine=null;this.enabled=true;this.started=false;}
 start(){
  if(this.started||!this.enabled)return;const Ctx=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Ctx)return;
  try{this.context=this.context??new Ctx();this.context.resume?.();this.master=this.master??this.context.createGain();this.master.gain.value=.12;this.master.connect(this.context.destination);
   if(!this.started){const low=this.context.createOscillator(),lg=this.context.createGain();low.type='sine';low.frequency.value=58;lg.gain.value=.035;low.connect(lg);lg.connect(this.master);low.start();
    const high=this.context.createOscillator(),hg=this.context.createGain();high.type='triangle';high.frequency.value=92;hg.gain.value=.012;high.connect(hg);hg.connect(this.master);high.start();
    this.engine=this.context.createOscillator();this.engine.type='sawtooth';this.engine.frequency.value=45;const filter=this.context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=170;
    this.engineGain=this.context.createGain();this.engineGain.gain.value=0;this.engine.connect(filter);filter.connect(this.engineGain);this.engineGain.connect(this.master);this.engine.start();this.ambient={low,high};this.started=true;
   }
  }catch(error){console.warn('[AudioManager] Audio initialization failed:',error);}
 }
 updateVehicle(speed){if(this.engineGain&&this.context){this.engine.frequency.setTargetAtTime(42+Math.abs(speed)*5,this.context.currentTime,.08);this.engineGain.gain.setTargetAtTime(Math.min(.08,Math.abs(speed)*.003),this.context.currentTime,.1);}}
 setEnabled(value){this.enabled=Boolean(value);if(this.master&&this.context)this.master.gain.setTargetAtTime(this.enabled?0.12:0,this.context.currentTime,.05);if(this.enabled)this.start();}
 dispose(){try{this.context?.close();}catch{}this.started=false;}
}
