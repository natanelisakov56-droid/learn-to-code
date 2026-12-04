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
    var msg = s.total >= 85 ? 'מצוין! אתם שולטים בחומר.' :
              s.total >= 55 ? 'טוב. חזרו על הנושאים בשאלות שטעיתם.' :
              'כדאי לחזור על השיעורים ולנסות שוב.';
    resultEl.innerHTML = '<strong>ציון תרגול: ' + s.total + ' מתוך 100</strong><br>' +
      'שאלות סגורות: ' + s.mc + ' מתוך ' + qs.length + ' (5 נקודות כל אחת). ' +
      'משימות כתיבה: ' + s.self + ' מתוך ' + tasks.length + ' (25 נקודות כל אחת, לפי בדיקה עצמית).<br>' + msg +
      '<br><small>זהו ציון תרגול בלבד, והוא אינו מנבא ציון בגרות. בבגרות האמיתית מורים בודקים תשובות פתוחות.</small>';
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
        fb.textContent = 'נכון! ' + q.getAttribute('data-explain');
        fb.className = 'fb ok';
      } else {
        if (q._chosen) q._chosen.classList.add('wrong');
        fb.textContent = (q._chosen ? 'לא בדיוק. ' : 'לא נענתה. ') + q.getAttribute('data-explain');
        fb.className = 'fb bad';
      }
    });
    tasks.forEach(function (t) {
      t.querySelector('.sol').style.display = 'block';
      t.querySelector('input[type=checkbox]').addEventListener('change', showResult);
    });
    finishBtn.style.display = 'none';
    timerEl.textContent = 'המבחן הסתיים';
    showResult();
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  startBtn.addEventListener('click', function () {
    startBtn.style.display = 'none';
    body.style.display = 'block';
    timerEl.style.display = 'block';
    timerEl.textContent = 'זמן שנותר: ' + fmt(left);
    tick = setInterval(function () {
      left--;
      timerEl.textContent = 'זמן שנותר: ' + fmt(Math.max(left, 0));
      if (left <= 300) timerEl.classList.add('low');
      if (left <= 0) finish();
    }, 1000);
  });

  finishBtn.addEventListener('click', function () {
    if (window.confirm('לסיים את המבחן ולראות תוצאות?')) finish();
  });
})();
