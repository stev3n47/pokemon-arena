'use strict';
// Core: Mega forms: the table, their numbers, and the light and sign of a Mega Evolution.
// Mega Evolution (since 1.126.0). MEGA[dex] is the form a Pokemon takes in a battle, by the number of the Pokemon: a record like those in
// MONS, but apart from them (not in MONS or BYDEX), so it can't be picked, saved or drawn at random. It has its Pokemon's moves, Ultimate
// and HP; its types and its other five stats are the form's own, as in the games. Its number is the Pokemon's + MGA.
/* MEGA:BEGIN */
// The Mega forms (built by tools/build_mega.py from PokeAPI and SpriteCollab): [Pokemon, name, stone, sprite folder, types,
// Attack to Speed, height, cry, the stone's two colours, 'n': no portrait of its own, how it moves if not as its Pokemon does].
const MEGA_T = [
  [6,'Mega Charizard X','Charizardite X','1',[9,15],[130,111,130,85,100],17,10034,'#3492f6','#76ecff',''],
  [65,'Mega Alakazam','Alakazite','1',[13],[50,65,175,105,150],12,10037,'#efaf1a','#ab62cc','','h'],
  [80,'Mega Slowbro','Slowbronite','2',[10,13],[75,180,130,80,30],20,10071,'#f57b84','#f5ed7b',''],
  [94,'Mega Gengar','Gengarite','1',[7,3],[65,80,170,95,130],14,10038,'#6343e4','#d6233e',''],
  [115,'Mega Kangaskhan','Kangaskhanite','1',[0],[125,100,60,100,100],22,10039,'#ffd967','#bb9ff4','n'],
  [142,'Mega Aerodactyl','Aerodactylite','1',[5,2],[135,85,70,95,150],21,10042,'#985dd7','#eea4ff',''],
  [150,'Mega Mewtwo Y','Mewtwonite Y','2',[13],[150,70,194,120,140],15,10044,'#cc7fbe','#ffc6ff','','h'],
  [208,'Mega Steelix','Steelixite','1',[8,4],[125,230,55,95,30],105,10072,'#179fe5','#4ffaff',''],
  [227,'Mega Skarmory','Skarmorite','1',[8,2],[140,110,40,100,110],17,10284,'#e7c135','#e34b3e',''],
  [229,'Mega Houndoom','Houndoominite','1',[16,9],[90,90,140,90,115],19,10048,'#dc1f23','#ff585c',''],
  [248,'Mega Tyranitar','Tyranitarite','1',[5,16],[164,150,95,120,71],25,10049,'#f20d0e','#9dcc7a',''],
  [254,'Mega Sceptile','Sceptilite','1',[11,15],[110,75,145,85,145],19,10065,'#d24d39','#71cc6f',''],
  [282,'Mega Gardevoir','Gardevoirite','1',[13,17],[85,65,165,135,100],16,10051,'#5bcc81','#cc1c61',''],
  [302,'Mega Sableye','Sablenite','1',[16,7],[85,125,85,115,20],5,10066,'#dd2058','#ffd967',''],
  [303,'Mega Mawile','Mawilite','1',[8,17],[105,125,55,95,50],10,10052,'#f5f052','#cc6ea7',''],
  [308,'Mega Medicham','Medichamite','1',[1,13],[100,85,80,85,100],13,10054,'#fc7d22','#cc1467',''],
  [310,'Mega Manectric','Manectite','1',[12],[75,80,135,80,135],18,10055,'#fcfd72','#e92b28',''],
  [319,'Mega Sharpedo','Sharpedonite','1',[10,16],[140,70,110,65,105],25,10070,'#fad870','#358ccc',''],
  [323,'Mega Camerupt','Cameruptite','1',[9,4],[120,100,145,105,20],25,10087,'#e46342','#ffae85',''],
  [334,'Mega Altaria','Altarianite','1',[15,17],[110,110,110,105,80],15,10067,'#6ad0fe','#efa3db',''],
  [354,'Mega Banette','Banettite','1',[7],[165,75,93,83,75],12,10056,'#fec800','#f581c3',''],
  [359,'Mega Absol','Absolite','1',[16],[150,60,115,60,115],12,10057,'#98b4ee','#f3ffff',''],
  [362,'Mega Glalie','Glalitite','1',[14],[120,80,120,80,100],21,10074,'#3ba5cc','#6de4ff',''],
  [380,'Mega Latias','Latiasite','1',[15,13],[100,120,140,150,110],18,10062,'#ff121c','#abaefa',''],
  [381,'Mega Latios','Latiosite','1',[15,13],[130,100,160,120,110],23,10063,'#949df5','#eefaff',''],
  [382,'Primal Kyogre','Blue Orb','1',[10],[150,90,180,160,90],98,10077,'#4459d6','#859fff',''],
  [383,'Primal Groudon','Red Orb','1',[4,9],[180,160,150,90,90],50,10078,'#cc3b4d','#ff758a',''],
  [384,'Mega Rayquaza','Meteorite','1',[15,2],[180,100,180,100,115],108,10079,'#cc7b78','#cc91c2',''],
  [428,'Mega Lopunny','Lopunnite','1',[0,1],[136,94,54,96,135],13,10088,'#faf0af','#cc7863',''],
  [448,'Mega Lucario','Lucarionite','1',[1,8],[145,88,140,70,112],13,10059,'#faa549','#4894cc',''],
  [475,'Mega Gallade','Galladite','1',[13,1],[165,95,65,115,110],16,10068,'#df5f71','#65ccb5',''],
  [491,'Mega Darkrai','Darkranite','2',[16],[120,130,165,130,85],30,10312,'#eb37d5','#ff78ff',''],
  [530,'Mega Excadrill','Excadrite','1',[4,8],[165,100,65,65,103],9,10287,'#d46356','#ffac9b',''],
  [560,'Mega Scrafty','Scraftinite','1',[16,1],[130,135,55,135,68],11,10289,'#e29667','#ffeeb2',''],
  [604,'Mega Eelektross','Eelektrossite','1',[12],[145,80,135,90,80],30,10290,'#42a2cc','#eade6c',''],
  [691,'Mega Dragalge','Dragalgite','1',[3,15],[85,105,132,163,44],21,10299,'#925fd7','#cc6a73',''],
  [701,'Mega Hawlucha','Hawluchanite','1',[1,2],[137,100,74,93,118],10,10300,'#cc4031','#72ccac',''],
  [719,'Mega Diancie','Diancite','1',[5,17],[160,110,160,110,110],11,10075,'#e88aab','#ffed98',''],
  [780,'Mega Drampa','Drampanite','1',[0,15],[85,110,160,116,36],30,10302,'#8ca3cc','#4bcca4',''],
  [807,'Mega Zeraora','Zeraorite','1',[12],[157,75,147,80,153],15,10319,'#dbc852','#83c2e4',''],
  [978,'Mega Tatsugiri','Tatsugirinite','3',[15,10],[65,90,135,125,92],6,10322,'#00d55e','#f0d300','']];
