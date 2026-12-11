import os, sys, zipfile, json
from gen import fmt, esc, attr, BASE
from content_py_i18n import PAGE_UI, LESSONS, L
from content_cs_i18n import PAGE_UI_CS, LESSONS_CS, REST_TITLES
import re
from content_c_i18n import PAGE_UI_C, TR_C
from content_cs_i18n2 import LESSONS_CS_45, TR_CS_678
from content_cs import CS_LESSONS
from content import C_LESSONS

LANGS = ["en", "ru", "fr"]

def spans(text):
    return re.findall(r"`[^`]+`", text)

WARN = []

def expand(tr, he, where):
    if tr == 0:
        return he
    sp = spans(he)
    used = [int(n) for n in re.findall(r"\{(\d+)\}", tr)]
    if used and (max(used) > len(sp) or len(set(used)) != len(sp)):
        WARN.append("%s: placeholders %s vs %d code spans in Hebrew: %s" % (where, sorted(set(used)), len(sp), he[:50]))
    return re.sub(r"\{(\d+)\}", lambda m: sp[int(m.group(1)) - 1] if int(m.group(1)) <= len(sp) else m.group(0), tr)

def adapt(he_lessons, tr_lessons, course):
    out = []
    for li, (H, T) in enumerate(zip(he_lessons, tr_lessons), 1):
        t_i = 0
        blocks = []
        def tx(he_text, kind):
            nonlocal t_i
            row = T["t"][t_i]
            res = {lg: expand(row[lg], he_text, "%s L%d T%d %s" % (course, li, t_i, lg)) for lg in LANGS}
            t_i += 1
            return res
        for b in H["blocks"]:
            k = b[0]
            if k in ("h", "p"):
                blocks.append((k, tx(b[1], k)))
            elif k == "ul":
                blocks.append(("ul", [tx(x, "li") for x in b[1]]))
            elif k == "ex":
                blocks.append(("ex", tx(b[1], "ex"), b[2]))
            elif k == "exc":
                blocks.append(("ex", tx(b[1], "ex"), b[2]))
            elif k == "code":
                blocks.append(("code", b[1]))
            elif k == "prog":
                blocks.append(("prog", b[1], b[2], b[3], b[4]))
            elif k == "run":
                blocks.append(("run", b[1]))
        assert t_i == len(T["t"]), (course, li, t_i, len(T["t"]))
        quiz = []
        assert len(H["quiz"]) == len(T["quiz"]) == 12, (course, li, len(H["quiz"]), len(T["quiz"]))
        for qi, (hq, tq) in enumerate(zip(H["quiz"], T["quiz"]), 1):
            row = {}
            for lg in LANGS:
                tup = tq[lg]
                assert len(tup) == 6, (course, li, qi, lg)
                row[lg] = tuple(expand(tup[j], hq[j], "%s L%d Q%d %s [%d]" % (course, li, qi, lg, j)) for j in range(6))
            quiz.append(row)
        learned = []
        for ki, (hl, tl) in enumerate(zip(H["learned"], T["learned"])):
            learned.append({lg: expand(tl[lg], hl, "%s L%d learned%d %s" % (course, li, ki, lg)) for lg in LANGS})
        assert len(H["learned"]) == len(T["learned"])
        out.append(dict(title=T["title"], desc=T["desc"], blocks=blocks, quiz=quiz, learned=learned))
    return out

C_ADAPTED = adapt(C_LESSONS, TR_C, "c")
CS_ADAPTED = adapt([CS_LESSONS[6], CS_LESSONS[7], CS_LESSONS[8]], TR_CS_678, "csharp")
CS_ALL = LESSONS_CS + LESSONS_CS_45 + CS_ADAPTED
COURSES = {
    "python": dict(ui=PAGE_UI, lessons=LESSONS, runner=True),
    "csharp": dict(ui=PAGE_UI_CS, lessons=CS_ALL, runner=False),
    "c": dict(ui=PAGE_UI_C, lessons=C_ADAPTED, runner=False),
}
GDB = {"c": "https://www.onlinegdb.com/online_c_compiler", "cpp": "https://www.onlinegdb.com/online_c++_compiler"}
LANGNAME = {"c": "C", "cpp": "C++"}


