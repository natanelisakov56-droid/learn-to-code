import html, os, re, subprocess, sys, zipfile, tempfile

BASE = "https://natanelisakov56-droid.github.io/learn-to-code/"

def esc(s):
    return html.escape(s, quote=False)

def fmt(s):
    """escape html, then turn `x` into <code>x</code>, **x** into bold, [dotnetfiddle.net] into a link"""
    t = esc(s)
    t = re.sub(r"`([^`]+)`", lambda m: "<code>" + m.group(1) + "</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", lambda m: "<strong>" + m.group(1) + "</strong>", t)
    t = t.replace("[onlinegdb.com]", '<a href="https://www.onlinegdb.com" target="_blank" rel="noopener">onlinegdb.com</a>')
    t = t.replace("[dotnetfiddle.net]", '<a href="https://dotnetfiddle.net" target="_blank" rel="noopener">dotnetfiddle.net</a>')
    return t

def attr(s):
    return html.escape(s, quote=True)

# ---------- blocks ----------
def render_blocks(blocks, lang, checks):
    out = []
    for b in blocks:
        k = b[0]
        if k == "h":
            out.append("    <h2>%s</h2>" % fmt(b[1]))
        elif k == "p":
            out.append("    <p>%s</p>" % fmt(b[1]))
        elif k == "ul":
            out.append("    <ul>\n" + "\n".join("      <li>%s</li>" % fmt(x) for x in b[1]) + "\n    </ul>")
        elif k == "code":
            out.append('    <pre dir="ltr"><code>%s</code></pre>' % esc(b[1].strip("\n")))
        elif k == "prog":
            _, src, stdin, actual, shown = b
            checks.append((lang, src, stdin, actual))
            out.append('    <pre dir="ltr"><code>%s</code></pre>' % esc(src.strip("\n")))
            out.append("    <p>%s</p>" % ("כשמריצים את התוכנית, על המסך מופיע:" if not stdin else "דוגמה לריצה (את המספרים מקלידים בעצמכם):"))
            out.append('    <pre dir="ltr"><code>%s</code></pre>' % esc((shown or actual).strip("\n")))
        elif k == "run":
            out.append(RUN_FULL[lang] if b[1] == "full" else RUN_SHORT[lang])
        elif k == "exc":
            out.append("    <h2>תרגיל</h2>")
            out.append("    <p>%s</p>" % fmt(b[1]))
            out.append('    <details>\n      <summary>הצג פתרון</summary>\n      <pre dir="ltr"><code>%s</code></pre>\n    </details>' % esc(b[2].strip("\n")))
        elif k == "ex":
            _, text, src, stdin, actual = b
            checks.append((lang, src, stdin, actual))
            out.append("    <h2>תרגיל</h2>")
            out.append("    <p>%s</p>" % fmt(text))
            out.append('    <details>\n      <summary>הצג פתרון</summary>\n      <pre dir="ltr"><code>%s</code></pre>\n    </details>' % esc(src.strip("\n")))
    return "\n".join(out)

GDB = {"c": "https://www.onlinegdb.com/online_c_compiler", "cpp": "https://www.onlinegdb.com/online_c++_compiler"}
RUN_FULL = {
    l: """    <h2>איך מריצים את הקוד?</h2>
    <p>אפשר להריץ קוד %s בלי להתקין כלום, בכלי חינמי ברשת:</p>
    <ol>
      <li>נכנסים לאתר <a href="%s" target="_blank" rel="noopener">onlinegdb.com</a> (אתר חיצוני, לא שלנו).</li>
      <li>בתיבה כבר יש תוכנית מוכנה. מוחקים אותה ומדביקים במקומה את התוכנית המלאה שלמעלה.</li>
      <li>לוחצים על הכפתור <strong>Run</strong> (חץ ירוק).</li>
      <li>התוצאה מופיעה למטה.</li>
    </ol>""" % (("C" if l == "c" else "C++"), GDB[l])
    for l in ("c", "cpp")
}
RUN_SHORT = {
    l: """    <h2>איך מריצים?</h2>
    <p>כמו בשיעור הראשון, ב-<a href="%s" target="_blank" rel="noopener">onlinegdb.com</a>: מדביקים את התוכנית המלאה ולוחצים <strong>Run</strong>. כשהתוכנית מבקשת קלט, מקלידים את התשובה בחלון התוצאות שלמטה ולוחצים Enter.</p>""" % GDB[l]
    for l in ("c", "cpp")
}