/* MEGA:END */
const MGA = 40000, MEGA = {}, MEGA_K = 1; // MEGA_K: how much of what the games add to its stats counts here
function megaMake(b, o, st) { const f = b.es[0] / b.st[0]; MEGA[b.dex] = Object.assign({}, b, { base: b, st: st, es: st.map(function (v, i) { return i ? (b.st[i] + (v - b.st[i]) * MEGA_K) * f : b.es[0]; }), bst: st.reduce(function (p, q) { return p + q; }, 0) }, o); }
MEGA_T.forEach(function (q, i) { const b = BYDEX[q[0]]; if (b) megaMake(b, { dex: MGA + q[0], name: q[1], stone: q[2], ic: i, fold: q[3], ty: q[4], h: q[6], cry: q[7], c: [q[8], q[9]], face: !q[10], lo: q[11] || b.lo, how: /^Primal/.test(q[1]) ? 'Primal Reversion' : 'Mega Evolution' }, [b.st[0]].concat(q[5])); });
function monOf(n) { n %= SHI; return n > MGA ? MEGA[n - MGA] : BYDEX[n]; } // the record that goes by a number, a Mega form's too
function scDir(n) { const sh = n > SHI, d = sh ? n - SHI : n, G = d > MGA ? MEGA[d - MGA] : null; return G ? pad4(d - MGA) + '/' + pad4(G.fold) + (sh ? '/0001/' : '/') : pad4(d) + (sh ? '/0000/0001/' : '/'); } // where SpriteCollab keeps the sheets that go by a number
function megaSnd() { if (!AC || !st.snd) return; MSND['#mega'].forEach(function (f) { if (f >= 0 && msnd[f] === undefined && msndQ.indexOf(f) < 0) msndQ.push(f); }); msndPump(); } // its two sounds
// The show of a Mega Evolution (since 1.126.0): 74 ticks of the effects' own clock (dK) while the fight stands still. The ground goes dark, light is
// drawn in from all round, a shell in the stone's two colours closes round the Pokemon, and in it the white shape flickers between the two forms.
// At tick 44 the shell bursts and the Mega form stands there, its name and the Mega sign over it. At 74 the Ultimate it was used for begins, with its
// own cut-in. A crossover fighter powers up the same way, without the sign.
const MG_POP = 44, MG_END = 74, MG_OUT = 16, MG_RB = ['#ff566e', '#ffb040', '#ffe45a', '#60dc8c', '#54beff', '#b078ff'], mgS = [null, null]; let mgIc = null, mgIcU = '';
function mgRgb(c) { const n = parseInt(c.slice(1), 16); return (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }
function mgShellAt(A, L, x, y, R, c, t, px) { // one shell at tick t of the show: its body and cracks on A, its light on L (since 1.127.0 the Royale draws the same one); px: how big a pixel of those layers is
  const ck = (t - MG_POP + 17) / 17, rm = RMQ.matches;
  if (A) {
    A.globalAlpha = 0.45 + 0.5 * Math.max(0, ck); A.fillStyle = c[0]; disc(A, x, y, R); A.globalAlpha = 0.4 + 0.35 * Math.max(0, ck); A.fillStyle = c[1]; disc(A, x - R * 0.12, y - R * 0.14, R * 0.72); if (t > MG_POP - 4) { A.globalAlpha = 0.3 * (t - MG_POP + 4); A.fillStyle = '#ffffff'; disc(A, x, y, R); } // (it turns solid, and is all light just before it bursts)
    A.globalAlpha = 1; A.strokeStyle = '#ffffff'; A.lineWidth = px; A.beginPath(); A.arc(x, y, R, 0, 6.2832); A.stroke(); A.globalAlpha = 0.8; A.lineWidth = px * 1.5; A.beginPath(); A.arc(x, y, R * 0.8, 3.6, 4.5); A.stroke(); // its rim and its shine
    if (ck > 0) { A.globalAlpha = 1; A.lineWidth = px * (1 + ck); for (let j = 0; j < 7; j++) { const a = j * 0.9 + 0.5; A.beginPath(); A.moveTo(x, y); for (let q = 1; q <= 4 && q <= ck * 5; q++) { const b = a + (q % 2 ? 0.24 : -0.2); A.lineTo(x + Math.cos(b) * R * q / 4, y + Math.sin(b) * R * q / 4); } A.stroke(); } } // it cracks, and light comes through
    A.globalAlpha = 1; }
  if (L) {
    L.lineWidth = px; for (let j = 0; j < 3; j++) { L.globalAlpha = 0.75 - 0.5 * Math.max(0, ck); L.strokeStyle = j === 1 ? c[1] : j ? c[0] : '#ffffff'; L.beginPath(); L.ellipse(x, y, R * 0.96, R * 0.32, (rm ? 0 : t * 0.055) + j * 1.0472, 0, 6.2832); L.stroke(); } // bands of light turning in it
    L.globalAlpha = 0.55; L.strokeStyle = c[0]; L.lineWidth = px * 3; L.beginPath(); L.arc(x, y, R + px, 0, 6.2832); L.stroke(); L.globalAlpha = 1; }
}
function mgSign() { // the sign of Mega Evolution: two strands turning round each other, in the colours of the rainbow
  if (mgIc) return mgIc; const W = 26, H = 32, g = (mgIc = document.createElement('canvas')).getContext('2d'); mgIc.width = W; mgIc.height = H;
  const go = function (w, dark) { for (let y = 2; y < H - 2; y++) { const a = (y - 2) / (H - 5) * 5.9 + 0.2, d = Math.sin(a) * 8.5, f = Math.cos(a) > 0 ? 1 : -1, i = Math.min(5, Math.floor((y - 2) / (H - 4) * 6)); [-f, f].forEach(function (q, back) { const x = Math.round(W / 2 + d * q - w / 2); if (dark) { g.fillStyle = '#1a1236'; g.fillRect(x, y - 1, w, 3); } else { g.fillStyle = back ? MG_RB[i] : mix(MG_RB[i], -0.32); g.fillRect(x, y, w, 1); if (back) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 1, y, 1, 1); } } }); } };
  go(8, true); go(5, false); return mgIc; }
function mgSignAt(x, y, k) { const im = mgSign(), w = im.width * k, h = im.height * k, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = k < 1; ctx.drawImage(im, x - w / 2, y - h / 2, w, h); ctx.imageSmoothingEnabled = sm; } // the sign centred on (x, y)
