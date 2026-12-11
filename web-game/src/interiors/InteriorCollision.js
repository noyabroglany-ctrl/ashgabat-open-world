export class InteriorCollision{
 constructor(center,width=14,depth=12,furniture=[]){this.center={...center};this.width=width;this.depth=depth;this.furniture=furniture;}
 collides(p,r=.62){
  const x=p.x-this.center.x,z=p.z-this.center.z;
  if(Math.abs(x)>this.width/2-r||Math.abs(z)>this.depth/2-r)return true;
  return this.furniture.some(o=>Math.abs(p.x-o.x)<o.halfWidth+r&&Math.abs(p.z-o.z)<o.halfDepth+r);
 }
}
