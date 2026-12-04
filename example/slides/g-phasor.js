/* Part 2 · the mechanism of the narrowing, with phasors (the method of OpenStax Vol. 3 §4.2, applied to N slits as in §3.3), played step by step.
   a: left, six slits and the arrow each one's wave has at a far point; middle, the arrows laid head to tail, their sum in black.
   b: brightness against the path difference beyond a bright direction, for six slits and for two, with the current point marked. */
SLIDES.push({
 title:'With $N$ slits, the slits’ arrows close into a loop, and the line goes dark, $1/N$ of a wavelength past a bright direction',
 prop:'<b>The mechanism.</b> Draw the wave from each slit as an arrow (slide {{g-arrows}}); the brightness at a far point goes as the square of the arrows’ sum. Neighbouring slits differ in path by $d\\sin\\theta$, so each slit’s arrow is turned one fixed phase step from the arrow before. In a bright direction the step is a whole turn and all $N$ arrows line up. Move off a bright direction, and the step grows: the chain of arrows curls and closes into a loop, with nothing left, as soon as the path difference has moved by $\\lambda/N$. More slits close the loop sooner, so each bright line is narrower.',
 concept:'phasor sum of N slits; width of a bright line ~ 1/N',
 terms:[
  {name:'phase step',forms:['phase step'],mean:'the turn between the arrows of neighbouring slits: one full turn for each wavelength of path difference d sin θ'},
 ],
 symbols:[
  {tex:'N',mean:'the number of slits'},
 ],
 wide:true,
 facts:[
  {group:'From OpenStax Vol. 3',ref:'o_phasor',html:'Intensities are found with the <b>phasor method</b>: a path difference between waves from neighbouring sources is equivalent to a phase difference between those waves.'},
  {ref:'o_zero',html:'At a dark point the phasors, laid head to tail, <b>add to zero</b>: the chain has turned through whole circles.'},
  {ref:'o_310',html:'As slits are added, the bright lines become brighter and narrower.'},
  {group:'Applied here',ref:'gp_ai',src:[],html:'Laying out one arrow per slit (not one per Huygens source across a single slit, as in OpenStax §4.2) applies this method to $N$ narrow slits; the six slits, the arrows and the curves in b are computed by adding arrows (AI).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 720" role="img" aria-label="Panel a: six slits, each with a small arrow for the phase of its wave at a far point, and the six arrows laid head to tail with their sum. Panel b: brightness against the path difference beyond a bright direction for six and for two slits, with the current point marked." style="color:var(--ink)">${DEFS}<g id="a"></g><g id="b"></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s),B='var(--t-blue)',R='var(--t-red)',MU='var(--mute)';const IDX=si;
  const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
  // the path difference beyond the bright direction, in wavelengths, at each step (AI choice of values)
  const FR=[0,0,1/12,1/6,1/6];
  // Two layers: the still one (slits, axes, curves, captions, every formula) is built once per step; the moving one (arrows, chain,
  // readouts, the "now" marker) on every frame and holds no formula.
  const N=6,cx=560,cy=180,X0=120,X1=900,Y0=560,H=140,X=u=>X0+(u+.5)*(X1-X0);
  let built=-1;
  const still=k=>{const k0=si;si=IDX;const n=k===0?1:N;
   let h=D.t(30,24,'a  ·  Six slits: the arrow of each slit’s wave at the far point, and all arrows laid head to tail',{s:12.5,b:1});
   h+=`<path d="M70 44V318" stroke="currentColor" stroke-width="5"/>`;
   for(let j=0;j<N;j++){const y=64+j*48;
    h+=`<rect x="66" y="${y-4}" width="8" height="8" fill="var(--card)"/>`+D.t(56,y+4,`slit ${j+1}`,{a:'end',s:11,c:MU});
    if(j<n)h+=`<circle cx="150" cy="${y}" r="20" fill="none" stroke="var(--line)"/>`+D.t(182,y+4,j===0?'start':`turned ${j} step${j>1?'s':''}`,{s:11,c:MU})}
   h+=D.ref('o_phasor',[96,336],D.t(108,340,'one phase step = (path difference $d\\sin\\theta$ in wavelengths) full turns',{s:11.5}));
   if(k===4)h+=D.t(870,272,'two slits, same point:',{a:'middle',s:11.5,b:1,c:MU});
   if(k===3)h+=D.ref('o_zero',[cx-150,280],D.t(cx,288,'the arrows close into a loop: nothing left, dark',{a:'middle',s:12.5,b:1,c:R}));
   h+=`<path d="M0 360H1000" stroke="var(--line)"/><g id="dynA"></g>`;
   q('#a').innerHTML=h;renderTex(q('#a'));
   let b=D.t(30,386,'b  ·  Brightness near one bright line, each curve scaled to a peak of 1 (AI)',{s:12.5,b:1});
   b+=`<path d="M${X0} ${Y0}H${X1}" stroke="currentColor"/>`;
   [-.5,-1/6,0,1/6,.5].forEach(u=>{b+=`<path d="M${X(u)} ${Y0}V${Y0+5}" stroke="currentColor"/>`+D.t(X(u),Y0+20,u===0?'0':(u>0?'+':'−')+(Math.abs(u)===.5?'1/2':'1/6'),{a:'middle',s:11})});
   b+=D.t((X0+X1)/2,Y0+40,'path difference beyond the bright direction, in wavelengths',{a:'middle',s:11.5,c:MU});
   b+=`<path d="${WV.path(X0,X1,x=>Y0-H*WV.grat(2,2*Math.PI*((x-X0)/(X1-X0)-.5)),2)}" fill="none" stroke="${MU}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
   b+=`<path d="${WV.path(X0,X1,x=>Y0-H*WV.grat(6,2*Math.PI*((x-X0)/(X1-X0)-.5)),1)}" fill="${R}" fill-opacity=".12" stroke="${R}" stroke-width="2"/>`;
   b+=D.t(X0+10,Y0-H+20,'6 slits: dark already at ±1/6',{s:11.5,b:1,c:R});
   b+=D.t(X1,Y0-H+20,'2 slits (dashed):',{a:'end',s:11.5,b:1,c:MU})+D.t(X1,Y0-H+36,'dark only at ±1/2',{a:'end',s:11.5,c:MU});
   b+=`<g id="dynB"></g>`;
   b+=D.ref('o_310',[X0-14,Y0+62],D.t(X0,Y0+66,'With $N$ slits the line goes dark $1/N$ of a wavelength of path difference away: more slits, narrower line.',{s:13,b:1}));
   q('#b').innerHTML=b;renderTex(q('#b'));si=k0};
  const draw=(k,ph)=>{if(k!==built){still(k);built=k}
   const prev=k?FR[k-1]:0,f=prev+(FR[k]-prev)*(k?ease(ph):1),dl=2*Math.PI*f,n=k===0?1:N;
   let h='';
   for(let j=0;j<n;j++){const y=64+j*48,a=j*dl;h+=D.arrow(`M150 ${y}L${(150+18*Math.cos(a)).toFixed(1)} ${(y-18*Math.sin(a)).toFixed(1)}`,j?R:B,2.2)}
   const s=n===1?60:44,ch=WV.chain(cx,cy,n,dl,s,R,2);
   h+=ch.d;
   if(n>1){if(ch.len>2)h+=D.arrow(`M${ch.ox.toFixed(1)} ${ch.oy.toFixed(1)}L${ch.ex.toFixed(1)} ${ch.ey.toFixed(1)}`,'currentColor',3.2);
    else h+=`<circle cx="${ch.ox.toFixed(1)}" cy="${ch.oy.toFixed(1)}" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/>`}
   const L=n===1?1:ch.len/s;
   h+=D.t(cx,316,n===1?'one slit: one arrow':`black: the sum, ${L.toFixed(2)} arrows long → brightness ${(L*L).toFixed(1)} (AI)`,{a:'middle',s:12,b:1});
   if(k===4){const c2=WV.chain(870,180,2,dl,44,MU,2);h+=c2.d+D.arrow(`M${c2.ox.toFixed(1)} ${c2.oy.toFixed(1)}L${c2.ex.toFixed(1)} ${c2.ey.toFixed(1)}`,'currentColor',2.6);
    h+=D.t(870,288,`sum ${(c2.len/44).toFixed(2)} of 2 arrows: still bright`,{a:'middle',s:11.5,c:MU})}
   q('#dynA').innerHTML=h;
   let b='';
   if(n>1){const xm=X(f);b+=`<path d="M${xm.toFixed(1)} ${Y0-H-8}V${Y0}" stroke="currentColor" stroke-width="1.4"/><circle cx="${xm.toFixed(1)}" cy="${(Y0-H*WV.grat(6,dl)).toFixed(1)}" r="5" fill="currentColor"/>`+D.t(xm+6,Y0-H-12,'now',{s:11,b:1})}
   q('#dynB').innerHTML=b};
  stepPlayer(svg,{y:668,n:5,dur:1.6,step:draw,say:k=>[
   'one slit: one wave at the far point, one arrow',
   'six slits, in a bright direction: every step is a whole turn, all six arrows line up, six arrows long',
   'move a little off the bright direction (1/12 wavelength of path difference): each arrow turns a bit more than the last, the chain bends',
   'at 1/6 wavelength the six arrows turn one full circle and close: the sum is zero, dark',
   'two slits at the same point still add to 1.73 arrows: two slits only go dark at 1/2 wavelength, so their lines are broad'][k]});
 },
 foot:'All arrows are equally long because one wave reaches every slit. Part b is centred on any bright direction; the curves repeat from one bright direction to the next.'
});
