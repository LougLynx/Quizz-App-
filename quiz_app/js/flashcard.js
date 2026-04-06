/* =====================================================
   flashcard.js — Flashcard mode module
   ===================================================== */

'use strict';

const Flashcard = (() => {
  // ── State ─────────────────────────────────────────────
  let index   = 0;
  let flipped = false;

  // ── DOM refs ──────────────────────────────────────────
  const $ = id => document.getElementById(id);

  // ── Private ───────────────────────────────────────────
  function _update() {
    const { cards } = App;

    if (cards.length === 0) {
      $('fc-question').textContent = 'Chưa có câu hỏi nào!';
      $('fc-answer').textContent   = '';
      $('fc-progress').textContent = '0 / 0';
      return;
    }

    const card = cards[index];
    $('fc-question').textContent = card.q;
    $('fc-answer').textContent   = card.a;
    $('fc-progress').textContent = `${index + 1} / ${cards.length}`;

    // Reset flip state
    $('card-inner').classList.remove('flipped');
    flipped = false;
  }

  // ── Public API ────────────────────────────────────────
  function render() { _update(); }

  function flip() {
    flipped = !flipped;
    $('card-inner').classList.toggle('flipped', flipped);
  }

  function next() {
    const { cards } = App;
    index = index < cards.length - 1 ? index + 1 : 0;
    _update();
  }

  function prev() {
    const { cards } = App;
    index = index > 0 ? index - 1 : cards.length - 1;
    _update();
  }

  function shuffleAll() {
    App.cards = shuffle([...App.allCards]);
    index = 0;
    _update();
  }

  function reset() {
    App.cards = [...App.allCards];
    index = 0;
    _update();
  }

  return { render, flip, next, prev, shuffleAll, reset };
})();
