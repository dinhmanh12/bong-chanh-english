/* Khu giáo viên: cửa vào (chỉ tài khoản giáo viên) và trang xem tiến độ học của cả lớp. Dữ liệu lấy từ các hàm trong may-chu/lop-hoc.sql, máy chủ tự kiểm tra quyền.
   Mọi thứ học sinh gửi lên đều coi là chưa tin được: số phải qua N, chữ phải qua esc. */
Teacher.tabs.splice(1, 0, ['tien-do', 'Tiến độ lớp', 'eye']);
const Lop = (() => {
  const O = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, N = (x, m = 1e8) => { x = Math.round(+x); return x > 0 ? Math.min(x, m) : 0; };
  const APPS = { en: { t: 'Tiếng Anh', u: 'Unit', ks: LESSONS.map(l => [l.k, l.t]) }, zh: { t: 'Tiếng Trung', u: 'bài', ks: [['tu', 'Từ mới'], ['doc', 'Hội thoại'], ['np', 'Ngữ pháp'], ['tap', 'Bài tập'], ['viet', 'Viết và nói'], ['choi', 'Trò chơi']] } };
  const DAY = 864e5, C = { list: null, me: null, p: {}, h: {} }, vi = n => n.toLocaleString('vi'), num = n => n ? vi(n) : '<span class="muted">0</span>';
  const day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }, ago = t => Math.round((day0(Date.now()) - day0(t)) / DAY);
  const when = t => { if (!t) return 'Chưa học'; const a = ago(t); return a <= 0 ? 'Hôm nay' : a === 1 ? 'Hôm qua' : a < 30 ? `${a} ngày trước` : new Date(t).toLocaleDateString('vi'); };
  const nice = c => c.length === 8 ? c.slice(0, 4) + '-' + c.slice(4) : c.replace(/(.{4})(?=.)/g, '$1-'), link = c => new URL('./', location.href.split(/[?#]/)[0]).href + '?lop=' + c;
  const last = s => (s || '').trim().split(/\s+/).pop(), nameOf = s => s.name || s.u;
  /* Đủ dữ liệu để vẽ một em: điểm, sao theo từng bài, điểm 7 ngày, ngày học gần nhất */
  function stat(a, d) {
    d = O(d); const by = {}, ks = APPS[a].ks; let stars = 0, les = 0, wk = 0, lt = 0;
    for (const [id, v] of Object.entries(O(d.stars))) { const n = ks.reduce((x, [k]) => x + N(O(v)[k], 3), 0); if (n) { by[id] = n; stars += n; les++; } }
    const now = Date.now(); for (const [t, v] of Object.entries(O(d.hist))) if (+t <= now + DAY && ago(+t) < 7) wk += N(Array.isArray(v) ? v[0] : v, 1e5);
    if (d.last) lt = Math.min(+d.last || 0, now); return { xp: N(d.xp), stars, les, wk, lt, by, raw: O(d.stars), best: O(d.best) };
  }
  const read = s => { const o = { id: s.id, u: String(s.u || ''), name: String(s.name || ''), cls: String(s.cls || ''), en: stat('en', O(s.apps).en), zh: stat('zh', O(s.apps).zh) }; o.lt = Math.max(o.en.lt, o.zh.lt); o.wk = o.en.wk + o.zh.wk; return o; };
  const load = async (id, force) => { const c = C.p[id]; if (c && !force && Date.now() - c.t < 6e4) return c.s; const s = (await Acc.rpc('class_progress', { cid: id })).students.map(read); C.p[id] = { t: Date.now(), s }; return s; };
  const list = async force => C.list && !force ? C.list : C.list = await Acc.rpc('class_list');
  const zhIndex = () => window.ZH?.index ? Promise.resolve(ZH.index) : new Promise((ok, no) => { window.ZH ||= {}; const s = document.createElement('script'); s.src = 'tieng-trung/data/muc-luc.js?v=2'; s.onload = () => ok(ZH.index); s.onerror = no; document.head.append(s); });
  const zhLesson = (I, id) => { const [n, i] = id.split('.').map(Number), l = I[n]?.l[i]; return l && { n, i, t: l[1], z: l[0] }; }, HSK = n => n == 7 ? 'HSK 7-9' : 'HSK ' + n;
  /* Đầu cột tự dán theo cách sắp xếp đang chọn; tên Việt xếp theo tên gọi */
  const SORT = { name: ['Tên', (a, b) => last(nameOf(a)).localeCompare(last(nameOf(b)), 'vi') || nameOf(a).localeCompare(nameOf(b), 'vi')], lt: ['Học gần nhất', (a, b) => b.lt - a.lt], old: ['Lâu chưa học', (a, b) => a.lt - b.lt], wk: ['Điểm 7 ngày', (a, b) => b.wk - a.wk], en: ['Điểm tiếng Anh', (a, b) => b.en.xp - a.en.xp], zh: ['Điểm tiếng Trung', (a, b) => b.zh.xp - a.zh.xp] };
  let sort = 'name', pick1 = 'g6';

  const busy = b => { b.innerHTML = '<h1>Tiến độ lớp</h1><p role="status">Đang tải...</p>'; };
  function fail(b, e, again) {
    if (e.code === 'login') return gate(b.closest('main') || b, true); b.innerHTML = `<h1>Tiến độ lớp</h1><p>${esc(e.code === 'denied' ? 'Không tìm thấy lớp này trong tài khoản của thầy cô.' : Acc.say(e))}</p><div class="row"><button class="btn" data-r>Thử lại</button><a class="btn b2" href="#/gv/tien-do">Danh sách lớp</a></div>`; $('[data-r]', b).onclick = again;
  }
  const run = async (btn, f) => { if (btn.disabled) return; btn.disabled = true; try { await f(); } catch (e) { toast(Acc.say(e)); } btn.disabled = false; };

  /* ---------- Cửa vào khu Giáo viên ----------
     Mọi trang #/gv chỉ mở cho tài khoản có quyền giáo viên, máy chủ trả lời qua teacher_me. Kết quả được nhớ theo tài khoản
     trong 7 ngày để mở nhanh và dùng được khi mất mạng; mỗi lần tải trang vẫn hỏi lại một lần. */
  const KT = 'namgiang.gv.v1', T = {};
  const saved = u => { try { const c = JSON.parse(localStorage.getItem(KT)); return !!c && c.uid === u.uid && Date.now() - c.t < 7 * DAY; } catch { return false; } };
  const remember = (u, on) => { T.uid = u.uid; T.on = on; try { on ? localStorage.setItem(KT, JSON.stringify({ uid: u.uid, t: Date.now() })) : localStorage.removeItem(KT); } catch { } };
  const askRole = async u => { const r = await Acc.rpc('teacher_me'); if (Acc.user()?.uid !== u.uid) throw { code: 'login' }; remember(u, !!r.teacher); return T.on; };
  const page = (el, html) => { el.className = ''; el.innerHTML = `<div class="wrap band gvgate">${html}</div>`; return el.firstChild; };
  function gate(el, dead) {
    const b = page(el, `<h1>Khu giáo viên</h1><p style="font-size:18px;max-width:62ch">Giáo án, đề kiểm tra, sổ điểm và tiến độ cả lớp chỉ dành cho tài khoản giáo viên. ${dead ? 'Phiên đăng nhập đã hết hạn, thầy cô đăng nhập lại nhé.' : 'Thầy cô đăng nhập để vào. Nếu chưa có tài khoản, hãy tạo tài khoản rồi nhập mã mời.'}</p><div class="row"><button class="btn big" data-in>${dead ? 'Đăng nhập lại' : 'Đăng nhập'}</button>${dead ? '' : '<button class="btn b2 big" data-up>Tạo tài khoản</button>'}<a class="btn b2 big" href="#/">Về trang chủ</a></div>`);
    $('[data-in]', b).onclick = () => Acc.login('in'); if (!dead) $('[data-up]', b).onclick = () => Acc.login('up');
  }
  function claim(el) {
    const u = Acc.user(), b = page(el, `<h1>Khu giáo viên</h1><p style="font-size:18px;max-width:62ch">Tài khoản <strong>${esc(u.name || u.u)}</strong> chưa có quyền giáo viên. Nhập mã mời để mở quyền. Mỗi mã chỉ dùng được một lần.</p><form class="box" style="max-width:560px"><label class="f">Mã mời giáo viên<input type="text" name="c" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="XXXX-XXXX-XXXX-XXXX" required></label><p class="er" role="alert"></p><button class="btn">Mở quyền giáo viên</button></form><p class="muted">Nếu bạn là học sinh, hãy bấm vào tên mình ở góc trên rồi chọn Vào lớp.</p><a class="btn b2" href="#/">Về trang chủ</a>`);
    const f = $('form', b); f.onsubmit = e => { e.preventDefault(); const er = $('.er', f); er.textContent = ''; run($('button', f), async () => { try { await Acc.rpc('teacher_claim', { code: f.c.value }); } catch (x) { er.textContent = Acc.say(x); return; } remember(u, true); App.go(); toast('Đã mở quyền giáo viên'); }); };
  }
  const inside = () => /^#\/gv(\/|$)/.test(location.hash), view = Teacher.view;
  Teacher.view = function (el, p) {
    const u = document.readyState !== 'loading' ? Acc.user() : null;
    if (u && !u.dead && T.uid === u.uid && T.on) return view.call(this, el, p);
    if (u && !u.dead && T.uid !== u.uid && saved(u)) { T.uid = u.uid; T.on = true; askRole(u).then(on => { if (!on && inside()) { App.leave = null; App.go(); } }, () => { }); return view.call(this, el, p); }
    page(el, '<h1>Khu giáo viên</h1><p role="status">Đang kiểm tra quyền giáo viên...</p>'); check(el);
  };
  async function check(el) {
    if (document.readyState === 'loading') { await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })); if (el.isConnected) App.go(); return; }
    const u = Acc.user(); if (!u || u.dead) return gate(el, !!u);
    let on; try { on = await askRole(u); } catch (e) {
      if (!el.isConnected) return; if (e.code === 'login') return gate(el, true);
      const b = page(el, `<h1>Khu giáo viên</h1><p>${esc(Acc.say(e))}</p><button class="btn" data-r>Thử lại</button>`); $('[data-r]', b).onclick = () => App.go(); return;
    }
    if (el.isConnected) on ? App.go() : claim(el);
  }

  async function home(b) {
    busy(b); let L; try { C.me = await Acc.rpc('teacher_me'); if (C.me.teacher) L = await list(true); } catch (e) { return b.isConnected && fail(b, e, () => home(b)); } if (!b.isConnected) return; if (!C.me.teacher) { remember(Acc.user(), false); return App.go(); }
    b.innerHTML = `<h1>Tiến độ lớp</h1><p style="font-size:18px;max-width:62ch">${L.length ? 'Chọn lớp để xem điểm và bài đã học của từng em.' : 'Tạo lớp đầu tiên, rồi gửi liên kết vào lớp cho học sinh. Em nào vào lớp thì tiến độ của em đó hiện ở đây.'}</p>
    ${L.length ? `<div class="lops">${L.map(c => `<a class="lopc" href="#/gv/tien-do/${esc(c.id)}"><b>${esc(c.name)}</b><span>${c.n} học sinh</span><small>Mã lớp ${esc(nice(c.code))}</small></a>`).join('')}</div>` : ''}
    <form class="box" style="max-width:560px"><h3>Tạo lớp mới</h3><div class="row"><label class="grow"><span class="sr">Tên lớp</span><input type="text" name="n" maxlength="40" placeholder="Ví dụ: 7A năm học 2026-2027" required></label><button class="btn">Tạo lớp</button></div></form>
    <section class="box" style="max-width:560px"><h3>Cấp quyền giáo viên</h3><p>Tạo mã rồi gửi riêng cho thầy cô đó. Mã dùng một lần, hết hạn sau 7 ngày. Ai nhập mã sẽ vào được khu Giáo viên và cũng cấp quyền được cho người khác, nên đừng gửi vào nhóm lớp. Mỗi giáo viên chỉ xem được lớp do mình tạo.</p><button class="btn b2" data-inv>Tạo mã mời</button></section>`;
    const f = $('form', b); f.onsubmit = e => { e.preventDefault(); run($('button', f), async () => { const r = await Acc.rpc('class_create', { name: f.n.value }); C.list = null; location.hash = '#/gv/tien-do/' + r.id; }); };
    const i = $('[data-inv]', b); i.onclick = () => run(i, async () => { const c = nice((await Acc.rpc('teacher_invite')).code); modal(`<h3>Mã mời giáo viên</h3><p>Mã chỉ hiện một lần này. Thầy cô nhận mã tạo tài khoản, mở mục Giáo viên rồi nhập mã.</p><div class="code"><strong>${esc(c)}</strong></div><div class="row"><button class="btn" data-c>Chép mã</button><button class="btn b2" data-x>Đóng</button></div>`, d => $('[data-c]', d).onclick = () => { d.close(); copy(c); }); });
  }

  const cell = (n, max) => { const k = !n ? 0 : Math.max(1, Math.ceil(n / max * 4)); return `h${Math.min(k, 4)}`; };
  async function lop(b, id, tab) {
    busy(b); let L, S; try { [L, S] = await Promise.all([list(), load(id)]); if (!L.some(c => c.id === id)) L = await list(true); } catch (e) { return b.isConnected && fail(b, e, () => lop(b, id, tab)); }
    const c = L.find(x => x.id === id); if (!b.isConnected) return; if (!c) return fail(b, { code: 'denied' }); const act = S.filter(s => s.lt && ago(s.lt) < 7).length;
    b.innerHTML = `<a class="crumb" href="#/gv/tien-do">${ic('left')} Các lớp</a><div class="row sp"><h1>${esc(c.name)}</h1><button class="btn b2 sm" data-a="re">${ic('undo')} Cập nhật</button></div>
    <section class="box lopj"><div><small>Mã lớp</small><strong>${esc(nice(c.code))}</strong></div><p class="grow">Gửi liên kết cho học sinh. Em nào chưa có tài khoản sẽ được mời tạo trước khi vào lớp.</p><button class="btn" data-a="link">${ic('link')} Chép liên kết vào lớp</button></section>
    ${S.length ? `<div class="lopk"><div><b>${S.length}</b>học sinh</div><div><b>${act}</b>em có học trong 7 ngày qua</div><div><b>${S.length - act}</b>em chưa học trong 7 ngày qua</div></div>
    <div class="row sp"><div class="seg" role="group" aria-label="Cách xem">${[['', 'Theo học sinh'], ['bai', 'Theo bài học']].map(x => `<button data-t="${x[0]}" class="${x[0] === tab ? 'on' : ''}" aria-pressed="${x[0] === tab}">${x[1]}</button>`).join('')}</div><div class="row" id="lt"></div></div><div class="scroll" id="lb"></div>` : '<p style="font-size:18px">Lớp chưa có học sinh nào. Khi các em vào lớp, bảng tiến độ sẽ hiện ở đây.</p>'}
    <div class="row"><button class="btn b2 sm" data-a="name">Đổi tên lớp</button><button class="btn b2 sm" data-a="code">Đổi mã lớp</button><button class="btn b2 sm" data-a="del">Xoá lớp</button></div>`;
    if (S.length) (tab === 'bai' ? byLesson : byStudent)(b, c, S);
    const ask = (h, p, ok, f) => modal(`<h3>${h}</h3><p>${p}</p><div class="row"><button class="btn" data-ok>${ok}</button><button class="btn b2" data-x>Giữ nguyên</button></div>`, d => $('[data-ok]', d).onclick = e => run(e.target, async () => { await f(); d.close(); }));
    b.onclick = e => {
      const t = e.target.closest('[data-t]'); if (t) { location.hash = `#/gv/tien-do/${id}${t.dataset.t ? '/' + t.dataset.t : ''}`; return; } const a = e.target.closest('[data-a]'); if (!a) return;
      ({ link: () => copy(link(c.code)), re: () => run(a, async () => { await load(id, true); C.h = {}; await list(true); if (b.isConnected) { await lop(b, id, tab); toast('Đã cập nhật'); } }),
        name: () => modal(`<form><h3>Đổi tên lớp</h3><label class="f" style="margin:14px 0">Tên lớp<input type="text" name="n" maxlength="40" value="${esc(c.name)}" required></label><div class="row"><button class="btn">Lưu</button><button type="button" class="btn b2" data-x>Huỷ</button></div></form>`, d => $('form', d).onsubmit = v => { v.preventDefault(); run($('.btn', d), async () => { await Acc.rpc('class_rename', { cid: id, name: v.target.n.value }); C.list = null; d.close(); lop(b, id, tab); }); }),
        code: () => ask('Đổi mã lớp?', 'Mã và liên kết cũ sẽ không vào lớp được nữa. Học sinh đang ở trong lớp vẫn giữ nguyên.', 'Đổi mã', async () => { await Acc.rpc('class_newcode', { cid: id }); C.list = null; lop(b, id, tab); }),
        del: () => ask(`Xoá lớp ${esc(c.name)}?`, 'Thầy cô sẽ không xem được tiến độ của lớp này nữa. Tài khoản và điểm của học sinh vẫn còn nguyên.', 'Xoá lớp', async () => { await Acc.rpc('class_delete', { cid: id }); C.list = null; delete C.p[id]; location.hash = '#/gv/tien-do'; }) })[a.dataset.a]?.();
    };
  }
  const who = (c, s) => `<th scope="row"><a href="#/gv/tien-do/${esc(c.id)}/${esc(s.id)}">${esc(nameOf(s))}</a><small>${esc(s.u)}${s.cls ? ', ' + esc(s.cls) : ''}</small></th>`;

  function byStudent(b, c, S) {
    $('#lt', b).innerHTML = `<label class="row" style="gap:8px;flex-wrap:nowrap"><span style="white-space:nowrap">Xếp theo</span><select id="ls" style="width:auto">${Object.entries(SORT).map(([k, x]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label><button class="btn b2 sm" id="lx">${ic('save')} Tải Excel (CSV)</button>`;
    const draw = () => { S.sort((x, y) => SORT[sort][1](x, y) || SORT.name[1](x, y)); $('#lb', b).innerHTML = `<table class="lopt"><thead><tr><th rowspan="2">Học sinh</th><th rowspan="2">Học gần nhất</th><th rowspan="2" class="n">Điểm 7 ngày</th><th colspan="3" class="g">Tiếng Anh</th><th colspan="3" class="g">Tiếng Trung</th></tr><tr>${'<th class="n g">Điểm</th><th class="n">Sao</th><th class="n">Bài đã làm</th>'.repeat(2)}</tr></thead><tbody>${S.map(s => `<tr>${who(c, s)}<td>${s.lt && ago(s.lt) < 7 ? when(s.lt) : `<span class="late">${when(s.lt)}</span>`}</td><td class="n">${num(s.wk)}</td>${['en', 'zh'].map(a => `<td class="n g">${num(s[a].xp)}</td><td class="n">${num(s[a].stars)}</td><td class="n">${num(s[a].les)}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }; draw();
    $('#ls', b).onchange = e => { sort = e.target.value; draw(); };
    $('#lx', b).onclick = () => { const q = x => `"${String(x).replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`; download('tien-do-lop.csv', [['Học sinh', 'Tên đăng nhập', 'Lớp', 'Học gần nhất', 'Điểm 7 ngày', 'Tiếng Anh: điểm', 'Tiếng Anh: sao', 'Tiếng Anh: Unit đã làm', 'Tiếng Trung: điểm', 'Tiếng Trung: sao', 'Tiếng Trung: bài đã làm'], ...S.map(s => [nameOf(s), s.u, s.cls, s.lt ? new Date(s.lt).toLocaleDateString('vi') : '', s.wk, s.en.xp, s.en.stars, s.en.les, s.zh.xp, s.zh.stars, s.zh.les])].map(r => r.map(q).join(';')).join('\r\n'), 'text/csv'); };
  }

  async function byLesson(b, c, S) {
    S.sort(SORT.name[1]); let I = {}; try { I = await zhIndex(); } catch { } if (!b.isConnected || !$('#lt', b)) return;
    $('#lt', b).innerHTML = `<label><span class="sr">Chọn khối lớp hoặc cấp HSK</span><select id="lg" style="width:auto"><optgroup label="Tiếng Anh">${[6, 7, 8, 9].map(g => `<option value="g${g}">Tiếng Anh lớp ${g}</option>`).join('')}</optgroup><optgroup label="Tiếng Trung">${Object.keys(I).map(n => `<option value="z${n}">${HSK(n)}</option>`).join('')}</optgroup></select></label>`;
    const G = $('#lg', b); G.value = pick1; if (!G.value) G.value = pick1 = 'g6';
    const draw = () => {
      const a = pick1[0] === 'g' ? 'en' : 'zh', k = +pick1.slice(1), cols = a === 'en' ? DB.all(k).map(u => ({ id: u.id, n: u.no, t: `${unitNo(u)}: ${u.en}`, m: maxStars(u) })) : I[k].l.map((l, i) => ({ id: `${k}.${i}`, n: i + 1, t: `Bài ${i + 1}: ${l[0]}, ${l[1]}`, m: 18 }));
      $('#lb', b).innerHTML = `<table class="lopt lopm"><caption>Số sao mỗi em đạt được ở từng ${a === 'en' ? 'Unit' : 'bài'}, cao nhất ${cols[0]?.m || 0} sao. Ô càng đậm là càng gần đủ sao. <span class="hk" aria-hidden="true">Ít <i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> Nhiều</span></caption><thead><tr><th>Học sinh</th>${cols.map(x => `<th class="n" title="${esc(x.t)}">${x.n}<span class="sr"> ${esc(x.t)}</span></th>`).join('')}</tr></thead><tbody>${S.map(s => `<tr>${who(c, s)}${cols.map(x => { const n = Math.min(s[a].by[x.id] || 0, x.m); return `<td title="${esc(`${nameOf(s)}, ${x.t}: ${n}/${x.m} sao`)}"><i class="${cell(n, x.m)}">${n || ''}</i></td>`; }).join('')}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">Số em đã làm</th>${cols.map(x => `<td class="n">${S.filter(s => s[a].by[x.id]).length}</td>`).join('')}</tr></tfoot></table>`;
    }; draw(); G.onchange = () => { pick1 = G.value; draw(); };
  }

  async function one(b, id, sid) {
    busy(b); let S, H, I = {}; try { [S, H] = await Promise.all([load(id), C.h[id + sid] || Acc.rpc('student_history', { cid: id, sid })]); C.h[id + sid] = H; } catch (e) { return b.isConnected && fail(b, e, () => one(b, id, sid)); } try { I = await zhIndex(); } catch { }
    const s = S.find(x => x.id === sid); if (!b.isConnected) return; if (!s) return fail(b, { code: 'denied' });
    const now = Date.now(), h = Object.keys(APPS).flatMap(a => Object.entries(O(O(H)[a])).filter(([t, x]) => /^\d{13}$/.test(t) && +t <= now + DAY && Array.isArray(x)).map(([t, x]) => ({ a, t: +t, p: N(x[0], 1e5), n: String(x[1] || '').slice(0, 80), k: String(x[2] || '').slice(0, 40), l: /^#\/[\w\-/.%]*$/.test(x[3] || '') ? x[3] : '' }))).sort((x, y) => y.t - x.t);
    const by = {}; h.forEach(x => { const d = ago(x.t); by[d] = (by[d] || 0) + x.p; }); const D = [...Array(14)].map((_, i) => { const d = new Date(now); d.setDate(d.getDate() - 13 + i); return { n: d.getDate(), w: `${d.getDate()}/${d.getMonth() + 1}`, v: by[13 - i] || 0 }; }), mx = Math.max(1, ...D.map(x => x.v));
    const rows = a => Object.keys(s[a].by).map(k => { const u = a === 'en' ? DB.get(k) : zhLesson(I, k); return u && (a === 'en' ? { o: u.grade * 100 + u.no, t: `Lớp ${u.grade}, ${unitNo(u)}: ${u.en}`, m: maxStars(u), k } : { o: u.n * 100 + u.i, t: `${HSK(u.n)}, bài ${u.i + 1}: ${u.z}`, m: 18, k }); }).filter(Boolean).sort((x, y) => x.o - y.o);
    const enBest = o => { const e = Object.entries(o).map(([n, v]) => [/^de([6-9])-(\w+)-(\d+)$/.exec(n), N(v, 100)]), d = e.filter(x => x[0] && x[1] && deInfo(+x[0][1], x[0][2])), g = e.filter(x => !x[0] && x[1]); return (d.length ? ` Đã làm ${d.length} đề luyện, điểm cao nhất từng đề: ${d.slice(0, 40).map(([m, v]) => `${esc(deInfo(+m[1], m[2]).t)} lớp ${m[1]} đề ${m[3]} (${diem(v)})`).join(', ')}.` : '') + (g.length ? ` Đã luyện ${g.length} chủ điểm ngữ pháp trong cẩm nang.` : ''); };
    const table = a => { const R = rows(a), ks = APPS[a].ks; return `<h2>${APPS[a].t}</h2><p>${vi(s[a].xp)} điểm, ${vi(s[a].stars)} sao, đã làm ${s[a].les} ${APPS[a].u}.${a === 'zh' ? Object.entries(s.zh.best).filter(([n, v]) => I[n] && N(v, 100)).map(([n, v]) => ` Đề luyện ${HSK(n)} cao nhất ${N(v, 100)}%.`).join('') : enBest(s.en.best)}</p>${R.length ? `<div class="scroll"><table class="lopt lopm"><thead><tr><th>Bài</th>${ks.map(k => `<th class="w">${k[1]}</th>`).join('')}<th class="n">Tổng</th></tr></thead><tbody>${R.map(r => `<tr><th scope="row">${esc(r.t)}</th>${ks.map(([k, t]) => { const n = N(O(s[a].raw[r.k])[k], 3); return `<td title="${esc(t)}: ${n}/3 sao"><i class="${cell(n, 3)}">${n || ''}</i></td>`; }).join('')}<td class="n">${Math.min(s[a].by[r.k], r.m)}/${r.m}</td></tr>`).join('')}</tbody></table></div>` : ''}`; };
    b.innerHTML = `<a class="crumb" href="#/gv/tien-do/${esc(id)}">${ic('left')} Cả lớp</a><h1>${esc(nameOf(s))}</h1><p style="font-size:18px">Tên đăng nhập ${esc(s.u)}${s.cls ? `, lớp tự ghi ${esc(s.cls)}` : ''}. Học gần nhất: ${when(s.lt).toLowerCase()}.</p>
    <section><h2>Điểm 14 ngày gần đây</h2><div class="days lopd" role="img" aria-label="${D.filter(x => x.v).map(x => `Ngày ${x.w}: ${x.v} điểm`).join('. ') || 'Chưa học ngày nào trong 14 ngày'}">${D.map(x => `<span title="Ngày ${x.w}: ${x.v} điểm"><em>${x.v && (x.v === mx) ? x.v : ''}</em><i style="height:${x.v ? Math.max(6, x.v / mx * 100) : 0}%"></i><small>${x.n}</small></span>`).join('')}</div></section>
    ${table('en')}${table('zh')}
    <h2>Bài vừa học</h2>${h.length ? `<div class="scroll"><table class="lopt"><thead><tr><th>Bài</th><th>Phần</th><th>Lúc</th><th class="n">Điểm</th></tr></thead><tbody>${h.slice(0, 40).map(x => { const d = new Date(x.t), n = esc(x.n || APPS[x.a].t); return `<tr><td>${x.l ? `<a href="${esc((x.a === 'zh' ? 'tieng-trung/' : '') + x.l)}">${n}</a>` : n}</td><td>${esc(x.k)}</td><td>${d.getDate()}/${d.getMonth() + 1} lúc ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}</td><td class="n">+${x.p}</td></tr>`; }).join('')}</tbody></table></div>` : '<p>Em chưa làm bài nào.</p>'}
    <div class="row"><button class="btn b2 sm" data-k>Đưa em ra khỏi lớp</button></div>`;
    $('[data-k]', b).onclick = () => modal(`<h3>Đưa ${esc(nameOf(s))} ra khỏi lớp?</h3><p>Thầy cô sẽ không xem được tiến độ của em nữa. Tài khoản và điểm của em vẫn còn. Em có thể vào lại bằng mã lớp.</p><div class="row"><button class="btn" data-ok>Đưa ra khỏi lớp</button><button class="btn b2" data-x>Giữ lại</button></div>`, d => $('[data-ok]', d).onclick = e => run(e.target, async () => { await Acc.rpc('class_kick', { cid: id, sid }); delete C.p[id]; C.list = null; d.close(); location.hash = '#/gv/tien-do/' + id; }));
  }

  return async (b, id, k) => {
    if (!id) return home(b); if (!/^[0-9a-f-]{36}$/.test(id)) return fail(b, { code: 'denied' }); return k && k !== 'bai' ? one(b, id, k) : lop(b, id, k || '');
  };
})();
Teacher.progress = Lop;
