"""Regenerate the static bibliography or compare it with a Scholar CSV."""
import csv
import json
import re
import sys
from html import escape
from pathlib import Path
from itertools import groupby
from urllib.parse import quote

root = Path(__file__).resolve().parents[1]
records = json.loads((root / 'data/publications.json').read_text(encoding='utf8'))


def key(title):
    return re.sub(r'[\W_]', '', title.casefold())


def citation(item):
    authors = escape(item['authors'])
    for name in sorted(set(item.get('highlight', [])), key=len, reverse=True):
        assert name in item['authors'], name
    names = item.get('highlight', [])
    if names:
        pattern = '|'.join(re.escape(escape(n)) for n in sorted(names, key=len, reverse=True))
        authors = re.sub(pattern, r'<strong>\g<0></strong>', authors)
    text = f"{authors} ({item['year']}). {escape(item['title'])}"
    if item.get('journal'):
        text += f" <em>{escape(item['journal'])}</em>"
    text += escape(item.get('details', ''))
    url = item.get('url', '')
    if item.get('doi'):
        url = 'https://doi.org/' + quote(item['doi'], safe='/():;.-_')
    if url:
        if not url.startswith('https://'):
            raise ValueError(url)
        text += f' <a href="{escape(url)}" target="_blank" rel="noopener noreferrer">{escape(url)}</a>'
    return f'    <div class="pub-item">{text}</div>'


def render():
    rows = []
    for year, group in groupby(sorted(records, key=lambda p: -p['year']), key=lambda p: p['year']):
        items = list(group)
        rows.append(f'<div class="pub-year-block" id="year-{year}">')
        rows.append(f'    <h3 class="pub-year-title">{year} <small>({len(items)})</small></h3>')
        rows.extend(map(citation, items))
        rows.append('</div>')
    page = root / 'publications.html'
    before, rest = page.read_text(encoding='utf8').split('<!-- bibliography -->')
    _, after = rest.split('<!-- end bibliography -->')
    page.write_text(before + '<!-- bibliography -->\n' + '\n'.join(rows) +
                    '\n<!-- end bibliography -->' + after, encoding='utf8')


if __name__ == '__main__':
    if len(sys.argv) == 1:
        render()
    else:
        known = {key(p['title']) for p in records}
        with open(sys.argv[1], encoding='utf-8-sig') as source:
            for row in csv.DictReader(source):
                if key(row['Title']) not in known:
                    print(row['Year'], row['Title'])
