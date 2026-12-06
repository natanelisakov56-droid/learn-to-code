import os, sys, zipfile, json
from gen import fmt, esc, attr, BASE
from content_py_i18n import PAGE_UI, LESSONS, L
from content_cs_i18n import PAGE_UI_CS, LESSONS_CS, REST_TITLES

COURSES = {
    "python": dict(ui=PAGE_UI, lessons=LESSONS, runner=True),
    "csharp": dict(ui=PAGE_UI_CS, lessons=LESSONS_CS, runner=False),
}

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

def render_blocks(blocks, lang, ui):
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
        out.append('      <div class="q" data-answer="0" data-explain="%s">' % attr(why))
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
       ui["back"], ui["lesson"], n, colon, esc(title), render_blocks(Ls["blocks"], lang, ui), render_quiz(Ls["quiz"], lang, ui),
       ui["learned_h"], "\n".join("      <li>%s</li>" % fmt(x[lang]) for x in Ls["learned"]), prev_l, ui["lst"], next_l, runner)

def index_page(lang, course):
    C = COURSES[course]
    ui = C["ui"][lang]
    LESSONS = C["lessons"]
    items = "\n".join('      <li><a href="lesson-%d.html">%s</a></li>' % (i + 1, esc(Ls["title"][lang])) for i, Ls in enumerate(LESSONS))
    if course == "csharp":
        # lessons that are not translated yet open the Hebrew page
        items += "\n" + "\n".join('      <li><a href="../../csharp/%s">%s <small style="opacity:.65;margin-inline-start:8px">(%s)</small></a></li>' % (f, esc(t[lang]), ui["heb"]) for f, t in REST_TITLES)
    soon = '    <p class="soon">%s</p>\n' % ui["soon"] if ui["soon"] else ""
    return """<!DOCTYPE html>
<html lang="%s" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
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
%s  </main>
  <script src="../../js/quiz.js"></script>
</body>
</html>
""" % (lang, esc(ui["idx_title"]), attr(ui["idx_desc"]), alternates(course + "/index.html", lang), ui["home"], ui["idx_h1"], ui["idx_p"], ui["unit"], items, soon)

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
    return files, manifest

if __name__ == "__main__":
    files, manifest = main()
    print(len(files), "translated pages;", json.dumps(manifest["ru"]))
