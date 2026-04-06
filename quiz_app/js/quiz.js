/* =====================================================
   quiz.js — Quiz (test) mode module
   ===================================================== */

'use strict';

const Quiz = (() => {
  // ── State ─────────────────────────────────────────────
  let questions      = [];
  let current        = 0;
  let score          = 0;
  let wrongCount     = 0;
  let answered       = false;
  let results        = [];
  let retryCount     = 0;
  let totalOriginal  = 0;
  let mode           = 'immediate'; // 'immediate' | 'end'
  let numOptions     = 4;
  let timer          = null;

  // ── DOM helpers ───────────────────────────────────────
  const $ = id => document.getElementById(id);

  function setState(setupVisible, activeVisible, resultVisible) {
    $('quiz-setup').style.display  = setupVisible  ? 'block' : 'none';
    $('quiz-active').style.display = activeVisible ? 'block' : 'none';
    $('quiz-result').style.display = resultVisible ? 'block' : 'none';
  }

  // ── Render current question ───────────────────────────
  function _renderQuestion() {
    const q        = questions[current];
    const isRetry  = q.isRetry || false;
    const dispTotal = mode === 'end' ? totalOriginal : questions.length;

    $('q-counter').textContent =
      `Câu ${current + 1}/${dispTotal}` + (isRetry ? ' 🔁' : '');

    $('q-progress').style.width =
      mode === 'end'
        ? ((current + 1) / dispTotal * 100) + '%'
        : (current / questions.length * 100) + '%';

    $('q-score').textContent =
      mode === 'end' ? `📝 ${current + 1}/${dispTotal}` : `✅ ${score}`;

    $('q-wrong-score').textContent = `❌ ${wrongCount}`;

    $('q-num').textContent =
      isRetry ? '🔁 Ôn lại câu sai' : `Câu hỏi #${current + 1}`;

    $('q-text').textContent = q.q;

    // Highlight retry border
    document.querySelector('#panel-quiz .question-card').style.borderColor =
      isRetry ? 'rgba(245,158,11,0.45)' : '';

    $('q-feedback').className   = 'feedback-banner';
    $('btn-next').style.display = 'none';
    answered = false;

    // Pending-retry info
    const retryLeft = questions.slice(current + 1).filter(x => x.isRetry).length;
    $('retry-info').textContent =
      retryLeft > 0 ? `🔁 Còn ${retryLeft} câu cần ôn lại` : '';

    // Build options
    const labels  = ['A', 'B', 'C', 'D', 'E'];
    const optList = $('q-options-list');
    optList.innerHTML = '';
    q.options.forEach((opt, i) => {
      const div = document.createElement('div');
      div.className = 'option';
      div.innerHTML =
        `<span class="option-label">${labels[i]}</span><span>${opt}</span>`;
      div.onclick = () => _selectAnswer(div, opt, q.correct);
      optList.appendChild(div);
    });
  }

  // ── Handle answer selection ───────────────────────────
  function _selectAnswer(el, chosen, correct) {
    if (answered) return;
    answered = true;

    const opts  = document.querySelectorAll('#panel-quiz .option');
    opts.forEach(o => o.classList.add('disabled'));

    const isCorrect = chosen === correct;
    const curQ      = questions[current];
    results.push({ q: curQ.q, correct, chosen, isCorrect, options: curQ.options });

    if (mode === 'immediate') {
      if (isCorrect) {
        el.classList.add('correct');
        score++;
        _showFeedback(true);
        $('btn-next').style.display   = 'inline-flex';
        $('btn-next').textContent     = 'Câu tiếp →';
      } else {
        el.classList.add('wrong');
        wrongCount++;
        opts.forEach(o => {
          if (o.querySelector('span:last-child').textContent === correct)
            o.classList.add('correct');
        });
        questions.push({ ...curQ, isRetry: true });
        retryCount++;
        _showFeedback(false, correct);
        _startCountdown(2500);
      }
      $('q-score').textContent       = `✅ ${score}`;
      $('q-wrong-score').textContent = `❌ ${wrongCount}`;

    } else {
      // End-of-quiz mode — just highlight selected
      el.classList.add('selected-end');
      if (isCorrect) score++;
      $('btn-next').style.display = 'inline-flex';
      $('btn-next').textContent   = 'Câu tiếp →';
      $('q-score').textContent    = `📝 ${current + 1}/${totalOriginal}`;
    }
  }

  // ── Countdown bar ─────────────────────────────────────
  function _startCountdown(ms) {
    const fill = $('countdown-fill');
    fill.style.transition = 'none';
    fill.style.width      = '100%';

    $('btn-next').style.display = 'inline-flex';
    $('btn-next').textContent   = '⏭ Bỏ qua';

    if (timer) clearTimeout(timer);
    requestAnimationFrame(() => {
      fill.style.transition = `width ${ms}ms linear`;
      fill.style.width      = '0%';
    });
    timer = setTimeout(() => nextQuestion(), ms);
  }

  // ── Feedback banner ───────────────────────────────────
  function _showFeedback(isCorrect, correctAns) {
    const fb = $('q-feedback');
    if (isCorrect) {
      fb.innerHTML  = '✅ Chính xác! Bạn trả lời đúng rồi.';
      fb.className  = 'feedback-banner correct';
    } else {
      fb.innerHTML =
        `❌ Sai rồi! Đáp án đúng: <strong>${correctAns}</strong>` +
        `<br><small style="opacity:0.75">Câu này sẽ được ôn lại sau...</small>` +
        `<div class="countdown-bar"><div class="countdown-fill" id="countdown-fill" style="width:100%"></div></div>`;
      fb.className  = 'feedback-banner wrong';
    }
  }

  // ── Review section (end-of-quiz) ─────────────────────
  function _buildReview(data) {
    const labels = ['A', 'B', 'C', 'D', 'E'];
    const list   = $('review-list');
    list.innerHTML = data.map((r, i) => {
      const optsHtml = (r.options || []).map((opt, oi) => {
        let cls = '';
        if (opt === r.correct)              cls = ' is-correct';
        else if (opt === r.chosen && !r.isCorrect) cls = ' is-wrong-chosen';
        return `<div class="browse-opt${cls}">
          <span class="browse-opt-label">${labels[oi]}</span>
          <span>${opt}</span>
        </div>`;
      }).join('');

      return `<div class="review-item ${r.isCorrect ? 'is-correct' : 'is-wrong'}">
        <div class="review-meta">
          <span class="q-counter">Câu ${i + 1}</span>
          <span class="review-badge ${r.isCorrect ? 'correct' : 'wrong'}">
            ${r.isCorrect ? '✅ Đúng' : '❌ Sai'}
          </span>
        </div>
        <div class="review-q">${r.q}</div>
        ${optsHtml}
      </div>`;
    }).join('');
  }

  // ── Public API ────────────────────────────────────────
  function start() {
    if (!App.allCards.length) { alert('Chưa có câu hỏi!'); return; }

    const count = Math.min(
      parseInt($('q-count').value) || 10,
      App.allCards.length
    );
    const order = $('q-order').value;
    numOptions  = parseInt($('q-options').value);
    mode        = $('q-mode').value;

    let pool = [...App.allCards];
    if (order === 'random') shuffle(pool);
    questions = pool.slice(0, count).map(c => buildQuestion(c, numOptions));

    current = 0; score = 0; wrongCount = 0;
    answered = false; results = []; retryCount = 0;
    totalOriginal = questions.length;

    $('q-wrong-score').style.display = mode === 'end' ? 'none' : '';
    $('retry-info').textContent = '';
    setState(false, true, false);
    _renderQuestion();
  }

  function nextQuestion() {
    if (timer) { clearTimeout(timer); timer = null; }
    current++;
    if (current >= questions.length) _showResults();
    else _renderQuestion();
  }

  function endEarly() {
    if (confirm('Kết thúc bài kiểm tra sớm?')) {
      if (timer) { clearTimeout(timer); timer = null; }
      _showResults();
    }
  }

  function _showResults() {
    if (timer) { clearTimeout(timer); timer = null; }
    setState(false, false, true);

    const firstMap = {};
    results.forEach(r => { if (!(r.q in firstMap)) firstMap[r.q] = r; });
    const unique    = Object.values(firstMap);
    const total     = unique.length;
    const correct   = unique.filter(r => r.isCorrect).length;
    const pct       = total > 0 ? Math.round((correct / total) * 100) : 0;

    let icon = '🎉', title = 'Xuất sắc!';
    if      (pct < 50) { icon = '😢'; title = 'Cần cố gắng thêm!'; }
    else if (pct < 70) { icon = '😐'; title = 'Tạm ổn, luyện thêm nhé!'; }
    else if (pct < 90) { icon = '😊'; title = 'Khá tốt!'; }

    $('res-icon').textContent   = icon;
    $('res-title').textContent  = title;
    $('res-score').textContent  = pct + '%';
    $('res-detail').textContent = mode === 'end'
      ? `${total} câu · Bấm "Xem lại" để kiểm tra từng câu`
      : `${total} câu gốc · ${retryCount} lần ôn lại`;

    $('stat-correct').textContent = correct;
    $('stat-wrong').textContent   = total - correct;
    $('stat-total').textContent   = total;
    $('stat-retry').textContent   = mode === 'end' ? '-' : retryCount;

    const section = $('review-section');
    if (mode === 'end') {
      section.style.display = 'block';
      _buildReview(unique);
    } else {
      section.style.display = 'none';
    }
  }

  function toggleReview() {
    const section = $('review-section');
    if (section.style.display === 'block') {
      section.style.display = 'none';
      return;
    }
    section.style.display = 'block';
    const firstMap = {};
    results.forEach(r => { if (!(r.q in firstMap)) firstMap[r.q] = r; });
    _buildReview(Object.values(firstMap));
  }

  function reset() {
    setState(true, false, false);
  }

  return { start, nextQuestion, endEarly, toggleReview, reset };
})();
