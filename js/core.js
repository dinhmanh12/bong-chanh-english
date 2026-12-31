/* Lưu trữ, âm thanh, hiệu ứng và bộ máy làm bài */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let rnd = Math.random; /* sheetHTML tạm thay bằng bộ số cố định */
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const vnDate = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const LESSONS = [
  { k: 'v', t: 'Từ vựng và phát âm', s: 'Tiết 1', i: 'book' }, { k: 'g', t: 'Ngữ pháp', s: 'Tiết 2', i: 'pen' }, { k: 'r', t: 'Đọc hiểu', s: 'Tiết 3', i: 'eye' },
  { k: 'w', t: 'Nói và viết', s: 'Tiết 4', i: 'mic' }, { k: 'o', t: 'Ôn tập và trò chơi', s: 'Tiết 5', i: 'game' },
  { k: 'x', t: 'Bài tập bốn mức', s: 'Tiết 6', i: 'star' }, { k: 'p', t: 'Đọc nâng cao và dự án', s: 'Tiết 7', i: 'list' }, { k: 'c', t: 'Giao tiếp và nghe', s: 'Tiết 8', i: 'sound' }];
/* Bốn mức khó tăng dần, dữ liệu nằm trong js/data/b6.js đến b9.js. Bài giáo viên tự thêm không có ngân hàng này */
const MUC = [{ k: 'm1', t: 'Nhận biết', d: 'Chọn đáp án đúng, nhớ từ và công thức' }, { k: 'm2', t: 'Thông hiểu', d: 'Tự điền dạng đúng của từ, xếp câu' }, { k: 'm3', t: 'Vận dụng', d: 'Sửa lỗi sai và viết lại câu' }, { k: 'm4', t: 'Vận dụng cao', d: 'Điền đoạn văn, biến đổi câu khó' }];
const bankOf = u => BC.bank[u.id], sgkOf = u => BC.sgk[u.id], lessonsOf = u => LESSONS.filter(l => l.k === 'c' ? sgkOf(u) : bankOf(u) || !'xp'.includes(l.k)), maxStars = u => lessonsOf(u).length * 3;
const partName = p => DANG.find(d => d.k === p) ? 'Luyện ' + DANG.find(d => d.k === p).t.toLowerCase() : MUC.find(m => m.k === p) ? `Mức ${p[1]}: ${MUC[p[1] - 1].t}` : LESSONS.find(l => l.k === p)?.t || '';
const GRADES = {
  6: { p: 'Đầm sen', d: 'Làm quen trường lớp, nhà cửa, bạn bè và ngày Tết' }, 7: { p: 'Biển xanh', d: 'Sở thích, sức khoẻ, phim ảnh, lễ hội và du lịch' },
  8: { p: 'Ruộng bậc thang', d: 'Nông thôn, các dân tộc, môi trường và khoa học' }, 9: { p: 'Đêm hoa đăng', d: 'Cộng đồng, di sản, du lịch và chọn nghề' }
};

