(function () {
  var boxes = document.querySelectorAll('.runner');
  if (!boxes.length) return;
  var ready = null;

  function load() {
    if (ready) return ready;
    ready = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
      s.onload = function () { loadPyodide().then(resolve, reject); };
      s.onerror = function () { reject(new Error('load failed')); };
      document.head.appendChild(s);
    });
    return ready;
  }

  boxes.forEach(function (box) {
    var btn = box.querySelector('button');
    var editor = box.querySelector('textarea');
    var out = box.querySelector('pre');

    btn.addEventListener('click', function () {
      btn.disabled = true;
      out.textContent = 'טוען... (בפעם הראשונה זה לוקח כמה שניות)';
      load().then(function (py) {
        var text = '';
        py.setStdout({ batched: function (s) { text += s + '\n'; } });
        py.setStderr({ batched: function (s) { text += s + '\n'; } });
        py.globals.set('user_code', editor.value);
        py.globals.set('js_prompt', function (m) {
          var r = window.prompt(m);
          return r === null ? '' : r;
        });
        var setup = [
          'import builtins',
          'def _input(msg=""):',
          '    r = js_prompt(str(msg))',
          '    print(str(msg) + r)',
          '    return r',
          'builtins.input = _input',
          'exec(user_code, {})'
        ].join('\n');
        return py.runPythonAsync(setup).catch(function (e) {
          text += String(e.message || e);
        }).then(function () {
          out.textContent = text || '(אין פלט)';
        });
      }).catch(function (err) {
        out.textContent = 'לא הצלחנו לטעון את מנוע הפייתון. בדקו חיבור לאינטרנט ונסו שוב. ' + String(err && err.message ? err.message : err);
      }).then(function () {
        btn.disabled = false;
      });
    });
  });
})();

