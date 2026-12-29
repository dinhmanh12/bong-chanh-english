"""Ghép nguon/*.txt thành data/*.js.  Chạy: python3 nguon/build.py [--loi]
Cú pháp hskN.txt: @ tên Hán | tên Việt; O mục tiêu; V từ khoá; D người: câu = dịch; T tiêu đề bài đọc;
G ngữ pháp (= công thức, - ghi chú, > ví dụ = dịch); Q câu hỏi / đúng / sai... | giải thích; R câu hỏi đọc hiểu;
W đề viết; N ghi chú; X từ|pinyin|nghĩa (từ ngoài danh sách). Cách các từ bằng dấu cách; đổi âm đọc: 还{huán}."""
import re, json, sys, os
from unicodedata import normalize as U
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '..', 'data')
HAN = r'\u3400-\u9fff'
def syl(p):  # nối âm tiết: hái zi -> háizi, tránh nhầm bằng dấu '
    o = ''
    for s in p.split():
        if s == 'r': o += 'r'; continue
        o += ("'" if o and U('NFD', s)[0] in 'aeoAEO' and o[-1].isalpha() else '') + s
    return o
def flat(hz, p):  # 一 và 不 luôn ghi thanh gốc
    ps = p.split(); hs = [c for c in hz if re.match(f'[{HAN}]', c)]
    if len(ps) == len(hs):
        ps = [('yī' if c == '一' and s in ('yí', 'yì') else 'bù' if c == '不' and s == 'bú' else s) for c, s in zip(hs, ps)]
    return ' '.join(ps)
W = {}; D = {}
for l in range(1, 8):
    W[l] = []
    for r in open(f'{H}/tu-vung/w{l}.txt', encoding='utf8'):
        h, t, p, v, m = r.rstrip('\n').split('\t'); p = flat(h, p)
        W[l].append([h, syl(p), v, m] + ([t] if t != h else [])); D.setdefault(h, []).append([syl(p), v, m, l])
err = []; chars = set(); XL = {}; XA = {}
for l in ['chung', *range(1, 8)]:  # từ ngoài danh sách
    XL[l] = {}
    for r in U('NFC', open(f'{H}/' + ('chung.txt' if l == 'chung' else f'hsk{l}.txt'), encoding='utf8').read()).split('\n'):
        if r.startswith('X '):
            h, p, m = r[2:].split('|'); XL[l][h] = [syl(flat(h, p)), m]; XA.setdefault(h, XL[l][h])