/* ---------- Kho dữ liệu ---------- */
const DB = (() => {
  const KEY = 'bongchanh.v1';
  const blank = () => ({ v: 1, name: '', cls: '', sound: true, xp: 0, stars: {}, best: {}, wr: {}, edits: {}, custom: [], hidden: {}, plan: {}, lp: {}, classes: [], marks: [], asg: [], slips: [], teams: [{ n: 'Đội 1', s: 0 }, { n: 'Đội 2', s: 0 }] });
  let s = blank(), pub = { edits: {}, custom: [], hidden: {} }, ok = true;
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, arr = x => Array.isArray(x) ? x : [];
  const str = (x, n = 4000) => typeof x === 'string' || typeof x === 'number' ? String(x).slice(0, n) : '';
  const normQ = q => ({ q: str(q?.q), a: arr(q?.a).map(x => str(x, 400)).filter(Boolean).slice(0, 6), x: str(q?.x) });
  const normUnit = u => {
    u = obj(u); const g = [6, 7, 8, 9].includes(+u.grade) ? +u.grade : 6;
    return { id: str(u.id, 40).replace(/[^a-z0-9]/gi, '') || 'c' + uid(), grade: g, no: Math.max(1, Math.min(99, +u.no || 1)), en: str(u.en, 120) || 'New lesson', vi: str(u.vi, 120), s: str(u.s),
      v: arr(u.v).slice(0, 80).map(x => ({ w: str(x?.w, 80), p: str(x?.p, 20), i: str(x?.i, 80), m: str(x?.m, 160), e: str(x?.e, 300) })).filter(x => x.w && x.m),
      g: str(u.g, 9000), r: { t: str(u.r?.t, 160), p: str(u.r?.p, 9000), q: arr(u.r?.q).map(normQ).filter(q => q.q && q.a.length > 1) }, q: arr(u.q).slice(0, 80).map(normQ).filter(q => q.q && q.a.length > 1),
      sp: arr(u.sp).map(x => str(x, 300)).filter(Boolean).slice(0, 8), wr: str(u.wr, 600), wn: Math.max(10, Math.min(400, +u.wn || 60)) };
  };
  /* o: tài khoản giữ phiếu, rv: số bản trên máy chủ, dt: có phần chưa gửi, del: chờ xoá, rs: vừa khôi phục từ tệp sao lưu */
  const normSlip = x => ({ id: str(x.id, 40).replace(/[^a-z0-9]/gi, '') || uid(), d: vnDate(x.d) ? str(x.d, 10) : today(), c: str(x.c, 200), l: str(x.l, 600), r: str(x.r, 600), t: str(x.t, 200), h: str(x.h, 200), x: str(x.x, 600), k: arr(x.k).slice(0, 5).map(k => ({ n: str(k?.n, 40), m: str(k?.m, 6), p: str(k?.p, 6) })), s: arr(x.s).map(s => ({ n: str(s?.n, 80), v: Array.from(arr(s?.v).slice(0, 5), v => str(v, 6)), r: str(s?.r, 1), g: str(s?.g, 200) })) , o: str(x.o, 40), rv: Math.max(0, x.rv | 0), dt: x.dt ? 1 : 0, del: x.del ? 1 : 0, rs: x.rs ? 1 : 0 });
  const normContent = c => { c = obj(c); const e = {}; for (const [k, u] of Object.entries(obj(c.edits))) if (BC.units.some(b => b.id === k)) e[k] = { ...normUnit(u), id: k };
    const h = {}; for (const k of Object.keys(obj(c.hidden))) h[str(k, 40)] = c.hidden[k] ? 1 : 0; return { edits: e, custom: arr(c.custom).map(normUnit), hidden: h }; };
  const load = raw => { const b = blank(), r = obj(raw), c = normContent(r); const o = { ...b, ...c };
    for (const k of ['stars', 'plan', 'lp', 'wr', 'best']) o[k] = obj(r[k]); for (const k of ['classes', 'marks', 'asg']) o[k] = arr(r[k]).filter(x => x && typeof x === 'object');
    if (arr(r.teams).length) o.teams = r.teams.slice(0, 8).map(t => ({ n: str(t?.n, 40), s: +t?.s || 0 }));
    o.classes = o.classes.map(c => ({ id: str(c.id, 40) || uid(), n: str(c.n, 60), st: arr(c.st).map(x => str(x, 80)).filter(Boolean) }));
    o.slips = arr(r.slips).filter(x => x && typeof x === 'object').map(normSlip);
    o.last = str(r.last, 60); o.name = str(r.name, 80); o.cls = str(r.cls, 40); o.xp = +r.xp || 0; o.sound = r.sound !== false; return o; };
  try { s = load(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { s = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); ok = true; } catch { if (ok) toast('Trình duyệt không cho lưu. Hãy xuất bản sao lưu để giữ dữ liệu.'); ok = false; } };
  const base = id => BC.units.find(u => u.id === id);
  const isHidden = id => (id in s.hidden ? s.hidden[id] : pub.hidden[id]) ? true : false;
  const customs = () => { const m = new Map(pub.custom.map(u => [u.id, u])); s.custom.forEach(u => m.set(u.id, u)); return [...m.values()]; };
  const get = id => s.edits[id] || pub.edits[id] || base(id) || customs().find(u => u.id === id);
  const all = (g, inclHidden) => [...BC.units.map(u => get(u.id)), ...customs()].filter(u => (!g || u.grade === +g) && (inclHidden || !isHidden(u.id))).sort((a, b) => a.grade - b.grade || a.no - b.no);
  return { get s() { return s; }, set(x) { s = load(x); save(); }, save, get, all, base, isHidden, normUnit, normContent, normSlip, isEdited: id => !!(s.edits[id] || pub.edits[id]), isCustom: id => !base(id),
    put(u) { u = normUnit(u); if (base(u.id)) s.edits[u.id] = u; else { const i = s.custom.findIndex(x => x.id === u.id); i < 0 ? s.custom.push(u) : s.custom[i] = u; } save(); return u; },
    async pull() { if (!location.protocol.startsWith('http')) return; try { const r = await fetch('noi-dung.json?t=' + Date.now()); if (r.ok) pub = normContent(await r.json()); } catch { } } };
})();
const starsOf = id => LESSONS.reduce((n, l) => n + (DB.s.stars[id]?.[l.k] || 0), 0);
function award(id, k, n, xp) {
  const st = DB.s.stars[id] ||= {}; st[k] = Math.max(st[k] || 0, n); DB.s.xp += xp; DB.save(); paintXP();
  const t = $(`.steps a[href$="/${id}/${k}"] .stars`); if (t) t.outerHTML = starRow(st[k]);
}
const paintXP = () => { const e = $('#xp'); if (e) e.innerHTML = `${ic('star')}<span>${DB.s.xp}</span><span class="sr"> điểm</span>`; };
const starRow = n => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => ic('star').replace('class="ic"', `class="ic ${i <= n ? 'f' : ''}" style="animation-delay:${i * .18}s"`)).join('')}</span>`;

/* ---------- Mã hoá liên kết và phiếu điểm ---------- */
const Code = (() => {
  const b64 = u8 => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pipe = async (u8, S) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(S)).arrayBuffer());
  const sum = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36).slice(-5); };
  return {
    async pack(o) { const u = new TextEncoder().encode(JSON.stringify(o)); return typeof CompressionStream === 'function' ? 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))) : 'j' + b64(u); },
    async unpack(t) { let u = un(t.slice(1)); if (t[0] === 'z') u = await pipe(u, new DecompressionStream('deflate-raw')); return JSON.parse(new TextDecoder().decode(u)); },
    result(o) { const b = b64(new TextEncoder().encode(JSON.stringify(o))); return `BC.${b}.${sum(b)}`; },
    readResult(t) { const m = /^BC\.([\w-]+)\.(\w+)$/.exec(t.trim()); if (!m || sum(m[1]) !== m[2]) return null; try { return JSON.parse(new TextDecoder().decode(un(m[1]))); } catch { return null; } }
  };
})();

/* ---------- Thông báo, hộp thoại, tải tệp ---------- */
let tT; function toast(m, act, fn) { $('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.innerHTML = `<span>${esc(m)}</span>`; if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { d.remove(); fn(); }; d.append(b); } document.body.append(d); clearTimeout(tT); tT = setTimeout(() => d.remove(), act ? 7000 : 3200); }
function modal(html, bind) { const d = document.createElement('dialog'); d.innerHTML = html; document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); d.showModal(); bind?.(d); return d; }
function download(name, text, type = 'application/json') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff'.repeat(/csv|word/.test(type) ? 1 : 0) + text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Đã sao chép'); } catch { modal(`<h3>Sao chép nội dung này</h3><textarea rows="5" readonly>${esc(t)}</textarea><button class="btn b2" data-x>Đóng</button>`, d => $('textarea', d).select()); } }

/* ---------- Âm thanh ---------- */
const Snd = (() => {
  let c; const tone = (f, t, d = .12, type = 'triangle', v = .14) => { if (!DB.s.sound) return; try { c ||= new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(c.destination); o.start(n); o.stop(n + d + .03); } catch { } };
  return { ok: () => [660, 880].forEach((f, i) => tone(f, i * .08)), no: () => tone(190, 0, .22, 'sawtooth', .06), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .26)), tap: () => tone(520, 0, .05, 'sine', .07), splash: () => [900, 600, 380].forEach((f, i) => tone(f, i * .04, .09, 'sine', .1)), tick: () => tone(1000, 0, .03, 'square', .03), bell: () => [0, .35, .7].forEach(t => tone(880, t, .3)) };
})();
let voices = []; const loadV = () => { voices = window.speechSynthesis?.getVoices() || []; }; loadV(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = loadV;
/* alt > 0: người nói thứ hai, thứ ba trong hội thoại, dùng giọng khác nếu máy có */
function speak(t, rate = .9, end, alt = 0) {
  if (!window.speechSynthesis) { toast('Trình duyệt này không hỗ trợ đọc tiếng Anh.'); end?.(); return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = rate;
  const en = voices.filter(v => v.lang.replace('_', '-').startsWith('en-GB')).concat(voices.filter(v => v.lang.startsWith('en') && !v.lang.replace('_', '-').startsWith('en-GB'))), v = en[alt % (en.length || 1)]; if (alt) u.pitch = [1, 1.3, .75][alt % 3]; if (v) { u.voice = v; u.lang = v.lang; } if (end) u.onend = u.onerror = end; speechSynthesis.speak(u);
}
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const plain = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
/* So câu trả lời gõ tay: bỏ qua hoa thường, dấu câu, và coi dạng viết tắt như dạng đầy đủ */
const same = (a, b) => { const f = s => plain(String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/\ba\.m\b\.?/g, 'am').replace(/\bp\.m\b\.?/g, 'pm').replace(/(\d)(am|pm)\b/g, '$1 $2').replace(/\bwon't\b/g, 'will not').replace(/\b(can't|cannot)\b/g, 'can not').replace(/n't\b/g, ' not').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'m\b/g, ' am'));
  if (f(a) === f(b)) return true;
  /* 's và 'd sau đại từ có hai cách đọc (is hoặc has, would hoặc had), khớp một cách là được */
  const S = /\b(he|she|it|that|there|here|what|where|who|how|when)'s\b/gi, D = /\b(i|you|he|she|it|we|they|who)'d\b/gi;
  const g = s => { const t = String(s).replace(/[’‘`´]/g, "'"); return ['is', 'has'].flatMap(x => ['would', 'had'].map(y => f(t.replace(S, '$1 ' + x).replace(D, '$1 ' + y)))); }, y = g(b);
  return g(a).some(x => y.includes(x)); };