# ---------- quiz ----------
def render_quiz(qs, count=3):
    out = ['    <h2>בוחן קצר</h2>', '    <div class="quiz" data-count="%d">' % count]
    for q in qs:
        question, right, w1, w2, w3, why = q
        out.append('      <div class="q" data-answer="0" data-explain="%s">' % attr(why))
        out.append("        <p>%s</p>" % fmt(question))
        for a in (right, w1, w2, w3):
            out.append('        <button type="button">%s</button>' % fmt(a))
        out.append('        <p class="fb"></p>')
        out.append("      </div>")
    out.append('      <p class="quiz-result"></p>')
    out.append("    </div>")
    return "\n".join(out)

# ---------- page ----------
def lesson_page(lang, course_name, n, total, lessons, L, checks):
    title, desc, blocks, quiz, learned = L["title"], L["desc"], L["blocks"], L["quiz"], L["learned"]
    assert len(quiz) >= 11, (lang, n, len(quiz))
    prev_l = '<a href="lesson-%d.html">← שיעור קודם</a> | ' % (n - 1) if n > 1 else ""
    next_l = ' | <a href="lesson-%d.html">שיעור הבא →</a>' % (n + 1) if n < total else ""
    body = render_blocks(blocks, lang, checks)
    return """<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>שיעור %d: %s | קורס %s למתחילים</title>
  <meta name="description" content="%s">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  <nav class="topnav"><a href="index.html">← חזרה לקורס %s</a></nav>
  <main class="lesson">
    <h1>שיעור %d: %s</h1>

%s

%s

    <h2>מה למדנו?</h2>
    <ul>
%s
    </ul>

    <p>%s<a href="index.html">רשימת השיעורים</a>%s</p>
  </main>
  <script src="../js/quiz.js"></script>
</body>
</html>
""" % (n, esc(title), course_name, attr(desc), course_name, n, esc(title), body, render_quiz(quiz),
       "\n".join("      <li>%s</li>" % fmt(x) for x in learned), prev_l, next_l)

def index_page(lang, course_name, lessons):
    items = "\n".join('      <li><a href="lesson-%d.html">%s</a></li>' % (i + 1, esc(L["title"])) for i, L in enumerate(lessons))
    return """<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>קורס %s למתחילים מאפס | לומדים לתכנת</title>
  <meta name="description" content="קורס %s חינמי בעברית למתחילים לגמרי. שיעורים קצרים עם דוגמאות, תרגילים, בחנים ופתרונות.">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  <nav class="topnav"><a href="../index.html">← דף הבית</a></nav>
  <header>
    <h1>קורס %s למתחילים</h1>
    <p>שיעור אחרי שיעור, בקצב שלך. לא צריך שום ידע קודם.</p>
  </header>
  <main class="lesson">
    <h2>יחידה 1: ההתחלה</h2>
    <ol class="lesson-list">
%s
    </ol>
    <p class="soon">עוד שיעורים בקרוב...</p>
  </main>
  <script src="../js/quiz.js"></script>
</body>
</html>
""" % (course_name, course_name, course_name, items)

