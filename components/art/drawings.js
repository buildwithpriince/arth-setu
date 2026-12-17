// Our own drawings, kept as SVG text so phones download no pictures.
// Nothing here comes from a user, so it is safe to place with dangerouslySetInnerHTML.
// One shopkeeper, seen behind a counter.
export const person = (x,y,c,s='#8d5a3b',scarf='')=>`<g transform="translate(${x} ${y})"><path d="M-22 46Q-24 12 0 12Q24 12 22 46Z" fill="${c}"/><rect x="-5" y="4" width="10" height="12" fill="${s}"/>${scarf?`<path d="M-15 -4Q-16 -23 0 -23Q16 -23 15 -4L20 30Q8 20 0 20Q-8 20 -20 30Z" fill="${scarf}"/>`:''}<circle cy="-4" r="12" fill="${s}"/><path d="M-12.5 -5Q-12 -18 0 -18Q12 -18 12.5 -5Q7 -12 0 -12.500Q-7 -12 -12.500 -5Z" fill="#231815"/><circle cx="-4.300" cy="-3" r="1.500" fill="#231815"/><circle cx="4.300" cy="-3" r="1.500" fill="#231815"/><path d="M-4 2.500Q0 6 4 2.500" fill="none" stroke="#231815" stroke-width="1.500" stroke-linecap="round"/></g>`;

// The striped cloth above a shop.
const awning = (x,y,w,h,a,b,n=8)=>{let o='';const s=w/n;for(let i=0;i<n;i++)o+=`<path d="M${x+i*s} ${y}h${s}v${h}a${s/2} ${s/2.4} 0 0 1 ${-s} 0Z" fill="${i%2?b:a}"/>`;return o};

