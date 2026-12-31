// The cast. Every character is original flat SVG drawn in a 200x200 box, lit from top left.
let uid = 0;

// A filled shape with a crescent of shade on its lower right.
function form(d, base, shade, extra = '') {
  const id = 'k' + (++uid);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">
    <path d="${d}" fill="${shade}"/><path d="${d}" fill="${base}" transform="translate(-13 -7)"/>${extra}</g>`;
}
const limb = (d, c = '#3a1230', w = 7) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const legs = (y = 160, a = 82, b = 118) => limb(`M${a} ${y}V186h-10M${b} ${y}V186h10`);
const arms = (l, r) => limb(l) + limb(r);

// Shifty eyes; `look` pushes the pupils sideways. `mood` picks brows and mouth.
function face(x, y, look = 4, mood = 0) {
  const e = s => `<ellipse cx="${x + s * 15}" cy="${y}" rx="12" ry="14" fill="#fff"/><circle cx="${x + s * 15 + look}" cy="${y + 1}" r="6.5" fill="#3a1230"/><circle cx="${x + s * 15 + look - 2}" cy="${y - 2}" r="2" fill="#fff"/>`;
  const mouth = [
    `M${x - 10} ${y + 25}q12 9 22 -3`,
    `M${x - 9} ${y + 27}h18`,
    `M${x - 11} ${y + 23}q11 15 22 0z`,
    `M${x - 9} ${y + 29}q9 -9 18 0`,
  ][mood];
  const brow = [
    `M${x - 26} ${y - 19}l17 -3M${x + 9} ${y - 25}l17 5`,
    `M${x - 26} ${y - 23}l17 6M${x + 9} ${y - 17}l17 -6`,
    `M${x - 25} ${y - 21}q8 -6 16 -1M${x + 9} ${y - 22}q8 -5 16 1`,
    `M${x - 26} ${y - 17}l16 -7M${x + 10} ${y - 24}l16 7`,
  ][mood];
  return e(-1) + e(1) + limb(brow, '#3a1230', 4.5) + `<path d="${mouth}" fill="${mood === 2 ? '#3a1230' : 'none'}" stroke="#3a1230" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// Joke-shop disguise worn by an unmasked imposter.
const disguise = (x, y) => `<g fill="none" stroke="#3a1230" stroke-width="5"><circle cx="${x - 17}" cy="${y}" r="17"/><circle cx="${x + 17}" cy="${y}" r="17"/></g>
  <path d="M${x - 7} ${y + 3}q7 -7 14 0q9 16 -1 19q-6 3 -12 0q-10 -3 -1 -19z" fill="#f2a27e"/>
  <path d="M${x} ${y + 21}q-9 -7 -18 1q-6 6 -14 2q6 13 20 10q8 -1 12 -6q4 5 12 6q14 3 20 -10q-8 4 -14 -2q-9 -8 -18 -1z" fill="#3a1230"/>`;

const CAST = [
  { name:'Toast', bg:'#1f9e8f', f:[98,100], draw:() => legs() + arms('M48 118q-22 6 -20 26','M152 118q22 -8 18 -32') +
    form('M46 82C22 70 34 34 68 38C84 28 118 28 134 38C168 34 178 70 154 82V158Q154 166 146 166H54Q46 166 46 158Z','#c9772f','#a45a1e') +
    form('M56 78C38 68 46 46 70 49C86 40 114 40 130 49C154 46 162 68 144 78V150Q144 156 138 156H62Q56 156 56 150Z','#f8d694','#eebd6c') + face(98,100,5,0) },
  { name:'Egg', bg:'#e5391f', f:[100,102], draw:() => legs(155) + arms('M36 116q-20 -4 -20 -26','M166 118q18 6 14 26') +
    form('M100 34C130 22 150 46 160 66C186 84 176 120 160 132C150 164 118 160 100 166C74 172 52 156 46 138C18 124 22 88 40 74C46 44 76 40 100 34Z','#fff','#ead9d2') +
    form('M100 58a42 42 0 1 1 0 88a42 42 0 1 1 0 -88z','#ffbe1a','#f39a0b','<ellipse cx="76" cy="76" rx="12" ry="6" fill="#fff" opacity=".7" transform="rotate(-35 76 76)"/>') + face(100,98,-5,2) },
  { name:'Avocado', bg:'#ff8a5c', f:[98,74], draw:() => legs(168) + arms('M46 112q-20 12 -14 32','M154 112q20 12 14 32') +
    form('M100 22C130 22 138 50 144 76C152 96 164 108 160 134C156 162 130 174 100 174C70 174 44 162 40 134C36 108 48 96 56 76C62 50 70 22 100 22Z','#2f6b2d','#204d22') +
    form('M100 34C122 34 128 56 133 80C140 100 150 112 147 132C143 154 122 162 100 162C78 162 57 154 53 132C50 112 60 100 67 80C72 56 78 34 100 34Z','#dfe88a','#b9cf57') +
    form('M100 112a22 22 0 1 1 0 44a22 22 0 1 1 0 -44z','#93532a','#6d3a1b') + face(98,74,4,1) },
  { name:'Dumpling', bg:'#7b3fa0', f:[98,116], draw:() => legs(158) + arms('M34 130q-20 -8 -16 -28','M168 130q20 -8 14 -28') +
    form('M22 128C24 84 56 60 68 64C74 48 90 46 100 54C110 44 128 48 134 64C150 58 178 86 180 128C180 152 146 166 100 166C54 166 22 152 22 128Z','#fff0d6','#e8cba0') +
    limb('M70 66q-3 12 -14 22M100 56v26M133 66q3 12 14 22','#d9b684',5) + face(98,114,6,0) },
  { name:'Chilli', bg:'#ffd65c', f:[96,82], draw:() => legs(150,86,112) + arms('M58 100q-22 8 -20 30','M138 94q22 -4 24 -26') +
    form('M62 50C80 36 124 36 138 52C150 88 146 124 124 148C106 168 74 180 44 172C66 162 72 150 66 130C56 102 52 74 62 50Z','#e2281f','#ad1518') +
    form('M58 54C66 34 86 32 96 34C94 24 98 14 110 10L118 18C110 22 108 28 108 34C124 34 138 40 142 56C128 50 118 62 110 52C102 64 92 62 86 52C78 62 68 58 58 54Z','#4c9a35','#2f7026') + face(98,86,-5,1) },
  { name:'Cheese', bg:'#2f7fd1', f:[104,116], draw:() => legs(160) + arms('M36 128q-22 2 -24 24','M168 120q20 -10 16 -30') +
    form('M30 98L138 40Q170 60 172 98V156Q172 164 164 164H38Q30 164 30 156Z','#ffc93c','#eda31c') +
    `<path d="M30 98L138 40Q170 60 172 98Z" fill="#ffe08a"/><circle cx="58" cy="146" r="10" fill="#e0940f"/><circle cx="154" cy="146" r="8" fill="#e0940f"/><ellipse cx="128" cy="68" rx="12" ry="6" fill="#eebb45"/><circle cx="48" cy="114" r="6" fill="#e0940f"/>` + face(104,118,5,2) },
  { name:'Cupcake', bg:'#46bfc0', f:[100,122], draw:() => legs(164) + arms('M52 124q-22 -2 -26 -24','M148 124q22 2 24 24') +
    form('M46 94H154L140 164Q139 170 132 170H68Q61 170 60 164Z','#b5478f','#8c2f6e',limb('M70 96l8 74M130 96l-8 74','#96347a',4)) +
    form('M40 98C28 82 42 68 56 70C52 50 72 42 82 48C86 30 112 26 118 46C136 42 148 54 144 70C162 68 172 84 160 98Q100 112 40 98Z','#ffb3cf','#f285ac') +
    `<circle cx="102" cy="26" r="11" fill="#d81f3c"/><circle cx="98" cy="22" r="3" fill="#fff"/>` + face(100,124,-4,3) },
  { name:'Mushroom', bg:'#8fc7e8', f:[100,122], draw:() => legs(166) + arms('M66 126q-24 4 -26 26','M134 126q24 -2 28 -24') +
    form('M66 92H134C132 118 146 142 140 162Q138 172 126 172H74Q62 172 60 162C54 142 68 118 66 92Z','#fdebd0','#e3c49a') +
    form('M100 22C148 22 178 56 178 88Q178 102 162 102H38Q22 102 22 88C22 56 52 22 100 22Z','#c43a2b','#94251d','<circle cx="70" cy="56" r="13" fill="#fff"/><circle cx="118" cy="44" r="10" fill="#fff"/><circle cx="148" cy="80" r="13" fill="#f3dcd4"/><circle cx="98" cy="84" r="8" fill="#fff"/><circle cx="40" cy="88" r="9" fill="#fff"/>') + face(100,126,5,0) },
  { name:'Aubergine', bg:'#f7a6b8', f:[98,108], draw:() => legs(166) + arms('M44 128q-22 -6 -22 -28','M156 128q22 -6 22 -28') +
    form('M100 44C126 44 130 70 138 90C152 104 162 122 156 142C150 166 126 174 100 174C74 174 50 166 44 142C38 122 48 104 62 90C70 70 74 44 100 44Z','#5e2a84','#411a61','<path d="M66 100q-10 14 -9 30" stroke="#a272c4" stroke-width="7" stroke-linecap="round" fill="none"/>') +
    form('M66 64C64 46 82 38 94 38L92 16L108 14L110 38C122 40 138 48 134 66L118 58L110 74L98 58L84 74L80 58Z','#4c9a35','#2f7026') + face(100,108,4,1) },
  { name:'Lemon', bg:'#d6337c', f:[98,104], draw:() => legs(158) + arms('M44 126q-24 4 -24 26','M156 124q24 -4 22 -28') +
    form('M100 44C130 42 150 58 160 80Q178 82 182 96Q180 112 162 116C152 146 130 164 100 164C70 164 48 146 38 118Q20 112 18 98Q22 84 40 80C50 58 70 44 100 44Z','#ffe13d','#eebc12','<ellipse cx="70" cy="66" rx="14" ry="6" fill="#fff" opacity=".7" transform="rotate(-32 70 66)"/>') +
    `<path d="M104 46q4 -26 34 -26q0 24 -34 26z" fill="#4c9a35"/>` + face(98,102,-5,3) },
  { name:'Nigiri', bg:'#f59a23', f:[98,122], draw:() => legs(158) + arms('M34 132q-20 8 -16 28','M166 132q22 -2 22 -24') +
    form('M34 100Q30 86 46 84H154Q170 86 166 100L172 146Q172 166 150 166H50Q28 166 28 146Z','#fff','#e3dbe6') +
    form('M22 84C30 50 70 36 104 42C140 40 170 52 180 82C176 98 156 92 140 96C110 104 80 92 56 100C38 104 22 100 22 84Z','#ff7a4d','#e2552b',limb('M58 58l-10 26M88 50l-8 36M120 50l-4 38M150 58l2 28','#ffc3a3',5)) + face(98,122,5,2) },
  { name:'Onion', bg:'#5a9e3d', f:[98,112], draw:() => legs(164) + arms('M36 116q-20 -6 -18 -28','M164 118q20 8 14 28') +
    limb('M98 48q-6 -20 -18 -30M102 48q2 -22 0 -36M106 48q8 -14 20 -22','#3f8a3a',8) +
    form('M100 38C108 58 130 62 148 78C174 100 170 142 142 158C120 170 80 170 58 158C30 142 26 100 52 78C70 62 92 58 100 38Z','#b23a7a','#842456',limb('M70 74q-34 40 -6 84M130 74q34 40 6 84','#d26a9f',4)) + face(98,114,-4,3) },
  { name:'Carrot', bg:'#2f8f7a', f:[100,88], draw:() => legs(140,92,110) + arms('M64 104q-24 -4 -26 -26','M136 104q24 4 22 28') +
    limb('M92 46q-14 -14 -30 -14M98 42q-6 -20 -14 -30M104 42q4 -20 14 -30M110 46q12 -14 28 -14','#8ed04f',11) +
    form('M60 60C66 42 134 42 140 60C146 92 124 150 106 176Q100 184 94 176C76 150 54 92 60 60Z','#ff8426','#dd5d0c',limb('M50 116h22M130 74h20M112 138h20','#c94f06',5)) + face(100,84,5,0) },
  { name:'Lolly', bg:'#ff6b57', f:[98,92], draw:() => `<rect x="88" y="150" width="24" height="42" rx="10" fill="#e8c48c"/><rect x="101" y="150" width="11" height="42" rx="5" fill="#cda066"/>` + arms('M50 110q-24 4 -22 28','M150 106q24 -6 20 -30') +
    form('M100 16C132 16 150 38 150 68V146Q150 158 138 158H62Q50 158 50 146V68C50 38 68 16 100 16Z','#7ee0e8','#48bccb','<path d="M30 110H170V170H30Z" fill="#ff5d9e"/><path d="M137 110H170V170H124Q137 150 137 110Z" fill="#dc3a7f"/><path d="M66 58V88" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>') + face(98,88,-5,1) },
];

function portrait(i, masked) {
  const c = CAST[i % CAST.length];
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${c.draw()}${masked ? disguise(...c.f) : ''}</svg>`;
}
const LID = `<svg viewBox="0 0 320 210" aria-hidden="true"><defs><linearGradient id="steel" x1="0" x2="1"><stop offset="0" stop-color="#c9d3da"/><stop offset=".25" stop-color="#ffffff"/><stop offset=".55" stop-color="#c3ced6"/><stop offset="1" stop-color="#7f8f9b"/></linearGradient></defs>
  <path d="M10 186C10 86 76 14 160 14S310 86 310 186Z" fill="url(#steel)"/><path d="M42 160C48 96 84 52 124 40" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M262 78q22 34 26 78" fill="none" stroke="#6d7d89" stroke-width="6" stroke-linecap="round" opacity=".5"/>
  <rect x="0" y="182" width="320" height="24" rx="12" fill="#8a9aa6"/><rect x="0" y="182" width="320" height="13" rx="6.5" fill="#e6ecf0"/></svg>`;
