// Generates content HTML files for all 36 recipes from the Isabella Recipes
// markdown source. Run from the Shared/Recipes directory:
//   node generate-recipes.js
// Writes recipes/<id>.html files and rewrites recipes/_manifest.json
// (preserving the existing alex-challah entry).

const fs = require('fs');
const path = require('path');

// ---------- Hero illustration templates (parameterized) ----------
// Each template returns an SVG string with a 240x140 viewBox.
// Configs let recipes vary colors / garnishes / details so each feels custom.
function heroCookie({ base = '#E9C387', edge = '#7E4A2E', chips = ['#4A3A2A','#7E4A2E','#3A1F0F'], sprinkles = '', topping = '' } = {}) {
  const c = chips;
  const chipDots = `<circle cx="92" cy="62" r="6" fill="${c[0]}"/><circle cx="120" cy="68" r="7" fill="${c[1]}"/><circle cx="148" cy="60" r="6" fill="${c[2] || c[0]}"/><circle cx="106" cy="84" r="5" fill="${c[1]}"/><circle cx="138" cy="86" r="6" fill="${c[0]}"/><circle cx="160" cy="76" r="5" fill="${c[2] || c[1]}"/><circle cx="80" cy="80" r="5" fill="${c[1]}"/>`;
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Cookie"><ellipse cx="120" cy="124" rx="80" ry="5" fill="rgba(74,58,42,0.12)"/><circle cx="120" cy="74" r="48" fill="${base}" stroke="${edge}" stroke-width="3"/><circle cx="120" cy="74" r="44" fill="none" stroke="${edge}" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.5"/>${chipDots}${sprinkles}${topping}<path d="M44 36 Q48 28, 54 32" stroke="#F4DC9A" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M192 30 Q196 22, 202 26" stroke="#E5BFBF" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/></svg>`;
}
function heroPie({ filling = '#7E4A2E', crust = '#E9C387', edge = '#7E4A2E', topping = '', isSlice = false } = {}) {
  const slice = `<path d="M40 110 L120 30 L200 110 Z" fill="${crust}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><path d="M48 100 L120 40 L192 100 Z" fill="${filling}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>${topping}`;
  const whole = `<ellipse cx="120" cy="120" rx="92" ry="8" fill="rgba(74,58,42,0.12)"/><ellipse cx="120" cy="86" rx="92" ry="22" fill="${crust}" stroke="${edge}" stroke-width="3"/><ellipse cx="120" cy="78" rx="76" ry="14" fill="${filling}" stroke="${edge}" stroke-width="2"/><path d="M48 80 Q56 70, 64 80 Q72 90, 80 80" stroke="${edge}" stroke-width="1.5" fill="none" opacity="0.5"/><path d="M160 80 Q168 70, 176 80 Q184 90, 192 80" stroke="${edge}" stroke-width="1.5" fill="none" opacity="0.5"/>${topping}`;
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Pie">${isSlice ? slice : whole}</svg>`;
}
function heroCake({ layer = '#FBF5E8', frosting = '#E5BFBF', filling = '#F4DC9A', accent = '#9C5E5E' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Cake slice"><ellipse cx="120" cy="124" rx="72" ry="4" fill="rgba(74,58,42,0.12)"/><path d="M62 116 L62 56 Q62 50, 68 50 L172 50 Q178 50, 178 56 L178 116 Z" fill="${layer}" stroke="${accent}" stroke-width="2.5" stroke-linejoin="round"/><rect x="62" y="78" width="116" height="6" fill="${filling}" stroke="${accent}" stroke-width="1.4"/><rect x="62" y="100" width="116" height="6" fill="${filling}" stroke="${accent}" stroke-width="1.4"/><path d="M58 50 Q70 40, 82 50 Q94 40, 106 50 Q118 40, 130 50 Q142 40, 154 50 Q166 40, 178 50 Q190 40, 184 56 L62 56 Q56 56, 58 50 Z" fill="${frosting}" stroke="${accent}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="90" cy="42" r="3" fill="${accent}"/><circle cx="120" cy="38" r="3" fill="${accent}"/><circle cx="150" cy="42" r="3" fill="${accent}"/></svg>`;
}
function heroBowl({ broth = '#C28867', edge = '#7E4A2E', bowl = '#FBF5E8', bowlEdge = '#7E4A2E', garnishes = '' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Bowl"><ellipse cx="120" cy="124" rx="86" ry="5" fill="rgba(74,58,42,0.12)"/><path d="M40 70 Q40 116, 120 116 Q200 116, 200 70 Z" fill="${bowl}" stroke="${bowlEdge}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="120" cy="70" rx="80" ry="12" fill="${broth}" stroke="${edge}" stroke-width="2.5"/><ellipse cx="120" cy="68" rx="64" ry="6" fill="#FBF5E8" opacity="0.18"/>${garnishes}<path d="M76 32 Q78 22, 84 26" stroke="#94B5C0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/><path d="M158 30 Q162 20, 168 24" stroke="#94B5C0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/></svg>`;
}
function heroPlate({ plateBg = '#FBF5E8', plateEdge = '#7E4A2E', protein = '', sides = '', sauce = '' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Plate"><ellipse cx="120" cy="124" rx="100" ry="6" fill="rgba(74,58,42,0.12)"/><ellipse cx="120" cy="80" rx="98" ry="32" fill="${plateBg}" stroke="${plateEdge}" stroke-width="3"/><ellipse cx="120" cy="80" rx="78" ry="22" fill="#F5EBDC" stroke="${plateEdge}" stroke-width="2"/>${sauce}${protein}${sides}</svg>`;
}
function heroGlass({ liquid = '#E5BFBF', edge = '#9C5E5E', rim = '#7E4A2E', garnish = '' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Drink"><ellipse cx="120" cy="128" rx="48" ry="4" fill="rgba(74,58,42,0.12)"/><path d="M82 22 L158 22 L150 122 Q150 126, 146 126 L94 126 Q90 126, 90 122 Z" fill="#C5DAE2" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/><path d="M88 42 L152 42 L146 116 L94 116 Z" fill="${liquid}" stroke="${edge}" stroke-width="1.5" opacity="0.85"/><ellipse cx="120" cy="42" rx="32" ry="4" fill="${liquid}" stroke="${edge}" stroke-width="1.5"/><circle cx="105" cy="65" r="2" fill="#FBF5E8" opacity="0.85"/><circle cx="135" cy="85" r="2" fill="#FBF5E8" opacity="0.7"/>${garnish}</svg>`;
}
function heroJar({ liquid = '#F4DC9A', edge = '#8E6A22', lid = '#7E4A2E', label = '' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Jar"><ellipse cx="120" cy="124" rx="50" ry="4" fill="rgba(74,58,42,0.12)"/><rect x="84" y="22" width="72" height="14" rx="3" fill="${lid}" stroke="#4A3A2A" stroke-width="2.5"/><path d="M82 36 L82 110 Q82 120, 92 120 L148 120 Q158 120, 158 110 L158 36 Z" fill="#FBF5E8" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><rect x="86" y="50" width="68" height="60" fill="${liquid}" opacity="0.9"/><rect x="92" y="68" width="56" height="22" rx="2" fill="#FBF5E8" stroke="${edge}" stroke-width="1.5"/><text x="120" y="84" font-family="Caveat, cursive" font-size="13" text-anchor="middle" fill="${edge}" font-weight="700">${label}</text></svg>`;
}
function heroLoaf({ loaf = '#E9C387', edge = '#7E4A2E', topping = '' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Loaf"><ellipse cx="120" cy="124" rx="100" ry="5" fill="rgba(74,58,42,0.12)"/><ellipse cx="120" cy="80" rx="100" ry="32" fill="${loaf}" stroke="${edge}" stroke-width="3"/><g stroke="${edge}" stroke-width="2" fill="none" stroke-linecap="round"><path d="M30 80 Q42 64, 56 80 Q70 96, 84 80 Q98 64, 112 80 Q126 96, 140 80 Q154 64, 168 80 Q182 96, 196 80 Q205 70, 210 80"/></g><ellipse cx="120" cy="74" rx="78" ry="6" fill="#FBF5E8" opacity="0.4"/>${topping}</svg>`;
}
function heroWings({ wingColor = '#C28867', sauceColor = '', count = 5 } = {}) {
  let wings = '';
  for (let i = 0; i < count; i++) {
    const x = 50 + i * 28;
    const y = 70 + (i % 2 === 0 ? -4 : 4);
    wings += `<path d="M${x} ${y} Q${x-10} ${y-12}, ${x-2} ${y-22} Q${x+8} ${y-18}, ${x+12} ${y-6} Q${x+16} ${y+6}, ${x+8} ${y+10} Q${x-2} ${y+8}, ${x} ${y} Z" fill="${wingColor}" stroke="#7E4A2E" stroke-width="2" stroke-linejoin="round"/>`;
    if (sauceColor) wings += `<ellipse cx="${x+2}" cy="${y-4}" rx="6" ry="3" fill="${sauceColor}" opacity="0.8"/>`;
  }
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Wings"><ellipse cx="120" cy="124" rx="100" ry="6" fill="rgba(74,58,42,0.12)"/><ellipse cx="120" cy="86" rx="100" ry="30" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="3"/><ellipse cx="120" cy="86" rx="84" ry="22" fill="#F5EBDC" stroke="#7E4A2E" stroke-width="1.5"/>${wings}</svg>`;
}
function heroBird({ skinColor = '#C28867', edge = '#7E4A2E', dish = '#94B5C0' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Roast bird"><ellipse cx="120" cy="124" rx="100" ry="6" fill="rgba(74,58,42,0.12)"/><rect x="20" y="86" width="200" height="32" rx="6" fill="${dish}" stroke="${edge}" stroke-width="3"/><path d="M52 92 Q60 50, 120 42 Q180 50, 188 92 Z" fill="${skinColor}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="120" cy="64" rx="38" ry="14" fill="#7E4A2E" opacity="0.45"/><path d="M84 86 L72 100 M156 86 L168 100" stroke="${edge}" stroke-width="6" stroke-linecap="round"/><path d="M70 100 Q72 96, 78 96 L82 96" stroke="#FBF5E8" stroke-width="3" stroke-linecap="round"/><path d="M170 100 Q168 96, 162 96 L158 96" stroke="#FBF5E8" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="40" r="3" fill="#94B388"/><circle cx="178" cy="40" r="3" fill="#94B388"/></svg>`;
}
function heroSheet({ pan = '#94B5C0', items = '' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Sheet pan"><ellipse cx="120" cy="124" rx="110" ry="6" fill="rgba(74,58,42,0.12)"/><rect x="14" y="44" width="212" height="74" rx="6" fill="${pan}" stroke="#4A3A2A" stroke-width="3"/><rect x="22" y="52" width="196" height="58" rx="3" fill="#FBF5E8" opacity="0.4"/>${items}</svg>`;
}
function heroCaramel({ pour = '#C28867', jar = '#FBF5E8', edge = '#7E4A2E' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Caramel"><ellipse cx="120" cy="124" rx="60" ry="4" fill="rgba(74,58,42,0.12)"/><rect x="70" y="40" width="100" height="80" rx="6" fill="${jar}" stroke="${edge}" stroke-width="3"/><rect x="74" y="60" width="92" height="56" fill="${pour}" opacity="0.92"/><path d="M120 22 Q126 32, 134 28 Q138 36, 144 38 L144 50 Q132 56, 120 50 Q108 56, 96 50 L96 38 Q102 36, 106 28 Q114 32, 120 22 Z" fill="${pour}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="120" cy="22" rx="6" ry="3" fill="${pour}" stroke="${edge}" stroke-width="1.5"/><ellipse cx="120" cy="56" rx="44" ry="3" fill="#FBF5E8" opacity="0.4"/></svg>`;
}
function heroCasserole({ vessel = '#C5DAE2', edge = '#4F7280', filling = '#94B388', topping = '' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Casserole"><ellipse cx="120" cy="124" rx="100" ry="6" fill="rgba(74,58,42,0.12)"/><rect x="20" y="40" width="200" height="76" rx="10" fill="${vessel}" stroke="${edge}" stroke-width="3"/><rect x="30" y="50" width="180" height="56" rx="4" fill="${filling}" stroke="${edge}" stroke-width="1.5"/>${topping}<path d="M16 72 Q12 78, 16 84" stroke="${edge}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M224 72 Q228 78, 224 84" stroke="${edge}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}
function heroEggs({ shell = '#FBF5E8', yolk = '#F4DC9A', soy = '#5E4E80', edge = '#7E4A2E' } = {}) {
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Eggs"><ellipse cx="120" cy="126" rx="90" ry="5" fill="rgba(74,58,42,0.12)"/><ellipse cx="120" cy="86" rx="90" ry="32" fill="#FBF5E8" stroke="${edge}" stroke-width="3"/><ellipse cx="120" cy="84" rx="76" ry="22" fill="${soy}" opacity="0.65"/>${[60, 96, 132, 168].map((cx, i) => `<g><ellipse cx="${cx}" cy="${74 + (i % 2) * 6}" rx="14" ry="16" fill="${shell}" stroke="${edge}" stroke-width="2"/><circle cx="${cx}" cy="${74 + (i % 2) * 6}" r="6" fill="${yolk}" stroke="#8E6A22" stroke-width="1.2"/></g>`).join('')}</svg>`;
}

// ---------- Tiny icon templates (24x24-ish) for dropdowns ----------
function iconCookie({ base = '#E9C387', edge = '#7E4A2E', dot = '#4A3A2A' } = {}) {
  return `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="${base}" stroke="${edge}" stroke-width="2"/><circle cx="11" cy="13" r="1.6" fill="${dot}"/><circle cx="20" cy="14" r="1.8" fill="${dot}"/><circle cx="14" cy="20" r="1.5" fill="${dot}"/><circle cx="21" cy="20" r="1.5" fill="${dot}"/></svg>`;
}
function iconPie({ filling = '#7E4A2E', edge = '#7E4A2E' } = {}) {
  return `<svg viewBox="0 0 32 32"><path d="M5 24 L16 6 L27 24 Z" fill="#E9C387" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/><path d="M7 22 L16 9 L25 22 Z" fill="${filling}"/></svg>`;
}
function iconCake({ frosting = '#E5BFBF', accent = '#9C5E5E' } = {}) {
  return `<svg viewBox="0 0 32 32"><rect x="8" y="14" width="16" height="14" fill="#FBF5E8" stroke="${accent}" stroke-width="1.6"/><rect x="8" y="19" width="16" height="2" fill="#F4DC9A"/><path d="M6 14 Q9 10, 12 14 Q15 10, 20 14 Q23 10, 26 14 L24 16 L8 16 Z" fill="${frosting}" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}
function iconBowl({ broth = '#C28867', edge = '#7E4A2E' } = {}) {
  return `<svg viewBox="0 0 32 32"><path d="M5 14 Q5 26, 16 26 Q27 26, 27 14 Z" fill="#FBF5E8" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="16" cy="14" rx="11" ry="2.5" fill="${broth}" stroke="${edge}" stroke-width="1.5"/></svg>`;
}
function iconPlate({ accent = '#94B388' } = {}) {
  return `<svg viewBox="0 0 32 32"><ellipse cx="16" cy="20" rx="12" ry="4" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1.6"/><ellipse cx="16" cy="20" rx="9" ry="2.5" fill="#F5EBDC" stroke="#7E4A2E" stroke-width="1"/><circle cx="13" cy="19" r="1.2" fill="${accent}"/><circle cx="18" cy="20" r="1.4" fill="#C28867"/></svg>`;
}
function iconGlass({ liquid = '#E5BFBF' } = {}) {
  return `<svg viewBox="0 0 32 32"><path d="M11 6 L21 6 L20 26 Q20 27, 19 27 L13 27 Q12 27, 12 26 Z" fill="#C5DAE2" stroke="#4F7280" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 10 L20 10 L19 22 L13 22 Z" fill="${liquid}"/></svg>`;
}
function iconJar({ liquid = '#F4DC9A', edge = '#8E6A22' } = {}) {
  return `<svg viewBox="0 0 32 32"><rect x="11" y="6" width="10" height="3" rx="1" fill="#7E4A2E"/><rect x="10" y="9" width="12" height="18" rx="2" fill="#FBF5E8" stroke="${edge}" stroke-width="1.6"/><rect x="11" y="13" width="10" height="13" fill="${liquid}"/></svg>`;
}
function iconLoaf({ loaf = '#E9C387', edge = '#7E4A2E' } = {}) {
  return `<svg viewBox="0 0 32 32"><ellipse cx="16" cy="20" rx="13" ry="6" fill="${loaf}" stroke="${edge}" stroke-width="2"/><path d="M5 18 Q9 14, 14 18 Q19 22, 24 18 Q27 16, 28 18" stroke="${edge}" stroke-width="1.4" fill="none"/></svg>`;
}
function iconWings({ wingColor = '#C28867' } = {}) {
  return `<svg viewBox="0 0 32 32"><path d="M14 22 Q10 18, 12 12 Q16 10, 20 14 Q22 18, 18 22 Q16 24, 14 22 Z" fill="${wingColor}" stroke="#7E4A2E" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="14" r="1" fill="#FBF5E8"/></svg>`;
}
function iconBird() {
  return `<svg viewBox="0 0 32 32"><path d="M9 22 Q11 12, 16 10 Q21 12, 23 22 Z" fill="#C28867" stroke="#7E4A2E" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="16" cy="15" rx="5" ry="2" fill="#7E4A2E" opacity="0.5"/></svg>`;
}
function iconSheet({ items = '#94B388' } = {}) {
  return `<svg viewBox="0 0 32 32"><rect x="4" y="10" width="24" height="14" rx="2" fill="#94B5C0" stroke="#4A3A2A" stroke-width="1.6"/><circle cx="11" cy="17" r="2" fill="${items}"/><circle cx="17" cy="17" r="2" fill="${items}"/><circle cx="23" cy="17" r="2" fill="${items}"/></svg>`;
}
function iconCaramel({ pour = '#C28867' } = {}) {
  return `<svg viewBox="0 0 32 32"><rect x="9" y="10" width="14" height="18" rx="2" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1.6"/><rect x="10" y="14" width="12" height="13" fill="${pour}"/><path d="M16 4 L18 10 L14 10 Z" fill="${pour}" stroke="#7E4A2E" stroke-width="1.2"/></svg>`;
}
function iconCasserole({ filling = '#94B388' } = {}) {
  return `<svg viewBox="0 0 32 32"><rect x="4" y="11" width="24" height="14" rx="2" fill="#C5DAE2" stroke="#4F7280" stroke-width="1.6"/><rect x="6" y="13" width="20" height="10" fill="${filling}"/></svg>`;
}
function iconEggs() {
  return `<svg viewBox="0 0 32 32"><ellipse cx="11" cy="18" rx="5" ry="6" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1.6"/><circle cx="11" cy="18" r="2" fill="#F4DC9A"/><ellipse cx="21" cy="18" rx="5" ry="6" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1.6"/><circle cx="21" cy="18" r="2" fill="#F4DC9A"/></svg>`;
}

// ---------- Per-recipe visual mapping ----------
// { tagline, hero: heroFn(opts), icon: iconFn(opts) }
const VISUAL_BY_ID = {
  'crunchy-cornflake-toffee-cookies': {
    tagline: 'Cornflake crunch + bourbon toffee shards in a brown-butter base — three textures, one cookie.',
    hero: () => heroCookie({ base: '#F4DC9A', chips: ['#7E4A2E','#C28867','#4A3A2A'], topping: `<rect x="92" y="44" width="6" height="3" rx="1" fill="#F4DC9A" stroke="#8E6A22" stroke-width="0.8"/><rect x="138" y="42" width="6" height="3" rx="1" fill="#F4DC9A" stroke="#8E6A22" stroke-width="0.8"/><rect x="118" y="98" width="6" height="3" rx="1" fill="#F4DC9A" stroke="#8E6A22" stroke-width="0.8"/>` }),
    icon: () => iconCookie({ base: '#F4DC9A', dot: '#7E4A2E' })
  },
  'dark-chocolate-pb-fluff-cookies': {
    tagline: 'Pitch-black cocoa dough swirled with peanut butter and pillows of marshmallow fluff.',
    hero: () => heroCookie({ base: '#3A1F0F', edge: '#1A0F08', chips: ['#FBF5E8','#F4DC9A','#FBF5E8'], topping: `<path d="M88 84 Q104 76, 120 84 Q136 92, 152 84" stroke="#FBF5E8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>` }),
    icon: () => iconCookie({ base: '#3A1F0F', edge: '#1A0F08', dot: '#FBF5E8' })
  },
  'whisky-brown-butter-smores-cookies': {
    tagline: 'Graham crumb crackle, whisky-warm dough, and a melted-marshmallow drift.',
    hero: () => heroCookie({ base: '#C28867', chips: ['#3A1F0F','#FBF5E8','#7E4A2E'], topping: `<ellipse cx="120" cy="64" rx="20" ry="6" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1.2"/>` }),
    icon: () => iconCookie({ base: '#C28867', dot: '#3A1F0F' })
  },
  'chewy-capn-crunch-cookies': {
    tagline: 'Cereal-flour cookies with a crackly top and a chewy Saturday-morning soul.',
    hero: () => heroCookie({ base: '#F4DC9A', chips: ['#E8C56A','#F4DC9A','#C28867'], topping: `<rect x="98" y="56" width="5" height="5" fill="#F4DC9A" stroke="#7E4A2E" stroke-width="0.8"/><rect x="138" y="60" width="5" height="5" fill="#E8C56A" stroke="#7E4A2E" stroke-width="0.8"/><rect x="116" y="86" width="5" height="5" fill="#F4DC9A" stroke="#7E4A2E" stroke-width="0.8"/>` }),
    icon: () => iconCookie({ base: '#F4DC9A', dot: '#E8C56A' })
  },
  'green-bean-casserole': {
    tagline: 'A from-scratch cream sauce that finally gives the holiday classic some dignity.',
    hero: () => heroCasserole({ vessel: '#C5DAE2', edge: '#4F7280', filling: '#94B388', topping: `<g fill="#F4DC9A" stroke="#8E6A22" stroke-width="0.8">${[40,72,104,136,168,200].map(x => `<path d="M${x} 64 L${x+6} 60 L${x+12} 64 L${x+10} 70 L${x+2} 70 Z" stroke-linejoin="round"/>`).join('')}</g>` }),
    icon: () => iconCasserole({ filling: '#94B388' })
  },
  'claire-saffitz-pie-crust': {
    tagline: 'The crust that made you watch one YouTube video twenty times — and it was worth it.',
    hero: () => heroPie({ filling: '#FBF5E8', crust: '#E9C387', topping: `<g stroke="#7E4A2E" stroke-width="1.4" fill="none"><path d="M52 76 L72 70 M82 70 L102 64 M112 64 L132 60 M142 60 L162 64 M172 64 L192 72"/></g><ellipse cx="120" cy="78" rx="68" ry="3" fill="#FBF5E8" opacity="0.6"/>` }),
    icon: () => iconPie({ filling: '#FBF5E8' })
  },
  'chocolate-pecan-pie': {
    tagline: 'Bittersweet ganache, toasty pecans, and a flaky crust — the table-stealer.',
    hero: () => heroPie({ filling: '#3A1F0F', topping: `<g fill="#7E4A2E" stroke="#3A1F0F" stroke-width="1"><ellipse cx="80" cy="74" rx="6" ry="4"/><ellipse cx="100" cy="80" rx="6" ry="4"/><ellipse cx="120" cy="74" rx="6" ry="4"/><ellipse cx="140" cy="80" rx="6" ry="4"/><ellipse cx="160" cy="74" rx="6" ry="4"/></g>` }),
    icon: () => iconPie({ filling: '#3A1F0F' })
  },
  'caramelized-honey-pumpkin-pie': {
    tagline: 'Browned-butter honey folded into spiced pumpkin — earthier, deeper, very grown-up.',
    hero: () => heroPie({ filling: '#C28867', topping: `<path d="M76 70 Q80 60, 88 64 Q92 60, 96 66" stroke="#7E4A2E" stroke-width="1.2" fill="none" opacity="0.5"/><circle cx="120" cy="78" r="2.5" fill="#7E4A2E"/>` }),
    icon: () => iconPie({ filling: '#C28867' })
  },
  'chewy-caramel': {
    tagline: 'Watch the color, not the clock — this caramel rewards patience with a deep amber gloss.',
    hero: () => heroCaramel({ pour: '#C28867' }),
    icon: () => iconCaramel({ pour: '#C28867' })
  },
  'milk-bar-pumpkin-pie-crust': {
    tagline: 'Cornmeal + cider vinegar + a letter-fold lamination — Christina Tosi\'s blueprint.',
    hero: () => heroPie({ filling: '#F4DC9A', crust: '#F5EBDC', topping: `<g fill="#E8C56A" opacity="0.6">${[60,90,120,150,180].map((x, i) => `<circle cx="${x}" cy="${74 + (i%2)*4}" r="1.2"/>`).join('')}</g>` }),
    icon: () => iconPie({ filling: '#F4DC9A' })
  },
  'streusel-whipped-cream-assembly': {
    tagline: 'Pour, set, blanket in cold whipped cream and crunchy streusel — the finishing touches.',
    hero: () => heroPie({ filling: '#FBF5E8', crust: '#F4DC9A', topping: `<g fill="#C28867" stroke="#7E4A2E" stroke-width="0.8"><circle cx="80" cy="72" r="1.6"/><circle cx="100" cy="76" r="2"/><circle cx="120" cy="70" r="1.8"/><circle cx="140" cy="76" r="2"/><circle cx="160" cy="72" r="1.6"/></g><path d="M50 68 Q60 58, 72 64 Q84 58, 96 64 Q108 58, 120 64 Q132 58, 144 64 Q156 58, 168 64 Q180 58, 190 68" stroke="#FBF5E8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>` }),
    icon: () => iconPie({ filling: '#F5EBDC' })
  },
  'cheeseburger-sliders': {
    tagline: 'Twelve King\'s Hawaiian rolls, one tray of glory, and a shameless brush of garlic butter.',
    hero: () => heroLoaf({ loaf: '#E9C387', topping: `<g stroke="#8E6A22" stroke-width="1" fill="none">${[60,100,140,180].map(x => `<path d="M${x} 56 L${x} 90"/>`).join('')}</g><path d="M28 90 Q30 88, 32 90 Q120 110, 212 90 Q210 88, 212 90" stroke="#7E4A2E" stroke-width="1.5" fill="none"/><g fill="#94B388" opacity="0.6">${[80,120,160].map(x => `<circle cx="${x}" cy="68" r="2"/>`).join('')}</g>` }),
    icon: () => iconLoaf({ loaf: '#E9C387' })
  },
  'potato-salad': {
    tagline: 'Warm potatoes hit a vinegar bath first — that\'s the secret to a salad that has a spine.',
    hero: () => heroBowl({ broth: '#FBF5E8', bowlEdge: '#94B5C0', garnishes: `<g fill="#F4DC9A" stroke="#8E6A22" stroke-width="0.8">${[80,100,120,140,160].map((x,i) => `<circle cx="${x}" cy="${68 + (i%2)*4}" r="4"/>`).join('')}</g><path d="M88 64 Q98 58, 108 62" stroke="#94B388" stroke-width="1.5" fill="none"/><path d="M148 62 Q158 56, 168 60" stroke="#94B388" stroke-width="1.5" fill="none"/>` }),
    icon: () => iconBowl({ broth: '#FBF5E8', edge: '#94B5C0' })
  },
  'cookie-cake': {
    tagline: 'Brown-butter chocolate-chip cookie dough, baked as a slab, sliced like a cake.',
    hero: () => heroCake({ layer: '#E9C387', frosting: '#FBF5E8', filling: '#3A1F0F', accent: '#7E4A2E' }),
    icon: () => iconCake({ frosting: '#E9C387', accent: '#7E4A2E' })
  },
  'buttercream-frosting': {
    tagline: 'Beaten until almost white — seven minutes of patience, eight cups of payoff.',
    hero: () => heroCake({ layer: '#FBF5E8', frosting: '#FBF5E8', filling: '#F4DC9A', accent: '#8E6A22' }),
    icon: () => iconCake({ frosting: '#FBF5E8', accent: '#C28867' })
  },
  'la-galbi': {
    tagline: 'Cross-cut short ribs in a soy-pear marinade — sweet, savory, char-forward.',
    hero: () => heroPlate({ protein: `<g fill="#7E4A2E" stroke="#3A1F0F" stroke-width="1.4">${[60,100,140,180].map(x => `<rect x="${x-14}" y="68" width="28" height="20" rx="2"/>`).join('')}</g><g fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1">${[60,100,140,180].map(x => `<circle cx="${x-8}" cy="78" r="2"/><circle cx="${x+8}" cy="78" r="2"/>`).join('')}</g>` }),
    icon: () => iconPlate({ accent: '#7E4A2E' })
  },
  'bolognese': {
    tagline: 'Three hours of milk-soaked, wine-deglazed laziness — the lowest simmer of your life.',
    hero: () => heroBowl({ broth: '#9C5E5E', bowl: '#FBF5E8', garnishes: `<g stroke="#F4DC9A" stroke-width="2" fill="none" stroke-linecap="round">${[0,1,2,3,4].map(i => `<path d="M${72 + i*22} 60 Q${78 + i*22} 70, ${88 + i*22} 64"/>`).join('')}</g><circle cx="120" cy="68" r="3" fill="#FBF5E8" opacity="0.7"/>` }),
    icon: () => iconBowl({ broth: '#9C5E5E' })
  },
  'zucchine-alla-scapece': {
    tagline: 'Fried zucchini coins glossed with mint and a hit of vinegar — Naples on a plate.',
    hero: () => heroPlate({ plateBg: '#FBF5E8', protein: `<g fill="#94B388" stroke="#4F6F4A" stroke-width="1.2">${[70,90,110,130,150,170].map((x,i) => `<circle cx="${x}" cy="${74 + (i%2)*6}" r="9"/><circle cx="${x}" cy="${74 + (i%2)*6}" r="5" fill="#F5EBDC" stroke="#4F6F4A" stroke-width="0.8"/>`).join('')}</g>` }),
    icon: () => iconPlate({ accent: '#94B388' })
  },
  'gochujang-miso-chicken': {
    tagline: 'Charred thighs over miso-buttered rice with a quick gochujang broth — one of those nights.',
    hero: () => heroBowl({ broth: '#9C5E5E', garnishes: `<rect x="96" y="64" width="48" height="14" rx="2" fill="#7E4A2E" stroke="#3A1F0F" stroke-width="1.4"/><g fill="#FBF5E8">${[100,110,120,130,140].map(x => `<rect x="${x-2}" y="78" width="4" height="3" rx="0.6"/>`).join('')}</g><path d="M88 60 Q92 54, 96 58" stroke="#94B388" stroke-width="2" fill="none"/>` }),
    icon: () => iconBowl({ broth: '#9C5E5E' })
  },
  'the-cookies': {
    tagline: 'The chocolate chip cookie. Not "a"; "THE." Brown-butter, chilled, pan-banged into ridges.',
    hero: () => heroCookie({ base: '#E9C387', chips: ['#3A1F0F','#7E4A2E','#3A1F0F'] }),
    icon: () => iconCookie({ base: '#E9C387', dot: '#3A1F0F' })
  },
  'frito-cowboy-cabbage': {
    tagline: 'Chili-cheese Fritos meet chipotle-ranch slaw — the salad with the most opinions.',
    hero: () => heroBowl({ broth: '#94B388', bowl: '#FBF5E8', garnishes: `<g fill="#E8C56A" stroke="#8E6A22" stroke-width="0.8">${[70,95,120,145,170].map((x,i) => `<polygon points="${x},${66+(i%2)*4} ${x+6},${66+(i%2)*4} ${x+3},${74+(i%2)*4}"/>`).join('')}</g><circle cx="86" cy="62" r="3" fill="#9C5E5E"/><circle cx="156" cy="62" r="3" fill="#9C5E5E"/>` }),
    icon: () => iconBowl({ broth: '#94B388' })
  },
  'buffalo-wings': {
    tagline: 'Air-dried, twice-baked, slicked in cayenne-honey butter — fryer-free, sauce-forward.',
    hero: () => heroWings({ wingColor: '#9C5E5E', sauceColor: '#9C5E5E', count: 5 }),
    icon: () => iconWings({ wingColor: '#9C5E5E' })
  },
  'lemon-pepper-wings': {
    tagline: 'Crispy, peppery, slicked in garlic butter and lemon — Atlanta classic, your kitchen.',
    hero: () => heroWings({ wingColor: '#E8C56A', sauceColor: '', count: 5 }),
    icon: () => iconWings({ wingColor: '#E8C56A' })
  },
  'snowballs': {
    tagline: 'Pecan tea cakes rolled in two snowstorms of powdered sugar — holiday-tin essential.',
    hero: () => heroPlate({ plateBg: '#F5EBDC', protein: `<g>${[60,90,120,150,180].map((x,i) => `<circle cx="${x}" cy="${72 + (i%2)*8}" r="14" fill="#FBF5E8" stroke="#C28867" stroke-width="1.5"/><circle cx="${x-3}" cy="${69 + (i%2)*8}" r="3" fill="#FBF5E8"/>`).join('')}</g>` }),
    icon: () => iconCookie({ base: '#FBF5E8', edge: '#C28867', dot: '#FBF5E8' })
  },
  'flower-pressed-shortbread': {
    tagline: 'Buttery rounds with petals laminated right into the dough — display-case beautiful.',
    hero: () => heroCookie({ base: '#F4DC9A', chips: [], topping: `<g><circle cx="100" cy="72" r="3" fill="#E5BFBF"/><circle cx="100" cy="72" r="1" fill="#F4DC9A"/><circle cx="118" cy="62" r="2.5" fill="#CFC1E0"/><circle cx="118" cy="62" r="0.8" fill="#F4DC9A"/><circle cx="138" cy="78" r="3" fill="#9C5E5E"/><circle cx="138" cy="78" r="1" fill="#F4DC9A"/><circle cx="148" cy="64" r="2.5" fill="#94B388"/><path d="M88 90 Q92 86, 96 90" stroke="#94B388" stroke-width="1.5" fill="none"/></g>` }),
    icon: () => iconCookie({ base: '#F4DC9A', dot: '#9C5E5E' })
  },
  'updated-vanilla-cake': {
    tagline: 'Whipped to triple volume, lightened with hot milk-butter — the airiest sponge on file.',
    hero: () => heroCake({ layer: '#FBF5E8', frosting: '#FBF5E8', filling: '#F4DC9A', accent: '#C28867' }),
    icon: () => iconCake({ frosting: '#FBF5E8', accent: '#C28867' })
  },
  'french-diplomat-creme': {
    tagline: 'Pastry cream lightened with whipped cream — the diplomat solves every dessert problem.',
    hero: () => heroCaramel({ pour: '#FBF5E8', edge: '#C28867' }),
    icon: () => iconJar({ liquid: '#FBF5E8', edge: '#C28867' })
  },
  'gochujang-jjigae': {
    tagline: 'A spicy, brick-red stew with tofu, mushrooms, and zucchini — weeknight, big flavor.',
    hero: () => heroBowl({ broth: '#9C5E5E', garnishes: `<rect x="98" y="64" width="44" height="10" rx="1" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1.2"/><g fill="#94B388" stroke="#4F6F4A" stroke-width="0.8">${[78,100,120,140,162].map((x,i) => `<circle cx="${x}" cy="${78 + (i%2)*4}" r="3"/>`).join('')}</g>` }),
    icon: () => iconBowl({ broth: '#9C5E5E' })
  },
  'oyakodon': {
    tagline: 'Mother and child, simmered together in dashi — rice, chicken, marbled egg.',
    hero: () => heroBowl({ broth: '#F4DC9A', garnishes: `<g><path d="M80 64 Q88 58, 96 64 Q104 60, 112 66" stroke="#FBF5E8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M124 62 Q132 56, 140 62 Q148 58, 156 64" stroke="#FBF5E8" stroke-width="3" fill="none" stroke-linecap="round"/></g><g fill="#94B388">${[88,108,128,148].map(x => `<rect x="${x-1}" y="80" width="2" height="6"/>`).join('')}</g>` }),
    icon: () => iconBowl({ broth: '#F4DC9A' })
  },
  'liquid-gold-dressing': {
    tagline: 'A mason jar, a vigorous shake, and every salad in your week is solved.',
    hero: () => heroJar({ liquid: '#F4DC9A', label: 'gold' }),
    icon: () => iconJar({ liquid: '#F4DC9A' })
  },
  'marinated-korean-drug-eggs': {
    tagline: 'Soft-boiled eggs in a soy-dashi bath for 24 hours — addictive, hence the name.',
    hero: () => heroEggs({ shell: '#FBF5E8', yolk: '#F4DC9A', soy: '#3A1F0F' }),
    icon: () => iconEggs()
  },
  'one-pan-chicken-coconut-corn': {
    tagline: 'Crispy-skinned thighs in a coconut-corn pan sauce, ginger and serrano humming underneath.',
    hero: () => heroBowl({ broth: '#F4DC9A', bowl: '#FBF5E8', garnishes: `<rect x="86" y="60" width="68" height="14" rx="3" fill="#C28867" stroke="#7E4A2E" stroke-width="1.4"/><g fill="#E8C56A">${[78,90,102,114,126,138,150,162].map(x => `<circle cx="${x}" cy="80" r="1.6"/>`).join('')}</g><path d="M170 56 Q176 50, 182 56" stroke="#94B388" stroke-width="2" fill="none"/>` }),
    icon: () => iconBowl({ broth: '#F4DC9A' })
  },
  'chicken-salad': {
    tagline: 'Hand-mixer-shredded with ranch and adobo — the deli scoop you wish was in your fridge.',
    hero: () => heroPlate({ protein: `<ellipse cx="120" cy="78" rx="44" ry="14" fill="#FBF5E8" stroke="#7E4A2E" stroke-width="1.5"/><g fill="#9C5E5E" opacity="0.5">${[88,104,120,136,152].map(x => `<circle cx="${x}" cy="${74 + (x%17)/4}" r="1.2"/>`).join('')}</g><path d="M82 88 Q90 84, 98 88 Q106 84, 114 88" stroke="#94B388" stroke-width="1.5" fill="none"/>` }),
    icon: () => iconPlate({ accent: '#9C5E5E' })
  },
  'roasted-honey-thyme-carrots': {
    tagline: 'Caramelized at the edges, soft in the middle, glossed in honey and thyme.',
    hero: () => heroSheet({ items: `<g>${[40,72,104,136,168,200].map((x,i) => `<path d="M${x} 60 Q${x+10} 56, ${x+8} 100" stroke="#7E4A2E" stroke-width="1" fill="#C28867" stroke-linejoin="round"/><path d="M${x-2} 56 L${x+2} 50 L${x+6} 56" stroke="#94B388" stroke-width="1.5" fill="none"/>`).join('')}</g>` }),
    icon: () => iconSheet({ items: '#C28867' })
  },
  'roast-chicken': {
    tagline: 'Salt-cured 24 hours, stuffed with thyme and lemon — the Sunday-night ritual.',
    hero: () => heroBird(),
    icon: () => iconBird()
  },
  'duck-fat-potatoes': {
    tagline: 'Parboiled with baking soda, then roasted in duck fat — shatteringly crisp.',
    hero: () => heroSheet({ items: `<g>${[36,64,92,120,148,176,204].map((x,i) => `<polygon points="${x},58 ${x+18},58 ${x+22},90 ${x-4},90" fill="#E9C387" stroke="#7E4A2E" stroke-width="1.4" stroke-linejoin="round"/>`).join('')}</g><g fill="#FBF5E8" opacity="0.6">${[44,72,100,128,156,184,212].map(x => `<circle cx="${x+8}" cy="74" r="1.2"/>`).join('')}</g>` }),
    icon: () => iconSheet({ items: '#E9C387' })
  }
};

// ---------- Per-recipe module assignments + configs ----------
// Each recipe gets 4+ modules. Configs are keyed by module name and
// passed through to META.moduleConfig so the shell can theme/preset.
const MODULES_BY_ID = {
  'crunchy-cornflake-toffee-cookies': {
    modules: ['servings-scaler', 'chill', 'brown-butter', 'pan-bang', 'caramel', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'cookies', default: 12, min: 4, max: 48, step: 2 },
      'chill': { presets: [{label:'1 hr',sec:3600},{label:'8 hr',sec:28800},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '5 days', freezer: '3 months', fridgeTip: 'Sealed in a tin once fully cool.', freezerTip: 'Freeze the dough balls or baked cookies — both work.' }
    }
  },
  'dark-chocolate-pb-fluff-cookies': {
    modules: ['servings-scaler', 'chill', 'brown-butter', 'pan-bang', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'cookies', default: 12, min: 4, max: 48, step: 2 },
      'chill': { presets: [{label:'4 hr',sec:14400},{label:'8 hr',sec:28800},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '5 days', freezer: '3 months', fridgeTip: 'In a sealed tin so the fluff doesn\'t dry.', freezerTip: 'Best frozen as scooped dough balls.' }
    }
  },
  'whisky-brown-butter-smores-cookies': {
    modules: ['servings-scaler', 'chill', 'brown-butter', 'pan-bang', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'cookies', default: 12, min: 4, max: 48, step: 2 },
      'chill': { presets: [{label:'4 hr',sec:14400},{label:'8 hr',sec:28800},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '4 days', freezer: '3 months', fridgeTip: 'Wrap individually if stacking.', freezerTip: 'Dough balls or baked — both freeze well.' }
    }
  },
  'chewy-capn-crunch-cookies': {
    modules: ['servings-scaler', 'chill', 'brown-butter', 'pan-bang', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'cookies', default: 12, min: 4, max: 48, step: 2 },
      'chill': { presets: [{label:'8 hr',sec:28800},{label:'Overnight',sec:43200},{label:'24 hr',sec:86400}] },
      'storage': { fridge: '5 days', freezer: '3 months', fridgeTip: 'Sealed tin to keep the cereal topping crisp.', freezerTip: 'Best frozen as dough balls.' }
    }
  },
  'green-bean-casserole': {
    modules: ['servings-scaler', 'bake-color', 'simmer-tracker', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 8, min: 2, max: 16 },
      'simmer-tracker': { hours: 0.5, stirEvery: 5, tips: ['Beans soften slowly — keep the lid on.', 'Almost there — pull when fully tender.'] },
      'storage': { fridge: '3–4 days', freezer: '1 month', fridgeTip: 'Reheat covered at 350°F to re-crisp the onions.', freezerTip: 'Freeze without crispy onions; add fresh on reheat.' }
    }
  },
  'claire-saffitz-pie-crust': {
    modules: ['servings-scaler', 'chill', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'crusts', default: 4, min: 1, max: 8 },
      'chill': { presets: [{label:'30 min',sec:1800},{label:'1 hr',sec:3600},{label:'2 hr',sec:7200},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '3 days', freezer: '3 months', fridgeTip: 'Wrap discs tight in plastic.', freezerTip: 'Freeze rolled or as a disc — thaw overnight in fridge.' }
    }
  },
  'chocolate-pecan-pie': {
    modules: ['servings-scaler', 'bake-color', 'chill', 'storage'],
    config: {
      'servings-scaler': { unit: 'slices', default: 8, min: 4, max: 12 },
      'chill': { presets: [{label:'2 hr (cool)',sec:7200},{label:'4 hr',sec:14400},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '4 days', freezer: '2 months', fridgeTip: 'Cover loosely once fully cool.', freezerTip: 'Wrap whole pie in plastic + foil.' }
    }
  },
  'caramelized-honey-pumpkin-pie': {
    modules: ['servings-scaler', 'brown-butter', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'slices', default: 8, min: 4, max: 12 },
      'storage': { fridge: '3–4 days', freezer: '1 month', fridgeTip: 'Refrigerate within 2 hours of baking.', freezerTip: 'Custard pies don\'t freeze as well — eat fresh if possible.' }
    }
  },
  'chewy-caramel': {
    modules: ['servings-scaler', 'caramel', 'brown-butter', 'chill', 'storage'],
    config: {
      'servings-scaler': { unit: 'cups', default: 2, min: 1, max: 8 },
      'chill': { presets: [{label:'1 hr',sec:3600},{label:'4 hr',sec:14400},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '2 weeks', freezer: '3 months', fridgeTip: 'Airtight container — reheat in 20-second microwave bursts.', freezerTip: 'Stays pourable when re-warmed gently.' }
    }
  },
  'milk-bar-pumpkin-pie-crust': {
    modules: ['servings-scaler', 'chill', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'shells', default: 1, min: 1, max: 4 },
      'chill': { presets: [{label:'30 min',sec:1800},{label:'1 hr',sec:3600},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '3 days', freezer: '2 months', fridgeTip: 'Wrap the dough disc tightly.', freezerTip: 'Pre-roll and freeze flat between parchment.' }
    }
  },
  'streusel-whipped-cream-assembly': {
    modules: ['servings-scaler', 'whip-stage', 'chill', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'pies', default: 1, min: 1, max: 4 },
      'whip-stage': { target: 1 },
      'chill': { presets: [{label:'25 min (firm)',sec:1500},{label:'8 hr',sec:28800},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '3 days', freezer: 'Not recommended', fridgeTip: 'Streusel separately — sprinkle on at serving time.', freezerTip: 'Whipped cream weeps; assemble fresh.' }
    }
  },
  'cheeseburger-sliders': {
    modules: ['servings-scaler', 'doneness', 'temp-probe', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'sliders', default: 12, min: 6, max: 24 },
      'doneness': { default: 'well', levels: [{id:'medium',label:'Medium',detail:'Pink in middle. ~140°F.'},{id:'medium-well',label:'Medium-well',detail:'Just a hint of pink. ~150°F.'},{id:'well',label:'Well done',detail:'No pink. ~160°F+ (food-safe for ground meat).'}] },
      'temp-probe': { protein: 'ground' },
      'storage': { fridge: '3–4 days', freezer: '2 months', fridgeTip: 'Reheat covered at 350°F so cheese re-melts.', freezerTip: 'Wrap in foil; reheat from frozen at 350°F.' }
    }
  },
  'potato-salad': {
    modules: ['servings-scaler', 'chill', 'salinity', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 6, min: 2, max: 16 },
      'chill': { presets: [{label:'1 hr',sec:3600},{label:'4 hr',sec:14400},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '3–4 days', freezer: 'Not recommended', fridgeTip: 'Stir again before serving.', freezerTip: 'Mayo separates on thaw — eat fresh.' }
    }
  },
  'cookie-cake': {
    modules: ['servings-scaler', 'brown-butter', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'slices', default: 12, min: 4, max: 24 },
      'storage': { fridge: '4 days', freezer: '2 months', fridgeTip: 'Cool fully before sealing.', freezerTip: 'Slice first, freeze pieces between parchment.' }
    }
  },
  'buttercream-frosting': {
    modules: ['servings-scaler', 'whip-stage', 'mixer-method', 'storage'],
    config: {
      'servings-scaler': { unit: 'cups', default: 4, min: 1, max: 12 },
      'whip-stage': { target: 2 },
      'mixer-method': { methods: [{id:'paddle',label:'Stand mixer (paddle)',time:'~7 min',tip:'Beat on medium-high until almost white. Don\'t skimp on this — it\'s where the airy texture comes from.'},{id:'hand',label:'Hand mixer',time:'8–10 min',tip:'Doable, but plan to babysit. Stop and scrape often.'}] },
      'storage': { fridge: '1 week', freezer: '3 months', fridgeTip: 'Bring to room temp + re-whip before using.', freezerTip: 'Thaw in fridge overnight, then re-whip.' }
    }
  },
  'la-galbi': {
    modules: ['servings-scaler', 'marinade', 'doneness', 'temp-probe', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 4, min: 2, max: 8 },
      'marinade': { protein: 'short-ribs' },
      'doneness': { default: 'medium', levels: [{id:'rare',label:'Rare',detail:'Cool red center. Galbi rarely served this rare.'},{id:'medium',label:'Medium',detail:'Pink, juicy — best for thinner cuts.'},{id:'well',label:'Well',detail:'Char-forward. Common at the table.'}] },
      'temp-probe': { protein: 'beef', target: 135 },
      'storage': { fridge: '3 days', freezer: '2 months', fridgeTip: 'Cooked ribs reheat well in a hot pan.', freezerTip: 'Freeze raw in marinade — thaw and grill.' }
    }
  },
  'bolognese': {
    modules: ['servings-scaler', 'simmer-tracker', 'salinity', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 6, min: 2, max: 12 },
      'simmer-tracker': { hours: 3, stirEvery: 30, tips: ['Just an occasional bubble breaking the surface.', 'Sauce is reducing — fat will start to separate.', 'Almost there — taste and adjust salt.', 'Done — toss with pasta and the extra tablespoon of butter.'] },
      'storage': { fridge: '4 days', freezer: '3 months', fridgeTip: 'Tastes even better the next day.', freezerTip: 'Portion into 1-cup containers; thaw in the fridge.' }
    }
  },
  'zucchine-alla-scapece': {
    modules: ['servings-scaler', 'marinade', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 4, min: 2, max: 8 },
      'marinade': { protein: 'rest', start: 0.75 },
      'storage': { fridge: '4 days', freezer: 'Not recommended', fridgeTip: 'Improves overnight.', freezerTip: 'Texture suffers — eat fresh.' }
    }
  },
  'gochujang-miso-chicken': {
    modules: ['servings-scaler', 'marinade', 'doneness', 'temp-probe', 'spice-level', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 4, min: 2, max: 8 },
      'marinade': { protein: 'chicken', start: 4 },
      'doneness': { default: 'well', levels: [{id:'just-cooked',label:'Just cooked',detail:'No pink, juicy. 165°F.'},{id:'charred',label:'Charred edges',detail:'Broil last 5 min for blackened tips.'},{id:'well',label:'Char-forward',detail:'Push the broiler — Korean BBQ energy.'}] },
      'temp-probe': { protein: 'poultry' },
      'spice-level': { default: 2 },
      'storage': { fridge: '4 days', freezer: '2 months', fridgeTip: 'Reheat in a hot pan to crisp the skin.', freezerTip: 'Freeze with the broth in separate containers.' }
    }
  },
  'the-cookies': {
    modules: ['servings-scaler', 'chill', 'brown-butter', 'pan-bang', 'bake-color'],
    config: {
      'servings-scaler': { unit: 'cookies', default: 10, min: 4, max: 36, step: 2 },
      'chill': { presets: [{label:'15 min (freeze)',sec:900},{label:'25 min (fridge)',sec:1500},{label:'Overnight',sec:43200}] }
    }
  },
  'frito-cowboy-cabbage': {
    modules: ['servings-scaler', 'marinade', 'doneness', 'spice-level', 'storage'],
    config: {
      'servings-scaler': { unit: 'bowls', default: 4, min: 2, max: 10 },
      'marinade': { protein: 'chicken', start: 6 },
      'temp-probe': { protein: 'poultry' },
      'spice-level': { default: 2 },
      'storage': { fridge: '3 days (undressed)', freezer: 'Not recommended', fridgeTip: 'Keep dressing + Fritos separate until serving.', freezerTip: 'Salad components don\'t freeze.' }
    }
  },
  'buffalo-wings': {
    modules: ['servings-scaler', 'air-dry', 'doneness', 'temp-probe', 'spice-level', 'storage'],
    config: {
      'servings-scaler': { unit: 'wings', default: 24, min: 8, max: 60, step: 4 },
      'air-dry': { minutes: 60 },
      'temp-probe': { protein: 'poultry' },
      'doneness': { default: 'well', levels: [{id:'just-cooked',label:'Just cooked',detail:'Crisp skin, juicy. 165°F.'},{id:'extra-crisp',label:'Extra crisp',detail:'Bake an extra 10 min for shatteringly crisp skin.'},{id:'well',label:'Game-day',detail:'Long bake = crackly tips, no soft spots.'}] },
      'spice-level': { default: 3 },
      'storage': { fridge: '3 days', freezer: '1 month', fridgeTip: 'Reheat at 400°F — never the microwave.', freezerTip: 'Freeze unsauced — sauce after reheating.' }
    }
  },
  'lemon-pepper-wings': {
    modules: ['servings-scaler', 'air-dry', 'doneness', 'temp-probe', 'storage'],
    config: {
      'servings-scaler': { unit: 'wings', default: 24, min: 8, max: 60, step: 4 },
      'air-dry': { minutes: 60 },
      'temp-probe': { protein: 'poultry' },
      'doneness': { default: 'well', levels: [{id:'just-cooked',label:'Just cooked',detail:'Skin crisp, juicy. 165°F.'},{id:'extra-crisp',label:'Extra crisp',detail:'+10 min for shattering crackle.'},{id:'well',label:'Atlanta-style',detail:'Crispy with butter sauce slick.'}] },
      'storage': { fridge: '3 days', freezer: '1 month', fridgeTip: 'Reheat at 400°F — never the microwave.', freezerTip: 'Freeze unsauced — sauce after reheating.' }
    }
  },
  'snowballs': {
    modules: ['servings-scaler', 'bake-color', 'mixer-method', 'storage'],
    config: {
      'servings-scaler': { unit: 'cookies', default: 24, min: 6, max: 48, step: 2 },
      'mixer-method': { methods: [{id:'hand',label:'Hand mixer',time:'2–3 min',tip:'Plenty of muscle for soft butter.'},{id:'stand',label:'Stand mixer (paddle)',time:'1–2 min',tip:'Don\'t over-cream — keep it tender.'}] },
      'storage': { fridge: '5 days', freezer: '2 months', fridgeTip: 'Re-roll in powdered sugar to refresh.', freezerTip: 'Freeze undusted; sugar them after thawing.' }
    }
  },
  'flower-pressed-shortbread': {
    modules: ['servings-scaler', 'chill', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'cookies', default: 24, min: 6, max: 48, step: 2 },
      'chill': { presets: [{label:'12 hr',sec:43200},{label:'18 hr',sec:64800},{label:'24 hr',sec:86400}] },
      'storage': { fridge: '2 weeks', freezer: '2 months', fridgeTip: 'Petals stay vibrant in a sealed tin.', freezerTip: 'Freeze rolled-out unbaked, between parchment.' }
    }
  },
  'updated-vanilla-cake': {
    modules: ['servings-scaler', 'whip-stage', 'bake-color', 'mixer-method', 'storage'],
    config: {
      'servings-scaler': { unit: 'layers', default: 2, min: 1, max: 4 },
      'whip-stage': { target: 2 },
      'mixer-method': { methods: [{id:'stand',label:'Stand mixer',time:'7 min on speed 8',tip:'Whisk attachment until tripled and almost white.'},{id:'hand',label:'Hand mixer',time:'10 min high',tip:'Doable but tiring — keep going for full volume.'}] },
      'storage': { fridge: '3 days', freezer: '3 months', fridgeTip: 'Wrap layers in plastic if frosted.', freezerTip: 'Wrap unfrosted layers tightly; thaw on counter.' }
    }
  },
  'french-diplomat-creme': {
    modules: ['servings-scaler', 'whip-stage', 'chill', 'storage'],
    config: {
      'servings-scaler': { unit: 'tarts', default: 1, min: 1, max: 4 },
      'whip-stage': { target: 1 },
      'chill': { presets: [{label:'1 hr',sec:3600},{label:'4 hr',sec:14400},{label:'Overnight',sec:43200}] },
      'storage': { fridge: '3 days', freezer: 'Not recommended', fridgeTip: 'Press plastic wrap on the surface.', freezerTip: 'Pastry cream weeps after thawing.' }
    }
  },
  'gochujang-jjigae': {
    modules: ['servings-scaler', 'simmer-tracker', 'spice-level', 'storage'],
    config: {
      'servings-scaler': { unit: 'bowls', default: 2, min: 1, max: 6 },
      'simmer-tracker': { hours: 0.25, stirEvery: 5, tips: ['Veggies still firm — let them go.', 'Almost there — top with scallions.'] },
      'spice-level': { default: 3 },
      'storage': { fridge: '3 days', freezer: '2 months', fridgeTip: 'Tofu firms up — that\'s normal.', freezerTip: 'Freeze the broth without tofu; add tofu fresh.' }
    }
  },
  'oyakodon': {
    modules: ['servings-scaler', 'doneness', 'temp-probe', 'storage'],
    config: {
      'servings-scaler': { unit: 'bowls', default: 2, min: 1, max: 4 },
      'doneness': { default: 'just-cooked', levels: [{id:'soft',label:'Eggs runny',detail:'Pull while whites are barely set — yolks run.'},{id:'just-cooked',label:'Just-set',detail:'Whites set, yolks creamy. The classic.'},{id:'firm',label:'Fully set',detail:'Eggs cooked through, no runniness.'}] },
      'temp-probe': { protein: 'poultry' },
      'storage': { fridge: '2 days', freezer: 'Not recommended', fridgeTip: 'Eggs lose their texture fast — eat fresh.', freezerTip: 'Don\'t bother.' }
    }
  },
  'liquid-gold-dressing': {
    modules: ['servings-scaler', 'marinade', 'spice-level', 'storage'],
    config: {
      'servings-scaler': { unit: 'cups', default: 1.5, min: 0.5, max: 6, step: 0.5 },
      'marinade': { protein: 'rest', start: 0.5 },
      'spice-level': { default: 1 },
      'storage': { fridge: '2 weeks', freezer: 'Not recommended', fridgeTip: 'Shake before each use.', freezerTip: 'Olive oil texture suffers — keep in the fridge.' }
    }
  },
  'marinated-korean-drug-eggs': {
    modules: ['servings-scaler', 'marinade', 'chill', 'storage'],
    config: {
      'servings-scaler': { unit: 'eggs', default: 6, min: 4, max: 18, step: 2 },
      'marinade': { protein: 'eggs', start: 24 },
      'chill': { presets: [{label:'24 hr',sec:86400},{label:'48 hr',sec:172800},{label:'72 hr',sec:259200}] },
      'storage': { fridge: '5 days (in marinade)', freezer: 'Not recommended', fridgeTip: 'Flavor keeps deepening.', freezerTip: 'Egg texture suffers when frozen.' }
    }
  },
  'one-pan-chicken-coconut-corn': {
    modules: ['servings-scaler', 'doneness', 'temp-probe', 'spice-level', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 4, min: 2, max: 8 },
      'doneness': { default: 'just-cooked', levels: [{id:'just-cooked',label:'Just cooked',detail:'165°F at the bone — juicy.'},{id:'extra-crisp',label:'Extra-crispy skin',detail:'Cook longer skin-side down for shattering crispness.'}] },
      'temp-probe': { protein: 'poultry' },
      'spice-level': { default: 2 },
      'storage': { fridge: '3–4 days', freezer: '2 months', fridgeTip: 'Skin loses crispness — re-crisp in a hot pan.', freezerTip: 'Freeze meat + sauce together.' }
    }
  },
  'chicken-salad': {
    modules: ['servings-scaler', 'doneness', 'temp-probe', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 4, min: 2, max: 10 },
      'doneness': { default: 'just-cooked', levels: [{id:'just-cooked',label:'Just-cooked',detail:'Juicy, fully cooked. 165°F.'}] },
      'temp-probe': { protein: 'poultry' },
      'storage': { fridge: '3–4 days', freezer: 'Not recommended', fridgeTip: 'Mayo-based — keep cold.', freezerTip: 'Mayo separates on thaw.' }
    }
  },
  'roasted-honey-thyme-carrots': {
    modules: ['servings-scaler', 'bake-color', 'caramel', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 4, min: 2, max: 10 },
      'storage': { fridge: '4 days', freezer: '2 months', fridgeTip: 'Reheat at 400°F to crisp again.', freezerTip: 'Texture softens on thaw.' }
    }
  },
  'roast-chicken': {
    modules: ['servings-scaler', 'marinade', 'doneness', 'temp-probe', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 4, min: 2, max: 8 },
      'marinade': { protein: 'salt-cure', start: 24 },
      'doneness': { default: 'just-cooked', levels: [{id:'just-cooked',label:'Juices run clear',detail:'165°F in the thigh, breast at 155°F (carries to 160°F).'},{id:'safe-only',label:'USDA-safe',detail:'165°F throughout — slightly drier breast.'}] },
      'temp-probe': { protein: 'poultry' },
      'storage': { fridge: '3–4 days', freezer: '4 months', fridgeTip: 'Pull meat off the bones for easier reheat.', freezerTip: 'Freeze pulled meat + bones for stock.' }
    }
  },
  'duck-fat-potatoes': {
    modules: ['servings-scaler', 'salinity', 'bake-color', 'storage'],
    config: {
      'servings-scaler': { unit: 'servings', default: 6, min: 2, max: 12 },
      'storage': { fridge: '3 days', freezer: '1 month', fridgeTip: 'Re-crisp in a 425°F oven — they come back to life.', freezerTip: 'Freeze parboiled, not roasted.' }
    }
  }
};