// A milk can.
const can = (x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 0V-30Q-13 -37 -7 -39V-45H7V-39Q13 -37 13 -30V0Z" fill="#b9c4c6"/><rect x="-9" y="-50" width="18" height="6" rx="3" fill="#8d9a9d"/><path d="M-8 -30V-4" stroke="#e6ecec" stroke-width="4" stroke-linecap="round"/><path d="M13 -30q8 6 0 14" fill="none" stroke="#8d9a9d" stroke-width="3"/></g>`;

const jar = (x,y,c)=>`<rect x="${x}" y="${y-18}" width="13" height="18" rx="3" fill="${c}"/><rect x="${x+1}" y="${y-22}" width="11" height="5" rx="1.500" fill="#f5efe2"/>`;

// A sack of grain.
const sack = (x,y,c)=>`<path d="M${x} ${y}q-5 -20 2 -32h32q7 12 2 32Z" fill="#d8c19a"/><path d="M${x+1} ${y-31}q17 -17 34 0Z" fill="${c}"/><path d="M${x} ${y-31}h36" stroke="#bfa57a" stroke-width="5" stroke-linecap="round"/>`;

// The shop board, in English and Gujarati.
const sign = (x,y,w,bg,en,gu,fg='#fff')=>`<rect x="${x}" y="${y}" width="${w}" height="48" rx="4" fill="${bg}"/><text x="${x+w/2}" y="${y+22}" text-anchor="middle" font-size="20" font-weight="700" fill="${fg}">${en}</text><text x="${x+w/2}" y="${y+41}" text-anchor="middle" font-size="15" font-weight="600" font-family="system-ui" fill="${fg}">${gu}</text>`;

// The three shops. Each stands on y = 0 and is 206 wide.
const dairy = ()=>`<rect y="-226" width="206" height="226" fill="#f3efe1"/><rect x="-5" y="-236" width="216" height="14" rx="2" fill="#d9d2ba"/><rect y="-34" width="206" height="34" fill="#2f7f93"/>
<rect x="14" y="-140" width="178" height="106" fill="#274a4f"/><rect x="18" y="-92" width="60" height="4" fill="#4c7478"/><rect x="130" y="-92" width="58" height="4" fill="#4c7478"/>${[22,38,54].map(x=>jar(x,-92,'#fff')).join('')}${[134,150,166].map(x=>jar(x,-92,'#f6dc9a')).join('')}
${person(104,-96,'#d4572f','#8d5a3b')}<path d="M92 -78L120 -54" stroke="#f2b233" stroke-width="7"/>
<rect x="64" y="-62" width="128" height="62" fill="#fff"/><rect x="70" y="-56" width="116" height="28" fill="#cfe6ea"/><rect x="76" y="-42" width="24" height="14" rx="2" fill="#fffdf5"/><rect x="104" y="-40" width="20" height="12" rx="2" fill="#f6dc9a"/><circle cx="140" cy="-34" r="6" fill="#fffdf5"/><circle cx="155" cy="-34" r="6" fill="#fffdf5"/><circle cx="170" cy="-34" r="6" fill="#fffdf5"/><rect x="58" y="-66" width="140" height="6" rx="2" fill="#1f6475"/>
${can(22,2)}${can(48,6,.86)}${awning(2,-158,202,16,'#2f7f93','#fff',10)}${sign(16,-214,174,'#1f6475','Savita Dairy','સવિતા ડેરી')}`;
const kirana=()=>`<rect y="-200" width="206" height="200" fill="#f5cf74"/><path d="M-14 -196L16 -244H190L220 -196Z" fill="#b9573a"/>${[...Array(11)].map((_,i)=>`<path d="M${1+i*20.4} -196L${24+i*15.800} -244" stroke="#9c452c" stroke-width="3"/>`).join('')}<path d="M-8 -206H214M4 -224H202" stroke="#9c452c" stroke-width="2.500"/>
<rect x="14" y="-130" width="178" height="96" fill="#5b3421"/>${[-100,-72].map((y,k)=>`<rect x="16" y="${y}" width="66" height="4" fill="#8a5738"/><rect x="126" y="${y}" width="64" height="4" fill="#8a5738"/>`+[18,33,48,63,130,145,160,174].map((x,i)=>jar(x,y,['#d4572f','#f2b233','#2c7a50','#f6e7c4','#7d3c6b'][(i+k*2)%5])).join('')).join('')}
${person(104,-88,'#2c6e9b','#7b4a2e')}
<rect x="40" y="-54" width="152" height="54" fill="#9b5a35"/><path d="M78 -54V0M116 -54V0M154 -54V0" stroke="#85492a" stroke-width="2.500"/><rect x="34" y="-59" width="164" height="7" rx="2" fill="#6f3d22"/>
<g transform="translate(158 -59)"><path d="M0 0V-20M-18 -16H18" stroke="#2b2b2b" stroke-width="3"/><path d="M-26 -14h16q-2 8 -8 8t-8 -8ZM10 -14h16q-2 8 -8 8t-8 -8Z" fill="#c9ced0"/></g>
${sack(6,2,'#f3e3b8')}${sack(48,5,'#c8452f')}${sack(90,3,'#e0a92a')}
${[24,40,56,150,166,182].map((x,i)=>`<path d="M${x} -114v34" stroke="#f5efe2" stroke-width="1.500"/>`+[0,1,2].map(j=>`<rect x="${x-5}" y="${-112+j*12}" width="10" height="10" rx="1.500" fill="${['#e0483e','#2c7a50','#f2b233'][(i+j)%3]}"/>`).join('')).join('')}${awning(2,-140,202,12,'#2c7a50','#fff3d2',10)}${sign(16,-192,174,'#1b5e3a','Ramesh Kirana','રમેશ કરિયાણા')}`;
const tailor=()=>`<rect y="-262" width="206" height="262" fill="#eeb4a0"/><rect x="-5" y="-272" width="216" height="14" rx="2" fill="#d08f79"/><rect y="-30" width="206" height="30" fill="#c27b64"/>
<rect x="28" y="-250" width="34" height="32" rx="2" fill="#7d3c4d"/><path d="M45 -250V-218" stroke="#eeb4a0" stroke-width="3"/><rect x="144" y="-250" width="34" height="32" rx="2" fill="#7d3c4d"/><path d="M161 -250V-218" stroke="#eeb4a0" stroke-width="3"/>
<rect x="14" y="-136" width="178" height="108" fill="#4a2733"/><path d="M18 -118H188" stroke="#c9ced0" stroke-width="3"/>
${[[30,'#2f7f93'],[58,'#f2b233'],[152,'#2c7a50'],[178,'#d4572f']].map(([x,c])=>`<path d="M${x} -118v5l-12 6 4 8 4 -2v26h10v-26l4 2 4 -8 -12 -6Z" fill="${c}" transform="translate(-1 0)"/>`).join('')}
${person(106,-92,'#4f7d4a','#a06a47','#8a3f6d')}
<rect x="44" y="-50" width="134" height="8" rx="2" fill="#a8683f"/><path d="M54 -42L46 0M168 -42L176 0M60 -14H162" stroke="#6f3d22" stroke-width="5"/><g transform="translate(142 -50)"><path d="M-30 0V-8H26V0ZM10 -8V-32H-22V-24H-2V-8Z" fill="#26302c"/><path d="M-18 -24V-9" stroke="#26302c" stroke-width="3"/><circle cx="16" cy="-24" r="8" fill="none" stroke="#f2b233" stroke-width="3"/></g><path d="M62 -50q16 -14 40 0l-4 34q-14 8 -32 0Z" fill="#f2b233"/><path d="M66 -30q14 8 34 0" fill="none" stroke="#d4572f" stroke-width="3"/>
${[[8,'#2f7f93'],[8,'#d4572f'],[8,'#f6e7c4'],[8,'#2c7a50']].map(([x,c],i)=>`<rect x="${x}" y="${-10-i*10}" width="32" height="10" rx="3" fill="${c}"/>`).join('')}
${awning(2,-156,202,16,'#8a3f6d','#fde9d8',10)}${sign(16,-212,174,'#6b2c53','Farida Tailors','ફરીદા ટેલર્સ')}`;

export const SHOPS = [dairy,kirana,tailor];

const tree = (x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0Q-2 -30 -4 -50H5Q3 -30 7 0Z" fill="#7b5335"/><circle cy="-76" r="34" fill="#4b8a5a"/><circle cx="-24" cy="-58" r="22" fill="#3f7a4d"/><circle cx="24" cy="-60" r="24" fill="#5a9a67"/></g>`;

const cycle = (x,y)=>`<g transform="translate(${x} ${y})" fill="none" stroke="#26302c" stroke-width="3"><circle cx="-20" cy="-14" r="14"/><circle cx="22" cy="-14" r="14"/><path d="M-20 -14L-8 -34H14L22 -14M-8 -34L2 -14H-20M2 -14L14 -34L12 -42H20M-12 -40H-3" stroke="#a3211b"/></g>`;

const cow = (x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 -14V0M-20 -14V0M14 -14V0M24 -14V0" stroke="#d8c9b4" stroke-width="7"/><path d="M-36 -40Q-34 -50 -20 -48Q0 -58 12 -48Q30 -50 32 -34Q32 -14 20 -12H-26Q-38 -14 -36 -40Z" fill="#f4ebdd"/><path d="M-14 -49Q4 -56 8 -44Q4 -30 -8 -32Q-18 -38 -14 -49Z" fill="#b5764e"/><path d="M28 -46L44 -58L58 -46Q60 -36 50 -34L34 -34Z" fill="#f4ebdd"/><path d="M50 -36q9 -1 8 -9l-6 -4Z" fill="#d9a58b"/><path d="M42 -58q-4 -10 4 -14M48 -57q2 -9 9 -10" fill="none" stroke="#8d7a63" stroke-width="3.500" stroke-linecap="round"/><circle cx="48" cy="-48" r="2" fill="#231815"/><path d="M-36 -40q-8 10 -5 24" fill="none" stroke="#b5764e" stroke-width="3"/><path d="M32 -36q6 8 12 2" fill="none" stroke="#d4572f" stroke-width="4"/></g>`;

// The same shops without the example owner's name.
const PLAIN = [['Savita Dairy','Dairy'],['સવિતા ડેરી','ડેરી'],['Ramesh Kirana','Kirana'],['રમેશ કરિયાણા','કરિયાણા'],['Farida Tailors','Tailor'],['ફરીદા ટેલર્સ','ટેલર']];
export const plainShop = i=>PLAIN.reduce((s,[a,b])=>s.replace(a,b),SHOPS[i]());

export const ICONS = {
  milk: '<path d="M9 3h6M10 3v4l-4 4v10h12V11l-4-4V3M6 14h12"/>',
  shirt: '<path d="M8 3L3 7l2 4 2-1v11h10V10l2 1 2-4-5-4a4 4 0 0 1-8 0Z"/>',
  mill: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v5M21 12h-5M12 21v-5M3 12h5"/>',
  repair: '<path d="M14 7a4.500 4.500 0 0 1 6-3l-3 3 1 2 2 1 2-3a4.500 4.500 0 0 1-7 4L7 19a2 2 0 0 1-3-3l8-7a4.500 4.500 0 0 1 2-2Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pin:'<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
  loan: '<path d="M6 5h12M6 10h12M8 5c8 0 8 9 0 9H6l9 7"/>',
  day: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 9l2-6h14l2 6M9 21v-7h6v7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  ear: '<path d="M4 9v6h4l6 5V4L8 9ZM18 8.500a5 5 0 0 1 0 7"/>',
  ask: '<path d="M4 5h16v11H10l-5 4v-4H4Z"/><path d="M8 9h8M8 12h5"/>',
  pdf: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  old: '<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l4 2"/>',
  shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6Z"/>',
  road: '<path d="M3 9h18M5 9v10M10 9v10M14 9v10M19 9v10"/>',
  tab: '<path d="M3 5h18v14H3ZM3 10h18M9 10v9"/>',
  cmp: '<path d="M4 20V9h4v11M10 20V4h4v16M16 20v-8h4v8"/>',
  tip: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11V15h7v-1A6 6 0 0 0 12 3Z"/>',
  ok: '<path d="M4 12l5 5L20 6"/>',
  src: '<path d="M5 3h10l4 4v14H5ZM8 12h8M8 16h6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  warn: '<path d="M12 4l9 16H3ZM12 10v4M12 17v.1"/>',
  eq: '<path d="M5 12h14"/>'};

export const street = () => `<circle cx="610" cy="66" r="30" fill="#f8dd94"/>
<path d="M0 250Q90 190 190 232T400 214T600 226T720 200V400H0Z" fill="#b9d8bd"/>
<path d="M0 290Q160 240 330 276T720 250V400H0Z" fill="#9cc6a3"/>
${[16, 244, 474, 712].map((x) => tree(x, 370)).join('')}
<rect y="368" width="720" height="48" fill="#d9b98c"/><rect y="364" width="720" height="8" fill="#b99769"/>
<path d="M0 398H720" stroke="#c9a675" stroke-width="3" stroke-dasharray="34 26"/>
${[18, 257, 496].map((x, i) => `<g data-shop="${i}" transform="translate(${x} 368)">${SHOPS[i]()}</g>`).join('')}
${cow(228, 410, 1.05)}${cycle(476, 406)}`;

export const longStreet = () => `<path d="M0 90Q200 30 420 74T900 60T1300 70T1600 50V150H0Z" fill="#b9d8bd"/>
${[90, 330, 640, 980, 1240, 1500].map((x) => tree(x, 142, 0.95)).join('')}
${[180, 470, 790, 1090, 1360].map((x, i) => `<g transform="translate(${x} 142) scale(.42)">${plainShop(i % 3)}</g>`).join('')}
<rect y="140" width="1600" height="10" fill="#12402a"/>`;
