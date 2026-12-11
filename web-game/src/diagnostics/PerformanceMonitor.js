export class PerformanceMonitor {
 constructor(){this.startedAt=null;this.lastFrameAt=null;this.frames=0;this.totalFrameMs=0;this.longFrames=0;this.frameSamples=[];this.frameTimes=[];this.touchStarts=new Map();this.pointerDispatchSamples=[];this.gestureDurations=[];}
 recordFrame(now=globalThis.performance?.now?.()??Date.now()){
  if(this.startedAt===null){this.startedAt=now;this.lastFrameAt=now;return null;}
  const delta=Math.max(0,now-this.lastFrameAt);this.lastFrameAt=now;if(!delta)return null;
  this.frames++;this.totalFrameMs+=delta;if(delta>50)this.longFrames++;
  this.frameSamples.push(delta);if(this.frameSamples.length>600)this.frameSamples.shift();
  this.frameTimes.push(now);while(this.frameTimes.length&&now-this.frameTimes[0]>1000)this.frameTimes.shift();
  return {currentFps:this.frameTimes.length,frameMs:delta};
 }
 markTouchStart(pointerId,now=globalThis.performance?.now?.()??Date.now(),eventTimestamp=now){
  this.touchStarts.set(pointerId,{time:now,dispatch:Math.max(0,now-eventTimestamp)});
 }
 markTouchEnd(pointerId,now=globalThis.performance?.now?.()??Date.now(),eventTimestamp=now){
  const start=this.touchStarts.get(pointerId);if(start===undefined)return null;this.touchStarts.delete(pointerId);
  this.pointerDispatchSamples.push(start.dispatch,Math.max(0,now-eventTimestamp));if(this.pointerDispatchSamples.length>200)this.pointerDispatchSamples.splice(0,this.pointerDispatchSamples.length-200);
  const duration=Math.max(0,now-start.time);this.gestureDurations.push(duration);if(this.gestureDurations.length>100)this.gestureDurations.shift();return duration;
 }
 snapshot(now=globalThis.performance?.now?.()??Date.now()){
  const elapsedMs=this.startedAt===null?0:Math.max(0,now-this.startedAt),sorted=[...this.frameSamples].sort((a,b)=>a-b);
  const p95=sorted.length?sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*.95)-1)]:0;
  const memory=globalThis.performance?.memory;
  return {
   elapsedSeconds:Math.round(elapsedMs/1000),frames:this.frames,currentFps:this.frameTimes.length,
   averageFps:elapsedMs>0?Number((this.frames/(elapsedMs/1000)).toFixed(1)):0,
   averageFrameMs:this.frames?Number((this.totalFrameMs/this.frames).toFixed(1)):0,
   p95FrameMs:Number(p95.toFixed(1)),longFrames:this.longFrames,
   jsHeapUsedMB:memory?.usedJSHeapSize?Number((memory.usedJSHeapSize/1048576).toFixed(1)):null,
   jsHeapLimitMB:memory?.jsHeapSizeLimit?Number((memory.jsHeapSizeLimit/1048576).toFixed(1)):null,
   pointerSamples:this.pointerDispatchSamples.length,
   averagePointerDispatchDelayMs:this.pointerDispatchSamples.length?Number((this.pointerDispatchSamples.reduce((a,b)=>a+b,0)/this.pointerDispatchSamples.length).toFixed(2)):null,
   averageGestureDurationMs:this.gestureDurations.length?Number((this.gestureDurations.reduce((a,b)=>a+b,0)/this.gestureDurations.length).toFixed(1)):null,
   nativeRamMB:null,thermalStatus:'not-exposed-by-webview'
  };
 }
}