LANGS = ["en", "ru", "fr"]
ALL = ["he"] + LANGS

def pick(d, lang):
    return d[lang]

def alternates(path, current):
    out = []
    for code in ALL:
        url = BASE + ("" if code == "he" else code + "/") + path
        out.append('  <link rel="alternate" hreflang="%s" href="%s">' % (code, url))
    return "\n".join(out)

def code_block(src):
    return '    <pre dir="ltr"><code>%s</code></pre>' % esc(src.strip("\n"))

def render_blocks(blocks, lang, ui, course=None):
    out = []
    for b in blocks:
        k = b[0]
        if k == "h":
            out.append("    <h2>%s</h2>" % fmt(b[1][lang]))
        elif k == "p":
            out.append("    <p>%s</p>" % fmt(b[1][lang]))
        elif k == "ul":
            out.append("    <ul>\n" + "\n".join("      <li>%s</li>" % fmt(x[lang]) for x in b[1]) + "\n    </ul>")
        elif k == "code":
            out.append(code_block(b[1]))
        elif k == "ol":
            out.append("    <ol>\n" + "\n".join("      <li>%s</li>" % fmt(x[lang]) for x in b[1]) + "\n    </ol>")
        elif k == "prog":
            _, src, stdin, actual, shown = b
            out.append(code_block(src))
            out.append("    <p>%s</p>" % (ui["sample_label"] if stdin else ui["run_label"]))
            out.append(code_block((shown or actual)))
        elif k == "run":
            if b[1] == "full":
                head, para, ol = ui["run_full_h"], ui["run_full_p"], ui["run_full_ol"]
                out.append("    <h2>%s</h2>\n    <p>%s</p>\n    <ol>\n%s\n    </ol>" % (head, fmt(para.replace("{LANG}", LANGNAME[course])), "\n".join("      <li>%s</li>" % fmt(x) for x in ol)))
            else:
                out.append("    <h2>%s</h2>\n    <p>%s</p>" % (ui["run_short_h"], fmt(ui["run_short_p"])))
            out[-1] = out[-1].replace('https://www.onlinegdb.com"', GDB[course] + '"')
        elif k == "try":
            _, text, src, rows = b
            out.append("    <h2>%s</h2>\n    <p>%s</p>" % (ui["try_h"], fmt(text[lang])))
            out.append('    <div class="runner">\n      <textarea dir="ltr" rows="%d" spellcheck="false">%s</textarea>\n      <button type="button">%s</button>\n      <pre dir="ltr" class="out"></pre>\n    </div>' % (rows, esc(src), ui["run"]))
        elif k == "ex":
            _, text, src = b
            out.append("    <h2>%s</h2>\n    <p>%s</p>" % (ui["ex_h"], fmt(text[lang])))
            out.append('    <details>\n      <summary>%s</summary>\n      <pre dir="ltr"><code>%s</code></pre>\n    </details>' % (ui["show"], esc(src)))
    return "\n".join(out)

def render_quiz(qs, lang, ui):
    out = ["    <h2>%s</h2>" % ui["quiz_h"], '    <div class="quiz" data-count="3">']
    for q in qs:
        question, right, w1, w2, w3, why = q[lang]
        out.append('      <div class="q" data-answer="0" data-explain="%s">' % attr(why.replace("`", "")))
        out.append("        <p>%s</p>" % fmt(question))
        for a in (right, w1, w2, w3):
            out.append('        <button type="button">%s</button>' % fmt(a))
        out.append('        <p class="fb"></p>\n      </div>')
    out.append('      <p class="quiz-result"></p>\n    </div>')
    return "\n".join(out)