def build(l):
    txt = U('NFC', open(f'{H}/hsk{l}.txt', encoding='utf8').read()); L = []; gl = {}
    X = XL[l]
    def look(h):
        if h in X:  # nghĩa soạn cho bài này; mượn Hán Việt và cấp từ danh sách
            d = next((x for x in D.get(h, []) if x[0].lower() == X[h][0].lower()), None)
            return [X[h][0], d[1] if d else '', X[h][1], d[3] if d else 0]
        if h in D: return D[h][0]
        if h in XA: return [XA[h][0], '', XA[h][1], 0]
        m = re.match(r'^(.+)(着|们|了|过)$', h)
        if m and (m[1] in D or m[1] in X):
            b = look(m[1]); return [b[0] + {'着': 'zhe', '们': 'men', '了': 'le', '过': 'guo'}[m[2]], '', b[2] + {'着': ' (đang)', '们': ' (số nhiều)', '了': ' (rồi)', '过': ' (từng)'}[m[2]], b[3]]
        if len(h) == 2 and h[0] == h[1] and h[0] in D: b = D[h[0]][0]; return [b[0] + b[0], '', b[2] + ' (lặp lại)', b[3]]
        if re.match('^[一二三四五六七八九十百千零两半]+$', h):
            N = dict(zip('一二三四五六七八九十百千零两半', 'yī èr sān sì wǔ liù qī bā jiǔ shí bǎi qiān líng liǎng bàn'.split())); return [''.join(N[c] for c in h), '', 'số ' + num(h), 1]
        if len(h) == 2 and h[0] == '第': return ['dì' + look(h[1])[0], '', 'thứ ' + num(h[1]), 1]
        return None
    def num(h):
        d = dict(zip('零一二三四五六七八九两', [0,1,2,3,4,5,6,7,8,9,2])); t = 0; c = 0
        for x in h:
            if x in d: c = d[x]
            else: t += (c or 1) * {'十': 10, '百': 100, '千': 1000}.get(x, 1); c = 0
        return str(t + c)
    def toks(s, cur):
        o = []
        for ch in s.split():
            for t in re.findall(rf'[{HAN}]+(?:\{{[^}}]+\}})?|[^{HAN}]+', ch):
                m = re.match(rf'^([{HAN}]+)(?:\{{([^}}]+)\}})?$', t)
                if not m: o.append(t); continue
                h, p = m[1], m[2]; chars.update(h); g = look(h)
                if p: g = next((x for x in D.get(h, []) if x[0] == p), [p, '', (g or ['', '', ''])[2], 0]); gl[h + '|' + p] = g; o.append(h + '|' + p); continue
                if g is None: err.append(f'HSK{l} "{h}" chưa có nghĩa'); g = ['', '', '', 0]
                gl[h] = g; o.append(h)
        return o
    def pair(s, cur):
        i = s.rindex(' = '); return toks(s[:i], cur), s[i + 3:].strip()
    def q(s):
        a, _, x = s.partition(' | '); p = [y.strip() for y in a.split(' / ')]
        if len(p) != 5 or len(set(p[1:])) != 4: err.append(f'HSK{l} câu hỏi sai dạng: {s[:50]}')
        chars.update(re.findall(f'[{HAN}]', s)); return {'q': p[0], 'a': p[1:], 'x': x.strip()}
    c = None
    for r in txt.split('\n'):
        if not r.strip(): continue
        k, s = r[0], r[2:].strip()
        if k == '@':
            z, v = [y.strip() for y in s.split(' | ')]; c = {'z': z, 't': v, 'o': [], 'v': [], 'd': [], 'g': [], 'q': [], 'r': [], 'w': ''}; L.append(c)
        elif k == 'O': c['o'] = [y.strip() for y in s.split(';')]
        elif k == 'V':
            for h in dict.fromkeys(s.split()):
                if '{' in h: c['v'] += [t for t in toks(h, c)]; continue
                g = look(h)
                if g is None: err.append(f'HSK{l} {c["t"]}: từ khoá "{h}" chưa có nghĩa'); continue
                gl[h] = g; chars.update(h); c['v'].append(h)
        elif k == 'T': a, b = pair(s, c); c['tt'] = {'t': a, 'vi': b}
        elif k == 'D':
            m = re.match(rf'^([{HAN}]+): (.*)$', s); a, b = pair(m[2] if m else s, c); c['d'].append({'s': m[1] if m else '', 't': a, 'vi': b})
        elif k == 'G': c['g'].append({'t': s, 'f': [], 'n': [], 'e': []})
        elif k == '=': c['g'][-1]['f'].append(s)
        elif k == '-': c['g'][-1]['n'].append(s)
        elif k == '>': a, b = pair(s, c); c['g'][-1]['e'].append({'t': a, 'vi': b})
        elif k in 'QR': c[k.lower()].append(q(s))
        elif k == 'W': c['w'] = s
        elif k == 'N': c['n'] = s
        elif k != 'X': err.append('dòng lạ: ' + r[:40])
    for c in L:  # thêm từ đúng cấp có trong bài
        for t in [y for d in c['d'] for y in d['t']] + [y for g in c['g'] for e in g['e'] for y in e['t']]:
            h = t.split('|')[0]
            if len(c['v']) < 26 and h in gl and h not in c['v'] and D.get(h) and gl[h][3] == l and D[h][0][3] == l: c['v'].append(h)
    return L, gl
os.makedirs(OUT, exist_ok=True); J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
sm = {}
for l in range(1, 8):
    L, gl = build(l); cs = ''.join(dict.fromkeys(U('NFC', open(f'{H}/tu-vung/c{l}.txt', encoding='utf8').read()).split())); chars.update(cs)
    open(f'{OUT}/l{l}.js', 'w', encoding='utf8').write(f'ZH.put({l},{J(L)},{J(gl)});\n')
    open(f'{OUT}/w{l}.js', 'w', encoding='utf8').write(f'ZH.words({l},{J(W[l])},{J(cs)});\n')
    sm[l] = {'n': len(L), 'w': len(W[l]), 'c': len(cs), 'l': [[c['z'], c['t']] for c in L]}
open(f'{OUT}/muc-luc.js', 'w', encoding='utf8').write(f'ZH.index={J(sm)};\n')
open('/tmp/chars.txt', 'w').write(''.join(sorted(c for c in chars if re.match(f'[{HAN}]', c))))
print({l: (s['n'], s['w'], s['c']) for l, s in sm.items()}, len(chars)); print(len(err), '; '.join(dict.fromkeys(err)))
