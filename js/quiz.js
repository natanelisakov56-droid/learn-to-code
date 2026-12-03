(function () {
  document.querySelectorAll('.quiz').forEach(function (quiz) {
    var qs = quiz.querySelectorAll('.q');
    var result = quiz.querySelector('.quiz-result');
    var score = 0;
    var answered = 0;

    qs.forEach(function (q) {
      var correct = parseInt(q.getAttribute('data-answer'), 10);
      var explain = q.getAttribute('data-explain') || '';
      var fb = q.querySelector('.fb');
      var btns = q.querySelectorAll('button');

      btns.forEach(function (b, i) {
        b.addEventListener('click', function () {
          if (q.classList.contains('done')) return;
          q.classList.add('done');
          answered++;
          btns[correct].classList.add('right');
          if (i === correct) {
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
