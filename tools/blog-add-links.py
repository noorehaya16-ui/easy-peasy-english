"""Add a 'Keep Learning' block with course, games and WordPower links to blog posts.
Usage: python3 -I tools/blog-add-links.py posts.json backup_dir [--apply]
Skips posts that already have the block (they link to /wordpower/)."""
import json, sys, os, subprocess

S = 'https://easypeasyeng.net'
EN = {
 'pre-a1': ('Pre A1 Course', '/pre-a1-course/', 'live online classes for ages 3 to 5: alphabets, phonics and first words.'),
 'a1': ('A1 Course', '/a1-course/', 'for ages 6 to 9: grammar, vocabulary, reading, writing, listening and speaking.'),
 'a2': ('A2 Course', '/a2-course/', 'for ages 10 to 13: grammar, reading, creative writing, listening and speaking.'),
 'basic': ('Basic English Course', '/basic-english-course/', 'live online classes for A1 and A2 level learners.'),
 'spoken': ('Spoken English Course', '/spoken-english-course/', 'live online classes for B1 and B2 level learners who want to speak with confidence.'),
 'business': ('Business English Course', '/business-english-course/', 'one-on-one classes for professionals.'),
 'one': ('One-On-One Classes', '/one-on-one-session/', 'a plan made for each student, for every age group, including IELTS preparation.'),
 'games': ('English Games', '/games/', 'practise words, grammar and phonics with fun games.'),
 'wordpower': ('WordPower', '/wordpower/', 'learn new English words every day.'),
}
UR = {
 'pre-a1': ('Pre A1 کورس', '3 سے 5 سال کے بچوں کے لیے لائیو آن لائن کلاسز: حروف، فونکس اور پہلے الفاظ۔'),
 'a1': ('A1 کورس', '6 سے 9 سال کے بچوں کے لیے: گرامر، ذخیرۂ الفاظ، پڑھنا، لکھنا، سننا اور بولنا۔'),
 'a2': ('A2 کورس', '10 سے 13 سال کے بچوں کے لیے: گرامر، ریڈنگ، تخلیقی تحریر، سننا اور بولنا۔'),
 'basic': ('بیسک انگلش کورس', 'A1 اور A2 لیول کے سیکھنے والوں کے لیے لائیو آن لائن کلاسز۔'),
 'spoken': ('اسپوکن انگلش کورس', 'B1 اور B2 لیول کے لیے، اعتماد سے انگریزی بولنے کی لائیو کلاسز۔'),
 'business': ('بزنس انگلش کورس', 'پروفیشنلز کے لیے ون آن ون کلاسز۔'),
 'one': ('ون آن ون کلاسز', 'ہر عمر کے لیے، ہر طالب علم کا اپنا پلان، IELTS کی تیاری سمیت۔'),
 'games': ('انگلش گیمز', 'مزے دار گیمز سے الفاظ، گرامر اور فونکس کی مشق کریں۔'),
 'wordpower': ('ورڈ پاور', 'روزانہ نئے انگریزی الفاظ سیکھیں۔'),
}
KIDS = ['pre-a1', 'a1', 'a2']
WORK = ['business', 'spoken', 'one']
EXAM = ['one', 'spoken']
ADULT = ['basic', 'spoken', 'one']
OVERRIDE = {4162: ADULT}
SKIP = {3643, 3398, 3424, 3332}  # owner will trash these

def courses(p):
    if p['id'] in OVERRIDE: return OVERRIDE[p['id']]
    t = (p['title']['raw'] + ' ' + p['slug']).lower()
    if any(k in t for k in ['kid', 'child', 'boy', 'mariam', 'screen time', 'بچوں', 'بچے', 'والدین']): return KIDS
    if any(k in t for k in ['interview', 'career', 'professional', 'business', 'کیریئر', 'پیشہ']): return WORK
    if any(k in t for k in ['exam', 'proficiency', 'ielts', 'امتحان']): return EXAM
    return ADULT

def li(gut, inner):
    return f'<!-- wp:list-item -->\n<li>{inner}</li>\n<!-- /wp:list-item -->' if gut else f'<li>{inner}</li>'

def block(p):
    urdu = 16 in p['categories']
    gut = '<!-- wp:' in p['content']['raw']
    keys = courses(p) + ['games', 'wordpower']
    items = []
    for k in keys:
        name, path, en = EN[k]
        if urdu:
            name, desc = UR[k]
        else:
            desc = en
        items.append(li(gut, f'<a href="{S}{path}"><strong>{name}</strong></a>: {desc}'))
    head = 'ایزی پیزی انگلش کے ساتھ مزید سیکھیں' if urdu else 'Keep Learning With Easy Peasy English'
    foot = (f'<a href="{S}/courses/">تمام کورسز دیکھیں</a> یا <a href="{S}/enroll/">ابھی داخلہ لیں</a>۔' if urdu
            else f'See <a href="{S}/courses/">All Courses</a> or <a href="{S}/enroll/">Enroll Now</a>.')
    if gut:
        return ('\n\n<!-- wp:heading {"style":{"elements":{"link":{"color":{"text":"var:preset|color|vivid-purple"}}}},"textColor":"vivid-purple","fontSize":"large"} -->\n'
                f'<h2 class="wp-block-heading has-vivid-purple-color has-text-color has-link-color has-large-font-size">{head}</h2>\n<!-- /wp:heading -->\n\n'
                '<!-- wp:list -->\n<ul class="wp-block-list">' + '\n\n'.join(items) + '</ul>\n<!-- /wp:list -->\n\n'
                f'<!-- wp:paragraph -->\n<p>{foot}</p>\n<!-- /wp:paragraph -->')
    return f'\n\n<h2>{head}</h2>\n<ul>\n' + '\n'.join(items) + f'\n</ul>\n<p>{foot}</p>'

posts = json.load(open(sys.argv[1])); bdir = sys.argv[2]; apply = '--apply' in sys.argv
os.makedirs(bdir, exist_ok=True)
for p in posts:
    raw = p['content']['raw']
    if p['id'] in SKIP or not raw.strip(): print('skip', p['id']); continue
    if f'{S}/wordpower/' in raw: print('has block', p['id']); continue
    open(f"{bdir}/{p['id']}.html", 'w').write(raw)
    new = raw.rstrip() + block(p)
    print(p['id'], p['status'], courses(p) == KIDS and 'kids' or courses(p) == WORK and 'work' or courses(p) == EXAM and 'exam' or 'adult', p['title']['raw'][:60])
    if apply:
        f = f"{bdir}/{p['id']}.payload.json"
        json.dump({'content': new}, open(f, 'w'), ensure_ascii=False)
        r = subprocess.run(['curl', '-s', '-X', 'POST', '-H', 'Content-Type: application/json', '--data-binary', '@' + f,
                            f'{S}/wp-json/wp/v2/posts/{p["id"]}?context=edit&_fields=id,status,content'], capture_output=True, text=True)
        os.remove(f)
        d = json.loads(r.stdout)
        ok = d.get('status') == p['status'] and f'{S}/wordpower/' in d['content']['raw']
        print('   ', 'OK' if ok else 'FAIL ' + r.stdout[:200])
