/* Phiếu đánh giá học tập in cho phụ huynh: #/gv/danh-gia. Mỗi buổi một phiếu, in cả lớp trên một tờ hoặc tách riêng từng em.
   Phiếu nằm trong DB.s.slips, chỉ lưu trên máy giáo viên như sổ điểm, có trong tệp sao lưu.
   { id, d: ngày, c: lớp, l, r: hai dòng đầu phiếu, t: nội dung kiểm tra, h: nội dung học, x: buổi tiếp theo, k: [{ n, m: điểm tối đa, p: điểm đạt }], s: [{ n, v: [điểm], r: kết quả lần 2, g: ghi chú }] } */
Teacher.tabs.splice(2, 0, ['danh-gia', 'Phiếu đánh giá', 'print']);
Teacher.slip = (() => {
  const all = () => DB.s.slips, num = x => { x = String(x ?? '').trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(x) ? +x : null; }, vn = n => String(n).replace('.', ',');
  const last = s => s.trim().split(/\s+/).pop(), byName = (a, b) => last(a).localeCompare(last(b), 'vi') || a.localeCompare(b, 'vi');
  const row = n => ({ n, v: [], r: '', g: '' }), OK = 'ĐẠT', NO = 'CHƯA ĐẠT';
  const low = (k, x) => { const n = num(x), p = num(k.p); return n !== null && p !== null && n < p; };
  const bad = (k, x) => { const n = num(x), m = num(k.m); return !!String(x ?? '').trim() && (n === null || m !== null && n > m); };
  /* Kết quả lần 1: có cột dưới điểm đạt thì chưa đạt, đủ điểm mọi cột mới tính là đạt */
  const first = (f, s) => f.k.some((k, i) => low(k, s.v[i])) ? NO : f.k.length && f.k.every((k, i) => num(s.v[i]) !== null) ? OK : '';
  const second = (f, s) => first(f, s) === NO ? { d: OK, c: NO }[s.r] || '' : '';
  const used = s => s.v.some(x => num(x) !== null) || !!s.g.trim(), lines = t => t.split('\n').map(x => x.trim()).filter(Boolean);
  let mode = 'lop', only = '';

  function make(c, names, old) {
    const o = old || all().at(-1), f = { id: uid(), d: today(), c, l: o?.l || '', r: o ? o.r : 'Nam Giang English', t: old?.x ? lines(old.x)[0] : '', h: '', x: '', k: o?.k.length ? o.k.map(k => ({ ...k })) : [{ n: 'Từ vựng', m: '30', p: '22' }, { n: 'Ngữ pháp', m: '50', p: '30' }], s: names.map(row) };
    all().push(f); DB.save(); location.hash = '#/gv/danh-gia/' + f.id;
  }

  function home(b) {
    const cs = DB.s.classes, L = [...all()].sort((x, y) => y.d.localeCompare(x.d));
    b.innerHTML = `<h1>Phiếu đánh giá</h1><p style="font-size:18px;max-width:62ch">Nhập điểm kiểm tra đầu buổi, trang tự xếp Đạt hoặc Chưa đạt, rồi in gửi phụ huynh. Phiếu chỉ lưu trên máy này.</p>
    <form class="box" style="max-width:720px"><h3>Lập phiếu mới</h3><label class="f">Lấy danh sách từ<select name="src">${cs.map((c, i) => `<option value="s${i}">Sổ điểm: ${esc(c.n)} (${c.st.length} em)</option>`).join('')}<option value="">Tự nhập tên</option></select></label>
    <label class="f">Tên lớp<input type="text" name="c" maxlength="40" placeholder="Ví dụ: 7A" required></label><label class="f">Học sinh, mỗi em một dòng<textarea name="st" rows="6" placeholder="Nguyễn Văn An" required></textarea></label><p class="er" role="alert"></p><button class="btn">Lập phiếu</button></form>
    ${L.length ? `<h2>Phiếu đã lập</h2><div class="scroll"><table><thead><tr><th>Ngày</th><th>Lớp</th><th>Nội dung kiểm tra</th><th>Đạt lần 1</th><th></th></tr></thead><tbody>${L.map(f => `<tr><td>${vnDate(f.d)}</td><td><a href="#/gv/danh-gia/${esc(f.id)}"><b>${esc(f.c)}</b></a></td><td>${esc(f.t)}</td><td>${f.s.filter(s => first(f, s) === OK).length}/${f.s.length}</td><td class="row" style="gap:4px;justify-content:flex-end;flex-wrap:nowrap"><a class="btn b2 sm" href="#/gv/danh-gia/${esc(f.id)}">Mở</a><button class="btn b2 sm" data-n="${esc(f.id)}">Lập phiếu buổi sau</button><button class="ib" data-d="${esc(f.id)}" aria-label="Xoá phiếu ${esc(f.c)} ngày ${vnDate(f.d)}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : ''}`;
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
      if (d) { const o = [...all()]; DB.s.slips = o.filter(x => x.id !== d.dataset.d); DB.save(); home(b); toast('Đã xoá phiếu', 'Hoàn tác', () => { DB.s.slips = o; DB.save(); if (F.isConnected || $('.tm') === b) home(b); }); }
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

  function edit(b, id) {
    const f = all().find(x => x.id === id); if (!f) { b.innerHTML = '<h1>Phiếu đánh giá</h1><p>Không tìm thấy phiếu này trên máy.</p><a class="btn" href="#/gv/danh-gia">Danh sách phiếu</a>'; return; }
    let t = 0; only = ''; const flush = () => { clearTimeout(t); if (t) { t = 0; DB.save(); } }, keep = () => { clearTimeout(t); t = setTimeout(flush, 500); }; App.leave = flush;
    const inp = (l, k, ph) => `<label class="f">${l}<input type="text" data-f="${k}" maxlength="200" value="${esc(f[k])}" placeholder="${ph}"></label>`, area = (l, k, ph) => `<label class="f">${l}<textarea data-f="${k}" rows="2" maxlength="600" placeholder="${ph}">${esc(f[k])}</textarea></label>`;
    b.innerHTML = `<div class="noprint"><a class="crumb" href="#/gv/danh-gia">${ic('left')} Các phiếu</a><h1>Phiếu đánh giá</h1></div>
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
    const redo = () => { cols(); rows(); preview(); keep(); }; cols(); rows(); preview();
    b.oninput = e => {
      const x = e.target, D = x.dataset, tr = x.closest('tr[data-i]'); if (x.closest('#do')) { only = x.value; return preview(); }
      if (D.f) { if (D.f === 'd' && !x.value) return; f[D.f] = x.value; } else if (D.k) { f.k[x.closest('[data-j]').dataset.j][D.k] = x.value; if (D.k === 'n') $$('#dr th', b)[2 + +x.closest('[data-j]').dataset.j].textContent = x.value; $$('tr[data-i]', b).forEach(mark); } else if (tr) { const s = f.s[tr.dataset.i]; if (D.v) { while (s.v.length < +D.v) s.v.push(''); s.v[D.v] = x.value; } else s[D.s] = x.value; mark(tr); } else return;
      preview(); keep();
    };
    b.onkeydown = e => { const tr = e.target.closest('tr[data-i]'); if (e.key !== 'Enter' || !tr || e.target.tagName !== 'INPUT') return; e.preventDefault(); const c = [...tr.cells].indexOf(e.target.closest('td')), n = tr.nextElementSibling; if (n) { const i = $('input', n.cells[c]); i.focus(); i.select(); } };
    b.onclick = e => {
      const m = e.target.closest('[data-m]'); if (m) { mode = m.dataset.m; return preview(); } const a = e.target.closest('[data-a]'); if (!a) return;
      ({ print: () => { flush(); if ($('#dr .bad', b)) { toast('Có ô điểm chưa hợp lệ, đang viền đỏ.'); $('#dr .bad', b).focus(); return; } print(); }, col: () => { f.k.push({ n: 'Nghe', m: '10', p: '5' }); redo(); }, row: () => { f.s.push(row('')); redo(); $('tbody tr:last-child input', b).focus(); },
        rmc: () => { const o = JSON.stringify([f.k, f.s]), j = +a.closest('[data-j]').dataset.j; f.k.splice(j, 1); f.s.forEach(s => s.v.splice(j, 1)); redo(); toast('Đã xoá phần kiểm tra', 'Hoàn tác', () => { [f.k, f.s] = JSON.parse(o); b.isConnected && $('#dk', b) ? redo() : DB.save(); }); },
        rmr: () => { const i = +a.closest('tr').dataset.i, [s] = f.s.splice(i, 1); redo(); toast('Đã xoá học sinh khỏi phiếu', 'Hoàn tác', () => { f.s.splice(i, 0, s); b.isConnected && $('#dk', b) ? redo() : DB.save(); }); } })[a.dataset.a]?.();
    };
  }
  return (b, id) => id ? edit(b, id) : home(b);
})();
