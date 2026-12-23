'use strict';
// This page: Battle's pick screen, with the Royale beside it. The only file that may name both games.
// ===== THIS PAGE: Battle's menu, with the Royale beside it =====
LISTS[99] = { id: 'shchip', n: 'Shiny', c: '#ffd23f', has: function (dex) { return st.br.sh.indexOf(dex) >= 0; } }; // (since 1.124.0) the shiny ones you have had in the Royale
function shMark() { // a gold star on their cards, and how many on the chip, which shows once there is one
  const L = st.br.sh, b = $('shchip'); L.forEach(function (d) { const c = cards[d]; if (!c || c.querySelector('.shs')) return; const s = el('i', 'shs', '★'); s.title = 'You have had a shiny one'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'shiny one caught'); c.insertBefore(s, c.lastChild); }); // (its + stays last: drawTeam finds it there)
  b.classList.toggle('hid', !L.length); b.textContent = '★ Shiny ' + L.length; if (fSet === 99) filter();
}
PAGE.first = 'brgo'; PAGE.back = drawTeam; PAGE.shiny = shMark; pageStart(function () { buildMenu(); shMark(); });
