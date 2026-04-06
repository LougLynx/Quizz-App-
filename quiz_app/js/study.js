/* =====================================================
   study.js — Study mode module (retry wrong answers)
   ===================================================== */

'use strict';

const Study = (() => {
  // ── State ─────────────────────────────────────────────
  let questions     = [];
  let current       = 0;
  let score         = 0;
  let wrongCount    = 0;
  let answered      = false;
  let retryCount    = 0;
  let totalOriginal = 0;
  let timer         = null;

  // ── DOM helpers ───────────────────────────────────────
  const $ = id => document.getElementById(id);

  function setState(setupVisible, activeVisible, resultVisible) {
    $('study-setup').style.display  = setupVisible  ? 'block' : 'none';
    $('study-active').style.display = activeVisible ? 'block' : 'none';
    $('study-result').style.display = resultVisible ? 'block' : 'none';
  }

  // ── Render current question ───────────────────────────
  function _renderQuestion() {
    const q       = questions[current];
    const total   = questions.length;
    const isRetry = q.isRetry || false;

    $('st-counter').textContent = `Câu ${current + 1}/${total}` + (isRetry ? ' 🔁' : '');
    $('st-progress').style.width = (current / total * 100) + '%';
    $('st-score').textContent    = `✅ ${score}`;
    $('st-wrong').textContent    = `❌ ${wrongCount}`;
    $('st-num').textContent      = isRetry ? '🔁 Ôn lại câu sai' : `Câu hỏi #${current + 1}`;
    $('st-text').textContent     = q.q;

    $('st-card').style.borderColor      = isRetry ? 'rgba(245,158,11,0.45)' : '';
    $('st-feedback').className          = 'feedback-banner';
    $('st-btn-next').style.display      = 'none';
    answered = false;

    const retryLeft = questions.slice(current + 1).filter(x => x.isRetry).length;
    $('st-retry-info').textContent = retryLeft > 0 ? `🔁 Còn ${retryLeft} câu ôn lại` : '';

    // Build options
    const labels = ['A', 'B', 'C', 'D'];
    const ol = $('st-options');
    ol.innerHTML = '';
    q.options.forEach((opt, i) => {
      const d = document.createElement('div');
      d.className = 'option';
      d.innerHTML = `<span class="option-label">${labels[i]}</span><span>${opt}</span>`;
      d.onclick = () => _selectAnswer(d, opt, q.correct, q);
      ol.appendChild(d);
    });
  }

  // ── Handle answer selection ───────────────────────────
  function _selectAnswer(el, chosen, correct, curQ) {
    if (answered) return;
    answered = true;

    document.querySelectorAll('#st-options .option').forEach(o => o.classList.add('disabled'));

    const isCorrect = chosen === correct;
    const fb        = $('st-feedback');

    if (isCorrect) {
      el.classList.add('correct');
      score++;
      fb.innerHTML = '✅ Chính xác!';
      fb.className = 'feedback-banner correct';
      $('st-btn-next').style.display  = 'inline-flex';
      $('st-btn-next').textContent    = 'Câu tiếp →';
    } else {
      el.classList.add('wrong');
      wrongCount++;
      document.querySelectorAll('#st-options .option').forEach(o => {
        if (o.querySelector('span:last-child').textContent === correct)
          o.classList.add('correct');
      });
      questions.push({ ...curQ, isRetry: true });
      retryCount++;

      fb.innerHTML =
        `❌ Sai! Đáp án đúng: <strong>${correct}</strong>` +
        `<br><small>Câu này sẽ quay lại...</small>` +
        `<div class="countdown-bar"><div class="countdown-fill" id="st-countdown" style="width:100%"></div></div>`;
      fb.className = 'feedback-banner wrong';

      $('st-btn-next').style.display = 'inline-flex';
      $('st-btn-next').textContent   = '⏭ Bỏ qua';

      requestAnimationFrame(() => {
        const fill = $('st-countdown');
        if (fill) {
          fill.style.transition = 'width 2.5s linear';
          fill.style.width      = '0%';
        }
      });

      if (timer) clearTimeout(timer);
      timer = setTimeout(next, 2500);
    }

    $('st-score').textContent = `✅ ${score}`;
    $('st-wrong').textContent = `❌ ${wrongCount}`;
  }

  // ── Public API ────────────────────────────────────────
  function start() {
    if (!App.allCards.length) { alert('Chưa có câu hỏi!'); return; }

    const count = Math.min(
      parseInt($('st-count').value) || 20,
      App.allCards.length
    );
    const order = $('st-order').value;
    let pool = [...App.allCards];
    if (order === 'random') shuffle(pool);
    questions = pool.slice(0, count).map(c => buildQuestion(c, 4));

    current = 0; score = 0; wrongCount = 0;
    answered = false; retryCount = 0;
    totalOriginal = questions.length;

    setState(false, true, false);
    _renderQuestion();
  }

  function next() {
    if (timer) { clearTimeout(timer); timer = null; }
    current++;
    if (current >= questions.length) _showResults();
    else _renderQuestion();
  }

  function endEarly() {
    if (confirm('Dừng phiên học?')) {
      if (timer) clearTimeout(timer);
      _showResults();
    }
  }

  function _showResults() {
    setState(false, false, true);

    const pct = totalOriginal > 0
      ? Math.round(score / totalOriginal * 100)
      : 0;

    let icon = '🎉', title = 'Xuất sắc!';
    if      (pct < 50) { icon = '😢'; title = 'Cần cố gắng thêm!'; }
    else if (pct < 70) { icon = '😐'; title = 'Tạm ổn, luyện thêm nhé!'; }
    else if (pct < 90) { icon = '😊'; title = 'Khá tốt!'; }

    $('st-res-icon').textContent   = icon;
    $('st-res-title').textContent  = title;
    $('st-res-score').textContent  = pct + '%';
    $('st-res-detail').textContent = `${totalOriginal} câu · ${retryCount} lần retry`;

    $('st-stat-correct').textContent = score;
    $('st-stat-wrong').textContent   = totalOriginal - score;
    $('st-stat-retry').textContent   = retryCount;
  }

  function reset() {
    setState(true, false, false);
  }

  return { start, next, endEarly, reset };
})();
