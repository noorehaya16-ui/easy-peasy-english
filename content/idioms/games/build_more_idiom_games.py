"""Splits the remaining idioms into games and writes their quiz content.
Rules: no two look-alike cartoons in one game (image hash), and idioms with close meanings
(CONFLICT) never share a game, so every question has only one fair answer.
Run: python3 -I build_more_idiom_games.py plan <out-plan.json>
     python3 -I build_more_idiom_games.py content <plan.json> <media.json> <out.json>"""
import json, os, random, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from more_meanings import M, NAME_FIX, EXAMPLE_FIX

HERE = os.path.dirname(os.path.abspath(__file__))
IDI = os.path.join(HERE, '..')
D = {x['n']: x for x in json.load(open(os.path.join(IDI, 'idioms.json')))}
CONFLICT = [{31, 32, 38, 37}, {87, 80}, {78, 153, 79}, {84, 82}, {3, 5, 117, 54}, {115, 116}, {69, 97},
            {70, 71}, {176, 156}, {1, 190}, {161, 169}, {173, 98, 174}, {124, 191}, {20, 178},
            {130, 35}, {14, 66}, {67, 193, 11}, {57, 154}, {90, 53}, {170, 172}, {167, 185, 47}]


def ahash(n):
    im = Image.open(os.path.join(IDI, D[n]['cartoon'])).convert('L').resize((9, 8))
    px = list(im.tobytes())
    return sum(1 << i for i in range(64) if px[(i // 8) * 9 + i % 8] > px[(i // 8) * 9 + i % 8 + 1])


def plan():
    H = {n: ahash(n) for n in M}
    sizes = {'b1': [12, 12, 12, 12, 12, 11], 'b2': [14, 13, 13, 13]}
    games = []
    for lvl, sz in sizes.items():
        ns = sorted(n for n in M if M[n][0] == lvl)
        rnd = random.Random(7)
        for attempt in range(500):
            rnd.shuffle(ns)
            gs = [[] for _ in sz]
            ok = True
            for n in ns:
                placed = False
                for gi in sorted(range(len(sz)), key=lambda i: len(gs[i]) / sz[i]):
                    g = gs[gi]
                    if len(g) >= sz[gi]: continue
                    if any(bin(H[n] ^ H[m]).count("1") <= 8 for m in g): continue
                    if any(n in c and m in c for c in CONFLICT for m in g): continue
                    g.append(n); placed = True; break
                if not placed: ok = False; break
            if ok: break
        assert ok, lvl
        games += [(lvl, sorted(g)) for g in gs]
    return games


def name(n): return NAME_FIX.get(n, D[n]['idiom'])


def content(games, media):
    out = []
    for i, (lvl, ns) in enumerate(games):
        rnd = random.Random(1000 + i)
        blocks = []
        for n in ns:
            wrong = rnd.sample([M[m][1] for m in ns if m != n], 3)
            opts = [('* ', M[n][1])] + [('- ', w) for w in wrong]
            rnd.shuffle(opts)
            ex = EXAMPLE_FIX.get(n, D[n]['example'])
            blocks.append('\n'.join(['img:' + media[str(n)]['url'], 'What does "%s" mean? Example: %s' % (name(n), ex)] + [a + b for a, b in opts]))
        c = '\n\n'.join(blocks)
        assert not re.search('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50]', c)
        num = 4 + i
        cat = 'Adults B1: Intermediate > Idioms' if lvl == 'b1' else 'Adults B2: Upper Intermediate > Idioms'
        out.append({'title': 'Idioms In Pictures %d' % num, 'type': 'quiz', 'status': 'publish', 'categories': [cat],
                    'ext_id': 'idioms-pics-%d' % num, 'content': c, 'idioms': ns,
                    'description': 'Look at each picture, read the idiom and its example, then choose what it means.'})
    return out


if sys.argv[1] == 'plan':
    json.dump(plan(), open(sys.argv[2], 'w'))
    print('planned')
else:
    g = json.load(open(sys.argv[2])); m = json.load(open(sys.argv[3]))
    json.dump(content(g, m), open(sys.argv[4], 'w'), ensure_ascii=False, indent=1)
    print('content ok')
