// platform: [x, top y, z, width, depth, options]
const make=list=>list.map(([x,y,z,w,d,o={}])=>({x,bx:x,y,z,bz:z,lag:0,dz:0,w,d,...o,until:0,revealAt:Infinity,solid:!o.hidden&&!o.fake,dx:0}));
const H={hidden:true},M=(amp,phase)=>({hidden:true,amp,phase}),W={well:true},F={fake:true},T={trap:true},C={hidden:true,well:true};
export const levels=[
{name:'Awakening',desc:'Listen for the hidden path.',goal:'Find the hidden path to the portal.',mech:'Echo Pulse (E)',portal:[0,1,-30],sky:0x050817,
 list:[[0,0,0,7,7],[0,0,-7.5,3,3,H],[1.5,0,-12.5,3,3,H],[-1,.5,-17.5,3,3,H],[0,1,-22.5,3,3,H],[0,1,-29,7,7]],
 hints:['The silence hides something ahead.','Pulse with E, then move before the glow fades. Pulse again as soon as it recharges.','From the start, jump straight ahead, then bear right, then left.','The amber beacon marks the first step. Each later step climbs slightly.']},
{name:'Moving Silence',desc:'The hidden path drifts.',goal:'Ride the drifting echoes. The middle island saves progress.',mech:'Moving echoes (E)',portal:[0,0,-33],sky:0x071a1c,
 list:[[0,0,0,7,7],[0,0,-6.5,3,3,M(3,0)],[0,0,-11,3,3,M(3,2)],[0,0,-16,5,4,{cp:true}],[0,0,-21,3,3,M(3.5,1)],[0,0,-26,3,3,M(3.5,3)],[0,0,-32,7,7]],
 hints:['The path never stops moving. Watch its rhythm after a pulse.','Wait at the edge and jump as a platform swings toward you. You travel with it once you land.','Jump only when the next platform is nearly in front of you, with plenty of glow left.','The amber beacon marks the centre of the next crossing. Wait there.']},
{name:'Gravity Well',desc:'The ceiling is also a floor.',goal:'Press F on violet surfaces to flip gravity.',mech:'Gravity shift (F)',portal:[2,0,-29.5],sky:0x140a26,
 list:[[0,0,0,7,7,W],[0,6.6,-7.5,3,17,W],[0,0,-17,5,6,{well:true,cp:true}],[0,6.6,-20,3,6,{hidden:true,well:true}],[2,6.6,-26.5,3,3,{hidden:true,well:true}],[2,0,-28,6,6]],
 hints:['The gap is too wide. Look up.','Stand on violet and press F. Flip again to come back down.','Past the middle island the ceiling is silent. Pulse before you flip, and again while up there.','From the hidden ceiling, jump ahead and right, then flip down above the amber island.']}
,
{name:'False Reality',desc:'Not everything you see is there.',goal:'Flickering magenta edges lie. Echo shows the truth.',mech:'Echo against illusions (E)',portal:[0,.5,-39],sky:0x120a2e,glitch:true,
 list:[[0,0,0,7,7],[-2,0,-7,3,3,F],[2,0,-7,3,3,H],[2,0,-12,3,3,H],[-2,0,-12,3,3,F],[0,0,-17,5,3,{cp:true}],[0,0,-22,3,3,F],[-3,0,-22,3,3,H],[-3,.5,-27,3,3,H],[0,.5,-27,3,3,T],[0,.5,-32,3,3,H],[0,.5,-38,6,5]],
 hints:['Real stone holds still. Illusions flicker with magenta edges.','Echo reveals the real path in cyan. Never land on magenta or red.','After the checkpoint, ignore the platform straight ahead and go left.','The amber beacon marks a real platform ahead.']},
{name:'The Last Signal',desc:'Everything you have learned.',goal:'Cross the drift, walk the ceiling, reach the signal.',mech:'Echo (E) and gravity (F)',portal:[0,0,-58],sky:0x0c0820,glitch:true,
 list:[[0,0,0,7,7],[0,0,-6.5,3,3,M(3,0)],[0,0,-11,3,3,M(3,2)],[0,0,-16,5,4,{well:true,cp:true}],
  [0,6.6,-17,3,4,C],[-2.5,6.6,-22.5,3,3,C],[2.5,6.6,-22.5,3,3,F],[0,6.6,-27.5,3,3,C],[0,6.6,-32.5,3,4,C],
  [0,0,-33,5,5,{well:true,cp:true}],[0,0,-39,3,3,M(3,1)],[0,0,-44,3,3,M(3,4)],[2.5,0,-49,3,3,H],[-2.5,0,-49,3,3,T],[0,0,-56,8,8]],
 hints:['Each island saves. Past the first one, the route is overhead.','Stand on the violet island, pulse, then press F. Pulse again while on the ceiling.','On the ceiling stay with cyan and avoid flickering magenta. Flip down above the next violet island. After the drift, keep away from red.','The amber beacon marks the next real step.']}
,
{name:'Broken Timeline',desc:'Stop time, then let it run.',goal:'T stops time for 8 s. Pale blocks need time stopped, gold-edged ones need it flowing. E reveals.',mech:'Time (T), Echo (E)',portal:[0,0,-53],sky:0x0a0b2e,clock:true,keys:'t',
 list:[[0,0,0,7,7],[0,0,-7,3,3,{time:true,amp:7,phase:0}],[0,0,-12,3,3,{when:1}],[0,0,-17,5,4,{cp:true}],[0,0,-22,3,3,{when:0}],[0,0,-26.5,3,3,H],[0,0,-33,3,3,{time:true,amp:3,phase:0,axis:'z'}],[0,0,-41,5,4,{cp:true}],[0,0,-46,3,3,{when:1}],[0,0,-52,7,7]],
 hints:['Stopped time holds moving platforms and changes what exists.','Press T when the drifting platform is in front of you. Press T again to resume.','Pale outlines ahead need stopped time. Gold outlines need time flowing.','The amber beacon marks a key step.']},
{name:'Parallel Echoes',desc:'Two realities, one path.',goal:'Q switches reality, even mid-jump. Faint outlines exist in the other one.',mech:'Dimension (Q), Echo (E)',portal:[0,0,-53],sky:0x041a2c,keys:'q',
 list:[[0,0,0,7,7],[0,0,-6.5,3,3,{dim:0}],[0,0,-11,3,3,{dim:1}],[0,0,-15.5,3,3,{dim:0,hidden:true}],[0,0,-21,5,4,{cp:true}],[2,0,-26,3,3,{dim:1,hidden:true}],[-1,0,-30.5,3,3,{dim:0,hidden:true}],[0,0,-36,5,4,{cp:true}],[0,0,-41,3,3,{dim:1,amp:3,phase:0}],[0,0,-45.5,3,3,{dim:0}],[0,0,-52,7,7]],
 hints:['A faint outline is solid in the other reality.','Jump first, then press Q while airborne.','Echo only reveals the reality you are in. Switch, then pulse.','The amber beacon marks a key step.']},
{name:'Event Horizon',desc:'Ride the orbit around the void.',goal:'F flips, Q switches, T holds the orbit. Never touch the black sphere. Gravity is weak around it.',mech:'E, F, T, Q',portal:[0,0,-62],sky:0x07030f,glitch:true,keys:'tq',hole:[0,0,-34,1.8],zone:[-25.6,-43],
 list:[[0,0,0,7,7],[0,0,-7,3,3,H],[0,0,-12,5,4,{cp:true,well:true}],[0,6.6,-15,3,6,{hidden:true,well:true,dim:0}],[0,6.6,-21,3,3,{well:true,dim:1}],[0,0,-23,4,5,{cp:true}],
  [0,0,-34,3.5,3.5,{time:true,amp:5,phase:0,axis:'o'}],[0,0,-34,3.5,3.5,{time:true,amp:5,phase:3.14,axis:'o'}],[0,0,-45,5,4,{cp:true}],[0,0,-50,3,3,{dim:1}],[0,0,-54.5,3,3,{when:1}],[0,0,-61,7,7]],
 hints:['Read the islands in order: ceiling first, then the orbit.','From the first violet island: pulse, F, then Q before the gap on the ceiling.','Ride an orbiting platform round the far side of the void. T holds it still.','The amber beacon marks a key step.']}
,
{name:'Beyond Reality',desc:'Reality is collapsing.',goal:'Five stages use E, F, T and Q. Each island saves.',mech:'E, F, T, Q',portal:[0,0,-95],sky:0x12040c,glitch:true,keys:'tq',hole:[0,0,-70,1.8],zone:[-62.2,-79],
 list:[[0,0,0,7,7],[0,0,-7,3,3,H],[0,0,-11.5,3,3,M(3,0)],[0,0,-16,5,4,{cp:true,well:true}],
  [0,6.6,-17,3,5,C],[2,6.6,-23,3,3,C],[0,6.6,-28,3,4,C],[0,0,-29,4,5,{cp:true}],
  [0,0,-35,3,3,{time:true,amp:7,phase:0}],[0,0,-40,3,3,{when:1}],[0,0,-45,5,4,{cp:true}],
  [0,0,-50.5,3,3,{dim:1}],[2,0,-55,3,3,{dim:0,hidden:true}],[-2,0,-55,3,3,{dim:0,trap:true}],[0,0,-60,5,4,{cp:true}],
  [0,0,-70,3.5,3.5,{time:true,amp:5,phase:0,axis:'o'}],[0,0,-70,3.5,3.5,{time:true,amp:5,phase:3.14,axis:'o'}],[0,0,-81,4,4,{cp:true}],[2.5,0,-87,3,3,F],[0,0,-87,3,3,{dim:1,hidden:true}],[0,0,-94,7,7]],
 hints:['Each stage repeats an idea you already know.','Pulse often: after flipping, and after switching reality.','Stage 2 goes overhead. Stage 3 needs stopped time. Stage 4 switches reality mid-jump.','The amber beacon marks a key step.']},
{name:'The Fourth Dimension',desc:'A direction you cannot point to.',goal:'R moves you along a fourth axis, w (0, 1, 2). Small outlines live in another slice.',mech:'4D shift (R), E, F, T, Q',portal:[0,0,-76],sky:0x03030c,keys:'tqr',tess:true,
 list:[[0,0,0,7,7],[0,0,-7,3,3,{s:0}],[0,0,-12,3,3,{s:1}],[0,0,-17,5,4,{cp:true}],
  [0,0,-22,3,3,{s:2}],[0,0,-27,3,3,{s:0}],[0,0,-32,5,4,{cp:true}],
  [0,0,-37,3,3,{s:1,hidden:true}],[0,0,-42,3,3,{dim:1,s:2}],[0,0,-47,5,4,{cp:true,well:true}],
  [0,6.6,-49,3,6,{well:true,s:1,hidden:true}],[0,6.6,-55,3,3,{well:true,dim:1}],[0,0,-57,4,5,{cp:true}],
  [0,0,-63,3,3,{time:true,amp:7,phase:0,s:2}],[0,0,-68,3,3,{when:1,s:0}],[0,0,-75,8,8]],
 hints:['Q swaps reality. R moves through slices of one four-dimensional space.','Jump, then press R until the outline ahead reaches full size.','Echo only reveals the slice and reality you are in. After the third island, set w=1, pulse and flip up.','The amber beacon marks a key step.']}
].map(l=>({...l,platforms:()=>make(l.list)}));
