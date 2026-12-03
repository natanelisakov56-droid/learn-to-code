(function () {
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

  document.querySelectorAll('.quiz').forEach(function (quiz) {
    var result = quiz.querySelector('.quiz-result');
    build(quiz, result);

    var all = Array.prototype.slice.call(quiz.querySelectorAll('.q'));
    var count = parseInt(quiz.getAttribute('data-count') || '3', 10);

    shuffle(all);
    all.slice(count).forEach(function (q) { q.parentNode.removeChild(q); });
    var qs = all.slice(0, count);
    qs.forEach(function (q) { quiz.insertBefore(q, result); });

    var score = 0;
    var answered = 0;

    qs.forEach(function (q) {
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
          if (answered === qs.length) {
            result.textContent = 'סיימתם! ענית נכון על ' + score + ' מתוך ' + qs.length + '.';
          }
        });
      });
    });
  });
})();