/* Chấm câu gõ tay. Câu sửa lỗi mà chép lại nguyên phần sai thì không tính, kể cả khi chỉ khác đáp án ở dấu nháy */
const isRight = (q, v) => { const n = s => String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim(), m = q.fix && /\[(.+?)\]/.exec(q.q); return !(m && [m[1], q.q.replace(/[[\]]/g, '')].some(x => n(x) === n(v))) && (q.all || [q.ans]).some(a => same(v, a)); };
const plainQ = s => s.replace(/\([^)]*\)/g, '').replace(/[→“”]/g, ' ');
function listen(btn, target, cb) {
  if (!Rec) { toast('Muốn luyện nói, em hãy mở trang bằng Chrome hoặc Edge.'); return; }
  const r = new Rec(); r.lang = 'en-US'; r.maxAlternatives = 5; btn.classList.add('live');
  let done = false; r.onresult = e => { done = true; const a = [...e.results[0]].map(x => plain(x.transcript)), t = plain(target); cb(a.some(x => x === t || (' ' + x + ' ').includes(' ' + t + ' ')), a[0]); };
  r.onerror = e => { done = true; toast(e.error === 'not-allowed' ? 'Em cần cho phép dùng micro để luyện nói.' : 'Chưa nghe rõ, em thử lại nhé.'); };
  r.onend = () => { btn.classList.remove('live'); if (!done) toast('Chưa nghe thấy gì, em thử lại nhé.'); }; try { r.start(); } catch { btn.classList.remove('live'); }
}

