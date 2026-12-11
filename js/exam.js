(function () {
  var root = document.getElementById('exam');
  if (!root) return;
  var DURATION = 60 * 60;
  var startBtn = document.getElementById('exam-start');
  var body = document.getElementById('exam-body');
  var timerEl = document.getElementById('exam-timer');
  var finishBtn = document.getElementById('exam-finish');
  var resultEl = document.getElementById('exam-result');
  var qs = Array.prototype.slice.call(document.querySelectorAll('.eq'));
  var tasks = Array.prototype.slice.call(document.querySelectorAll('.etask'));
  var left = DURATION, tick = null, finished = false;

  var HEX = { exam_time: 'זמן שנותר: {t}', exam_over: 'המבחן הסתיים', exam_confirm: 'לסיים את המבחן ולראות תוצאות?', exam_unanswered: 'לא נענתה.',
    exam_score: 'ציון תרגול: {s} מתוך 100', exam_detail: 'שאלות סגורות: {mc} מתוך {n} (5 נקודות כל אחת). משימות כתיבה: {self} מתוך {m} (25 נקודות כל אחת, לפי בדיקה עצמית).',
    exam_hi: 'מצוין! אתם שולטים בחומר.', exam_mid: 'טוב. חזרו על הנושאים בשאלות שטעיתם.', exam_lo: 'כדאי לחזור על השיעורים ולנסות שוב.',
    exam_note: 'זהו ציון תרגול בלבד, והוא אינו מנבא ציון בגרות. בבגרות האמיתית מורים בודקים תשובות פתוחות.', q_ok: 'נכון!', q_bad: 'לא בדיוק.' };
  function tr(k, vars) {
    var s = window.LTC ? window.LTC.t(k, vars) : HEX[k];
    if (!window.LTC && vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function fmt(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  qs.forEach(function (q) {
    var btns = Array.prototype.slice.call(q.querySelectorAll('button'));
    q._correct = btns[parseInt(q.getAttribute('data-answer'), 10)];
    q._chosen = null;
    var fb = q.querySelector('.fb');
    shuffle(btns.slice()).forEach(function (b) { q.insertBefore(b, fb); });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (finished) return;
        btns.forEach(function (x) { x.classList.remove('picked'); });
        b.classList.add('picked');
        q._chosen = b;
      });
    });
  });

  function score() {
    var mc = 0;
    qs.forEach(function (q) { if (q._chosen === q._correct) mc++; });
    var self = 0;
    tasks.forEach(function (t) { if (t.querySelector('input[type=checkbox]').checked) self++; });
    return { mc: mc, self: self, total: mc * 5 + self * 25 };
  }

  function showResult() {
    var s = score();
    var msg = s.total >= 85 ? tr('exam_hi') : s.total >= 55 ? tr('exam_mid') : tr('exam_lo');
    resultEl.setAttribute('dir', 'auto');
    resultEl.innerHTML = '<strong>' + tr('exam_score', { s: s.total }) + '</strong><br>' +
      tr('exam_detail', { mc: s.mc, n: qs.length, self: s.self, m: tasks.length }) + '<br>' + msg +
      '<br><small>' + tr('exam_note') + '</small>';
    resultEl.style.display = 'block';
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(tick);
    qs.forEach(function (q) {
      q._correct.classList.add('right');
      var fb = q.querySelector('.fb');
      if (q._chosen === q._correct) {
        fb.setAttribute('dir', 'auto');
        fb.textContent = tr('q_ok') + ' ' + q.getAttribute('data-explain');
        fb.className = 'fb ok';
      } else {
        if (q._chosen) q._chosen.classList.add('wrong');
        fb.setAttribute('dir', 'auto');
        fb.textContent = (q._chosen ? tr('q_bad') : tr('exam_unanswered')) + ' ' + q.getAttribute('data-explain');
        fb.className = 'fb bad';
      }
    });
    tasks.forEach(function (t) {
      t.querySelector('.sol').style.display = 'block';
      t.querySelector('input[type=checkbox]').addEventListener('change', showResult);
    });
    finishBtn.style.display = 'none';
    timerEl.textContent = tr('exam_over');
    showResult();
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  startBtn.addEventListener('click', function () {
    startBtn.style.display = 'none';
    body.style.display = 'block';
    timerEl.style.display = 'block';
    timerEl.textContent = tr('exam_time', { t: fmt(left) });
    tick = setInterval(function () {
      left--;
      timerEl.textContent = tr('exam_time', { t: fmt(Math.max(left, 0)) });
      if (left <= 300) timerEl.classList.add('low');
      if (left <= 0) finish();
    }, 1000);
  });

  finishBtn.addEventListener('click', function () {
    if (window.confirm(tr('exam_confirm'))) finish();
  });
})();
