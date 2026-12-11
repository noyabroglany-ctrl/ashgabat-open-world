const ROAD=[-200,-100,0,100,200];
export class NavigationSystem {
 constructor(district){this.district=district;this.walkRoutes=this.createWalkRoutes();this.crossings=ROAD.flatMap(x=>ROAD.map(z=>({x,z,radius:8})));}
 createWalkRoutes(){
  const routes=[];
  for(const x of ROAD)for(const z of ROAD){const route=[{x:x-34,z:z-34},{x:x+34,z:z-34},{x:x+34,z:z+34},{x:x-34,z:z+34}];if(route.every(p=>!this.district.collides({x:p.x,y:0,z:p.z},.5)))routes.push(route);}
  routes.push([{x:32,z:32},{x:68,z:32},{x:68,z:68},{x:32,z:68}]);
  routes.push([{x:35,z:50},{x:65,z:50},{x:50,z:65},{x:50,z:35}]);
  routes.push([{x:-200,z:-34},{x:-200,z:34}]);
  routes.push([{x:0,z:-34},{x:0,z:34}]);
  return routes;
 }
 findPath(start,goal){
  let best=null,score=Infinity;
  for(const route of this.walkRoutes){if(!route.length)continue;const near=p=>route.reduce((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)<Math.hypot(a.x-p.x,a.z-p.z)?b:a,route[0]);const a=near(start),b=near(goal),cost=Math.hypot(a.x-start.x,a.z-start.z)+Math.hypot(b.x-goal.x,b.z-goal.z);if(cost<score){score=cost;best=route;}}
  if(!best)return [];const path=[...best];if(Math.hypot(path.at(-1).x-start.x,path.at(-1).z-start.z)<Math.hypot(path[0].x-start.x,path[0].z-start.z))path.reverse();return path.map(p=>({x:p.x,z:p.z}));
 }
 isBuildingBlocked(p,r=.55){return this.district.collides({x:p.x,y:0,z:p.z},r);}
 isCrossing(p){return this.crossings.find(c=>Math.hypot(c.x-p.x,c.z-p.z)<c.radius)??null;}
 canCross(p,lights){const c=this.isCrossing(p);return !c||lights?.isPedestrianGreen(c.x,c.z)!==false;}
 static distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
}
