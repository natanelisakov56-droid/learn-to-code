import os, zipfile, sys
import gen
from gen import esc, fmt, attr, render_quiz, BASE
from content_new import MISTAKES, MISTAKE_QUIZ, GLOSSARY, EXAM_MC, EXAM_TASKS

HEAD = """<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>%(title)s</title>
  <meta name="description" content="%(desc)s">
  <link rel="stylesheet" href="../css/style.css">
%(style)s</head>
<body>
"""

def page(title, desc, style, body):
    st = ("  <style>\n%s\n  </style>\n" % style) if style else ""
    return HEAD % dict(title=esc(title), desc=attr(desc), style=st) + body + "</body>\n</html>\n"

# ---------- mistakes ----------
def mistakes_page():
    css = """.m { background:#fff; border-radius:14px; padding:6px 20px 18px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin:22px 0; }
.m h3 { color:#1e40af; margin:14px 0 6px; }
.lbl { font-weight:bold; margin:12px 0 4px; }
.lbl.bad { color:#b91c1c; } .lbl.good { color:#15803d; }
.m pre { margin:0 0 6px; }"""
    items = []
    for i, (t, intro, bad, what, good) in enumerate(MISTAKES):
        items.append('    <section class="m">\n      <h3>%d. %s</h3>\n      <p>%s</p>\n      <p class="lbl bad">❌ קוד שגוי</p>\n      <pre dir="ltr"><code>%s</code></pre>\n      <p><strong>מה קורה:</strong> %s</p>\n      <p class="lbl good">✅ תיקון</p>\n      <pre dir="ltr"><code>%s</code></pre>\n    </section>'
                     % (i + 1, fmt(t), fmt(intro), esc(bad), fmt(what), esc(good)))
    body = """  <nav class="topnav"><a href="index.html">← חזרה לקורס C#</a></nav>
  <main class="lesson">
    <h1>טעויות נפוצות ב-C#</h1>
    <p>אלה הטעויות שמתחילים עושים הכי הרבה. לכל טעות יש קוד שגוי, הסבר מה קורה, והתיקון. מי שמכיר אותן חוסך לעצמו הרבה זמן בכתיבת קוד, וגם במבחנים.</p>
%s

%s

    <p><a href="bagrut.html">← שלב קודם</a> | <a href="index.html">רשימת השיעורים</a> | <a href="mock-exam-1.html">שלב הבא →</a></p>
  </main>
  <script src="../js/quiz.js"></script>
""" % ("\n".join(items), render_quiz(MISTAKE_QUIZ, 3).replace("<h2>בוחן קצר</h2>", "<h2>מצאו את הטעות</h2>"))
    return page("טעויות נפוצות ב-C# ואיך מתקנים אותן | קורס C# למתחילים",
                "עשר טעויות נפוצות ב-C# שמתחילים עושים: קוד שגוי, הסבר מה קורה ואיך מתקנים, עם בוחן מצאו את הטעות.", css, body)

# ---------- glossary ----------
def glossary_page():
    css = """.term { background:#fff; border-radius:12px; padding:4px 18px 14px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin:14px 0; }
.term h3 { color:#1e40af; margin:12px 0 4px; }
.term p { margin:4px 0; }
.term pre { margin:8px 0 0; }
#gsearch { width:100%; font-size:1.1rem; padding:12px 14px; border-radius:10px; border:2px solid #cbd5e1; font-family:inherit; margin:8px 0 12px; box-sizing:border-box; }"""
    items = []
    for t, d, ex in GLOSSARY:
        exh = ('\n      <pre dir="ltr"><code>%s</code></pre>' % esc(ex)) if ex else ""
        items.append('    <div class="term">\n      <h3>%s</h3>\n      <p>%s</p>%s\n    </div>' % (fmt(t), fmt(d), exh))
    body = """  <nav class="topnav"><a href="index.html">← חזרה לקורס C#</a></nav>
  <main class="lesson">
    <h1>מילון מושגים בעברית פשוטה</h1>
    <p>כל מושג בהסבר של שורה או שתיים, עם דוגמה. אפשר לחפש מושג בתיבה.</p>
    <input id="gsearch" type="search" placeholder="חפשו מושג, למשל: לולאה">
    <p id="gnone" style="display:none">לא נמצא מושג כזה.</p>
%s
    <p><a href="index.html">רשימת השיעורים</a></p>
  </main>
  <script src="../js/quiz.js"></script>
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
""" % "\n".join(items)
    return page("מילון מושגים בתכנות בעברית פשוטה: משתנה, לולאה, מערך, מחלקה | לומדים לתכנת",
                "מילון מושגים בעברית פשוטה למתחילים בתכנות: משתנה, לולאה, פונקציה, מערך, מחלקה ועוד, עם הסבר קצר ודוגמה לכל מושג.", css, body)

