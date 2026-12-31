/* Đề đánh số, luyện theo kỹ năng, ngữ pháp theo cấp. Nạp sau zh-quiz.js, trước zh.js. */
/* Cùng một hạt giống thì ra cùng một đề trên mọi máy: tạm thay Math.random trong lúc tạo câu hỏi. */
function seeded(seed, fn) {
  const old = Math.random; let a = [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = old; }
}
/* Lấy phần thứ k (từ 0) gồm m mục, quay vòng khi hết */
const turnOf = (a, k, m) => a.length <= m ? [...a] : Array.from({ length: m }, (_, i) => a[(k * m + i) % a.length]);
const dlgText = d => d.map(x => (x.s ? x.s + '：' : '') + plainT(x.t)).join('\n');
Object.assign(Q, {
  hearZh(e, all) { const t = plainT(e.t), len = x => Math.abs(plainT(x.t).length - t.length); return { k: 'mc', q: 'Nghe và chọn câu vừa nghe', a: [t, ...pick(uniq(all.filter(x => plainT(x.t) !== t).sort((a, b) => len(a) - len(b)).slice(0, 8).map(x => plainT(x.t))), 3)], x: e.vi, hear: t, hint: e.vi, zh: 1 }; },
  tf(e, all) { const o = pick(all.filter(x => x.vi !== e.vi && plainT(x.t) !== plainT(e.t)), 1)[0], ok = !o || Math.random() < .5; return { k: 'mc', q: plainT(e.t), big2: `Câu này nghĩa là “${ok ? e.vi : o.vi}”. Đúng hay sai?`, a: ok ? ['Đúng', 'Sai'] : ['Sai', 'Đúng'], x: `Nghĩa đúng: ${e.vi}`, say: plainT(e.t) }; },
  gap(w, W) { const cs = [...w.h], i = Math.random() * cs.length | 0, full = new Set(W.map(x => x.h)), put = c => cs.map((x, k) => k === i ? c : x).join(''); const al = pick(uniq(pick(W, 40).flatMap(x => [...x.h])).filter(c => HAN.test(c) && c !== cs[i] && !full.has(put(c))), 3); return { k: 'mc', big: put('＿'), q: `Điền chữ còn thiếu để được từ nghĩa là “${w.m}”`, a: [cs[i], ...al], x: `${w.h} ${w.p}`, zh: 1, say: w.h, w }; },
  hv(w, W) { return { k: 'mc', q: `Từ nào có âm Hán Việt là “${w.hv}”?`, a: Q.opt(w.h, W.filter(x => x.hv && x.hv !== w.hv).map(x => x.h)), x: `${w.h} ${w.p}: ${w.m}`, zh: 1, say: w.h, w }; }
});