def lesson_page(lang, course, n):
    C = COURSES[course]
    ui = C['ui'][lang]
    LESSONS = C['lessons']
    Ls = LESSONS[n - 1]
    title = Ls["title"][lang]
    prev_l = '<a href="lesson-%d.html">%s</a> | ' % (n - 1, ui["prev"]) if n > 1 else ""
    next_l = ' | <a href="lesson-%d.html">%s</a>' % (n + 1, ui["nxt"]) if n < len(LESSONS) else ""
    path = "%s/lesson-%d.html" % (course, n)
    colon = " :" if lang == "fr" else ":"
    runner = '  <script src="../../js/runner.js"></script>\n' if C["runner"] else ""
    return """<!DOCTYPE html>
<html lang="%s" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="google" content="notranslate">
  <title>%s %d%s %s | %s</title>
  <meta name="description" content="%s">
  <link rel="stylesheet" href="../../css/style.css">
%s
</head>
<body>
  <nav class="topnav"><a href="index.html">%s</a></nav>
  <main class="lesson">
    <h1>%s %d%s %s</h1>

%s

%s

    <h2>%s</h2>
    <ul>
%s
    </ul>

    <p>%s<a href="index.html">%s</a>%s</p>
  </main>
%s  <script src="../../js/quiz.js"></script>
</body>
</html>
""" % (lang, ui["lesson"], n, colon, esc(title), ui["course_title"], attr(Ls["desc"][lang]), alternates(path, lang),
       ui["back"], ui["lesson"], n, colon, esc(title), render_blocks(Ls["blocks"], lang, ui, course), render_quiz(Ls["quiz"], lang, ui),
       ui["learned_h"], "\n".join("      <li>%s</li>" % fmt(x[lang]) for x in Ls["learned"]), prev_l, ui["lst"], next_l, runner)

def index_page(lang, course):
    C = COURSES[course]
    ui = C["ui"][lang]
    LESSONS = C["lessons"]
    items = "\n".join('      <li><a href="lesson-%d.html">%s</a></li>' % (i + 1, esc(Ls["title"][lang])) for i, Ls in enumerate(LESSONS))
    tools = ""
    if course == "csharp":
        items += "\n" + "\n".join('      <li><a href="%s">%s</a></li>' % (f, esc(t[lang])) for f, t in REST_TITLES)
        tools = '    <h2>%s</h2>\n    <p><a href="glossary.html">%s</a></p>\n' % (TOOLS_H[lang], GLOSS_LINK[lang])
    soon = '    <p class="soon">%s</p>\n' % ui["soon"] if ui["soon"] else ""
    return """<!DOCTYPE html>
<html lang="%s" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="google" content="notranslate">
  <title>%s</title>
  <meta name="description" content="%s">
  <link rel="stylesheet" href="../../css/style.css">
%s
</head>
<body>
  <nav class="topnav"><a href="../../index.html">%s</a></nav>
  <header>
    <h1>%s</h1>
    <p>%s</p>
  </header>
  <main class="lesson">
    <h2>%s</h2>
    <ol class="lesson-list">
%s
    </ol>
%s%s  </main>
  <script src="../../js/quiz.js"></script>
</body>
</html>
""" % (lang, esc(ui["idx_title"]), attr(ui["idx_desc"]), alternates(course + "/index.html", lang), ui["home"], ui["idx_h1"], ui["idx_p"], ui["unit"], items, soon, tools)


# ======================= C# special pages: bagrut, mistakes, mock exam, glossary =======================
from content_cs_special_i18n import TXT, BAGRUT_Q, BAGRUT_T, MISTAKE_T, MISTAKE_QUIZ_T, EXAM_Q, EXAM_T, GLOSS
from content_cs import BAGRUT_TRACE, BAGRUT_TASKS, OFFICIAL
from content_new import MISTAKES, MISTAKE_QUIZ, GLOSSARY, EXAM_MC, EXAM_TASKS

_gen3 = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "gen3.py"), encoding="utf-8").read()
_css = re.findall(r'css = """(.*?)"""', _gen3, re.S)
MISTAKES_CSS, GLOSSARY_CSS, EXAM_CSS = _css[0], _css[1], _css[2]

