(function () {
  var SITE_NAME = 'לומדים לתכנת';   // change the site name here
  var ME = document.currentScript ? document.currentScript.src : '';

  // site.js holds the settings (theme, language) and the translations
  if (!window.LTC && ME) {
    var siteJs = document.createElement('script');
    siteJs.src = new URL('site.js', ME).href;
    document.head.appendChild(siteJs);
  }

  var HE = {
    q_ok: 'נכון!', q_bad: 'לא בדיוק.',
    q_result: 'סיימתם! ענית נכון על {n} מתוך {m}.',
    q_pass: 'כל הכבוד, העמוד סומן כהושלם ✓',
    q_fail: 'כדאי לקרוא שוב את ההסבר ולנסות שוב. אפשר גם להמשיך הלאה.',
    q_new: '🔁 שאלות חדשות', q_review: '📖 חזרה להסבר',
    q_next: 'לשלב הבא: {t} ←', q_list: 'חזרה לרשימת השיעורים',
    progress: 'השלמת {n} מתוך {m} (נשמר בדפדפן הזה)'
  };
  function tr(key, vars) {
    if (window.LTC) return window.LTC.t(key, vars);
    var s = HE[key] || key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }

  var STYLE = '.quiz-actions{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0 28px}' +
    '.quiz-actions button,.quiz-actions a{background:#2563eb;color:#fff;border:2px solid #2563eb;border-radius:10px;padding:12px 22px;font-size:1rem;font-weight:bold;cursor:pointer;text-decoration:none;font-family:inherit}' +
    '.quiz-actions .secondary{background:#fff;color:#2563eb}' +
    '.quiz-actions button:hover,.quiz-actions a:hover{opacity:.88}' +
    '.lesson-list a.done{border-color:#86efac}' +
    '.lesson-list a.done::after{content:var(--done-label,"✓ הושלם");margin-inline-start:auto;color:#15803d;font-size:.9rem}' +
    '.progress-note{color:#15803d;font-weight:bold;margin:8px 0}';

  var STYLE2 =
    '.lesson p code,.lesson li code{overflow-wrap:anywhere}' +
    '.quiz .q>p code{display:inline-block;max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere;text-align:left;direction:ltr;unicode-bidi:isolate}' +
    '.quiz button{overflow-wrap:anywhere}' +
    '.quiz button code{white-space:pre-wrap;overflow-wrap:anywhere;display:inline-block;max-width:100%;text-align:left}' +
    '.ltc-brand{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 18px;padding:10px 20px;background:#0b1437;color:#fff}' +
    '.ltc-brand a{color:#fff;text-decoration:none}' +
    '.ltc-brand .name{font-weight:800;font-size:1.1rem}' +
    '.ltc-brand nav{display:flex;gap:16px;flex-wrap:wrap;font-size:.92rem}' +
    '.ltc-brand nav a{opacity:.85;font-weight:600}.ltc-brand nav a:hover{opacity:1}' +
    '@media (max-width:640px){' +
      '.lesson{padding:14px 16px 48px!important;font-size:1.02rem!important}' +
      '.lesson h1{font-size:1.55rem!important}' +
      '.lesson pre{font-size:.9rem;padding:12px 14px!important}' +
      '.quiz{padding:12px 14px!important}' +
      '.runner{padding:12px!important}' +
      '.ltc-brand{padding:10px 14px}' +
    '}';

  function addBrand() {
    if (!ME || document.querySelector('.ltc-brand') || document.querySelector('.bar')) return;
    function u(p) { return new URL(p, ME).href; }
    var bar = document.createElement('div');
    bar.className = 'ltc-brand';
    bar.innerHTML = '<a class="name" data-path="index.html" href="' + u('../index.html') + '">🚀 ' + SITE_NAME + '</a>' +
      '<nav>' +
      '<a data-path="python/index.html" href="' + u('../python/index.html') + '">Python</a>' +
      '<a data-path="csharp/index.html" href="' + u('../csharp/index.html') + '"><bdi dir="ltr">C#</bdi></a>' +
      '<a data-path="c/index.html" href="' + u('../c/index.html') + '">C</a>' +
      '<a data-path="cpp/index.html" href="' + u('../cpp/index.html') + '"><bdi dir="ltr">C++</bdi></a>' +
      '</nav>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function addStyle() {
    var s = document.createElement('style');
    s.textContent = STYLE + STYLE2;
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

  var KEY = 'ltc-done';
  var BASE = ME ? new URL('../', ME).pathname : '/';

  // one key per lesson, the same in every language version of the page
  function keyFor(pathname) {
    var p = pathname;
    if (p.indexOf(BASE) === 0) p = p.slice(BASE.length);
    p = p.replace(/^(en|ru|fr)\//, '');
    if (p === '' || p.slice(-1) === '/') p += 'index.html';
    return p;
  }

  function loadDone() {
    var d = {}, out = {};
    try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
    Object.keys(d).forEach(function (k) { out[keyFor(k)] = true; });
    return out;
  }

  function saveDone(path) {
    try {
      var d = loadDone();
      d[path] = true;
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) { /* storage may be blocked, progress is optional */ }
  }

  function markIndex() {
    var links = document.querySelectorAll('.lesson-list a');
    if (!links.length) return;
    var done = loadDone();
    var count = 0;
    Array.prototype.forEach.call(links, function (a) {
      var p = keyFor(new URL(a.getAttribute('href'), location.href).pathname);
      if (done[p]) { a.classList.add('done'); count++; }
    });
    if (count > 0) {
      var note = document.createElement('p');
      note.className = 'progress-note';
      note.setAttribute('data-n', count);
      note.setAttribute('data-m', links.length);
      note.setAttribute('dir', 'auto');
      note.textContent = tr('progress', { n: count, m: links.length });
      var list = document.querySelector('.lesson-list');
      list.parentNode.insertBefore(note, list);
    }
  }

  // keeps C# and C++ in the right order inside Hebrew sentences
  function fixBidi(root) {
    var skip = { CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1, TITLE: 1, BDI: 1 };
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (!/C\+\+|C#/.test(n.nodeValue)) continue;
      var bad = false;
      for (var p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) {
        if (skip[p.nodeName]) { bad = true; break; }
      }
      if (!bad) nodes.push(n);
    }
    nodes.forEach(function (n) {
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/(C\+\+|C#)/).forEach(function (part) {
        if (part === 'C++' || part === 'C#') {
          var b = document.createElement('bdi');
          b.setAttribute('dir', 'ltr');
          b.textContent = part;
          frag.appendChild(b);
        } else if (part) {
          frag.appendChild(document.createTextNode(part));
        }
      });
      n.parentNode.replaceChild(frag, n);
    });
  }

  addStyle();
  addBrand();
  markIndex();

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
      var passed = score * 100 / total >= 60;
      result.setAttribute('dir', 'auto');
      result.textContent = tr('q_result', { n: score, m: total }) + ' ' + (passed ? tr('q_pass') : tr('q_fail'));
      if (passed) saveDone(keyFor(location.pathname));
      actions.innerHTML = '';

      if (!passed) {
        var review = document.createElement('button');
        review.type = 'button';
        review.className = 'secondary';
        review.textContent = tr('q_review');
        review.addEventListener('click', function () {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        actions.appendChild(review);
      }

      var again = document.createElement('button');
      again.type = 'button';
      again.textContent = tr('q_new');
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
          a.textContent = tr('q_next', { t: next.text });
          a.setAttribute('dir', 'auto');
        } else {
          a.href = 'index.html';
          a.textContent = tr('q_list');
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
              fb.setAttribute('dir', 'auto');
              fb.textContent = tr('q_ok') + ' ' + explain;
              fb.className = 'fb ok';
            } else {
              b.classList.add('wrong');
              fb.setAttribute('dir', 'auto');
              fb.textContent = tr('q_bad') + ' ' + explain;
              fb.className = 'fb bad';
            }
            if (answered === pick.length) { finish(score, pick.length); fixBidi(quiz.parentNode); }
          });
        });
      });
      fixBidi(quiz);
    }

    round();
  });

  fixBidi(document.body);
  if (window.LTC) window.LTC.refresh();
})();
