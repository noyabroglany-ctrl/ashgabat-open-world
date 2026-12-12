export class MiniMap {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas?.getContext('2d');this.size=canvas?.width??160;this.missionMarkers=[];}
 setMissionMarkers(markers=[]){this.missionMarkers=Array.isArray(markers)?markers.filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)):[];}
 update(player,vehicles,stops){
  if(!this.ctx)return;const c=this.ctx,s=this.size,scale=s/500;c.clearRect(0,0,s,s);c.fillStyle='rgba(10,22,32,.82)';c.fillRect(0,0,s,s);
  c.strokeStyle='#81909a';c.lineWidth=3;for(let p=-200;p<=200;p+=100){const v=(p+250)*scale;c.beginPath();c.moveTo(v,0);c.lineTo(v,s);c.moveTo(0,v);c.lineTo(s,v);c.stroke();}
  c.fillStyle='#397d5c';c.fillRect((50-34+250)*scale,(50-34+250)*scale,68*scale,68*scale);
  c.fillStyle='rgba(221,225,225,.5)';for(let x=-168;x<=168;x+=50)for(let z=-168;z<=168;z+=50)c.fillRect((x+250)*scale,(z+250)*scale,4,4);
  c.fillStyle='#d8b56b';for(const stop of stops){c.beginPath();c.arc((stop.x+250)*scale,(stop.z+250)*scale,2.5,0,Math.PI*2);c.fill();}
  c.fillStyle='#e4e9ee';for(const v of vehicles){if(!v.root.visible)continue;c.fillRect((v.root.position.x+250)*scale-1.5,(v.root.position.z+250)*scale-1.5,3,3);}
  c.fillStyle='#79d7ff';for(const marker of this.missionMarkers){c.beginPath();c.arc((marker.x+250)*scale,(marker.z+250)*scale,4,0,Math.PI*2);c.fill();c.strokeStyle='#eaf8ff';c.lineWidth=1;c.stroke();}
  c.fillStyle='#4ed4ff';c.beginPath();c.arc((player.x+250)*scale,(player.z+250)*scale,4,0,Math.PI*2);c.fill();c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(0,0,s,s);
 }
 updateInterior(player,room,floorIndex=0){
  if(!this.ctx||!room)return;const c=this.ctx,s=this.size,scale=Math.min(s/room.width,s/room.depth)*.72;
  c.clearRect(0,0,s,s);c.fillStyle='rgba(10,22,32,.9)';c.fillRect(0,0,s,s);
  const ox=s/2-room.width*scale/2,oy=s/2-room.depth*scale/2;
  c.fillStyle='#c9c1b1';c.fillRect(ox,oy,room.width*scale,room.depth*scale);
  c.strokeStyle='#f4f1e9';c.lineWidth=5;c.strokeRect(ox,oy,room.width*scale,room.depth*scale);
  if(room.type==='apartment'){
   c.strokeStyle='#7b7369';c.lineWidth=3;c.beginPath();c.moveTo(ox,oy+room.depth*scale/2);c.lineTo(ox+room.width*scale*.42,oy+room.depth*scale/2);c.moveTo(ox+room.width*scale*.58,oy+room.depth*scale/2);c.lineTo(ox+room.width*scale,oy+room.depth*scale/2);c.stroke();
  }
  c.fillStyle='#d8b56b';for(const item of room.items??[]){const x=ox+(item.position.x-room.center.x+room.width/2)*scale,y=oy+(item.position.z-room.center.z+room.depth/2)*scale;c.fillRect(x-2,y-2,4,4);}
  const px=ox+(player.x-room.center.x+room.width/2)*scale,py=oy+(player.z-room.center.z+room.depth/2)*scale;
  c.fillStyle='#4ed4ff';c.beginPath();c.arc(px,py,4,0,Math.PI*2);c.fill();c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(0,0,s,s);
  c.fillStyle='#fff';c.font='10px system-ui';c.fillText('GAT '+(floorIndex+1),6,13);
 }
}
