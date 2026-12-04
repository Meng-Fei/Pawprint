/* Part 1 · superposition (OpenStax Vol. 1, §16.5, Figs. 16.20 and 16.21), played step by step.
   Two identical waves drawn at one instant along the line where they overlap; at eight points the heights are added (stacked arrows),
   first in step (crest on crest), then with wave 2 slid by half a wavelength (crest on trough). */
SLIDES.push({
 title:'Two waves that meet add point by point: crest on crest gives a wave twice as high, crest on trough gives nothing',
 prop:'<b>A rule everything else rests on.</b> Where two waves pass through one place, the disturbance there is found by adding the two disturbances, point by point (superposition). For light the electric fields add. Two identical waves that arrive in step make a wave twice as high, with an unchanged wavelength. Slide wave 2 by half a wavelength, and crests of wave 2 fall on troughs of wave 1: the two waves cancel everywhere. Press “next step” to see both cases built up.',
 concept:'superposition; constructive and destructive interference',
 terms:[
  {name:'superposition',forms:['superposition','principle of superposition'],mean:'where waves overlap, the total disturbance at each point is the algebraic sum of the disturbances of the separate waves'},
  {name:'interference',forms:['interference','interfere'],mean:'what happens where two or more waves overlap and add'},
  {name:'constructive interference',forms:['constructive interference','constructive'],mean:'waves that arrive in step (crest on crest) add to a larger wave'},
  {name:'destructive interference',forms:['destructive interference','destructive'],mean:'waves that arrive half a wavelength out of step (crest on trough) cancel'},
  {name:'in phase',forms:['in phase','in step'],mean:'two waves whose crests arrive together'},
 ],
 symbols:[
  {tex:'\\lambda',mean:'the wavelength: the distance from one crest of a wave to the next'},
 ],
 wide:true,
 facts:[
  {group:'From OpenStax Vol. 1',ref:'v_sup',html:'Principle of superposition: where two or more waves combine at one point, the resulting disturbance is the <b>algebraic sum</b> of the separate waves.'},
  {ref:'v_em',html:'Electromagnetic waves, light included, obey the superposition principle too: electric and magnetic fields add.'},
  {ref:'v_con',html:'Two identical waves that arrive exactly in phase interfere <b>constructively</b>: wave 1 + wave 2 has <b>twice the amplitude</b> and an unchanged wavelength.'},
  {ref:'v_des',html:'Two identical waves that arrive half a wavelength out of step interfere <b>destructively</b>: the waves completely cancel.'},
  {group:'In the drawing',ref:'sp_ai',src:[],html:'Both waves are drawn frozen at one instant, four wavelengths long; the eight dotted lines are points chosen to show the adding (AI).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 600" role="img" aria-label="Three rows: wave 1, wave 2, and their sum. At eight points the heights of the two waves are stacked as arrows to give the sum. Steps: wave 2 in step gives a sum twice as high; wave 2 slid by half a wavelength gives a flat sum." style="color:var(--ink)">${DEFS}<g id="a"></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s),B='var(--t-blue)',R='var(--t-red)',MU='var(--mute)';const IDX=si;
  const X0=130,X1=950,LP=205,A=30,Y1=96,Y2=212,YS=376;
  const w=(x,s)=>Math.sin(2*Math.PI*((x-X0)/LP-s));                    // a wave of unit height, slid by s wavelengths
  const PTS=[...Array(8)].map((_,j)=>X0+51.25+j*102.5);
  const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
  // The drawing has two layers. The still layer (axes, wave 1, dotted lines, captions, every formula) is built once per step;
  // the moving layer (wave 2, the arrows, the sum) is rebuilt on every animation frame and holds no formula, so a frame costs little.
  const fade=ph=>{const t=Math.min(1,ph*1.6);return t*t*(3-2*t)};   // things that appear fade in over about 1 s
  let built='';
  const still=(k,mid)=>{const k0=si;si=IDX;let h='';
   const axis=(y,lab,c)=>`<path d="M${X0} ${y}H${X1}" stroke="${MU}" stroke-width=".8"/>`+D.t(X0-14,y+4,lab,{a:'end',s:12,b:1,c});
   h+=axis(Y1,'wave 1',B)+`<path d="${WV.path(X0,X1,x=>Y1-A*w(x,0),2)}" fill="none" stroke="${B}" stroke-width="2.4"/>`;
   h+=`<path d="M${X0+LP/4} ${Y1-A-10}V${Y1-A-22}M${X0+5*LP/4} ${Y1-A-10}V${Y1-A-22}" stroke="currentColor"/>`+D.dim(X0+LP/4,X0+5*LP/4,Y1-A-16,'wavelength $\\lambda$',{s:11.5,b:1});
   h+=D.t(X0+LP/4,Y1-A-28,'crest',{a:'middle',s:11,c:MU})+D.t(X0+3*LP/4,Y1+A+18,'trough',{a:'middle',s:11,c:MU});
   h+=axis(Y2,'wave 2',R);
   if(k===0)h+=D.t((X0+X1)/2,Y2+4,'(press “next step”)',{a:'middle',s:11.5,c:MU});
   if(k===1||k===2)h+=D.t(X0+LP/4+10,Y2-A-8,'crests at the same places as wave 1',{s:11.5,c:R});
   h+=D.ref('v_sup',[X0-72,YS],axis(YS,'sum',  'currentColor'))+D.t(X0-14,YS+20,'= wave 1 + wave 2',{a:'end',s:11,c:MU});
   h+=`<path d="M${X0} ${YS-2*A}H${X1}M${X0} ${YS+2*A}H${X1}" stroke="${MU}" stroke-width=".6" stroke-dasharray="2 5"/>`+D.t(X1,YS-2*A-6,'twice the height of one wave',{a:'end',s:10.5,c:MU});
   PTS.forEach(x=>{h+=`<path d="M${x} ${Y1-A-4}V${YS+2*A+6}" stroke="${MU}" stroke-width=".8" stroke-dasharray="1.5 3"/><circle cx="${x}" cy="${(Y1-A*w(x,0)).toFixed(1)}" r="3.5" fill="${B}"/>`});
   h+=D.t(X0,YS+2*A+30,'At each dotted line: blue arrow = height of wave 1, red arrow on top = height of wave 2, black dot = wave 1 + wave 2.',{s:11.5,c:MU});
   if(k===2)h+=D.ref('v_con',[X0-12,YS+2*A+54],D.t(X0,YS+2*A+58,'Crest on crest: wave 1 + wave 2 is twice as high, with an unchanged wavelength (constructive interference).',{s:13,b:1}));
   if(k===3&&mid)h+=D.t(X0,YS+2*A+58,'Sliding wave 2: the crests of wave 2 move towards the troughs of wave 1 …',{s:13,b:1,c:MU});
   if(k>=4||(k===3&&!mid))h+=D.ref('v_des',[X0-12,YS+2*A+54],D.t(X0,YS+2*A+58,'Crest on trough: at every point the two heights cancel, wave 1 + wave 2 is zero (destructive interference).',{s:13,b:1}));
   h+=`<g id="dyn"></g>`;
   q('#a').innerHTML=h;renderTex(q('#a'));si=k0};
  const draw=(k,ph)=>{const mid=k===3&&ph<1,key=k+(mid?'m':'');if(key!==built){still(k,mid);built=key}
   const show2=k>=1,sum=k>=2,s=k<3?0:k===3?.5*ease(ph):.5,o2=k===1?fade(ph):1,oS=k===2?fade(ph):1;
   let h='';
   if(show2){h+=`<g opacity="${o2.toFixed(3)}"><path d="${WV.path(X0,X1,x=>Y2-A*w(x,s),2)}" fill="none" stroke="${R}" stroke-width="2.4"/>`;
    PTS.forEach(x=>{h+=`<circle cx="${x}" cy="${(Y2-A*w(x,s)).toFixed(1)}" r="3.5" fill="${R}"/>`});h+='</g>';
    if(s>.01){const xe=X0+LP/4+s*LP;h+=D.arrow(`M${X0+LP/4} ${Y2-A-12}H${xe.toFixed(1)}`,R,1.4)+`<text x="${(xe+8).toFixed(1)}" y="${Y2-A-8}" font-size="11.5" font-weight="700" fill="${R}">slid by ${s.toFixed(2)} <tspan font-family="KaTeX_Math" font-style="italic" font-weight="400" font-size="13">λ</tspan></text>`}}
   if(sum){h+=`<g opacity="${oS.toFixed(3)}">`;
    PTS.forEach(x=>{const a=w(x,0),b=w(x,s),y1=YS-A*a,y2=y1-A*b;
     if(Math.abs(a)>.08)h+=D.arrow(`M${x-4} ${YS}V${y1.toFixed(1)}`,B,2.2);
     if(Math.abs(b)>.08)h+=D.arrow(`M${x+4} ${y1.toFixed(1)}V${y2.toFixed(1)}`,R,2.2);
     h+=`<circle cx="${x}" cy="${y2.toFixed(1)}" r="4" fill="currentColor"/>`});
    h+=`<path d="${WV.path(X0,X1,x=>YS-A*(w(x,0)+w(x,s)),2)}" fill="none" stroke="currentColor" stroke-width="${k===4?3.4:2.6}"/></g>`}
   q('#dyn').innerHTML=h};
  stepPlayer(svg,{y:556,n:5,dur:1.6,step:draw,say:k=>[
   'wave 1 alone, frozen at one instant',
   'wave 2, identical, arrives in step with wave 1',
   'add the two heights at every point: blue arrow, then red arrow on top',
   'slide wave 2 by half a wavelength, and add again as it moves',
   'half a wavelength apart, crest meets trough everywhere: nothing is left'][k]});
 },
 foot:'Both waves are drawn at one instant; as both waves travel on together, wave 1 + wave 2 keeps an unchanged shape. Heights are in units of one wave’s amplitude.'
});