/* ---------- Pháo giấy: lá, cánh sen ---------- */
function confetti(n = 130) {
  if (calm()) return; const c = $('#fx'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, cols = ['#ff8a2b', '#1c9bdc', '#cbe64a', '#ff9dbd', '#ffc94a', '#12897f'];
  const p = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .5, vx: (Math.random() - .5) * 17, vy: -Math.random() * 17 - 5, r: Math.random() * 7, s: 7 + Math.random() * 9, c: cols[Math.random() * 6 | 0], w: (Math.random() - .5) * .3 }));
  const run = confetti.run = {}; let t = 0; (function f() { x.clearRect(0, 0, W, H); p.forEach(o => { o.vy += .33; o.vx *= .985; o.x += o.vx + Math.sin(t * .05 + o.r) * 1.2; o.y += o.vy *= .985; o.r += o.w; x.save(); x.translate(o.x, o.y); x.rotate(o.r); x.scale(1, Math.abs(Math.cos(o.r * 1.7)) * .7 + .3); x.fillStyle = o.c; x.beginPath(); x.moveTo(0, -o.s); x.quadraticCurveTo(o.s, 0, 0, o.s); x.quadraticCurveTo(-o.s, 0, 0, -o.s); x.fill(); x.restore(); }); if (++t < 190 && confetti.run === run) requestAnimationFrame(f); else if (confetti.run === run || !confetti.run) x.clearRect(0, 0, W, H); })();
}

