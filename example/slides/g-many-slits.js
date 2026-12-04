/* Part 2 · many slits, interactive: number of slits N and viewing angle θ.
   ① top view of N slits with the extra path between neighbours; ② the arrows of all slits added at the chosen angle (as on slide g-phasor);
   ③ brightness against angle: principal maxima at d sin θ = mλ, N − 2 secondary maxima between neighbouring principal maxima. */
SLIDES.push({
 title:'More slits leave the directions of bright lines unchanged and make each line narrower',
 concept:'principal and secondary maxima of N slits',
 terms:[
  {name:'principal maximum',forms:['principal maximum','principal maxima'],mean:'a bright line of N slits, where d sin θ = mλ and all arrows line up'},
  {name:'secondary maximum',forms:['secondary maximum','secondary maxima'],mean:'one of the N − 2 weak bumps between two neighbouring principal maxima'},
 ],
 wide:true,
 facts:[
  {group:'Recalled from Part 1',ref:'o_trig',html:'Seen far away at angle $\\theta$, neighbouring slits a distance $d$ apart differ in path by $d\\sin\\theta$.'},
  {ref:'o_order',html:'Neighbouring slits are bright where $d\\sin\\theta=m\\lambda$ (slide {{b-path}}), for any number of slits.'},
  {group:'Many slits',ref:'o_sec',html:'With $N$ slits, directions with $d\\sin\\theta=m\\lambda$ stay bright (principal maxima); between two neighbouring principal maxima lie $N-2$ weak secondary maxima, and principal maxima get narrower.'},
  {ref:'o_inf',src:['o_310','o_inf'],html:'As slits are added, principal maxima get brighter and narrower; a <b>grating</b> has so many slits that only principal maxima remain, <b>very bright and very narrow</b>.'},
  {group:'In the drawing',ref:'phstep',src:[],html:'② is the arrow chain of slide {{g-phasor}} at the angle set below: one phase step = $d\\sin\\theta/\\lambda$ full turns, and the chain is straight exactly at the orders (AI).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 580" role="img" aria-label="Interactive: a plane wave hits N slits; rays leave at angle theta with path difference d sin theta between neighbours; the arrows of all slits added at that angle; brightness against angle with principal and secondary maxima" style="color:var(--ink);touch-action:none">${DEFS}
 <g id="p2a"></g><path d="M0 310H1000" stroke="var(--line)"/><g id="p2b"></g><path d="M0 500H1000" stroke="var(--line)"/><g class="knobs"></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s);const IDX=si;
  const DL=3.2;   // slit spacing in wavelengths (AI choice, as on slide o-intro)
  knobs(svg,[
   {id:'N',x0:220,x1:840,y:530,v:3,choices:['2','3','4','5','6','8','10','12'],label:'number of slits $N$'},
   {id:'th',x0:220,x1:840,y:562,min:-50,max:50,v:12,step:.2,label:'viewing angle $\\theta$',fmt:v=>`${v.toFixed(1)}°`}
  ],st=>{const k0=si;si=IDX;
   const th=st.th*Math.PI/180,N=[2,3,4,5,6,8,10,12][st.N],a=2*Math.PI*DL*Math.sin(th),pitch=Math.min(26,140/(N-1)),xs=200,yc=180,ys=j=>yc+(j-(N-1)/2)*pitch;
   let g=D.t(0,16,`① Top view: a plane wave hits $N$ slits $d$ apart (here $d=${DL}\\lambda$ (AI)); rays leave at angle $\\theta$`,{b:1,s:11.5});
   // incoming crests
   for(let k=0;k<6;k++)g+=`<path d="M${40+k*26} ${ys(0)-24}V${ys(N-1)+24}" stroke="var(--t-red)" stroke-width="1.4" opacity=".55"/>`;
   g+=D.arrow(`M20 ${yc}H70`,'var(--t-red)',1.8)+D.t(14,ys(0)-34,'plane wave',{s:9.5});
   // the plate with slits
   g+=`<path d="M${xs} 40V${ys(0)-4}" stroke="currentColor" stroke-width="5"/>`;
   for(let j=0;j<N;j++){const y0=ys(j)+4,y1=j<N-1?ys(j+1)-4:296;g+=`<path d="M${xs} ${y0}V${y1}" stroke="currentColor" stroke-width="5"/>`}
   // rays at θ
   const R=110,dx=Math.cos(th),dy=-Math.sin(th);
   for(let j=0;j<N;j++)g+=`<path d="M${xs} ${ys(j)}L${xs+R*dx} ${ys(j)+R*dy}" stroke="var(--t-red)" stroke-width="1.3" opacity=".8"/>`;
   // extra path between the first two slits
   const tD=(ys(1)-ys(0))*Math.sin(th),fx=xs+tD*dx,fy=ys(1)+tD*dy;
   g+=D.ref('o_trig',[xs-30,ys(0)-6],`<path d="M${xs} ${ys(0)}L${fx.toFixed(1)} ${fy.toFixed(1)}" stroke="var(--t-blue)" stroke-width="1.4" stroke-dasharray="3 2"/>`
     +`<path d="M${xs} ${ys(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}" stroke="var(--t-blue)" stroke-width="3.4"/>`);
   g+=D.t(330,296,'blue: extra path between neighbouring slits (zoom ↑)',{s:10,b:1,c:'var(--t-blue)'});
   // zoomed inset: two neighbouring slits and the right triangle
   {const ix=440,iy0=80,ip=110,S0=[ix,iy0],S1=[ix,iy0+ip],t=ip*Math.sin(th),F=[S1[0]+t*dx,S1[1]+t*dy];
    g+=`<rect x="${ix-30}" y="${iy0-44}" width="200" height="${ip+96}" rx="6" fill="var(--card)" stroke="var(--line)"/>`+D.t(ix-22,iy0-28,'zoom: two neighbouring slits',{s:9.5,b:1,c:'var(--mute)'});
    g+=`<path d="M${S0[0]} ${S0[1]}L${S0[0]+120*dx} ${S0[1]+120*dy}M${S1[0]} ${S1[1]}L${S1[0]+120*dx} ${S1[1]+120*dy}" stroke="var(--t-red)" stroke-width="1.4"/>`;
    g+=`<circle cx="${S0[0]}" cy="${S0[1]}" r="3.5" fill="currentColor"/><circle cx="${S1[0]}" cy="${S1[1]}" r="3.5" fill="currentColor"/>`;
    g+=`<path d="M${S0[0]} ${S0[1]}V${S1[1]}" stroke="currentColor" stroke-dasharray="2 2"/>`+D.t(ix-8,iy0+ip/2+4,'$d$',{s:12,b:1,a:'end'});
    g+=D.cell('o_trig',`<path d="M${S0[0]} ${S0[1]}L${F[0].toFixed(1)} ${F[1].toFixed(1)}" stroke="var(--t-blue)" stroke-width="1.2" stroke-dasharray="4 3"/><path d="M${S1[0]} ${S1[1]}L${F[0].toFixed(1)} ${F[1].toFixed(1)}" stroke="var(--t-blue)" stroke-width="4"/>`
      +D.t(ix+80,iy0+ip+20,'$d\\sin\\theta$',{s:12,b:1,c:'var(--t-blue)'}));
    g+=D.t(ix-22,iy0+ip+44,'dashed blue: a wavefront (⊥ rays)',{s:9,c:'var(--mute)'})}
   // ② the arrows of all slits added
   g+=D.t(660,16,'② Arrows of all slits added, at this angle',{b:1,s:11.5});
   const ch=WV.chain(810,150,N,a,Math.min(24,200/N),'var(--t-red)');g+=ch.d+D.arrow(`M${ch.ox.toFixed(1)} ${ch.oy.toFixed(1)}L${ch.ex.toFixed(1)} ${ch.ey.toFixed(1)}`,'currentColor',2.6);
   const ps=WV.wrap(DL*Math.sin(th));
   g+=D.ref('phstep',[648,272],D.t(660,276,`phase step = ${ps.toFixed(2)} turn (after whole turns); brightness ${WV.grat(N,a).toFixed(2)} (AI)`,{s:10}));
   q('#p2a').innerHTML=g;renderTex(q('#p2a'));
   // ③ brightness against angle
   const X0=60,X1=980,Y0=480,H=118,xa=t=>X0+(t+60)/120*(X1-X0);
   let b=D.t(0,332,'③ Brightness against angle, scaled so a principal maximum is 1',{b:1,s:11.5});
   b+=`<path d="M${X0} ${Y0}H${X1}" stroke="currentColor"/>`;
   b+=`<g class="axis">${[-60,-30,0,30,60].map(t=>`<text x="${xa(t)}" y="${Y0+13}" font-size="9" text-anchor="middle" fill="var(--mute)">${t}°</text>`).join('')}</g>`;
   b+=`<path d="${WV.path(X0,X1,x=>{const t=((x-X0)/(X1-X0)*120-60)*Math.PI/180;return Y0-H*WV.grat(N,2*Math.PI*DL*Math.sin(t))},1)}L${X1} ${Y0}L${X0} ${Y0}Z" fill="var(--t-red)" fill-opacity=".12" stroke="var(--t-red)" stroke-width="1.5"/>`;
   for(let m=-2;m<=2;m++){const t=Math.asin(m/DL)*180/Math.PI;b+=D.t(xa(t),Y0-H-8,`$m=${m}$`,{a:'middle',s:9.5,b:1})}
   b+=D.ref('o_order',[xa(0)-28,Y0-H-12],'');
   b+=`<path d="M${xa(st.th)} ${Y0}V${Y0-H-2}" stroke="var(--hlb)" stroke-width="2"/><circle cx="${xa(st.th)}" cy="${Y0-H*WV.grat(N,a)}" r="6" fill="var(--hlb)" stroke="currentColor"/>`;
   b+=D.ref('o_sec',[738,328],D.t(990,332,`between two orders: $N-2$ = ${N-2} small bumps`,{s:10,a:'end'}));
   q('#p2b').innerHTML=b;renderTex(q('#p2b'));si=k0;
  })},
 foot:'① is not to scale. ③ is the multiple-slit result of OpenStax §3.3, computed for the chosen $N$ and slit spacing with slit width ignored (AI).'
});
