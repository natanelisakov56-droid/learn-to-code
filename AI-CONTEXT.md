# Project context for an AI assistant (read this first)

הקובץ הזה נועד לבינה מלאכותית שמצטרפת לפרויקט, כדי שתבין מה האתר, איך הוא בנוי ואיך עובדים עם הבעלים שלו.
This file is for an AI assistant joining the project, so it understands the site, how it is built, and how to work with its owner.

## 1. What this project is

A free, Hebrew-first programming-learning website, "לומדים לתכנת" (Learn to Code), for complete beginners.

- Live site: https://natanelisakov56-droid.github.io/learn-to-code/
- Repository: natanelisakov56-droid/learn-to-code (public), hosted on GitHub Pages. No server, no build step on GitHub: the repo holds finished HTML, CSS and JS.
- Courses: Python (3 lessons), C# (8 lessons + Bagrut-style practice + common mistakes + mock exam + glossary), C (5 lessons), C++ (5 lessons).
- Audience: beginners, especially Israeli high-school computer science students (the Bagrut matriculation exam; the Ministry of Education exam PDFs say answers may be written in Java or C#).
- Interface languages: Hebrew (default, right to left), English, Russian, French.
- Search: the site is verified in Google Search Console and has a sitemap.xml.

## 2. The owner and how to work with them

The owner is a beginner who builds by pasting commands into Windows PowerShell. They call it "the blue window" (המסך הכחול). They write short Hebrew messages and often send screenshots. What works:

- Answer in Hebrew. One small step at a time. Every command in its own code block.
- Tell them how to open the blue window when needed: Windows key, type PowerShell, Enter, then `cd learn-to-code`. They close it by accident often.
- Files you produce are given as a zip. They MUST click the file card to download it. The most common failure is running `Expand-Archive` before the download happened. Always have them check first with `dir $HOME\Downloads\<name>*.zip`.
- Deploy sequence: `Expand-Archive -Force $HOME\Downloads\<name>.zip .` then `git add .`, `git commit -m "..."`, `git push` (each separately). Then wait 1-2 minutes and press Ctrl+F5.
- Chrome auto-translate can garble code and JS files when they open them. Tell them to turn translation off for that page.
- Never claim something was compiled or run when it was not. In the build sandbox there was no C# compiler. Python, C and C++ samples were run, and C# trace questions were checked through equivalent C code.
- Be honest about scope: this is a big site and translation is done course by course.

## 3. Repository layout

```
index.html                  home page (translated in place with data-i18n attributes)
css/style.css               shared stylesheet (lesson pages, quiz, lesson list)
js/site.js                  settings, theme, languages, redirects, UI dictionary
js/quiz.js                  quiz engine, progress, brand bar, next-lesson button
js/runner.js                in-page Python runner (Skulpt)
js/exam.js                  mock exam with timer
python/ csharp/ c/ cpp/     Hebrew pages (originals)
en/ ru/ fr/                 translated mirrors, same relative paths as the Hebrew pages
sitemap.xml                 all pages, including translated ones
google84298ebb7369f593.html Google Search Console verification file: NEVER delete
tools/                      Python scripts and content data that generate many of the pages
AI-CONTEXT.md               this file
```

## 4. JavaScript files

- `js/site.js`: settings button (gear) in the top bar with theme (light / dark / system, key `ltc-theme`) and language (key `ltc-lang`). Holds the dictionary `T` of interface strings, the `TRANSLATED` manifest (which pages exist per language), the redirect logic and the "Hebrew only" notice. Dark mode is a block of CSS overrides injected by this file.
- `js/quiz.js`: loads site.js, builds the top brand bar (site name + course links), runs quizzes, shows "new questions" and "next step" buttons, stores progress, fixes the order of C# and C++ inside Hebrew sentences.
- `js/runner.js`: runs Python snippets in the page using Skulpt from jsDelivr (Pyodide was blocked on the owner's network, so it is not used).
- `js/exam.js`: timed mock exam: 10 multiple-choice questions + 2 written tasks with self-check, practice score out of 100.

## 5. Quiz format

Questions live in a pool of about 12 per page and 3 are shown at random. Authoring format inside a lesson page:

```html
<div class="quiz" data-count="3">
<script type="text/plain" class="quiz-src">
question ~~ CORRECT answer ~~ wrong 1 ~~ wrong 2 ~~ wrong 3 ~~ explanation
</script>
<p class="quiz-result"></p>
</div>
```

The first answer is always the correct one (the script shuffles the buttons). Backticks make inline code. Static `<div class="q" data-answer="0" data-explain="...">` blocks also work.

Progress: finishing a quiz with at least 60% correct marks the page complete (localStorage key `ltc-done`, keyed by the page path without any language folder, so progress is shared between languages). Progress never locks lessons.

## 6. Language design

- Hebrew pages keep their original paths. A translation of `csharp/lesson-2.html` is `en/csharp/lesson-2.html`, `ru/...`, `fr/...`.
- Each translated page has `lang` and `dir="ltr"`, `hreflang` alternates, and is listed in `sitemap.xml` and in the `TRANSLATED` object inside `js/site.js`.
- An explicit language choice (stored in `ltc-lang`) sends the visitor to the translated version of the same page if it exists. If it does not, the Hebrew page opens with a yellow notice. A first-time visitor who lands on a translated page just stays there.
- The home page translates in place (no page change).
- Translated so far (en, ru, fr): the whole Python course, the whole C course, and C# lessons 1-8 (each with its course index). In the translated C# index the remaining items link to the Hebrew pages and are marked as Hebrew only.
- Not translated yet: `csharp/bagrut.html`, `csharp/mistakes.html`, `csharp/mock-exam-1.html`, `csharp/glossary.html`, and the whole C++ course.
- All translations were written by an AI. A native speaker should review them, especially Bagrut-related wording.

## 7. Build tools (tools/)

Python 3 scripts that generate many pages. They were written in a sandbox with hard-coded paths such as `/home/claude/build` and `/mnt/user-data/outputs`, so adjust paths before running.

- `gen.py`: C and C++ lessons, C# lessons 6-8, Bagrut practice page, helpers (`fmt` turns backticks into code, `**bold**` into strong, `[dotnetfiddle.net]` into a link).
- `gen3.py`: mistakes page, glossary, mock exam page, Python index, and the combined zip.
- `gen_i18n.py`: the translated pages for every language and course.
- `package.py`: assembles the final zip and injects the `TRANSLATED` manifest into `site.js`.
- `content_*.py`: lesson and quiz data (Hebrew) and translations (`content_py_i18n.py`, `content_cs_i18n.py`, `content_cs_i18n2.py`, `content_c_i18n.py`). The C translations are aligned by position with the Hebrew data in `content_c.py`; `{1}`, `{2}` in a translation are replaced by the n-th `code` span of the Hebrew text, and an answer of `0` reuses the Hebrew answer.
- `verify_extra.py`: compiles and runs the code snippets used in quiz questions.

Not generated by these scripts: the Hebrew Python lessons 1-3 and C# lessons 1-5. They were pasted into the repo by hand and exist only as HTML there.

## 8. Decisions and constraints (keep following them)

- Do NOT copy Ministry of Education exam questions into the site. Link to the official PDFs and write original Bagrut-style questions. The practice page says clearly that the questions are original.
- The mock exam gives a "practice score", never a pass/fail prediction.
- No server. A help bot would need a small proxy that keeps an API key secret, with rate limits and a cost budget. Not built.
- A WhatsApp or Discord group: undecided (many users are minors).
- Running C#, C or C++ inside the page is not built. Lessons link to dotnetfiddle.net and onlinegdb.com.
- Do not add more languages or courses before the existing ones are good.

## 9. Suggested next steps

1. Translate the C++ course, then the remaining C# pages (Bagrut practice, mistakes, mock exam, glossary).
3. Add more lessons (arrays, methods, classes for Python, C, C++).
4. Decide about running code for C#, a custom domain, and a help bot.

## 10. Checklist when changing the site

- New page: add it to its course index (the order of `.lesson-list` is the order of the "next" button), to `sitemap.xml`, and to `TRANSLATED` if it is a translation.
- Test in a headless browser (Playwright worked well): quiz, new questions, next button, theme, language switch, phone width (390px) without horizontal scroll.
- Keep the code samples correct: run them whenever a compiler is available.
