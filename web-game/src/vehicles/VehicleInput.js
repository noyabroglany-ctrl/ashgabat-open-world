export class VehicleInput {
  constructor(vehicleProvider=()=>null){this.vehicleProvider=vehicleProvider;this.bindings=[];this.active=new Map();}
  bind(element,key,value){if(typeof element==='string')element=document.querySelector(element);if(!element)return false;
    const down=e=>{e.preventDefault();element.setPointerCapture?.(e.pointerId);this.active.set(e.pointerId,{key,value});this.apply(key,value);};
    const up=e=>{const entry=this.active.get(e.pointerId);if(!entry)return;this.active.delete(e.pointerId);this.apply(entry.key,0);};
    element.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(type=>element.addEventListener(type,up));
    this.bindings.push(()=>{element.removeEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(type=>element.removeEventListener(type,up));});return true;
  }
  apply(key,value){this.vehicleProvider()?.setPlayerInput(key,value);}
  clear(){for(const {key} of this.active.values())this.apply(key,0);this.active.clear();}
  dispose(){this.clear();this.bindings.forEach(fn=>fn());this.bindings.length=0;}
}
