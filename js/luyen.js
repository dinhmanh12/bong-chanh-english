/* Luyện thêm theo dạng bài, đề luyện của học sinh, cẩm nang ngữ pháp.
   Dữ liệu: js/data/more.js, m6.js đến m9.js (bài tập), js/data/np.js (ngữ pháp). Đề dựng theo mầm cố định nên Đề số 1 ở máy nào cũng giống nhau */
const moreOf = u => BC.more[u.id];
const und = s => esc(s).replace(/\[(.+?)\]/g, '<u>$1</u>');
const rng = s => { let h = 1779033703; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19; return () => { h = h + 0x6d2b79f5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Phát âm và trọng âm ---------- */
const AM = `/æ/ h[a]t m[a]p b[a]g f[a]mily|/eɪ/ l[a]te g[a]me n[a]me pl[a]ce
/iː/ s[ea]t t[ea]ch cl[ea]n sp[ea]k|/e/ br[ea]d h[ea]d w[ea]ther h[ea]lthy
/ʌ/ s[u]n c[u]p l[u]nch [u]ncle|/juː/ [u]se m[u]sic st[u]dent [u]niform
/ɒ/ h[o]t st[o]p cl[o]ck d[o]ctor|/əʊ/ h[o]me ph[o]ne [o]pen n[o]tebook
/ʌ/ m[o]ther br[o]ther l[o]ve m[o]nkey|/ɒ/ b[o]x sh[o]p r[o]ck pr[o]blem
/ɪ/ b[i]g f[i]sh v[i]sit k[i]tchen|/aɪ/ l[i]ke n[i]ne wr[i]te cl[i]mb
/uː/ sch[oo]l f[oo]d m[oo]n t[oo]th|/ʊ/ b[oo]k l[oo]k f[oo]t c[oo]k
/aʊ/ h[ou]se m[ou]se cl[ou]d ar[ou]nd|/ʌ/ y[ou]ng c[ou]ntry t[ou]ch c[ou]sin
/əʊ/ sl[ow] sn[ow] wind[ow] yell[ow]|/aʊ/ n[ow] h[ow] t[ow]n br[ow]n
/tʃ/ [ch]air [ch]ild lun[ch] [ch]eap|/k/ s[ch]ool [ch]emistry stoma[ch] or[ch]estra
/k/ [c]ake [c]at [c]old [c]lass|/s/ [c]ity [c]entre [c]inema ni[c]e
/g/ [g]ame [g]ood [g]arden be[g]in|/dʒ/ [g]iant [g]ym oran[g]e villa[g]e
/θ/ [th]ink [th]ree heal[th]y bir[th]day|/ð/ [th]is mo[th]er wea[th]er toge[th]er
/s/ hou[s]e thi[s] gue[s]s mou[s]e|/z/ mu[s]ic vi[s]it rea[s]on mu[s]eum
/ʃ/ sta[ti]on na[ti]on educa[ti]on celebra[ti]on|/tʃ/ ques[ti]on sugges[ti]on diges[ti]on exhaus[ti]on
/eə/ ch[air] h[air] f[air] st[air]s|/ɪə/ n[ear] h[ear] y[ear] [ear]
/ɜː/ b[ir]d g[ir]l sh[ir]t th[ir]ty|/aɪə/ f[ir]e h[ir]e t[ir]ed w[ir]e
/ɑː/ c[ar] p[ar]k f[ar]m m[ar]ket|/ɔː/ w[ar] w[ar]m aw[ar]d tow[ar]ds
/ɔː/ m[or]ning sh[or]t f[or]k h[or]se|/ɜː/ w[or]k w[or]d w[or]ld w[or]m
/iː/ f[ee]t gr[ee]n str[ee]t sl[ee]p|/ɪə/ b[ee]r d[ee]r ch[ee]r engin[ee]r
/eɪ/ r[ai]n tr[ai]n w[ai]t p[ai]nt|/e/ s[ai]d ag[ai]n ag[ai]nst mount[ai]neer
/aɪ/ fl[y] sk[y] m[y] tr[y]|/i/ happ[y] funn[y] cit[y] famil[y]
/z/ play[s] dog[s] pen[s] car[s]|/s/ cat[s] book[s] map[s] cook[s]
/ɪz/ watch[es] box[es] wash[es] bus[es]|/z/ go[es] potato[es] tomato[es] hero[es]
/s/ laugh[s] stop[s] want[s] work[s]|/z/ live[s] run[s] clean[s] read[s]
/t/ work[ed] stopp[ed] wash[ed] laugh[ed]|/d/ play[ed] clean[ed] liv[ed] open[ed]
/ɪd/ want[ed] need[ed] visit[ed] decid[ed]|/t/ look[ed] help[ed] watch[ed] miss[ed]
/d/ enjoy[ed] listen[ed] call[ed] arriv[ed]|/ɪd/ start[ed] add[ed] invit[ed] collect[ed]
/h/ [h]ouse [h]appy [h]ospital [h]abit|câm (không đọc) [h]our [h]onest [h]onour r[h]yme
/k/ [k]ey [k]itchen [k]ind [k]eep|câm (không đọc) [k]now [k]nife [k]nee [k]nock
/w/ [w]ater [w]inter [w]eek [w]indow|câm (không đọc) [w]rite [w]rong [w]rist ans[w]er
/f/ lau[gh] enou[gh] cou[gh] tou[gh]|câm (không đọc) hi[gh] ni[gh]t dau[gh]ter ei[gh]t
/juː/ f[ew] n[ew]s n[ew] neph[ew]|/uː/ gr[ew] bl[ew] fl[ew] cr[ew]
/ə/ [a]bout [a]go sof[a] banan[a]|/æ/ [a]pple [a]ctive tr[a]ffic n[a]tural
/æ/ c[a]ndle tr[a]vel h[a]bit [a]nimal|/ɑː/ f[a]ther [a]sk cl[a]ss b[a]th
/eɪ/ d[a]nger n[a]ture b[a]sic f[a]mous|/æ/ [a]ttic f[a]ctory g[a]llery v[a]lley
/e/ t[e]nt [e]mpty h[e]lp [e]ducate|/ɪ/ d[e]cide b[e]gin r[e]peat [e]xam
/aɪ/ s[i]lent w[i]ld f[i]nal dr[i]ver|/ɪ/ w[i]nter ch[i]ldren l[i]ve m[i]nute`.split('\n').map(l => l.split('|').map(g => { const m = /^(câm \(không đọc\)|\S+) (.+)$/.exec(g); return { s: m[1], w: m[2].split(' ') }; }));
AM.find(g => g[0].s === '/eɪ/' && g[1].s === '/e/')[1].w.pop(); AM.find(g => g[1].s.startsWith('câm') && g[1].w.includes('r[h]yme'))[1].w.pop();
const amQ = (i, r) => { const g = AM[i % AM.length], sw = r() < .5, [A, B] = sw && g[1].w.length > 2 ? [g[1], g[0]] : g, o = mix(B.w, r)[0], c = s => s.replace(/[[\]]/g, ''); return { k: 'mc', u: 1, tag: 'Chọn từ có phần gạch chân phát âm khác ba từ còn lại', q: 'Từ nào phát âm khác?', a: [o, ...mix(A.w, r).slice(0, 3)], x: `Phần gạch chân của “${c(o)}” ${/^câm/.test(B.s) ? 'là âm câm' : 'đọc là ' + B.s}, ba từ còn lại ${/^câm/.test(A.s) ? 'là âm câm' : 'đọc là ' + A.s}.` }; };
/* Vị trí trọng âm đọc từ phiên âm; bỏ những từ khó đếm âm tiết */
const NG = /eɪ|aɪ|ɔɪ|əʊ|aʊ|eə|ʊə|iː|ɑː|ɔː|uː|ɜː|[ɪeæʌɒʊəiua]/g;
const stressOf = v => { const w = v.w, i = (v.i || '').replace(/[,;(].*/, ''); if (w === 'concentrate' || !/^[a-z]+$/i.test(w) || !i.includes('ˈ') || i.split('ˈ').length > 2 || /aɪə|aʊə|ɪə|iə|eɪə|əʊə|uə|\s/.test(i) || /[^ɪeæʌɒʊəiuaːrɜɔɑ][lnm](t|d|z|s)?$/.test(i)) return null; const n = (i.match(NG) || []).length, p = (i.split('ˈ')[0].match(NG) || []).length + 1; return n > 1 && n < 5 && p <= n ? { w, i, n, p } : null; };
const stressPool = us => { const s = new Map(); us.flatMap(u => u.v).forEach(v => { const x = stressOf(v); if (x) s.set(x.w.toLowerCase(), x); }); return [...s.values()]; };
function stressQ(pool, near, r, used) {
  const T = ['nhất', 'hai', 'ba', 'tư'];
  for (const o of mix(near, r)) { if (used.has(o.w)) continue; const c = mix([1, 2, 3, 4], r).map(p => pool.filter(x => x.n === o.n && x.p === p && p !== o.p && !used.has(x.w))).filter(a => a.length > 2)[0]; if (!c) continue; const t = mix(c, r).slice(0, 3); [o, ...t].forEach(x => used.add(x.w));
    return { k: 'mc', tag: 'Chọn từ có trọng âm rơi vào âm tiết khác ba từ còn lại', q: 'Từ nào có trọng âm khác?', a: [o.w, ...t.map(x => x.w)], x: `“${o.w}” /${o.i}/ nhấn âm tiết thứ ${T[o.p - 1]}, ba từ còn lại nhấn âm tiết thứ ${T[t[0].p - 1]}.` }; }
  return null;
}

/* ---------- Các phần dùng chung cho luyện theo dạng, đề luyện và phiếu in ---------- */
const PT = {
  am: qs => ({ t: 'Chọn từ có phần gạch chân phát âm khác ba từ còn lại', qs: qs.map(q => ({ ...q, tag: '', q: '' })) }),
  ta: qs => ({ t: 'Chọn từ có trọng âm chính khác ba từ còn lại', qs: qs.map(q => ({ ...q, tag: '', q: '' })) }),
  mc: qs => ({ t: 'Chọn đáp án đúng để hoàn thành câu', qs: qs.map(Q.mc) }),
  syn: qs => ({ t: 'Chọn từ đồng nghĩa hoặc trái nghĩa với từ gạch chân', qs: qs.map(q => ({ ...Q.mc(q), u: 1, note: q.syn ? 'Đồng nghĩa' : 'Trái nghĩa' })) }),
  gt: qs => ({ t: 'Chọn câu đáp lại phù hợp', qs: qs.map(Q.mc) }),
  tb: M => ({ t: 'Đọc thông báo và chọn đáp án đúng', ctx: M.n, qs: M.n.q.map(Q.mc) }),
  cl: (c, n) => ({ t: 'Chọn từ thích hợp cho mỗi chỗ trống trong đoạn văn', ctx: c, qs: c.q.slice(0, n || 9).map((a, i) => ({ k: 'mc', q: `Chỗ trống (${i + 1})`, a, x: '' })) }),
  rd: L => ({ t: 'Đọc bài và chọn đáp án đúng', ctx: L, qs: L.q.map(Q.mc) }),
  tf: L => ({ t: 'Dựa vào bài đọc trên, chọn Đúng hoặc Sai', same: L, qs: L.tf.map(s => ({ k: 'mc', tf: 1, q: s.q, a: s.ok ? ['Đúng', 'Sai'] : ['Sai', 'Đúng'], x: '' })) }),
  wf: ws => ({ t: 'Viết dạng đúng của từ trong ngoặc', qs: ws.map(w => ({ ...Q.wr(w), tag: 'Viết dạng đúng của từ trong ngoặc' })) }),
  gap: ws => ({ t: 'Điền từ thích hợp hoặc chia động từ trong ngoặc', qs: ws.map(Q.wr) }),
  fix: ws => ({ t: 'Sửa phần gạch chân cho đúng', qs: ws.map(Q.wr) }),
  rw: ws => ({ t: 'Viết tiếp câu thứ hai sao cho nghĩa không đổi', qs: ws.map(Q.wr) }),
  ng: d => ({ t: 'Nghe hội thoại và chọn đáp án đúng', nghe: d, qs: d.q.map(Q.mc) }),
  od(o, r) {
    const p = mix([0, 1, 2, 3, 4], r), L = 'abcde', key = a => a.map(i => L[p.indexOf(i)]).join(' - '), ok = key([0, 1, 2, 3, 4]), bad = new Set(), sw = [[0, 2, 1, 3, 4], [0, 1, 3, 2, 4], [1, 0, 2, 3, 4], [0, 1, 2, 4, 3], [0, 3, 2, 1, 4], [2, 1, 0, 3, 4]]; mix(sw, r).forEach(s => bad.size < 3 && bad.add(key(s)));
    return { t: 'Chọn thứ tự đúng để tạo thành đoạn văn hoặc bức thư', ctx: { t: o.t, l: p.map((i, n) => `${L[n]}. ${o.l[i]}`) }, qs: [{ k: 'mc', q: 'Thứ tự nào đúng?', a: [ok, ...bad], x: o.l.join(' ') }] };
  }
};
const DANG = [
  { k: 'd1', t: 'Phát âm, trọng âm', d: 'Tìm từ có âm hoặc trọng âm khác', n: 10 }, { k: 'd2', t: 'Từ vựng', d: 'Đồng nghĩa, trái nghĩa, dạng đúng của từ', n: 12 }, { k: 'd3', t: 'Ngữ pháp', d: 'Trắc nghiệm, điền từ, sửa lỗi', n: 18 },
  { k: 'd4', t: 'Giao tiếp, thông báo', d: 'Đáp lại lời nói, đọc biển báo, xếp đoạn', n: 6 }, { k: 'd5', t: 'Viết lại câu', d: 'Giữ nguyên nghĩa của câu gốc', n: 9 }, { k: 'd6', t: 'Đọc và điền đoạn', d: 'Điền đoạn văn, đọc hiểu, đúng hay sai', n: 12 }];
function dangParts(u, k, r = Math.random) {
  const M = moreOf(u), B = bankOf(u); if (!M) return [];
  if (k === 'd1') { const near = stressPool([u]), pool = stressPool(DB.all(u.grade).filter(x => x.no <= Math.max(3, u.no))), used = new Set(), ta = []; while (ta.length < 5) { const q = stressQ(pool, near, r, used) || stressQ(pool, pool, r, used); if (!q) break; ta.push(q); } return [PT.am(mix(AM.map((_, i) => i), r).slice(0, 10 - ta.length).map(i => amQ(i, r))), PT.ta(ta)]; }
  if (k === 'd2') return [PT.syn(mix(M.s, r)), PT.wf(mix(M.w, r)), PT.mc(mix(u.v, r).slice(0, 3).map(v => ({ ...Q.word(v, u), tag: '' })))];
  if (k === 'd3') return [PT.mc(mix(M.a, r)), PT.gap(mix(M.b.filter(x => x.t === 'gap'), r)), PT.fix(mix(M.b.filter(x => x.t === 'fix'), r))];
  if (k === 'd4') return [PT.gt(mix(M.e, r)), PT.tb(M), PT.od(M.o, r)];
  if (k === 'd5') return [PT.rw(mix([...M.r, ...B.c.filter(x => x.t === 'rw')], r))];
  return [PT.cl(M.c), PT.rd(M.l), PT.tf(M.l)];
}
const ctxText = c => (c.t ? c.t + '\n' : '') + (c.l ? c.l.join('\n') : c.p);
/* Đưa các phần về dạng từng câu một cho runQuiz */
const flat = P => P.flatMap(p => p.qs.map(q => ({ ...q, tag: q.note ? `Chọn từ ${q.note.toLowerCase()} với từ gạch chân` : p.t, ctx: p.ctx || p.same ? ctxText(p.ctx || p.same) : '', q: q.q || 'Chọn một từ' })));
{ const set0 = Q.set; Q.set = (u, k) => {
  if (/^d[1-6]$/.test(k)) return flat(dangParts(u, k)); const M = moreOf(u), B = bankOf(u); if (!M || !B) return set0(u, k);
  /* Mức 1 đến 3 lấy câu từ hai nguồn nên mỗi lần làm lại gặp câu khác */
  const v = shuffle(u.v), o = Q.orderable(u), fx = [...B.c, ...M.b].filter(x => x.t === 'fix'), rw = [...B.c, ...M.r].filter(x => x.t === 'rw');
  if (k === 'm1') return [...pick([...B.a, ...M.a], 10).map(Q.mc), Q.mean(v[0], u), Q.word(v[1], u)];
  if (k === 'm2') return [...pick([...B.b, ...M.b.filter(x => x.t === 'gap'), ...M.w], 9).map(Q.wr), Q.order(pick(o, 1)[0] || v[0]), ...v.slice(4, 6).map(Q.type)];
  if (k === 'm3') return [...pick(fx, 5), ...pick(rw, 5)].map(Q.wr);
  return set0(u, k);
}; }
function dangBox(b, u) {
  if (!moreOf(u)) return; const s = document.createElement('section'), st = () => DB.s.stars[u.id] || {}; s.className = 'deck';
  s.innerHTML = `<div><h2>Luyện theo dạng bài</h2><p>Sáu dạng hay gặp trong đề kiểm tra. Yếu dạng nào thì chọn dạng đó.</p></div><div class="dgs">${DANG.map(d => `<button class="dg" data-d="${d.k}"><b>${d.t}</b>${d.d}<span data-s="${d.k}"></span></button>`).join('')}</div><div></div><p class="row"><a class="btn b2" href="#/de/${u.grade}/q${u.no}/1">${ic('clock')} Đề 15 phút Unit ${u.no}</a><a class="btn b2" href="#/de/${u.grade}/h${u.no}/1">${ic('clock')} Đề 45 phút Unit ${u.no}</a><a class="btn b2" href="#/de/${u.grade}">Tất cả đề lớp ${u.grade}</a></p>`; b.append(s);
  const box = s.children[2], paint = () => DANG.forEach(d => { $(`[data-s="${d.k}"]`, s).innerHTML = starRow(st()[d.k] || 0) + ` ${d.n} câu`; }); paint();
  const start = k => { const d = DANG.find(x => x.k === k), q = document.createElement('div'); box.replaceChildren(q); runQuiz(q, Q.set(u, k), { title: d.t, retry: () => start(k), onDone: r => { award(u.id, k, r.st, r.right * 6); paint(); } }); q.style.scrollMarginTop = '160px'; q.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  $('.dgs', s).onclick = e => { const x = e.target.closest('[data-d]'); if (x) start(x.dataset.d); };
}
{ const x0 = Student.l_x; Student.l_x = function (b, u) { x0.call(this, b, u); dangBox(b, u); }; }

/* ---------- Đề luyện ---------- */
const PV = { g1: ['Giữa học kì 1', 1, 3, 4], c1: ['Cuối học kì 1', 1, 6, 6], g2: ['Giữa học kì 2', 7, 9, 4], c2: ['Cuối học kì 2', 7, 12, 6], n: ['Tổng ôn cả năm', 1, 12, 10] };
const pvName = (g, s) => s === 'n' && g === 9 ? 'Ôn thi vào lớp 10' : PV[s][0];
const deInfo = (g, s) => { if (!GRADES[g]) return null; if (PV[s]) return { t: pvName(g, s), sub: `Unit ${PV[s][1]} đến ${PV[s][2]}`, n: PV[s][3], m: 60, c: 40 }; const m = /^([qh])(\d+)$/.exec(s), u = m && BC.units.find(x => x.grade === g && x.no === +m[2]); return u ? { t: `Unit ${u.no}: ${DB.get(u.id).en}`, sub: m[1] === 'q' ? 'Đề 15 phút' : 'Đề 45 phút', n: m[1] === 'q' ? 3 : 1, m: m[1] === 'q' ? 15 : 45, c: m[1] === 'q' ? 20 : 30, u } : null; };
const deList = g => [...Object.keys(PV), ...BC.units.filter(u => u.grade === g).flatMap(u => ['q' + u.no, 'h' + u.no])];
function makeDe(g, s, n) {
  const I = deInfo(g, s); if (!I || !(n >= 1 && n <= I.n)) return null;
  const us = I.u ? [I.u] : BC.units.filter(u => u.grade === g && u.no >= PV[s][1] && u.no <= PV[s][2]), r = rng(`${g}${s}${n}`), B = u => BC.bank[u.id], M = u => BC.more[u.id], quick = s[0] === 'q', one = !!I.u;
  /* Mỗi đề lấy một đoạn kế tiếp trong danh sách đã xáo cố định, nên các đề cùng phạm vi ít trùng câu nhất có thể */
  const take = (key, f, c) => { const R = rng(`${g}${s}${key}`), L = mix(us, R).map(u => mix(f(u), R)), all = []; for (let i = 0; L.some(l => i < l.length); i++) L.forEach(l => l[i] && all.push(l[i])); return Array.from({ length: Math.min(c, all.length) }, (_, i) => all[((n - 1) * c + i) % all.length]); };
  const cyc = (key, f) => { const a = mix(us, rng(`${g}${s}${key}`)); const L = f(a); return L[(n - 1) % L.length]; };
  const near = stressPool(us), pool = stressPool(BC.units.filter(u => u.grade === g && u.no <= Math.max(3, us[us.length - 1].no))), used = new Set(), ta = c => { const o = []; while (o.length < c) { const q = stressQ(pool, near, r, used) || stressQ(pool, pool, r, used); if (!q) break; o.push(q); } return o; };
  const am = c => { const o = mix(AM.map((_, i) => i), rng(`${g}${s}am`)); return Array.from({ length: c }, (_, i) => amQ(o[((n - 1) * c + i) % o.length], r)); };
  const fix = u => [...B(u).c, ...M(u).b].filter(x => x.t === 'fix'), rw = u => [...M(u).r, ...B(u).c.filter(x => x.t === 'rw'), ...B(u).d], gap = u => [...B(u).b, ...M(u).b.filter(x => x.t === 'gap')], mcs = u => [...B(u).a, ...M(u).a];
  const dl = u => BC.deep[u.id].d; let P;
  if (quick) P = [PT.am(am(1)), PT.ta(ta(2)), PT.mc(take('a', mcs, 6)), PT.syn(take('s', u => M(u).s, 1)), PT.gt(take('e', u => M(u).e, 1)), PT.gap(take('b', gap, 4)), PT.wf(take('w', u => M(u).w, 2)), PT.fix(take('f', fix, 1)), PT.rw(take('r', rw, 2))];
  else if (one) { const u = us[0]; P = [PT.ng(dl(u)), PT.ta(ta(2)), PT.syn(take('s', x => M(x).s.slice(-2), 2)), PT.tb(M(u)), PT.cl(M(u).c), PT.rd(M(u).l), PT.tf(M(u).l), PT.od(M(u).o, r), PT.fix(take('f', x => fix(x).slice(-3), 2)), PT.rw(take('r', x => B(x).d, 3))]; }
  else {
    const u1 = cyc('l', a => a), c = cyc('c', a => [...a.map(u => M(u).c), ...a.map(u => B(u).cl)]), np = s === 'n' ? mix(BC.np.filter(x => x.lop <= g).flatMap(x => x.a.filter(q => q.q.includes('___'))), rng(`${g}np`)) : [];
    P = [PT.ng(dl(cyc('n', a => a))), PT.am(am(2)), PT.ta(ta(2)), PT.mc(take('a', mcs, np.length ? 4 : 7)), PT.syn(take('s', u => M(u).s, 2)), PT.gt(take('e', u => M(u).e, 2)), PT.tb(M(cyc('t', a => a))), PT.cl(c, 5), PT.rd(M(u1).l), PT.tf(M(u1).l), PT.od(M(cyc('o', a => a)).o, r), PT.wf(take('w', u => M(u).w, 2)), PT.fix(take('f', fix, 2)), PT.rw(take('r', rw, 3))];
    if (np.length) P[3].qs.push(...Array.from({ length: 3 }, (_, i) => Q.mc(np[((n - 1) * 3 + i) % np.length])));
  }
  let need = I.c - P.reduce((x, p) => x + p.qs.length, 0); const Pm = P.find(p => p.t === PT.mc([]).t); if (need > 0) { const have = new Set((Pm?.qs || []).map(q => q.q)), add = mix(us.flatMap(mcs), r).filter(q => !have.has(q.q)).slice(0, need).map(Q.mc); Pm ? Pm.qs.push(...add) : P.splice(2, 0, { ...PT.mc([]), qs: add }); }
  let i = 0; P = P.filter(p => p.qs.length); P.forEach(p => p.qs.forEach(q => { q.i = i++; if (q.k === 'mc') { q.o = q.tf ? ['Đúng', 'Sai'] : mix(q.a, r); q.r = q.o.indexOf(q.a[0]); } }));
  return { ...I, g, s, no: n, P, c: i, name: `${I.t}, Đề số ${n}` };
}
const deKey = (g, s, n) => `de${g}-${s}-${n}`, bestOf = k => +(DB.s.best || {})[k] || 0, saveBest = (k, p) => { const b = DB.s.best ||= {}; b[k] = Math.max(+b[k] || 0, p); }, diem = p => (p / 10).toFixed(1).replace('.', ',').replace(',0', '');
const ctxHTML = c => `<div class="qctx" lang="en">${c.t ? `<b>${esc(c.t)}</b>` : ''}${c.l ? c.l.map(x => `<p>${esc(x)}</p>`).join('') : `<p>${esc(c.p)}</p>`}</div>`;
const say = (q, w) => q.u ? und(w) : q.fix ? und(w) : esc(w);

Student.exams = function (el, g, s, n) {
  g = +g; if (!g) { el.innerHTML = `<div class="wrap lesson"><h1>Đề luyện</h1><p class="lead">${[6, 7, 8, 9].reduce((x, y) => x + deList(y).reduce((a, k) => a + deInfo(y, k).n, 0), 0)} đề có đồng hồ, chấm điểm và lời giải. Chọn khối lớp của em.</p><div class="gcards sm">${[6, 7, 8, 9].map(x => `<a class="gcard t${x}" href="#/de/${x}">${Art.scene(x)}<div><b>Lớp ${x}</b><span>${deList(x).reduce((a, k) => a + deInfo(x, k).n, 0)} đề${x === 9 ? ', có đề ôn thi vào lớp 10' : ''}</span></div></a>`).join('')}</div></div>`; return; }
  if (!GRADES[g]) return App.lost(el, 'Không có đề này.'); el.className = 't' + g; if (s) return Student.exam(el, g, s, +n || 1);
  const chip = k => { const I = deInfo(g, k); return Array.from({ length: I.n }, (_, i) => { const b = bestOf(deKey(g, k, i + 1)); return `<a href="#/de/${g}/${k}/${i + 1}" class="${b ? 'did' : ''}" aria-label="${esc(I.t)}, ${esc(I.sub)}, đề số ${i + 1}${b ? `, điểm cao nhất ${diem(b)}` : ''}">${I.n > 1 ? `Đề ${i + 1}` : 'Làm đề'}${b ? `<small>${diem(b)} điểm</small>` : ''}</a>`; }).join(''); };
  el.innerHTML = `<div class="wrap lesson"><a class="crumb" href="#/de">${ic('left')} Chọn khối khác</a><h1>Đề luyện lớp ${g}</h1><p class="lead">Mỗi đề có nghe, phát âm, từ vựng, ngữ pháp, đọc và viết. Nộp bài xong em xem được lời giải từng câu.</p>
    <h2>Đề theo học kì</h2><div class="deg">${Object.keys(PV).map(k => { const I = deInfo(g, k); return `<section class="dec"><h3>${esc(I.t)}</h3><p>${esc(I.sub)}. ${I.c} câu, ${I.m} phút.</p><div class="chips">${chip(k)}</div></section>`; }).join('')}</div>
    <h2>Đề theo từng Unit</h2><p>Đề 15 phút có 20 câu, đề 45 phút có 30 câu.</p><div class="deu">${BC.units.filter(u => u.grade === g).map(u => `<div><b><a href="#/bai/${u.id}/x">Unit ${u.no}</a></b><span lang="en">${esc(DB.get(u.id).en)}</span><div class="chips"><em>15 phút</em>${chip('q' + u.no)}</div><div class="chips"><em>45 phút</em>${chip('h' + u.no)}</div></div>`).join('')}</div></div>`;
};
Student.exam = function (el, g, s, n) {
  const E = makeDe(g, s, n); if (!E) return App.lost(el, 'Không có đề này.'); const key = deKey(g, s, n), SK = 'namgiang.' + key; let S = null, T;
  const sv = () => { try { sessionStorage[SK] = JSON.stringify(S); } catch { } }, clr = () => { try { sessionStorage.removeItem(SK); } catch { } };
  try { S = JSON.parse(sessionStorage[SK] || 'null'); } catch { }
  App.leave = () => clearInterval(T);
  const intro = () => {
    const b = bestOf(key); el.innerHTML = `<div class="wrap lesson"><a class="crumb" href="#/de/${g}">${ic('left')} Đề luyện lớp ${g}</a><section class="sheet deo"><h1>${esc(E.t)}</h1><p class="lead">Đề số ${n}. ${esc(E.sub)}, lớp ${g}.</p><ul class="tips"><li>${E.c} câu, làm trong ${E.m} phút, thang điểm 10.</li>${E.P.some(p => p.nghe) ? '<li>Có phần nghe, em bật loa hoặc đeo tai nghe.</li>' : ''}<li>Làm câu nào trước cũng được. Hết giờ bài tự nộp.</li></ul>${b ? `<p>Điểm cao nhất của em: <strong>${diem(b)}</strong></p>` : ''}<div class="row"><button class="btn big">Bắt đầu tính giờ ${ic('right')}</button></div></section></div>`;
    $('.btn.big', el).onclick = () => { S = { t: Date.now(), a: {} }; sv(); work(); };
  };
  const qHTML = q => `<li class="eq" id="c${q.i + 1}"><b class="no">${q.i + 1}</b><div>${q.note ? `<em class="note">${q.note}</em>` : ''}${q.sub ? `<p class="qsub" lang="en">${esc(q.sub)}</p>` : ''}${q.q ? `<p class="eqq" lang="en">${say(q, q.q)}</p>` : ''}${q.k === 'mc' ? `<div class="eo ${q.o.every(x => x.length < 17) ? 's' : ''}" role="radiogroup" aria-label="Câu ${q.i + 1}">${q.o.map((x, j) => `<label><input type="radio" name="e${q.i}" value="${j}"><i>${ABC[j]}</i><span ${q.tf ? '' : 'lang="en"'}>${say(q, x)}</span></label>`).join('')}</div>` : `<input type="text" name="e${q.i}" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Trả lời câu ${q.i + 1}" placeholder="${q.fix ? 'Viết phần sửa' : 'Viết phần còn thiếu'}">`}<div class="ex-r"></div></div></li>`;
  const paper = () => E.P.map((p, i) => `<section class="ep"><h2><span>Phần ${i + 1}</span>${p.t}</h2>${p.nghe ? `<div class="row nghe"><button class="btn b3" data-ng="${i}">${ic('sound')} Nghe hội thoại</button><span>Nghe hai lần. Lời thoại hiện ra sau khi nộp bài.</span></div><div class="qctx scr" hidden lang="en">${p.nghe.l.map(l => `<p><b>${esc(l.who)}:</b> ${esc(l.en)}</p>`).join('')}</div>` : ''}${p.ctx ? ctxHTML(p.ctx) : ''}<ol class="eqs">${p.qs.map(qHTML).join('')}</ol></section>`).join('');
  const hearing = () => { let run = 0; el.addEventListener('click', e => { const b = e.target.closest('[data-ng]'); if (!b) return; const id = ++run, D = E.P[b.dataset.ng].nghe, who = [...new Set(D.l.map(x => x.who))]; if (b.dataset.go) { delete b.dataset.go; window.speechSynthesis?.cancel(); b.innerHTML = `${ic('sound')} Nghe lại`; return; } b.dataset.go = 1; b.innerHTML = `${ic('x')} Dừng`;
    const line = i => { if (id !== run || !b.isConnected) return; if (!D.l[i]) { delete b.dataset.go; b.innerHTML = `${ic('sound')} Nghe lại`; return; } speak(D.l[i].en, .88, () => id === run && setTimeout(() => line(i + 1), 300), who.indexOf(D.l[i].who)); }; line(0); }); };
  const work = () => {
    el.innerHTML = `<div class="ebar"><div class="wrap"><b class="tm0" role="timer"></b><span class="grow"></span><span class="cnt"></span><button class="btn" data-nop>Nộp bài</button></div></div><div class="wrap lesson exam"><h1>${esc(E.name)}</h1>${paper()}<div class="row"><button class="btn big" data-nop>Nộp bài</button></div></div>`; hearing(); scrollTo(0, 0);
    const F = $('.exam', el), cnt = () => { $('.cnt', el).textContent = `Đã làm ${Object.values(S.a).filter(x => x !== '').length}/${E.c}`; };
    for (const [i, v] of Object.entries(S.a)) { const r = $(`input[type=radio][name="e${i}"][value="${+v}"]`, F), t = $(`input[type=text][name="e${i}"]`, F); if (r) r.checked = true; else if (t) t.value = v; } cnt();
    F.addEventListener('input', e => { const m = /^e(\d+)$/.exec(e.target.name || ''); if (!m) return; S.a[m[1]] = e.target.value; sv(); cnt(); });
    const end = S.t + E.m * 6e4, tick = () => { const l = Math.max(0, Math.round((end - Date.now()) / 1000)), x = $('.tm0', el); if (!x) return clearInterval(T); x.innerHTML = `${ic('clock')} ${String(l / 60 | 0).padStart(2, '0')}:${String(l % 60).padStart(2, '0')}`; x.classList.toggle('low', l < 60); if (!l) { toast('Hết giờ, bài đã được nộp.'); done(); } }; clearInterval(T); T = setInterval(tick, 500); tick();
    $$('[data-nop]', el).forEach(b => b.onclick = () => { const m = E.c - Object.values(S.a).filter(x => x !== '').length; if (!m) return done(); modal(`<h3>Còn ${m} câu chưa làm</h3><p>Em muốn nộp luôn hay làm tiếp?</p><div class="row"><button class="btn" data-ok>Nộp bài</button><button class="btn b2" data-x>Làm tiếp</button></div>`, d => $('[data-ok]', d).onclick = () => { d.close(); done(); }); });
  };
  const done = () => {
    clearInterval(T); window.speechSynthesis?.cancel(); $$('dialog').forEach(d => d.close()); const A = S.a, took = Math.min(E.m, Math.max(1, Math.round((Date.now() - S.t) / 6e4))); clr(); let right = 0; const per = E.P.map(p => { const k = p.qs.filter(q => { const v = A[q.i]; q.ok = q.k === 'mc' ? v !== undefined && +v === q.r : !!v && isRight(q, v); return q.ok; }).length; right += k; return [p.t, k, p.qs.length]; });
    const pt = Math.round(right / E.c * 100), st = pt >= 90 ? 3 : pt >= 70 ? 2 : pt >= 40 ? 1 : 0; saveBest(key, pt); DB.s.xp += right * 4; DB.save(); paintXP(); if (st) { Snd.win(); confetti(60 + st * 40); }
    const nx = n < E.n ? `#/de/${g}/${s}/${n + 1}` : `#/de/${g}`;
    el.innerHTML = `<div class="wrap lesson exam"><a class="crumb" href="#/de/${g}">${ic('left')} Đề luyện lớp ${g}</a><h1>${esc(E.name)}</h1><section class="quiz eres"><div class="done">${Art.bird('fly')}<p class="big10">${diem(pt)}<small>/10 điểm</small></p>${starRow(st)}<p style="font-size:19px">Đúng <strong>${right}/${E.c}</strong> câu, làm trong ${took} phút.</p></div><table class="gt"><tr><th>Phần</th><th>Đúng</th></tr>${per.map(p => `<tr><td>${p[0]}</td><td>${p[1]}/${p[2]}</td></tr>`).join('')}</table><div class="row"><a class="btn" href="${nx}">${n < E.n ? 'Đề tiếp theo' : 'Chọn đề khác'} ${ic('right')}</a><button class="btn b2" data-lai>${ic('undo')} Làm lại</button><button class="btn b2" data-ma>${ic('copy')} Lấy mã gửi thầy cô</button></div></section><h2>Lời giải</h2>${paper()}</div>`; hearing(); scrollTo(0, 0);
    $$('.scr', el).forEach(x => x.hidden = false); $$('.nghe span', el).forEach(x => x.remove());
    E.P.forEach(p => p.qs.forEach(q => { const li = $('#c' + (q.i + 1), el), v = A[q.i], no = v === undefined || v === ''; li.classList.add(q.ok ? 'ok' : 'no'); $$('input', li).forEach(x => { x.disabled = true; }); if (q.k === 'mc') { const L = $$('label', li); L[q.r].classList.add('ok'); if (!no) { $('input', L[+v]).checked = true; if (!q.ok) L[+v].classList.add('no'); } } else $('input', li).value = v || ''; $('.ex-r', li).innerHTML = `<b>${q.ok ? 'Đúng' : no ? 'Chưa làm' : 'Sai'}</b>${q.k !== 'mc' && (!q.ok || q.all.length > 2) ? ` Đáp án: <strong lang="en">${esc(q.ans)}</strong>.` : ''}${q.x ? ` ${esc(q.x)}` : ''}`; }));
    $('[data-lai]', el).onclick = () => { S = { t: Date.now(), a: {} }; sv(); work(); };
    $('[data-ma]', el).onclick = () => modal(`<h3>Mã phiếu điểm</h3><form><label class="f">Họ và tên<input type="text" id="mn" required maxlength="80" value="${esc(DB.s.name)}"></label><label class="f">Lớp<input type="text" id="mc" required maxlength="40" value="${esc(DB.s.cls)}"></label><div class="row"><button class="btn">${ic('copy')} Sao chép mã</button><button type="button" class="btn b2" data-x>Đóng</button></div></form>`, d => $('form', d).onsubmit = e => { e.preventDefault(); DB.s.name = $('#mn', d).value.trim(); DB.s.cls = $('#mc', d).value.trim(); DB.save(); d.close(); copy(Code.result({ n: DB.s.name, c: DB.s.cls, a: '', t: `Lớp ${g}, ${E.name}`.slice(0, 80), s: right, m: E.c, d: today() })); });
  };
  /* Hết giờ trong lúc trang đang đóng: nộp phần đã làm */
  if (!S?.a) intro(); else if (Date.now() < S.t + E.m * 6e4) work(); else if (Object.values(S.a).some(x => x !== '')) { toast('Hết giờ, bài đã được nộp.'); done(); } else { clr(); intro(); }
};

/* ---------- Bản in cho giáo viên ---------- */
function partsHTML(P) {
  const key = [], dots = '....................................................................................................'; let c = 0;
  const H = P.map((p, i) => { const k = [], h = `<h2>${ROM[i]}. ${p.t}</h2>${p.nghe ? '<p><i>Giáo viên đọc hoặc mở hội thoại hai lần.</i></p>' : ''}${p.ctx ? `<p><b>${esc(p.ctx.t || '')}</b></p>${p.ctx.l ? p.ctx.l.map(x => `<p>${esc(x)}</p>`).join('') : `<p>${esc(p.ctx.p)}</p>`}` : ''}${p.qs.map(q => { const no = ++c; if (q.k === 'mc') { const o = q.o || (q.tf ? ['Đúng', 'Sai'] : shuffle(q.a)); k.push(`${no}${ABC[o.indexOf(q.a[0])]}`); return `<p><b>${no}.</b> ${q.note ? `(${q.note}) ` : ''}${q.q ? say(q, q.q).replace(/___/g, '...............') + '<br>' : ''}${o.map((x, j) => `${ABC[j]}. ${say(q, x)}`).join(' &nbsp;&nbsp;&nbsp; ')}</p>`; } k.push(`${no}. ${esc(q.ans)}`); return `<p><b>${no}.</b> ${q.sub ? esc(q.sub) + '<br>→ ' : ''}${say(q, q.q).replace(/___/g, '...............')}${q.fix ? '<br>Sửa: ....................' : ''}</p>`; }).join('')}`; key.push(`<p><b>${ROM[i]}.</b> ${k.join(P[i].qs[0].k === 'mc' ? ', ' : '; ')}</p>${p.nghe ? `<p><b>Lời thoại:</b> ${p.nghe.l.map(l => `<b>${esc(l.who)}:</b> ${esc(l.en)}`).join('<br>')}</p>` : ''}`); return h; }).join('');
  return { H, K: key.join('') };
}
function deHTML(E) {
  const { H, K } = partsHTML(E.P);
  return `<p>Trường: ................................................ &nbsp; Họ và tên: ................................................ &nbsp; Lớp: ............</p><h1>ĐỀ LUYỆN TIẾNG ANH LỚP ${E.g}<br>${esc(E.t)}</h1><p style="text-align:center">Đề số ${E.no}. Thời gian: ${E.m} phút, ${E.c} câu, mỗi câu ${String(+(10 / E.c).toFixed(2)).replace('.', ',')} điểm &nbsp; Điểm: ....................</p>${H}<div class="pb" data-kem="da"><h2>Đáp án, đề số ${E.no}</h2>${K}</div>`;
}
const dangHTML = (u, ks, ma) => { const P = ks.flatMap(k => { rnd = rng(`${ma}${u.id}${k}`); return dangParts(u, k, rnd).map(p => ({ ...p, qs: p.qs.map(q => q.k === 'mc' && !q.o && !q.tf ? { ...q, o: shuffle(q.a) } : q) })); }).filter(p => p.qs.length); return partsHTML(P); };

/* ---------- Cẩm nang ngữ pháp ---------- */
const NPU = { g6u1: 'htd tansuat', g6u2: 'sohuu gtnc be', g6u3: 'httd gan tinhtu', g6u4: 'ss1', g6u5: 'danhtu luong must', g6u6: 'should luong', g6u7: 'wh don', g6u8: 'qkd menh', g6u9: 'sohuu', g6u10: 'tld can', g6u11: 'mao dk1', g6u12: 'ss2', g7u1: 'htd vingto', g7u2: 'don should', g7u3: 'qkd phatam', g7u4: 'ss3', g7u5: 'luong danhtu', g7u6: 'gttg gtnc', g7u7: 'it should', g7u8: 'nn don tinhtu', g7u9: 'yn', g7u10: 'httd', g7u11: 'tld sohuu', g7u12: 'mao', g8u1: 'vingto', g8u2: 'trangtu ss1', g8u3: 'don', g8u4: 'yn wh danhtu', g8u5: 'mao', g8u6: 'tld dk1', g8u7: 'tg', g8u8: 'tansuat htd', g8u9: 'qktd', g8u10: 'gttg gtnc sohuu', g8u11: 'tt1', g8u12: 'tt2', g9u1: 'cumdt', g9u2: 'ss4 cumdt', g9u3: 'dk1 can must', g9u4: 'qktd wish', g9u5: 'htht qkht', g9u6: 'vingto used', g9u7: 'tt2', g9u8: 'qh1', g9u9: 'qh1', g9u10: 'qh2', g9u11: 'tt3', g9u12: 'nn so' };
const npQs = x => [...shuffle(x.a).map(Q.mc), ...shuffle(x.b).map(Q.wr)];
Student.gramBook = function (el, id) {
  const row = (x, h = 'h3') => `<a class="npc" href="#/np/${x.id}"><b>${esc(x.t)}</b><small>Từ lớp ${x.lop}, ${x.a.length + x.b.length} câu luyện${bestOf('np-' + x.id) ? `, cao nhất ${bestOf('np-' + x.id)}%` : ''}</small></a>`;
  if (!id) {
    let f = 0; el.innerHTML = `<div class="wrap lesson"><h1>Ngữ pháp lớp 6 đến 9</h1><p class="lead">${BC.np.length} chủ điểm, mỗi chủ điểm có cách dùng, bảng công thức, ví dụ dịch sẵn, lỗi hay gặp và bài luyện.</p><div class="row"><label class="f grow" style="max-width:420px">Tìm chủ điểm<input type="text" id="npq" placeholder="Ví dụ: bị động, although, wish"></label><div class="seg" role="group" aria-label="Lọc theo lớp">${[0, 6, 7, 8, 9].map(g => `<button data-g="${g}" class="${g ? '' : 'on'}">${g ? 'Lớp ' + g : 'Tất cả'}</button>`).join('')}</div></div><div id="npl"></div></div>`;
    const nd = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), idx = new Map(BC.np.map(x => [x.id, nd([x.t, ...x.u, ...x.tb.flat(), ...x.n].join(' '))]));
    const draw = () => { const q = nd($('#npq', el).value.trim()); const h = BC.npGroups.map(([k, t]) => { const L = BC.np.filter(x => x.nh === k && (!f || x.lop === f) && (!q || idx.get(x.id).includes(q))); return L.length ? `<section class="npg"><div class="row sp"><h2>${t}</h2>${!q && !f ? `<a class="btn b2 sm" href="#/np/tron-${k}">Luyện trộn 20 câu</a>` : ''}</div><div class="npcs">${L.map(x => row(x)).join('')}</div></section>` : ''; }).join(''); $('#npl', el).innerHTML = h || '<p>Chưa có chủ điểm nào khớp. Em thử từ khác ngắn hơn.</p>'; };
    draw(); $('#npq', el).oninput = draw; $('.seg', el).onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; f = +b.dataset.g; $$('.seg button', el).forEach(x => x.classList.toggle('on', x === b)); draw(); }; return;
  }
  const back = `<a class="crumb" href="#/np">${ic('left')} Tất cả chủ điểm ngữ pháp</a>`, quiz = (box, mk, k, title) => { const go = () => runQuiz(box, mk(), { title, retry: go, onDone: r => { saveBest(k, Math.round(r.right / r.total * 100)); DB.s.xp += r.right * 5; DB.save(); paintXP(); } }); box.className = 'quiz'; box.innerHTML = `<div class="row sp"><div><h3>${title}</h3><p>${mk().length} câu, sai câu nào có giải thích hoặc đáp án câu đó.${bestOf(k) ? ` Cao nhất của em: ${bestOf(k)}%.` : ''}</p></div><button class="btn big">Bắt đầu ${ic('right')}</button></div>`; $('button', box).onclick = go; };
  const m = /^tron-(\w+)$/.exec(id), G = m && BC.npGroups.find(x => x[0] === m[1]);
  if (G) { el.innerHTML = `<div class="wrap lesson">${back}<h1>Luyện trộn: ${G[1]}</h1><p class="lead">Mỗi lần làm là 20 câu khác nhau, lấy từ mọi chủ điểm trong nhóm.</p><div></div></div>`; quiz($('.lesson', el).lastElementChild, () => pick(BC.np.filter(x => x.nh === G[0]).flatMap(npQs), 20), 'np-' + id, G[1]); return; }
  const i = BC.np.findIndex(x => x.id === id), x = BC.np[i]; if (!x) return App.lost(el, 'Không có chủ điểm này.'); const nx = BC.np[i + 1], pv = BC.np[i - 1], us = Object.keys(NPU).filter(k => NPU[k].split(' ').includes(id)).map(DB.get);
  el.className = 't' + x.lop; el.innerHTML = `<div class="wrap lesson">${back}<h1>${esc(x.t)}</h1><article class="gp np"><div class="l"><h2>Dùng khi nào</h2><ul>${x.u.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="r"><h2>Ví dụ</h2>${x.ex.map(e => pairLi(e)).join('')}</div><div class="gd"><div><h2>Bảng công thức</h2>${tbl(x.tb)}</div>${x.n.length ? `<div><h2>Mẹo và dấu hiệu</h2><ul>${x.n.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}${x.er.length ? `<div><h2>Lỗi hay gặp</h2><div class="cols">${x.er.map(r => `<div class="er bx"><p class="no" lang="en"><s>${esc(r.no)}</s></p><p class="ok" lang="en">${esc(r.ok)}</p><small>${esc(r.why)}</small></div>`).join('')}</div></div>` : ''}</div></article><div class="nq"></div>${us.length ? `<p>Có trong bài: ${us.map(u => `<a href="#/bai/${u.id}/g">Lớp ${u.grade}, Unit ${u.no}</a>`).join('; ')}.</p>` : ''}<div class="row sp">${pv ? `<a class="btn b2" href="#/np/${pv.id}">${ic('left')} ${esc(pv.t)}</a>` : '<span></span>'}${nx ? `<a class="btn b3" href="#/np/${nx.id}">${esc(nx.t)} ${ic('right')}</a>` : ''}</div></div>`;
  bindDeep(el); quiz($('.nq', el), () => npQs(x), 'np-' + id, 'Luyện tập: ' + x.t);
};
{ const g0 = Student.l_g; Student.l_g = function (b, u) { g0.call(this, b, u); const L = (NPU[u.id] || '').split(' ').map(k => BC.np.find(x => x.id === k)).filter(Boolean); if (L.length) b.insertAdjacentHTML('beforeend', `<section class="npg"><h2>Học kĩ hơn trong cẩm nang</h2><div class="npcs">${L.map(x => `<a class="npc" href="#/np/${x.id}"><b>${esc(x.t)}</b><small>${x.a.length + x.b.length} câu luyện</small></a>`).join('')}</div></section>`); }; }
