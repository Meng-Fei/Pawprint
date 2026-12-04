/* Answer: white light through a grating of 10,000 lines per cm onto a screen 2.00 m away (OpenStax Vol. 3, Example 4.5), computed on the page.
   a: seen from above, the first-order fan of colours on both sides, the screen positions of 380 nm and 760 nm, a wavelength slider with its reading chain.
   b: the first-order part of the screen seen face-on, colours computed from the sum of the waves: two slits with the same spacing against the grating. */
SLIDES.push({
 title:'Answer: colours leave a grating at different angles in narrow lines, so white light becomes a clean rainbow',
 prop:'<b>Putting both parts together.</b> Part 1: a colour of wavelength $\\lambda$ is bright where $d\\sin\\theta=m\\lambda$, so in the first order ($m=1$) every colour leaves at a different angle, longer wavelengths at larger angles. Part 2: with many slits each of these bright lines is very narrow, so neighbouring colours do not overlap. A grating therefore spreads white light into a rainbow on a screen. Two slits with equal spacing send every colour to an equal angle, but each line from two slits is so broad that colours mix.',
 concept:'answer: dispersion of white light by a grating',
 terms:[
  {name:'first order',forms:['first order','first-order'],mean:'the bright lines with m = 1, the first ones on each side of the straight-through beam'},
 ],
 symbols:[
  {tex:'L',mean:'the distance from the grating to the screen'},
  {tex:'y',mean:'the distance along the screen from the straight-through spot to a bright line'},
 ],
 wide:true,
 facts:[
  {group:'OpenStax Example 4.5',ref:'o_10k',src:['o_10k','o_45'],html:'A grating with <b>10,000 lines per centimeter</b>; white light; a screen <b>2.00 m</b> away; first order.'},
  {ref:'o_d45',html:'Each line is separated by 1/10,000 of a centimeter; the ends of visible light are <b>violet 380 nm</b> and <b>red 760 nm</b>.'},
  {ref:'o_order',html:'Each wavelength is bright where $d\\sin\\theta=m\\lambda$ (slide {{b-path}}).'},
  {ref:'o_disp',html:'The more a grating spreads out the wavelengths, the more detail can be seen in a spectrum.'},
  {ref:'o_inf',html:'With very many slits only the principal maxima remain, very bright and very narrow (slide {{g-phasor}}).'},
  {group:'Computed on this page',ref:'as_ai',src:[],html:'$d$, the angles, the screen positions and the width of the rainbow are computed here from the cited inputs with $\\sin\\theta=\\lambda/d$ and $y=L\\tan\\theta$ (AI); these values agree with Example 4.5. The colours in b are a sum over wavelengths every 5 nm of the computed brightness, with 2 and with 60 slits, and the screen colour of each wavelength is approximate (AI).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 790" role="img" aria-label="Panel a: seen from above, white light hits a grating and fans out into colours, violet at a smaller angle and red at a larger one, on both sides; the screen positions of 380 and 760 nanometres are marked. Panel b: the first-order part of the screen seen face-on: two slits give washed-out mixed colours, the grating a clean rainbow." style="color:var(--ink);touch-action:none">${DEFS}<g id="a"></g><g id="b" transform="translate(0,26)"></g><g class="knobs"></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s),MU='var(--mute)';const IDX=si;
  const dnm=1e7/1e4,Lm=2.00;                       // slit spacing in nm (1 cm / 10,000), screen distance in m
  const th=nm=>Math.asin(nm/dnm),Y=nm=>Lm*Math.tan(th(nm));
  const XG=170,YC=250,S=80;                        // grating x, axis y, drawing units per metre
  const XSc=XG+Lm*S;
  // approximate screen colour of a wavelength, as r, g, b in 0..1 (AI)
  const rgb=nm=>{let r=0,g=0,b=0;if(nm<440){r=(440-nm)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=(510-nm)/20}else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=(645-nm)/65}else r=1;
   const f=nm<420?.3+.7*(nm-380)/40:nm>700?.3+.7*(760-nm)/60:1;return [r*f,g*f,b*f]};
  const redraw=st=>{const k0=si;si=IDX;const nm=st.lam;
   let h=D.t(30,24,'a  ·  Seen from above: white light through a grating, first order on both sides',{s:12.5,b:1});
   // white beam and grating
   h+=`<rect x="30" y="${YC-8}" width="${XG-32}" height="16" fill="#ccc"/>`+D.t(34,YC-16,'white light',{s:11});
   h+=`<rect x="${XG-3}" y="${YC-60}" width="6" height="120" fill="currentColor"/>`;
   for(let j=0;j<40;j++)h+=`<rect x="${XG-4}" y="${YC-20+j}" width="8" height=".5" fill="var(--card)"/>`;
   h+=D.ref('o_10k',[XG-40,YC+86],D.t(XG-28,YC+90,'grating: 10,000 lines per cm',{s:11}));
   // straight-through beam and the screen
   h+=`<path d="M${XG} ${YC}H${XSc}" stroke="#bbb" stroke-width="3"/>`;
   h+=`<path d="M${XSc} ${YC-Y(760)*S-24}V${YC+Y(760)*S+24}" stroke="currentColor" stroke-width="3"/>`+D.t(XSc+8,YC-Y(760)*S-12,'screen',{s:11});
   h+=D.ref('o_45',[XG+Lm*S/2-56,YC+Y(760)*S+44],D.dim(XG,XSc,YC+Y(760)*S+36,'$L$ = 2.00 m',{s:11.5}));
   // the fan of colours, both sides
   for(let w=380;w<=760;w+=10){const c=WV.col(Math.min(700,Math.max(400,w))),y=Y(w)*S;[1,-1].forEach(sg=>{h+=`<path d="M${XG} ${YC}L${XSc} ${(YC-sg*y).toFixed(1)}" stroke="${c}" stroke-width="1.6" opacity=".55"/>`})}
   // the two ends, marked on the screen
   [[380,'violet 380 nm'],[760,'red 760 nm']].forEach(([w,l])=>{const y=YC-Y(w)*S;h+=`<path d="M${XSc-6} ${y.toFixed(1)}H${XSc+6}" stroke="currentColor" stroke-width="2"/>`+D.t(XSc+12,y+4,`${l}: $y$ = ${Y(w).toFixed(3)} m (AI)`,{s:11.5,b:1})});
   h+=`<path d="M${XSc+250} ${(YC-Y(380)*S).toFixed(1)}V${(YC-Y(760)*S).toFixed(1)}" stroke="currentColor"/>`+D.t(XSc+258,YC-(Y(380)+Y(760))/2*S+4,`rainbow ${(Y(760)-Y(380)).toFixed(2)} m wide (AI)`,{s:12,b:1});
   // the selected wavelength and its reading chain
   const y=Y(nm)*S,c=WV.col(Math.min(700,Math.max(400,nm)));
   h+=`<path d="M${XG} ${YC}L${XSc} ${(YC-y).toFixed(1)}" stroke="${c}" stroke-width="4"/><circle cx="${XSc}" cy="${(YC-y).toFixed(1)}" r="6" fill="${c}" stroke="currentColor"/>`;
   h+=`<path d="M${XG+44} ${YC}A44 44 0 0 0 ${(XG+44*Math.cos(th(nm))).toFixed(1)} ${(YC-44*Math.sin(th(nm))).toFixed(1)}" fill="none" stroke="currentColor"/>`+D.t(XG+50,YC-10,'$\\theta$',{s:12,b:1});
   h+=D.ref('o_d45',[540,388],D.t(552,392,`$d$ = 1 cm / 10,000 = ${(dnm/1000).toFixed(3)} µm (AI)`,{s:11.5}));
   h+=D.ref('as_ai',[540,410],D.t(552,414,`$\\lambda$ = ${nm} nm: $\\sin\\theta=\\lambda/d$ = ${(nm/dnm).toFixed(3)}, $\\theta$ = ${(th(nm)*180/Math.PI).toFixed(2)}°, $y=L\\tan\\theta$ = ${Y(nm).toFixed(3)} m (AI)`,{s:11.5,b:1}));
   h+=D.thumb('b-path',760,120,200,90,{label:'why bright at dsinθ = mλ'});
   h+=`<path d="M0 506H1000" stroke="var(--line)"/>`;
   q('#a').innerHTML=h;renderTex(q('#a'));si=k0};
  knobs(svg,[{id:'lam',x0:240,x1:840,y:756,min:380,max:760,v:550,step:5,label:'wavelength $\\lambda$',fmt:v=>`${v} nm`}],redraw);
  // b: the first-order part of the screen, face-on
  {const k0=si;si=IDX;let h=D.t(30,508,'b  ·  First-order part of a screen, seen face-on, at equal slit spacing: two slits against a grating',{s:12.5,b:1});
   const u0=.25,u1=1.35,X0=260,X1=960,U=x=>u0+(x-X0)/(X1-X0)*(u1-u0);
   const strip=(y0,N,lab)=>{const cols=[];for(let x=X0;x<X1;x+=2){const u=U(x),sn=Math.sin(Math.atan(u));let c=[0,0,0];
     for(let w=380;w<=760;w+=5){const I=WV.grat(N,2*Math.PI*dnm*sn/w),k=rgb(w);c=c.map((v,i)=>v+I*k[i])}cols.push(c)}
    const mx=Math.max(...cols.flat());let g=`<rect x="${X0}" y="${y0}" width="${X1-X0}" height="40" fill="#000"/>`;
    cols.forEach((c,i)=>{g+=`<rect x="${X0+2*i}" y="${y0}" width="2.3" height="40" fill="rgb(${c.map(v=>Math.round(255*Math.min(1,1.6*v/mx))).join(',')})"/>`});
    return g+D.t(X0-12,y0+25,lab,{a:'end',s:11.5,b:1})};
   h+=strip(526,2,'two slits');
   h+=strip(586,60,'grating');
   [380,760].forEach(w=>{const x=X0+(Y(w)/Lm-u0)/(u1-u0)*(X1-X0);h+=`<path d="M${x.toFixed(1)} 520V632" stroke="currentColor" stroke-dasharray="3 3"/>`+D.ref('o_d45',[x-30,644],D.t(x,648,`${w} nm`,{a:'middle',s:11}))});
   
   h+=D.thumb('g-phasor',32,560,150,70,{label:'why many slits: thin'});
   h+=D.ref('o_disp',[248,676],D.t(260,680,'Same angles in both rows; only the grating’s narrow lines keep the colours apart.',{s:13,b:1}));
   q('#b').innerHTML=h;renderTex(q('#b'));si=k0}
 },
 foot:'Panel a is drawn to scale (AI). Row “grating” uses 60 slits, enough to separate the colours at this picture’s resolution; a real grating lights thousands.'
});
