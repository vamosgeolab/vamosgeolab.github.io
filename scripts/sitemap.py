"""List canonical static pages and current student profiles."""
import json
import re
from pathlib import Path
from urllib.parse import quote
from xml.sax.saxutils import escape

root = Path(__file__).resolve().parents[1]
pages = sorted(root.glob('*.html')) + sorted((root / 'members').glob('*.html'))
urls = []
for page in pages:
    match = re.search(r'<link rel="canonical" href="(https://[^"]+)">', page.read_text(encoding='utf8'))
    if match:
        urls.append(match[1])
data = (root / 'data/students.js').read_text(encoding='utf8')
students = json.loads(data.split('window.VAMOS_STUDENTS = ')[1].strip().rstrip(';'))
urls.extend('https://vamosgeolab.github.io/student.html?id=' + quote(s['id']) for s in students)
xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
xml.extend(f'  <url><loc>{escape(url)}</loc></url>' for url in sorted(set(urls)))
(root / 'sitemap.xml').write_text('\n'.join(xml + ['</urlset>', '']), encoding='utf8')
