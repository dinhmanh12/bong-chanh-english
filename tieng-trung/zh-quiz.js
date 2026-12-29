/* Tạo câu hỏi, bộ máy làm bài và trò chơi */
const Q = {
  opt: (r, pool, n = 3) => [r, ...pick(uniq(pool).filter(x => x && x !== r), n)],
  mean: (w, P) => ({ k: 'mc', big: w.h, q: 'Từ này nghĩa là gì?', a: Q.opt(w.m, P.map(x => x.m)), x: `${w.h} ${w.p}${w.hv ? `, Hán Việt: ${w.hv}` : ''}`, say: w.h, w }),
  word: (w, P) => ({ k: 'mc', q: `Từ nào nghĩa là “${w.m}”?`, a: Q.opt(w.h, P.filter(x => x.m !== w.m).map(x => x.h)), x: `${w.h} ${w.p}`, zh: 1, say: w.h, w }),
  hear: (w, P) => ({ k: 'mc', q: 'Nghe và chọn từ đúng', a: Q.opt(w.h, P.filter(x => x.p !== w.p).map(x => x.h)), x: `${w.h} ${w.p}: ${w.m}`, hear: w.h, hint: w.p, zh: 1, w }),
  py: w => ({ k: 'mc', big: w.h, q: 'Chọn pinyin đúng', a: [w.p, ...fakePy(w.p)], x: `${w.h} ${w.p}: ${w.m}`, say: w.h, w }),
  type: w => ({ k: 'type', big: w.h, q: `Gõ pinyin của từ này, nghĩa là “${w.m}”`, ans: w.p, x: `${w.h} ${w.p}`, say: w.h, w }),
  auth: (q, x = {}) => ({ k: 'mc', q: q.q, a: q.a, x: q.x, zh: HAN.test(q.a.join('')) ? 1 : 0, ...x }),
  order: (e, n) => ({ k: 'order', q: 'Sắp xếp thành câu đúng', vi: e.vi, t: e.t.filter(x => HAN.test(x)).map(x => ZH.gl(n, x)), end: e.t.filter(x => !HAN.test(x)).pop() || '' }),
  lineHear: (e, all) => ({ k: 'mc', q: 'Nghe câu và chọn nghĩa đúng', a: Q.opt(e.vi, all.map(x => x.vi)), x: `${plainT(e.t)}`, hear: plainT(e.t), hint: plainT(e.t) }),
  cloze(e, n, P) { const c = e.t.map((t, i) => ({ g: ZH.gl(n, t), i })).filter(y => HAN.test(y.g.h) && P.some(z => z.h === y.g.h)); if (!c.length) return null; const y = pick(c, 1)[0]; return { k: 'mc', q: e.t.map((t, i) => i === y.i ? '＿＿' : t.split('|')[0]).join(''), a: Q.opt(y.g.h, P.map(z => z.h)), x: `${plainT(e.t)} ${e.vi}`, zh: 1, big2: e.vi, w: y.g }; },
  fix(f) { const [w, r, x, c] = cutFix(f); return { k: 'mc', q: 'Câu nào viết đúng?', big2: c ? 'Tình huống: ' + c : '', a: [r, w], x, zh: 1 }; },
  trans(e, all) { const t = plainT(e.t), len = x => Math.abs(plainT(x.t).length - t.length); return { k: 'mc', q: `Chọn câu tiếng Trung đúng nghĩa: “${e.vi}”`, a: [t, ...pick(uniq(all.filter(x => x.vi !== e.vi && plainT(x.t) !== t).sort((a, b) => len(a) - len(b)).slice(0, 6).map(x => plainT(x.t))), 3)], x: '', zh: 1, say: t }; },
  lines: L => [...L.d, ...L.g.flatMap(g => g.e), ...(L.e || []), ...(L.d2 || [])],
  short: (L, a = 3, b = 9) => Q.lines(L).filter(e => { const t = e.t.filter(x => HAN.test(x)); const inner = e.t.slice(0, -1).some(x => /[。？！：；]/.test(x)); return t.length >= a && t.length <= b && !inner; })
};

