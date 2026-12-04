/* Opening: the question of this example.
   a: the experiment as a 3D bench after OpenStax Fig. 3.3 (drag to turn it): two slits with a laser, a grating with that laser,
      the grating with white light (Fig. 4.14 b); the stripes on the screen are computed from the sum of the waves.
   b: one laser through two slits; c: the same laser through a grating with the same spacing between neighbouring slits.
   Left of each row the set-up seen from above, right the screen seen face-on with its brightness computed from the sum of the waves.
   Dashed lines join the bright lines of a and b: same directions, the grating's lines far narrower.
   d: the plan of this example, one thumbnail per part. */
SLIDES.push({
 title:'Question: a grating gives bright lines in the directions two slits give, but far narrower — why?',
 prop:'<b>Motivation.</b> Instruments that split light into colours use gratings rather than two slits, because a grating forms a sharper pattern. Panel a builds the experiment as a bench you can turn, after the double-slit drawing in OpenStax, and switches between two slits, a grating and white light. Row b sends one laser through two slits; row c sends that laser through a grating whose neighbouring slits are as far apart as the two slits of row b. Both rows have bright lines in equal directions, but each line from the grating is far narrower. Part 1 finds where bright lines sit, Part 2 shows why more slits make each line narrower, and slide {{a-spectrum}} applies both parts to white light.',
 concept:'the question: equal directions, narrower lines',
 ahead:['interference'],
 wide:true,
 facts:[
  {group:'From OpenStax',ref:'o_fig33',html:'OpenStax Figure 3.3 draws the double-slit interference experiment using monochromatic light and narrow slits.'},
  {ref:'o_young',html:'In Young’s experiment light from two pinholes falls on a screen and makes a pattern of bright and dark spots, called fringes; only interference explains fringes.'},
  {ref:'o_narrow',html:'Slits are taken to be so narrow that each slit acts as a point source of waves.'},
  {ref:'o_many',html:'Most modern uses of slit interference use not two slits but many: an optical element with very many slits is called a <b>diffraction grating</b>.'},
  {ref:'o_10k',html:'Gratings with <b>10,000 lines per centimeter</b> are readily available.'},
  {ref:'o_fig414',html:'Figure 4.14 (b): with white light on a grating, the central maximum is white and the higher-order maxima spread white light into a rainbow of colours.'},
  {ref:'o_45',src:['o_10k','o_45'],html:'Example 4.5: a grating with 10,000 lines per centimeter, white light, a screen <b>2.00 m</b> away.'},
  {ref:'o_d45',html:'Each line is separated by 1/10,000 of a centimeter; the ends of visible light are <b>violet 380 nm</b> and <b>red 760 nm</b>.'},
  {ref:'o_sharp',html:'Gratings are used to analyse light because gratings form a <b>sharper pattern than double slits</b>: bright fringes from a grating are narrower and brighter, dark regions darker.'},
  {group:'In the drawing',ref:'in_ai',src:[],html:'Panel a and rows b, c start with slits 3.2 wavelengths apart with the laser, and 1 µm apart with white light (Example 4.5); the slider under panel a changes the spacing in all three drawings at once; gratings are drawn with 20 slits, where a real grating lights thousands. The brightness at each point of a screen is found by adding the waves from all slits, as on slide {{g-many-slits}}; each row is scaled to the brightest line in that row. In panel a the bench is not to scale and the screen colour of each wavelength is approximate (AI).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 1245" role="img" aria-label="Panel a: a 3D bench with a laser, a plate with slits and a screen on stands; the screen shows computed bright stripes; three buttons switch between two slits, a grating and white light, and a slider changes the spacing of the slits in all drawings. Row b: a laser beam passes two slits and makes broad bright bands on a screen. Row c: the same beam passes a grating of many slits and makes thin bright lines in the same directions. Dashed lines join the bright lines of the two rows. Below, three thumbnails: Part 1, Part 2 and the answer." style="color:var(--ink);touch-action:none">${DEFS}<g id="p3"></g><g transform="translate(0,445)"><g id="a"></g><g id="c"></g></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s),R='var(--t-red)',MU='var(--mute)';
  const IDX0=si,L=110;let DL=3.2,ORD=[];   // DL: spacing of neighbouring slits in wavelengths, set by the slider
  const I=(N,u)=>WV.grat(N,2*Math.PI*DL*Math.sin(Math.atan(u)));      // brightness at screen position u = tan(angle)
  const X=u=>700+u*290,U=x=>(x-700)/290;                                  // face-on screen: position on the screen -> drawing x
  const th=m=>Math.asin(m/DL);                                            // the directions of the bright lines
  const row=(y0,N,head,sub)=>{const yc=y0+108,xs=200,xe=xs+L;let g=head+sub;
   // laser and beam
   g+=`<rect x="30" y="${yc-15}" width="72" height="30" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="1.4"/><circle cx="96" cy="${yc}" r="4" fill="${R}"/>`;
   g+=D.t(66,yc+34,'laser, one colour',{a:'middle',s:11});
   g+=`<rect x="102" y="${yc-12}" width="${xs-104}" height="24" fill="${R}" fill-opacity=".3"/>`;
   for(let k=0;k<4;k++)g+=`<path d="M${118+k*22} ${yc-12}V${yc+12}" stroke="${R}" stroke-width="1.2" opacity=".7"/>`;
   // the plate with its slits
   g+=`<rect x="${xs-4}" y="${yc-86}" width="8" height="172" fill="currentColor"/>`;
   if(N===2){[-6*DL/3.2,6*DL/3.2].forEach(o=>{g+=`<rect x="${xs-5}" y="${yc+o-2}" width="10" height="4" fill="var(--card)"/>`})}
   else{for(let j=0;j<N;j++)g+=`<rect x="${xs-5}" y="${(yc+(j-(N-1)/2)*1.2*DL/3.2-.3).toFixed(1)}" width="10" height=".6" fill="var(--card)"/>`}
   // light leaving in the bright directions: a wedge as wide as the line, and its middle
   const w=1/(2*N*DL),cl=v=>Math.max(-100,Math.min(100,v));
   ORD.forEach(m=>{const t=th(m),t1=Math.asin(Math.max(-1,m/DL-w)),t2=Math.asin(Math.min(1,m/DL+w));
    g+=`<path d="M${xs+4} ${yc}L${xe} ${(yc+cl(L*Math.tan(t1))).toFixed(1)}L${xe} ${(yc+cl(L*Math.tan(t2))).toFixed(1)}Z" fill="${R}" fill-opacity=".28"/>`;
    g+=`<path d="M${xs+4} ${yc}L${xe} ${(yc+L*Math.tan(t)).toFixed(1)}" stroke="${R}" stroke-width="1.2"/>`});
   g+=`<path d="M${xe} ${yc-104}V${yc+104}" stroke="currentColor" stroke-width="3"/>`+D.t(xe+8,yc-90,'screen',{s:11});
   // the screen seen face-on: computed brightness as a curve and as a strip
   const base=yc+8,top=yc-62;
   g+=`<path d="M420 ${base}H980" stroke="${MU}"/>`;
   g+=`<path d="${WV.path(420,980,x=>base-(base-top)*I(N,U(x)),1)}L980 ${base}L420 ${base}Z" fill="${R}" fill-opacity=".12" stroke="${R}" stroke-width="1.4"/>`;
   g+=`<rect x="420" y="${base+8}" width="560" height="26" fill="#111"/>`;
   for(let x=420;x<980;x+=2)g+=`<rect x="${x}" y="${base+8}" width="2.2" height="26" fill="${R}" fill-opacity="${I(N,U(x)).toFixed(3)}"/>`;
   g+=D.t(980,base+48,'position on the screen →',{a:'end',s:11,c:MU})+D.t(420,base+48,'brightness, scaled to the brightest line in this row (AI)',{s:11,c:MU});
   g+=D.arrow(`M${xe+30} ${yc+60}C${xe+60} ${yc+70} ${380} ${base+30} 412 ${base+22}`,MU,1.1)+D.t(xe+32,yc+84,'the screen,',{s:11,c:MU})+D.t(xe+32,yc+99,'seen face-on',{s:11,c:MU});
   return g};
  const drawRows=()=>{const k0=si;si=IDX0;let h='';
  ORD=[-3,-2,-1,0,1,2,3].filter(m=>Math.abs(m)<DL&&Math.abs(Math.tan(th(m)))<.95);   // bright directions that reach the face-on screen
  h+=D.ref('o_young',[22,26],D.t(34,30,'b  ·  Seen from above: one laser through two slits: broad, soft bright bands',{s:12.5,b:1}));
  h+=row(30,2,'','');
  h+=`<path d="M0 262H1000" stroke="var(--line)"/>`;
  h+=D.ref('o_10k',[22,290],D.t(34,294,'c  ·  That laser through a grating, slits as far apart as in row b: thin bright lines',{s:12.5,b:1}));
  h+=row(294,20,'',D.t(30,520,'20 slits drawn (a real grating: e.g. 10,000 lines per centimeter)',{s:11,c:MU}));
  // the same directions in a and b
  ORD.forEach(m=>{const x=X(Math.tan(th(m)));h+=`<path d="M${x.toFixed(1)} 78V444" stroke="currentColor" stroke-dasharray="3 4" stroke-opacity=".55"/>`});
  h+=D.ref('in_ai',[700-176,466],D.t(700,470,'dashed: bright directions shared by rows b and c',{a:'middle',s:11,b:1}));
  h+=D.ref('o_sharp',[22,556],D.t(34,560,'Equal directions in both rows; with many slits each bright line is far narrower.',{s:13.5,b:1}));
  h+=D.t(34,584,'So: <tspan fill="var(--t-blue)">where do bright lines sit</tspan>, and <tspan fill="var(--t-green)">why do more slits make each line narrower</tspan>?',{s:13.5,b:1});
  q('#a').innerHTML=h;renderTex(q('#a'));si=k0};
  drawRows();
  // a: the 3D bench. World: x sideways (the direction the pattern spreads), y up, z along the beam; plate at z = 0, screen at z = LS.
  {const IDX=si,LS=4.5,W=5.4,FL=-1.5,VIEW={az:2.45,el:.38},WH='#f3ecd2';
   let mode=0;
   const rgb=nm=>{let r=0,g=0,b=0;if(nm<440){r=(440-nm)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=(510-nm)/20}else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=(645-nm)/65}else r=1;
    const f=nm<420?.3+.7*(nm-380)/40:nm>700?.3+.7*(760-nm)/60:1;return [r*f,g*f,b*f]};   // approximate screen colour of a wavelength (AI)
   // perspective view of the world point p; returns [x, y, depth] with larger depth nearer to the eye
   const PR=()=>{const v=VIEW,ca=Math.cos(v.az),sa=Math.sin(v.az),ce=Math.cos(v.el),se=Math.sin(v.el),Dc=26,s=42,cx=450,cy=196;
    return p=>{const [x,y,z]=p,x1=x*ca+z*sa,z1=-x*sa+z*ca,d=y*se+z1*ce,k=Dc/(Dc-d);return [cx+s*k*x1,cy-s*k*(y*ce-z1*se),d]}};
   const quad=(P,pts,fill,op,o='')=>`<path d="${V3.path(P,pts)}Z" fill="${fill}" fill-opacity="${op}" ${o}/>`;
   const dep=(P,pts)=>pts.reduce((a,p)=>a+P(p)[2],0)/pts.length;
   // brightness and colour across the screen, computed from the sum of the waves of N slits
   const screen=()=>{const N=mode===0?2:20,n=540,out=[];
    if(mode<2){for(let i=0;i<n;i++){const X=-W+(i+.5)*2*W/n,sn=Math.sin(Math.atan(X/LS)),I=WV.grat(N,2*Math.PI*DL*sn);out.push([X,[1,.16,.16],I])}return out}
    const cols=[];for(let i=0;i<n;i++){const X=-W+(i+.5)*2*W/n,sn=Math.sin(Math.atan(X/LS));let c=[0,0,0];
     for(let w=380;w<=760;w+=5){const I=WV.grat(N,2*Math.PI*DL*312.5*sn/w),k=rgb(w);c=c.map((v,j)=>v+I*k[j])}cols.push([X,c])}
    const wr=[0,0,0];for(let w=380;w<=760;w+=5)rgb(w).forEach((v,j)=>wr[j]+=v);cols.forEach(o=>{o[1]=o[1].map((v,j)=>v/wr[j])});   // equal parts of every wavelength look white
    const m1=Math.max(...cols.filter(([X])=>Math.abs(X)>1).map(([,c])=>Math.max(...c)));
    return cols.map(([X,c])=>{const mx=Math.max(...c);return [X,mx>0?c.map(v=>v/mx):c,Math.min(1,1.3*mx/m1)]})};
   const draw=()=>{const k0=si;si=IDX;const P=PR(),N=mode===0?2:20,R='#e03030',items=[];
    let g=`<defs><clipPath id="p3clip"><rect x="0" y="38" width="1000" height="300"/></clipPath></defs><g class="r3d" clip-path="url(#p3clip)" style="cursor:grab"><rect x="20" y="40" width="960" height="300" fill="transparent"/>`;
    // the bench top (reference plane) with a faint grid, and the axes
    g+=quad(P,[[-6,FL,-5],[6,FL,-5],[6,FL,5.4],[-6,FL,5.4]],'var(--line)',.35,'stroke="var(--mute)" stroke-width=".6"');
    for(let z=-5;z<=5.4;z+=1)g+=V3.line(P,[-6,FL,z],[6,FL,z],'stroke="var(--line)" stroke-width=".6"');
    g+=V3.axes(P,[5.4,FL,-4.6],1.3,['x','y (up)','z (beam)'],false);
    const post=(x,y,z)=>V3.line(P,[x,y,z],[x,FL,z],'stroke="currentColor" stroke-width="2.4" stroke-opacity=".55"');
    // light source on its post
    {let s=post(0,-.3,-3.4)+V3.box(P,[-.4,.4],[-.3,.3],[-4.4,-2.6],mode===2?'#c9a227':'currentColor',.35);items.push({d:dep(P,[[0,0,-3.5]]),s})}
    // beam to the plate
    {const c=mode===2?WH:R,op=mode===2?.75:.4,y0=-.1,y1=.1,x0=-.42,x1=.42,z0=-2.6,z1=0;
     let s=quad(P,[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],c,op)+quad(P,[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],c,op)+quad(P,[[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],c,op);
     items.push({d:dep(P,[[0,0,-1.3]]),s})}
    // the plate: a thin box with vertical slits
    {let s=post(-1.2,-1.1,.05)+post(1.2,-1.1,.05)+V3.box(P,[-1.6,1.6],[-1.1,1.1],[0,.1],'currentColor',.55);
     const f=DL/3.2,xs=N===2?[-.18*f,.18*f]:Array.from({length:N},(_,j)=>(-.3+j*.6/(N-1))*f);
     [-.005,.105].forEach(z=>xs.forEach(x=>{s+=V3.line(P,[x,-.75,z],[x,.75,z],`stroke="var(--card)" stroke-width="${N===2?2.2:.9}"`)}));
     items.push({d:dep(P,[[0,0,.05]]),s})}
    // light leaving the plate: a wedge in the plane y = 0 for each bright direction, as wide as the bright line
    const X=sn=>LS*Math.tan(Math.asin(sn)),cl=v=>Math.max(-W,Math.min(W,v));
    const fan=(s1,s2,c,op)=>{if(s2<=-1||s1>=1)return;const a=[0,0,.1],b=[cl(X(Math.max(-.999,s1))),0,LS],e=[cl(X(Math.min(.999,s2))),0,LS];
     items.push({d:dep(P,[a,b,e]),s:quad(P,[a,b,e],c,op)})};
    if(mode<2){const w=1/(2*N*DL);for(let m=-3;m<=3;m++){const c=m/DL;if(Math.abs(c)>=1)continue;fan(c-w,c+w,R,N===2?.16:.3);
      if(Math.abs(X(c))<W)items.push({d:dep(P,[[0,0,0],[X(c),0,LS]]),s:V3.line(P,[0,0,.1],[X(c),0,LS],`stroke="${R}" stroke-width="1.1"`)})}}
    else{fan(-.02,.02,WH,.8);for(let w=380;w<760;w+=20){const k=rgb(w+10).map(v=>Math.round(255*v)).join(',');[1,-1].forEach(sg=>{const a=sg*w/(DL*312.5),b=sg*(w+20)/(DL*312.5);fan(Math.min(a,b),Math.max(a,b),`rgb(${k})`,.42)})}}
    // the screen: dark board on posts, computed stripes on the side facing the plate
    {let s=post(-4.6,-1.3,LS+.05)+post(4.6,-1.3,LS+.05)+V3.box(P,[-W,W],[-1.3,1.3],[LS,LS+.1],'#151515',.92);
     if(P([0,0,LS])[2]>P([0,0,LS+.1])[2])screen().forEach(([x,c,I])=>{if(I<.02)return;const h=2*W/540*1.7;s+=quad(P,[[x-h/2,-1.1,LS-.005],[x+h/2,-1.1,LS-.005],[x+h/2,1.1,LS-.005],[x-h/2,1.1,LS-.005]],`rgb(${c.map(v=>Math.round(255*v)).join(',')})`,I.toFixed(3),'stroke="none"')});
     items.push({d:dep(P,[[0,0,LS+.05]]),s})}
    items.sort((a,b)=>a.d-b.d).forEach(o=>{g+=o.s});g+='</g>';
    // labels
    const MU='var(--mute)';
    g+=V3.tag(P,[-.4,.3,-4.4],mode===2?'white light':'laser, one colour',-14,-30);
    g+=V3.tag(P,[-1.6,-1.1,0],N===2?'plate with two slits':'grating (20 slits drawn)',-40,40);
    g+=V3.tag(P,[-W,1.3,LS],'screen',16,-12);
    g+=V3.tag(P,[0,1.1,LS],mode===2?'central line: white':'central bright line',-8,-34,mode===2?'currentColor':R);
    if(mode===2){const sg=P([1,0,LS])[0]>P([-1,0,LS])[0]?1:-1;   // label the rainbow on the side that is drawn further right
     [[380,'violet, 380 nm',26],[760,'red, 760 nm',26]].forEach(([w,t,dy],i)=>{if(Math.abs(X(w/(DL*312.5)))>=W||!(w<DL*312.5))return;const q=P([sg*X(w/(DL*312.5)),-1.3,LS]),x=q[0]+(i?14:-14),y=q[1]+dy;
      g+=`<path d="M${q[0].toFixed(1)} ${q[1].toFixed(1)}L${x.toFixed(1)} ${(y-10).toFixed(1)}" stroke="currentColor" stroke-width=".8" opacity=".7"/>`+D.ref('o_d45',[i?x+8:x-8,y-4],D.t(i?x+20:x-20,y,t,{s:10.5,b:1,a:i?'start':'end'}))})}
    g+=D.ref('o_fig33',[22,22],D.t(34,26,'a  ·  The experiment as a bench, after OpenStax Figure 3.3 (drag to turn it); the screen is computed',{s:12.5,b:1}));
    const say=[`Two slits: broad, soft bright bands on the screen.`,`A grating with slits equally far apart: thin lines in the directions of the bands.`,`A grating with white light: a white central line, a rainbow on each side.`][mode];
    g+=D.ref(['o_young','o_sharp','o_fig414'][mode],[22,353],D.t(34,357,say,{s:13,b:1}));
    // the three set-ups, as buttons
    g+=D.t(204,384,'set-up',{a:'end',s:10.5,b:1});
    ['two slits, laser','grating, laser','grating, white light'].forEach((c,i)=>{const x=220+i*210,on=mode===i;
     g+=`<g class="p3b" data-v="${i}" style="cursor:pointer"><rect x="${x}" y="367" width="200" height="26" rx="5" fill="${on?'var(--hlb)':'var(--card)'}" stroke="${on?'currentColor':'var(--line)'}" stroke-width="${on?1.4:1}"/><text x="${x+100}" y="384" font-size="10.5" text-anchor="middle" font-weight="${on?700:400}" fill="currentColor">${c}</text></g>`});
    // the slit spacing, as a slider that redraws panel a and rows b, c
    const pos=220+(DL-1.5)/(6-1.5)*560;
    g+=D.t(204,420,'slit spacing $d$',{a:'end',s:10.5,b:1});
    g+=`<g class="p3s" style="cursor:ew-resize"><rect x="210" y="403" width="580" height="26" fill="transparent"/><path d="M220 416H780" stroke="var(--line)" stroke-width="6" stroke-linecap="round"/><circle cx="${pos.toFixed(1)}" cy="416" r="9" fill="var(--hlb)" stroke="currentColor"/></g>`;
    g+=D.t(800,420,mode===2?`$d$ = ${(DL*.3125).toFixed(2)} µm (AI)`:`$d$ = ${DL.toFixed(2)} wavelengths (AI)`,{s:10.5,b:1});
    g+=`<path d="M0 444H1000" stroke="var(--line)"/>`;
    q('#p3').innerHTML=g;renderTex(q('#p3'));si=k0};
   draw();V3.drag(svg,VIEW,draw);
   svg.addEventListener('click',ev=>{const b=ev.target.closest('.p3b');if(!b)return;mode=+b.dataset.v;draw()});
   let sl=null,raf=0;
   const setD=ev=>{const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const v=pt.matrixTransform(svg.getScreenCTM().inverse());
    const nd=Math.round((1.5+Math.max(0,Math.min(1,(v.x-220)/560))*4.5)*20)/20;if(nd===DL)return;DL=nd;
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();drawRows()})};
   svg.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.p3s'))return;sl=ev.pointerId;svg.setPointerCapture(ev.pointerId);setD(ev)});
   svg.addEventListener('pointermove',ev=>{if(sl===ev.pointerId)setD(ev)});
   svg.addEventListener('pointerup',()=>{sl=null});svg.addEventListener('pointercancel',()=>{sl=null});
   el._p3=(m,d)=>{mode=m;if(d)DL=d;draw();drawRows()};   // for the rule check and screenshots of the other set-ups
  }
  // c: the plan
  let c=`<path d="M0 602H1000" stroke="var(--line)"/>`+D.t(34,626,'d  ·  The plan of this example: <tspan fill="var(--t-blue)">Part 1</tspan>, <tspan fill="var(--t-green)">Part 2</tspan>, then <tspan fill="var(--t-red)">an answer</tspan> (click a picture to go there)',{s:12.5,b:1});
  [['b-superpose','Part 1 · Where do bright lines sit?'],['g-arrows','Part 2 · Why more slits, thinner lines'],['a-spectrum','Answer · white light through a real grating']].forEach(([id,lab],k)=>{
   c+=D.thumb(id,40+k*320,640,280,120,{label:lab,c:['var(--t-blue)','var(--t-green)',R][k]})});
  q('#c').innerHTML=c;renderTex(q('#c'));
 },
 foot:'The set-ups on the left are drawn from above and not to scale; the screens on the right are computed for narrow slits (each a point source), as OpenStax assumes.'
});