# ---------- mock exam ----------
def exam_page():
    css = """.low { color:#b91c1c; }
#exam-timer { position:sticky; top:0; background:#1e3a8a; color:#fff; padding:10px 16px; border-radius:10px; font-weight:bold; text-align:center; z-index:5; margin:12px 0; display:none; }
#exam-timer.low { background:#b91c1c; color:#fff; }
#exam-body { display:none; }
#exam-start, #exam-finish { background:#2563eb; color:#fff; border:none; border-radius:10px; padding:14px 28px; font-size:1.1rem; font-weight:bold; cursor:pointer; font-family:inherit; }
.eq, .etask { background:#fff; border-radius:12px; padding:14px 18px; box-shadow:0 2px 8px rgba(0,0,0,.08); margin:16px 0; }
.eq > p:first-child { font-weight:bold; margin:0 0 8px; }
.eq button { display:block; width:100%; text-align:right; background:#f1f5f9; border:2px solid transparent; border-radius:8px; padding:10px 14px; margin:6px 0; font-size:1rem; cursor:pointer; font-family:inherit; }
.eq button.picked { border-color:#2563eb; background:#dbeafe; }
.eq button.right { background:#dcfce7; border-color:#16a34a; }
.eq button.wrong { background:#fee2e2; border-color:#dc2626; }
.eq button code { direction:ltr; unicode-bidi:embed; font-family:Consolas,monospace; }
.fb.ok { color:#15803d; } .fb.bad { color:#b91c1c; }
.etask textarea { width:100%; min-height:160px; direction:ltr; text-align:left; font-family:Consolas,monospace; font-size:1rem; border-radius:8px; border:2px solid #cbd5e1; padding:10px; box-sizing:border-box; }
.sol { display:none; margin-top:10px; }
#exam-result { display:none; background:#fff; border:3px solid #2563eb; border-radius:12px; padding:16px 20px; margin:20px 0; line-height:1.8; }"""
    mc = []
    for q, r, w1, w2, w3, why in EXAM_MC:
        mc.append('      <div class="eq" data-answer="0" data-explain="%s">\n        <p>%s</p>\n%s\n        <p class="fb"></p>\n      </div>'
                  % (attr(why), fmt(q), "\n".join('        <button type="button">%s</button>' % fmt(a) for a in (r, w1, w2, w3))))
    tasks = []
    for i, (t, sol) in enumerate(EXAM_TASKS):
        tasks.append('      <div class="etask">\n        <p><strong>משימת כתיבה %d.</strong> %s</p>\n        <textarea spellcheck="false" placeholder="כתבו כאן את הפתרון"></textarea>\n        <div class="sol">\n          <p><strong>פתרון לדוגמה:</strong></p>\n          <pre dir="ltr"><code>%s</code></pre>\n          <label><input type="checkbox"> הפתרון שלי נכון (בדיקה עצמית, 25 נקודות)</label>\n        </div>\n      </div>' % (i + 1, fmt(t), esc(sol)))
    body = """  <nav class="topnav"><a href="index.html">← חזרה לקורס C#</a></nav>
  <main class="lesson" id="exam">
    <h1>מבחן מדומה 1 (עם טיימר)</h1>
    <p>זהו מבחן תרגול <strong>מקורי</strong> שנכתב בסגנון בגרות. הוא כולל %d שאלות סגורות ו-%d משימות כתיבה, ואורכו 60 דקות. אחרי הלחיצה על "התחילו" הטיימר מתחיל לרוץ, ובסיום אתם מקבלים ציון תרגול. המשימות הפתוחות נבדקות בבדיקה עצמית מול פתרון לדוגמה.</p>
    <p><small>הציון הוא ציון תרגול בלבד ואינו מנבא את ציון הבגרות.</small></p>
    <button id="exam-start" type="button">▶ התחילו את המבחן</button>
    <div id="exam-timer"></div>
    <div id="exam-body">
      <h2>חלק א: שאלות סגורות (5 נקודות כל אחת)</h2>
%s
      <h2>חלק ב: משימות כתיבה (25 נקודות כל אחת)</h2>
%s
      <button id="exam-finish" type="button">סיום המבחן</button>
    </div>
    <div id="exam-result"></div>
    <p><a href="mistakes.html">← שלב קודם</a> | <a href="index.html">רשימת השיעורים</a></p>
  </main>
  <script src="../js/quiz.js"></script>
  <script src="../js/exam.js"></script>
""" % (len(EXAM_MC), len(EXAM_TASKS), "\n".join(mc), "\n".join(tasks))
    return page("מבחן מדומה 1 ב-C# עם טיימר | קורס C# למתחילים",
                "מבחן תרגול מקורי בסגנון בגרות ב-C# עם טיימר של 60 דקות, שאלות סגורות ומשימות כתיבה, וציון תרגול בסוף.", css, body)

