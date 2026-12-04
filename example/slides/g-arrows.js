/* Part 2 · the arrow picture of a wave (phasor), before it is used for many slits. Played step by step.
   Left: at one point, each wave is an arrow turning once per period; its height is the arrow's projection on the vertical axis.
   Right: the heights against time; dashed lines carry the arrow tips across to the curves at the current instant.
   Steps: one wave turning once; a second wave in step, arrows head to tail (twice as long); shifted a quarter turn (1.41);
   shifted half a turn (cancel, as on slide b-superpose); a path difference of one wavelength = one full turn of the arrow. */
SLIDES.push({
 title:'A wave at one point can be drawn as a turning arrow, and adding two waves is laying two arrows head to tail',
 prop:'<b>A tool for adding many waves.</b> At one point, a wave goes up and down once per period. Draw a wave as an arrow that turns once per period: the arrow’s height above the axis is the wave’s height, and the arrow’s angle is where in a cycle the wave is: the wave’s phase. Two waves add point by point (slide {{b-superpose}}); with arrows, put the second arrow at the tip of the first: the arrow from start to end is wave 1 + wave 2. In step, two arrows line up and wave 1 + wave 2 is twice as long; half a turn apart, two arrows point opposite ways and wave 1 + wave 2 is zero. Light that travels one wavelength farther arrives one full turn later.',
 concept:'phase; a wave as a turning arrow (phasor); adding arrows head to tail',
 terms:[
  {name:'phase',forms:['phase'],mean:'where in its cycle a wave is at a given point and instant; one full cycle is one full turn'},
  {name:'phasor',forms:['phasor'],mean:'an arrow standing for a wave at one point: arrow length = amplitude of the wave, arrow angle = phase; the height of the arrow tip is the height of the wave'},
  {name:'period',forms:['period'],mean:'the time a wave takes for one full cycle up and down at one point'},
 ],
 wide:true,
 facts:[
  {group:'From OpenStax',ref:'o_ac',html:'OpenStax adds waves with the <b>phasor method</b>, the method used for alternating-current circuits: each wave is an arrow, and a path difference between two waves becomes an angle between the two arrows.'},
  {ref:'v_shift',html:'Two waves identical in amplitude, wavelength and frequency can still differ by a <b>phase shift</b>.'},
  {ref:'v_res',html:'Adding two such waves gives a wave of unchanged wavelength and frequency, with amplitude largest at zero phase shift and zero at a phase shift of half a cycle.'},
  {group:'In the drawing',ref:'ga_ai',src:[],html:'Lengths and angles of the arrows, and the curves on the right, are computed for two waves of equal amplitude; the quarter-turn case is an example chosen by AI (AI).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 570" role="img" aria-label="Left: a circle with one or two arrows from its centre, head to tail, and their sum. Right: the heights of wave 1, wave 2 and their sum against time, with dashed lines from the arrow tips to the curves." style="color:var(--ink)">${DEFS}<g id="a"></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s),B='var(--t-blue)',R='var(--t-red)',MU='var(--mute)';const IDX=si;
  const H=34,CX=230,Y1=100,Y2=210,YS=360;      // arrow length = curve amplitude; one row per wave: wave 1, wave 2, the sum
  const X0=420,X1=960,PX=270,T0=.08;            // time axis: x range, drawing units per period; the instant shown (fraction of a period)
  const SH=[0,0,.25,.5,.5];                     // phase shift of wave 2 at each step, in turns
  const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
  // Two layers: the still one (rows, names, captions) is built once per step; the moving one (arrows, curves, readouts) on every frame.
  const P=(u,L=H)=>[L*Math.cos(2*Math.PI*u),-L*Math.sin(2*Math.PI*u)];   // arrow of a wave at time u (turns), counter-clockwise
  const yw=(u,s)=>Math.sin(2*Math.PI*(u-s));
  const row=(y,r,lab,c)=>`<circle cx="${CX}" cy="${y}" r="${r}" fill="none" stroke="var(--line)"/><path d="M${CX-r-30} ${y}H${X1}" stroke="${MU}" stroke-width=".7"/>`+D.t(CX-r-30,y-r-8,lab,{s:11.5,b:1,c});
  let built=-1;
  const still=k=>{const k0=si;si=IDX;
   let h=D.t(30,24,'At one point: each wave is an arrow turning once per period; the height of the arrow tip is the height of the wave',{s:12.5,b:1});
   h+=row(Y1,H,'wave 1',B);
   if(k===0)h+=D.t(X0,Y1+H+22,'the blue arrow turns once: the blue curve is the height of the arrow tip',{s:11.5,c:MU});
   if(k>=1)h+=row(Y2,H,'wave 2',R)+row(YS,2*H,'wave 1 + wave 2','currentColor');
   h+=D.t(X1,Y1-H-12,'time →, now at the right edge',{a:'end',s:11,c:MU});
   if(k===4)h+=D.ref('o_ac',[X0-12,YS+2*H+46],D.t(X0,YS+2*H+50,'Light from a path one wavelength longer arrives one full turn later.',{s:12.5,b:1}));
   h+=`<g id="dyn"></g>`;
   q('#a').innerHTML=h;renderTex(q('#a'));si=k0};
  const draw=(k,ph)=>{if(k!==built){still(k);built=k}const k0=si;si=IDX;
   const two=k>=1,sh=k<2?0:(SH[k-1]+(SH[k]-SH[k-1])*(k===2||k===3?ease(ph):1)),t=k===0?T0+ph:T0+1;   // step 1: the arrow turns once
   const curve=(y0,f,c,w)=>`<path d="${WV.path(X0,X1,x=>y0-H*f(t-(X1-x)/PX),2)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
   const tip=(x,y,yc,c)=>`<path d="M${x.toFixed(1)} ${y.toFixed(1)}H${X1}" stroke="${c}" stroke-dasharray="3 4" stroke-opacity=".7"/><circle cx="${X1}" cy="${y.toFixed(1)}" r="4.5" fill="${c}"/>`;
   const p1=P(t);let h=D.arrow(`M${CX} ${Y1}L${CX+p1[0]} ${Y1+p1[1]}`,B,3)+curve(Y1,u=>yw(u,0),B,2.2)+tip(CX+p1[0],Y1+p1[1],Y1,B);
   if(two){const p2=P(t-sh);h+=D.arrow(`M${CX} ${Y2}L${CX+p2[0]} ${Y2+p2[1]}`,R,3)+curve(Y2,u=>yw(u,sh),R,2.2)+tip(CX+p2[0],Y2+p2[1],Y2,R);
    if(sh>.01)h+=D.t(X0,Y2+H+22,`wave 2 arrives later: the red arrow is turned back by ${sh.toFixed(2)} turn`,{s:11.5,c:R});
    const e1=[CX+p1[0],YS+p1[1]],e2=[e1[0]+p2[0],e1[1]+p2[1]],L=Math.hypot(e2[0]-CX,e2[1]-YS);
    h+=D.arrow(`M${CX} ${YS}L${e1[0].toFixed(1)} ${e1[1].toFixed(1)}`,B,2.6)+D.arrow(`M${e1[0].toFixed(1)} ${e1[1].toFixed(1)}L${e2[0].toFixed(1)} ${e2[1].toFixed(1)}`,R,2.6);
    if(L>4)h+=D.arrow(`M${CX} ${YS}L${e2[0].toFixed(1)} ${e2[1].toFixed(1)}`,'currentColor',2.2);else h+=`<circle cx="${CX}" cy="${YS}" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/>`;
    h+=curve(YS,u=>yw(u,0)+yw(u,sh),'currentColor',2.6)+tip(e2[0],e2[1],YS,'currentColor');
    h+=D.ref('v_res',[X0-12,YS+2*H+20],D.t(X0,YS+2*H+24,`black arrow = blue + red, head to tail: ${(L/H).toFixed(2)} arrows long (AI)`,{s:12,b:1}))}
   q('#dyn').innerHTML=h;si=k0};
  stepPlayer(svg,{y:520,n:5,dur:2.2,step:draw,say:k=>[
   'one wave at one point: the wave’s arrow turns once per period, and the height of the arrow tip traces the wave',
   'a second, identical wave in step: put its arrow at the tip of the first; the sum is twice as long',
   'shift wave 2 by a quarter turn: the arrows are at a right angle, the sum is 1.41 arrows long',
   'shift wave 2 by half a turn: the arrows point opposite ways, the sum is zero (as on slide {{b-superpose}})',
   'a phase shift comes from a path difference: one wavelength of extra path is one full turn'][k]});
 },
 foot:'Arrows turn counter-clockwise; wave 2 is turned back by a phase shift, because wave 2 arrives later.'
});