/* Kho câu hỏi của một cấp, xáo theo hạt giống cố định để các đề không giẫm lên nhau */
function bank(n, seed) {
  return seeded(seed, () => {
    const L = ZH.L[n], T = ZH.T[n], N = ZH.N[n], W = ZH.W[n], all = L.flatMap(l => [...l.d, ...(l.d2 || []), ...(l.e || []), ...(l.p || [])]).concat(N.flatMap(g => g.e));
    const seen = new Set(), li = all.filter(e => { const t = plainT(e.t); if (seen.has(t) || hz(t).length < 4) return false; seen.add(t); return true; });
    const good = e => { const t = e.t.filter(x => HAN.test(x)); return t.length > 3 && t.length < 11 && !e.t.slice(0, -1).some(x => /[。？！：；"“”]/.test(x)); };
    const un = L.flatMap((l, i) => [{ t: l.tt ? plainT(l.tt.t) : 'Đọc hội thoại', d: l.d, q: l.r }, ...(l.s?.length ? [{ t: l.b ? plainT(l.b.t) : 'Đọc đoạn văn', d: l.d2, q: l.s }] : [])]);
    return { W, T, li: shuffle(li), short: shuffle(li.filter(e => hz(plainT(e.t)).length < 23)), ord: shuffle(li.filter(good)), un: shuffle(un), lq: shuffle(L.flatMap(l => l.q)), nq: shuffle(N.map(g => g.q)), tg: shuffle(T.g), fx: shuffle(L.flatMap(l => l.f || [])), w: shuffle(W), LK: L.flatMap(l => l.v.map(h => ZH.gl(n, h))).filter(w => w.l === n) };
  });
}

const EX = { mins: [0, 35, 45, 55, 60, 70, 75, 90], n: [0, 40, 50, 60, 60, 70, 70, 80], c: [0, [6, 6, 3, 4, 2, 1, 3, 3, 1, 5], [7, 7, 4, 5, 3, 2, 4, 4, 2, 6], [7, 9, 5, 6, 4, 3, 5, 5, 3, 7], [7, 9, 5, 6, 4, 3, 5, 5, 3, 7], [7, 10, 7, 7, 5, 4, 6, 6, 4, 8], [7, 10, 7, 7, 5, 4, 6, 6, 4, 8], [8, 11, 8, 9, 6, 4, 7, 7, 4, 10]], tests: 8 };
/* t = 1..8: đề cố định; t = 0: đề ngẫu nhiên */
function makeExam(n, t) {
  const B = bank(n, t ? 'hsk' + n : 'r' + Math.random()), k = t ? t - 1 : Math.random() * 8 | 0;
  return seeded(t ? `de${n}.${t}` : 'x' + Math.random(), () => {
    const [hw, lh, lp, rp, tr, cl, nq, lq, fx, or] = EX.c[n], sec = (s, a) => a.map(q => ({ ...q, sec: s })); let ui = k * 3 % B.un.length; const p0 = B.T.p[k];
    const units = m => { const o = []; while (o.length < m) { const u = B.un[ui++ % B.un.length]; u.q.slice(0, m - o.length).forEach(q => o.push([u, q])); } return o; };
    const near = (e, pool) => [e, ...pick(pool.filter(x => x !== e), 14)], S = turnOf(B.short, k, lh + tr), h2 = Math.ceil(lh / 2);
    const NP = { t: p0.t, p: p0.d, v: p0.v }, cz = turnOf(B.li, k, 14).map(e => Q.cloze(e, n, B.LK)).filter(Boolean);
    return [
      ...sec('Phần 1: Nghe', [...turnOf(B.w, k, hw).map(w => Q.hear(w, B.W)), ...S.slice(0, h2).map(e => Q.lineHear(e, near(e, B.short))), ...S.slice(h2, lh).map(e => Q.hearZh(e, near(e, B.short))), ...units(lp).map(([u, q]) => Q.auth(q, { hear: u.d.map(x => plainT(x.t)), lp: u, hint: '' }))]),
      ...sec('Phần 2: Đọc hiểu', [...p0.s.map(q => Q.auth(q, { pass: NP })), ...units(rp).map(([u, q]) => Q.auth(q, { pass: u.pass ||= { t: u.t, p: dlgText(u.d), v: u.d.map(x => x.vi).join(' ') } })), ...S.slice(lh).map(e => Q.trans(e, near(e, B.short))), ...cz.slice(0, cl)]),
      ...sec('Phần 3: Ngữ pháp', [...turnOf(B.tg, k, 3), ...turnOf(B.nq, k, nq), ...turnOf(B.lq, k, lq + Math.max(0, cl - cz.length))].map(q => Q.auth(q)).concat(turnOf(B.fx, k, fx).map(Q.fix))),
      ...sec('Phần 4: Xếp câu', turnOf(B.ord, k, or).map(e => Q.order(e, n)))];
  });
}
/* Làm bài có đồng hồ */
function timed(box, qs, mins, onDone) {
  box.className = ''; box.innerHTML = `<div class="row sp clockbar"><strong class="ck"></strong><button class="btn b2 sm" data-end>Nộp bài</button></div><div class="qz"></div>`; let left = mins * 60; const stopAt = Date.now() + left * 1000;
  const ck = $('.ck', box), pt = () => { ck.textContent = `Còn ${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`; ck.classList.toggle('hot', left < 60); }; pt(); let iv;
  const R = runQuiz($('.qz', box), qs, { exam: true, onDone: r => { clearInterval(iv); $('.clockbar', box).remove(); r.pc = Math.round(r.right / r.total * 100); r.secs = `<div class="secs">${uniq(r.log.map(x => x.sec)).filter(Boolean).map(s => { const a = r.log.filter(x => x.sec === s), k = a.filter(x => x.ok).length; return `<div><span>${esc(s)}</span><b>${k}/${a.length}</b><div class="meter"><i style="width:${k / a.length * 100}%"></i></div></div>`; }).join('')}</div>`; onDone(r); } });
  iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); left = Math.max(0, Math.ceil((stopAt - Date.now()) / 1000)); pt(); if (left <= 0) { clearInterval(iv); toast('Hết giờ, bài đã được nộp.'); R.stop(); } }, 1000);
  $('[data-end]', box).onclick = e => { const b = e.target; if (b.dataset.sure) return R.stop(); b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để nộp'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Nộp bài'; } }, 4000); }; App.leave = () => clearInterval(iv);
}
const scripts = qs => { const a = uniq(qs.map(q => q.lp).filter(Boolean)), b = uniq(qs.map(q => q.pass).filter(p => p?.v)); return { a, b }; };