def adapt_quiz(he_quiz, tr_quiz, name):
    assert len(he_quiz) == len(tr_quiz), (name, len(he_quiz), len(tr_quiz))
    out = []
    for qi, (hq, tq) in enumerate(zip(he_quiz, tr_quiz), 1):
        row = {}
        for lg in LANGS:
            tup = tq[lg]
            assert len(tup) == 6, (name, qi, lg)
            row[lg] = tuple(expand(tup[j], hq[j], "%s Q%d %s [%d]" % (name, qi, lg, j)) for j in range(6))
        out.append(row)
    return out

def adapt_text(he, tr, name):
    return {lg: expand(tr[lg], he, "%s %s" % (name, lg)) for lg in LANGS}

def quiz_html(qs, lang, heading, count):
    out = ["    <h2>%s</h2>" % heading, '    <div class="quiz" data-count="%d">' % count]
    for q in qs:
        question, right, w1, w2, w3, why = q[lang]
        out.append('      <div class="q" data-answer="0" data-explain="%s">' % attr(why.replace("`", "")))
        out.append("        <p>%s</p>" % fmt(question))
        for a in (right, w1, w2, w3):
            out.append('        <button type="button">%s</button>' % fmt(a))
        out.append('        <p class="fb"></p>\n      </div>')
    out.append('      <p class="quiz-result"></p>\n    </div>')
    return "\n".join(out)

def head(lang, path, title, desc, style=""):
    st = ("  <style>\n%s\n  </style>\n" % style) if style else ""
    return """<!DOCTYPE html>
<html lang="%s" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="google" content="notranslate">
  <title>%s</title>
  <meta name="description" content="%s">
  <link rel="stylesheet" href="../../css/style.css">
%s
%s</head>
<body>
""" % (lang, esc(title), attr(desc), alternates(path, lang), st)

def bagrut_page_i18n(lang):
    t = {k: v[lang] for k, v in TXT["bagrut"].items()}
    qs = adapt_quiz(BAGRUT_TRACE, BAGRUT_Q, "bagrut")
    tasks = []
    for i, ((he_t, sol), tr_t) in enumerate(zip(BAGRUT_TASKS, BAGRUT_T)):
        txt = adapt_text(he_t, tr_t, "bagrut task %d" % i)[lang]
        tasks.append('    <h3>%s %d</h3>\n    <p>%s</p>\n    <details>\n      <summary>%s</summary>\n      <pre dir="ltr"><code>%s</code></pre>\n    </details>' % (t["task"], i + 1, fmt(txt), t["sol"], esc(sol)))
    links = "\n".join('      <li><a href="%s" target="_blank" rel="noopener">%s</a></li>' % (u, esc(t["off_li"].replace("{y}", y))) for y, u in OFFICIAL)
    return head(lang, "csharp/bagrut.html", t["title"], t["desc"]) + """  <nav class="topnav"><a href="index.html">%s</a></nav>
  <main class="lesson">
    <h1>%s</h1>

    <p>%s</p>

    <h2>%s</h2>
    <ul>
      <li>%s</li>
      <li>%s</li>
    </ul>

%s

    <h2>%s</h2>
    <p>%s</p>
%s

    <h2>%s</h2>
    <p>%s</p>
    <ul>
%s
    </ul>

    <p><a href="lesson-8.html">%s</a> | <a href="index.html">%s</a> | <a href="mistakes.html">%s</a></p>
  </main>
  <script src="../../js/quiz.js"></script>
</body>
</html>
""" % (PAGE_UI_CS[lang]["back"], t["h1"], fmt(t["intro"]), t["two"], fmt(t["li1"]), fmt(t["li2"]),
       quiz_html(qs, lang, t["trace"], 5), t["tasks_h"], fmt(t["tasks_p"]), "\n".join(tasks), t["off_h"], fmt(t["off_p"]), links,
       t["prev"], t["lst"], t["nxt"])