/* Chạy bài: exam=true thì không báo đúng sai cho tới cuối */
function runQuiz(el, qs, { title = '', onDone, retry, exam } = {}) {
  let i = 0, right = 0, combo = 0, best = 0; const miss = [], log = []; if (!qs.length) { el.innerHTML = '<p class="muted">Phần này chưa có câu hỏi.</p>'; return; }
  el.classList.add('quiz');
  const bar = q => `<div class="qhead"><span>${esc(q.sec || title)}</span><span aria-live="polite">Câu ${i + 1}/${qs.length}${combo > 1 && !exam ? `, đúng liền ${combo} câu` : ''}</span></div><div class="river"><i style="width:${i / qs.length * 100}%"></i><span style="position:absolute;left:${i / qs.length * 100}%;transition:left .6s">${Art.bird()}</span></div>`;
  const fb = (ok, q, ans, mine) => {
    log.push({ sec: q.sec, ok }); if (ok) { right++; combo++; best = Math.max(best, combo); if (!exam) { Snd.ok(); if (combo === 5) confetti(60); } } else { combo = 0; miss.push({ q: q.hear && !q.lp ? 'Nghe: ' + q.x : (q.lp ? 'Bài nghe: ' : '') + (q.big ? q.big + ': ' : '') + (q.k === 'order' ? q.vi : q.q), a: ans, m: mine, x: q.hear && !q.lp ? '' : q.x }); if (q.w) Box.add(q.w); if (!exam) Snd.no(); }
    if (exam) { i++; return i < qs.length ? show() : end(); }
    const d = document.createElement('div'); d.className = 'fb ' + (ok ? 'ok' : 'no'); d.setAttribute('role', 'status');
    d.innerHTML = `<div><b>${ok ? ['很好！ Rất tốt!', '对了！ Đúng rồi!', '太棒了！ Tuyệt quá!'][Math.random() * 3 | 0] : 'Chưa đúng'}</b>${ok ? '' : `<br>Đáp án: <strong>${esc(ans)}</strong>`}${q.x ? `<br>${esc(q.x)}` : ''}${!ok && q.w ? '<br><small>Đã thêm từ này vào mục Ôn từ.</small>' : ''}</div><button class="btn">${i + 1 < qs.length ? 'Câu tiếp theo' : 'Xem kết quả'} ${ic('right')}</button>`;
    el.append(d); const b = $('button', d); b.onclick = () => { i++; i < qs.length ? show() : end(); }; b.focus({ preventScroll: true }); d.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  };
  const show = () => {
    const q = qs[i]; el.onclick = null; if (qs[i - 1]?.lp && qs[i - 1].lp !== q.lp) hush();
    const pass = q.pass ? `<details class="pass" open><summary>${esc(q.pass.t)}</summary><p lang="zh-CN">${esc(q.pass.p)}</p></details>` : '';
    if (q.k === 'mc') {
      const o = shuffle(q.a.map((t, n) => ({ t, ok: n === 0 })));
      el.innerHTML = bar(q) + pass + (q.big ? `<p class="bigz" lang="zh-CN">${esc(q.big)}</p>` : '') + `<p class="qq" ${HAN.test(q.q) ? 'lang="zh-CN"' : ''}>${esc(q.q)}</p>${q.big2 ? `<p class="muted" style="margin:-12px 0 18px">${esc(q.big2)}</p>` : ''}${q.hear ? `<div class="row" style="margin-bottom:18px"><button class="btn b3 big" data-h>${ic('sound')} Nghe lại</button><button class="btn b2" data-s>Nghe chậm</button>${exam || q.lp ? '' : '<button class="btn b2" data-i>Xem gợi ý</button>'}<span class="py" style="font-size:19px"></span></div>` : ''}<div class="opts">${o.map((x, n) => `<button class="opt ${q.zh ? 'z' : ''}" style="animation-delay:${n * .06}s"><kbd>${n + 1}</kbd><span ${HAN.test(x.t) ? 'lang="zh-CN"' : ''}>${esc(x.t)}</span></button>`).join('')}</div>`;
      if (q.hear) { $('[data-h]', el).onclick = () => speakQ(q.hear); $('[data-s]', el).onclick = () => speakQ(q.hear, .55); const h = $('[data-i]', el); if (h) h.onclick = () => { $('.py', el).textContent = q.hint; }; if (!q.lp || qs[i - 1]?.lp !== q.lp) speakQ(q.hear); }
      $$('.opt', el).forEach((b, n) => b.onclick = () => { $$('.opt', el).forEach((x, m) => { x.disabled = true; if (o[m].ok && !exam) x.classList.add('ok'); }); if (!o[n].ok && !exam) b.classList.add('no'); if (q.say && !exam) speak(q.say); fb(o[n].ok, q, q.a[0], o[n].t); });
    } else if (q.k === 'type') {
      el.innerHTML = bar(q) + `<p class="bigz" lang="zh-CN">${esc(q.big)}</p><p class="qq">${esc(q.q)}</p><form class="row"><label class="sr" for="ty">Pinyin</label><input id="ty" type="text" class="grow" style="max-width:380px;font-size:20px" placeholder="không cần dấu, ví dụ: nihao" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn">Kiểm tra</button></form>`;
      const f = $('form', el), inp = $('input', el); inp.focus({ preventScroll: true }); f.onsubmit = e => { e.preventDefault(); if (!easy(inp.value) || inp.disabled) return; inp.disabled = $('button', f).disabled = true; if (!exam) speak(q.say); fb(easy(inp.value).replace(/v/g, 'u') === easy(q.ans).replace(/v/g, 'u'), q, q.ans, inp.value); };
    } else {
      const ws = shuffle(q.t.map((g, n) => ({ g, n }))); let a = []; const want = q.t.map(g => g.h).join('');
      el.innerHTML = bar(q) + `<p class="qq">${esc(q.vi)}</p><p class="muted small" style="margin:-12px 0 12px">Bấm từng từ để xếp thành câu tiếng Trung.</p><div class="tiles ans" aria-label="Câu của bạn"></div><div class="tiles pool"></div><div class="row" style="margin-top:18px"><button class="btn" data-ok>Kiểm tra</button></div>`;
      const t = x => `<button class="tile zt" data-n="${x.n}"><small>${DB.s.py && !exam ? esc(x.g.p) : ''}</small><span lang="zh-CN">${esc(x.g.h)}</span></button>`;
      const pt = () => { $('.ans', el).innerHTML = a.map(t).join(''); $('.pool', el).innerHTML = ws.filter(x => !a.includes(x)).map(t).join(''); $('[data-ok]', el).disabled = a.length < ws.length; }; pt();
      el.onclick = e => { const b = e.target.closest('.tile'); if (!b || $('.fb', el)) return; Snd.tap(); const x = ws.find(w => w.n == b.dataset.n); a = a.includes(x) ? a.filter(y => y !== x) : [...a, x]; pt(); };
      $('[data-ok]', el).onclick = e => { e.stopPropagation(); e.target.disabled = true; const me = a.map(x => x.g.h).join(''); if (!exam) speak(want); fb(me === want, { ...q, x: '' }, want + q.end, me); };
    }
  };
  const end = () => {
    el.onclick = null; const p = right / qs.length, st = p >= .9 ? 3 : p >= .7 ? 2 : p >= .4 ? 1 : 0; if (st) { Snd.win(); confetti(60 + st * 50); }
    el.innerHTML = `<div class="done">${Art.bird('fly')}<h3>${['Mình thử lại nhé!', 'Khởi đầu tốt!', 'Làm tốt lắm!', 'Xuất sắc!'][st]}</h3><div>${starRow(st)}</div><p style="font-size:19px">Đúng <strong>${right}/${qs.length}</strong> câu${best > 2 && !exam ? `, chuỗi dài nhất ${best} câu` : ''}</p><div class="extra"></div>${miss.length ? `<div class="miss"><b>Xem lại các câu sai</b><ul>${miss.map(m => `<li>${esc(m.q)}<br><strong>${esc(m.a)}</strong>${m.m && exam ? ` <span class="muted">(bạn chọn: ${esc(m.m)})</span>` : ''}${m.x ? `<br><small>${esc(m.x)}</small>` : ''}</li>`).join('')}</ul></div>` : ''}${retry ? `<div class="row" style="justify-content:center;margin-top:20px"><button class="btn" data-r>${ic('undo')} Làm lại</button></div>` : ''}</div>`;
    if (retry) $('[data-r]', el).onclick = retry; onDone?.({ right, total: qs.length, st, log, extra: $('.extra', el) });
  };
  show(); return { stop: () => { if (i < qs.length) { while (i < qs.length) { const q = qs[i++]; log.push({ sec: q.sec, ok: false }); miss.push({ q: q.hear && !q.lp ? 'Nghe: ' + q.x : q.vi || q.q, a: q.k === 'order' ? q.t.map(g => g.h).join('') : q.k === 'type' ? q.ans : q.a[0], m: '', x: '' }); } end(); } } };
}
addEventListener('keydown', e => { if (e.target.matches('input,textarea,select') || $('dialog[open]')) return; const n = +e.key; if (n >= 1 && n <= 4) { const b = $$('.quiz .opt')[n - 1]; if (b && !b.disabled) b.click(); } });

