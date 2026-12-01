#!/usr/bin/env python3
"""Inline the CSS and JS sources into one self-contained HTML file.
  python3 src/build.py                       writes index.html at the repo root (GitHub Pages)
  python3 src/build.py OUT.html [ARTIFACT]   custom output, plus an optional claude.ai artifact body
Sign-ins (accounts.js + the Firebase SDK) are included in the GitHub Pages page only when
src/firebase-config.js has an apiKey. The claude.ai artifact never includes them: it cannot reach Firebase.
Set FORCE_ACCOUNTS=1 to include them anyway (used for local testing against the Firebase emulator).
"""
import os, pathlib, re, sys
src = pathlib.Path(__file__).parent
css = (src / 'style.css').read_text()
BASE = ['core.js', 'data.js', 'u1.js', 'u2.js', 'u3.js', 'u4.js', 'u5.js', 'u6.js', 'u7.js']
read = lambda f: (src / f).read_text()
cfg = read('firebase-config.js')
accounts = bool(re.search(r"apiKey:\s*'[^']+'", cfg)) or os.environ.get('FORCE_ACCOUNTS') == '1'
FIREBASE_VERSION = '10.14.1'
SDK = '\n'.join(f'<script src="https://www.gstatic.com/firebasejs/{FIREBASE_VERSION}/firebase-{m}-compat.js"></script>' for m in ['app', 'auth', 'firestore'])

def page_js(with_accounts):
    files = BASE + (['firebase-config.js', 'accounts.js'] if with_accounts else []) + ['app.js']
    js = '\n'.join(read(f) for f in files)
    assert '</script' not in js, 'script terminator inside JS'
    return js

FONTS = '''<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=JetBrains+Mono:wght@400;600&family=Space+Grotesk:wght@500;700&display=swap">'''
head = '''<title>Honors Chemistry Study Lab</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Interactive study site for honors chemistry: six units with tools, flashcards and quizzes.">
''' + FONTS + '''
<style>
''' + css + '''
</style>'''

def body(with_accounts):
    btn = '<a class="btn sm" id="acctBtn" href="#account" hidden>Sign in</a>' if with_accounts else ''
    top = f'''<header class="topbar"><div class="wrap"><a class="brand" href="#home"><span class="mini">Hc</span><span>Chem Study Lab</span></a><span class="spacer"></span><span class="crumb" id="crumb"></span>{btn}</div></header>
<main id="app"></main>'''
    return top + ('\n' + SDK if with_accounts else '') + '\n<script>\n' + page_js(with_accounts) + '\n</script>'

full = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + head + '\n</head>\n<body>\n' + body(accounts) + '\n</body>\n</html>\n'
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else src.parent / 'index.html')
out.write_text(full)
print(out, len(full), 'bytes', '(with sign-ins)' if accounts else '(no sign-ins: firebase-config.js is empty)')
if len(sys.argv) > 2:
    pathlib.Path(sys.argv[2]).write_text(head + '\n' + body(False) + '\n')
    print(sys.argv[2], '(artifact, no sign-ins)')