def mistakes_page_i18n(lang):
    t = {k: v[lang] for k, v in TXT["mistakes"].items()}
    items = []
    for i, (he, tr) in enumerate(zip(MISTAKES, MISTAKE_T)):
        title = adapt_text(he[0], tr[0], "mistake %d title" % i)[lang]
        intro = adapt_text(he[1], tr[1], "mistake %d intro" % i)[lang]
        what = adapt_text(he[3], tr[2], "mistake %d what" % i)[lang]
        items.append('    <section class="m">\n      <h3>%d. %s</h3>\n      <p>%s</p>\n      <p class="lbl bad">%s</p>\n      <pre dir="ltr"><code>%s</code></pre>\n      <p><strong>%s</strong> %s</p>\n      <p class="lbl good">%s</p>\n      <pre dir="ltr"><code>%s</code></pre>\n    </section>'
                     % (i + 1, fmt(title), fmt(intro), t["bad"], esc(he[2]), t["happens"], fmt(what), t["good"], esc(he[4])))
    qs = adapt_quiz(MISTAKE_QUIZ, MISTAKE_QUIZ_T, "mistake quiz")
    return head(lang, "csharp/mistakes.html", t["title"], t["desc"], MISTAKES_CSS) + """  <nav class="topnav"><a href="index.html">%s</a></nav>
  <main class="lesson">
    <h1>%s</h1>
    <p>%s</p>
%s

%s

    <p><a href="bagrut.html">%s</a> | <a href="index.html">%s</a> | <a href="mock-exam-1.html">%s</a></p>
  </main>
  <script src="../../js/quiz.js"></script>
</body>
</html>
""" % (PAGE_UI_CS[lang]["back"], t["h1"], fmt(t["intro"]), "\n".join(items), quiz_html(qs, lang, t["quiz_h"], 3), t["prev"], t["lst"], t["nxt"])

def exam_page_i18n(lang):
    t = {k: v[lang] for k, v in TXT["exam"].items()}
    qs = adapt_quiz(EXAM_MC, EXAM_Q, "exam")
    mc = []
    for q in qs:
        question, right, w1, w2, w3, why = q[lang]
        mc.append('      <div class="eq" data-answer="0" data-explain="%s">\n        <p>%s</p>\n%s\n        <p class="fb"></p>\n      </div>'
                  % (attr(why.replace("`", "")), fmt(question), "\n".join('        <button type="button">%s</button>' % fmt(a) for a in (right, w1, w2, w3))))
    tasks = []
    for i, ((he_t, sol), tr_t) in enumerate(zip(EXAM_TASKS, EXAM_T)):
        txt = adapt_text(he_t, tr_t, "exam task %d" % i)[lang]
        tasks.append('      <div class="etask">\n        <p><strong>%s %d.</strong> %s</p>\n        <textarea spellcheck="false" placeholder="%s"></textarea>\n        <div class="sol">\n          <p><strong>%s</strong></p>\n          <pre dir="ltr"><code>%s</code></pre>\n          <label><input type="checkbox"> %s</label>\n        </div>\n      </div>' % (t["task"], i + 1, fmt(txt), attr(t["ph"]), t["sol"], esc(sol), t["chk"]))
    intro = t["intro"].replace("{mc}", str(len(EXAM_MC))).replace("{tasks}", str(len(EXAM_TASKS)))
    return head(lang, "csharp/mock-exam-1.html", t["title"], t["desc"], EXAM_CSS) + """  <nav class="topnav"><a href="index.html">%s</a></nav>
  <main class="lesson" id="exam">
    <h1>%s</h1>
    <p>%s</p>
    <p><small>%s</small></p>
    <button id="exam-start" type="button">%s</button>
    <div id="exam-timer"></div>
    <div id="exam-body">
      <h2>%s</h2>
%s
      <h2>%s</h2>
%s
      <button id="exam-finish" type="button">%s</button>
    </div>
    <div id="exam-result"></div>
    <p><a href="mistakes.html">%s</a> | <a href="index.html">%s</a></p>
  </main>
  <script src="../../js/quiz.js"></script>
  <script src="../../js/exam.js"></script>
</body>
</html>
""" % (PAGE_UI_CS[lang]["back"], t["h1"], fmt(intro), t["note"], t["start"], t["part_a"], "\n".join(mc), t["part_b"], "\n".join(tasks), t["finish"], t["prev"], t["lst"])

