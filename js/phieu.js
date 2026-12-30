/* Phiếu đánh giá học tập in cho phụ huynh: #/gv/danh-gia. Mỗi buổi một phiếu, in cả lớp trên một tờ hoặc tách riêng từng em.
   Phiếu nằm trong DB.s.slips trên máy và được lưu theo tài khoản giáo viên qua may-chu/phieu-danh-gia.sql, nên mất mạng vẫn dùng được.
   { id, d: ngày, c: lớp, l, r: hai dòng đầu phiếu, t: nội dung kiểm tra, h: nội dung học, x: buổi tiếp theo, k: [{ n, m: điểm tối đa, p: điểm đạt }], s: [{ n, v: [điểm], r: kết quả lần 2, g: ghi chú }] } */
Teacher.tabs.splice(2, 0, ['danh-gia', 'Phiếu đánh giá', 'print']);
Teacher.slip = (() => {
  const all = () => DB.s.slips.filter(x => !x.del && (!x.o || x.o === Acc.user()?.uid)), num = x => { x = String(x ?? '').trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(x) ? +x : null; }, vn = n => String(n).replace('.', ',');
  const last = s => s.trim().split(/\s+/).pop(), byName = (a, b) => last(a).localeCompare(last(b), 'vi') || a.localeCompare(b, 'vi');
  const row = n => ({ n, v: [], r: '', g: '' }), OK = 'ĐẠT', NO = 'CHƯA ĐẠT';
  const low = (k, x) => { const n = num(x), p = num(k.p); return n !== null && p !== null && n < p; };
  const bad = (k, x) => { const n = num(x), m = num(k.m); return !!String(x ?? '').trim() && (n === null || m !== null && n > m); };
  /* Kết quả lần 1: có cột dưới điểm đạt thì chưa đạt, đủ điểm mọi cột mới tính là đạt */
  const first = (f, s) => f.k.some((k, i) => low(k, s.v[i])) ? NO : f.k.length && f.k.every((k, i) => num(s.v[i]) !== null) ? OK : '';
  const second = (f, s) => first(f, s) === NO ? { d: OK, c: NO }[s.r] || '' : '';
  const used = s => s.v.some(x => num(x) !== null) || !!s.g.trim(), lines = t => t.split('\n').map(x => x.trim()).filter(Boolean);
  let mode = 'lop', only = '';

  /* ---------- Lưu theo tài khoản ----------
     Sửa trên máy trước rồi gửi lên sau. Hai máy sửa cùng một phiếu thì giữ cả hai bản, không ghi đè. */
  const Sync = (() => {
    let st = 'ok', code = '', busy = null, again = false, t = 0, tries = 0, view = null;
    const uidNow = () => Acc.user()?.uid || '', body = ({ d, c, l, r, t, h, x, k, s }) => ({ d, c, l, r, t, h, x, k, s }), drop = x => { DB.s.slips = DB.s.slips.filter(y => y !== x); };
    const TXT = { ok: 'Đã lưu vào tài khoản', run: 'Đang lưu vào tài khoản', wait: 'Đang lưu vào tài khoản', err: 'Chưa gửi được lên tài khoản. Phiếu vẫn nằm trên máy này và sẽ tự gửi lại.', login: 'Phiên đăng nhập đã hết hạn. Phiếu vẫn nằm trên máy này, đăng nhập lại để lưu vào tài khoản.' };
    const paint = () => $$('.sst').forEach(e => { e.textContent = code === 'toomany' ? 'Tài khoản đã đủ 2.000 phiếu. Xoá bớt phiếu cũ để lưu tiếp.' : TXT[st]; e.classList.toggle('late', st === 'err' || st === 'login'); });
    const set = (s, c = '') => { st = s; code = c; paint(); };
    async function push(x) {
      for (let i = 0; i < 3; i++) {
        const b = body(x), snap = JSON.stringify(b);
        try { const r = await Acc.rpc('slip_save', { sid: x.id, base: x.rv, data: b }); x.rv = r.rev; if (JSON.stringify(body(x)) === snap) x.dt = 0; return; }
        catch (e) { if (e.code !== 'conflict') throw e; const old = x.id; x.id = uid(); x.rv = 0; if (view?.id === old && view.b.isConnected) { view.id = x.id; history.replaceState(null, '', '#/gv/danh-gia/' + x.id); } toast('Phiếu này đã được sửa trên máy khác. Trang giữ lại cả hai bản.'); }
      }
    }
    async function run() {
      const u = uidNow(), same = () => { if (uidNow() !== u) throw { code: 'login' }; }, ch = new Set(); if (!u) throw { code: 'login' };
      DB.s.slips.forEach(x => { if (!x.o) { x.o = u; x.dt = 1; } });
      const R = new Map((await Acc.rpc('slip_list')).map(x => [x.id, x.rev])); same();
      for (const x of DB.s.slips.filter(x => x.o === u)) {
        if (x.del) { const g = x.rv ? (await Acc.rpc('slip_delete', { sid: x.id, base: x.rv })).gone : true; same(); if (g) R.delete(x.id); if (x.del) { drop(x); continue; } x.dt = 1; }
        if (x.dt || x.rs && !R.has(x.id)) { await push(x); same(); R.set(x.id, x.rv); } else if (!R.has(x.id)) { drop(x); ch.add(x.id); }
        x.rs = 0;
      }
      const find = id => DB.s.slips.find(x => x.o === u && x.id === id), want = [...R].filter(([id, v]) => { const x = find(id); return !x || !x.dt && !x.del && x.rv !== v; }).map(x => x[0]);
      for (let i = 0; i < want.length; i += 40) for (const r of await Acc.rpc('slip_get', { ids: want.slice(i, i + 40) })) {
        same(); const x = find(r.id), n = { ...DB.normSlip({ ...r.data, id: r.id }), o: u, rv: r.rev }; if (x?.dt || x?.del) continue; x ? Object.assign(x, n) : DB.s.slips.push(n); ch.add(r.id);
      }
      DB.save(); return ch;
    }
    function now() {
      if (busy) { again = true; return busy; } clearTimeout(t); set('run');
      return busy = run().then(ch => { tries = 0; set('ok'); if (ch.size && view?.b.isConnected) view.on(ch); return true; }, e => {
        if (e.code !== 'login' && e.name !== 'E' && !('status' in e)) console.error(e); try { DB.save(); } catch { } set(e.code === 'login' ? 'login' : 'err', e.code); if (st === 'err') t = setTimeout(now, Math.min(300, 15 * 2 ** tries++) * 1000); return false;
      }).finally(() => { busy = null; if (again) { again = false; if (st === 'ok') soon(0); } });
    }
    const soon = (ms = 2000) => { clearTimeout(t); t = setTimeout(now, ms); if (!busy) set('wait'); else again = true; };
    const waiting = () => DB.s.slips.some(x => x.o === uidNow() && (x.dt || x.del));
    addEventListener('online', () => { if (uidNow() && (st === 'err' || waiting())) soon(0); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && uidNow() && st !== 'login' && waiting()) now(); });
    /* Mở trang: bỏ khỏi máy các phiếu đã lưu xong của tài khoản khác, gửi tiếp phần còn dở */
    addEventListener('DOMContentLoaded', () => { const u = uidNow(), n = DB.s.slips.length; DB.s.slips = DB.s.slips.filter(x => !x.o || x.o === u || x.dt || x.del || x.rs || !x.rv); if (DB.s.slips.length !== n) DB.save(); if (u && waiting()) soon(); });
    return { now, soon, paint, watch(b, id, on) { view = { b, id, on }; }, touch(x) { x.dt = 1; DB.save(); soon(); } };
  })();
  /* Khôi phục từ tệp sao lưu: phiếu của tài khoản khác thành phiếu mới của tài khoản này, phiếu đã xoá thì gửi lại */
  Teacher.slipBack = r => { const u = Acc.user()?.uid; if (Array.isArray(r.slips)) r.slips.forEach(x => { if (!x || typeof x !== 'object') return; if (x.o === u) x.rs = 1; else { x.o = ''; x.rv = 0; x.dt = 1; } }); };

  function make(c, names, old) {
    const o = old || all().at(-1), f = { id: uid(), d: today(), c, l: o?.l || '', r: o ? o.r : 'Nam Giang English', t: old?.x ? lines(old.x)[0] : '', h: '', x: '', k: o?.k.length ? o.k.map(k => ({ ...k })) : [{ n: 'Từ vựng', m: '30', p: '22' }, { n: 'Ngữ pháp', m: '50', p: '30' }], s: names.map(row) };
    f.o = Acc.user()?.uid || ''; f.rv = 0; DB.s.slips.push(f); Sync.touch(f); location.hash = '#/gv/danh-gia/' + f.id;
  }

  function home(b) {
    const cs = DB.s.classes;
    b.innerHTML = `<h1>Phiếu đánh giá</h1><p style="font-size:18px;max-width:62ch">Nhập điểm kiểm tra đầu buổi, trang tự xếp Đạt hoặc Chưa đạt, rồi in gửi phụ huynh. Phiếu lưu theo tài khoản của thầy cô, mở lại được trên máy khác.</p><p class="sst small" role="status"></p>
    <form class="box" style="max-width:720px"><h3>Lập phiếu mới</h3><label class="f">Lấy danh sách từ<select name="src">${cs.map((c, i) => `<option value="s${i}">Sổ điểm: ${esc(c.n)} (${c.st.length} em)</option>`).join('')}<option value="">Tự nhập tên</option></select></label>
    <label class="f">Tên lớp<input type="text" name="c" maxlength="40" placeholder="Ví dụ: 7A" required></label><label class="f">Học sinh, mỗi em một dòng<textarea name="st" rows="6" placeholder="Nguyễn Văn An" required></textarea></label><p class="er" role="alert"></p><button class="btn">Lập phiếu</button></form><div id="dl"></div>`;
    const list = () => { const L = all().sort((x, y) => y.d.localeCompare(x.d)); $('#dl', b).innerHTML = L.length ? `<div class="row sp"><h2>Phiếu đã lập</h2><a class="btn b2 sm" href="#/gv/danh-gia/em">${ic('users')} Điểm từng em qua các buổi</a></div><div class="scroll"><table><thead><tr><th>Ngày</th><th>Lớp</th><th>Nội dung kiểm tra</th><th>Đạt lần 1</th><th></th></tr></thead><tbody>${L.map(f => `<tr><td>${vnDate(f.d)}</td><td><a href="#/gv/danh-gia/${esc(f.id)}"><b>${esc(f.c)}</b></a></td><td>${esc(f.t)}</td><td>${f.s.filter(s => first(f, s) === OK).length}/${f.s.length}</td><td class="row" style="gap:4px;justify-content:flex-end;flex-wrap:nowrap"><a class="btn b2 sm" href="#/gv/danh-gia/${esc(f.id)}">Mở</a><button class="btn b2 sm" data-n="${esc(f.id)}">Lập phiếu buổi sau</button><button class="ib" data-d="${esc(f.id)}" aria-label="Xoá phiếu ${esc(f.c)} ngày ${vnDate(f.d)}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : ''; }; list(); Sync.watch(b, '', list); Sync.now();
    const F = $('form', b), er = $('.er', F); let web = [];
    const fill = async () => {
      const v = F.src.value, i = +v.slice(1); er.textContent = ''; if (!v) return;
      if (v[0] === 's') { F.c.value = cs[i].n; F.st.value = cs[i].st.join('\n'); return; }
      F.c.value = web[i].name; F.st.value = ''; const go = $('.btn', F); go.disabled = true;
      try { const r = await Acc.rpc('class_progress', { cid: web[i].id }); if (F.src.value === v) F.st.value = r.students.map(s => String(s.name || s.u || '').trim()).filter(Boolean).sort(byName).join('\n'); } catch (e) { if (F.src.value === v) er.textContent = Acc.say(e); } go.disabled = false;
    };
    F.src.onchange = fill; fill();
    /* Lớp trên mạng ở trang Tiến độ lớp; mất mạng thì vẫn dùng sổ điểm hoặc tự nhập */
    Acc.rpc('class_list').then(r => { if (!F.isConnected || !r.length) return; web = r; const blank = !F.c.value && !F.st.value; F.src.insertAdjacentHTML('afterbegin', r.map((c, i) => `<option value="w${i}">Tiến độ lớp: ${esc(c.name)} (${+c.n || 0} em)</option>`).join('')); if (blank) { F.src.value = 'w0'; fill(); } }, () => { });
    F.onsubmit = e => { e.preventDefault(); const st = lines(F.st.value).map(x => x.slice(0, 80)).slice(0, 120); if (!st.length) { er.textContent = 'Cần ít nhất một học sinh.'; return; } make(F.c.value.trim(), st); };
    b.onclick = e => {
      const n = e.target.closest('[data-n]'), d = e.target.closest('[data-d]');
      if (n) { const f = all().find(x => x.id === n.dataset.n); make(f.c, f.s.map(s => s.n), f); }
      if (d) { const x = all().find(x => x.id === d.dataset.d); x.del = 1; DB.save(); Sync.soon(8000); list(); toast('Đã xoá phiếu', 'Hoàn tác', () => { x.del = 0; if (!DB.s.slips.includes(x)) DB.s.slips.push(x); Sync.touch(x); if (b.isConnected && $('#dl', b)) list(); }); }
    };
  }

  /* ---------- Tờ in ---------- */
  const tone = r => r === NO ? 'no' : '', head = f => `<div class="dgh"><div>${lines(f.l).map(esc).join('<br>')}</div><div>${lines(f.r).map(esc).join('<br>')}</div></div>`;
  const next = f => lines(f.x).length ? `<div class="dgn"><b>Nội dung buổi học tiếp theo</b><ul>${lines(f.x).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const topic = f => [['Nội dung kiểm tra', f.t], ['Nội dung học', f.h]].filter(x => x[1].trim()).map(x => `<span><b>${x[0]}:</b> ${esc(x[1])}</span>`).join('');
  const sheet = f => `<style>@page{size:A4 landscape;margin:12mm}</style>${head(f)}<h1>Phiếu đánh giá học tập - Lớp ${esc(f.c.replace(/^lớp\s+/i, ''))}</h1><p class="dgd">Ngày ${vnDate(f.d)}</p>${topic(f) ? `<div class="dgt">${topic(f)}</div>` : ''}
    <table><thead><tr><th>STT</th><th>Họ và tên học sinh</th>${f.k.map(k => `<th>${esc(k.n)}${num(k.m) !== null ? ` (/${vn(num(k.m))})` : ''}</th>`).join('')}<th>Kết quả lần 1</th><th>Kết quả lần 2</th><th class="w">Ghi chú</th></tr></thead><tbody>${f.s.map((s, i) => { const a = first(f, s), z = second(f, s); return `<tr><td>${i + 1}</td><td class="nm">${esc(s.n)}</td>${f.k.map((k, j) => { const n = num(s.v[j]); return `<td class="${low(k, s.v[j]) ? 'low' : ''}">${n === null ? '' : vn(n)}</td>`; }).join('')}<td class="${tone(a)}">${a}</td><td class="${tone(z)}">${z}</td><td class="gc">${esc(s.g)}</td></tr>`; }).join('')}</tbody></table>${next(f)}`;
  const card = (f, s) => { const a = first(f, s), z = second(f, s); return `<section class="dgc">${head(f)}<h1>Phiếu đánh giá học tập</h1><p class="dgd">Ngày ${vnDate(f.d)}</p><p class="dgw"><span>Học sinh: <b>${esc(s.n)}</b></span><span>Lớp: <b>${esc(f.c)}</b></span></p>${topic(f) ? `<div class="dgt">${topic(f)}</div>` : ''}
    <table><thead><tr><th>Phần kiểm tra</th><th>Điểm</th><th>Điểm cần đạt</th></tr></thead><tbody>${f.k.map((k, j) => { const n = num(s.v[j]), m = num(k.m), p = num(k.p); return `<tr><td class="nm">${esc(k.n)}</td><td class="${low(k, s.v[j]) ? 'low' : ''}">${n === null ? '' : vn(n) + (m === null ? '' : '/' + vn(m))}</td><td>${p === null ? '' : vn(p)}</td></tr>`; }).join('')}</tbody></table>
    ${a ? `<p>Kết quả lần 1: <b class="${tone(a)}">${a}</b>${z ? `. Kết quả lần 2: <b class="${tone(z)}">${z}</b>` : ''}</p>` : ''}${s.g.trim() ? `<p>Ghi chú của giáo viên: <b>${esc(s.g)}</b></p>` : ''}${next(f)}<div class="dgs2"><div>Giáo viên</div><div>Phụ huynh</div></div></section>`; };

  /* Phiếu chưa có trên máy này: tải từ tài khoản rồi thử lại một lần */
  async function missing(b, id) {
    const say = m => b.innerHTML = `<h1>Phiếu đánh giá</h1><p role="status">${m}</p><a class="btn" href="#/gv/danh-gia">Danh sách phiếu</a>`; say('Đang tải phiếu...');
    const ok = await Sync.now(); if (!b.isConnected) return; all().some(x => x.id === id) ? edit(b, id) : say(ok ? 'Phiếu này không có trong tài khoản, có thể đã bị xoá.' : 'Chưa tải được phiếu. Thầy cô kiểm tra mạng rồi thử lại nhé.');
  }

  /* ---------- Điểm một em qua nhiều buổi ---------- */
  const key = s => s.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(); let who = ['', ''];
  function pupil(b) {
    const draw = () => {
      const C = new Map(); all().sort((x, y) => x.d.localeCompare(y.d)).forEach(f => { const k = key(f.c); (C.get(k) || C.set(k, []).get(k)).push(f); }); if (!C.has(who[0])) who[0] = [...C.keys()].at(-1) || '';
      const F = C.get(who[0]) || [], S = new Map(); F.forEach(f => f.s.forEach(s => { if (s.n.trim()) S.set(key(s.n), s.n.trim()); })); const names = [...S].sort((x, y) => byName(x[1], y[1])); if (!S.has(who[1])) who[1] = names[0]?.[0] || '';
      const rows = F.flatMap(f => f.s.filter(s => key(s.n) === who[1] && used(s)).map(s => ({ f, s, a: first(f, s), z: second(f, s) }))), ks = new Map(); rows.forEach(r => r.f.k.forEach(k => ks.set(key(k.n), k.n))); const n = (k, v) => rows.filter(r => r[k] === v).length, L = F.at(-1);
      b.innerHTML = `<div class="noprint"><a class="crumb" href="#/gv/danh-gia">${ic('left')} Các phiếu</a><h1>Điểm từng em qua các buổi</h1></div><p class="sst small" role="status"></p>
      ${names.length ? `<div class="row"><label class="f">Lớp<select data-w="0">${[...C].map(([k, v]) => `<option value="${esc(k)}" ${k === who[0] ? 'selected' : ''}>${esc(v.at(-1).c)}</option>`).join('')}</select></label><label class="f">Học sinh<select data-w="1">${names.map(([k, v]) => `<option value="${esc(k)}" ${k === who[1] ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label><button class="btn" data-pr style="align-self:end">${ic('print')} In hoặc lưu PDF</button></div>
      <article class="paper dg0 wide" aria-label="Bản in"><style>@page{size:A4 landscape;margin:12mm}</style>${head(L)}<h1>Kết quả học tập qua các buổi</h1><p class="dgw"><span>Học sinh: <b>${esc(S.get(who[1]))}</b></span><span>Lớp: <b>${esc(L.c)}</b></span></p>
      ${rows.length ? `<p>${rows.length} buổi có đánh giá, đạt ngay lần 1 ở ${n('a', OK)} buổi${n('z', OK) ? `, đạt ở lần 2 thêm ${n('z', OK)} buổi` : ''}.</p><table><thead><tr><th>Ngày</th><th>Nội dung kiểm tra</th>${[...ks.values()].map(k => `<th>${esc(k)}</th>`).join('')}<th>Kết quả lần 1</th><th>Kết quả lần 2</th><th>Ghi chú</th></tr></thead><tbody>${rows.map(({ f, s, a, z }) => `<tr><td>${vnDate(f.d)}</td><td class="nm">${esc(f.t)}</td>${[...ks.keys()].map(q => { const j = f.k.findIndex(k => key(k.n) === q), k = f.k[j], v = k ? num(s.v[j]) : null, m = k ? num(k.m) : null; return `<td class="${k && low(k, s.v[j]) ? 'low' : ''}">${v === null ? '' : vn(v) + (m === null ? '' : '/' + vn(m))}</td>`; }).join('')}<td class="${tone(a)}">${a}</td><td class="${tone(z)}">${z}</td><td class="gc">${esc(s.g)}</td></tr>`).join('')}</tbody></table>` : '<p>Em chưa có điểm ở buổi nào.</p>'}</article>` : '<p>Chưa có phiếu nào để xem.</p>'}`;
      $$('[data-w]', b).forEach(x => x.onchange = () => { who[x.dataset.w] = x.value; draw(); Sync.paint(); }); const p = $('[data-pr]', b); if (p) p.onclick = () => print(); Sync.paint();
    };
    draw(); Sync.watch(b, '', draw); Sync.now();
  }

  function edit(b, id) {
    const f = all().find(x => x.id === id); if (!f) return missing(b, id);
    let t = 0; only = ''; const flush = () => { clearTimeout(t); if (t) { t = 0; Sync.touch(f); } }, keep = () => { f.dt = 1; clearTimeout(t); t = setTimeout(flush, 500); }; App.leave = flush;
    const inp = (l, k, ph) => `<label class="f">${l}<input type="text" data-f="${k}" maxlength="200" value="${esc(f[k])}" placeholder="${ph}"></label>`, area = (l, k, ph) => `<label class="f">${l}<textarea data-f="${k}" rows="2" maxlength="600" placeholder="${ph}">${esc(f[k])}</textarea></label>`;
    b.innerHTML = `<div class="noprint"><a class="crumb" href="#/gv/danh-gia">${ic('left')} Các phiếu</a><h1>Phiếu đánh giá</h1></div><p class="sst small" role="status"></p>
    <section class="box"><div class="dgf"><label class="f">Ngày<input type="date" data-f="d" value="${esc(f.d)}" required></label>${inp('Lớp', 'c', '7A')}${inp('Nội dung kiểm tra', 't', 'Từ vựng Unit 3 và mạo từ')}${inp('Nội dung học', 'h', 'Mạo từ a, an, the')}${area('Góc trái đầu phiếu', 'l', 'Có thể bỏ trống')}${area('Góc phải đầu phiếu', 'r', 'Tên lớp học hoặc trung tâm')}</div></section>
    <section class="box"><div class="row sp"><h3>Các phần kiểm tra</h3><button class="btn b2 sm" data-a="col">${ic('plus')} Thêm phần</button></div><div id="dk"></div></section>
    <section class="box"><h3>Điểm của học sinh</h3><p>Bấm Enter để xuống em tiếp theo. Em vắng thì để trống điểm. Ô vàng là dưới điểm cần đạt.</p><div class="scroll dge" id="dr"></div><datalist id="dgl"><option>Làm lại phiếu</option><option>Học lại từ vựng chưa đạt</option><option>Vắng, kiểm tra bù buổi sau</option><option>Có tiến bộ, tiếp tục phát huy</option></datalist><button class="btn b2 sm" data-a="row">${ic('plus')} Thêm học sinh</button></section>
    <section class="box">${area('Nội dung buổi học tiếp theo, mỗi dòng một việc', 'x', 'Kiểm tra từ vựng Unit 4')}</section>
    <h2>Bản in</h2><div class="row"><div class="seg" role="group" aria-label="Kiểu in">${[['lop', 'Cả lớp một tờ'], ['em', 'Riêng từng em']].map(x => `<button data-m="${x[0]}">${x[1]}</button>`).join('')}</div><label id="do"><span class="sr">Chọn học sinh</span><select style="width:auto"></select></label><button class="btn" data-a="print">${ic('print')} In hoặc lưu PDF</button></div><p id="dn"></p>
    <article class="paper dg0" aria-label="Bản in"></article>`;
    const P = $('.paper', b);
    const preview = () => {
      const em = mode === 'em', S = f.s.filter(s => s.n.trim() && used(s)); $$('[data-m]', b).forEach(x => { x.classList.toggle('on', x.dataset.m === mode); x.setAttribute('aria-pressed', x.dataset.m === mode); });
      if (only !== '' && !S.includes(f.s[only])) only = ''; $('#do', b).hidden = !em; $('#do select', b).innerHTML = `<option value="">Tất cả (${S.length} em)</option>` + S.map(s => { const i = f.s.indexOf(s); return `<option value="${i}" ${String(i) === only ? 'selected' : ''}>${esc(s.n)}</option>`; }).join('');
      $('#dn', b).textContent = em ? 'Mỗi trang A4 dọc có hai phiếu để cắt đôi. Em chưa có điểm và ghi chú thì không in.' : 'Khổ A4 ngang. Tờ này có điểm của cả lớp, muốn mỗi phụ huynh chỉ thấy con mình thì chọn Riêng từng em.';
      P.classList.toggle('wide', !em); P.innerHTML = em ? '<style>@page{size:A4 portrait;margin:10mm 14mm}</style>' + ((only === '' ? S : [f.s[only]]).map(s => card(f, s)).join('') || '<p>Nhập điểm hoặc ghi chú để có phiếu của từng em.</p>') : sheet(f);
      $('[data-a=print]', b).disabled = em && !S.length;
    };
    const mark = tr => { const s = f.s[tr.dataset.i], a = first(f, s); $$('[data-v]', tr).forEach(x => { const k = f.k[x.dataset.v], e = bad(k, x.value); x.classList.toggle('low', low(k, x.value)); x.classList.toggle('bad', e); x.setAttribute('aria-invalid', e); x.title = e ? `Điểm phải là số${num(k.m) !== null ? ' từ 0 đến ' + vn(num(k.m)) : ''}` : ''; }); const o = $('.r1', tr); o.textContent = a; o.className = 'r1 ' + tone(a); $('[data-s=r]', tr).disabled = a !== NO; };
    const rows = () => { $('#dr', b).innerHTML = `<table><thead><tr><th>STT</th><th>Học sinh</th>${f.k.map(k => `<th>${esc(k.n)}</th>`).join('')}<th>Lần 1</th><th>Lần 2</th><th>Ghi chú</th><th></th></tr></thead><tbody>${f.s.map((s, i) => { const n = esc(s.n || 'em ' + (i + 1)); return `<tr data-i="${i}"><td>${i + 1}</td><td><input type="text" data-s="n" maxlength="80" value="${esc(s.n)}" aria-label="Tên học sinh ${i + 1}"></td>${f.k.map((k, j) => `<td><input type="text" class="sc" inputmode="decimal" maxlength="6" data-v="${j}" value="${esc(s.v[j] ?? '')}" autocomplete="off" aria-label="${esc(k.n)}, ${n}"></td>`).join('')}<td class="r1"></td><td><select data-s="r" aria-label="Kết quả lần 2, ${n}">${[['', ''], ['d', 'Đạt'], ['c', 'Chưa đạt']].map(x => `<option value="${x[0]}" ${x[0] === s.r ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></td><td><input type="text" data-s="g" list="dgl" maxlength="200" value="${esc(s.g)}" aria-label="Ghi chú, ${n}"></td><td><button class="ib" data-a="rmr" aria-label="Xoá ${n}">${ic('trash')}</button></td></tr>`; }).join('')}</tbody></table>`; $$('tr[data-i]', b).forEach(mark); };
    const cols = () => { $('#dk', b).innerHTML = f.k.map((k, j) => `<div class="dgk" data-j="${j}"><label class="f">Tên phần<input type="text" data-k="n" maxlength="40" value="${esc(k.n)}"></label><label class="f">Điểm tối đa<input type="text" inputmode="decimal" data-k="m" maxlength="6" value="${esc(k.m)}"></label><label class="f">Đạt từ<input type="text" inputmode="decimal" data-k="p" maxlength="6" value="${esc(k.p)}"></label><button class="ib" data-a="rmc" aria-label="Xoá phần ${esc(k.n)}" ${f.k.length < 2 ? 'disabled' : ''}>${ic('trash')}</button></div>`).join(''); $('[data-a=col]', b).disabled = f.k.length > 4; };
    const redo = () => { cols(); rows(); preview(); keep(); }; cols(); rows(); preview(); Sync.paint();
    Sync.watch(b, id, ch => { if (ch.has(f.id) && !f.dt) edit(b, f.id); }); Sync.now();
    b.oninput = e => {
      const x = e.target, D = x.dataset, tr = x.closest('tr[data-i]'); if (x.closest('#do')) { only = x.value; return preview(); }
      if (D.f) { if (D.f === 'd' && !x.value) return; f[D.f] = x.value; } else if (D.k) { f.k[x.closest('[data-j]').dataset.j][D.k] = x.value; if (D.k === 'n') $$('#dr th', b)[2 + +x.closest('[data-j]').dataset.j].textContent = x.value; $$('tr[data-i]', b).forEach(mark); } else if (tr) { const s = f.s[tr.dataset.i]; if (D.v) { while (s.v.length < +D.v) s.v.push(''); s.v[D.v] = x.value; } else s[D.s] = x.value; mark(tr); } else return;
      preview(); keep();
    };
    b.onkeydown = e => { const tr = e.target.closest('tr[data-i]'); if (e.key !== 'Enter' || !tr || e.target.tagName !== 'INPUT') return; e.preventDefault(); const c = [...tr.cells].indexOf(e.target.closest('td')), n = tr.nextElementSibling; if (n) { const i = $('input', n.cells[c]); i.focus(); i.select(); } };
    b.onclick = e => {
      const m = e.target.closest('[data-m]'); if (m) { mode = m.dataset.m; return preview(); } const a = e.target.closest('[data-a]'); if (!a) return;
      ({ print: () => { flush(); if ($('#dr .bad', b)) { toast('Có ô điểm chưa hợp lệ, đang viền đỏ.'); $('#dr .bad', b).focus(); return; } print(); }, col: () => { f.k.push({ n: 'Nghe', m: '10', p: '5' }); redo(); }, row: () => { f.s.push(row('')); redo(); $('tbody tr:last-child input', b).focus(); },
        rmc: () => { const o = JSON.stringify([f.k, f.s]), j = +a.closest('[data-j]').dataset.j; f.k.splice(j, 1); f.s.forEach(s => s.v.splice(j, 1)); redo(); toast('Đã xoá phần kiểm tra', 'Hoàn tác', () => { [f.k, f.s] = JSON.parse(o); b.isConnected && $('#dk', b) ? redo() : Sync.touch(f); }); },
        rmr: () => { const i = +a.closest('tr').dataset.i, [s] = f.s.splice(i, 1); redo(); toast('Đã xoá học sinh khỏi phiếu', 'Hoàn tác', () => { f.s.splice(i, 0, s); b.isConnected && $('#dk', b) ? redo() : Sync.touch(f); }); } })[a.dataset.a]?.();
    };
  }
  return (b, id) => id === 'em' ? pupil(b) : id ? edit(b, id) : home(b);
})();
