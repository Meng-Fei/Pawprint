/* Where each cited passage sits: document, page, box in page fractions (x, y, w, h); keys = the key words or numbers inside it. */
const REFS={
 o_trig:{doc:'ox',page:123,x:.118,y:.214,w:.765,h:.058,keys:[[.203,.2347,.180,.0148],[.430,.2515,.140,.0200]]},  // "Simple trigonometry shows" Δl = d sin θ
 o_order:{doc:'ox',page:123,x:.118,y:.274,w:.765,h:.173,keys:[[.335,.4302,.130,.0148]]},  // d sin θ = mλ; "We call m the order"
 o_sec:{doc:'ox',page:126,x:.118,y:.628,w:.765,h:.100,keys:[[.303,.6331,.233,.0148],[.267,.6816,.362,.0148],[.740,.7134,.111,.0148]]},  // N−2 secondary maxima; intensity ∝ amplitude²; maxima narrower
 o_310:{doc:'ox',page:127,x:.133,y:.073,w:.735,h:.290,keys:[[.160,.3304,.264,.0123]]},  // Fig. 3.10: principal maxima brighter and narrower
 o_inf:{doc:'ox',page:158,x:.118,y:.117,w:.765,h:.045,keys:[[.375,.1218,.289,.0148]]},  // grating: "only the principal maxima, now very bright and very narrow"
 o_sharp:{page:160,x:.118,y:.336,w:.752,h:.142,keys:[[.6709,.3516,.1809,.0148],[.1176,.3675,.1298,.0148],[.4559,.3675,.1438,.0148]]},  // "they form a sharper pattern than double slits do"; "narrower and brighter"
 o_many:{page:157,x:.118,y:.788,w:.751,h:.062,keys:[[.2017,.8203,.2005,.0148],[.1722,.8362,.1171,.0148]]},  // "use not just two slits but many"; "diffraction grating"
 o_10k:{page:160,x:.118,y:.548,w:.753,h:.062,keys:[[.2787,.5482,.1839,.0148]]},  // Example 4.5: "10,000 lines per centimeter"
 o_45:{page:160,x:.118,y:.548,w:.753,h:.062,keys:[[.3905,.5641,.0843,.0148]]},  // Example 4.5: screen "2.00 m away"
 o_young:{page:120,x:.118,y:.073,w:.765,h:.047,keys:[[.1972,.0892,.1398,.0148]]},  // "a pattern of bright and dark spots"
 o_narrow:{page:120,x:.118,y:.461,w:.76,h:.094,keys:[[.7647,.5087,.1058,.0148]]},  // slits so narrow they are "secondary point sources"
 o_halfwhole:{page:122,x:.118,y:.438,w:.766,h:.142,keys:[[.5564,.4854,.1156,.0148],[.2274,.5013,.1192,.0148]]},  // paths differ by "half a wavelength" / "whole wavelength"
 o_parallel:{page:123,x:.118,y:.171,w:.759,h:.078,keys:[[.2564,.2187,.1236,.0148]]},  // distant screen: the two paths are "essentially parallel"
 o_dist:{page:123,x:.118,y:.414,w:.753,h:.047,keys:[[.3834,.4143,.187,.0148],[.3346,.4302,.2552,.0148]]},  // d "is the distance between slits"; "We call m the order of the interference"
 o_phasor:{page:150,x:.117,y:.545,w:.764,h:.126,keys:[[.5458,.5446,.1002,.0148],[.6081,.6083,.2111,.0148]]},  // "phasor method"; path difference "equivalent to a phase difference"
 o_zero:{page:151,x:.118,y:.402,w:.762,h:.047,keys:[[.3224,.4182,.1547,.0148]]},  // at a zero "the phasors add to zero"
 o_d45:{page:161,x:.118,y:.514,w:.756,h:.096,keys:[[.4104,.5136,.3321,.0148],[.2487,.595,.1008,.0148],[.4255,.595,.0864,.0148]]},  // "each line is separated by 1/10,000 of a centimeter"; violet (380 nm), red (760 nm)
 o_disp:{page:162,x:.118,y:.299,w:.744,h:.062,keys:[[.514,.3145,.2878,.0148]]},  // "The more it can spread out the wavelengths", the more detail in a spectrum
 o_sim:{page:162,x:.118,y:.546,w:.759,h:.063,keys:[[.5126,.5614,.2329,.0148]]},  // more slits: "The primary peaks become sharper"
 v_sup:{doc:'ox1',page:788,x:.118,y:.721,w:.764,h:.126,keys:[[.1176,.7367,.2164,.0148],[.5425,.7526,.0922,.0148]]},  // "principle of superposition states" … "algebraic sum"
 v_em:{doc:'ox1',page:788,x:.118,y:.721,w:.764,h:.126,keys:[[.2074,.7844,.3991,.0148]]},  // "Electromagnetic waves also obey the superposition principle"
 v_con:{doc:'ox1',page:789,x:.118,y:.217,w:.767,h:.094,keys:[[.1176,.2809,.4706,.0148],[.8265,.2809,.0359,.0148]]},  // constructive: "twice the amplitude", same wavelength
 v_des:{doc:'ox1',page:789,x:.118,y:.321,w:.756,h:.062,keys:[[.2098,.3684,.1896,.0148]]},  // destructive: "the waves completely cancel"
 v_shift:{doc:'ox1',page:792,x:.047,y:.301,w:.837,h:.077,keys:[[.4486,.3306,.1849,.0171]]},  // "two sinusoidal waves that are identical … but differ by a phase shift"
 v_res:{doc:'ox1',page:792,x:.118,y:.735,w:.765,h:.06,keys:[[.2982,.75,.2794,.0148]]},  // resultant: "same wave number and angular frequency", amplitude 2A cos(φ/2), phase shift halved
 o_ac:{page:150,x:.117,y:.545,w:.764,h:.126,keys:[[.5458,.5446,.2912,.0148]]},  // intensities by the "phasor method used for calculations with ac circuits"
 v_phase:{doc:'ox1',page:840,x:.118,y:.800,w:.765,h:.100,keys:[[.118,.8050,.458,.0148],[.262,.8209,.211,.0148],[.118,.8662,.150,.0148]]},  // Vol. 1 p.828: phase difference is due to different path lengths; integer multiple of a wavelength -> in phase
 o_fig33:{page:120,x:.047,y:.881,w:.836,h:.072,keys:[[.1862,.9107,.4586,.0123]]},  // Figure 3.3: "The double-slit interference experiment using monochromatic light and narrow slits"
 o_fig414:{page:159,x:.118,y:.698,w:.759,h:.035,keys:[[.178,.7098,.2299,.0123]]},  // Figure 4.14 (b): white light on a grating; central maximum white, higher orders a rainbow
};