/* ---------- Tạo câu hỏi ---------- */
const Q = {
  opt: (right, pool, n = 3) => [right, ...pick([...new Set(pool)].filter(x => x !== right), n)],
  mc: q => ({ k: 'mc', q: q.q, a: q.a, x: q.x }),
  mean: (v, u) => ({ k: 'mc', q: `“${v.w}” nghĩa là gì?`, a: Q.opt(v.m, u.v.map(x => x.m)), x: v.e, say: v.w }),
  word: (v, u) => ({ k: 'mc', q: `Từ nào có nghĩa là “${v.m}”?`, a: Q.opt(v.w, u.v.map(x => x.w)), x: v.e }),
  hear: (v, u) => ({ k: 'mc', q: 'Nghe và chọn từ đúng', a: Q.opt(v.w, u.v.map(x => x.w)), x: `${v.w}: ${v.m}`, hear: v.w, ipa: v.i }),
  type: v => ({ k: 'type', q: `Viết từ tiếng Anh: “${v.m}”`, ans: v.w, hint: v.w.split(' ').map(w => w[0] + ' _'.repeat(w.length - 1)).join('   '), x: v.e }),
  order: v => ({ k: 'order', q: 'Sắp xếp thành câu đúng', ans: v.e }),
  wr: w => ({ k: 'type', tag: { gap: 'Điền vào chỗ trống', fix: 'Sửa phần sai được gạch chân', rw: 'Điền tiếp để câu mới có nghĩa như câu đã cho' }[w.t], q: w.q, fix: w.t === 'fix', sub: w.o, ans: w.all[0], all: w.all.flatMap(a => [a, Q.full(w, a)]), full: Q.full(w, w.all[0]), x: w.x }),
  full: (w, a) => w.t === 'fix' ? w.q.replace(/\[.+?\]/, () => a) : w.q.split('___').length === 2 ? w.q.replace('___', () => a) : a,
  cloze: c => c.q.map((a, i) => ({ k: 'mc', tag: c.t, ctx: c.p, q: `Từ nào hợp với chỗ trống (${i + 1})?`, a, x: '' })),
  orderable: u => u.v.filter(v => { const n = v.e.split(/\s+/).length; return n > 3 && n < 11; }),
  set(u, k) {
    const G = sgkOf(u);
    if (k === 'c') { if (!G) return []; const w = shuffle(G.w), W = { v: G.w }; return [...shuffle(G.q).map(Q.mc), ...w.slice(0, 2).map(x => Q.mean(x, W)), ...w.slice(2, 4).map(x => Q.word(x, W)), ...w.slice(4, 6).map(x => Q.hear(x, W)), ...w.slice(6, 8).map(Q.type), ...pick(Q.orderable({ v: G.p.map(p => ({ e: p.en })).filter(v => !/[.!?] ./.test(v.e)) }), 2).map(Q.order)]; }
    const v = shuffle(u.v), o = Q.orderable(u);
    if (k === 'v') return v.length < 16 ? shuffle([...v.slice(0, 3).map(x => Q.mean(x, u)), ...v.slice(3, 6).map(x => Q.word(x, u)), ...v.slice(6, 8).map(x => Q.hear(x, u))]).concat(v.slice(8, 10).map(Q.type)) : shuffle([...v.slice(0, 4).map(x => Q.mean(x, u)), ...v.slice(4, 8).map(x => Q.word(x, u)), ...v.slice(8, 11).map(x => Q.hear(x, u))]).concat(v.slice(11, 16).map(Q.type));
    if (k === 'g') return [...shuffle(u.q).map(Q.mc), ...pick((deepOf(u)?.g || []).flatMap(x => x?.er || []), 3).map(r => ({ k: 'mc', q: 'Câu nào viết đúng?', a: [r.ok, r.no], x: r.why })), ...pick(o, 2).map(Q.order)];
    if (k === 'r') return u.r.q.map(Q.mc);
    const B = bankOf(u);
    if (k === 'p') return B ? B.r.q.map(Q.mc) : [];
    if (/^m[1-4]$/.test(k)) return !B ? [] : { m1: () => [...shuffle(B.a).map(Q.mc), ...v.slice(0, 2).map(x => Q.mean(x, u)), ...v.slice(2, 4).map(x => Q.word(x, u))], m2: () => [...shuffle(B.b).map(Q.wr), ...pick(o, 2).map(Q.order), ...v.slice(4, 6).map(Q.type)], m3: () => [...B.c.filter(x => x.t === 'fix'), ...B.c.filter(x => x.t !== 'fix')].map(Q.wr), m4: () => [...Q.cloze(B.cl), ...B.d.map(Q.wr)] }[k]();
    return [...pick(u.q, 4).map(Q.mc), ...v.slice(0, 2).map(x => Q.word(x, u)), ...v.slice(2, 4).map(x => Q.hear(x, u)), ...v.slice(4, 6).map(Q.type), ...pick(o, 2).map(Q.order)];
  },
  build(u, parts) { return parts.flatMap(p => p === 'o' ? [] : Q.set(u, p)); }
};

