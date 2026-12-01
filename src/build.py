#!/usr/bin/env python3
"""Inline the CSS and JS sources into one self-contained HTML file (plus an artifact-body copy).
  python3 src/build.py            (writes index.html at the repo root)
  python3 src/build.py OUT.html [artifact-body.html]
"""
import pathlib, sys
src = pathlib.Path(__file__).parent
css = (src / 'style.css').read_text()
ORDER = ['core.js', 'data.js', 'u1.js', 'u2.js', 'u3.js', 'u4.js', 'u5.js', 'u6.js', 'u7.js', 'app.js']
parts = {f: (src / f).read_text() for f in ORDER}
js = '\n'.join(parts[f] for f in ORDER)
assert '</script' not in js, 'script terminator inside JS'
FONTS = '''<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=JetBrains+Mono:wght@400;600&family=Space+Grotesk:wght@500;700&display=swap">'''
head = '''<title>Honors Chemistry Study Lab</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Interactive study site for honors chemistry: six units with tools, flashcards and quizzes.">
''' + FONTS + '''
<style>
''' + css + '''
</style>'''
TOPBAR = '''<header class="topbar"><div class="wrap"><a class="brand" href="#home"><span class="mini">Hc</span><span>Chem Study Lab</span></a><span class="spacer"></span><span class="crumb" id="crumb"></span></div></header>
<main id="app"></main>'''
body = TOPBAR + '\n<script>\n' + js + '\n</script>'
full = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + head + '\n</head>\n<body>\n' + body + '\n</body>\n</html>\n'
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else src.parent / 'index.html')
out.write_text(full)
if len(sys.argv) > 2:
    pathlib.Path(sys.argv[2]).write_text(head + '\n' + body + '\n')
print(out, len(full), 'bytes')

