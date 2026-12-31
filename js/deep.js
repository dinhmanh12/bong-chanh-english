/* Dựng phần học sâu: hội thoại, từ mở rộng, bảng ngữ pháp, bản dịch, bài nói và viết mẫu.
   Bài giáo viên tự sửa thì chỉ dùng lại những mục còn khớp với bản gốc */
const coreV = u => { const d = BC.deep[u.id]; if (!d) return u.v; const x = new Set(d.v.map(v => v.w)); return u.v.filter(v => !x.has(v.w)); };
const extV = u => { const c = new Set(coreV(u)); return u.v.filter(v => !c.has(v)); };
function deepOf(u) {
  const d = BC.deep[u.id], b = DB.base(u.id); if (!d) return null; const gb = GRAM(b.g);
  return { ...d, g: GRAM(u.g).map(x => d.g[gb.findIndex(y => y.t === x.t)]), s: (u.sp || []).map(x => d.s[(b.sp || []).indexOf(x)]), t: u.r.p === b.r.p ? d.t : '', m: u.wr === b.wr ? d.m : '', o: u.wr === b.wr ? d.o : [] };
}
const tbl = (r, c = '') => `<div class="scroll"><table class="gt ${c}"><tr>${r[0].map(x => `<th>${esc(x)}</th>`).join('')}</tr>${r.slice(1).map(l => `<tr>${l.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const sayBtn = (t, l = 'Nghe') => `<button class="ib" data-say="${esc(t)}" aria-label="${l}: ${esc(t.slice(0, 60))}">${ic('sound')}</button>`;
const pairLi = (p, cls = '') => `<div class="ex ${cls}">${sayBtn(p.en)}<span><span lang="en">${esc(p.en)}</span><small>${esc(p.vi)}</small></span></div>`;
/* nút bật tắt: data-tog là bộ chọn phần cần hiện trong khung gần nhất có [data-box] */
const togBtn = (sel, on, off, c = 'b2 sm') => `<button class="btn ${c}" data-tog="${sel}" data-on="${on}" data-off="${off}" aria-expanded="false">${on}</button>`;
function bindDeep(b) {
  b.addEventListener('click', e => {
    const s = e.target.closest('[data-say]'); if (s) return speak(s.dataset.say, .85);
    const j = e.target.closest('[data-jump]'); if (j) { const t = $('#' + j.dataset.jump, b); return t && scrollTo({ top: t.getBoundingClientRect().top + scrollY - 160, behavior: calm() ? 'auto' : 'smooth' }); }
    const t = e.target.closest('[data-tog]'); if (!t) return; const box = t.closest('[data-box]'), show = t.getAttribute('aria-expanded') !== 'true'; $$(t.dataset.tog, box).forEach(x => { x.hidden = !show; }); t.setAttribute('aria-expanded', show); t.textContent = show ? t.dataset.off : t.dataset.on;
  });
}
const jumps = a => `<div class="jump" role="navigation" aria-label="Các phần trong tiết">${a.map(x => `<button data-jump="${x[0]}">${x[1]}</button>`).join('')}</div>`;

/* ---------- Hội thoại: nghe, hiện lời, đóng vai ---------- */
function dialogBox(box, D, u, o = {}) {
  const who = [...new Set(D.l.map(x => x.who))], tr = D.l.some(x => x.vi), nm = o.name || 'hội thoại';
  box.innerHTML = `<section class="sheet dlg" data-box><div class="row sp"><div><h3 lang="en" style="margin-bottom:4px">${esc(D.t)}</h3><p>${esc(D.st)}</p></div><button class="btn" data-pl>${ic('sound')} Nghe ${nm}</button></div>
    <p class="small muted">${o.tip || 'Nghe hai lần khi chưa mở lời thoại, trả lời câu hỏi, rồi mở ra để kiểm tra và đóng vai.'}</p>
    <div class="row">${togBtn('.lines', 'Hiện lời thoại', 'Ẩn lời thoại')}${tr ? togBtn('.lines small', 'Hiện bản dịch', 'Ẩn bản dịch') : ''}<label class="row" style="gap:8px" ${who.length > 1 ? '' : 'hidden'}>Em đóng vai <select data-role><option value="">Chỉ nghe</option>${who.map(w => `<option>${esc(w)}</option>`).join('')}</select></label></div>
    <div class="lines" hidden>${D.l.map((x, i) => `<div class="ln s${who.indexOf(x.who)}" data-i="${i}"><b>${esc(x.who)}</b><p lang="en">${esc(x.en)}</p><small hidden>${esc(x.vi)}</small></div>`).join('')}</div>
    <div class="turn" hidden><strong>Đến lượt em nói</strong><button class="btn b3 sm" data-nx>Em nói xong ${ic('right')}</button></div><div class="dq"></div></section>`;
  let run = 0; const L = $$('.ln', box), pl = $('[data-pl]', box), turn = $('.turn', box), role = $('[data-role]', box);
  const stop = () => { run++; window.speechSynthesis?.cancel(); L.forEach(x => x.classList.remove('on')); turn.hidden = true; pl.innerHTML = `${ic('sound')} Nghe ${nm}`; pl.dataset.go = ''; };
  const line = (i, id) => { if (id !== run) return; L.forEach(x => x.classList.remove('on')); if (!L[i] || !box.isConnected) return stop(); L[i].classList.add('on'); const x = D.l[i], nx = () => setTimeout(() => line(i + 1, id), 260); turn.hidden = true;
    if (role.value === x.who) { turn.hidden = false; $('[data-nx]', box).onclick = () => id === run && line(i + 1, id); } else speak(x.en, .88, () => id === run && nx(), who.indexOf(x.who)); };
  pl.onclick = () => { if (pl.dataset.go) return stop(); pl.dataset.go = 1; pl.innerHTML = `${ic('x')} Dừng`; if (role.value && $('.lines', box).hidden) $('[data-tog=".lines"]', box).click(); line(0, ++run); };
  role.onchange = stop; $('.lines', box).onclick = e => { const l = e.target.closest('.ln'); if (l) { stop(); const x = D.l[l.dataset.i]; speak(x.en, .85, null, who.indexOf(x.who)); } };
  const dq = $('.dq', box), rest = () => { dq.className = 'dq'; dq.innerHTML = `<button class="btn b3">Trả lời ${D.q.length} câu hỏi nghe hiểu ${ic('right')}</button>`; $('button', dq).onclick = go; }, go = () => { dq.className = 'dq in'; runQuiz(dq, D.q.map(Q.mc), { title: 'Nghe hiểu', retry: go }); }; if (D.q.length) rest(); else dq.remove();
}
const deepGram = x => !x ? '' : `<div class="gd"><div><h4>Dùng khi nào</h4><ul>${x.u.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>${tbl(x.tb)}<div class="gd2"><div><h4>Lỗi hay gặp</h4>${x.er.map(r => `<div class="er"><p class="no" lang="en"><s>${esc(r.no)}</s></p><p class="ok" lang="en">${esc(r.ok)}</p><small>${esc(r.why)}</small></div>`).join('')}</div><div><h4>Ví dụ có dịch</h4>${x.ex.map(e => pairLi(e)).join('')}</div></div></div>`;
