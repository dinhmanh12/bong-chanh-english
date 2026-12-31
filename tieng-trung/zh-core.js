/* Kho dữ liệu, lưu tiến độ, đọc tiếng Trung, hiệu ứng. Trang này lưu riêng, không đụng dữ liệu trang tiếng Anh. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n), uniq = a => [...new Set(a)];
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const HAN = /[\u3400-\u9fff]/, day = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);

const LV = {
  1: { n: 'HSK 1', t: 'Làm quen', d: 'Chào hỏi, gia đình, mua đồ, hỏi giờ', can: ['Giới thiệu bản thân, gia đình', 'Hỏi giá, gọi món, hỏi giờ', 'Hiểu câu ngắn nói chậm'], ex: '40 câu, khoảng 40 phút, không thi nói', ps: 'Đạt: 120/200' },
  2: { n: 'HSK 2', t: 'Giao tiếp đơn giản', d: 'Du lịch, sức khoẻ, thi cử, sở thích', can: ['Kể việc đã làm, việc sắp làm', 'So sánh, nêu lý do', 'Hỏi đường, nhờ giúp đỡ'], ex: '60 câu, khoảng 60 phút, không thi nói', ps: 'Đạt: 180/300' },
  3: { n: 'HSK 3', t: 'Tự tin hằng ngày', d: 'Câu 把, câu 被, bổ ngữ, ngày Tết', can: ['Xử lý tình huống khi đi du lịch', 'Kể một câu chuyện có đầu có cuối', 'Đọc đoạn văn 150 chữ'], ex: 'Viết 70 câu, khoảng 83 phút; nói khoảng 15 phút', ps: 'Đạt: viết 180/300, nói 60/100' },
  4: { n: 'HSK 4', t: 'Trò chuyện trôi chảy', d: 'Công việc, môi trường, văn hoá', can: ['Nêu ý kiến có lý lẽ', 'Phỏng vấn, xin lỗi, thuyết phục', 'Viết đoạn văn 100 chữ'], ex: 'Viết 70 câu, khoảng 85 phút; nói khoảng 20 phút', ps: 'Đạt: viết 180/300, nói 60/100' },
  5: { n: 'HSK 5', t: 'Đọc báo, xem phim', d: 'Nghị luận, truyện thành ngữ, xã hội', can: ['Đọc báo, tạp chí phổ thông', 'Phân tích hai mặt của vấn đề', 'Trình bày một chủ đề có chuẩn bị'], ex: 'Viết 72 câu, khoảng 110 phút; nói khoảng 23 phút', ps: 'Nói: đạt từ 60/100' },
  6: { n: 'HSK 6', t: 'Diễn đạt tinh tế', d: 'Văn viết, lịch sử, khoa học, kinh doanh', can: ['Hiểu hàm ý và giọng văn', 'Dùng đúng từ văn viết', 'Viết bài có luận điểm rõ'], ex: 'Viết 82 câu, khoảng 125 phút; nói khoảng 23 phút', ps: 'Nói: đạt từ 60/100' },
  7: { n: 'HSK 7-9', t: 'Cao cấp', d: 'Thơ Đường, hùng biện, số liệu, văn học', can: ['Đọc văn bản chuyên sâu, thơ cổ', 'Tranh biện, thuyết trình', 'Dịch hai chiều Trung Việt'], ex: 'Một đề chung 91 câu, khoảng 200 phút: nghe, đọc, viết, dịch, nói', ps: 'Điểm xếp vào cấp 7, 8 hoặc 9' }
};

const ZH = {
  L: {}, G: {}, W: {}, C: {}, N: {}, T: {}, index: {}, npIndex: [], _p: {},
  put(n, l, g) { this.L[n] = l; this.G[n] = g; }, gram(n, l, g) { this.N[n] = l; this.G[n] = { ...g, ...this.G[n] }; }, tests(n, t) { this.T[n] = t; }, words(n, w, c) { this.W[n] = w.map(x => ({ h: x[0], p: x[1], hv: x[2], m: x[3], t: x[4], l: n })); this.C[n] = [...c]; },
  js(src) { return this._p[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete this._p[src]; no(new Error(src)); }; document.head.append(s); }); },
  lessons(n) { return this.js(`data/l${n}.js?v=2`); }, vocab(n) { return this.js(`data/w${n}.js?v=2`); },
  more(n) { return Promise.all([this.lessons(n).then(() => this.js(`data/g${n}.js?v=1`)), this.js(`data/d${n}.js?v=1`), this.vocab(n)]); }, npAll() { return this.js('data/np.js?v=1'); },
  allVocab() { return Promise.all([1, 2, 3, 4, 5, 6, 7].map(n => this.vocab(n))).then(() => [1, 2, 3, 4, 5, 6, 7].flatMap(n => this.W[n])); },
  gl(n, t) { const g = this.G[n][t] || ['', '', '', 0]; return { h: t.split('|')[0], p: g[0], hv: g[1], m: g[2], l: g[3] }; }
};
const plainT = t => t.map(x => x.split('|')[0]).join('');

/* ---------- Lưu tiến độ ---------- */
const DB = (() => {
  const K = 'namgiang.trung.v1', b = { xp: 0, sound: true, py: true, vi: true, stars: {}, box: {}, last: '', sets: {}, best: {}, wr: {} }; let s;
  try { s = { ...b, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { s = b; }
  for (const k of ['stars', 'box', 'sets', 'best', 'wr']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; s.xp = +s.xp || 0;
  let ok = true; return { s, save() { try { localStorage.setItem(K, JSON.stringify(s)); } catch { if (ok) toast('Trình duyệt không cho lưu tiến độ.'); ok = false; } } };
})();
const STEP = [0, 1, 3, 7, 14, 30, 60];
const Box = {
  add(w) { if (!w?.h || !w.m) return; const k = w.h + '|' + w.p; DB.s.box[k] = { h: w.h, p: w.p, v: w.hv || '', m: w.m, b: 0, d: day() }; DB.save(); paint(); },
  has: w => !!DB.s.box[w.h + '|' + w.p], del(w) { delete DB.s.box[w.h + '|' + w.p]; DB.save(); paint(); },
  due: () => Object.values(DB.s.box).filter(x => x.d <= day()),
  mark(x, ok) { const y = DB.s.box[x.h + '|' + x.p]; if (!y) return; y.b = ok ? Math.min(6, y.b + 1) : 0; y.d = day() + STEP[y.b]; DB.save(); paint(); }
};
const starRow = n => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => ic('star').replace('class="ic"', `class="ic ${i <= n ? 'f' : ''}" style="animation-delay:${i * .18}s"`)).join('')}</span>`;
function paint() { $('#xp').innerHTML = `${ic('star')}<span>${DB.s.xp}</span><span class="sr"> điểm</span>`; const n = Box.due().length; $('#due').textContent = n || ''; }
function award(key, k, st, xp) { const o = DB.s.stars[key] ||= {}; o[k] = Math.max(o[k] || 0, st); DB.s.xp += xp; DB.save(); paint(); const t = $(`.steps a[data-k="${k}"] .stars`); if (t) t.outerHTML = starRow(o[k]); }
const starsOf = key => Object.values(DB.s.stars[key] || {}).reduce((a, b) => a + b, 0);

/* ---------- Thông báo, hộp thoại ---------- */
let tT; function toast(m) { $('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = m; document.body.append(d); clearTimeout(tT); tT = setTimeout(() => d.remove(), 3600); }
function modal(html, bind, cls = '') { const d = document.createElement('dialog'); d.className = cls; d.innerHTML = html; document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); d.showModal(); bind?.(d); return d; }

/* ---------- Âm thanh ---------- */
const Snd = (() => {
  let c; const tone = (f, t, d = .12, type = 'triangle', v = .14) => { if (!DB.s.sound) return; try { c ||= new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(c.destination); o.start(n); o.stop(n + d + .03); } catch { } };
  return { ok: () => [587, 880].forEach((f, i) => tone(f, i * .08)), no: () => tone(190, 0, .22, 'sawtooth', .06), win: () => [523, 587, 659, 784, 880, 1047].forEach((f, i) => tone(f, i * .1, .3)), tap: () => tone(520, 0, .05, 'sine', .07), tick: () => tone(1000, 0, .03, 'square', .03) };
})();
let voices = [], told = false; const loadV = () => { voices = window.speechSynthesis?.getVoices() || []; }; loadV(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = loadV;
const zhVoice = () => { const z = voices.filter(v => /^zh([-_]|$)|^cmn/i.test(v.lang)), cn = z.filter(v => /CN|Hans/i.test(v.lang)); return cn.find(v => /Xiaoxiao|Google|Tingting|Premium|Natural/i.test(v.name)) || cn[0] || z.find(v => !/HK|yue/i.test(v.lang)); };
/* Đọc nhiều câu liền nhau; lệnh đọc mới hoặc hush() sẽ ngắt */
function hush() { speak.tk = null; window.speechSynthesis?.cancel(); }
function speakAll(a, rate) { const tk = {}; let i = 0; const nx = () => { if (i && speak.tk !== tk || i >= a.length) return; speak(a[i++], rate, nx); speak.tk = tk; }; nx(); }
const speakQ = (h, rate) => Array.isArray(h) ? speakAll(h, rate) : speak(h, rate);
function speak(t, rate = .85, end) {
  speak.tk = null;
  if (!window.speechSynthesis) { if (!told) toast('Trình duyệt này không đọc được tiếng Trung. Bạn thử Chrome hoặc Edge nhé.'); told = true; end?.(); return; }
  const v = zhVoice(); if (!v && voices.length && !told) { told = true; toast('Máy chưa có giọng tiếng Trung. Bạn mở bằng Edge, hoặc cài thêm giọng đọc tiếng Trung trong phần cài đặt của máy.'); }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = rate; if (v) { u.voice = v; u.lang = v.lang.replace('_', '-'); }
  if (end) { let d = false; const f = () => { if (!d) { d = true; clearTimeout(k); end(); } }, k = setTimeout(f, 2500 + t.length * 420 / rate); u.onend = u.onerror = f; } speechSynthesis.speak(u);
}
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, hz = s => (s.match(/[\u3400-\u9fff]/g) || []).join('');
function listen(btn, target, cb) {
  if (!Rec) return toast('Muốn luyện nói, bạn hãy mở trang bằng Chrome hoặc Edge.');
  const r = new Rec(); r.lang = 'zh-CN'; r.maxAlternatives = 5; btn.classList.add('live'); let done = false;
  r.onresult = e => { done = true; const a = [...e.results[0]].map(x => hz(x.transcript)), t = hz(target); cb(a.some(x => x.includes(t)), a[0]); };
  r.onerror = e => { done = true; toast(e.error === 'not-allowed' ? 'Bạn cần cho phép dùng micro để luyện nói.' : 'Chưa nghe rõ, bạn thử lại nhé.'); };
  r.onend = () => { btn.classList.remove('live'); if (!done) toast('Chưa nghe thấy gì, bạn thử lại nhé.'); }; try { r.start(); } catch { btn.classList.remove('live'); }
}

/* ---------- Pháo giấy ---------- */
function confetti(n = 120) {
  if (calm()) return; const c = $('#fx'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, cols = ['#e23b2e', '#f4b431', '#ff9dbd', '#fff3c9', '#12897f', '#ff8a2b'];
  const p = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .5, vx: (Math.random() - .5) * 17, vy: -Math.random() * 17 - 5, r: Math.random() * 7, s: 7 + Math.random() * 9, c: cols[Math.random() * 6 | 0], w: (Math.random() - .5) * .3 }));
  const run = confetti.run = {}; let t = 0; (function f() { x.clearRect(0, 0, W, H); if (confetti.run !== run) return; p.forEach(o => { o.vy += .33; o.vx *= .985; o.x += o.vx + Math.sin(t * .05 + o.r) * 1.2; o.y += o.vy *= .985; o.r += o.w; x.save(); x.translate(o.x, o.y); x.rotate(o.r); x.scale(1, Math.abs(Math.cos(o.r * 1.7)) * .7 + .3); x.fillStyle = o.c; x.beginPath(); x.moveTo(0, -o.s); x.quadraticCurveTo(o.s, 0, 0, o.s); x.quadraticCurveTo(-o.s, 0, 0, -o.s); x.fill(); x.restore(); }); if (++t < 190) requestAnimationFrame(f); else x.clearRect(0, 0, W, H); })();
}

/* ---------- Pinyin ---------- */
const TM = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
const toneAt = p => { for (let i = 0; i < p.length; i++) for (const v in TM) { const k = TM[v].indexOf(p[i].toLowerCase()); if (k >= 0) return { i, v, k, up: p[i] !== p[i].toLowerCase() }; } return null; };
const bare = p => [...String(p).toLowerCase()].map(c => { for (const v in TM) if (TM[v].includes(c)) return v; return c; }).join('');
const easy = p => bare(p).replace(/ü/g, 'v').replace(/u:/g, 'v').replace(/[^a-z]/g, '');
const fakePy = p => { const pos = [...p].map((c, i) => toneAt(c) ? i : -1).filter(i => i >= 0), out = new Set(); for (let n = 0; n < 300 && out.size < 3 && pos.length; n++) { const a = [...p]; pos.forEach(i => { if (Math.random() < .6) { const t = toneAt(p[i]); let c = TM[t.v][Math.random() * 4 | 0]; a[i] = t.up ? c.toUpperCase() : c; } }); const s = a.join(''); if (s !== p) out.add(s); } return [...out]; };

/* ---------- Nét chữ ---------- */
const HZD = {}; function HZ(c, d) { HZD[c] = d; }
const strokes = c => HZD[c] ? Promise.resolve(HZD[c]) : ZH.js(`net/${c.codePointAt(0).toString(16)}.js`).then(() => HZD[c]);
function writer(el, c, size, o = {}) { return HanziWriter.create(el, c, { width: size, height: size, padding: size * .06, strokeColor: '#1d1a18', outlineColor: '#e4d5c6', radicalColor: null, drawingColor: '#c8281f', drawingWidth: size / 14, highlightColor: '#f4b431', strokeAnimationSpeed: 1.2, delayBetweenStrokes: 180, charDataLoader: (ch, ok, no) => strokes(ch).then(ok, no), ...o }); }
const grid = s => `<svg class="mi" width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98" fill="#fffdf7" stroke="#d9604f" stroke-width="1.500"/><path d="M50 1V99M1 50H99M1 1 99 99M99 1 1 99" stroke="#efb3a8" stroke-width=".7" stroke-dasharray="3 3"/></svg>`;
