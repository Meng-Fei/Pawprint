/* Part 1 · definition page: path difference d sin θ and the bright directions d sin θ = mλ (OpenStax Vol. 3, §3.1–3.2, Eqs. 3.1–3.3).
   a: two slits seen from above, rays to a far point at angle θ, crest marks along each ray, the extra path of the lower ray;
      right, the two waves as they arrive and their sum. Slider: the angle θ.
   b: the definition as a displayed formula with a leader on every symbol, and the bright directions for the slit spacing used here. */
SLIDES.push({
 title:'Definition: two slits $d$ apart, seen at angle $\\theta$, differ in path by $d\\sin\\theta$ and are bright where $d\\sin\\theta=m\\lambda$',
 prop:'<b>Definition.</b> One wave reaches both slits, so both slits send out waves in step. Seen from far away at angle $\\theta$, the two paths are parallel, and the path from the lower slit is longer by $d\\sin\\theta$ (the short side of the small right triangle). If this extra path is a whole number $m$ of wavelengths, the two waves arrive crest on crest and add (slide {{b-superpose}}): this direction is bright. If the extra path is a whole number and a half of wavelengths, the two waves cancel: dark. $m$ is called the order.',
 concept:'path difference; bright directions of two slits; order',
 terms:[
  {name:'path difference',forms:['path difference','extra path'],mean:'how much farther the light from one slit travels than the light from the other, to the same far point'},
  {name:'order',forms:['order'],mean:'the whole number m of wavelengths in the path difference of a bright direction; m = 0 is straight ahead'},
  {name:'slit spacing',forms:['slit spacing'],mean:'the distance d between neighbouring slits, centre to centre'},
 ],
 symbols:[
  {tex:'d',mean:'the distance between neighbouring slits, centre to centre'},
  {tex:'\\theta',mean:'the angle between the direction looked at and the original direction of the beam'},
  {tex:'m',mean:'the order: a whole number 0, ±1, ±2, … (bright directions have d sin θ = mλ)'},
 ],
 wide:true,
 facts:[
  {group:'From OpenStax',ref:'o_halfwhole',src:['o_halfwhole','v_des'],html:'Waves start from the slits in phase. If two paths differ by half a wavelength, the waves arrive crest to trough and interfere destructively; if two paths differ by a whole wavelength, the waves arrive crest to crest, constructively. Vol. 1 states the cancelling for any two identical waves half a wavelength out of step.'},
  {ref:'o_parallel',html:'When the screen is far away compared with the distance between the slits, the two paths are essentially parallel.'},
  {ref:'o_trig',html:'Simple trigonometry then gives the path difference $d\\sin\\theta$.'},
  {ref:'o_order',html:'Bright (constructive) where $d\\sin\\theta=m\\lambda$, $m=0,\\pm1,\\pm2,\\ldots$; dark where $d\\sin\\theta=(m+\\tfrac12)\\lambda$.'},
  {ref:'o_dist',html:'Here $\\lambda$ is the wavelength, $d$ the distance between the slits, $\\theta$ the angle from the original direction of the incoming beam; $m$ is called the <b>order</b> of the interference.'},
  {group:'In the drawing',ref:'bp_ai',src:[],html:'The slits are drawn 3.2 wavelengths apart, as on slide {{o-intro}}; the crest marks, the waves on the right and the angles in panel b are computed from that spacing (AI).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 740" role="img" aria-label="Panel a: two slits seen from above, two parallel rays leaving at angle theta, crest marks along each ray, the extra path of the lower ray in blue; on the right the two arriving waves and their sum. Panel b: the formula d sin theta equals m lambda with a label on each symbol." style="color:var(--ink);touch-action:none">${DEFS}<g id="a"></g><g id="b" transform="translate(0,34)"></g><g class="knobs"></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s),B='var(--t-blue)',R='var(--t-red)',G='var(--t-green)',MU='var(--mute)';const IDX=si;
  const DL=3.2,XS=170,Y1=140,Y2=240,DP=Y2-Y1,LP=DP/DL,RL=170;   // slit spacing in drawing units, wavelength in drawing units
  const redraw=st=>{const k0=si;si=IDX;const th=st.th*Math.PI/180,ux=Math.cos(th),uy=-Math.sin(th),ex=DL*Math.sin(th);   // extra path in wavelengths
   let h=D.t(30,24,'a  ·  Two slits seen from above; far away, both rays leave at one angle $\\theta$',{s:12.5,b:1});
   // incoming beam and the plate
   for(let k=0;k<4;k++)h+=`<path d="M${50+k*LP} ${Y1-30}V${Y2+30}" stroke="${R}" stroke-width="1.2" opacity=".5"/>`;
   h+=D.t(40,Y2+46,'one wave reaches',{s:11,c:MU})+D.t(40,Y2+60,'both slits',{s:11,c:MU});
   h+=`<path d="M${XS} 70V${Y1-6}M${XS} ${Y1+6}V${Y2-6}M${XS} ${Y2+6}V300" stroke="currentColor" stroke-width="6"/>`;
   h+=`<path d="M${XS-26} ${Y1}H${XS-16}M${XS-26} ${Y2}H${XS-16}M${XS-21} ${Y1}V${Y2}" stroke="currentColor"/>`+D.t(XS-28,(Y1+Y2)/2+5,'$d$',{a:'end',s:14,b:1});
   // the two rays, with a crest mark every wavelength from the slit
   [[Y1,B],[Y2,R]].forEach(([y,c])=>{h+=`<path d="M${XS} ${y}L${XS+RL*ux} ${y+RL*uy}" stroke="${c}" stroke-width="2"/>`;
    for(let n=1;n*LP<RL;n++){const px=XS+n*LP*ux,py=y+n*LP*uy;h+=`<path d="M${(px-6*uy).toFixed(1)} ${(py+6*ux).toFixed(1)}L${(px+6*uy).toFixed(1)} ${(py-6*ux).toFixed(1)}" stroke="${c}" stroke-width="2"/>`}});
   h+=D.t(XS+RL*ux+8,Y2+RL*uy+16,'to a far point',{s:11,c:MU});
   // the right triangle: from slit 1 perpendicular onto ray 2; the extra path of ray 2
   const F=[XS+DP*Math.sin(th)*ux,Y2+DP*Math.sin(th)*uy];
   h+=`<path d="M${XS} ${Y1}L${F[0].toFixed(1)} ${F[1].toFixed(1)}" stroke="currentColor" stroke-dasharray="4 3"/>`;
   h+=D.ref('o_trig',[F[0]+14,F[1]-12],D.tag('xp',`<path d="M${XS} ${Y2}L${F[0].toFixed(1)} ${F[1].toFixed(1)}" stroke="${G}" stroke-width="6" stroke-opacity=".75"/>`));
   h+=D.note('xp',400,300,'extra path of the lower ray: $d\\sin\\theta$',{s:12,b:1,c:G});
   h+=`<path d="M${XS+34} ${Y2}A34 34 0 0 0 ${(XS+34*ux).toFixed(1)} ${(Y2+34*uy).toFixed(1)}" fill="none" stroke="currentColor"/>`+`<path d="M${XS} ${Y2}H${XS+60}" stroke="${MU}" stroke-dasharray="2 3"/>`+D.t(XS+62,Y2-4,'$\\theta$',{s:13,b:1});
   h+=D.ref('o_parallel',[28,326],D.t(40,330,'dashed: a line across both rays; past this line both paths are equally long',{s:11,c:MU}));
   // right: the two waves as they arrive, and their sum
   const X0=640,X1=960,LW=80,A=14,w=(x,s)=>Math.sin(2*Math.PI*((x-X0)/LW-s)),amp=Math.abs(2*Math.cos(Math.PI*ex));
   h+=D.t(X0-10,58,'arriving at the far point',{s:12,b:1});
   [[90,'from slit 1',B,0],[140,'from slit 2',R,ex]].forEach(([y,l,c,s])=>{h+=D.t(X0-10,y+4,l,{a:'end',s:11,c})+`<path d="${WV.path(X0,X1,x=>y-A*w(x,s),2)}" fill="none" stroke="${c}" stroke-width="2"/>`});
   h+=D.t(X0-10,214,'sum',{a:'end',s:11,b:1})+`<path d="M${X0} 214H${X1}" stroke="${MU}" stroke-width=".6"/><path d="${WV.path(X0,X1,x=>214-A*(w(x,0)+w(x,ex)),2)}" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
   const fr=ex-Math.round(ex),bright=Math.abs(fr)<.06,dark=Math.abs(Math.abs(fr)-.5)<.06;
   h+=D.t(X0-10,262,`extra path $d\\sin\\theta$ = ${ex.toFixed(2)} $\\lambda$ (AI)`,{s:12,b:1,c:G});
   h+=D.t(X0-10,284,bright?`a whole number of wavelengths: crest on crest, bright`:dark?'a whole number and a half: crest on trough, dark':`in between: the sum is ${(amp/2).toFixed(2)} of the bright height (AI)`,{s:12,b:1,c:bright?R:dark?MU:'currentColor'});
   h+=`<path d="M0 344H1000" stroke="var(--line)"/>`;
   q('#a').innerHTML=h;renderTex(q('#a'));si=k0};
  knobs(svg,[{id:'th',x0:240,x1:840,y:700,min:0,max:40,v:18.2,step:.1,label:'angle $\\theta$',fmt:v=>`${v.toFixed(1)}°`}],redraw);
  // b: the definition
  {const k0=si;si=IDX;let h=D.t(30,340,'b  ·  The definition: the bright directions of two slits',{s:12.5,b:1});
   h+=D.ref('o_order',[700,436],D.eq(500,460,'\\term{pd}{d\\sin\\theta}=\\term{m}{m}\\,\\term{lam}{\\lambda}',{s:38,a:'middle'},[
    {k:'pd',x:385,y:372,a:'middle',t:'path difference between the two slits’ light',s:12},
    {k:'m',x:560,y:394,t:'order: $m=0,\\pm1,\\pm2,\\ldots$',s:12},
    {k:'lam',x:640,y:520,t:'wavelength of the light',s:12}]));
   h+=D.t(150,540,'$d$ = distance between the slits, centre to centre',{s:13});
   h+=D.t(150,566,'$\\theta$ = angle from the direction of the incoming beam',{s:13});
   h+=D.ref('o_dist',[134,548],'');
   const T=[0,1,2,3].map(m=>Math.asin(m/DL)*180/Math.PI);
   h+=D.ref('bp_ai',[18,604],D.t(30,608,`e.g. slits 3.2 wavelengths apart, as on slide {{o-intro}}: bright at $\\theta$ = ${T.map(t=>t.toFixed(1)+'°').join(', ')} for $m$ = 0, 1, 2, 3; $m$ = 4 would need $\\sin\\theta$ > 1, so order 4 does not exist`,{s:12}));
   h+=D.t(30,630,'Dark halfway in between, where $d\\sin\\theta=(m+\\tfrac12)\\lambda$.',{s:12,c:MU});
   q('#b').innerHTML=h;renderTex(q('#b'));si=k0}
 },
 foot:'Panel a is drawn for a far screen, so the two rays are parallel; near the slits the real rays meet at the screen at a slightly different angle.'
});
