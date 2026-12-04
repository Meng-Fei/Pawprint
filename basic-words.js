/* Basic words, shared by every deck on the shelf: things that need no explanation and no registration.
   Upright symbols in a formula are looked up here; italic symbols are always registered by the deck, on the slide that defines them.
   tex: how the symbol is written in TeX (upright); mean: one line of meaning. */
const BASIC_WORDS={
 units:[   // units, always upright
  'm','cm','mm','µm','nm',
  's','ms','µs','ns','ps',
  'Hz','kHz','MHz','GHz','THz',
  'W','kW','mW','µW',
  'V','mV',
  'K','mK','µK',
  'J',
  'rad','mrad','°',
  '%','dB',
 ],
 functions:[   // function names, upright
  {tex:'\\sin',mean:'sine'},{tex:'\\cos',mean:'cosine'},{tex:'\\tan',mean:'tangent'},{tex:'\\arctan',mean:'inverse tangent'},
  {tex:'\\exp',mean:'exponential function'},{tex:'\\log',mean:'logarithm (base written as a subscript)'},{tex:'\\ln',mean:'natural logarithm'},
  {tex:'\\max',mean:'maximum'},{tex:'\\min',mean:'minimum'},
  {tex:'\\mathrm{Re}',mean:'real part'},{tex:'\\mathrm{Im}',mean:'imaginary part'},
 ],
 constants:[   // mathematical constants and signs, upright
  {tex:'\\uppi',mean:'pi, 3.14…'},   // upright π: write \uppi (in KaTeX \mathrm{\pi} stays italic)
  {tex:'\\mathrm{e}',mean:'base of the natural logarithm, 2.718…'},
  {tex:'\\mathrm{i}',mean:'imaginary unit, i² = −1'},
  {tex:'\\mathrm{d}',mean:'differential: the d in dx'},
  {tex:'\\Delta',mean:'in front of a quantity: its change, e.g. Δx'},   // upright Δ is a change; an italic capital Greek letter used as a quantity is registered by the deck
 ],
 acronyms:[   // common abbreviations: all capitals, but no registration needed
  {tex:'AI',mean:'artificial intelligence'},{tex:'GPU',mean:'graphics processing unit'},{tex:'CPU',mean:'central processing unit'},
  {tex:'IBM',mean:'a company'},
 ],
};