// ---------- Recipes: 36 entries ----------
const RECIPES = [
  {
    id: 'crunchy-cornflake-toffee-cookies',
    title: 'Crunchy Cornflake Toffee Cookies',
    category: 'sweet',
    subtitle: 'Vanilla bourbon toffee + cornflake crunch baked into a brown-butter dough',
    kicker: 'Three-component cookie magic',
    totalTime: '~3 hours + overnight chill',
    yield: '~12 cookies',
    difficulty: 'Project bake',
    ingredients: [
      'Vanilla Bourbon Toffee:', '1/8 cup butter', '1/4 cup light brown sugar', '1/4 teaspoon salt', '1/4 teaspoon vanilla', '1/2 teaspoon bourbon',
      'Cornflake Crunch:', '2 cups cornflake cereal, roughly crushed', '2 1/2 tablespoons milk powder', '1 tablespoon white sugar', '1/2 teaspoon salt', '1/4 cup butter, melted',
      'Cookies:', '3/4 cup brown butter', '1 cup dark brown sugar, packed', '1/4 cup granulated sugar', '1 egg + 1 egg yolk, room temp', '1 tablespoon vanilla extract', '1 cup all-purpose flour', '3/4 cup bread flour', '3/4 teaspoon baking soda', '1/4 teaspoon baking powder', '1 teaspoon sea salt', '2 cups cornflake crunch (reserve some for topping)', '1/4 cup chopped toffee pieces', 'Edible gold glitter (optional)'
    ],
    steps: [
      'Toffee: Line a pan with parchment. Melt butter in a small pot, add brown sugar, salt, vanilla, and bourbon. Whisk vigorously until combined, then keep cooking and stirring constantly. Pull off heat at 295–305°F. Pour onto the parchment, let it harden, then chop into small pieces.',
      'Cornflake crunch: Preheat oven to 275°F. Toss cornflakes, milk powder, white sugar, and salt; pour in melted butter and toss to coat. Spread on a baking sheet and bake about 20 minutes until golden. Cool, break up clusters.',
      'Brown the butter for the dough; let it cool. Combine with both sugars and beat until combined. Mix in the egg, yolk, and vanilla.',
      'Whisk together flours, baking soda, baking powder, and salt. Fold into wet ingredients just until combined. Fold in cornflake crunch and chopped toffee.',
      'Scoop into 4-tablespoon balls; chill overnight (minimum 8 hours).',
      'Preheat to 350°F. Line a sheet pan with parchment. Bake 5 cookies at a time for ~9–10 minutes until edges are golden. Smack the pan against the counter for ripples.',
    ],
    notes: 'First dessert after our anniversary — the toffee took three tries before it set right. Came out hard but flavorful; a great recipe to learn techniques on.',
    modules: ['chill']
  },
  {
    id: 'dark-chocolate-pb-fluff-cookies',
    title: 'Dark Chocolate + Peanut Butter + Marshmallow Fluff Cookies',
    category: 'sweet',
    subtitle: 'Black cacao dough swirled with PB and pillows of fluff',
    kicker: 'A campfire in a cookie',
    totalTime: '~2 hours + overnight chill',
    yield: '~12 cookies',
    difficulty: 'Medium',
    ingredients: [
      '3/4 cup unsalted butter (browned)', '1 cup dark brown sugar', '1/4 cup white sugar', '1 large egg', '1 large yolk', '1 tablespoon vanilla extract', '1 cup all-purpose flour', '1/2 cup bread flour', '2 tablespoons black cacao powder', '3/4 teaspoon baking soda', '1/4 teaspoon baking powder', '1 teaspoon salt', '1/4 cup honey-roasted peanut butter', '~1/2 cup marshmallow fluff', '1/2 cup peanut butter chips'
    ],
    steps: [
      'Brown the butter; let it cool.',
      'Beat butter with both sugars 2–3 minutes until light and creamy. Add the egg, yolk, and vanilla; beat 2–3 more minutes.',
      'Whisk together both flours, cacao, baking soda, baking powder, and salt. Fold into wet just until combined.',
      'Roughly chop the peanut butter chips; fold them in.',
      'Add peanut butter to the dough and gently swirl with a knife — don\'t fully mix.',
      'Add marshmallow fluff and fold gently so streaks remain.',
      'Scoop into 4-tablespoon balls. Chill overnight.',
      'Pull from fridge ~15–20 min before baking. Preheat to 350°F. Bake 10 minutes, smack the pan, then bake 1 more minute. Drizzle with peanut butter and flaky salt; cool 20 minutes.'
    ],
    modules: ['chill']
  },
  {
    id: 'whisky-brown-butter-smores-cookies',
    title: 'Whisky Brown Butter S\'mores Cookies',
    category: 'sweet',
    subtitle: 'Graham cracker crumbs, dark chocolate, fluff, and a glug of whisky',
    kicker: 'Campfire energy, kitchen execution',
    totalTime: '~2 hours + overnight chill',
    yield: '~12 cookies',
    difficulty: 'Medium',
    ingredients: [
      '3/4 cup unsalted butter (browned)', '1 cup bread flour', '3/4 cup all-purpose flour', '1/2 cup graham cracker crumbs', '3/4 teaspoon baking soda', '1 teaspoon salt', '1 cup dark brown sugar', '1/4 cup white sugar', '1 egg', '1 yolk', '1/4 teaspoon whisky', '1 teaspoon vanilla extract', '1/2 cup chopped dark chocolate', '~1/2 cup marshmallow fluff'
    ],
    steps: [
      'Brown the butter; let it cool.',
      'Whisk together flours, graham crumbs, baking soda, and salt.',
      'Combine cooled brown butter with both sugars. Add egg, yolk, whisky, and vanilla; beat 2 minutes until fluffy and thick.',
      'Fold in dry ingredients and chopped dark chocolate just until combined.',
      'Fold in marshmallow fluff so large streaks remain.',
      'Scoop into 1.5-tablespoon balls; chill overnight.',
      'Preheat to 350°F. Pull dough out 10 minutes before baking. Line a sheet with parchment, bake 8 minutes until edges are golden, smack the pan against the counter.'
    ],
    modules: ['chill']
  },
  {
    id: 'chewy-capn-crunch-cookies',
    title: 'Chewy Cap\'n Crunch Cookies',
    category: 'sweet',
    subtitle: 'Cereal-flour cookies with a crunchy top and chewy middle',
    kicker: 'Saturday-morning energy',
    totalTime: '~2 hours + 8-hour chill',
    yield: '~12 cookies',
    difficulty: 'Easy',
    ingredients: [
      '3/4 cup unsalted butter (browned)', '1 heaping cup Cap\'n Crunch cereal', '1 cup all-purpose flour', '1/3 cup bread flour', '3/4 teaspoon baking soda', '1/2 teaspoon salt', '1/2 cup dark brown sugar', '3/4 cup white sugar', '2 tablespoons bread flour', '1 egg', '1 egg yolk, room temp', '1.5 tablespoons vanilla extract'
    ],
    steps: [
      'Brown the butter; let it cool.',
      'Pulse Cap\'n Crunch in a food processor until almost a flour. Set aside.',
      'Combine cooled brown butter with both sugars and 2 tablespoons bread flour. Beat until combined.',
      'Add egg, yolk, and vanilla; beat to combine.',
      'Whisk together AP flour, bread flour, baking soda, and salt. Fold in along with the powdered Cap\'n Crunch just until no dry pockets.',
      'Scoop into 2-tablespoon balls; chill overnight (minimum 8 hours).',
      'Preheat to 350°F. Place 5 dough balls on a parchment-lined sheet, top with reserved cereal crumbs, bake 9 minutes. Sprinkle with flaky salt.'
    ],
    modules: ['chill']
  },
  {
    id: 'green-bean-casserole',
    title: 'Green Bean Casserole',
    category: 'savory',
    subtitle: 'From-scratch cream sauce, no can in sight',
    kicker: 'Thanksgiving redemption',
    totalTime: '~45 minutes',
    yield: 'Serves 6–8',
    difficulty: 'Easy',
    ingredients: [
      '3 cups chicken broth', '2 lbs frozen cut green beans, thawed', '2 teaspoons celery salt', 'Salt and freshly ground black pepper', '3 tablespoons unsalted butter', '3 tablespoons all-purpose flour', '3 cups heavy cream', '1/2 teaspoon ground nutmeg', '1 (6 oz) can crispy onions'
    ],
    steps: [
      'Heat oven to 350°F.',
      'In a saucepan, combine broth, half the beans, and 1 teaspoon celery salt. Season, cover, simmer 20 minutes until very tender.',
      'Meanwhile melt butter in an oven-safe skillet over medium-high. Whisk in flour for 1–2 minutes until golden.',
      'Slowly whisk in cream, then 1 cup of the green-bean broth. Simmer 5–7 minutes until coats a spoon.',
      'Stir in nutmeg, remaining celery salt, salt, and pepper — should taste over-seasoned.',
      'Drain cooked beans, add to sauce along with the rest of the thawed beans, season again. Transfer to a 2-qt dish or keep in the skillet. Top with crispy onions.',
      'Bake about 10 minutes until golden on top.'
    ],
    notes: 'Made it twice — the spec\'s sauce wasn\'t enough so the second batch quietly doubled the cream and butter. Definitely a keeper.'
  },
  {
    id: 'claire-saffitz-pie-crust',
    title: 'Claire Saffitz Pie Crust',
    category: 'sweet',
    subtitle: 'Buttery, flaky, the foundation of every pie below',
    kicker: 'Watch the video twenty times',
    totalTime: '~2 hours including chill',
    yield: '4 pie crusts',
    difficulty: 'Technical',
    ingredients: [
      '3 3/4 cups flour, plus more for rolling', '2 tablespoons granulated sugar', '1 teaspoon table salt', '20 tablespoons unsalted butter, thinly sliced crosswise; chilled', '1 cup ice water', 'Pie weights'
    ],
    steps: [
      'Look up the Claire Saffitz pie crust video on YouTube.',
      'Watch it carefully — twenty times, no shame.',
      'Hopefully you do it right. (The key beats: cold butter, big flat sheets of it, just-enough water, fold-and-laminate, rest cold before rolling.)'
    ],
    notes: 'No written recipe — Claire teaches it on video. Watching her do it once isn\'t enough. The crusts came out better than expected after twenty viewings.',
    modules: ['chill']
  },
  {
    id: 'chocolate-pecan-pie',
    title: 'Chocolate Pecan Pie',
    category: 'sweet',
    subtitle: 'Bittersweet ganache meets toasty pecans in a flaky crust',
    kicker: 'The pie that vanished in seconds',
    totalTime: '~3 hours including cool',
    yield: '1 (9-inch) pie',
    difficulty: 'Easy',
    ingredients: [
      '4 tablespoons butter', '3 oz chopped semi-sweet chocolate', '2/3 cup light or dark corn syrup', '3 eggs, lightly whisked', '1/2 cup light brown sugar', '1/4 cup unsweetened cocoa powder', '1/2 teaspoon kosher salt', '1 tablespoon pure vanilla extract', '2 cups coarsely chopped pecans', '1 (9-inch) unbaked or frozen deep-dish pie crust'
    ],
    steps: [
      'Preheat oven to 350°F.',
      'In a small saucepan, melt butter and chocolate over medium-low, stirring frequently. Cool slightly.',
      'In a large bowl, mix corn syrup, eggs, brown sugar, cocoa, salt, and vanilla until smooth. Stir in the melted chocolate and pecans.',
      'Pour into the pie crust.',
      'Bake on the center rack 60–70 minutes. Cool at least 2 hours on a wire rack before serving.'
    ],
    notes: 'Vanished from the dessert table in seconds. Should have made two of these.'
  },
  {
    id: 'caramelized-honey-pumpkin-pie',
    title: 'Caramelized Honey Pumpkin Pie',
    category: 'sweet',
    subtitle: 'Honey browned with butter, then folded into spiced pumpkin',
    kicker: 'Stef Ferrari\'s formula',
    totalTime: '~3 hours including cool',
    yield: '1 (9-inch) pie',
    difficulty: 'Medium',
    ingredients: [
      '5 tablespoons unsalted butter', '1/3 cup honey', '1 3/4 cups heavy cream, room temperature', '4 large eggs, room temperature', '1/4 cup packed dark brown sugar', '1 can unsweetened Libby\'s pumpkin puree', '2 teaspoons ground cinnamon', '1 1/2 teaspoons ground ginger', '1 teaspoon vanilla extract', '1 teaspoon kosher salt', '1/2 teaspoon ground allspice', '1/2 teaspoon ground nutmeg', '1/4 teaspoon ground cloves', '1 par-baked pie crust'
    ],
    steps: [
      'Preheat to 325°F. Set the par-baked crust on a foil-lined sheet pan.',
      'Brown the butter, then immediately add the honey (off heat) and stir.',
      'Bring back to a boil over medium and cook, swirling, ~2 minutes until darkened and nutty.',
      'Off heat, slowly stream in the heavy cream while stirring (mind the steam). Set aside, warm.',
      'Whisk eggs and brown sugar 1 minute until lighter in color. Whisk in pumpkin and spices.',
      'Slowly stream in the warm honey mixture, whisking until smooth. Pour into the crust.',
      'Bake 45–60 minutes until set with a gentle wobble. Turn off oven, prop door open with a wooden spoon, cool inside completely.'
    ],
    notes: 'No one touched it on Thanksgiving. Mom ate the only slice out of pity. Won\'t make this one again.'
  },
  {
    id: 'chewy-caramel',
    title: 'Chewy Caramel',
    category: 'sweet',
    subtitle: 'For pies, dipping, or eating off a spoon',
    kicker: 'Watch the color, not the clock',
    totalTime: '~30 minutes + cool',
    yield: 'About 2 cups',
    difficulty: 'Technical',
    ingredients: [
      '1 cup white sugar', '1/3 cup heavy cream', '6 tablespoons unsalted butter', '1/4 cup water', '2 tablespoons corn syrup', '2 teaspoons kosher salt', '2 teaspoons vanilla extract'
    ],
    steps: [
      'Measure cream and butter (cut into rough tablespoons) and chill again. Measure salt and vanilla into small vessels. Keep a whisk close.',
      'In a medium saucepan, combine water, sugar, and corn syrup. Stir with a heat-proof spatula until hydrated. Heat over medium.',
      'Stir until sugar dissolves, then only swirl the pan to prevent crystallization. Brush down the sides with a wet pastry brush.',
      'Cook patiently — stays clear forever, then turns golden suddenly. Watch closely.',
      'Once golden, swirl often so it doesn\'t darken in spots. Cook to a deep amber; pull off heat at the first wisps of smoke.',
      'Off heat, whisk in butter one tablespoon at a time. Slowly stream in cream, whisking quickly. Add vanilla, then salt; whisk.',
      'Pour into a heat-safe container and cool to room temp, then chill. Reheat in 20-second microwave bursts to pour.'
    ],
    modules: ['caramel']
  },
  {
    id: 'milk-bar-pumpkin-pie-crust',
    title: 'Milk Bar Pumpkin Pie Crust',
    category: 'sweet',
    subtitle: 'Cornmeal + apple cider vinegar laminated crust',
    kicker: 'Christina Tosi knows',
    totalTime: '~2.5 hours',
    yield: '1 (9-inch) pie shell',
    difficulty: 'Technical',
    ingredients: [
      '1.5 cups all-purpose flour, plus extra', '12 tablespoons unsalted butter', '1/2 cup fine cornmeal (60g)', '1 heaping tablespoon white sugar', '1 teaspoon kosher salt', '1/4–1/3 cup ice water', '1 tablespoon apple cider vinegar'
    ],
    steps: [
      'Mix dry ingredients. Cut cold butter into tablespoons, toss with flour to coat.',
      'Smash, squeeze, and break the butter chunks until some flour resembles coarse meal but plenty of butter remains.',
      'Mix vinegar and ice water. Add a tablespoon at a time, tossing, until the dough holds when pressed but is still crumbly.',
      'Form a disc, wrap, and refrigerate at least 30 minutes.',
      'Roll into a long rectangle (short side facing you), then letter-fold. Rotate 90° and repeat once more.',
      'Roll out into a circle 2 inches wider than your pie tin. Drape (don\'t stretch) into the tin. Crimp.',
      'Return to the fridge to firm.',
      'Preheat to 350°F. Set on a sheet, line with parchment + weights, bake 30–40 minutes.',
      'When edges are lightly browned, remove weights. Prick the bottom with a fork to prevent ballooning. Bake 15–20 more minutes until fully golden. Cool 1 hour.'
    ],
    modules: ['chill']
  },
  {
    id: 'streusel-whipped-cream-assembly',
    title: 'Streusel, Whipped Cream & Pie Assembly',
    category: 'sweet',
    subtitle: 'The toppings that finish a Milk Bar pumpkin pie',
    kicker: 'Cold pie + warm streusel',
    totalTime: '~1 hour + overnight set',
    yield: 'Tops 1 pie',
    difficulty: 'Easy',
    ingredients: [
      'Streusel:', '1/2 cup all-purpose flour', '1/2 cup light brown sugar', '1/3 cup rolled oats', '6 tablespoons unsalted butter (room temp)', '1 teaspoon cinnamon', 'Pinch kosher salt',
      'Whipped Cream:', '1 pint heavy cream', '2 tablespoons powdered sugar'
    ],
    steps: [
      'Streusel: Mix all in a medium bowl with hands until a loose crumb forms. Spread on a parchment-lined sheet. Bake at 325°F for 15 minutes, agitating every 5, until golden.',
      'Assembly: Pour room-temp caramel into the par-baked shell so the base is fully covered and level. Chill 20–25 minutes to firm up.',
      'Pour ganache over the caramel and quickly spread to cover.',
      'Refrigerate, covered, overnight (8 hours minimum). Ganache should feel firm.',
      'Serve cold from the fridge. Top with fresh whipped cream and streusel just before serving.'
    ],
    modules: ['chill']
  },
  {
    id: 'cheeseburger-sliders',
    title: 'Cheeseburger Sliders',
    category: 'savory',
    subtitle: 'King\'s Hawaiian rolls, brushed with garlic butter',
    kicker: 'Sunday-game energy',
    totalTime: '~45 minutes',
    yield: '12 sliders',
    difficulty: 'Easy',
    ingredients: [
      '12-count King\'s Hawaiian rolls', '1 lb ground beef', '1/2 onion, diced', '1 packet Lipton onion soup mix', '1/4 cup mayo', '3/4 cup shredded cheese', 'Sliced American cheese', 'Sliced dill pickles', '1 tablespoon melted butter', 'Garlic powder'
    ],
    steps: [
      'Heat oven to 350°F.',
      'Sauté the onion in a little oil until translucent.',
      'Add the beef and brown it through.',
      'Stir in the soup mix, then the mayo and shredded cheese.',
      'Halve the sheet of rolls horizontally. Place the bottom on greased foil on a sheet pan, spread the meat mixture evenly, top with sliced cheese and pickles, then close with the tops.',
      'Brush the tops with melted butter mixed with garlic powder.',
      'Cover and bake 30 minutes. Slice and serve with potato salad or sweet potato fries.'
    ]
  },
  {
    id: 'potato-salad',
    title: 'Potato Salad',
    category: 'savory',
    subtitle: 'Vinegar-dressed warm potatoes, then mayo and herbs',
    kicker: 'Cookout staple',
    totalTime: '~1 hour + chill',
    yield: 'Serves 6',
    difficulty: 'Easy',
    ingredients: [
      '2.5 lbs red potatoes, diced', '2 tablespoons white wine vinegar', '1/2 teaspoon salt', '1/2 teaspoon pepper', '1/2 cup mayonnaise', '1/2 cup sour cream', '3–4 hard-boiled eggs, diced', '1/2 cup celery, diced', '3 green onions, thinly sliced', '1/4 cup dill'
    ],
    steps: [
      'Bring a large pot of water to a boil. Salt generously, add the potatoes.',
      'Boil 15–20 minutes until fork tender. Drain.',
      'In a large bowl, whisk vinegar, salt, and pepper with a touch of sugar.',
      'Add the warm potatoes; gently fold to combine.',
      'Whisk together mayo and sour cream; fold gently into the potatoes.',
      'Add eggs, celery, green onions, and dill; gently stir to combine.',
      'Cover and refrigerate at least 1 hour, up to 6 hours.'
    ],
    modules: ['chill']
  },
  {
    id: 'cookie-cake',
    title: 'Cookie Cake',
    category: 'sweet',
    subtitle: 'Brown-butter chocolate chip cookie dough, baked as a slab',
    kicker: 'Birthday party in cake form',
    totalTime: '~1 hour',
    yield: '1 sheet, serves ~12',
    difficulty: 'Easy',
    ingredients: [
      '1 cup unsalted butter, melted', '1 1/3 cups packed light or dark brown sugar', '1/2 cup granulated sugar', '2 eggs', '1 tablespoon pure vanilla extract', '1 teaspoon baking soda', '1 teaspoon cornstarch', '1/2 teaspoon salt', '3 cups all-purpose flour', '2 cups semi-sweet chocolate chips'
    ],
    steps: [
      'Preheat to 350°F. Grease the sides of a sheet pan, line the bottom with parchment.',
      'Brown the butter; set aside.',
      'In a large bowl, whisk both sugars; pour in melted butter; whisk smooth. Add eggs and vanilla; whisk uniform.',
      'Whisk in baking soda, cornstarch, and salt.',
      'Fold in flour with a silicone spatula until smooth dough forms.',
      'Reserve 1/2 cup chips. Fold the rest into the dough.',
      'Press dough into the prepared pan in an even layer; sprinkle reserved chips on top.',
      'Bake 14–16 minutes until edges are golden brown and center is just set.'
    ]
  },
  {
    id: 'buttercream-frosting',
    title: 'Buttercream Frosting',
    category: 'sweet',
    subtitle: 'Whipped white, vanilla-forward',
    kicker: 'Cakes & cookies\' best friend',
    totalTime: '~10 minutes',
    yield: 'Frosts 1 layer cake',
    difficulty: 'Easy',
    ingredients: [
      '1 cup unsalted butter, room temperature', '3.5 cups (420g) powdered sugar', '3 teaspoons pure vanilla extract', '2 tablespoons heavy cream, room temperature', 'Pinch of salt'
    ],
    steps: [
      'In a stand mixer with the paddle, cream butter on medium-high ~7 minutes until creamy and almost white.',
      'On low, add sifted powdered sugar one cup at a time, scraping after each addition; let each cup fully incorporate.',
      'Add vanilla, cream, and salt; mix on low another minute until fully incorporated.'
    ]
  },
  {
    id: 'la-galbi',
    title: 'LA Galbi',
    category: 'savory',
    subtitle: 'Cross-cut short ribs in a sweet-savory marinade',
    kicker: 'Worth firing up the grill',
    totalTime: '~3 hours including marinade',
    yield: 'Serves 4',
    difficulty: 'Medium',
    ingredients: [
      '3 lbs short ribs, cut flanken-style across the bones', '1/3 cup soy sauce', '1/3 cup brown sugar', '1/3 cup rice wine', '1 tablespoon sesame oil', '2 teaspoons black pepper', '1 teaspoon gochujang', '1 medium onion, peeled and quartered', '8 garlic cloves, peeled', '1 small Asian pear, peeled, cored, quartered', '1 (1-inch) chunk of ginger, peeled', '2 teaspoons sesame seeds', 'Steamed rice'
    ],
    steps: [
      'Rinse short ribs in cold water, pat dry, place in a wide shallow bowl.',
      'In another bowl mix soy sauce, brown sugar, rice wine, sesame oil, black pepper, and gochujang.',
      'Purée onion, garlic, pear, and ginger in a food processor; add to the soy mixture.',
      'Add sesame seeds; thin with 1/4 cup water; pour over the ribs and mix well.',
      'Cover and refrigerate at least 2 hours, ideally overnight. Bring to room temp; drain and discard marinade.',
      'Cook on a hot grill or under the broiler 2–3 minutes per side until nicely browned but juicy.',
      'Pile on a platter; serve immediately with steamed rice and sides.'
    ],
    modules: ['doneness']
  },
  {
    id: 'bolognese',
    title: 'Bolognese',
    category: 'savory',
    subtitle: 'Marcella Hazan, with milk and white wine',
    kicker: 'A 3-hour Sunday',
    totalTime: '~3.5 hours',
    yield: 'Serves 4–6',
    difficulty: 'Easy',
    ingredients: [
      '1 tablespoon vegetable oil', '3 tablespoons butter', '1/2 cup chopped onion', '2/3 cup chopped celery', '2/3 cup chopped carrot', '1/2 lb ground beef chuck', '1/2 lb ground pork', 'Salt', 'Freshly ground black pepper', '1 cup whole milk', '1 teaspoon nutmeg', '1 cup dry white wine', '1 cup canned imported Italian tomatoes, cut up with their juice', '1 lb pasta', '1 tablespoon butter for tossing', 'Freshly grated Parmigiano-Reggiano'
    ],
    steps: [
      'Heat oil, butter, and chopped onion in a heavy pot over medium until translucent.',
      'Add celery and carrot; cook 2 minutes, stirring to coat in fat.',
      'Add beef, pork, a large pinch of salt, and pepper. Crumble with a fork; cook until no red remains.',
      'Add the milk; simmer gently, stirring, until completely cooked away.',
      'Stir in nutmeg.',
      'Add wine; simmer until evaporated. Add tomatoes; stir thoroughly.',
      'When tomatoes bubble, drop heat to the laziest of simmers — just an occasional bubble. Cook uncovered 3+ hours, stirring now and then.',
      'Toss with cooked, drained pasta and the extra tablespoon of butter. Serve with grated Parmigiano on the side.'
    ]
  },
  {
    id: 'zucchine-alla-scapece',
    title: 'Zucchine alla Scapece',
    category: 'savory',
    subtitle: 'Fried zucchini in mint and vinegar',
    kicker: 'Naples in a bowl',
    totalTime: '~1 hour + 30–60 min rest',
    yield: 'Serves 4',
    difficulty: 'Easy',
    ingredients: [
      '2 zucchini, sliced thin', '2 tablespoons extra-virgin olive oil', '1 garlic clove, peeled and crushed', '1/2 cup fresh mint, chopped', '2 tablespoons white wine vinegar (or 1/4 lemon)', 'Salt and pepper, to taste', 'Frying oil of choice', 'Red pepper flakes (optional)'
    ],
    steps: [
      'Crush the garlic; set aside.',
      'Pick mint leaves; reserve a sprig for garnish.',
      'Rinse and pat the zucchini dry; slice to your preferred thickness.',
      'Heat the frying oil in a large pan with the crushed garlic and red pepper flakes (start them in cold oil so they\'re fragrant by the time it heats).',
      'Fry zucchini in batches in a single layer, 4–5 minutes per side until golden.',
      'Drain on paper towels.',
      'Toss the fried zucchini with mint, salt, pepper, and vinegar/lemon.',
      'Let sit at room temperature 30–60 minutes before serving so the flavors meld.'
    ]
  },
  {
    id: 'gochujang-miso-chicken',
    title: 'Gochujang Miso Chicken with Rice & Broth',
    category: 'savory',
    subtitle: 'Charred thighs over miso-buttered rice with a quick broth',
    kicker: 'One pan, one pot, one bowl',
    totalTime: '~1.5 hours',
    yield: 'Serves 4',
    difficulty: 'Medium',
    ingredients: [
      'Chicken:', '1 pack chicken thighs', '3 tablespoons gochujang', '6 tablespoons soy sauce', '2 teaspoons miso paste', '2 tablespoons honey', '1 tablespoon coarsely cracked black pepper', 'Neutral oil for frying',
      'Broth:', '1 white onion, finely chopped', '3 green onions, roughly chopped (greens & whites)', '6 cloves garlic', '1–2 shallots, sliced', '4cm piece of ginger, roughly chopped', '2 tablespoons gochujang', '2 teaspoons sesame oil', '5 cups no-sodium chicken stock', '6 tablespoons soy sauce', '3 tablespoons miso paste',
      'Rice:', '3 tablespoons butter', '6 garlic cloves, finely chopped', '4.5 tablespoons soy sauce', '1 teaspoon miso paste', '3 cups white rice, washed', '4 cups water'
    ],
    steps: [
      'Mix gochujang, soy, miso, honey, and pepper. Toss with the chicken; marinate as long as you can.',
      'Sear thighs in a non-stick pan with neutral oil 6–8 minutes per side, OR roast in a cast iron at 425°F for 20–25 minutes, then broil 5 minutes for char. Spoon any remaining marinade in for the last few minutes.',
      'Broth: dry-roast onion, green onion, garlic, shallots, and ginger until charred.',
      'Add gochujang and sesame oil; mix to combine; add water, soy, and miso. Lid on, simmer while you make the rice.',
      'Rice: melt butter, sweat garlic, then add soy and miso. Stir in washed rice and water. Simmer with lid ajar until liquid has cooked off and rice is fluffy.',
      'Serve rice in a bowl, ladle broth through a sieve around it, top with chicken, beans, and spring onion. Sesame seeds on top.'
    ],
    modules: ['doneness']
  },
  {
    id: 'the-cookies',
    title: 'THE Cookies',
    category: 'sweet',
    subtitle: 'The brown-butter chocolate chip we keep coming back to',
    kicker: 'The platonic ideal',
    totalTime: '~2 hours including chill',
    yield: '~10 cookies',
    difficulty: 'Easy',
    ingredients: [
      '2 cups all-purpose flour', '1/2 teaspoon baking soda', '1 teaspoon cornstarch', '3/4 teaspoon salt', '1 cup + 2 tablespoons unsalted butter', '3/4 cup granulated sugar', '3/4 cup packed brown sugar', '1 large egg', '1 large egg yolk', '3 teaspoons pure vanilla extract', '2 tablespoons milk', '8 oz bittersweet chocolate', '4 oz milk chocolate'
    ],
    steps: [
      'Preheat to 350°F. Line two sheets with parchment.',
      'Brown the butter; transfer to a heatproof bowl and let cool ~10 minutes.',
      'Whisk together flour, baking soda, salt, and cornstarch.',
      'In a stand mixer, beat brown butter with both sugars on medium 2–3 minutes until light and fluffy.',
      'Scrape, add the whole egg, mix 15–20 seconds. Add the yolk, repeat. Scrape; add vanilla and milk; mix on low until smooth and glossy.',
      'Add dry ingredients; mix on low to a soft dough — do not overmix.',
      'Fold in the chopped chocolates.',
      'Portion with a 3-tablespoon scoop. Freeze one tray 15 minutes (or fridge 25).',
      'Bake the chilled tray 10 minutes until puffed and just set in the center. Bang on the counter; bake 2–3 minutes more; bang again. Repeat until edges are golden and centers pale and slightly underbaked.',
      'Cool fully on the pan for the gooey center.'
    ],
    modules: ['chill']
  },
  {
    id: 'frito-cowboy-cabbage',
    title: 'Frito Cowboy Cabbage',
    category: 'savory',
    subtitle: 'Chili-cheese Fritos meet cabbage, beans, and chipotle ranch',
    kicker: 'A pile of yes',
    totalTime: '~1 hour',
    yield: 'Serves 4',
    difficulty: 'Easy',
    ingredients: [
      'Salad:', '1 bag chili-cheese Fritos', '1 bag mixed coleslaw', '1 can black beans, drained & rinsed', '2 cups roasted corn', '1/2 red onion, finely diced', '1 avocado, diced', '1–2 jalapeños, diced', '3 green onions, sliced', 'Cilantro, generously',
      'Dressing:', '1/2 cup sour cream', '1/2 cup mayo (or 1 cup thick Greek yogurt)', '1/4 cup lime juice', '1/4 can chipotle peppers in adobo', '1 generous handful cilantro', '1 jalapeño, seeds removed (optional)', '3–4 tablespoons taco seasoning',
      'Chicken:', '1 pack chicken thighs', '2 tablespoons adobo sauce', '1 tablespoon honey', '2 tablespoons taco seasoning', '1/4 cup lime juice', '2 tablespoons adobo seasoning', '1 tablespoon olive oil'
    ],
    steps: [
      'Salad: toss everything except avocado and Fritos in a large bowl.',
      'Dressing: blend everything until smooth; taste and adjust.',
      'Chicken: toss chicken in a ziplock with all chicken ingredients; marinate as long as possible.',
      'Roast in a cast iron with olive oil at 425°F for 20–25 minutes; broil 5 minutes for char. Cool and dice.',
      'Assembly: portion salad, dress, top with avocado, chicken, and Fritos. Devour.'
    ],
    modules: ['doneness']
  },
  {
    id: 'buffalo-wings',
    title: 'Buffalo Wings',
    category: 'savory',
    subtitle: 'Air-dried, double-baked, dredged in honey-cayenne butter',
    kicker: 'Crispy with no fryer',
    totalTime: '~2.5 hours including air-dry',
    yield: '~30 wings',
    difficulty: 'Medium',
    ingredients: [
      'Chicken Wings:', '2 lbs chicken wings', '1 tablespoon baking powder', 'Olive oil', 'Salt', 'Pepper', 'Paprika', 'Smoked paprika', 'Garlic powder', 'Onion powder', 'Chili powder', 'Cajun seasoning (optional)',
      'Sauce:', '1/2 cup cayenne pepper hot sauce (Frank\'s RedHot)', '4 tablespoons unsalted butter, melted', '3 tablespoons honey', '1/2 teaspoon garlic powder', '1/2 teaspoon paprika'
    ],
    steps: [
      'Pat the wings dry; lay on a plate uncovered in the fridge for at least 1 hour.',
      'Toss in a bowl with olive oil, baking powder, and seasonings.',
      'Set a wire rack on a foil-lined sheet. Lay wings in a single layer for max airflow.',
      'Bake at 250°F for 30 minutes.',
      'Increase to 425°F and bake another 40–50 minutes, flipping halfway. Want golden brown and very crispy.',
      'Melt butter, garlic powder, and paprika together. Stir in hot sauce and honey; season to taste.',
      'Toss wings in sauce; serve with ranch.'
    ],
    modules: ['doneness']
  },
  {
    id: 'lemon-pepper-wings',
    title: 'Lemon Pepper Wings',
    category: 'savory',
    subtitle: 'Bright, peppery, garlic-buttered',
    kicker: 'Atlanta classic',
    totalTime: '~2.5 hours including air-dry',
    yield: '~30 wings',
    difficulty: 'Medium',
    ingredients: [
      'Chicken Wings:', '2 lbs chicken wings', '1 tablespoon baking powder', '2 cloves garlic, minced', 'Olive oil', 'Lemon pepper seasoning', 'Lemon juice', 'Garlic powder', 'Onion powder', 'Black pepper', 'Dash hot sauce',
      'Sauce:', '4 tablespoons butter', '1 clove minced garlic', '1/2 lemon juice', 'Lemon pepper seasoning'
    ],
    steps: [
      'Pat the wings dry; lay on a plate uncovered in the fridge for at least 1 hour.',
      'Toss in a bowl with olive oil, baking powder, and seasonings.',
      'Set a wire rack on a foil-lined sheet. Lay wings in a single layer.',
      'Bake at 250°F for 30 minutes.',
      'Increase to 425°F and bake another 40–50 minutes, flipping halfway, until golden and crispy.',
      'Melt sauce ingredients together; make sure the garlic cooks.',
      'Toss wings in sauce; serve with ranch.'
    ],
    modules: ['doneness']
  },
  {
    id: 'snowballs',
    title: 'Snowballs',
    category: 'sweet',
    subtitle: 'Pecan tea-cake cookies rolled in powdered sugar',
    kicker: 'Holiday tin essential',
    totalTime: '~1 hour',
    yield: '~24 cookies',
    difficulty: 'Easy',
    ingredients: [
      '1 cup unsalted butter, softened', '1/2 cup powdered sugar', '1 teaspoon vanilla', '2 cups flour', '1/8 teaspoon salt', '2 cups finely chopped pecans', '1.5 cups powdered sugar, for rolling'
    ],
    steps: [
      'Preheat oven to 325°F.',
      'With an electric mixer, beat butter with 1/2 cup powdered sugar.',
      'Add the vanilla.',
      'In a separate bowl, combine flour, salt, and nuts.',
      'Stir into the sugar/butter mixture.',
      'Roll into 1-inch balls.',
      'Place on a cookie sheet; bake 15 minutes.',
      'While hot, roll in powdered sugar; set aside.',
      'When cool, roll again in powdered sugar.'
    ]
  },
  {
    id: 'flower-pressed-shortbread',
    title: 'Flower-Pressed Shortbread',
    category: 'sweet',
    subtitle: 'Edible petals laminated into golden shortbread',
    kicker: 'Pure window-display drama',
    totalTime: '~30 min active + 12–24 hr freeze',
    yield: '~24 cookies',
    difficulty: 'Medium',
    ingredients: [
      '1 1/2 cups unsalted butter, room temperature', '1 1/3 cups granulated sugar', '2 teaspoons kosher salt', '3 large egg yolks', '2 tablespoons pure vanilla extract', '4 cups all-purpose flour', '2 cups mixed edible flower petals and tender herbs', 'Cane sugar, for sprinkling'
    ],
    steps: [
      'Line two flexible cutting mats with parchment.',
      'Cream butter, sugar, and salt 1–2 minutes until completely combined.',
      'Add yolks, mix to combine.',
      'Add vanilla, mix briefly.',
      'Add flour; mix on low ~5 minutes until the dough forms a ball.',
      'On parchment, roll the dough to 1/4 inch between two sheets.',
      'Stamp out 3-inch rounds. Decorate with petals and herbs.',
      'Replace the top parchment and gently roll over each cookie to fix the flowers in place.',
      'Transfer to a parchment-lined cutting mat with an offset spatula. Reroll scraps.',
      'Stack the mats in the freezer for 12–24 hours.',
      'When ready to bake, preheat to 350°F. Line a sheet pan; arrange cookies with 1/4-inch spacing.',
      'Bake 9 minutes, rotate, bake 8 more until edges are golden.',
      'Transfer to a rack and sprinkle with cane sugar.'
    ],
    modules: ['chill']
  },
  {
    id: 'updated-vanilla-cake',
    title: 'Updated Vanilla Cake',
    category: 'sweet',
    subtitle: 'High-volume sponge with whipped eggs and hot milk-butter',
    kicker: 'RecipeTinEats method',
    totalTime: '~1.5 hours',
    yield: '2 (8-inch) layers',
    difficulty: 'Medium',
    ingredients: [
      '2 cups all-purpose flour', '2 1/2 teaspoons baking powder', '1/4 teaspoon kosher salt', '4 large eggs, room temp', '1 1/2 cups caster sugar', '1/2 cup unsalted butter, cubed', '1 cup whole milk', '3 teaspoons vanilla extract', '3 teaspoons vegetable oil'
    ],
    steps: [
      'Whisk flour, baking powder, and salt; set aside.',
      'Beat eggs 30 seconds on speed 6 with a whisk attachment.',
      'With the beater going, pour the sugar in over 45 seconds.',
      'Beat 7 minutes on speed 8 until tripled in volume and white.',
      'Meanwhile, microwave butter and milk together 2 minutes to melt the butter.',
      'When the eggs are whipped, scatter 1/3 of the flour over the top; beat on speed 1 for 5 seconds.',
      'Add half the remaining flour; mix on speed 1 just until incorporated. Stop the second you can\'t see flour.',
      'Combine the hot milk-butter with vanilla and oil. Pour into the empty flour bowl.',
      'Whisk in 1 1/2 cups of the egg batter to lighten the milk mixture (will look foamy).',
      'On speed 1, slowly pour the milk mixture into the egg batter over 15 seconds, then turn off.',
      'Scrape the bowl; beat on speed 1 for 10 seconds. Should be smooth and pourable.',
      'Preheat to 350°F (start preheating 20 minutes before baking).',
      'Grease two 8-inch pans; line with parchment.',
      'Pour batter; bang each pan 3 times to knock out big bubbles.',
      'Bake 30 minutes until a toothpick comes out clean.',
      'Cool in the pans 15 minutes; turn out onto a rack.'
    ]
  },
  {
    id: 'french-diplomat-creme',
    title: 'French Diplomat Crème',
    category: 'sweet',
    subtitle: 'Pastry cream lightened with whipped cream',
    kicker: 'Fills tarts, choux, and dreams',
    totalTime: '~2 hours including cool',
    yield: 'Fills 1 tart',
    difficulty: 'Medium',
    ingredients: [
      '2.05 cups whole milk', '4 large egg yolks', '1 large egg', '0.35 cups corn starch', '3/4 cup granulated sugar', '1/2 teaspoon fine sea salt', '1 teaspoon vanilla extract or paste', '2 tablespoons unsalted butter'
    ],
    steps: [
      'In a medium saucepan, heat the milk just to a boil.',
      'In a separate bowl, whisk yolks, whole egg, cornstarch, sugar, and salt.',
      'Once the milk reaches scalding, slowly stream into the egg mixture, whisking constantly.',
      'Return the tempered mixture to the saucepan and cook, whisking, until thickened.',
      'Cook 1–2 more minutes to remove cornstarch taste.',
      'Off heat, whisk in vanilla and butter until silky.',
      'Strain through a sieve to remove any cooked bits.',
      'Press plastic wrap directly on the surface to prevent skin.',
      'Cool to room temp, then chill completely.',
      'Whisk the cold pastry cream smooth with an electric mixer.',
      'Whip cold heavy cream to medium peaks; fold gently into the pastry cream.'
    ],
    modules: ['chill']
  },
  {
    id: 'gochujang-jjigae',
    title: 'Gochujang Jjigae',
    category: 'savory',
    subtitle: 'Spicy stew with tofu, mushrooms, and zucchini',
    kicker: 'Weeknight comfort',
    totalTime: '~30 minutes',
    yield: 'Serves 2',
    difficulty: 'Easy',
    ingredients: [
      '1/2 medium yellow onion, diced', '5 cloves garlic, minced', '1 package firm tofu', '2 cups water', '2 tablespoons gochujang', '1 tablespoon doenjang', '1 tablespoon miso paste', '1 medium zucchini, diced', '1 container enoki and shiitake mushrooms', 'Sesame oil', 'Gochugaru', 'Soy sauce'
    ],
    steps: [
      'Heat a tablespoon of oil in a soup pot. Sauté onion 3–4 minutes until translucent, stirring frequently.',
      'Add garlic; sauté 1–2 minutes until fragrant.',
      'Pour in water; bring to a boil. Stir in gochujang and doenjang until dissolved.',
      'Add zucchini; simmer 4–5 minutes until tender.',
      'Add mushrooms and tofu; simmer 1–2 more minutes. Taste and adjust pastes.',
      'Top with chopped scallions; serve.'
    ]
  },
  {
    id: 'oyakodon',
    title: 'Oyakodon',
    category: 'savory',
    subtitle: 'Chicken and egg over rice in a sweet-savory dashi',
    kicker: 'Mother and child bowl',
    totalTime: '~30 minutes',
    yield: 'Serves 2',
    difficulty: 'Easy',
    ingredients: [
      '4 boneless skinless chicken thighs', '6 tablespoons soy sauce', '6 tablespoons mirin', '1 cup dashi broth', '4 tablespoons sugar', '4 tablespoons sake', '1 onion', '4 eggs', 'Scallions'
    ],
    steps: [
      'Cube chicken into bite-size pieces; lay on a tray and sprinkle with 2 tablespoons sake. Rest 5–10 minutes.',
      'Pour 1/2 cup dashi into a shallow pan; add soy, mirin, and sugar.',
      'Add onions; simmer 1 minute.',
      'Add chicken in a single layer; cook uncovered ~5 minutes, flipping halfway, until cooked through. Sauce should be slightly reduced.',
      'Beat the eggs lightly with chopsticks (don\'t fully combine — you want a marbled effect). Optional: discard one white for a more golden look.',
      'Add 2/3 of the egg first; once it just starts to set, add the remaining 1/3. Cover briefly to help the whites set.',
      'When eggs are almost set but still soft, slide off the heat and tip over rice.',
      'Garnish with scallions.'
    ],
    modules: ['doneness']
  },
  {
    id: 'liquid-gold-dressing',
    title: 'Liquid Gold Dressing',
    category: 'savory',
    subtitle: 'House dressing for any salad',
    kicker: 'Mason jar, shake, done',
    totalTime: '5 minutes',
    yield: '~1.5 cups',
    difficulty: 'Easy',
    ingredients: [
      '1 cup good olive oil', '1/2 cup or less white wine vinegar', '1 tablespoon Dijon mustard', '1 tablespoon honey', '1 small shallot, finely diced', '1 packet stevia'
    ],
    steps: [
      'Add everything to a mason jar and shake vigorously.',
      'Taste and adjust.',
      'Use on every and any salad.'
    ]
  },
  {
    id: 'marinated-korean-drug-eggs',
    title: 'Marinated Korean Drug Eggs (Mayak Gyeran)',
    category: 'savory',
    subtitle: 'Soy-marinated soft-boiled eggs (worth the nickname)',
    kicker: 'Refrigerator hero',
    totalTime: '~20 minutes + 24 hour marinate',
    yield: '6 eggs',
    difficulty: 'Easy',
    ingredients: [
      '6 eggs', '1/2 cup soy sauce', '3/4 cup dashi stock', '1 tablespoon minced garlic', '1.5 tablespoons brown sugar', '1 teaspoon honey', '1 thai chili (optional)', 'Gochugaru', 'Green onions', 'Sesame seeds', 'Sesame oil'
    ],
    steps: [
      'Boil eggs 6 minutes; transfer to an ice bath to cool.',
      'Peel and set aside.',
      'Combine all marinade ingredients in an airtight container; whisk to combine.',
      'Add the soft-boiled eggs and ensure they\'re fully covered.',
      'Refrigerate at least 24 hours before eating.'
    ],
    modules: ['chill']
  },
  {
    id: 'one-pan-chicken-coconut-corn',
    title: 'One-Pan Chicken Thighs with Coconut Creamed Corn',
    category: 'savory',
    subtitle: 'Crispy-skinned thighs in a fragrant coconut-corn pan sauce',
    kicker: 'NYT Cooking, weeknight gold',
    totalTime: '~45 minutes',
    yield: 'Serves 4',
    difficulty: 'Easy',
    ingredients: [
      '2 lbs bone-in, skin-on chicken thighs (4–6 pieces)', 'Kosher salt and black pepper', '1 tablespoon extra-virgin olive oil', '5 cups fresh or frozen corn kernels (from ~7 ears)', '3 scallions, thinly sliced (white and green parts separated)', '1 (2-inch) piece fresh ginger, finely grated', '3 garlic cloves, minced', '1 serrano chile or chipotle in adobo, finely chopped (or 1/2 teaspoon red pepper flakes)', '1 (15 oz) can full-fat coconut milk', '1 lime, cut into wedges'
    ],
    steps: [
      'Pat chicken dry; season generously with salt and pepper.',
      'Drizzle olive oil into a large 12-inch skillet. Lay thighs skin-side down; turn heat to medium.',
      'Cook undisturbed ~15 minutes until the skin is deep golden and releases easily. Transfer skin-side up to a plate.',
      'Increase heat to high; add corn, scallion whites, ginger, garlic, and serrano. Season with salt and pepper. Cook 2–3 minutes until corn starts to brown.',
      'Reduce to medium; add coconut milk; scrape any fond from the pan; season again. Return chicken skin-side up to the corn.',
      'Simmer 7–10 minutes until coconut milk thickens and chicken is cooked through.',
      'Squeeze lime over and finish with reserved scallion greens.'
    ],
    modules: ['doneness']
  },
  {
    id: 'chicken-salad',
    title: 'Chicken Salad',
    category: 'savory',
    subtitle: 'Hand-mixer-shredded with ranch and adobo',
    kicker: 'Lunch deli energy',
    totalTime: '~45 minutes',
    yield: 'Serves 4',
    difficulty: 'Easy',
    ingredients: [
      '1 rotisserie chicken', '1/2 cup chicken stock', '1 packet ranch seasoning', '1 jar mayo', '1/3 cup sour cream', '1 red onion, finely diced', '4 celery stalks, finely diced', 'Onion powder', 'Garlic powder', 'Adobo seasoning', 'Sweet relish', 'Dijon mustard'
    ],
    steps: [
      'Preheat to 350°F.',
      'Shred the chicken and place in a baking dish.',
      'Add about 1/2 cup chicken stock and toss to coat.',
      'Cover tightly with foil and bake 20–25 minutes until juicy.',
      'Transfer to a bowl and shred fine with a hand mixer or stand mixer.',
      'Add the rest of the ingredients; mix and adjust to taste.'
    ]
  },
  {
    id: 'roasted-honey-thyme-carrots',
    title: 'Roasted Carrots with Honey and Thyme',
    category: 'savory',
    subtitle: 'Caramelized at the edges, soft in the middle',
    kicker: 'A side that steals the dinner',
    totalTime: '~45 minutes',
    yield: 'Serves 4',
    difficulty: 'Easy',
    ingredients: [
      '2 lbs carrots, peeled and sliced', '2 tablespoons honey', '2 tablespoons olive oil', '1 tablespoon fresh thyme', '1/4 teaspoon salt (or to taste)', '1/4 teaspoon black pepper (or to taste)'
    ],
    steps: [
      'Preheat to 400°F.',
      'In a small microwave-safe bowl, microwave the honey 10–20 seconds.',
      'Whisk in the oil, thyme, salt, and pepper.',
      'Place carrots on a baking sheet and brush with the honey mixture on all sides.',
      'Bake 30–35 minutes until tender and caramelized at the edges.'
    ],
    notes: 'Last-minute addition to a roast chicken dinner that absolutely deserved its own spotlight.'
  },
  {
    id: 'roast-chicken',
    title: 'Roast Chicken',
    category: 'savory',
    subtitle: 'Salt-cured 24 hours, stuffed with thyme, lemon, and garlic',
    kicker: 'Sunday-night ritual',
    totalTime: '~24 hours total',
    yield: 'Serves 4',
    difficulty: 'Medium',
    ingredients: [
      '1 whole (5–6 lb) roasting chicken', 'Kosher salt', 'Freshly ground black pepper', '1 large bunch fresh thyme', '1 lemon, halved', '1 head garlic, cut in half crosswise', '2 tablespoons butter, melted', '1 yellow onion, thickly sliced', '1 cup chicken stock', '2 tablespoons all-purpose flour'
    ],
    steps: [
      'Heat oven to 425°F.',
      'Remove giblets, rinse the chicken inside and out, pat dry, trim excess fat.',
      'Salt heavily and refrigerate uncovered 24 hours.',
      'Rinse off the salt and place in a roasting pan just large enough to hold it.',
      'Salt and pepper inside the cavity. Stuff with thyme, both lemon halves, and the garlic. Brush the outside with butter; salt and pepper.',
      'Tie the legs with kitchen string; tuck the wing tips under. Scatter onion slices around the bird.',
      'Roast 1 hour until the juices run clear when you cut between leg and thigh.',
      'Transfer to a platter and tent with foil.',
      'Pour off most of the fat from the roasting pan, reserving 2 tablespoons.',
      'Add the stock; simmer 5 minutes over high, scraping the bottom.',
      'Whisk reserved fat with flour; whisk into the pan; boil a few minutes; strain into a saucepan; season.'
    ],
    notes: 'A whole-chicken project. The dry brine plus tucked aromatics is the move; just don\'t double the salt.',
    modules: ['doneness']
  },
  {
    id: 'duck-fat-potatoes',
    title: 'Ultra Crispy Roasted Duck Fat Potatoes',
    category: 'savory',
    subtitle: 'Parboiled with baking soda, then roasted in duck fat',
    kicker: 'The reason you ordered duck fat',
    totalTime: '~1.5 hours',
    yield: 'Serves 4–6',
    difficulty: 'Medium',
    ingredients: [
      '1/4 cup rendered duck fat', '4 lbs Yukon gold potatoes, peeled and cut into 2–3" chunks', '2 tablespoons + 1 teaspoon kosher salt, divided', '1/2 teaspoon baking soda', '1/8 teaspoon freshly cracked black pepper', '1 tablespoon fresh rosemary (or other fresh herb: thyme, sage, oregano)', 'Flaky sea salt'
    ],
    steps: [
      'Preheat oven to 450°F.',
      'Place 1/4 cup duck fat in a large cast iron; place in the oven to preheat.',
      'Parboil: place potatoes in a pot, cover with water, add 2 tablespoons kosher salt and 1 teaspoon baking soda, bring to a rapid boil.',
      'Cook uncovered 10 minutes until tender.',
      'Drain, return to the pot, lid on, and shake vigorously 20–30 seconds until potatoes form a starchy mashy layer on the surface.',
      'Carefully spoon potatoes into the hot skillet. Sprinkle with remaining 1 teaspoon salt and the pepper.',
      'Roast 30 minutes undisturbed, then toss. Roast 40 more minutes, flipping once halfway, until crispy and deeply golden.',
      'Garnish with chopped fresh herbs and flaky sea salt; serve immediately.'
    ]
  }
];