# ---------- verification ----------
def verify(checks):
    bad = 0
    d = tempfile.mkdtemp()
    for i, (lang, src, stdin, actual) in enumerate(checks):
        f = os.path.join(d, "t%d.%s" % (i, "c" if lang == "c" else "cpp"))
        exe = f + ".out"
        open(f, "w").write(src)
        cc = ["gcc", "-std=c11", "-Wall", "-Wextra", f, "-o", exe] if lang == "c" else ["g++", "-std=c++17", "-Wall", "-Wextra", f, "-o", exe]
        r = subprocess.run(cc, capture_output=True, text=True)
        if r.returncode != 0 or r.stderr.strip():
            print("COMPILE ISSUE", lang, i, r.stderr[:400]); bad += 1
            if r.returncode != 0:
                continue
        r = subprocess.run([exe], input=stdin or "", capture_output=True, text=True, timeout=5)
        if r.stdout != actual:
            print("OUTPUT MISMATCH", lang, i, repr(r.stdout), "!=", repr(actual)); bad += 1
    print("checked %d programs, problems: %d" % (len(checks), bad))
    return bad

# ---------- C# extra pages ----------
CS_TITLES = ["התוכנית הראשונה ב-C#", "משתנים", "קלט מהמשתמש", "תנאים", "לולאות", "מערכים", "פעולות (methods)", "מחלקות ועצמים"]

def cs_index():
    items = "\n".join('      <li><a href="lesson-%d.html">%s</a></li>' % (i + 1, esc(t)) for i, t in enumerate(CS_TITLES))
    items += '\n      <li><a href="bagrut.html">תרגול בסגנון בגרות</a></li>'
    items += '\n      <li><a href="mistakes.html">טעויות נפוצות ב-C#</a></li>'
    items += '\n      <li><a href="mock-exam-1.html">מבחן מדומה 1 (עם טיימר)</a></li>'
    return """<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>קורס C# (סי שארפ) למתחילים מאפס | לומדים לתכנת</title>
  <meta name="description" content="קורס C# חינמי בעברית למתחילים לגמרי, עם בחנים, תרגילים ותרגול בסגנון בגרות במדעי המחשב.">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  <nav class="topnav"><a href="../index.html">← דף הבית</a></nav>
  <header>
    <h1>קורס C# למתחילים</h1>
    <p>שיעור אחרי שיעור, בקצב שלך. לא צריך שום ידע קודם.</p>
  </header>
  <main class="lesson">
    <h2>השיעורים</h2>
    <ol class="lesson-list">
%s
    </ol>
    <h2>עזרים</h2>
    <p><a href="glossary.html">📖 מילון מושגים בעברית פשוטה</a></p>
  </main>
  <script src="../js/quiz.js"></script>
</body>
</html>
""" % items

