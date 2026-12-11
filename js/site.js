(function () {
  if (window.LTC) return;

  var ME = document.currentScript ? document.currentScript.src : '';
  var LANGS = { he: 'עברית', en: 'English', ru: 'Русский', fr: 'Français' };
  var DIR = { he: 'rtl', en: 'ltr', ru: 'ltr', fr: 'ltr' };

  // ---------------- translations ----------------
  var T = {
    site_name: { he: 'לומדים לתכנת', en: 'Learn to Code', ru: 'Учимся программировать', fr: 'Apprendre à coder' },
    title: {
      he: 'לומדים לתכנת מאפס | פייתון, C#, C ו-C++',
      en: 'Learn to Code from Scratch | Python, C#, C and C++',
      ru: 'Учимся программировать с нуля | Python, C#, C и C++',
      fr: 'Apprendre à coder de zéro | Python, C#, C et C++'
    },
    settings: { he: 'הגדרות', en: 'Settings', ru: 'Настройки', fr: 'Paramètres' },
    appearance: { he: 'מצב תצוגה', en: 'Appearance', ru: 'Оформление', fr: 'Apparence' },
    light: { he: 'בהיר', en: 'Light', ru: 'Светлая', fr: 'Clair' },
    dark: { he: 'כהה', en: 'Dark', ru: 'Тёмная', fr: 'Sombre' },
    system: { he: 'לפי המכשיר', en: 'System', ru: 'Как в системе', fr: "Selon l'appareil" },
    language: { he: 'שפה', en: 'Language', ru: 'Язык', fr: 'Langue' },
    close: { he: 'סגירה', en: 'Close', ru: 'Закрыть', fr: 'Fermer' },
    note_he_only: {
      he: '',
      en: 'This page is currently available in Hebrew only. Translated pages are coming soon.',
      ru: 'Эта страница пока доступна только на иврите. Переводы скоро появятся.',
      fr: 'Cette page n’est pour l’instant disponible qu’en hébreu. Les pages traduites arrivent bientôt.'
    },
    note_home_none: {
      he: '',
      en: 'The lesson content is currently available in Hebrew only. Translated courses are coming soon.',
      ru: 'Содержание уроков пока доступно только на иврите. Переводы курсов скоро появятся.',
      fr: 'Le contenu des leçons est pour l’instant disponible uniquement en hébreu. Les cours traduits arrivent bientôt.'
    },
    note_home_some: {
      he: '',
      en: 'Already translated: {list}. The other courses are currently in Hebrew only, and translations are on the way.',
      ru: 'Уже переведено: {list}. Остальные курсы пока только на иврите, переводы готовятся.',
      fr: 'Déjà traduit : {list}. Les autres cours sont pour l’instant en hébreu uniquement, les traductions arrivent.'
    },
    run_loading: { he: 'טוען...', en: 'Loading...', ru: 'Загрузка...', fr: 'Chargement...' },
    run_empty: { he: '(אין פלט)', en: '(no output)', ru: '(нет вывода)', fr: '(aucune sortie)' },
    run_fail: {
      he: 'לא הצלחנו לטעון את מנוע הפייתון. ',
      en: 'We could not load the Python engine. ',
      ru: 'Не удалось загрузить интерпретатор Python. ',
      fr: 'Impossible de charger le moteur Python. '
    },
    exam_time: {"he": "זמן שנותר: {t}", "en": "Time left: {t}", "ru": "Осталось времени: {t}", "fr": "Temps restant : {t}"},
    exam_over: {"he": "המבחן הסתיים", "en": "The exam is over", "ru": "Экзамен завершён", "fr": "L’examen est terminé"},
    exam_confirm: {"he": "לסיים את המבחן ולראות תוצאות?", "en": "Finish the exam and see the results?", "ru": "Завершить экзамен и посмотреть результаты?", "fr": "Terminer l’examen et voir les résultats ?"},
    exam_unanswered: {"he": "לא נענתה.", "en": "Not answered.", "ru": "Нет ответа.", "fr": "Sans réponse."},
    exam_score: {"he": "ציון תרגול: {s} מתוך 100", "en": "Practice score: {s} out of 100", "ru": "Тренировочная оценка: {s} из 100", "fr": "Note d’entraînement : {s} sur 100"},
    exam_detail: {"he": "שאלות סגורות: {mc} מתוך {n} (5 נקודות כל אחת). משימות כתיבה: {self} מתוך {m} (25 נקודות כל אחת, לפי בדיקה עצמית).", "en": "Closed questions: {mc} of {n} (5 points each). Writing tasks: {self} of {m} (25 points each, self-checked).", "ru": "Закрытые вопросы: {mc} из {n} (по 5 баллов). Задачи на написание кода: {self} из {m} (по 25 баллов, самопроверка).", "fr": "Questions fermées : {mc} sur {n} (5 points chacune). Exercices d’écriture : {self} sur {m} (25 points chacun, auto-vérifiés)."},
    exam_hi: {"he": "מצוין! אתם שולטים בחומר.", "en": "Excellent! You master the material.", "ru": "Отлично! Вы хорошо владеете материалом.", "fr": "Excellent ! Vous maîtrisez la matière."},
    exam_mid: {"he": "טוב. חזרו על הנושאים בשאלות שטעיתם.", "en": "Good. Review the topics in the questions you got wrong.", "ru": "Хорошо. Повторите темы вопросов, в которых вы ошиблись.", "fr": "Bien. Révisez les sujets des questions où vous vous êtes trompé."},
    exam_lo: {"he": "כדאי לחזור על השיעורים ולנסות שוב.", "en": "It is worth going back over the lessons and trying again.", "ru": "Стоит вернуться к урокам и попробовать ещё раз.", "fr": "Il vaut la peine de revoir les leçons et de réessayer."},
    exam_note: {"he": "זהו ציון תרגול בלבד, והוא אינו מנבא ציון בגרות. בבגרות האמיתית מורים בודקים תשובות פתוחות.", "en": "This is a practice score only, and it does not predict a Bagrut grade. In the real Bagrut, teachers check open answers.", "ru": "Это только тренировочная оценка, она не предсказывает оценку на багрут. На настоящем багрут открытые ответы проверяют учителя.", "fr": "Ceci n’est qu’une note d’entraînement et elle ne prédit pas la note du Bagrout. Au vrai Bagrout, des enseignants corrigent les réponses ouvertes."},

    // quiz and progress
    q_ok: { he: 'נכון!', en: 'Correct!', ru: 'Верно!', fr: 'Correct !' },
    q_bad: { he: 'לא בדיוק.', en: 'Not quite.', ru: 'Не совсем.', fr: 'Pas tout à fait.' },
    q_result: {
      he: 'סיימתם! ענית נכון על {n} מתוך {m}.',
      en: 'Done! You got {n} out of {m} right.',
      ru: 'Готово! Правильных ответов: {n} из {m}.',
      fr: 'Terminé ! Vous avez {n} bonnes réponses sur {m}.'
    },
    q_pass: {
      he: 'כל הכבוד, העמוד סומן כהושלם ✓',
      en: 'Well done, this page is marked as completed ✓',
      ru: 'Отлично, страница отмечена как пройденная ✓',
      fr: 'Bravo, cette page est marquée comme terminée ✓'
    },
    q_fail: {
      he: 'כדאי לקרוא שוב את ההסבר ולנסות שוב. אפשר גם להמשיך הלאה.',
      en: 'Read the explanation again and try once more. You can also move on.',
      ru: 'Перечитайте объяснение и попробуйте ещё раз. Можно и идти дальше.',
      fr: 'Relisez l’explication et réessayez. Vous pouvez aussi continuer.'
    },
    q_new: { he: '🔁 שאלות חדשות', en: '🔁 New questions', ru: '🔁 Новые вопросы', fr: '🔁 Nouvelles questions' },
    q_review: { he: '📖 חזרה להסבר', en: '📖 Back to the explanation', ru: '📖 Назад к объяснению', fr: '📖 Retour à l’explication' },
    q_next: { he: 'לשלב הבא: {t} ←', en: 'Next: {t} →', ru: 'Дальше: {t} →', fr: 'Suivant : {t} →' },
    q_list: { he: 'חזרה לרשימת השיעורים', en: 'Back to the lesson list', ru: 'К списку уроков', fr: 'Retour à la liste des leçons' },
    progress: {
      he: 'השלמת {n} מתוך {m} (נשמר בדפדפן הזה)',
      en: 'Completed {n} of {m} (saved in this browser)',
      ru: 'Пройдено {n} из {m} (сохраняется в этом браузере)',
      fr: 'Terminé : {n} sur {m} (enregistré dans ce navigateur)'
    },
    done_label: { he: '✓ הושלם', en: '✓ Done', ru: '✓ Пройдено', fr: '✓ Terminé' },

    // home page
    nav_lang: { he: 'שפות', en: 'Languages', ru: 'Языки', fr: 'Langages' },
    nav_how: { he: 'איך זה עובד', en: 'How it works', ru: 'Как это работает', fr: 'Comment ça marche' },
    nav_bagrut: { he: 'בגרות', en: 'Bagrut exam', ru: 'Экзамен багрут', fr: 'Bagrout' },
    nav_gloss: { he: 'מילון מושגים', en: 'Glossary', ru: 'Глоссарий', fr: 'Glossaire' },
    pill: {
      he: '✨ חינם ובעברית, בלי להתקין כלום',
      en: '✨ Free, nothing to install',
      ru: '✨ Бесплатно, ничего не нужно устанавливать',
      fr: '✨ Gratuit, rien à installer'
    },
    h1: {
      he: 'הופכים מאפס למי <span class="hl">שיודע לתכנת</span>',
      en: 'From zero to someone who <span class="hl">knows how to code</span>',
      ru: 'От нуля до человека, который <span class="hl">умеет программировать</span>',
      fr: 'De zéro à quelqu’un qui <span class="hl">sait programmer</span>'
    },
    lead: {
      he: 'שיעורים קצרים וברורים, דוגמאות שאפשר להריץ, בוחן בסוף כל שיעור ותרגול לבגרות במדעי המחשב.',
      en: 'Short, clear lessons, examples you can run, a quiz after every lesson and practice for the computer science Bagrut exam.',
      ru: 'Короткие понятные уроки, примеры, которые можно запускать, тест после каждого урока и подготовка к экзамену багрут по информатике.',
      fr: 'Des leçons courtes et claires, des exemples à exécuter, un quiz à la fin de chaque leçon et des exercices pour le Bagrout d’informatique.'
    },
    cta1: { he: 'התחילו ללמוד עכשיו', en: 'Start learning now', ru: 'Начать учиться', fr: 'Commencer maintenant' },
    cta2: { he: 'תרגול לבגרות', en: 'Bagrut practice', ru: 'Подготовка к багрут', fr: 'S’entraîner au Bagrout' },
    perk1: { he: 'ממשק ב-4 שפות', en: 'Interface in 4 languages', ru: 'Интерфейс на 4 языках', fr: 'Interface en 4 langues' },
    perk2: { he: 'בוחן בכל שיעור', en: 'A quiz in every lesson', ru: 'Тест в каждом уроке', fr: 'Un quiz à chaque leçon' },
    perk3: { he: 'הרצת קוד ודוגמאות', en: 'Run code and examples', ru: 'Запуск кода и примеры', fr: 'Code et exemples à exécuter' },
    perk4: { he: 'תרגול לבגרות', en: 'Bagrut practice', ru: 'Подготовка к багрут', fr: 'Entraînement au Bagrout' },
    langs_h: { he: 'איזו שפה לומדים?', en: 'Which language do you want to learn?', ru: 'Какой язык выберете?', fr: 'Quel langage apprendre ?' },
    langs_sub: {
      he: 'כל קורס מתחיל מאפס ומתקדם בקצב שלכם.',
      en: 'Every course starts from zero and moves at your pace.',
      ru: 'Каждый курс начинается с нуля, вы идёте в своём темпе.',
      fr: 'Chaque cours part de zéro et avance à votre rythme.'
    },
    go: { he: 'התחילו ללמוד ←', en: 'Start learning →', ru: 'Начать учиться →', fr: 'Commencer →' },
    py_p: {
      he: 'קוד קצר וקריא, ואפשר להריץ אותו ישר באתר. נקודת פתיחה מעולה.',
      en: 'Short, readable code you can run right on the site. A great place to start.',
      ru: 'Короткий читаемый код, который можно запускать прямо на сайте. Отличный старт.',
      fr: 'Un code court et lisible que vous pouvez exécuter directement sur le site. Un excellent point de départ.'
    },
    py_t1: { he: 'הכי קל להתחיל', en: 'Easiest start', ru: 'Самый простой старт', fr: 'Le plus facile pour débuter' },
    py_t2: { he: 'הרצה באתר', en: 'Runs on the site', ru: 'Запуск на сайте', fr: 'S’exécute sur le site' },
    cs_p: {
      he: 'שפה של מיקרוסופט למשחקים, אפליקציות ואתרים. הקורס המלא ביותר באתר.',
      en: 'Microsoft’s language for games, apps and websites. The most complete course on the site.',
      ru: 'Язык Microsoft для игр, приложений и сайтов. Самый полный курс на сайте.',
      fr: 'Le langage de Microsoft pour les jeux, applications et sites web. Le cours le plus complet du site.'
    },
    cs_t1: { he: 'מתאים לבגרות', en: 'Fits the Bagrut', ru: 'Подходит для багрут', fr: 'Adapté au Bagrout' },
    cs_t2: { he: 'מבחן מדומה', en: 'Mock exam', ru: 'Пробный экзамен', fr: 'Examen blanc' },
    c_p: {
      he: 'כדי להבין איך מחשב באמת עובד, בשפה שעומדת בבסיס מערכות ההפעלה.',
      en: 'To understand how a computer really works, in the language underneath operating systems.',
      ru: 'Чтобы понять, как на самом деле работает компьютер, — язык, лежащий в основе операционных систем.',
      fr: 'Pour comprendre comment fonctionne vraiment un ordinateur, avec le langage à la base des systèmes d’exploitation.'
    },
    c_t1: { he: 'מתקדמים יותר', en: 'More advanced', ru: 'Для продвинутых', fr: 'Plus avancé' },
    cpp_p: {
      he: 'מהירה וחזקה, בשימוש במשחקי מחשב ובתוכנות גדולות.',
      en: 'Fast and powerful, used in video games and large software.',
      ru: 'Быстрый и мощный, используется в играх и крупных программах.',
      fr: 'Rapide et puissant, utilisé dans les jeux vidéo et les grands logiciels.'
    },
    cpp_t1: { he: 'משחקים', en: 'Games', ru: 'Игры', fr: 'Jeux' },
    cpp_t2: { he: 'ביצועים', en: 'Performance', ru: 'Производительность', fr: 'Performance' },
    how_h: { he: 'איך לומדים כאן?', en: 'How do you learn here?', ru: 'Как здесь учиться?', fr: 'Comment apprendre ici ?' },
    how_sub: { he: 'שלושה צעדים בכל שיעור, בלי לחץ.', en: 'Three steps in every lesson, no pressure.', ru: 'Три шага в каждом уроке, без стресса.', fr: 'Trois étapes par leçon, sans pression.' },
    s1_h: { he: 'קוראים שיעור קצר', en: 'Read a short lesson', ru: 'Читаем короткий урок', fr: 'Lire une leçon courte' },
    s1_p: {
      he: 'הסבר פשוט עם דוגמאות, בלי מילים מסובכות.',
      en: 'A simple explanation with examples, no complicated words.',
      ru: 'Простое объяснение с примерами, без сложных слов.',
      fr: 'Une explication simple avec des exemples, sans mots compliqués.'
    },
    s2_h: { he: 'מנסים בעצמכם', en: 'Try it yourself', ru: 'Пробуем сами', fr: 'Essayer soi-même' },
    s2_p: {
      he: 'תרגיל עם פתרון, ואפשר לשנות את הקוד ולראות מה קורה.',
      en: 'An exercise with a solution. Change the code and see what happens.',
      ru: 'Упражнение с решением. Можно менять код и смотреть, что получится.',
      fr: 'Un exercice avec solution. Modifiez le code et voyez ce qui se passe.'
    },
    s3_h: { he: 'בוחן של 3 שאלות', en: 'A 3-question quiz', ru: 'Тест из 3 вопросов', fr: 'Un quiz de 3 questions' },
    s3_p: {
      he: 'שאלות חדשות בכל פעם, והאתר מסמן מה כבר עברתם.',
      en: 'New questions every time, and the site marks what you have completed.',
      ru: 'Каждый раз новые вопросы, а сайт отмечает пройденное.',
      fr: 'De nouvelles questions à chaque fois, et le site marque ce que vous avez terminé.'
    },
    band_h: {
      he: 'מתכוננים לבגרות במדעי המחשב?',
      en: 'Preparing for the computer science Bagrut?',
      ru: 'Готовитесь к багрут по информатике?',
      fr: 'Vous préparez le Bagrout d’informatique ?'
    },
    band_p: {
      he: 'מעקב אחרי קוד, כתיבת פעולות ומחלקות, טעויות נפוצות ומבחן מדומה עם טיימר. התרגול מבוסס על שאלות מקוריות בסגנון המבחנים.',
      en: 'Code tracing, writing methods and classes, common mistakes and a timed mock exam. The practice uses original questions in the style of the exams.',
      ru: 'Разбор кода, написание методов и классов, типичные ошибки и пробный экзамен с таймером. Задания оригинальные, в стиле экзаменов.',
      fr: 'Suivi de code, écriture de méthodes et de classes, erreurs fréquentes et examen blanc chronométré. Les exercices sont des questions originales dans le style des examens.'
    },
    band_l1: { he: '🎯 תרגול בסגנון בגרות', en: '🎯 Bagrut-style practice', ru: '🎯 Задания в стиле багрут', fr: '🎯 Exercices style Bagrout' },
    band_l2: {
      he: '⚠️ טעויות נפוצות ב-<bdi dir="ltr">C#</bdi>',
      en: '⚠️ Common C# mistakes', ru: '⚠️ Частые ошибки в C#', fr: '⚠️ Erreurs courantes en C#'
    },
    band_l3: { he: '⏱️ מבחן מדומה עם טיימר', en: '⏱️ Timed mock exam', ru: '⏱️ Пробный экзамен с таймером', fr: '⏱️ Examen blanc chronométré' },
    band_l4: { he: '📖 מילון מושגים בעברית פשוטה', en: '📖 Plain-language glossary', ru: '📖 Глоссарий простыми словами', fr: '📖 Glossaire en langage simple' },
    footer: {
      he: 'לומדים לתכנת · קורסים חינמיים בעברית · נבנה עם ❤️',
      en: 'Learn to Code · Free courses · Built with ❤️',
      ru: 'Учимся программировать · Бесплатные курсы · Сделано с ❤️',
      fr: 'Apprendre à coder · Cours gratuits · Fait avec ❤️'
    }
  };

  // ---------------- state ----------------
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
    return null;
  }

  var BASE = ME ? new URL('../', ME).pathname : '/';
  var TRANSLATED = {"en": ["python/index.html", "python/lesson-1.html", "python/lesson-2.html", "python/lesson-3.html", "csharp/index.html", "csharp/lesson-1.html", "csharp/lesson-2.html", "csharp/lesson-3.html", "csharp/lesson-4.html", "csharp/lesson-5.html", "csharp/lesson-6.html", "csharp/lesson-7.html", "csharp/lesson-8.html", "c/index.html", "c/lesson-1.html", "c/lesson-2.html", "c/lesson-3.html", "c/lesson-4.html", "c/lesson-5.html", "csharp/bagrut.html", "csharp/mistakes.html", "csharp/mock-exam-1.html", "csharp/glossary.html"], "ru": ["python/index.html", "python/lesson-1.html", "python/lesson-2.html", "python/lesson-3.html", "csharp/index.html", "csharp/lesson-1.html", "csharp/lesson-2.html", "csharp/lesson-3.html", "csharp/lesson-4.html", "csharp/lesson-5.html", "csharp/lesson-6.html", "csharp/lesson-7.html", "csharp/lesson-8.html", "c/index.html", "c/lesson-1.html", "c/lesson-2.html", "c/lesson-3.html", "c/lesson-4.html", "c/lesson-5.html", "csharp/bagrut.html", "csharp/mistakes.html", "csharp/mock-exam-1.html", "csharp/glossary.html"], "fr": ["python/index.html", "python/lesson-1.html", "python/lesson-2.html", "python/lesson-3.html", "csharp/index.html", "csharp/lesson-1.html", "csharp/lesson-2.html", "csharp/lesson-3.html", "csharp/lesson-4.html", "csharp/lesson-5.html", "csharp/lesson-6.html", "csharp/lesson-7.html", "csharp/lesson-8.html", "c/index.html", "c/lesson-1.html", "c/lesson-2.html", "c/lesson-3.html", "c/lesson-4.html", "c/lesson-5.html", "csharp/bagrut.html", "csharp/mistakes.html", "csharp/mock-exam-1.html", "csharp/glossary.html"]};
  var COURSES = { python: 'Python', csharp: 'C#', c: 'C', cpp: 'C++' };
  var pageLang = document.documentElement.getAttribute('lang') || 'he';
  if (!LANGS[pageLang]) pageLang = 'he';
  var stored = store('ltc-lang');
  var pref = LANGS[stored] ? stored : null;
  var lang = pageLang !== 'he' ? pageLang : (pref || 'he');

  function relPath() {
    var p = location.pathname;
    if (p.indexOf(BASE) === 0) p = p.slice(BASE.length);
    p = p.replace(/^(en|ru|fr)\//, '');
    if (p === '' || p.slice(-1) === '/') p += 'index.html';
    return p;
  }
  function has(code, path) { return code === 'he' || (TRANSLATED[code] || []).indexOf(path) !== -1; }
  function urlFor(code, path) { return BASE + (code === 'he' ? '' : code + '/') + path; }
  function pickUrl(code, path) { return has(code, path) ? urlFor(code, path) : urlFor('he', path); }
  function currentUrl() { return urlFor(pageLang, relPath()); }
  function courseList(code) {
    var out = [];
    Object.keys(COURSES).forEach(function (c) { if (has(code, c + '/index.html') && code !== 'he') out.push(COURSES[c]); });
    return out;
  }
  var themePref = store('ltc-theme');
  if (['light', 'dark', 'system'].indexOf(themePref) === -1) themePref = 'system';
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function t(key, vars) {
    var row = T[key];
    var s = row ? (row[lang] !== undefined ? row[lang] : row.he) : key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }

  // ---------------- dark theme ----------------
  var DARK = [
    'html[data-theme="dark"] body{background:#0b1020;color:#e2e8f0}',
    'html[data-theme="dark"] .topnav a,html[data-theme="dark"] .lesson a{color:#93c5fd}',
    'html[data-theme="dark"] .lesson h2,html[data-theme="dark"] .lesson h3{color:#93c5fd}',
    'html[data-theme="dark"] .lesson p code,html[data-theme="dark"] .lesson li code{background:#334155;color:#e2e8f0}',
    'html[data-theme="dark"] .lesson details,html[data-theme="dark"] .quiz,html[data-theme="dark"] .runner,html[data-theme="dark"] .m,html[data-theme="dark"] .term,html[data-theme="dark"] .eq,html[data-theme="dark"] .etask,html[data-theme="dark"] #exam-result{background:#1e293b;color:#e2e8f0;box-shadow:none}',
    'html[data-theme="dark"] .lesson-list a{background:#1e293b;color:#e2e8f0;box-shadow:none}',
    'html[data-theme="dark"] .lesson-list a:hover{border-color:#60a5fa}',
    'html[data-theme="dark"] .lesson-list a.done{border-color:#16a34a}',
    'html[data-theme="dark"] .quiz button,html[data-theme="dark"] .eq button{background:#334155;color:#e2e8f0}',
    'html[data-theme="dark"] .quiz button:hover{background:#475569}',
    'html[data-theme="dark"] .eq button.picked{background:#1e3a8a;border-color:#60a5fa}',
    'html[data-theme="dark"] .quiz button.right,html[data-theme="dark"] .eq button.right{background:#14532d;border-color:#22c55e}',
    'html[data-theme="dark"] .quiz button.wrong,html[data-theme="dark"] .eq button.wrong{background:#7f1d1d;border-color:#ef4444}',
    'html[data-theme="dark"] .fb.ok{color:#4ade80}html[data-theme="dark"] .fb.bad{color:#f87171}',
    'html[data-theme="dark"] .runner pre.out{background:#0b1020;color:#e2e8f0}',
    'html[data-theme="dark"] .etask textarea,html[data-theme="dark"] #gsearch{background:#0b1020;color:#e2e8f0;border-color:#475569}',
    'html[data-theme="dark"] .quiz-actions .secondary{background:#1e293b;color:#93c5fd}',
    'html[data-theme="dark"] .progress-note{color:#4ade80}',
    'html[data-theme="dark"] .soon,html[data-theme="dark"] .sub{color:#94a3b8}',
    'html[data-theme="dark"] .m h3,html[data-theme="dark"] .term h3{color:#93c5fd}',
    'html[data-theme="dark"] .lbl.bad{color:#f87171}html[data-theme="dark"] .lbl.good{color:#4ade80}',
    // home page
    'html[data-theme="dark"] .perk,html[data-theme="dark"] .card,html[data-theme="dark"] .step{background:#1e293b;color:#e2e8f0;box-shadow:none}',
    'html[data-theme="dark"] .card p,html[data-theme="dark"] .step p{color:#94a3b8}',
    'html[data-theme="dark"] .perk{color:#e2e8f0}',
    'html[data-theme="dark"] .tag{background:color-mix(in srgb, var(--c) 28%, #0b1020);color:#e2e8f0}',
    'html[data-theme="dark"] h2{color:#f1f5f9}',
    'html[data-theme="dark"] footer{color:#94a3b8}'
  ].join('\n');

  var STYLE = [
    '.ltc-set-btn{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:10px;padding:6px 12px;font-size:1rem;cursor:pointer;font-family:inherit}',
    '.ltc-set-btn:hover{background:rgba(255,255,255,.25)}',
    '.ltc-panel{position:fixed;z-index:1000;top:56px;inset-inline-start:12px;width:min(320px,calc(100vw - 24px));background:#fff;color:#0f172a;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.35);padding:16px 18px 18px;font-family:"Segoe UI",Arial,sans-serif;line-height:1.5}',
    'html[data-theme="dark"] .ltc-panel{background:#1e293b;color:#e2e8f0}',
    '.ltc-panel h4{margin:0 0 8px;font-size:1.1rem;display:flex;justify-content:space-between;align-items:center}',
    '.ltc-panel h5{margin:14px 0 6px;font-size:.95rem;opacity:.8}',
    '.ltc-panel .row{display:flex;flex-wrap:wrap;gap:8px}',
    '.ltc-panel .opt{border:2px solid #cbd5e1;background:transparent;color:inherit;border-radius:10px;padding:8px 14px;font-size:.95rem;cursor:pointer;font-family:inherit}',
    '.ltc-panel .opt[aria-pressed="true"]{border-color:#2563eb;background:#2563eb;color:#fff;font-weight:700}',
    '.ltc-panel .x{background:none;border:none;color:inherit;font-size:1.3rem;cursor:pointer}',
    '.ltc-note{background:#fef3c7;color:#78350f;padding:10px 18px;text-align:center;font-weight:600;font-size:.95rem}',
    'html[data-theme="dark"] .ltc-note{background:#422006;color:#fde68a}',
    '.bar .ltc-set-btn{margin-inline-start:8px}',
    'html[dir="ltr"] .quiz button,html[dir="ltr"] .eq button{text-align:left}'
  ].join('\n');

  function injectStyle() {
    var s = document.createElement('style');
    s.id = 'ltc-site-style';
    s.textContent = STYLE + '\n' + DARK;
    document.head.appendChild(s);
  }

  function resolvedTheme() {
    if (themePref === 'system') return media && media.matches ? 'dark' : 'light';
    return themePref;
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', resolvedTheme());
  }

  // ---------------- translating the page ----------------
  function isHome() { return document.body && document.body.hasAttribute('data-translatable'); }

  function translatePage() {
    document.documentElement.style.setProperty('--done-label', '"' + t('done_label') + '"');

    var nameEls = document.querySelectorAll('.ltc-brand .name, .bar .logo');
    Array.prototype.forEach.call(nameEls, function (a) { a.textContent = '🚀 ' + t('site_name'); });

    if (isHome()) {
      document.documentElement.setAttribute('lang', lang);
      document.documentElement.setAttribute('dir', DIR[lang]);
      document.title = t('title');
      Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
        el.textContent = t(el.getAttribute('data-i18n'));
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-html]'), function (el) {
        el.innerHTML = t(el.getAttribute('data-i18n-html'));
      });
      var note = document.getElementById('home-note');
      if (note) {
        var list = courseList(lang);
        note.textContent = list.length ? t('note_home_some', { list: list.join(', ') }) : t('note_home_none');
        note.style.display = lang === 'he' ? 'none' : '';
      }
    }

    var bar = document.querySelector('.ltc-brand, .bar');
    var old = document.querySelector('.ltc-note');
    if (old) old.parentNode.removeChild(old);
    if (!isHome() && pageLang === 'he' && lang !== 'he' && bar) {
      var n = document.createElement('div');
      n.className = 'ltc-note';
      n.setAttribute('dir', DIR[lang]);
      n.textContent = t('note_he_only');
      bar.parentNode.insertBefore(n, bar.nextSibling);
    }
    if (bar) bar.setAttribute('dir', DIR[lang]);
    Array.prototype.forEach.call(document.querySelectorAll('.ltc-brand a[data-path]'), function (a) {
      a.setAttribute('href', pickUrl(lang, a.getAttribute('data-path')));
    });

    var pn = document.querySelector('.progress-note');
    if (pn && pn.getAttribute('data-n')) {
      pn.textContent = t('progress', { n: pn.getAttribute('data-n'), m: pn.getAttribute('data-m') });
      pn.setAttribute('dir', 'auto');
    }
  }

  // ---------------- settings panel ----------------
  var panel = null;

  function pressed(btn, on) { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }

  function buildPanel() {
    panel = document.createElement('div');
    panel.className = 'ltc-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('dir', DIR[lang]);

    var h = document.createElement('h4');
    h.innerHTML = '<span>⚙️ ' + t('settings') + '</span>';
    var x = document.createElement('button');
    x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', t('close')); x.textContent = '✕';
    x.addEventListener('click', closePanel);
    h.appendChild(x);
    panel.appendChild(h);

    var h1 = document.createElement('h5'); h1.textContent = t('appearance'); panel.appendChild(h1);
    var r1 = document.createElement('div'); r1.className = 'row';
    [['light', 'light'], ['dark', 'dark'], ['system', 'system']].forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = (p[0] === 'light' ? '☀️ ' : p[0] === 'dark' ? '🌙 ' : '🖥️ ') + t(p[1]);
      pressed(b, themePref === p[0]);
      b.addEventListener('click', function () {
        themePref = p[0]; store('ltc-theme', themePref); applyTheme();
        Array.prototype.forEach.call(r1.children, function (c) { pressed(c, c === b); });
      });
      r1.appendChild(b);
    });
    panel.appendChild(r1);

    var h2 = document.createElement('h5'); h2.textContent = t('language'); panel.appendChild(h2);
    var r2 = document.createElement('div'); r2.className = 'row';
    Object.keys(LANGS).forEach(function (code) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = LANGS[code];
      pressed(b, lang === code);
      b.addEventListener('click', function () {
        store('ltc-lang', code);
        pref = code;
        if (code === lang) { closePanel(); return; }
        if (isHome()) {
          lang = code; translatePage(); closePanel();
        } else {
          var target = pickUrl(code, relPath());
          if (target === currentUrl()) location.reload(); else location.href = target;
        }
      });
      r2.appendChild(b);
    });
    panel.appendChild(r2);
    document.body.appendChild(panel);
  }

  function closePanel() {
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    panel = null;
  }

  function togglePanel() { if (panel) closePanel(); else buildPanel(); }

  function addButton() {
    if (document.querySelector('.ltc-set-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ltc-set-btn';
    btn.setAttribute('aria-label', t('settings'));
    btn.textContent = '⚙️';
    btn.addEventListener('click', function (e) { e.stopPropagation(); togglePanel(); });
    var bar = document.querySelector('.ltc-brand');
    if (bar) { bar.appendChild(btn); return; }
    bar = document.querySelector('.bar');
    if (bar) { bar.appendChild(btn); return; }
    btn.style.cssText = 'position:fixed;top:10px;inset-inline-start:10px;z-index:900;background:#0b1437';
    document.body.appendChild(btn);
  }

  document.addEventListener('click', function (e) {
    if (panel && !panel.contains(e.target) && !(e.target.closest && e.target.closest('.ltc-set-btn'))) closePanel();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

  // ---------------- start ----------------
  window.LTC = {
    t: t,
    dir: function () { return DIR[lang]; },
    lang: function () { return lang; },
    refresh: function () { translatePage(); addButton(); }
  };

  applyTheme();
  if (media && media.addEventListener) media.addEventListener('change', function () { if (themePref === 'system') applyTheme(); });

  function maybeRedirect() {
    if (isHome() || !pref) return false;
    var target = pickUrl(pref, relPath());
    if (target !== currentUrl()) { location.replace(target); return true; }
    return false;
  }

  function start() {
    if (maybeRedirect()) return;
    injectStyle();
    applyTheme();
    addButton();
    translatePage();
    if (typeof window.ltcAfterSite === 'function') window.ltcAfterSite();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
