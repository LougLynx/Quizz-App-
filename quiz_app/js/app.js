
'use strict';

window.App = {
  allCards: [...ALL_CARDS],   // master copy
  cards: [...ALL_CARDS],   // working copy for flashcard mode
};


function buildQuestion(card, numOptions) {
  const correct = card.a;
  const distractors = App.allCards
    .filter(c => c !== card)
    .sort(() => Math.random() - 0.5)
    .slice(0, numOptions - 1)
    .map(c => c.a);
  const options = [correct, ...distractors].sort(() => Math.random() - 0.5);
  return { q: card.q, correct, options };
}

/**
 * Shuffle an array in-place (Fisher-Yates).
 */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Switch the visible panel and active tab. */
function switchMode(mode) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('panel-' + mode).classList.add('active');
  document.getElementById('tab-' + mode).classList.add('active');
}

/** Update the question-count badge in the header. */
function updateTotalBadge() {
  document.getElementById('total-badge').textContent =
    `📚 ${App.allCards.length} câu hỏi`;
}

//Import modal

function openImport() {
  document.getElementById('import-modal').classList.add('open');
}

function closeImport() {
  document.getElementById('import-modal').classList.remove('open');
  document.getElementById('import-text').value = '';
}

function importCards() {
  const raw = document.getElementById('import-text').value.trim();
  if (!raw) { closeImport(); return; }

  const lines = raw.split('\n').filter(l => l.trim());
  let added = 0;
  lines.forEach(line => {
    const parts = line.split('|||');
    if (parts.length >= 2) {
      App.allCards.push({ q: parts[0].trim(), a: parts[1].trim() });
      App.cards = [...App.allCards];
      added++;
    }
  });

  updateTotalBadge();
  Browse.render();
  Flashcard.render();
  closeImport();
  if (added > 0) alert(`✅ Đã thêm ${added} câu hỏi!`);
}

//Keyboard navigation (flashcard)
document.addEventListener('keydown', e => {
  const fc = document.getElementById('panel-flashcard');
  if (!fc.classList.contains('active')) return;
  if (e.key === 'ArrowRight') Flashcard.next();
  if (e.key === 'ArrowLeft') Flashcard.prev();
  if (e.key === ' ') { e.preventDefault(); Flashcard.flip(); }
});

// ── Theme Management ────────────────────────────────────
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = next === 'light' ? '🌙 Tối' : '☀️ Sáng';
}

function initTheme() {
  const stored = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = stored ? stored : (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', initial);
  return initial;
}

const initialTheme = initTheme();

// ── Boot ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = initialTheme === 'light' ? '🌙 Tối' : '☀️ Sáng';
  updateTotalBadge();
  Flashcard.render();
  Browse.render();
});
