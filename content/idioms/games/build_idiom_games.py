"""Builds the 3 "Idioms In Pictures" quiz games. Every question shows the owner's own
poster cartoon for THAT idiom (uploaded to the media library), the idiom with its
example sentence, and 4 meanings (1 right, 3 from other idioms in the same game).
Run: python3 -I build_idiom_games.py <media.json> <out.json>"""
import json, random, sys, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
D = {x['n']: x for x in json.load(open(os.path.join(HERE, '..', 'idioms.json')))}
MEANING = {
    197: 'Very easy to do', 137: 'Feeling a little ill', 143: 'Start a friendly talk with new people',
    112: 'Go to bed', 111: 'Sound familiar', 132: 'In the same difficult situation',
    139: 'Start again from the beginning', 136: 'Agree with someone', 152: 'Doing it late is better than not doing it',
    122: 'Feel too nervous to do something you planned', 155: 'Accept things as they happen', 160: 'Keep money for a difficult time later',
    146: 'Tell a secret by mistake', 140: 'Avoid saying the main point', 138: 'Now it is your turn to decide or act',
    145: 'Something bad that turns out to be good', 128: 'The final problem that makes you lose patience', 113: 'Do something too early',
    92: 'Deal with a problem only when it happens', 121: 'Understand the hidden meaning', 125: 'A small part of a much bigger problem',
    147: 'Decide as things happen, without a plan', 148: 'Ignore someone on purpose', 141: 'Do more than you are asked',
    85: 'Start behaving in a better way', 51: 'Be very careful not to upset someone', 43: 'Understand something from the facts you have',
    72: 'I cannot understand it at all', 94: 'Be careful now to avoid trouble later', 108: 'A difficult problem or person',
    109: 'A guess made with very little information', 129: 'Take on more work than you can manage', 131: 'Do a hard thing you have been avoiding',
    89: 'Stop something that is failing before you lose more', 119: 'Try every possible way', 168: 'Give permission to start',
}
GAMES = {
    4281: ('Idioms In Pictures 1', [197, 137, 143, 112, 111, 132, 139, 136, 152, 122, 155, 160]),
    4283: ('Idioms In Pictures 2', [146, 140, 138, 145, 128, 113, 92, 121, 125, 147, 148, 141]),
    4285: ('Idioms In Pictures 3', [85, 51, 43, 72, 94, 108, 109, 129, 131, 89, 119, 168]),
}
EXAMPLE_FIX = {152: 'You finally replied. Better late than never!', 160: 'I always save a part of my pocket money for a rainy day.'}

media = json.load(open(sys.argv[1]))
out = {}
for gid, (title, ns) in GAMES.items():
    rnd = random.Random(gid)
    blocks = []
    for n in ns:
        idiom = D[n]['idiom']
        ex = EXAMPLE_FIX.get(n, D[n]['example'])
        wrong = rnd.sample([MEANING[m] for m in ns if m != n], 3)
        opts = [('* ', MEANING[n])] + [('- ', w) for w in wrong]
        rnd.shuffle(opts)
        blocks.append('\n'.join(['img:' + media[str(n)]['url'],
                                 'What does "%s" mean? Example: %s' % (idiom, ex)] + [a + b for a, b in opts]))
    content = '\n\n'.join(blocks)
    assert not re.search('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50]', content)
    out[str(gid)] = {'title': title, 'type': 'quiz', 'status': 'draft', 'content': content,
                     'description': 'Look at each picture, read the idiom and its example, then choose what it means.'}
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
print('ok', {k: v['content'].count('img:') for k, v in out.items()})