# ---------- python index (regenerated, with progress script) ----------
def python_index():
    items = "\n".join('      <li><a href="lesson-%d.html">%s</a></li>' % (i + 1, esc(t)) for i, t in enumerate(["מה זה תכנות ומה זו תוכנית?", "משתנים", "קלט מהמשתמש"]))
    return """<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>קורס פייתון למתחילים מאפס | לומדים לתכנת</title>
  <meta name="description" content="קורס פייתון חינמי בעברית למתחילים לגמרי. שיעורים קצרים עם דוגמאות, תרגילים ופתרונות.">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  <nav class="topnav"><a href="../index.html">← דף הבית</a></nav>
  <header>
    <h1>קורס פייתון למתחילים</h1>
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
""" % items

def main():
    from content import C_LESSONS, CPP_LESSONS
    files = {
        "csharp/mistakes.html": mistakes_page(),
        "csharp/glossary.html": glossary_page(),
        "csharp/mock-exam-1.html": exam_page(),
        "csharp/index.html": gen.cs_index(),
        "c/index.html": gen.index_page("c", "שפת C", C_LESSONS),
        "cpp/index.html": gen.index_page("cpp", "C++", CPP_LESSONS),
        "python/index.html": python_index(),
        "js/quiz.js": open("/home/claude/build/js/quiz.js", encoding="utf-8").read(),
        "js/site.js": open("/home/claude/build/js/site.js", encoding="utf-8").read(),
        "js/exam.js": open("/home/claude/build/js_exam.js", encoding="utf-8").read(),
    }
    urls = [BASE, BASE + "python/index.html", BASE + "python/lesson-1.html", BASE + "python/lesson-2.html", BASE + "python/lesson-3.html",
            BASE + "csharp/index.html"] + [BASE + "csharp/lesson-%d.html" % i for i in range(1, 9)] + \
           [BASE + "csharp/" + n for n in ("bagrut.html", "mistakes.html", "mock-exam-1.html", "glossary.html")]
    for lang, lessons in (("c", C_LESSONS), ("cpp", CPP_LESSONS)):
        urls.append(BASE + lang + "/index.html")
        urls += [BASE + "%s/lesson-%d.html" % (lang, i + 1) for i in range(len(lessons))]
    files["sitemap.xml"] = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                            + "".join("  <url><loc>%s</loc></url>\n" % u for u in urls) + "</urlset>\n")
    zp = "/mnt/user-data/outputs/lessons-update-3.zip"
    with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
        for path, data in files.items():
            z.writestr(path, data.encode("utf-8"))
    print("wrote", zp, sorted(files))

main()
