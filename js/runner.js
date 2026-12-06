(function () {
  var boxes = document.querySelectorAll('.runner');
  if (!boxes.length) return;
  var base = 'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/';
  var ready = null;

  var HE = { run_loading: 'טוען...', run_empty: '(אין פלט)', run_fail: 'לא הצלחנו לטעון את מנוע הפייתון. ' };
  function tr(k) { return window.LTC ? window.LTC.t(k) : HE[k]; }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('failed to load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function load() {
    if (!ready) {
      ready = loadScript(base + 'skulpt.min.js').then(function () {
        return loadScript(base + 'skulpt-stdlib.js');
      });
    }
    return ready;
  }

  function builtinRead(x) {
    if (Sk.builtinFiles === undefined || Sk.builtinFiles['files'][x] === undefined) {
      throw "File not found: '" + x + "'";
    }
    return Sk.builtinFiles['files'][x];
  }

  boxes.forEach(function (box) {
    var btn = box.querySelector('button');
    var editor = box.querySelector('textarea');
    var out = box.querySelector('pre');

    btn.addEventListener('click', function () {
      btn.disabled = true;
      out.textContent = tr('run_loading');
      load().then(function () {
        var text = '';
        Sk.configure({
          output: function (t) { text += t; },
          read: builtinRead,
          inputfun: function (p) {
            var r = window.prompt(p);
            if (r === null) r = '';
            text += p + r + '\n';
            return r;
          },
          inputfunTakesPrompt: true,
          __future__: Sk.python3
        });
        return Sk.misceval.asyncToPromise(function () {
          return Sk.importMainWithBody('<stdin>', false, editor.value, true);
        }).then(function () {
          out.textContent = text || tr('run_empty');
        }, function (e) {
          out.textContent = text + String(e);
        });
      }).catch(function (err) {
        out.textContent = tr('run_fail') + String(err && err.message ? err.message : err);
      }).then(function () {
        btn.disabled = false;
      });
    });
  });
})();