// ---------- Manifest ----------
// alex-challah's icon mirrors its hero — small loaf glyph.
const CHALLAH_ICON = `<svg viewBox=\\"0 0 32 32\\"><ellipse cx=\\"16\\" cy=\\"22\\" rx=\\"13\\" ry=\\"5\\" fill=\\"#E9C387\\" stroke=\\"#7E4A2E\\" stroke-width=\\"2\\"/><path d=\\"M5 20 Q9 16, 14 20 Q19 24, 24 20 Q27 18, 28 20\\" stroke=\\"#7E4A2E\\" stroke-width=\\"1.4\\" fill=\\"none\\"/></svg>`;
const manifest = [
  { id: 'alex-challah', title: "Alex's Award Winning Challah", category: 'savory', icon: CHALLAH_ICON.replace(/\\"/g, '"') }
];

function fileFor(r) {
  const cfg = MODULES_BY_ID[r.id] || {};
  const visual = VISUAL_BY_ID[r.id] || {};
  const modules = cfg.modules || r.modules || [];
  const moduleConfig = cfg.config || {};
  const heroSvg = visual.hero ? visual.hero() : '';
  const meta = {
    id: r.id,
    title: r.title,
    category: r.category,
    simpleMode: true,
    subtitle: r.subtitle || '',
    kicker: r.kicker || '',
    tagline: visual.tagline || '',
    totalTime: r.totalTime || '',
    yield: r.yield || '',
    difficulty: r.difficulty || '',
    awards: [],
    modules: modules,
    moduleConfig: moduleConfig
  };
  const ingredientsLit = JSON.stringify(r.ingredients, null, 2);
  const stepsLit = JSON.stringify(r.steps, null, 2);
  const tipsBlock = (r.tips && r.tips.length)
    ? `const TIPS_SIMPLE = ${JSON.stringify(r.tips, null, 2)};\n`
    : '';
  const notesBlock = r.notes ? `const NOTES = ${JSON.stringify(r.notes)};\n` : '';
  const exportTipsKey = r.tips && r.tips.length ? 'TIPS_SIMPLE' : null;
  const exportNotesKey = r.notes ? 'NOTES' : null;
  const exportFields = ['simpleMode: true', 'INGREDIENTS_SIMPLE', 'STEPS_SIMPLE'];
  if (exportTipsKey) exportFields.push(exportTipsKey);
  if (exportNotesKey) exportFields.push(exportNotesKey);
  exportFields.push('SVG_LOCAL');

  return `<!--
  ${r.id}.html — content file for "${r.title}". Categorized as ${r.category}.
  Loaded by /recipe-shell.html via #${r.id}. Simple-mode baseline; can be
  upgraded to the rich layout (scaler/rise/etc.) by replacing simpleMode
  with the full data shape used by alex-challah.html.
-->
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${r.title}</title>

<script type="application/json" id="recipe-meta">
${JSON.stringify(meta, null, 2)}
</script>

<script id="recipe-data">
// Wrapped in an IIFE so top-level const/let don't collide with the shell's
// own top-level bindings (both share the realm's script-scoped namespace).
(() => {
  const SVG_LOCAL = {};
  // Per-recipe bespoke illustration. Falls back to a generic if no hero defined.
  SVG_LOCAL.heroIllo = (size = 240) => \`<div style="width:\${size}px;max-width:100%;">${heroSvg.replace(/`/g, '\\`')}</div>\`;

  const INGREDIENTS_SIMPLE = ${ingredientsLit};

  const STEPS_SIMPLE = ${stepsLit};

  ${tipsBlock}${notesBlock}window.__RECIPE__ = {
    ${exportFields.map(f => f.includes(':') ? f : (f + ': ' + f)).join(',\n    ')}
  };
})();
</script>

<style>
  body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; background: #FBF5E8; color: #4A3A2A; }
  .standalone-banner { max-width: 540px; margin: 24px auto; padding: 16px 20px; background: #FCF3D9; border: 2.5px dashed #8E6A22; border-radius: 18px; text-align: center; font-size: 1rem; line-height: 1.5; }
  .standalone-banner a { color: #7E4A2E; font-weight: 700; }
</style>
</head>
<body>
<noscript>This recipe needs JavaScript. Open it through <a href="../recipe-shell.html#${r.id}">the shell</a>.</noscript>
<p class="standalone-banner">This is a recipe data file. <a href="../recipe-shell.html#${r.id}">Open it in the shell</a> to view it interactively.</p>
</body>
</html>
`;
}

const recipesDir = path.join(__dirname, 'recipes');
if (!fs.existsSync(recipesDir)) fs.mkdirSync(recipesDir, { recursive: true });

let written = 0;
for (const r of RECIPES) {
  const out = path.join(recipesDir, r.id + '.html');
  fs.writeFileSync(out, fileFor(r));
  const visual = VISUAL_BY_ID[r.id] || {};
  manifest.push({ id: r.id, title: r.title, category: r.category, icon: visual.icon ? visual.icon() : '' });
  written++;
}

fs.writeFileSync(path.join(recipesDir, '_manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log(`Wrote ${written} recipe files + manifest with ${manifest.length} entries.`);
console.log('Counts: savory=' + manifest.filter(r => r.category === 'savory').length +
  ', sweet=' + manifest.filter(r => r.category === 'sweet').length +
  ', drink=' + manifest.filter(r => r.category === 'drink').length);
