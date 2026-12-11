export class MiniMap {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas?.getContext('2d');this.size=canvas?.width??160;}
 update(player,vehicles,stops){
  if(!this.ctx)return;const c=this.ctx,s=this.size,scale=s/500;c.clearRect(0,0,s,s);c.fillStyle='rgba(10,22,32,.82)';c.fillRect(0,0,s,s);
  c.strokeStyle='#81909a';c.lineWidth=3;for(let p=-200;p<=200;p+=100){const v=(p+250)*scale;c.beginPath();c.moveTo(v,0);c.lineTo(v,s);c.moveTo(0,v);c.lineTo(s,v);c.stroke();}
  c.fillStyle='#397d5c';c.fillRect((50-34+250)*scale,(50-34+250)*scale,68*scale,68*scale);
  c.fillStyle='rgba(221,225,225,.5)';for(let x=-168;x<=168;x+=50)for(let z=-168;z<=168;z+=50)c.fillRect((x+250)*scale,(z+250)*scale,4,4);
  c.fillStyle='#d8b56b';for(const stop of stops){c.beginPath();c.arc((stop.x+250)*scale,(stop.z+250)*scale,2.5,0,Math.PI*2);c.fill();}
  c.fillStyle='#e4e9ee';for(const v of vehicles){if(!v.root.visible)continue;c.fillRect((v.root.position.x+250)*scale-1.5,(v.root.position.z+250)*scale-1.5,3,3);}
  c.fillStyle='#4ed4ff';c.beginPath();c.arc((player.x+250)*scale,(player.z+250)*scale,4,0,Math.PI*2);c.fill();c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(0,0,s,s);
 }
}
