/* Ba trò chơi từ vựng. Mỗi hàm nhận (khung, bài, hàm kết thúc) và trả về hàm dừng */
const Games = {
  fish(el, u, done) {
    const cols = [['#ffc94a', '#f09a1a'], ['#ff9dbd', '#e0588c'], ['#cbe64a', '#8fb52a'], ['#9fe0ff', '#4aa9dc'], ['#ffb08a', '#f2703a']];
    let run = true, left = 60, score = 0, hit = 0, tot = 0, cur, fish = [], queue = [], last, raf;
    el.className = 'stage fishg'; el.innerHTML = `<div class="hud"><span class="pt">0 điểm</span><div class="ask1"></div><span class="tm1">60 giây</span></div><div class="diver">${Art.bird()}</div>`;
    const D = $('.diver', el), W = () => el.clientWidth, H = () => el.clientHeight;
    const next = () => {
      if (!queue.length) queue = shuffle(u.v); cur = queue.pop(); fish.forEach(f => f.e.remove());
      const n = W() < 620 ? 4 : 5, set = shuffle([cur, ...pick(u.v.filter(x => x.w !== cur.w), n - 1)]);
      $('.ask1', el).innerHTML = `<small>Bắt con cá mang từ</small>${esc(cur.m)}`;
      fish = set.map((v, i) => { const e = document.createElement('button'), r = Math.random() < .5, c = cols[i % 5]; e.className = 'fsh ' + (r ? 'r' : 'l'); e.innerHTML = `<svg viewBox="0 0 200 80" aria-hidden="true">${Art.fish(...c)}</svg><span>${esc(v.w)}</span>`; const w = Math.min(190, W() * .4); $('span', e).style.fontSize = Math.max(12, Math.min(19, w * .58 / (Math.max(...v.w.split(/[ -]/).map(x => x.length)) * .58))) + 'px'; e.style.width = w + 'px'; el.append(e); const f = { e, v, w, x: Math.random() * (W() - w), y: H() * (.36 + i * (.54 / n)), s: (r ? 1 : -1) * (38 + Math.random() * 46), p: Math.random() * 6 }; e.onclick = () => take(f); return f; });
    };
    const bubbles = (x, y) => { for (let i = 0; i < 12; i++) { const b = document.createElement('i'), s = 6 + Math.random() * 16; b.className = 'bub'; b.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;--x:${(Math.random() - .5) * 150}px;--y:${-40 - Math.random() * 120}px`; el.append(b); setTimeout(() => b.remove(), 1000); } };
    let busy = false;
    const take = f => {
      if (busy || !run || f.e.classList.contains('no')) return; tot++;
      if (f.v !== cur) { f.e.classList.add('no'); f.s *= 3; Snd.no(); return; }
      busy = true; hit++; score += 10; $('.pt', el).textContent = score + ' điểm'; speak(cur.w);
      D.classList.add('go'); D.style.transform = `translate(${f.x - W() * .08}px,${f.y - H() * .1}px)`;
      setTimeout(() => { Snd.splash(); bubbles(f.x + f.w / 2, f.y + 30); f.e.style.visibility = 'hidden'; D.style.transform = ''; }, calm() ? 0 : 320);
      setTimeout(() => { D.classList.remove('go'); busy = false; if (run) next(); }, calm() ? 200 : 720);
    };
    const loop = t => { if (!run) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; fish.forEach(f => { f.x += f.s * dt; if (f.x < -10 || f.x > W() - f.w + 10) { f.s *= -1; f.x = Math.max(-10, Math.min(W() - f.w + 10, f.x)); f.e.className = f.e.className.replace(/\b[lr]\b/, f.s > 0 ? 'r' : 'l'); } f.e.style.transform = `translate(${f.x}px,${f.y + (calm() ? 0 : Math.sin(t / 600 + f.p) * 7)}px)`; }); raf = requestAnimationFrame(loop); };
    const iv = setInterval(() => { if (!el.isConnected) return stop(); left--; $('.tm1', el).textContent = left + ' giây'; if (left <= 5 && left) Snd.tick(); if (left <= 0) { stop(); done({ st: hit >= 12 ? 3 : hit >= 7 ? 2 : hit >= 3 ? 1 : 0, msg: `Bắt được ${hit} con cá, ${score} điểm` }); } }, 1000);
    const stop = () => { run = false; clearInterval(iv); cancelAnimationFrame(raf); };
    next(); raf = requestAnimationFrame(loop); return stop;
  },
  memory(el, u, done) {
    const vs = pick(u.v, 6), cs = shuffle(vs.flatMap((v, i) => [{ i, t: v.w, en: 1 }, { i, t: v.m }])); let up = [], ok = 0, mv = 0, lock = false;
    el.className = 'stage mem'; el.innerHTML = `<div class="row sp" style="margin-bottom:14px;font-weight:600"><span>Lật hai thẻ để ghép từ với nghĩa</span><span class="mv">0 lượt</span></div><div class="memg">${cs.map((c, n) => `<button class="mc" data-n="${n}" aria-label="Thẻ ${n + 1}"><span class="in"><span class="bk"><svg viewBox="0 0 120 120">${Art.node(u.grade)}</svg></span><span class="fr ${c.en ? 'en' : ''}">${esc(c.t)}</span></span></button>`).join('')}</div>`;
    el.onclick = e => {
      const b = e.target.closest('.mc'); if (!b || lock || b.classList.contains('up')) return; const c = cs[b.dataset.n]; b.classList.add('up'); b.setAttribute('aria-label', c.t); Snd.tap(); if (c.en) speak(c.t); up.push([b, c]);
      if (up.length < 2) return; mv++; $('.mv', el).textContent = mv + ' lượt'; const [[a, x], [d, y]] = up; up = [];
      if (x.i === y.i) { ok++; setTimeout(() => { a.classList.add('hit'); d.classList.add('hit'); Snd.ok(); }, 350); if (ok === 6) setTimeout(() => done({ st: mv <= 10 ? 3 : mv <= 15 ? 2 : 1, msg: `Ghép đủ 6 cặp sau ${mv} lượt` }), 1100); }
      else { lock = true; setTimeout(() => { a.classList.remove('up'); d.classList.remove('up'); lock = false; }, 1050); }
    }; return () => { };
  },
  scramble(el, u, done) {
    const vs = pick(u.v.filter(v => v.w.replace(/[^a-z]/gi, '').length < 14), 8); let i = 0, ok = 0;
    el.className = 'quiz'; el.style.height = '';
    const show = () => {
      if (i >= vs.length) return done({ st: ok >= 7 ? 3 : ok >= 5 ? 2 : ok >= 2 ? 1 : 0, msg: `Xếp đúng ${ok}/${vs.length} từ` });
      const v = vs[i], L = [...v.w].map((c, n) => ({ c, n })), let1 = L.filter(x => /[a-z0-9]/i.test(x.c)); let pool = shuffle(let1), a = [], end = false;
      el.innerHTML = `<div class="qhead"><span>Xếp chữ</span><span>Từ ${i + 1}/${vs.length}</span></div><p class="qq">${esc(v.m)}</p><p class="ipa" style="margin-bottom:12px">/${esc(v.i)}/</p><div class="tiles ans"></div><div class="tiles pool"></div><div class="row" style="margin-top:20px"><button class="btn b2" data-c>${ic('undo')} Xoá hết</button><button class="btn b2" data-s>Xem đáp án</button></div>`;
      const paint = () => { $('.ans', el).innerHTML = a.map(x => `<button class="tile l" data-n="${x.n}">${esc(x.c)}</button>`).join(''); $('.pool', el).innerHTML = pool.filter(x => !a.includes(x)).map(x => `<button class="tile l" data-n="${x.n}">${esc(x.c)}</button>`).join(''); };
      const fin = good => { end = true; good ? (ok++, Snd.ok()) : Snd.no(); speak(v.w); const d = document.createElement('div'); d.className = 'fb ' + (good ? 'ok' : 'no'); d.innerHTML = `<div><b>${esc(v.w)}</b><br>${esc(v.e)}</div><button class="btn">Tiếp ${ic('right')}</button>`; el.append(d); const b = $('button', d); b.onclick = () => { i++; show(); }; b.focus({ preventScroll: true }); };
      paint(); $('[data-c]', el).onclick = () => { if (!end) { a = []; paint(); } }; $('[data-s]', el).onclick = () => { if (!end) fin(false); };
      el.onclick = e => { const b = e.target.closest('.tile'); if (!b || end) return; Snd.tap(); const x = let1.find(z => z.n == b.dataset.n); a = a.includes(x) ? a.filter(y => y !== x) : [...a, x]; paint(); if (a.length === let1.length) { if (a.map(z => z.c).join('') === let1.map(z => z.c).join('')) fin(true); else { $('.ans', el).style.animation = 'shake .4s'; Snd.no(); setTimeout(() => { if (!end) { a = []; paint(); $('.ans', el).style.animation = ''; } }, 500); } } };
    }; show(); return () => { };
  }
};
const GAMES = [
  { k: 'fish', t: 'Bồng chanh bắt cá', d: 'Bấm con cá mang đúng từ trong 60 giây', art: `<g transform="translate(120 34)">${Art.fish('#ffc94a', '#f09a1a')}</g><g transform="translate(16 74) scale(.45)">${Art.fish('#ff9dbd', '#e0588c')}</g><circle cx="110" cy="30" r="6" fill="#fff" opacity=".6"/><circle cx="98" cy="16" r="4" fill="#fff" opacity=".6"/>` },
  { k: 'memory', t: 'Lật thẻ ghép đôi', d: 'Ghép sáu từ với nghĩa bằng ít lượt nhất', art: '<g transform="rotate(-9 110 65)"><rect x="68" y="22" width="76" height="92" rx="16" fill="#fff"/><text x="106" y="78" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="30" fill="#07405f">cat</text></g><g transform="rotate(8 200 65)"><rect x="164" y="22" width="76" height="92" rx="16" fill="#ff8a2b"/><text x="202" y="77" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="24" fill="#2b1300">mèo</text></g>' },
  { k: 'scramble', t: 'Xếp chữ', d: 'Ghép các chữ cái bị xáo thành từ đúng', art: ['S', 'T', 'A', 'R'].map((c, i) => `<g transform="translate(${58 + i * 54} ${[52, 38, 58, 42][i]}) rotate(${[-8, 6, -4, 9][i]})"><rect width="46" height="50" rx="12" fill="${['#fff', '#cbe64a', '#ff8a2b', '#fff'][i]}"/><text x="23" y="37" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="30" fill="#0b2a3a">${c}</text></g>`).join('') },
  { k: 'order', t: 'Xếp câu', d: 'Đưa các từ về đúng vị trí trong câu', art: ['I', 'love', 'English'].map((c, i) => `<g transform="translate(${[34, 82, 164][i]} ${[60, 40, 62][i]})"><rect width="${[38, 72, 108][i]}" height="44" rx="14" fill="${['#ff8a2b', '#fff', '#cbe64a'][i]}"/><text x="${[19, 36, 54][i]}" y="30" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="24" fill="#0b2a3a">${c}</text></g>`).join('') }];
