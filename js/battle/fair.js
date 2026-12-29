'use strict';
// Battle: a fair fight: foes that match your three, a helping hand after a loss, and what to try next time (since 1.136.0).
// ===== FAIR FOES =====
// The foes had been drawn by one number, the sum of their stats, which says next to nothing about a battle: for a new player on Normal the same
// team had one chance in three against the foes of one battle, and six in seven against the next. Now a few dozen teams are drawn and the one is taken whose fight should be about as hard as the difficulty
// says: from how both sides' fighters do in thousands of battles (power.js), and how their moves suit each other's types. (The weights are fitted to 6,600
// battles of a stand-in for a new player; an edge of 0 is an even fight for someone in their first matches, 0.15 one they win three times in four.)
const FR_AIM = { easy: 0.14, normal: 0.1, hard: 0.04 };
const FR = { dodge: 0, ult: 0, dt: false, ut: false };
function frBest(A, B) { let b = 0.25; for (let i = 0; i < A.mv.length; i++) { const v = MOVES[A.mv[i]]; if (v.p > 0) b = Math.max(b, effMul(v.t, A, B)); } return Math.log2(b); } // the best its moves do to that type: 1 for double, -1 for half
function frMean(L, f) { let s = 0; L.forEach(function (d) { s += f(d); }); return s / L.length; }
function frEdge(mine, foes) { let t = 0; mine.forEach(function (a) { foes.forEach(function (b) { t += frBest(BYDEX[a], BYDEX[b]) - frBest(BYDEX[b], BYDEX[a]); }); }); return 0.8 * frMean(mine, pwHand) + 1.1 * frMean(foes, pwFoe) + 0.3 * t / (mine.length * foes.length) - 0.36; }
function frAim(mine) { const h = 0.8 * (frMean(mine, pwHand) - PW_MEAN[0]); return FR_AIM[st.diff] + h * (h < 0 ? 0.2 : 0.5) + 0.05 * frHelp(st.diff); } // strong fighters keep half of their edge; weak ones, a favourite like Pikachu, lose little by it
function pickFoes(mine, stones) { // stones (since 1.126.0): one of them should often be one that can Mega Evolve, as you bring a stone yourself or play on Hard (left to chance it was 1 team in 8)
  const avg = frMean(mine, function (d) { return BYDEX[d].bst; }) + (st.diff === 'hard' ? 30 : st.diff === 'easy' ? -40 : 0), aim = frAim(mine), near = function (span) { return MONS.filter(function (m) { return Math.abs(m.bst - avg) <= span && m.mv.length >= 3 && mine.indexOf(m.dex) < 0; }); };
  let span = 70, pool = near(span); while (pool.length < 60 && span < 500) pool = near(span += 40); const big = stones && Math.random() < 0.65 ? near(span + 30).filter(function (m) { return MEGA[m.dex] && !CROSS[m.dex]; }) : [];
  let out = null, off = 1e9; for (let n = 0; n < 48 && off > 0.03; n++) { const p = pool.slice(), T = []; while (T.length < 3 && p.length) T.push(xsplice(p).dex); if (big.length && !T.some(function (d) { return MEGA[d]; })) { const g = big[Math.floor(Math.random() * big.length)].dex; T[T.length - 1] = g; } const o = Math.abs(frEdge(mine, T) - aim); if (o < off) { off = o; out = T; } }
  if (st.diff !== 'hard') { const v = function (d) { return frBest(BYDEX[mine[0]], BYDEX[d]) - frBest(BYDEX[d], BYDEX[mine[0]]); }, k = out.findIndex(function (d) { return v(d) >= 0; }); if (v(out[0]) < 0 && k > 0) { const f = out[k]; out[k] = out[0]; out[0] = f; } } // (off Hard, the first to meet your lead is not the one that beats it)
  return out; }
