export class InteractionManager {
 constructor(){this.items=[];this.current=null;this.onMessage=()=>{};}
 register(item){if(item&&typeof item.activate==='function')this.items.push(item);return item;}
 clear(){this.items.length=0;this.current=null;}
 update(position){let best=null,bestDistance=Infinity;for(const item of this.items){if(item.enabled===false)continue;const d=Math.hypot(item.position.x-position.x,item.position.z-position.z);if(d<(item.range??3.2)&&d<bestDistance){best=item;bestDistance=d;}}this.current=best;return best;}
 activate(){if(!this.current)return false;try{const result=this.current.activate();if(result){this.onMessage(result);const message=globalThis.document?.querySelector('#message');if(message)message.textContent=result;}return result??true;}catch(error){console.warn('[InteractionManager] interaction failed:',error);this.onMessage('Bu hereket häzir elýeterli däl.');const message=globalThis.document?.querySelector('#message');if(message)message.textContent='Bu hereket häzir elýeterli däl.';return false;}}
}
