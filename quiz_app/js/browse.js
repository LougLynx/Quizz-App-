'use strict';

const Browse = (() => {
  // Cache randomly-generated option sets per card
  const cache = new Map();

  function _getOpts(card) {
    if (cache.has(card)) return cache.get(card);
    const others = App.allCards
      .filter(c => c !== card)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(c => c.a);
    const opts = [card.a, ...others].sort(() => Math.random() - 0.5);
    cache.set(card, opts);
    return opts;
  }

  // ── Render browse list ────────────────────────────────
  function render(filter) {
    const list   = document.getElementById('browse-list');
    const labels = ['A', 'B', 'C', 'D'];

    const data = filter
      ? App.allCards.filter(c =>
          c.q.toLowerCase().includes(filter) ||
          c.a.toLowerCase().includes(filter))
      : App.allCards;

    if (!data.length) {
      list.innerHTML =
        '<div style="color:var(--text-muted);padding:20px;text-align:center;">Không tìm thấy kết quả</div>';
      return;
    }

    list.innerHTML = data.map(card => {
      const num     = App.allCards.indexOf(card) + 1;
      const opts    = _getOpts(card);
      const optsHtml = opts.map((opt, i) => {
        const isCorrect = opt === card.a;
        return `<div class="browse-opt${isCorrect ? ' is-correct' : ''}">
          <span class="browse-opt-label">${labels[i]}</span>
          <span>${opt}</span>
          ${isCorrect ? '<span style="margin-left:auto;font-size:0.72rem;font-weight:600">✓ Đúng</span>' : ''}
        </div>`;
      }).join('');

      return `<div class="browse-item">
        <div class="browse-header">
          <div class="browse-num">${num}</div>
          <div class="browse-q">${card.q}</div>
        </div>
        ${optsHtml}
      </div>`;
    }).join('');
  }

  function filter() {
    const val = document.getElementById('search-input').value.toLowerCase();
    render(val || null);
  }

  return { render, filter };
})();
