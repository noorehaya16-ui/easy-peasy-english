"""Read-only SEO check of easypeasyeng.net. It only opens public pages and changes nothing on the website.

Run:  python3 -I tools/seo-audit.py      (about 1 minute)
Writes docs/seo/reports/<date>.md and <date>.json, and compares with the previous .json.
"""
import collections, concurrent.futures as cf, datetime, html, json, pathlib, re, subprocess, sys

BASE = 'https://easypeasyeng.net'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'docs/seo/reports'
SITEMAPS = re.compile(r'<loc>(.*?)</loc>')


def get(url):
    r = subprocess.run(['curl', '-sS', '-m', '25', '--retry', '1', '-w', '\n%{http_code}|%{redirect_url}', url],
                       capture_output=True)
    body, _, tail = r.stdout.decode('utf8', 'ignore').rpartition('\n')
    code, _, redirect = tail.partition('|')
    return code or '000', redirect, body


def text(x):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()


def first(pattern, body):
    m = re.search(pattern, body, re.S | re.I)
    return html.unescape(m.group(1)).strip() if m else ''


def page(url):
    code, redirect, b = get(url)
    seen = re.sub(r'<(script|style|noscript|svg)\b.*?</\1>', ' ', b, flags=re.S | re.I)
    links = set()
    for l in re.findall(r'<a\b[^>]*href=["\']([^"\']+)', seen):
        l = html.unescape(l).split('#')[0]
        l = BASE + l if l.startswith('/') and not l.startswith('//') else l
        if l.startswith(BASE):
            links.add(l)
    return dict(url=url, code=code, redirect=redirect, title=first(r'<title>(.*?)</title>', b),
                desc=first(r'<meta name=["\']description["\'] content="(.*?)"', b),
                noindex='noindex' in first(r'<meta name=["\']robots["\'] content=["\'](.*?)["\']', b),
                h1=[text(x) for x in re.findall(r'<h1\b.*?</h1>', seen, re.S)],
                lang=first(r'<html[^>]*lang="(.*?)"', b), schema='application/ld+json' in b,
                image=bool(re.search(r'property="og:image"', b)), links=sorted(links))


def findings(pages, dead, linked_elsewhere):
    live = [p for p in pages if p['code'] == '200']
    out = {}

    def add(name, urls):
        out[name] = sorted(u.replace(BASE, '') for u in urls)
    add('Page does not open (not 200 or a redirect)', [p['url'] for p in pages if p['code'][0] not in '23'])
    add('Sitemap has an address that redirects', [p['url'] for p in pages if p['code'][0] == '3'])
    add('Sitemap has a noindex page', [p['url'] for p in live if p['noindex']])
    add('Dead internal link', dead)
    add('No title', [p['url'] for p in live if not p['title']])
    add('Title longer than 65 letters', [p['url'] for p in live if len(p['title']) > 65])
    for field, name in (('title', 'Same title on more than one page'), ('desc', 'Same description on more than one page')):
        n = collections.Counter(p[field] for p in live if p[field])
        add(name, [p['url'] for p in live if n[p[field]] > 1])
    add('No meta description', [p['url'] for p in live if not p['desc']])
    add('Not exactly one H1', [p['url'] for p in live if len(p['h1']) != 1])
    add('No schema', [p['url'] for p in live if not p['schema']])
    add('No sharing picture', [p['url'] for p in live if not p['image']])
    add('Urdu page marked as English', [p['url'] for p in live if '/urdu/' in p['url'] and not p['lang'].startswith('ur')])
    linked = {l for p in live for l in p['links'] if l != p['url']} | linked_elsewhere
    add('No other page links to it', [p['url'] for p in live if p['url'] not in linked])
    return out


def main():
    code, _, index = get(BASE + '/sitemap_index.xml')
    maps = SITEMAPS.findall(index)
    if code != '200' or not maps:
        sys.exit(f'Sitemap did not open ({code}). No report written.')
    urls = {}
    with cf.ThreadPoolExecutor(5) as ex:
        for name, (code, _, body) in zip(maps, ex.map(get, maps)):
            found = SITEMAPS.findall(body)
            if code != '200' or not found:
                sys.exit(f'{name} did not open ({code}). No report written.')
            urls.update((html.unescape(u), 1) for u in found)
        pages = list(ex.map(page, urls))
        extra = sorted({l for p in pages for l in p['links']} - set(urls))
        others = list(ex.map(page, extra))
    dead = [p['url'] for p in others if p['code'][0] not in '23']
    found = findings(pages, dead, {l for p in others for l in p['links'] if l != p['url']})
    day = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5))).date().isoformat()
    OUT.mkdir(parents=True, exist_ok=True)
    before = [f for f in sorted(OUT.glob('*.json')) if f.stem < day]
    old = json.loads(before[-1].read_text()) if before else None
    lines = [f'# SEO Report {day}', '', f'Pages checked: {len(pages)}. Read only: nothing on the website was changed.', '',
             '| Check | Now | ' + (f'{before[-1].stem} |' if old else 'Before |'), '|---|---|---|']
    for k, v in found.items():
        lines.append(f"| {k} | {len(v)} | {len(old['findings'].get(k, [])) if old else '-'} |")
    for k, v in found.items():
        if v:
            lines += ['', f'## {k} ({len(v)})', ''] + [f'- {u}' for u in v[:40]]
            if len(v) > 40:
                lines.append(f'- and {len(v) - 40} more (full list in the .json file)')
    (OUT / f'{day}.md').write_text('\n'.join(lines) + '\n')
    (OUT / f'{day}.json').write_text(json.dumps(dict(pages=len(pages), findings=found), ensure_ascii=False, indent=1))
    print('\n'.join(lines[:8 + len(found)]))


main()
