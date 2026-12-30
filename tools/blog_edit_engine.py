"""Small engine to edit WordPress post HTML (Gutenberg or classic).
ops: ('sub', old, new)                  exact substring of raw content
     ('rep', needle, new_inner)         element (p/li/h1-6) whose text contains needle gets new inner HTML
     ('range', start_needle, end_needle, new_html)  top-level blocks from the one containing start to the one containing end are replaced
"""
import re, html

def text(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s))

def top_blocks(raw):
    """Top-level Gutenberg blocks, plus plain HTML elements (h1-6, p, ul, ol, hr, table, blockquote) outside them."""
    gb = []; depth = 0; start = None
    orphan = [(m.start(), m.end()) for m in re.finditer(r'<p>\s*<!-- /?wp:[^>]*?-->\s*</p>', raw)]
    for m in re.finditer(r'<!-- (/?)wp:([a-z0-9/-]+)(.*?)(/?)-->', raw, re.S):
        if any(a <= m.start() < b for a, b in orphan): continue
        closing, selfc = m.group(1) == '/', m.group(4) == '/'
        if selfc:
            if depth == 0: gb.append((m.start(), m.end()))
            continue
        if not closing:
            if depth == 0: start = m.start()
            depth += 1
        else:
            depth -= 1
            if depth == 0: gb.append((start, m.end()))
    out = []; pos = 0
    def plain(a, b):
        for m in re.finditer(r'<(h[1-6]|p|ul|ol|blockquote|table)\b[^>]*>.*?</\1>|<hr\s*/?>', raw[a:b], re.S):
            out.append((a + m.start(), a + m.end()))
    if depth != 0: raise ValueError('unbalanced block comments')
    for a, b in gb:
        plain(pos, a); out.append((a, b)); pos = b
    plain(pos, len(raw))
    return out

def is_gut(raw):
    return raw.lstrip().startswith('<!-- wp:')

def apply(raw, ops, log):
    for op in ops:
        kind = op[0]
        if kind == 'sub':
            n = raw.count(op[1])
            if n != 1: log.append(f'sub x{n}: {op[1][:70]}'); continue
            raw = raw.replace(op[1], op[2])
        elif kind == 'rep':
            ms = [m for m in re.finditer(r'<(p|li|h[1-6])(\b[^>]*)>(.*?)</\1>', raw, re.S) if op[1] in text(m.group(3))]
            if len(ms) != 1: log.append(f'rep x{len(ms)}: {op[1][:70]}'); continue
            m = ms[0]
            raw = raw[:m.start(3)] + op[2] + raw[m.end(3):]
        elif kind == 'range':
            bl = top_blocks(raw)
            si = [i for i, (a, b) in enumerate(bl) if op[1] in text(raw[a:b])]
            ei = [i for i, (a, b) in enumerate(bl) if op[2] in text(raw[a:b])]
            if len(si) != 1 or len(ei) != 1 or ei[0] < si[0]: log.append(f'range {len(si)}/{len(ei)}: {op[1][:40]} .. {op[2][:40]}'); continue
            raw = raw[:bl[si[0]][0]] + op[3] + raw[bl[ei[0]][1]:]
        else:
            log.append('bad op')
    return raw

def blocks(gut, items):
    """items: list of ('h2'|'h3'|'p', html)"""
    out = []
    for tag, inner in items:
        if not gut:
            out.append(f'<{tag}>{inner}</{tag}>'); continue
        if tag == 'h2':
            out.append('<!-- wp:heading {"style":{"elements":{"link":{"color":{"text":"var:preset|color|vivid-purple"}}}},"textColor":"vivid-purple","fontSize":"large"} -->\n'
                       f'<h2 class="wp-block-heading has-vivid-purple-color has-text-color has-link-color has-large-font-size">{inner}</h2>\n<!-- /wp:heading -->')
        elif tag == 'h3':
            out.append(f'<!-- wp:heading {{"level":3}} -->\n<h3 class="wp-block-heading">{inner}</h3>\n<!-- /wp:heading -->')
        else:
            out.append(f'<!-- wp:paragraph -->\n<p>{inner}</p>\n<!-- /wp:paragraph -->')
    return '\n\n'.join(out)