/* ---------- Làm bài ---------- */
function runQuiz(el, qs, { title = '', onDone, retry } = {}) {
  let i = 0, right = 0, combo = 0, best = 0; const miss = []; if (!qs.length) { el.innerHTML = '<p class="muted">Bài này chưa có câu hỏi.</p>'; return; }
  el.classList.add('quiz');
  const bar = () => `<div class="qhead"><span>${esc(title)}</span><span aria-live="polite">Câu ${Math.min(i + 1, qs.length)}/${qs.length}${combo > 1 ? `, đúng liền ${combo} câu` : ''}</span></div><div class="river"><i style="width:${i / qs.length * 100}%"></i><span style="position:absolute;left:${i / qs.length * 100}%;transition:left .6s">${Art.bird()}</span></div>`;
  const fb = (ok, q, ans) => {
    if (q.u) ans = ans.replace(/[[\]]/g, '');
    if (ok) { right++; combo++; best = Math.max(best, combo); Snd.ok(); if (combo === 5) confetti(60); } else { combo = 0; miss.push({ q: q.hear ? 'Câu nghe' : q.ctx || q.u ? `${q.tag}: ${q.q.replace(/[[\]]/g, '')}` : q.sub ? `${q.sub} → ${q.q}` : q.q, a: q.hear ? q.x : ans }); Snd.no(); }
    const d = document.createElement('div'); d.className = 'fb ' + (ok ? 'ok' : 'no'); d.setAttribute('role', 'status');
    d.innerHTML = `<div><b>${ok ? ['Chính xác!', 'Giỏi lắm!', 'Đúng rồi!', 'Tuyệt!'][Math.random() * 4 | 0] : 'Chưa đúng'}</b>${ok ? '' : `<br>Đáp án: <strong>${esc(ans)}</strong>`}${q.x ? `<br>${esc(q.x)}` : ''}</div><button class="btn">${i + 1 < qs.length ? 'Câu tiếp theo' : 'Xem kết quả'} ${ic('right')}</button>`;
    el.append(d); const b = $('button', d); b.onclick = () => { i++; i < qs.length ? show() : end(); }; b.focus({ preventScroll: true }); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const show = () => {
    const q = qs[i], tx = s => q.u ? und(s) : esc(s);
    const tag = (q.tag ? `<p class="qtag">${esc(q.tag)}</p>` : '') + (q.ctx ? `<p class="qctx" lang="en">${esc(q.ctx)}</p>` : '') + (q.sub ? `<p class="qsub" lang="en">${esc(q.sub)}</p>` : '');
    if (q.k === 'mc') {
      const o = shuffle(q.a.map((t, n) => ({ t, ok: n === 0 })));
      el.innerHTML = bar() + tag + `<p class="qq">${tx(q.q)}</p>${q.hear ? `<div class="row" style="margin-bottom:18px"><button class="btn b3 big" data-h>${ic('sound')} Nghe lại</button><button class="btn b2" data-i>Xem phiên âm</button><span class="ipa"></span></div>` : ''}<div class="opts">${o.map((x, n) => `<button class="opt" style="animation-delay:${n * .06}s"><kbd>${n + 1}</kbd><span>${tx(x.t)}</span></button>`).join('')}</div>`;
      if (q.hear) { $('[data-h]', el).onclick = () => speak(q.hear, .8); $('[data-i]', el).onclick = () => { $('.ipa', el).textContent = `/${q.ipa}/`; }; speak(q.hear, .8); }
      $$('.opt', el).forEach((b, n) => b.onclick = () => { $$('.opt', el).forEach((x, m) => { x.disabled = true; if (o[m].ok) x.classList.add('ok'); }); if (!o[n].ok) b.classList.add('no'); if (q.say && o[n].ok) speak(q.say); fb(o[n].ok, q, q.a[0]); });
    } else if (q.k === 'type') {
      el.innerHTML = bar() + tag + `<p class="qq">${q.fix ? esc(q.q).replace(/\[(.+?)\]/, '<u>$1</u>') : esc(q.q)}</p>${q.hint ? `<p class="ipa" style="font-size:22px;letter-spacing:2px;margin-bottom:12px">${esc(q.hint)}</p>` : ''}<form class="row"><label class="sr" for="ty">Câu trả lời của em</label><input id="ty" type="text" class="grow" style="max-width:420px;font-size:20px" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn">Kiểm tra</button></form>`;
      const f = $('form', el), inp = $('input', el); inp.focus({ preventScroll: true }); f.onsubmit = e => { e.preventDefault(); if (!inp.value.trim() || inp.disabled) return; inp.disabled = $('button', f).disabled = true; const ok = isRight(q, inp.value); if (ok) speak(q.all ? plainQ(q.full) : q.ans); fb(ok, q, q.ans); };
    } else {
      const words = shuffle(q.ans.split(/\s+/).map((w, n) => ({ w, n }))); let a = [];
      el.innerHTML = bar() + `<p class="qq">${esc(q.q)}</p><div class="tiles ans" aria-label="Câu của em"></div><div class="tiles pool"></div><div class="row" style="margin-top:18px"><button class="btn" data-ok>Kiểm tra</button></div>`;
      const paint = () => { const t = (x, on) => `<button class="tile" data-n="${x.n}">${esc(x.w)}</button>`; $('.ans', el).innerHTML = a.map(t).join(''); $('.pool', el).innerHTML = words.filter(x => !a.includes(x)).map(t).join(''); $('[data-ok]', el).disabled = a.length < words.length; }; paint();
      el.onclick = e => { const b = e.target.closest('.tile'); if (!b || $('.fb', el)) return; Snd.tap(); const x = words.find(w => w.n == b.dataset.n); a = a.includes(x) ? a.filter(y => y !== x) : [...a, x]; paint(); };
      $('[data-ok]', el).onclick = e => { e.target.disabled = true; const ok = a.map(x => x.w).join(' ') === q.ans; if (ok) speak(q.ans); fb(ok, q, q.ans); };
    }
  };
  const end = () => {
    el.onclick = null; const p = right / qs.length, st = p >= .9 ? 3 : p >= .7 ? 2 : p >= .4 ? 1 : 0; if (st) { Snd.win(); confetti(60 + st * 50); }
    el.innerHTML = `<div class="done">${Art.bird('fly')}<h3>${['Mình thử lại nhé!', 'Khởi đầu tốt!', 'Làm tốt lắm!', 'Xuất sắc!'][st]}</h3><div>${starRow(st)}</div><p style="font-size:19px">Đúng <strong>${right}/${qs.length}</strong> câu${best > 2 ? `, chuỗi dài nhất ${best} câu` : ''}</p><div class="extra"></div>${miss.length ? `<div class="miss"><b>Xem lại các câu sai</b><ul>${miss.map(m => `<li>${esc(m.q)}<br><strong>${esc(m.a)}</strong></li>`).join('')}</ul></div>` : ''}${retry ? `<div class="row" style="justify-content:center;margin-top:20px"><button class="btn" data-r>${ic('undo')} Làm lại</button></div>` : ''}</div>`;
    if (retry) $('[data-r]', el).onclick = retry; onDone?.({ right, total: qs.length, st, extra: $('.extra', el) });
  };
  show();
}
addEventListener('keydown', e => { if (e.target.matches('input,textarea,select,[contenteditable]') || $('.show')) return; const n = +e.key; if (n >= 1 && n <= 6) { const b = $$('.quiz .opt')[n - 1]; if (b && !b.disabled) b.click(); } });
