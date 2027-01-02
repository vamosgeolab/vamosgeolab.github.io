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


def citation(item, person=None):
    authors = escape(item['authors'])
    for name in item.get('highlight', []):
        if name not in item['authors']:
            raise ValueError(name)
    names = item.get('highlight', [])
    if person:
        names = [n for n in FACULTY[person] if n in item['authors']]
        if not names:
            raise ValueError((person, item['authors']))
    if names:
        pattern = '|'.join(re.escape(escape(n)) for n in sorted(names, key=len, reverse=True))
        authors = re.sub(pattern, r'<strong>\g<0></strong>', authors)
    title = item.get('profileTitle', item['title']) if person else item['title']
    text = f"{authors} ({item['year']}). {escape(title)}"
    if item.get('journal'):
        text += f" <em>{escape(item['journal'])}</em>"
    text += escape(item.get('details', ''))
    if person:
        text = f'<span class="pub-text">{text}</span>'
    url = paper_url(item)
    if url:
        label = ('[DOI]' if item.get('doi') else '[Link]') if person else escape(url)
        text += f' <a href="{escape(url)}" target="_blank" rel="noopener noreferrer">{label}</a>'
    return text


def paper_url(item):
    url = item.get('url', '')
    if item.get('doi'):
        url = 'https://doi.org/' + quote(item['doi'], safe='/():;.-_')
    if url and not url.startswith('https://'):
        raise ValueError(url)
    return url


FACULTY = {
    'yang_peiqi': ('Yang, P.', '杨沛琦'),
    'liu_jing': ('Liu, J.', '刘婧'),
    'li_long': ('Li, L.',),
}


def validate():
    seen = set()
    for p in records:
        people = p['faculty']
        roles = set(p.get('leading', [])) | set(p.get('selected', {}))
        if not roles <= set(people) <= FACULTY.keys() or len(set(people)) != len(people):
            raise ValueError(p['title'])
        if p.get('profileOnly') and not people:
            raise ValueError(p['title'])
        for field in ('doi', 'research'):
            if field in p:
                value = (field, p[field].casefold())
                if value in seen:
                    raise ValueError(value)
                seen.add(value)


def profile_rows(person, ordered):
    papers = [p for p in ordered if person in p['faculty']]
    selected = sorted((p for p in papers if person in p.get('selected', {})),
                      key=lambda p: p['selected'][person])
    ranks = [p['selected'][person] for p in selected]
    if len(ranks) != len(set(ranks)):
        raise ValueError(f'Duplicate selected rank for {person}')
    yield '<div id="pub-selected">'
    for i, p in enumerate(selected, 1):
        yield f'  <div class="pub-item"><strong>{i}.</strong> {citation(p, person)}</div>'
    yield '</div>'
    yield '<div id="pub-leading" style="display:none;">'
    yield '  <ol class="pub-list">'
    for p in papers:
        if person in p.get('leading', []):
            yield f'    <li class="pub-item">{citation(p, person)}</li>'
    yield '  </ol>'
    yield '</div>'
    yield '<div id="pub-all" style="display:none;">'
    for year, group in groupby(papers, key=lambda p: p['year']):
        yield '  <div class="year-block">'
        yield f'    <div class="year-header">{year}</div>'
        yield '    <div class="year-content">'
        for p in group:
            yield f'      <div class="pub-item">{citation(p, person)}</div>'
        yield '    </div>'
        yield '  </div>'
    yield '</div>'


def replace_block(page, label, rows):
    start, end = f'<!-- {label} -->', f'<!-- end {label} -->'
    before, rest = page.read_text(encoding='utf8').split(start)
    _, after = rest.split(end)
    return before + start + '\n' + '\n'.join(rows) + '\n' + end + after


def render():
    validate()
    ordered = sorted(records, key=lambda p: -p['year'])
    team = [p for p in ordered if not p.get('profileOnly')]
    rows = []
    for year, group in groupby(team, key=lambda p: p['year']):
        items = list(group)
        rows.append(f'<div class="pub-year-block" id="year-{year}">')
        rows.append(f'    <h3 class="pub-year-title">{year} <small>({len(items)})</small></h3>')
        rows.extend(f'    <div class="pub-item">{citation(p)}</div>' for p in items)
        rows.append('</div>')
    page = root / 'publications.html'
    pages = {page: replace_block(page, 'bibliography', rows)}
    for person in FACULTY:
        page = root / 'members' / (person + '.html')
        pages[page] = replace_block(page, 'faculty bibliography', profile_rows(person, ordered))

    page = root / 'research.html'
    works = {p['research']: p for p in records if 'research' in p}

    def work_link(match):
        slug = match[1]
        url = paper_url(works.pop(slug))
        if not url:
            raise ValueError(slug)
        return f'<a data-work="{slug}" href="{escape(url)}"'

    pages[page] = re.sub(r'<a data-work="([^"]+)" href="[^"]*"', work_link,
                         page.read_text(encoding='utf8'))
    if works:
        raise ValueError(list(works))
    for page, content in pages.items():
        if page.read_text(encoding='utf8') != content:
            page.write_text(content, encoding='utf8', newline='\n')


if __name__ == '__main__':
    if len(sys.argv) == 1:
        render()
    else:
        known = {key(p['title']) for p in records}
        with open(sys.argv[1], encoding='utf-8-sig') as source:
            for row in csv.DictReader(source):
                if key(row['Title']) not in known:
                    print(row['Year'], row['Title'])