/* Bản in đề, cuối có đáp án, lời bài nghe và bản dịch bài đọc */
function printExam(n, t) {
  const qs = makeExam(n, t), key = [], heard = [], { a, b } = scripts(qs); let last = '', lp = null, ps = null, i = 0, h = '';
  seeded(`in${n}.${t}`, () => qs.forEach(q => {
    i++; if (q.sec !== last) { h += `<h2>${esc(q.sec)}</h2>`; last = q.sec; }
    if (q.lp && q.lp !== lp) { lp = q.lp; h += `<p><b>Bài nghe ${a.indexOf(lp) + 1}</b> (lời bài nghe ở trang đáp án, nhờ người khác đọc hoặc nghe trên web)</p>`; } if (q.pass && q.pass !== ps) { ps = q.pass; h += `<div class="ptx"><b lang="zh-CN">${esc(ps.t)}</b><p lang="zh-CN">${esc(ps.p)}</p></div>`; }
    if (q.k === 'order') { h += `<div class="pq"><b>${i}.</b> <span lang="zh-CN">${shuffle(q.t).map(g => esc(g.h)).join(' / ')}</span><br>${esc(q.vi)}<br>..............................................................................................</div>`; key.push(`${i}. ${q.t.map(g => g.h).join('')}${q.end}`); return; }
    const o = shuffle(q.a); if (q.hear && !q.lp) heard.push(`${i}. ${q.hear}`); h += `<div class="pq"><b>${i}.</b> <span lang="zh-CN">${esc(q.q)}</span>${q.big2 ? ` <i>${esc(q.big2)}</i>` : ''}<div class="po">${o.map((x, k) => `<span>${'ABCD'[k]}. <span lang="zh-CN">${esc(x)}</span></span>`).join('')}</div></div>`; key.push(`${i}. ${'ABCD'[o.indexOf(q.a[0])]}`);
  }));
  const d = document.createElement('div'); d.className = 'psheet pex'; d.innerHTML = `<h1>${LV[n].n}: ${t ? `Đề số ${t}` : 'Đề ngẫu nhiên'}</h1><p>Thời gian: ${EX.mins[n]} phút. Số câu: ${qs.length}. Họ và tên: ............................................ Điểm: ..............</p>${h}<div class="pkey"><h1>Đáp án ${LV[n].n}, ${t ? `đề số ${t}` : 'đề ngẫu nhiên'}</h1><p class="pks" lang="zh-CN">${key.map(x => `<span>${esc(x)}</span>`).join('')}</p><h2>Lời các câu nghe</h2><p class="pks" lang="zh-CN">${heard.map(x => `<span>${esc(x)}</span>`).join('')}</p>${a.map((u, k) => `<h2>Bài nghe ${k + 1}</h2><p lang="zh-CN" style="white-space:pre-line">${esc(dlgText(u.d))}</p>`).join('')}<h2>Bản dịch bài đọc</h2>${b.map(p => `<p><b lang="zh-CN">${esc(p.t)}</b>: ${esc(p.v)}</p>`).join('')}</div>`;
  goPrint(d);
}
function goPrint(d) { document.body.append(d); document.body.classList.add('pr1'); const off = () => { d.remove(); document.body.classList.remove('pr1'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off); setTimeout(() => print(), 80); }

/* ---------- Luyện theo kỹ năng ---------- */
const SK = [['tv', 'Từ vựng', '词', 'Nghĩa của từ, âm Hán Việt, chữ còn thiếu'], ['nghe', 'Nghe', '听', 'Nghe từ, nghe câu, chọn nghĩa hoặc chọn câu chữ Hán'], ['np', 'Ngữ pháp', '语', 'Chọn từ, chọn câu đúng, có giải thích từng câu'], ['sua', 'Sửa lỗi sai', '改', 'Các lỗi người Việt hay mắc và điền từ vào câu'], ['xep', 'Xếp câu', '句', 'Đưa các từ về đúng trật tự'], ['dich', 'Dịch', '译', 'Chọn câu dịch đúng, xét câu dịch đúng hay sai'], ['doc', 'Đọc hiểu', '读', 'Hội thoại và đoạn văn ngắn, mỗi bài vài câu hỏi'], ['chu', 'Chữ và pinyin', '字', 'Chọn pinyin, gõ pinyin, điền chữ thiếu']];
function skill(n, k) { // danh sách hàm tạo từng bộ
  const B = bank(n, 'ky' + n), cut = (a, m, f, max = 12) => Array.from({ length: Math.max(1, Math.min(max, Math.floor(a.length / m))) }, (_, i) => () => f(turnOf(a, i, m), i)), near = (e, p) => [e, ...pick(p.filter(x => x !== e), 14)], W = B.W;
  if (k === 'tv') return cut(B.w, 20, a => a.map((w, i) => i % 4 === 2 && w.hv ? Q.hv(w, W) : i % 4 === 3 && w.h.length > 1 ? Q.gap(w, W) : i % 2 ? Q.word(w, W) : Q.mean(w, W)), 15);
  if (k === 'nghe') return cut(B.short, 14, (a, i) => [...turnOf(B.w, i + 3, 6).map(w => Q.hear(w, W)), ...a.map((e, j) => (j % 2 ? Q.hearZh : Q.lineHear)(e, near(e, B.short)))]);
  if (k === 'np') { const a = seeded('np' + n, () => shuffle([...B.nq, ...B.lq])); return cut(a, 20, x => x.map(q => Q.auth(q))); }
  if (k === 'sua') return cut(B.fx, 10, (a, i) => [...a.map(Q.fix), ...turnOf(B.li, i, 24).map(e => Q.cloze(e, n, B.LK)).filter(Boolean).slice(0, 10)]);
  if (k === 'xep') return cut(B.ord, 12, a => a.map(e => Q.order(e, n)));
  if (k === 'dich') return cut(B.short, 20, a => a.map((e, j) => j % 3 === 2 ? Q.tf(e, near(e, B.short)) : Q.trans(e, near(e, B.short))));
  if (k === 'doc') { const u = [...B.T.p.map(p => ({ t: p.t, p: p.d, q: p.s })), ...B.un.map(u => ({ t: u.t, p: dlgText(u.d), q: u.q }))]; const o = seeded('doc' + n, () => shuffle(u)); return cut(o, 3, a => a.flatMap(x => { const pass = { t: x.t, p: x.p }; return x.q.map(q => Q.auth(q, { pass })); })); }
  const one = B.w.filter(w => fakePy(w.p).length === 3), two = B.w.filter(w => w.h.length > 1); return cut(one, 10, (a, i) => [...a.map(Q.py), ...turnOf(two, i, 5).map(w => Q.gap(w, W)), ...turnOf(one, i + 1, 5).map(Q.type)]);
}

/* ---------- Trang ---------- */
const pagerHTML = (N, pg) => { const a = uniq([1, pg - 1, pg, pg + 1, N, ...(pg < 4 ? [2, 3, 4] : []), ...(pg > N - 3 ? [N - 3, N - 2, N - 1] : [])]).filter(x => x >= 1 && x <= N).sort((x, y) => x - y); return N < 2 ? '' : `<button class="btn b2 sm" data-pg="${pg - 1}" ${pg === 1 ? 'disabled' : ''} aria-label="Trang trước">${ic('left')}<span>Trước</span></button><div>${a.map((x, i) => `${i && x - a[i - 1] > 1 ? '<i>…</i>' : ''}<button class="pn" data-pg="${x}" aria-label="Trang ${x}" ${x === pg ? 'aria-current="page"' : ''}>${x.toLocaleString('vi')}</button>`).join('')}</div><button class="btn b2 sm" data-pg="${pg + 1}" ${pg === N ? 'disabled' : ''} aria-label="Trang sau"><span>Sau</span>${ic('right')}</button>`; };
const topGap = () => ($('.top')?.offsetHeight || 64) + 20 + 'px';
const plain0 = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const gramCard = (g, n, o = {}) => `<article class="gp" ${o.id ? `id="g${o.id}"` : ''}><h3>${esc(g.t)}${o.tag ? `<small>${o.tag}</small>` : ''}</h3><div class="l">${g.f.map(f => `<span class="fm">${esc(f)}</span>`).join('')}${g.n.length ? `<ul>${g.n.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div><div class="r"><h4>Ví dụ</h4>${g.e.map(e => `<div class="ex zx">${spk(plainT(e.t), 'Nghe ví dụ')}<div><p class="hz" lang="zh-CN">${sent(e.t, n)}</p><p class="vn">${esc(e.vi)}</p></div></div>`).join('')}</div>${g.q && o.id ? `<div class="tryq" data-q="${o.id}"><p><b>Thử ngay:</b> <span lang="zh-CN">${esc(g.q.q)}</span></p><div>${shuffle(g.q.a).map(x => `<button lang="zh-CN">${esc(x)}</button>`).join('')}</div><p class="tx1" role="status"></p></div>` : ''}</article>`;
const X = {
  exams(el, n) {
    const best = t => DB.s.best[`${n}.d${t}`], c = EX.c[n];
    el.innerHTML = V.head(n, `Đề luyện ${LV[n].n}`, `${EX.tests} đề đánh số và một đề ngẫu nhiên, mỗi đề ${EX.n[n]} câu trong ${EX.mins[n]} phút`, [`#/hsk/${n}`, LV[n].n]) + `<div class="wrap lesson"><div class="exg">${Array.from({ length: EX.tests }, (_, i) => i + 1).map(t => `<article class="exc"><h2>Đề ${t}</h2><p>${best(t) == null ? 'Chưa làm' : `Cao nhất ${best(t)}%`}</p><div class="meter"><i style="width:${best(t) || 0}%"></i></div><div class="row"><a class="btn sm" href="#/hsk/${n}/thi/${t}">${best(t) == null ? 'Làm đề' : 'Làm lại'}</a><button class="btn b2 sm" data-in="${t}" aria-label="In đề ${t}">${ic('file')} In</button></div></article>`).join('')}<article class="exc rnd"><h2>Đề ngẫu nhiên</h2><p>${DB.s.best[n] ? `Cao nhất của cấp này: ${DB.s.best[n]}%` : 'Mỗi lần mở là một đề khác'}</p><div class="row"><a class="btn b2 sm" href="#/hsk/${n}/thi/ngau-nhien">Làm đề</a></div></article></div>
    <div class="sheet"><h3>Mỗi đề gồm</h3><ul style="font-size:18px"><li>Nghe: ${c[0] + c[1] + c[2]} câu, có cả bài nghe dài.</li><li>Đọc hiểu: ${3 + c[3] + c[4] + c[5]} câu.</li><li>Ngữ pháp: ${3 + c[6] + c[7] + c[8]} câu.</li><li>Xếp câu: ${c[9]} câu.</li></ul><p style="margin-top:14px">Đúng từ 80% ở ba đề trở lên là bạn sẵn sàng sang cấp tiếp theo. Bản in có đáp án và lời bài nghe ở trang cuối.</p></div><div class="row"><a class="btn b3" href="#/hsk/${n}/luyen">Luyện từng kỹ năng ${ic('right')}</a></div></div>`;
    $('.exg', el).onclick = e => { const b = e.target.closest('[data-in]'); if (b) printExam(n, +b.dataset.in); };
  },
  exam(el, n, t) {
    const nm = t ? `Đề số ${t}` : 'Đề ngẫu nhiên'; el.innerHTML = V.head(n, `${LV[n].n}: ${nm}`, `${EX.n[n]} câu, ${EX.mins[n]} phút`, [`#/hsk/${n}/thi`, 'Các đề luyện']) + '<div class="wrap lesson"><div class="xb"></div></div>'; const box = $('.xb', el);
    const start = () => {
      const qs = makeExam(n, t); timed(box, qs, EX.mins[n], r => {
        const { pc } = r, { a, b } = scripts(qs), k = `${n}.d${t}`; if (t) DB.s.best[k] = Math.max(DB.s.best[k] || 0, pc); DB.s.best[n] = Math.max(DB.s.best[n] || 0, pc); DB.s.xp += r.right * 5; DB.save(); paint();
        r.extra.innerHTML = `${r.secs}<p style="font-size:18px;margin:14px 0">${pc >= 80 ? `Đạt ${pc}%. ${n < 7 ? `Giữ được mức này ở ba đề thì bạn sang ${LV[n + 1].n} nhé.` : 'Rất vững!'}` : pc >= 60 ? `Đạt ${pc}%. Luyện thêm phần yếu nhất rồi làm đề nữa nhé.` : `Đạt ${pc}%. Bạn nên học lại các bài của ${LV[n].n} trước.`}</p><div class="row" style="justify-content:center"><button class="btn" data-re>${ic('undo')} Làm lại</button>${t && t < EX.tests ? `<a class="btn b3" href="#/hsk/${n}/thi/${t + 1}">Đề ${t + 1} ${ic('right')}</a>` : ''}<a class="btn b2" href="#/hsk/${n}/luyen">Luyện từng kỹ năng</a></div><details class="samp zscr"><summary>Xem lời bài nghe và bản dịch bài đọc</summary>${a.map((u, i) => `<h4>Bài nghe ${i + 1}</h4>${u.d.map(x => `<p><span lang="zh-CN">${esc((x.s ? x.s + '：' : '') + plainT(x.t))}</span><br><small>${esc(x.vi)}</small></p>`).join('')}`).join('')}${b.map(p => `<h4 lang="zh-CN">${esc(p.t)}</h4><p lang="zh-CN">${esc(p.p)}</p><p>${esc(p.v)}</p>`).join('')}</details>`; $('[data-re]', r.extra).onclick = start; scrollTo(0, 200);
      });
    };
    box.className = 'sheet'; box.innerHTML = `<h2>Trước khi làm</h2><ul style="font-size:18px;margin:14px 0 22px"><li>Bốn phần: nghe, đọc hiểu, ngữ pháp, xếp câu.</li><li>Bật loa. Máy không báo đúng sai cho đến khi nộp bài.</li><li>Từ làm sai sẽ tự vào mục Ôn từ.</li></ul><p class="small muted" style="margin-bottom:18px">Đề thật: ${LV[n].ex}.</p><button class="btn big">Bắt đầu tính giờ ${ic('right')}</button>`; $('button', box).onclick = start;
  },
  skills(el, n) {
    const tot = SK.map(s => skill(n, s[0]).length);
    el.innerHTML = V.head(n, `Luyện thêm ${LV[n].n}`, `${tot.reduce((a, b) => a + b)} bộ bài tập, chia theo tám kỹ năng`, [`#/hsk/${n}`, LV[n].n]) + `<div class="wrap lesson">${SK.map((s, i) => `<section class="sks"><header><b lang="zh-CN" aria-hidden="true">${s[2]}</b><div><h2>${s[1]}</h2><p>${s[3]}</p></div></header><div class="skb">${Array.from({ length: tot[i] }, (_, j) => { const st = DB.s.sets[`${n}.${s[0]}.${j + 1}`]; return `<a href="#/hsk/${n}/luyen/${s[0]}/${j + 1}" aria-label="${s[1]}, bộ ${j + 1}">${j + 1}${st ? `<i>${'★'.repeat(st)}</i>` : ''}</a>`; }).join('')}</div></section>`).join('')}<div class="row"><a class="btn b3" href="#/hsk/${n}/thi">Làm đề luyện ${ic('right')}</a></div></div>`;
  },
  drill(el, n, k, i) {
    const s = SK.find(x => x[0] === k), S = s && skill(n, k); if (!S?.[i - 1]) return V.lost(el);
    el.innerHTML = V.head(n, `${s[1]}: bộ ${i}`, `${LV[n].n}. ${s[3]}`, [`#/hsk/${n}/luyen`, 'Luyện thêm']) + '<div class="wrap lesson"></div>'; const b = $('.lesson', el), key = `${n}.${k}.${i}`;
    V.quiz(b, () => seeded(key, S[i - 1]), `${s[1]}, bộ ${i}`, r => { if (r.st) DB.s.sets[key] = Math.max(DB.s.sets[key] || 0, r.st); DB.s.xp += r.right * 4; DB.save(); paint(); });
    b.insertAdjacentHTML('beforeend', `<div class="row sp">${i > 1 ? `<a class="btn b2" href="#/hsk/${n}/luyen/${k}/${i - 1}">${ic('left')} Bộ ${i - 1}</a>` : '<span></span>'}${S[i] ? `<a class="btn b3" href="#/hsk/${n}/luyen/${k}/${i + 1}">Bộ ${i + 1} ${ic('right')}</a>` : ''}</div>`);
  },
  /* Ngữ pháp của một cấp: điểm trong bài học trước, rồi các điểm bổ sung theo nhóm */
  gram(el, n, at) {
    const G = [...ZH.L[n].flatMap((l, i) => l.g.map(g => ({ ...g, c: 'Trong bài học', b: i, qs: l.q }))), ...ZH.N[n]].map((g, i) => ({ ...g, id: i + 1 })), cs = uniq(G.map(g => g.c)), PER = 8; let c = '', q = '', pg = at ? Math.ceil(at / PER) : 1, R = G;
    el.innerHTML = V.head(n, `Ngữ pháp ${LV[n].n}`, `${G.length} điểm ngữ pháp, có công thức, ví dụ và câu thử`, [`#/hsk/${n}`, LV[n].n]) + `<div class="wrap lesson gramp"><nav class="seg" aria-label="Chọn cấp">${[1, 2, 3, 4, 5, 6, 7].map(x => `<a href="#/hsk/${x}/ngu-phap" ${x === n ? 'class="on" aria-current="page"' : ''}>${LV[x].n}</a>`).join('')}</nav><div class="zchips" role="group" aria-label="Lọc theo nhóm">${['', ...cs].map(x => `<button data-c="${esc(x)}" aria-pressed="${!x}">${x || 'Tất cả'} <small>${x ? G.filter(g => g.c === x).length : G.length}</small></button>`).join('')}</div><div class="row"><label class="sr" for="gs">Tìm ngữ pháp</label><input type="search" id="gs" class="grow" placeholder="Tìm trong ${LV[n].n}, ví dụ: 把, so sánh" autocomplete="off">${TG}</div><p class="small muted cn" role="status"></p><div class="gram"></div><nav class="pgs" aria-label="Chuyển trang"></nav><p>Không nhớ mẫu câu thuộc cấp nào? <a href="#/ngu-phap">Tra ngữ pháp cả bảy cấp</a></p></div>`; const b = $('.lesson', el); toggles(b);
    const draw = () => { const N = Math.max(1, Math.ceil(R.length / PER)); pg = Math.min(N, Math.max(1, pg)); const a = (pg - 1) * PER; $('.cn', b).textContent = R.length ? `Điểm ${a + 1} đến ${Math.min(a + PER, R.length)} trong ${R.length}` : 'Không thấy điểm ngữ pháp nào. Bạn thử từ khác nhé.'; $('.gram', b).innerHTML = R.slice(a, a + PER).map(g => gramCard(g, n, { id: g.id, tag: g.b == null ? esc(g.c) : `<a href="#/hsk/${n}/bai/${g.b + 1}/np">Bài ${g.b + 1}</a>` })).join(''); $('.pgs', b).innerHTML = pagerHTML(N, pg); };
    const filter = () => { const t = plain0(q.trim()); R = G.filter(g => (!c || g.c === c) && (!t || plain0([g.t, ...g.f, ...g.n].join(' ')).replace(/\s/g, '').includes(t.replace(/\s/g, '')))); pg = 1; draw(); };
    $('.zchips', b).onclick = e => { const x = e.target.closest('button'); if (!x) return; c = x.dataset.c; $$('.zchips button', b).forEach(y => y.setAttribute('aria-pressed', y === x)); filter(); };
    $('#gs', b).oninput = e => { q = e.target.value; filter(); }; $('.pgs', b).onclick = e => { const x = e.target.closest('[data-pg]'); if (x) { pg = +x.dataset.pg; draw(); const t = $('.cn', b); t.style.scrollMarginTop = topGap(); t.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); } };
    $('.gram', b).onclick = e => { const x = e.target.closest('.tryq button'); if (!x) return; const w = x.closest('.tryq'), g = G[w.dataset.q - 1], ok = x.textContent === g.q.a[0]; if (w.dataset.d) return; w.dataset.d = 1; $$('button', w).forEach(y => { y.disabled = true; if (y.textContent === g.q.a[0]) y.classList.add('ok'); }); if (!ok) x.classList.add('no'); $('.tx1', w).textContent = `${ok ? 'Đúng rồi.' : 'Chưa đúng.'} ${g.q.x}`; ok ? Snd.ok() : Snd.no(); if (ok) { DB.s.xp += 2; DB.save(); paint(); } };
    draw(); V.quiz(b, () => { const p = R.length ? R : G, a = uniq([...p.map(g => g.q), ...p.flatMap(g => g.qs || [])].filter(Boolean)), s = p.flatMap(g => g.e).filter(e => { const t = e.t.filter(x => HAN.test(x)); return t.length > 3 && t.length < 11 && !e.t.slice(0, -1).some(x => /[。？！：；"“”]/.test(x)); }); return [...pick(a, 14).map(z => Q.auth(z)), ...pick(s, 6).map(e => Q.order(e, n))]; }, 'Luyện câu hỏi của nhóm đang chọn', r => { DB.s.xp += r.right * 4; DB.save(); paint(); });
    b.insertAdjacentHTML('beforeend', `<div class="row"><a class="btn b3" href="#/hsk/${n}/luyen/np/1">Các bộ bài tập ngữ pháp ${ic('right')}</a></div>`);
    if (at && G[at - 1]) el.addEventListener('shown', () => { const t = $('#g' + at, el), f = () => t.isConnected && t.scrollIntoView({ block: 'start' }); if (t) { t.style.scrollMarginTop = topGap(); t.classList.add('hit1'); f(); let mv = 0; ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(v => addEventListener(v, () => { mv = 1; }, { once: true, passive: true })); [120, 400, 900].forEach(d => setTimeout(() => mv || f(), d)); /* phông chữ tải xong có thể đẩy trang xuống */ } }, { once: true });
  },
  gramAll(el) {
    const I = ZH.npIndex, PER = 30, F = I.map(x => plain0(x[2] + ' ' + x[3]).replace(/\s/g, '')); let q = '', pg = 1, R = I;
    el.innerHTML = `<section class="band"><div class="wrap lesson"><h1>Tra ngữ pháp</h1><p style="font-size:18px;max-width:62ch">${I.length} điểm ngữ pháp từ HSK 1 đến HSK 7-9. Bấm vào một dòng để xem cách dùng, ví dụ và làm câu thử.</p><nav class="seg" aria-label="Xem theo cấp">${[1, 2, 3, 4, 5, 6, 7].map(x => `<a href="#/hsk/${x}/ngu-phap">${LV[x].n}</a>`).join('')}</nav><label class="sr" for="gs">Tìm ngữ pháp</label><input type="search" id="gs" placeholder="Gõ chữ Hán hoặc tiếng Việt, ví dụ: 虽然, so sánh" autocomplete="off"><p class="small muted cn" role="status"></p><div class="gix"></div><nav class="pgs" aria-label="Chuyển trang"></nav></div></section>`;
    const draw = () => { const N = Math.max(1, Math.ceil(R.length / PER)), a = (pg - 1) * PER; $('.cn', el).textContent = R.length ? `Điểm ${a + 1} đến ${Math.min(a + PER, R.length)} trong ${R.length}` : 'Không thấy điểm ngữ pháp nào. Bạn thử từ khác nhé.'; $('.gix', el).innerHTML = R.slice(a, a + PER).map(x => `<a href="#/hsk/${x[0]}/ngu-phap/${x[1]}"><strong>${esc(x[2])}</strong><span>${esc(x[3])}</span><i class="lt z${x[0]}">${LV[x[0]].n}</i></a>`).join(''); $('.pgs', el).innerHTML = pagerHTML(N, pg); }; draw();
    $('#gs', el).oninput = e => { q = plain0(e.target.value).replace(/\s/g, ''); R = q ? I.filter((_, i) => F[i].includes(q)) : I; pg = 1; draw(); }; $('.pgs', el).onclick = e => { const x = e.target.closest('[data-pg]'); if (x) { pg = +x.dataset.pg; draw(); const t = $('.cn', el); t.style.scrollMarginTop = topGap(); t.scrollIntoView({ block: 'start' }); } };
  }
};