/* ---------- Trò chơi: mỗi hàm nhận (khung, danh sách từ, hàm kết thúc), trả về hàm dừng ---------- */
const lanternSvg = c => `<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M60 0v16" stroke="#7a3b12" stroke-width="3"/><rect x="38" y="14" width="44" height="10" rx="3" fill="#f4b431"/><path d="M60 22C10 22 2 48 2 66s8 44 58 44 58-26 58-44S110 22 60 22Z" fill="${c}"/><path d="M60 22C36 34 36 98 60 110M60 22c24 12 24 76 0 88" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none"/><rect x="38" y="106" width="44" height="10" rx="3" fill="#f4b431"/><path d="M50 116v22M60 116v28M70 116v22" stroke="#f4b431" stroke-width="3"/></svg>`;
const Games = {
  lantern(el, P, done) {
    const cols = ['#d6382c', '#e2621a', '#b3245f', '#1c7f74', '#7b3fa0']; let run = true, left = 60, hit = 0, cur, L = [], q = [], raf, last, busy = false;
    el.className = 'stage lang'; el.innerHTML = `<div class="hud"><span class="pt">0 đèn</span><div class="ask1"></div><span class="tm1">60 giây</span></div><div class="moon"></div>`;
    const W = () => el.clientWidth, H = () => el.clientHeight;
    const next = () => {
      if (!q.length) q = shuffle(P); cur = q.pop(); L.forEach(f => f.e.remove()); const n = W() < 620 ? 4 : 5, set = shuffle([cur, ...pick(P.filter(x => x.h !== cur.h && x.m !== cur.m), n - 1)]);
      $('.ask1', el).innerHTML = `<small>Bấm chiếc đèn mang từ</small>${esc(cur.m)}`;
      L = set.map((v, i) => { const e = document.createElement('button'), w = Math.min(120, W() / (n + .6)); e.className = 'lan'; e.style.width = w + 'px'; e.innerHTML = lanternSvg(cols[i % 5]) + `<span lang="zh-CN" style="font-size:${Math.max(14, Math.min(34, w * .7 / Math.max(2, v.h.length)))}px">${esc(v.h)}</span>`; el.append(e); const f = { e, v, w, x: (i + .5) * W() / n - w / 2, y: H() + Math.random() * 60 - 160, s: 26 + Math.random() * 26, p: Math.random() * 6 }; e.onclick = () => take(f); return f; });
    };
    const take = f => { if (busy || !run || f.e.classList.contains('no')) return; if (f.v !== cur) { f.e.classList.add('no'); Snd.no(); Box.add(cur); return; } busy = true; hit++; $('.pt', el).textContent = hit + ' đèn'; speak(cur.h); Snd.ok(); f.e.classList.add('hit'); setTimeout(() => { busy = false; if (run) next(); }, 650); };
    const loop = t => { if (!run) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; L.forEach(f => { f.y -= f.s * dt; if (f.y < 90) f.y = H() - 40; f.e.style.transform = `translate(${f.x + (calm() ? 0 : Math.sin(t / 900 + f.p) * (W() < 620 ? 3 : 10))}px,${f.y}px)`; }); raf = requestAnimationFrame(loop); };
    const iv = setInterval(() => { if (!el.isConnected) return stop(); left--; $('.tm1', el).textContent = left + ' giây'; if (left <= 5 && left) Snd.tick(); if (left <= 0) { stop(); done({ st: hit >= 14 ? 3 : hit >= 8 ? 2 : hit >= 3 ? 1 : 0, msg: `Bạn thắp được ${hit} chiếc đèn lồng` }); } }, 1000);
    const stop = () => { run = false; clearInterval(iv); cancelAnimationFrame(raf); }; next(); raf = requestAnimationFrame(loop); return stop;
  },
  memory(el, P, done) {
    const vs = []; for (const w of shuffle(P)) if (vs.length < 6 && !vs.some(v => v.m === w.m || v.h === w.h)) vs.push(w); const cs = shuffle(vs.flatMap((v, i) => [{ i, t: v.h, z: 1 }, { i, t: v.m }])); let up = [], ok = 0, mv = 0, lock = false;
    el.className = 'stage mem'; el.innerHTML = `<div class="row sp" style="margin-bottom:14px;font-weight:600"><span>Lật hai thẻ để ghép chữ Hán với nghĩa</span><span class="mv">0 lượt</span></div><div class="memg">${cs.map((c, n) => `<button class="mc" data-n="${n}" aria-label="Thẻ ${n + 1}"><span class="in"><span class="bk"><b lang="zh-CN">福</b></span><span class="fr ${c.z ? 'z' : ''}">${esc(c.t)}</span></span></button>`).join('')}</div>`;
    el.onclick = e => {
      const b = e.target.closest('.mc'); if (!b || lock || b.classList.contains('up')) return; const c = cs[b.dataset.n]; b.classList.add('up'); b.setAttribute('aria-label', c.t); Snd.tap(); if (c.z) speak(c.t); up.push([b, c]); if (up.length < 2) return; mv++; $('.mv', el).textContent = mv + ' lượt'; const [[a, x], [d, y]] = up; up = [];
      if (x.i === y.i) { ok++; setTimeout(() => { a.classList.add('hit'); d.classList.add('hit'); Snd.ok(); }, 350); if (ok === vs.length) setTimeout(() => el.isConnected && done({ st: mv <= 10 ? 3 : mv <= 15 ? 2 : 1, msg: `Ghép đủ ${ok} cặp sau ${mv} lượt` }), 1100); }
      else { lock = true; setTimeout(() => { a.classList.remove('up'); d.classList.remove('up'); lock = false; }, 1050); }
    }; return () => { };
  },
  tone(el, P, done) {
    const T = ['Thanh 1', 'Thanh 2', 'Thanh 3', 'Thanh 4'], D = ['M6 14H54', 'M6 34 54 8', 'M6 16C20 40 34 40 54 10', 'M6 8 54 36'];
    const pool = P.filter(w => w.h.length === 1 && toneAt(w.p)); const set = pick(pool.length >= 6 ? pool : TONES.map(x => ({ h: x[0], p: x[1], m: x[2] })), 10); let i = 0, ok = 0; el.className = 'quiz';
    const show = () => { if (i >= set.length) return done({ st: ok >= 9 ? 3 : ok >= 7 ? 2 : ok >= 4 ? 1 : 0, msg: `Đúng ${ok}/${set.length} thanh điệu` }); const w = set[i], t = toneAt(w.p); el.innerHTML = `<div class="qhead"><span>Đoán thanh điệu</span><span>Câu ${i + 1}/${set.length}</span></div><p class="qq" style="margin-top:14px">Nghe và chọn thanh của chữ này</p><div class="row"><p class="bigz" lang="zh-CN">${esc(w.h)}</p><button class="btn b3 big">${ic('sound')} Nghe lại</button></div><div class="opts t4">${T.map((x, n) => `<button class="opt"><svg viewBox="0 0 60 44" width="60" aria-hidden="true"><path d="${D[n]}" stroke="var(--red)" stroke-width="6" stroke-linecap="round" fill="none"/></svg><span>${x}</span></button>`).join('')}</div>`; $('.b3', el).onclick = () => speak(w.h, .7); speak(w.h, .7);
      $$('.opt', el).forEach((b, n) => b.onclick = () => { const g = n === t.k; if (g) ok++; g ? Snd.ok() : Snd.no(); $$('.opt', el).forEach((x, m) => { x.disabled = true; if (m === t.k) x.classList.add('ok'); }); if (!g) b.classList.add('no'); const d = document.createElement('div'); d.className = 'fb ' + (g ? 'ok' : 'no'); d.innerHTML = `<div><b>${esc(w.h)} ${esc(w.p)}</b><br>${esc(w.m)}</div><button class="btn">Tiếp ${ic('right')}</button>`; el.append(d); const c = $('button', d); c.onclick = () => { i++; show(); }; c.focus({ preventScroll: true }); }); }; show(); return () => { };
  }
};
const GAMES = [['lantern', 'Thắp đèn lồng', 'Bấm chiếc đèn mang đúng từ trong 60 giây'], ['memory', 'Lật thẻ ghép đôi', 'Ghép chữ Hán với nghĩa bằng ít lượt nhất'], ['tone', 'Đoán thanh điệu', 'Nghe một chữ và chọn đúng thanh'], ['order', 'Xếp câu', 'Đưa các từ về đúng trật tự trong câu']];
function gameHub(b, P, lines, onStar) {
  const s = document.createElement('section'); s.innerHTML = `<h2>Trò chơi</h2><div class="pick" style="margin-top:16px">${GAMES.filter(g => g[0] !== 'order' || lines.length > 3).map(g => `<button class="gm" data-g="${g[0]}"><span class="ga ${g[0]}" lang="zh-CN" aria-hidden="true">${{ lantern: lanternSvg('#e2483b') + lanternSvg('#f08a24') + lanternSvg('#e2483b'), memory: '<i>猫</i><i>mèo</i>', tone: '<i>mā</i><i>má</i><i>mǎ</i><i>mà</i>', order: '<i>我</i><i>爱</i><i>你</i>' }[g[0]]}</span><span><b>${g[1]}</b>${g[2]}</span></button>`).join('')}</div><div class="gamebox" style="margin-top:18px"></div>`; b.append(s);
  let stop; const box = $('.gamebox', s), start = k => { stop?.(); stop = null; const d = document.createElement('div'); box.replaceChildren(d); const fin = r => { stop = null; const e = document.createElement('div'); e.className = 'quiz'; e.innerHTML = `<div class="done">${Art.bird('fly')}<h3>${['Thử lại nào!', 'Khởi đầu tốt!', 'Chơi hay lắm!', 'Tuyệt đỉnh!'][r.st]}</h3>${starRow(r.st)}<p style="font-size:19px">${esc(r.msg)}</p><button class="btn" style="margin-top:18px">${ic('undo')} Chơi lại</button></div>`; box.replaceChildren(e); $('button', e).onclick = () => start(k); onStar(r.st, r.st * 10); if (r.st) { confetti(); Snd.win(); } };
    if (k === 'order') runQuiz(d, pick(lines, 6), { title: 'Xếp câu', retry: () => start(k), onDone: r => onStar(r.st, r.right * 5) }); else stop = Games[k](d, P, fin); d.style.scrollMarginTop = '150px'; d.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); };
  $('.pick', s).onclick = e => { const g = e.target.closest('.gm'); if (g) start(g.dataset.g); }; return () => stop?.();
}
