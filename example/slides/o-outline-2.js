/* Signpost after Part 1: the plan of slide o-intro c again, Part 1 grey and ticked, Part 2 framed as next. */
SLIDES.push({
 title:'Part 1 has found where bright lines sit; Part 2 asks why more slits make each line narrower',
 prop:'<b>Where we are.</b> Part 1 showed that waves add point by point and that two slits a distance $d$ apart are bright where the path difference $d\\sin\\theta$ is a whole number of wavelengths. This rule fixes the directions of bright lines for any number of slits, as long as neighbouring slits are a distance $d$ apart. This rule says nothing yet about how wide each line is. Part 2 adds up the waves from many slits to find out.',
 concept:'signpost after Part 1',
 wide:true,
 facts:[
  {group:'In the drawing',ref:'ol_ai',src:[],html:'The plan of slide {{o-intro}}: grey = done, green frame = next. Each picture opens the first slide of a part (AI summary of this example’s plan).'},
 ],
 svg:()=>`<svg viewBox="0 0 1000 300" role="img" aria-label="The plan of this example: Part 1 grey and ticked, Part 2 with a green frame marked next, the answer plain." style="color:var(--ink)">${DEFS}<g id="a"></g></svg>`,
 init:el=>{const svg=el.querySelector('svg'),q=s=>svg.querySelector(s),B='var(--t-blue)',G='var(--t-green)',MU='var(--mute)',R='var(--t-red)';
  let h=D.t(30,26,'The plan of this example',{s:12.5,b:1});
  [['b-superpose','Part 1 · Where do bright lines sit?','done'],['g-arrows','Part 2 · Why more slits, thinner lines','next'],['a-spectrum','Answer · white light through a real grating','']].forEach(([id,lab,s],k)=>{
   const x=40+k*320,c=s==='done'?MU:s==='next'?G:R;
   if(s==='next')h+=`<rect x="${x-8}" y="44" width="296" height="210" rx="8" fill="${G}" fill-opacity=".06" stroke="${G}" stroke-width="2.4"/>`;
   h+=`<g opacity="${s==='done'?.55:1}">`+D.thumb(id,x,52,280,150,{label:lab,c})+'</g>';
   h+=D.t(x,272,s==='done'?'✓ done':s==='next'?'→ next':'',{s:12.5,b:1,c})});
  q('#a').innerHTML=h;renderTex(q('#a'));
 },
 foot:'This plan was first shown on slide {{o-intro}}.'
});
