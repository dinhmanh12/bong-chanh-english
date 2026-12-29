/* Màn hình của học sinh */
const GRAM = s => { const out = []; let c; BC.lines(s).forEach(l => { const k = l[0], t = l.slice(1).trim(); if (k === '#') out.push(c = { t, f: [], n: [], e: [] }); else { if (!c) out.push(c = { t: 'Ngữ pháp', f: [], n: [], e: [] }); if (k === '=') c.f.push(t); else if (k === '>') c.e.push(t); else c.n.push(k === '-' ? t : l); } }); return out; };
const unitNo = u => DB.isCustom(u.id) ? `Bài thêm ${u.no}` : `Unit ${u.no}`;

const Student = {
  home(el) {
    const last = DB.s.last && DB.get(DB.s.last.split('/')[0]) ? DB.s.last : 'g6u1/v', lu = DB.get(last.split('/')[0]);
    el.innerHTML = `<section class="hero">${Art.hero()}
      ${['hobby', 'planet', 'friend'].map((w, i) => `<svg class="wordfish" style="left:${[52, 34, 44][i]}%;animation-delay:${-i * 2.300}s" viewBox="0 -10 200 100" aria-hidden="true">${Art.fish(...[['#ffc94a', '#f09a1a'], ['#ff9dbd', '#e0588c'], ['#cbe64a', '#8fb52a']][i])}<text x="90" y="50">${w}</text></svg>`).join('')}
      <div class="wrap"><h1>Học tiếng Anh cùng Nam&nbsp;Giang English</h1><p>48 bài cho lớp 6, 7, 8, 9. Mỗi bài có bảy tiết soạn sẵn, bài tập đi từ dễ đến khó qua bốn mức.</p>
      <div class="row"><a class="btn big" href="#/bai/${esc(last)}">${DB.s.last ? `Học tiếp ${esc(unitNo(lu))}` : 'Bắt đầu học'} ${ic('right')}</a><a class="btn b2 big" href="#/gv">Khu giáo viên</a></div></div>
      <button class="perch" aria-label="Bấm vào chim để nghe một từ mới"><span class="say" aria-live="polite">Bấm vào mình!<small>Mỗi lần một từ mới</small></span>${Art.bird()}<svg class="branch" viewBox="0 0 500 60"><path d="M0 34C90 14 210 22 330 26c70 2 120-4 170-16v26c-60 14-130 14-200 12C200 46 90 40 0 44Z" fill="#6a3f22"/><path d="M0 34C90 14 210 22 330 26c70 2 120-4 170-16v8c-60 12-130 12-200 10C200 26 90 26 0 38Z" fill="#8d5a33"/><path d="M120 24C100 0 74-6 52-2c10 18 34 28 68 26ZM400 24c6-22 26-34 50-34-4 22-22 34-50 34Z" fill="#4c9f4f"/></svg></button></section>
    <section class="band grades"><div class="wrap"><h2>Chọn khối lớp của em</h2><div class="gcards">${[6, 7, 8, 9].map(g => `<a class="gcard t${g}" href="#/lop/${g}">${Art.scene(g)}<div><b>Lớp ${g}</b><span>${GRADES[g].d}</span></div></a>`).join('')}</div></div></section>
    <section class="zhband"><a class="wrap" href="tieng-trung/"><span class="zl" lang="zh-CN" aria-hidden="true">${['你', '好', '！'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span><span class="zt"><b>Học tiếng Trung theo HSK</b>64 bài từ HSK 1 đến HSK 7-9, có pinyin, âm Hán Việt, tập viết chữ và đề luyện.</span><span class="btn">Mở trang tiếng Trung ${ic('right')}</span></a></section>
    <section class="band how"><div class="wrap"><div><h2>Học sinh</h2><ol>${[['book', 'Lật thẻ từ, nghe phát âm và tự nói thử bằng micro.'], ['pen', 'Đọc công thức ngữ pháp ngắn gọn rồi làm bài có giải thích.'], ['game', 'Chơi bắt cá, lật thẻ, xếp chữ, xếp câu để ôn lại.'], ['star', 'Vượt bốn mức bài tập, gom đủ 21 sao cho mỗi bài trên bản đồ.']].map(x => `<li>${ic(x[0])}<span>${x[1]}</span></li>`).join('')}</ol><a class="btn" href="#/lop/6">Mở bản đồ bài học</a></div>
    <div><h2>Giáo viên</h2><ol>${[['list', 'Giáo trình 48 Unit có sẵn, sửa hoặc thêm bài tuỳ ý.'], ['file', 'Giáo án bảy tiết mỗi Unit, phiếu bài tập bốn mức và đề kiểm tra, tải về Word.'], ['screen', 'Trình chiếu bài lên bảng, gọi tên ngẫu nhiên, đồng hồ, điểm đội.'], ['link', 'Giao bài bằng liên kết, nhận phiếu điểm và lưu vào sổ.']].map(x => `<li>${ic(x[0])}<span>${x[1]}</span></li>`).join('')}</ol><a class="btn b3" href="#/gv">Vào khu giáo viên</a></div></div></section>`;
    const pool = DB.all().flatMap(u => u.v).filter(v => v.w.length < 13), say = $('.say', el), P = $('.perch', el);
    P.onclick = () => { const v = pool[Math.random() * pool.length | 0]; say.innerHTML = `${esc(v.w)}<small>${esc(v.m)}</small>`; say.classList.remove('hop'); void say.offsetWidth; say.classList.add('hop'); speak(v.w); Snd.splash(); };
    if (!calm() && matchMedia('(hover:hover)').matches) $('.hero', el).onpointermove = e => { const x = e.clientX / innerWidth - .5; $$('.px', el).forEach(g => g.style.transform = `translateX(${-x * g.dataset.d * 1.6}px)`); };
  },

  grade(el, g) {
    const us = DB.all(g), got = us.reduce((n, u) => n + starsOf(u.id), 0);
    el.className = 't' + g;
    el.innerHTML = `<section class="ghead">${Art.scene(g)}<div class="fly">${Art.bird('fly')}</div><div class="cap"><div class="wrap row sp"><div><h1>Lớp ${g}</h1><p>${GRADES[g].p}: ${us.length} bài, mỗi bài bảy tiết</p></div><p style="font:800 26px/1 var(--disp)" class="row">${got}/${us.reduce((n, u) => n + maxStars(u), 0)} sao</p></div></div></section>
    <section class="map"><div class="wrap mapgrid"><svg class="path" aria-hidden="true"><path/></svg>${us.map((u, i) => `<a class="stop" href="#/bai/${esc(u.id)}/v" style="animation-delay:${i * .05}s"><span class="nd"><svg viewBox="0 0 120 120" aria-hidden="true">${Art.node(g)}</svg><b>${u.no}</b></span><strong lang="en">${esc(u.en)}</strong><small>${esc(u.vi)}</small><span class="prog">${ic('star')} ${starsOf(u.id)}/${maxStars(u)}</span></a>`).join('')}</div></section>`;
    const G = $('.mapgrid', el), P = $('.path path', el);
    const draw = () => { if (!G.isConnected) return ro.disconnect(); const c = getComputedStyle(G).gridTemplateColumns.split(' ').length, st = $$('.stop', G); st.forEach((s, i) => { const r = i / c | 0, k = i % c; s.style.gridRow = r + 1; s.style.gridColumn = (r % 2 ? c - k : k + 1); }); const b = G.getBoundingClientRect(), pt = st.map(s => { const n = $('.nd', s); return [s.offsetLeft + n.offsetLeft + n.offsetWidth / 2, s.offsetTop + n.offsetTop + n.offsetHeight / 2]; }); P.setAttribute('d', pt.map((p, i) => { if (!i) return `M${p}`; const q = pt[i - 1], s = Math.abs(p[1] - q[1]) < 40; const o = (q[0] > b.width / 2 ? 1 : -1) * Math.min(b.width / c / 2 - 6, 130) * 1.32; return s ? `Q${(p[0] + q[0]) / 2} ${p[1] - 44} ${p}` : `C${q[0] + o} ${q[1] + 10} ${p[0] + o} ${p[1] - 10} ${p}`; }).join('')); };
    const ro = new ResizeObserver(draw); ro.observe(G);
  },

  unit(el, id, k = 'v') {
    const u = DB.get(id); if (!u) return App.lost(el); const LS = lessonsOf(u); if (!LS.some(l => l.k === k)) k = 'v';
    DB.s.last = `${id}/${k}`; DB.save(); el.className = 't' + u.grade; const st = DB.s.stars[id] || {}, keep = el.dataset.unit === id; el.dataset.unit = id;
    el.innerHTML = `<section class="uhead"><div class="wrap"><div class="txt"><a class="crumb" href="#/lop/${u.grade}">${ic('left')} Bản đồ lớp ${u.grade}</a><p style="font-weight:600">${esc(unitNo(u))}</p><h1 lang="en">${esc(u.en)}</h1><p class="vi">${esc(u.vi)}</p></div><div class="pic">${Art.scene(u.grade)}</div></div></section>
    <nav class="steps" aria-label="Các tiết trong bài"><div class="wrap">${LS.map(l => `<a href="#/bai/${esc(id)}/${l.k}" class="${l.k === k ? 'on' : ''}" ${l.k === k ? 'aria-current="page"' : ''}><small>${l.s} ${starRow(st[l.k] || 0)}</small>${l.t}</a>`).join('')}</div></nav><div class="wrap lesson"></div>`;
    const b = $('.lesson', el); this['l_' + k](b, u);
    const n = LS[LS.findIndex(l => l.k === k) + 1]; b.insertAdjacentHTML('beforeend', `<div class="row sp"><a class="btn b2" href="#/lop/${u.grade}">${ic('left')} Về bản đồ</a>${n ? `<a class="btn b3" href="#/bai/${esc(id)}/${n.k}">${n.s}: ${n.t} ${ic('right')}</a>` : ''}</div>`);
    if (keep) { const s = $('.steps', el); if (s.getBoundingClientRect().top < 0 || scrollY > s.offsetTop) scrollTo(0, s.offsetTop - 64); return true; }
  },
  goal: (items) => `<div class="goal">${Art.bird()}<div><h3>Sau tiết này em có thể</h3><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`,
  quizBox(b, u, k, title) {
    const box = document.createElement('div'); b.append(box);
    const intro = () => { box.className = 'quiz'; box.innerHTML = `<div class="row sp"><div><h3>${title}</h3><p>Làm đúng từ 90% để nhận ba sao.</p></div><button class="btn big">Bắt đầu ${ic('right')}</button></div>`; $('button', box).onclick = go; };
    const go = () => runQuiz(box, Q.set(u, k), { title: `${unitNo(u)}: ${title}`, retry: go, onDone: r => { award(u.id, k, r.st, r.right * 5); } }); intro();
  },

  l_v(b, u) {
    b.innerHTML = this.goal([`Nhớ nghĩa và cách đọc ${u.v.length} từ về chủ đề <span lang="en">${esc(u.en)}</span>`, 'Nhận ra từ khi nghe và viết đúng chính tả']) + `
    <div class="row sp"><h2>Từ vựng</h2><div class="row"><button class="btn b2 sm" data-all>${ic('sound')} Nghe cả bài</button><button class="btn b2 sm" data-flip>Lật tất cả</button></div></div>
    <div class="cards">${u.v.map((v, i) => `<div class="fc" data-i="${i}"><div class="in"><button class="face f" aria-label="Lật thẻ ${esc(v.w)}"><strong lang="en">${esc(v.w)}</strong>${v.i ? `<em class="ipa">/${esc(v.i)}/</em>` : ''}<span class="sayres" aria-live="polite">${v.p ? `(${esc(v.p)})` : ''}</span></button><button class="face k" tabindex="-1"><strong>${esc(v.m)}</strong><em lang="en">${esc(v.e)}</em></button></div><div class="tools"><button class="ib" data-s aria-label="Nghe ${esc(v.w)}">${ic('sound')}</button><button class="ib" data-m aria-label="Nói thử ${esc(v.w)}">${ic('mic')}</button></div></div>`).join('')}</div>
    ${u.s ? `<div class="sheet row"><div class="grow"><h3 style="margin-bottom:6px">Góc phát âm</h3><p style="font-size:19px" class="ipa">${esc(u.s)}</p></div><button class="btn b3" data-ph>${ic('sound')} Nghe các từ mẫu</button></div>` : ''}`;
    b.addEventListener('click', e => { const c = e.target.closest('.fc'); if (!c) return; const v = u.v[c.dataset.i], s = e.target.closest('[data-s]'), m = e.target.closest('[data-m]');
      if (s) speak(v.w); else if (m) listen(m, v.w, (ok, h) => { $('.sayres', c).textContent = ok ? 'Em nói chuẩn rồi!' : `Máy nghe thành: ${h || '...'}`; ok ? (Snd.ok(), DB.s.xp += 2, DB.save(), paintXP()) : Snd.no(); }); else { c.classList.toggle('flip'); Snd.tap(); } });
    $('[data-flip]', b).onclick = () => { const f = $$('.fc', b), on = f.some(x => !x.classList.contains('flip')); f.forEach((x, i) => setTimeout(() => x.classList.toggle('flip', on), i * 45)); };
    $('[data-all]', b).onclick = () => { let i = 0; const cs = $$('.fc', b), nx = () => { cs.forEach(c => c.style.outline = ''); if (i >= u.v.length || !b.isConnected) return; cs[i].style.cssText = 'outline:4px solid var(--orange);outline-offset:3px;border-radius:30px'; speak(u.v[i++].w, .8, () => setTimeout(nx, 450)); }; nx(); };
    const ph = $('[data-ph]', b); if (ph) ph.onclick = () => speak(u.s.replace(/^[^:]*:/, '').replace(/\/[^/]*\/|\([^)]*\)|[^\x00-\x7f]|[A-Z]{2,}/g, m => /^[A-Z]+$/.test(m) ? m.toLowerCase() : ' ').replace(/-/g, ','), .75);
    this.quizBox(b, u, 'v', 'Kiểm tra từ vựng');
  },
  l_g(b, u) {
    const G = GRAM(u.g);
    b.innerHTML = this.goal(G.map(x => `Hiểu và dùng được: ${esc(x.t)}`)) + `<h2>Ngữ pháp</h2><div class="gram">${G.map(x => `<article class="gp"><h3>${esc(x.t)}</h3><div class="l">${x.f.map(f => f.split(/\s+\|\s+/).map(z => `<span class="fm">${esc(z)}</span>`).join('')).join('')}${x.n.length ? `<ul>${x.n.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</div><div class="r"><h4>Ví dụ</h4>${x.e.map(e => `<div class="ex"><button class="ib" data-say="${esc(e.replace(/\([^)]*[à-ỹđ][^)]*\)/gi, '').replace(/→/g, '.'))}" aria-label="Nghe ví dụ">${ic('sound')}</button><span lang="en">${esc(e)}</span></div>`).join('')}</div></article>`).join('')}</div>`;
    b.addEventListener('click', e => { const s = e.target.closest('[data-say]'); if (s) speak(s.dataset.say); });
    this.quizBox(b, u, 'g', 'Luyện tập ngữ pháp');
  },
  l_r(b, u, k = 'r') {
    const R = k === 'p' ? bankOf(u).r : u.r;
    const words = [...u.v].sort((a, c) => c.w.length - a.w.length), re = words.length ? new RegExp(`\\b(${words.map(v => v.w.replace(/[^\w -]/g, '')).filter(Boolean).join('|')})(s|es|ed)?\\b`, 'gi') : null;
    const sn = R.p.match(/[^.!?]+[.!?]+["”']?\s*|[^.!?]+$/g) || [];
    const mk = s => { let o = '', l = 0; if (re) for (const m of s.matchAll(re)) { const v = words.find(x => x.w.toLowerCase() === m[1].toLowerCase()); o += esc(s.slice(l, m.index)) + (v ? `<mark data-m="${esc(v.w)}: ${esc(v.m)}">${esc(m[0])}</mark>` : esc(m[0])); l = m.index + m[0].length; } return o + esc(s.slice(l)); };
    b.innerHTML = this.goal(k === 'p' ? ['Đọc bài dài hơn, suy luận ý tác giả', 'Làm một sản phẩm tiếng Anh cùng nhóm'] : ['Đọc lấy ý chính và thông tin chi tiết', 'Đoán nghĩa từ mới nhờ ngữ cảnh']) + `<div class="read"><article class="sheet"><div class="row sp"><h3 lang="en" style="margin:0">${esc(R.t)}</h3><div class="row"><button class="btn b3 sm" data-play>${ic('sound')} Nghe bài đọc</button></div></div><p class="tx" lang="en" style="margin-top:16px">${sn.map(s => `<span class="snt">${mk(s)}</span>`).join('')}</p><p class="small muted" style="margin-top:14px">Bấm vào câu để nghe riêng câu đó. Bấm từ được tô màu để xem nghĩa.</p></article><div class="qb"></div></div>`;
    const S = $$('.snt', b); let play = false; const stop = () => { play = false; window.speechSynthesis?.cancel(); S.forEach(x => x.classList.remove('on')); $('[data-play]', b).innerHTML = `${ic('sound')} Nghe bài đọc`; };
    const from = (i, one) => { S.forEach(x => x.classList.remove('on')); if (!S[i] || !b.isConnected) return stop(); S[i].classList.add('on'); speak(S[i].textContent, .85, () => { if (one) S[i].classList.remove('on'); else if (play) from(i + 1); }); };
    $('[data-play]', b).onclick = e => { if (play) return stop(); play = true; e.currentTarget.innerHTML = `${ic('x')} Dừng`; from(0); };
    $('.tx', b).onclick = e => { const m = e.target.closest('mark'); if (m) { $('.tip')?.remove(); const t = document.createElement('div'), r = m.getBoundingClientRect(); t.className = 'tip'; t.textContent = m.dataset.m; t.style.cssText = `left:${Math.max(10, Math.min(r.left, innerWidth - 270))}px;top:${Math.max(8, r.top - 52)}px`; document.body.append(t); setTimeout(() => t.remove(), 2400); return; } const s = e.target.closest('.snt'); if (s) { stop(); from(S.indexOf(s), 1); } };
    const box = $('.qb', b), go = () => runQuiz(box, Q.set(u, k), { title: 'Câu hỏi đọc hiểu', retry: go, onDone: r => award(u.id, k, r.st, r.right * (k === 'p' ? 8 : 5)) }); go();
  },
  l_p(b, u) {
    this.l_r(b, u, 'p'); const j = bankOf(u).pj;
    b.insertAdjacentHTML('beforeend', `<section class="sheet"><h3>Dự án: <span lang="en">${esc(j.t)}</span></h3><p><strong>Sản phẩm:</strong> ${esc(j.o)}</p><ol class="pjs">${j.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>`);
  },
  l_x(b, u) {
    const cnt = { m1: 12, m2: 12, m3: 8, m4: 10 }, st = () => DB.s.stars[u.id] || {};
    b.innerHTML = this.goal(['Đi từ câu dễ đến câu khó, mỗi mức một dạng bài', 'Đọc giải thích sau mỗi câu để biết mình sai ở đâu']) + `<h2>Chọn mức bài tập</h2><p>Nên làm lần lượt từ Mức 1. Đạt hai sao trở lên thì sang mức tiếp theo.</p><div class="pick">${MUC.map((m, i) => `<button class="gm" data-m="${m.k}"><svg class="art" viewBox="0 0 320 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 ${104 - i * 24}q40-16 80 0t80 0 80 0 80 0V130H0Z" fill="#fff" opacity=".35"/><path d="M0 ${114 - i * 24}q40 16 80 0t80 0 80 0 80 0V130H0Z" fill="#fff" opacity=".35"/><text x="160" y="92" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="84" fill="#fff">${i + 1}</text></svg><span><b>${m.t}</b>${m.d}<br><span class="ms" data-s="${m.k}"></span></span></button>`).join('')}</div><div class="gamebox"></div>`;
    const box = $('.gamebox', b), paint = () => MUC.forEach(m => { $(`[data-s="${m.k}"]`, b).innerHTML = starRow(st()[m.k] || 0) + ` ${cnt[m.k]} câu`; }); paint();
    const start = k => { const s = document.createElement('div'), i = +k[1]; box.replaceChildren(s); runQuiz(s, Q.set(u, k), { title: `Mức ${i}: ${MUC[i - 1].t}`, retry: () => start(k), onDone: r => {
      award(u.id, k, r.st, r.right * (4 + i)); const t = MUC.reduce((n, m) => n + (st()[m.k] || 0), 0); award(u.id, 'x', t >= 11 ? 3 : t >= 7 ? 2 : t >= 3 ? 1 : 0, 0); paint();
      if (i < 4 && r.st > 1) { r.extra.innerHTML = `<button class="btn b3">Lên mức ${i + 1}: ${MUC[i].t} ${ic('right')}</button>`; $('button', r.extra).onclick = () => start('m' + (i + 1)); } } }); s.style.scrollMarginTop = '160px'; s.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    $('.pick', b).onclick = e => { const g = e.target.closest('.gm'); if (g) start(g.dataset.m); };
  },
  l_w(b, u) {
    const d = DB.s.wr[u.id] || '', cnt = t => (t.trim().match(/\S+/g) || []).length;
    b.innerHTML = this.goal(['Trả lời các câu hỏi về bản thân bằng câu đầy đủ', `Viết đoạn văn khoảng ${u.wn} từ`]) + `<div class="duo"><section class="sheet"><h3>Nói</h3><p>Bấm loa để nghe câu hỏi, bấm micro để trả lời. Từ em nói sẽ hiện ra bên dưới.</p>${(u.sp || []).map((s, i) => `<div class="ask"><button class="ib" style="background:#fff" data-q="${i}" aria-label="Nghe câu hỏi">${ic('sound')}</button><span lang="en">${esc(s)}</span><button class="ib" style="background:#fff" data-a="${i}" aria-label="Trả lời bằng micro">${ic('mic')}</button></div><p class="small" data-o="${i}" aria-live="polite" lang="en"></p>`).join('')}</section>
    <section class="sheet"><h3>Viết</h3><p lang="en" style="font-weight:600">${esc(u.wr || '')}</p><p class="small" style="margin:8px 0">Từ gợi ý: <span lang="en">${esc(u.v.slice(0, 6).map(v => v.w).join(', '))}</span></p><label class="sr" for="wri">Bài viết của em</label><textarea id="wri" rows="9" lang="en" placeholder="Viết ở đây...">${esc(d)}</textarea><div class="row" style="margin:12px 0"><div class="meter grow"><i></i></div><strong class="wc"></strong></div><div class="row"><button class="btn" data-fin>Hoàn thành</button><button class="btn b2" data-cp>${ic('copy')} Sao chép gửi thầy cô</button></div></section></div>`;
    const T = $('#wri', b), up = () => { const n = cnt(T.value); $('.meter i', b).style.width = Math.min(100, n / u.wn * 100) + '%'; $('.wc', b).textContent = `${n}/${u.wn} từ`; }; up(); T.oninput = () => { DB.s.wr[u.id] = T.value; DB.save(); up(); };
    $('[data-cp]', b).onclick = () => copy(T.value); $('[data-fin]', b).onclick = () => { const p = cnt(T.value) / u.wn, st = p >= 1 ? 3 : p >= .7 ? 2 : p >= .4 ? 1 : 0; if (!st) return toast('Em viết thêm một chút nữa nhé.'); award(u.id, 'w', st, st * 10); confetti(); Snd.win(); toast(`Đã nhận ${st} sao. Nhớ gửi bài để thầy cô chữa nhé.`); };
    b.addEventListener('click', e => { const q = e.target.closest('[data-q]'), a = e.target.closest('[data-a]'); if (q) speak(u.sp[q.dataset.q]); if (a) listen(a, '\u0000', (_, h) => { $(`[data-o="${a.dataset.a}"]`, b).textContent = h; }); });
  },
  l_o(b, u) {
    b.innerHTML = this.goal(['Ôn lại toàn bộ từ vựng và ngữ pháp của bài', 'Phản xạ nhanh hơn khi gặp từ mới']) + `<h2>Chọn trò chơi</h2><div class="pick">${GAMES.map(g => `<button class="gm" data-g="${g.k}"><svg class="art" viewBox="0 0 320 130" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${g.art}</svg><span><b>${g.t}</b>${g.d}</span></button>`).join('')}</div><div class="gamebox"></div>`;
    let stop; const box = $('.gamebox', b);
    const start = k => { stop?.(); const s = document.createElement('div'); box.replaceChildren(s); const fin = r => { stop = null; const d = document.createElement('div'); d.className = 'quiz'; d.innerHTML = `<div class="done">${Art.bird('fly')}<h3>${r.st ? 'Hết giờ, chơi hay lắm!' : 'Thử lại nào!'}</h3>${starRow(r.st)}<p style="font-size:19px">${esc(r.msg)}</p><div class="row" style="justify-content:center;margin-top:18px"><button class="btn">${ic('undo')} Chơi lại</button></div></div>`; box.replaceChildren(d); $('h3', d).textContent = ['Thử lại nào!', 'Khởi đầu tốt!', 'Chơi hay lắm!', 'Tuyệt đỉnh!'][r.st]; $('button', d).onclick = () => start(k); award(u.id, 'o', r.st, r.st * 10); if (r.st) { confetti(); Snd.win(); } };
      if (k === 'order') runQuiz(s, pick(Q.orderable(u), 6).map(Q.order), { title: 'Xếp câu', retry: () => start(k), onDone: r => award(u.id, 'o', r.st, r.right * 5) }); else if (u.v.length < 6) s.innerHTML = '<p>Cần ít nhất sáu từ vựng để chơi.</p>'; else stop = Games[k](s, u, fin); s.style.scrollMarginTop = '160px'; s.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    $('.pick', b).onclick = e => { const g = e.target.closest('.gm'); if (g) start(g.dataset.g); };
    this.quizBox(b, u, 'o', 'Bài ôn tập tổng hợp');
  },

  async assign(el, code) {
    let o; try { o = await Code.unpack(code); } catch { return App.lost(el, 'Liên kết bài tập bị thiếu hoặc sai. Em xin thầy cô gửi lại nhé.'); }
    const u = o.u ? DB.normUnit(o.u) : DB.get(o.id); if (!u) return App.lost(el); const parts = (Array.isArray(o.p) ? o.p : ['v']).filter(p => ['v', 'g', 'r'].includes(p) || bankOf(u) && ['m1', 'm2', 'm3', 'm4', 'p'].includes(p)), names = parts.map(partName).join(', ');
    el.className = 't' + u.grade; const late = o.d && today() > o.d;
    el.innerHTML = `<section class="uhead"><div class="wrap"><div class="txt"><p style="font-weight:600;padding-top:14px">Bài tập thầy cô giao</p><h1>${esc(o.t || u.en)}</h1><p class="vi">Lớp ${u.grade}, ${esc(unitNo(u))}: ${esc(u.en)}<br>${esc(names)}${o.d ? `<br>Hạn nộp ${vnDate(o.d)}${late ? ' (đã quá hạn)' : ''}` : ''}</p></div><div class="pic">${Art.scene(u.grade)}</div></div></section><div class="wrap lesson"><form class="sheet duo" id="af"><label class="f">Họ và tên<input type="text" id="an" required maxlength="80" value="${esc(DB.s.name)}"></label><label class="f">Lớp<input type="text" id="ac" required maxlength="40" value="${esc(DB.s.cls || o.c || '')}"></label>${parts.includes('r') || parts.includes('p') ? '<p>Bài có phần đọc hiểu, bài đọc nằm ngay trên câu hỏi.</p>' : '<p>Em làm xong sẽ nhận một mã phiếu điểm để gửi thầy cô.</p>'}<div><button class="btn big">Vào làm bài ${ic('right')}</button></div></form></div>`;
    $('#af', el).onsubmit = e => { e.preventDefault(); DB.s.name = $('#an').value.trim(); DB.s.cls = $('#ac').value.trim(); DB.save(); const L = $('.lesson', el); L.innerHTML = ['r', 'p'].filter(p => parts.includes(p)).map(p => p === 'r' ? u.r : bankOf(u).r).map(R => `<article class="sheet"><h3 lang="en">${esc(R.t)}</h3><p class="tx" lang="en">${esc(R.p)}</p></article>`).join('') + '<div class="qb"></div>';
      runQuiz($('.qb', L), Q.build(u, parts), { title: o.t || u.en, onDone: r => { const c = Code.result({ n: DB.s.name, c: DB.s.cls, a: o.a || '', t: (o.t || u.en).slice(0, 80), s: r.right, m: r.total, d: today() }); DB.s.xp += r.right * 5; DB.save(); paintXP(); r.extra.innerHTML = `<div class="miss"><b>Phiếu điểm của ${esc(DB.s.name)}</b><p>Sao chép mã này và gửi cho thầy cô:</p><textarea rows="3" readonly aria-label="Mã phiếu điểm">${esc(c)}</textarea><button class="btn">${ic('copy')} Sao chép mã</button></div>`; $('button', r.extra).onclick = () => copy(c); } }); };
  }
};