// ===== A HELPING HAND =====
// Every loss in a row on Easy or Normal makes the next battles a little easier, and wins take that back: gentler foes, and a CPU that reacts later and aims
// and dodges less well. The result card says so, and a switch in Settings turns it off. Never on Hard, nor online.
svIn({ ease: 0, hand: true, hint: true }, function (s) { st.ease = Math.min(4, cnt(s.ease)); svOn(s, ['hand', 'hint']); });
function frHelp(k) { return k !== 'hard' && st.hand ? st.ease : 0; }
function frDiff(k) { // the CPU of this difficulty, gentler by as much as the helping hand gives
  const n = frHelp(k), D = DIFF[k], q = 1 + 0.12 * n; if (!n) return D; const o = Object.assign({}, D); o.react = Math.round(D.react * q); o.see = Math.round(D.see * q); o.err = D.err * q; o.dodge = D.dodge / q; o.swap = D.swap / q; o.clash = D.clash / q; return o; }
function frAfter(win, k) { // after a battle: what the result card says about it
  if (k === 'hard' || !st.hand) return ''; const was = st.ease; st.ease = win ? Math.floor(was / 2) : Math.min(4, was + 1);
  return !win ? was < 4 ? 'Helping hand: your next battle will be a little easier.' : 'Helping hand: battles are as easy as they get here.' : was ? st.ease ? 'Helping hand: a little less from here on.' : 'You won, so the helping hand is off again.' : ''; }
// ===== WHAT TO TRY NEXT TIME =====
function frStart() { FR.dodge = FR.ult = 0; FR.dt = FR.ut = false; }
function frSee() { const P = S.pl[0], d = P.dodgeT > 0, u = !!(P.cast && P.cast.ult); if (d && !FR.dt) FR.dodge++; if (u && !FR.ut) FR.ult++; FR.dt = d; FR.ut = u; } // once a frame: how often you rolled and used the ULTIMATE
function frNote(F, AF, t, e, v) { if (netGame) return; const L = F.by || (F.by = {}), k = AF.m.dex + '|' + t, q = L[k] || (L[k] = { a: AF.m, t: t, e: e, v: 0 }); q.v += v; } // from hurt(): what did how much to whom (it changes nothing in the fight, and an online battle, which has no such tip, does not send it along)
function frWhy(sec) { // after a loss: the one thing most worth trying
  const T = S.pl[0].team, key = HOVER.matches && !padOn, all = []; let took = 0, dealt = 0, dull = 0; T.forEach(function (F) { for (const k in F.by || {}) { const q = F.by[k]; took += q.v; if (q.e > 1) all.push([q.v, F, q]); } }); S.pl[1].team.forEach(function (F) { for (const k in F.by || {}) { const q = F.by[k]; dealt += q.v; if (q.e < 1) dull += q.v; } });
  all.sort(function (a, b) { return b[0] - a[0]; }); const top = all[0], share = top ? top[0] / Math.max(1, took) : 0;
  const type = function () { const F = top[1], q = top[2], y = cap(TY[q.t]), mate = T.find(function (o) { return o !== F && effMul(q.t, q.a, o.m) < 1; }), good = []; for (let t = 0; t < TY.length && good.length < 2; t++) if (typeMul(q.t, { ty: [t] }) < 1) good.push(cap(TY[t]));
    return q.a.name + '’s ' + y + ' moves hit ' + F.m.name + ' ' + (q.e >= 4 ? 'four times as' : 'twice as') + ' hard. ' + (mate ? 'Switch to ' + mate.m.name + (effMul(q.t, q.a, mate.m) === 0 ? ', which ' + y + ' can’t hurt,' : ', which resists ' + y + ',') + ' when you see the red !' : good.length ? 'A ' + good.join(' or ') + ' fighter on your team would resist them.' : 'Switch when you see the red !'); };
  if (share > 0.3) return type(); if (sec > 15 && FR.dodge < 2) return 'You hardly used DODGE' + (padOn ? ' (A)' : key ? ' (Space)' : '') + '. It rolls straight through any attack.';
  if (!FR.ult && T.some(function (F) { return F.ult >= ULT_MAX; })) return 'Your ULTIMATE was full and never used. Let it go as soon as it glows' + (padOn ? ' (B)' : key ? ' (R)' : '') + '.';
  if (dealt && dull / dealt > 0.45) return 'Most of your hits were resisted. Use the moves marked SUPER, and switch when they all say RESISTED.';
  return share > 0.14 ? type() : 'Keep moving. Red on the ground shows where the next attack will land.'; }
