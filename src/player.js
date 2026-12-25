import {C} from './config.js';
export const spawn=(at={x:0,y:0,z:2})=>({x:at.x,y:at.y,z:at.z,vy:0,g:1,on:null,grounded:true,yaw:0,pitch:0});
export function pos(b,t){
 const a=(t-b.lag)*(b.axis=='o'?.5:.9)+b.phase,s=b.amp*Math.sin(a);
 return b.axis=='z'?[b.bx,b.bz+s]:b.axis=='o'?[b.bx+s,b.bz+b.amp*Math.cos(a)]:[b.bx+s,b.bz];
}
// Fourth dimension: a platform with s sits at w=s. Its footprint is the cross-section
// of a hypersphere-like profile of radius 1.2, so it shrinks as the player's w moves away.
export const slice=(b,w)=>b.s==null?1:Math.sqrt(Math.max(0,1-((w-b.s)/1.2)**2));
export function shift4(platforms,p,now){
 const wt=((p.wt||0)+1)%3,low=p.g>0?p.y:p.y-C.eye;
 const stuck=platforms.some(b=>b.s===wt&&(!b.hidden||b.until>now)&&Math.abs(p.x-b.x)<b.w/2+C.radius&&Math.abs(p.z-b.z)<b.d/2+C.radius&&low<b.y-.05&&low+C.eye>b.y-.55);
 if(!stuck)p.wt=wt;return !stuck;
}
export function animate(platforms,p,t,dt=0){
 const w=p.wv||0,to=p.wt||0;p.wv=w+Math.max(-3*dt,Math.min(3*dt,to-w));
 for(const b of platforms)b.k=slice(b,p.wv);
 p.stop=Math.max(0,(p.stop||0)-dt);
 for(const b of platforms){if(!b.amp)continue;if(b.time&&p.stop>0)b.lag+=dt;const [x,z]=pos(b,t);b.dx=x-b.x;b.dz=z-b.z;b.x=x;b.z=z}
 if(p.on?.solid){p.x+=p.on.dx;p.z+=p.on.dz}
}
export const active=(b,p)=>(b.dim==null||b.dim==(p.dim||0))&&slice(b,p.wv||0)>.7&&(b.when==null||b.when==(p.stop>0?1:0));
export const toggleTime=p=>p.stop=p.stop>0?0:8;
export function shift(platforms,p,now){
 const dim=p.dim?0:1,low=p.g>0?p.y:p.y-C.eye;
 const stuck=platforms.some(b=>b.dim==dim&&(!b.hidden||b.until>now)&&Math.abs(p.x-b.x)<b.w/2+C.radius&&Math.abs(p.z-b.z)<b.d/2+C.radius&&low<b.y-.05&&low+C.eye>b.y-.55);
 if(!stuck)p.dim=dim;return !stuck;
}
export function flip(p){if(!p.grounded||!p.on?.well)return false;p.y+=C.eye*p.g;p.g=-p.g;p.vy=0;p.grounded=false;p.on=null;return true}
export function step(p,input,platforms,dt){
 const g=p.g,len=Math.max(1,Math.hypot(input.f,input.r)),s=C.speed*dt/len,sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),r=input.r*g;
 const move={x:(r*cos-input.f*sin)*s,z:(-input.f*cos-r*sin)*s};
 const over=b=>Math.abs(p.x-b.x)<b.w*(b.k??1)/2+C.radius&&Math.abs(p.z-b.z)<b.d*(b.k??1)/2+C.radius;
 for(const k of ['x','z']){
  p[k]+=move[k];
  const low=g>0?p.y:p.y-C.eye;
  if(platforms.some(b=>b.solid&&over(b)&&low<b.y-.05&&low+C.eye>b.y-.55))p[k]-=move[k];
 }
 let jumped=false;
 if(input.jump&&p.grounded){p.vy=C.jump*g;jumped=true}
 const old=p.y;p.vy-=C.gravity*(p.warp||1)*g*dt;p.y+=p.vy*dt;p.grounded=false;p.on=null;
 for(const b of platforms){
  const face=g>0?b.y:b.y-.6;
  if(b.solid&&over(b)&&p.vy*g<=0&&(old-face)*g>=-.01&&(p.y-face)*g<=0){p.y=face;p.vy=0;p.grounded=true;p.on=b}
 }
 return jumped;
}