def glossary_page_i18n(lang):
    t = {k: v[lang] for k, v in TXT["glossary"].items()}
    assert len(GLOSSARY) == len(GLOSS)
    rows = []
    for (he_t, he_d, ex), (tt, td) in zip(GLOSSARY, GLOSS):
        rows.append((tt[lang], td[lang], ex))
    rows.sort(key=lambda r: r[0].casefold())
    items = []
    for term, d, ex in rows:
        exh = ('\n      <pre dir="ltr"><code>%s</code></pre>' % esc(ex)) if ex else ""
        items.append('    <div class="term">\n      <h3>%s</h3>\n      <p>%s</p>%s\n    </div>' % (fmt(term), fmt(d), exh))
    return head(lang, "csharp/glossary.html", t["title"], t["desc"], GLOSSARY_CSS) + """  <nav class="topnav"><a href="index.html">%s</a></nav>
  <main class="lesson">
    <h1>%s</h1>
    <p>%s</p>
    <input id="gsearch" type="search" placeholder="%s">
    <p id="gnone" style="display:none">%s</p>
%s
    <p><a href="index.html">%s</a></p>
  </main>
  <script src="../../js/quiz.js"></script>
  <script>
    (function () {
      var box = document.getElementById('gsearch');
      var terms = document.querySelectorAll('.term');
      var none = document.getElementById('gnone');
      box.addEventListener('input', function () {
        var q = box.value.trim().toLowerCase();
        var shown = 0;
        Array.prototype.forEach.call(terms, function (t) {
          var ok = !q || t.textContent.toLowerCase().indexOf(q) !== -1;
          t.style.display = ok ? '' : 'none';
          if (ok) shown++;
        });
        none.style.display = shown ? 'none' : '';
      });
    })();
  </script>
</body>
</html>
""" % (PAGE_UI_CS[lang]["back"], t["h1"], fmt(t["intro"]), attr(t["search"]), t["none"], "\n".join(items), t["lst"])

TOOLS_H = L("Tools", "Инструменты", "Outils")
GLOSS_LINK = L("📖 Programming glossary in plain language", "📖 Глоссарий программирования простыми словами", "📖 Glossaire de programmation en langage simple")

def main():
    files, manifest = {}, {lang: [] for lang in LANGS}
    for course, C in COURSES.items():
        for Ls in C["lessons"]:
            assert len(Ls["quiz"]) == 12, (course, len(Ls["quiz"]))
            for q in Ls["quiz"]:
                for lg in LANGS:
                    assert len(q[lg]) == 6, q[lg][0]
        for lang in LANGS:
            files["%s/%s/index.html" % (lang, course)] = index_page(lang, course)
            manifest[lang].append("%s/index.html" % course)
            for n in range(1, len(C["lessons"]) + 1):
                files["%s/%s/lesson-%d.html" % (lang, course, n)] = lesson_page(lang, course, n)
                manifest[lang].append("%s/lesson-%d.html" % (course, n))
    for lang in LANGS:
        files["%s/csharp/bagrut.html" % lang] = bagrut_page_i18n(lang)
        files["%s/csharp/mistakes.html" % lang] = mistakes_page_i18n(lang)
        files["%s/csharp/mock-exam-1.html" % lang] = exam_page_i18n(lang)
        files["%s/csharp/glossary.html" % lang] = glossary_page_i18n(lang)
        manifest[lang] += ["csharp/bagrut.html", "csharp/mistakes.html", "csharp/mock-exam-1.html", "csharp/glossary.html"]
    return files, manifest

if __name__ == "__main__":
    files, manifest = main()
    print(len(files), "translated pages;", json.dumps(manifest["ru"]))
