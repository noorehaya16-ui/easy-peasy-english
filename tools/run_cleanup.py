import json, sys, re, subprocess, os
sys.path.insert(0, os.path.dirname(__file__))
from blog_edit_engine import apply, text, is_gut
from blog_cleanup_ops import ops
posts = json.load(open(sys.argv[1])); apply_live = '--apply' in sys.argv; bdir = sys.argv[2]
BR = re.compile(r'Duolingo|VIPKid|Cambly|Preply|italki|Babbel|Rosetta|Khan Academy|ABC ?mouse|Lingoda|Memrise|Quizlet|Anki|Grammarly|Hemingway|LanguageTool|Vocabulary\.com|ELSA|HelloTalk|Tandem|Speaky|Meetup|Coursera|Udemy|DigiSkills|British Council|BBC|TestYourVocab|Audible|Reading Eggs|Berlitz|ELS Language|Mr\. Duncan|Vanessa|ESL Pod|\bfree (trial|course|resource|or)|free trials|\$\s?\d|مفت|ڈالر|خان اکیڈمی|کورسیرہ|یُڈیمی|یوڈیمی|کورسیرا|روزیٹا|برٹش کونسل|اے بی سی ماؤس|ریڈنگ ایگس|ڈیوولنگو|سارہ، 8|Sarah, Age', re.I)
os.makedirs(bdir, exist_ok=True)
for p in posts:
    O = ops(p['id'], is_gut(p['content']['raw']))
    raw = p['content']['raw']
    if not O: 
        left = [x.group(0) for x in BR.finditer(text(raw))]
        if left: print(p['id'], 'NO OPS, still:', left)
        continue
    log = []
    new = apply(raw, O, log)
    left = sorted(set(m if isinstance(m, str) else m for m in BR.findall(text(new))))
    print(p['id'], 'ops', len(O), 'errors', log, 'left', [m for m in re.findall(BR, text(new))][:8] and [x.group(0) for x in BR.finditer(text(new))][:8])
    open(f"{bdir}/{p['id']}.before.html", 'w').write(raw); open(f"{bdir}/{p['id']}.after.html", 'w').write(new)
    if apply_live and not log:
        f = f"{bdir}/{p['id']}.payload.json"; json.dump({'content': new}, open(f, 'w'), ensure_ascii=False)
        r = subprocess.run(['curl', '-s', '-X', 'POST', '-H', 'Content-Type: application/json', '--data-binary', '@' + f, f"https://easypeasyeng.net/wp-json/wp/v2/posts/{p['id']}?context=edit&_fields=id,status,content"], capture_output=True, text=True)
        os.remove(f); d = json.loads(r.stdout)
        print('   ', 'LIVE OK' if d.get('status') == 'publish' and d['content']['raw'] == new else 'LIVE FAIL ' + r.stdout[:200])