def bagrut_page():
    from content import BAGRUT_TRACE, BAGRUT_TASKS, OFFICIAL
    qs = BAGRUT_TRACE
    quiz = render_quiz(qs, 5).replace("<h2>בוחן קצר</h2>", "<h2>שאלות מעקב: מה יודפס?</h2>")
    tasks = []
    for i, (t, sol) in enumerate(BAGRUT_TASKS):
        tasks.append('    <h3>משימה %d</h3>\n    <p>%s</p>\n    <details>\n      <summary>הצג פתרון לדוגמה</summary>\n      <pre dir="ltr"><code>%s</code></pre>\n    </details>' % (i + 1, fmt(t), esc(sol)))
    links = "\n".join('      <li><a href="%s" target="_blank" rel="noopener">מבחן מדעי המחשב, שנת %s (קובץ PDF של משרד החינוך)</a></li>' % (u, y) for y, u in OFFICIAL)
    return """<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>תרגול בסגנון בגרות ב-C# | קורס C# למתחילים</title>
  <meta name="description" content="תרגול בסגנון בגרות במדעי המחשב ב-C#: שאלות מעקב אחרי קוד, משימות כתיבה עם פתרונות, וקישורים למבחנים הרשמיים של משרד החינוך.">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  <nav class="topnav"><a href="index.html">← חזרה לקורס C#</a></nav>
  <main class="lesson">
    <h1>תרגול בסגנון בגרות</h1>

    <p>העמוד הזה מיועד לתרגול אחרי שסיימתם את שיעורים 1 עד 8. השאלות כאן <strong>מקוריות</strong> ונכתבו בסגנון של שאלות בגרות (מעקב אחרי קוד, כתיבת קטעי קוד, פעולות ומחלקות). הן <strong>אינן</strong> שאלות מהמבחנים הרשמיים עצמם. קישורים למבחנים הרשמיים של משרד החינוך מופיעים בסוף העמוד.</p>

    <h2>שני דברים שכדאי להכיר לפני כן</h2>
    <ul>
      <li>הסימן <code>%%</code> נותן את <strong>שארית החילוק</strong>. למשל <code>7 %% 3</code> שווה 1, ו-<code>8 %% 2</code> שווה 0. מספר זוגי מתחלק ב-2 בלי שארית.</li>
      <li>חילוק בין שני מספרים שלמים נותן מספר שלם, והשארית נזרקת. למשל <code>7 / 2</code> שווה 3.</li>
    </ul>

%s

    <h2>משימות כתיבה</h2>
    <p>נסו לכתוב את הפתרון בעצמכם ב-<a href="https://dotnetfiddle.net" target="_blank" rel="noopener">dotnetfiddle.net</a> לפני שפותחים את הפתרון. יש כמה דרכים נכונות לפתור כל משימה.</p>
%s

    <h2>המבחנים הרשמיים של משרד החינוך</h2>
    <p>כדי לתרגל על מבחנים אמיתיים, אפשר לפתוח את הקבצים שמפרסם משרד החינוך. שימו לב שבמבחנים אפשר לענות בשפה אחת, Java או C#, ולבדוק באתר המשרד מה הדרישות העדכניות.</p>
    <ul>
%s
    </ul>

    <p><a href="lesson-8.html">← שיעור קודם</a> | <a href="index.html">רשימת השיעורים</a></p>
  </main>
  <script src="../js/quiz.js"></script>
</body>
</html>
""" % (quiz, "\n".join(tasks), links)

# ---------- main ----------
def main():
    from content import C_LESSONS, CPP_LESSONS, CS_LESSONS
    checks = []
    files = {}
    for lang, name, lessons in (("c", "שפת C", C_LESSONS), ("cpp", "C++", CPP_LESSONS)):
        total = len(lessons)
        files["%s/index.html" % lang] = index_page(lang, name, lessons)
        for i, L in enumerate(lessons):
            files["%s/lesson-%d.html" % (lang, i + 1)] = lesson_page(lang, name, i + 1, total, lessons, L, checks)
    files["csharp/index.html"] = cs_index()
    for n in (6, 7, 8):
        files["csharp/lesson-%d.html" % n] = lesson_page("cs", "C#", n, 8, None, CS_LESSONS[n], checks)
    files["csharp/bagrut.html"] = bagrut_page()
    files["js/quiz.js"] = open("/home/claude/build/js/quiz.js", encoding="utf-8").read()
    bad = verify(checks)
    if bad:
        sys.exit(1)
    urls = [BASE,
            BASE + "python/index.html", BASE + "python/lesson-1.html", BASE + "python/lesson-2.html", BASE + "python/lesson-3.html",
            BASE + "csharp/index.html"] + [BASE + "csharp/lesson-%d.html" % i for i in range(1, 9)] + [BASE + "csharp/bagrut.html"]
    for lang, lessons in (("c", C_LESSONS), ("cpp", CPP_LESSONS)):
        urls.append(BASE + lang + "/index.html")
        urls += [BASE + "%s/lesson-%d.html" % (lang, i + 1) for i in range(len(lessons))]
    files["sitemap.xml"] = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                            + "".join("  <url><loc>%s</loc></url>\n" % u for u in urls) + "</urlset>\n")
    os.makedirs("/mnt/user-data/outputs", exist_ok=True)
    zp = "/mnt/user-data/outputs/lessons-update-2.zip"
    with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
        for path, data in files.items():
            z.writestr(path, data.encode("utf-8"))
    print("wrote", zp, len(files), "files")

if __name__ == "__main__":
    main()
