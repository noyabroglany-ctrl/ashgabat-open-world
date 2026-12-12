const DEFAULTS=Object.freeze({graphicsQuality:'medium',soundEnabled:true,dayNight:{time:12,speed:.025,paused:false}});
export class GameSettings{
 constructor(){this.value=structuredClone(DEFAULTS);}
 update(patch){if(!patch||typeof patch!=='object')return false;const next={...this.value,...patch,dayNight:{...this.value.dayNight,...(patch.dayNight??{})}};if(!['low','medium','high'].includes(next.graphicsQuality)||typeof next.soundEnabled!=='boolean'||!Number.isFinite(next.dayNight.time)||next.dayNight.time<0||next.dayNight.time>=24||!Number.isFinite(next.dayNight.speed)||next.dayNight.speed<0||next.dayNight.speed>1||typeof next.dayNight.paused!=='boolean')return false;this.value=next;return true;}
 snapshot(){return structuredClone(this.value);}
 restore(data){const previous=this.value;this.value=structuredClone(DEFAULTS);if(!this.update(data)){this.value=previous;return false;}return true;}
}
