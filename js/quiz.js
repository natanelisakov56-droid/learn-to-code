(function () {
  var STYLE = '.quiz-actions{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0 28px}' +
    '.quiz-actions button,.quiz-actions a{background:#2563eb;color:#fff;border:2px solid #2563eb;border-radius:10px;padding:12px 22px;font-size:1rem;font-weight:bold;cursor:pointer;text-decoration:none;font-family:inherit}' +
    '.quiz-actions .secondary{background:#fff;color:#2563eb}' +
    '.quiz-actions button:hover,.quiz-actions a:hover{opacity:.88}';

  function addStyle() {
    var s = document.createElement('style');
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function rich(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  // questions written in compact form inside <script class="quiz-src">
  function build(quiz, result) {
    var srcs = quiz.querySelectorAll('script.quiz-src');
    Array.prototype.forEach.call(srcs, function (src) {
      src.textContent.split('\n').forEach(function (line) {
        line = line.trim();
        if (!line) return;
        var p = line.split(' ~~ ');
        if (p.length < 6) return;
        var q = document.createElement('div');
        q.className = 'q';
        q.setAttribute('data-answer', '0');
        q.setAttribute('data-explain', p[5]);
        var h = document.createElement('p');
        h.innerHTML = rich(p[0]);
        q.appendChild(h);
        for (var i = 1; i <= 4; i++) {
          var b = document.createElement('button');
          b.type = 'button';
          b.innerHTML = rich(p[i]);
          q.appendChild(b);
        }
        var fb = document.createElement('p');
        fb.className = 'fb';
        q.appendChild(fb);
        quiz.insertBefore(q, result);
      });
      src.parentNode.removeChild(src);
    });
  }

  // finds the next lesson using the course index page (same folder)
  function findNext(callback) {
    var cur = location.pathname.split('/').pop();
    fetch('index.html').then(function (r) { return r.text(); }).then(function (t) {
      var doc = new DOMParser().parseFromString(t, 'text/html');
      var links = Array.prototype.map.call(doc.querySelectorAll('.lesson-list a'), function (a) {
        return { href: a.getAttribute('href'), text: a.textContent.trim() };
      });
      var i = -1;
      links.forEach(function (l, idx) { if (l.href === cur) i = idx; });
      callback(i >= 0 && i < links.length - 1 ? links[i + 1] : null);
    }).catch(function () { callback(null); });
  }

  addStyle();

  document.querySelectorAll('.quiz').forEach(function (quiz) {
    var result = quiz.querySelector('.quiz-result');
    build(quiz, result);

    var templates = Array.prototype.slice.call(quiz.querySelectorAll('.q'));
    templates.forEach(function (q) { quiz.removeChild(q); });
    var count = Math.min(parseInt(quiz.getAttribute('data-count') || '3', 10), templates.length);
    var seen = [];
    var actions = document.createElement('div');
    actions.className = 'quiz-actions';
    quiz.parentNode.insertBefore(actions, quiz.nextSibling);

    function finish(score, total) {
      result.textContent = 'סיימתם! ענית נכון על ' + score + ' מתוך ' + total + '.';
      actions.innerHTML = '';

      var again = document.createElement('button');
      again.type = 'button';
      again.textContent = '🔁 שאלות חדשות';
      again.addEventListener('click', function () {
        round();
        quiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      actions.appendChild(again);

      findNext(function (next) {
        var a = document.createElement('a');
        a.className = 'secondary';
        if (next) {
          a.href = next.href;
          a.textContent = 'לשלב הבא: ' + next.text + ' ←';
        } else {
          a.href = 'index.html';
          a.textContent = 'חזרה לרשימת השיעורים';
        }
        actions.appendChild(a);
      });
    }

    function round() {
      Array.prototype.slice.call(quiz.querySelectorAll('.q')).forEach(function (q) {
        quiz.removeChild(q);
      });
      result.textContent = '';
      actions.innerHTML = '';

      var fresh = [];
      templates.forEach(function (t, i) { if (seen.indexOf(i) === -1) fresh.push(i); });
      if (fresh.length < count) {
        seen = [];
        fresh = templates.map(function (t, i) { return i; });
      }
      shuffle(fresh);
      var pick = fresh.slice(0, count);
      seen = seen.concat(pick);

      var score = 0;
      var answered = 0;

      pick.forEach(function (idx) {
        var q = templates[idx].cloneNode(true);
        quiz.insertBefore(q, result);

        var explain = q.getAttribute('data-explain') || '';
        var fb = q.querySelector('.fb');
        var btns = Array.prototype.slice.call(q.querySelectorAll('button'));
        var correctBtn = btns[parseInt(q.getAttribute('data-answer'), 10)];
        shuffle(btns.slice()).forEach(function (b) { q.insertBefore(b, fb); });

        btns.forEach(function (b) {
          b.addEventListener('click', function () {
            if (q.classList.contains('done')) return;
            q.classList.add('done');
            answered++;
            correctBtn.classList.add('right');
            if (b === correctBtn) {
              score++;
              fb.textContent = 'נכון! ' + explain;
              fb.className = 'fb ok';
            } else {
              b.classList.add('wrong');
              fb.textContent = 'לא בדיוק. ' + explain;
              fb.className = 'fb bad';
            }
            if (answered === pick.length) finish(score, pick.length);
          });
        });
      });
    }

    round();
  });
})();
