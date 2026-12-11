import json, zipfile
import gen_i18n
from gen import BASE

files_i18n, manifest = gen_i18n.main()
z = zipfile.ZipFile('/mnt/user-data/outputs/lessons-update-3.zip')
files = {n: z.read(n) for n in z.namelist()}
z.close()

site = open('/home/claude/build/js/site.js', encoding='utf-8').read()
assert '/*TRANSLATED*/{}' in site
site = site.replace('/*TRANSLATED*/{}', json.dumps(manifest, ensure_ascii=False))
files['js/site.js'] = site.encode('utf-8')
files['js/quiz.js'] = open('/home/claude/build/js/quiz.js', encoding='utf-8').read().encode('utf-8')
files['js/exam.js'] = open('/home/claude/build/js_exam.js', encoding='utf-8').read().encode('utf-8')
files['js/runner.js'] = open('/home/claude/build/js/runner.js', encoding='utf-8').read().encode('utf-8')
files['index.html'] = open('/home/claude/home/index.html', encoding='utf-8').read().encode('utf-8')
for n, d in files_i18n.items():
    files[n] = d.encode('utf-8')

sm = files['sitemap.xml'].decode('utf-8')
extra = ''.join('  <url><loc>%s%s/%s</loc></url>\n' % (BASE, lang, p) for lang in manifest for p in manifest[lang])
files['sitemap.xml'] = sm.replace('</urlset>', extra + '</urlset>').encode('utf-8')

# project context for another AI + the generator sources
files['AI-CONTEXT.md'] = open('/home/claude/build/AI-CONTEXT.md', encoding='utf-8').read().encode('utf-8')
for name in ['gen.py', 'gen3.py', 'gen_i18n.py', 'package.py', 'content.py', 'content_c.py', 'content_cpp.py', 'content_extra.py',
             'content_cs.py', 'content_new.py', 'content_py_i18n.py', 'content_cs_i18n.py', 'content_c_i18n.py', 'content_cs_i18n2.py', 'content_cs_special_i18n.py', 'verify_extra.py']:
    files['tools/' + name] = open('/home/claude/build/' + name, encoding='utf-8').read().encode('utf-8')

zp = '/mnt/user-data/outputs/site-update-8.zip'
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as out:
    for n, d in files.items():
        out.writestr(n, d)
print(len(files), 'files;', sorted(n for n in files if n.startswith(('en/', 'ru/', 'fr/')))[:4], '...')
