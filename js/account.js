/* Đăng nhập và lưu tiến độ học lên Supabase. Dùng chung cho trang tiếng Anh và trang tiếng Trung.
   Khoá dưới đây là khoá công khai, được phép nằm trong trang; quyền xem và sửa dữ liệu do RLS trong may-chu/csdl.sql quyết định.
   Chỉ đồng bộ tiến độ của người học. Sổ điểm, danh sách lớp và bài giáo viên sửa vẫn chỉ nằm trên máy. */
const Acc = (() => {
  const SB = window.NG_SB || { url: 'https://xcnamhndoqxrmvkscidp.supabase.co', key: 'sb_publishable_lV2zP1a91kuj5gLEdX_cZw_4gb-JWmu' };
  const APP = document.body.classList.contains('zh') ? 'zh' : 'en', APPS = ['en', 'zh'], STORE = { en: 'bongchanh.v1', zh: 'namgiang.trung.v1' };
  const KS = 'namgiang.tk.v1', KB = 'namgiang.tk.goc.v1', KH = 'namgiang.nhatky.v1', KG = 'namgiang.khach.v1', KP = 'namgiang.cho.v1';
  const USER = /^[a-z0-9]([._-]?[a-z0-9]){2,23}$/, HMAX = 300;
  const cp = o => JSON.parse(JSON.stringify(o ?? null)), eq = (a, b) => canon(a) === canon(b);
  const canon = o => JSON.stringify(o, (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
  const isO = x => x && typeof x === 'object' && !Array.isArray(x), O = x => isO(x) ? x : {};
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const user = () => get(KS);

  /* ---------- Phần tiến độ được đồng bộ ---------- */
  const F = { en: { xp: 'sum', stars: 'max', best: 'max', wr: 'text', last: 'one', hist: 'max' }, zh: { xp: 'sum', stars: 'max', sets: 'max', best: 'max', wr: 'text', box: 'set', last: 'one', py: 'one', vi: 'one', hist: 'max' } };
  const blank = a => ({ en: { xp: 0, stars: {}, best: {}, wr: {}, last: '', hist: {} }, zh: { xp: 0, stars: {}, sets: {}, best: {}, wr: {}, box: {}, last: '', py: true, vi: true, hist: {} } })[a];
  const raw = DB.save, rawSet = DB.set;
  const read = a => { const s = a === APP ? DB.s : O(get(STORE[a])), o = blank(a); for (const k in o) if (k !== 'hist' && s[k] !== undefined) o[k] = s[k]; o.hist = O(O(get(KH))[a]); return cp(o); };
  const write = (a, d) => {
    const { hist, ...o } = { ...blank(a), ...cp(d) }; put(KH, { ...O(get(KH)), [a]: hist });
    if (a === APP) { Object.assign(DB.s, o); xp0 = DB.s.xp; raw.call(DB); } else put(STORE[a], { ...O(get(STORE[a])), ...o });
  };
  const maxOf = (x, y) => { if (isO(x) || isO(y)) { const o = { ...O(y) }; for (const k in O(x)) o[k] = k in o ? maxOf(x[k], o[k]) : x[k]; return o; } if (Array.isArray(x)) return !Array.isArray(y) || (+x[0] || 0) >= (+y[0] || 0) ? x : y; return Math.max(+x || 0, +y || 0); };
  /* Gộp ba bên: l là trên máy, b là bản đồng bộ lần trước, r là trên mạng */
  function merge(a, l, b, r) {
    l = { ...blank(a), ...O(l) }; b = O(b); r = O(r); const m = {};
    for (const [k, how] of Object.entries(F[a])) {
      if (how === 'sum') m[k] = (+r[k] || 0) + Math.max(0, (+l[k] || 0) - (+b[k] || 0));
      else if (how === 'max') m[k] = maxOf(O(l[k]), O(r[k]));
      else if (how === 'one') m[k] = r[k] === undefined ? l[k] : b[k] === undefined ? (l[k] === blank(a)[k] ? r[k] : l[k]) : l[k] !== b[k] ? l[k] : r[k];
      else {
        const L = O(l[k]), B = O(b[k]), R = O(r[k]), o = m[k] = {};
        for (const i of new Set([...Object.keys(L), ...Object.keys(R)])) {
          if (i in L && !eq(L[i], B[i])) o[i] = L[i]; else if (how === 'set' && i in B && !(i in L)) continue; else if (i in R) o[i] = R[i]; else if (how === 'text' && i in L) o[i] = L[i];
        }
      }
    }
    const h = Object.keys(m.hist).sort((x, y) => y - x); if (h.length > HMAX) m.hist = Object.fromEntries(h.slice(0, HMAX).map(i => [i, m.hist[i]]));
    return cp(m);
  }

  /* ---------- Gọi máy chủ ---------- */
  class E extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
  async function req(path, { method = 'GET', body, token, head = {}, wait = 15000 } = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), wait); let r, d = null;
    try { r = await fetch(SB.url + path, { method, signal: c.signal, headers: { apikey: SB.key, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}), ...head }, body: body && JSON.stringify(body) }); const x = await r.text(); try { d = x ? JSON.parse(x) : null; } catch { } }
    catch { throw new E('net', 0); } finally { clearTimeout(t); }
    if (!r.ok) throw new E(d?.error_code || (typeof d?.error === 'string' ? d.error : '') || d?.code || 'server', r.status); return d;
  }
  const fn = (action, o, token) => req('/functions/v1/tai-khoan', { method: 'POST', body: { action, ...o }, token });
  /* Hàm trên máy chủ (may-chu/lop-hoc.sql) báo lỗi bằng {error} */
  const rpc = async (n, b) => { const r = await api('/rest/v1/rpc/' + n, { method: 'POST', body: b || {} }); if (r?.error) throw new E(r.error, 400); return r; };
  const lock = (n, f) => navigator.locks ? navigator.locks.request('ng-' + n, f) : f();
  const keep = (t, more = {}) => ({ uid: t.user.id, at: t.access_token, rt: t.refresh_token, exp: Date.now() + (t.expires_in || 3600) * 1000, ...more });
  const token = force => lock('token', async () => {
    let s = user(); if (!s || s.dead) throw new E('login', 401); if (!(force === s.at) && s.exp - Date.now() > 60000) return s.at;
    try { const t = await req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.rt } }); const n = user(); if (n?.uid !== s.uid) throw new E('login', 401); put(KS, { ...n, ...keep(t) }); return t.access_token; }
    catch (e) { const n = user(); if (e.status >= 400 && e.status < 500 && e.status !== 429 && n?.uid === s.uid && n.rt === s.rt) { put(KS, { ...n, dead: 1 }); paintBtn(); throw new E('login', 401); } throw e; }
  });
  async function api(path, o) { const t = await token(); try { return await req(path, { ...o, token: t }); } catch (e) { if (e.status !== 401) throw e; return req(path, { ...o, token: await token(t) }); } }

  /* ---------- Đồng bộ ---------- */
  let xp0 = DB.s.xp, timer, busy = null, again = false, state = 'ok', tries = 0;
  const base = () => { const s = user(), b = O(get(KB)); return s && b.uid === s.uid ? b : { uid: s?.uid }; };
  async function syncApp(a, fresh) {
    const uid = user().uid, l = read(a); let b = O(base()[a]), r = b.rev && !fresh ? b : null;
    for (let i = 0; i < 5; i++) {
      if (!r) { const x = (await api(`/rest/v1/progress?select=data,rev&app=eq.${a}`))[0]; r = x ? { rev: x.rev, d: x.data } : { rev: 0, d: {} }; }
      if (user()?.uid !== uid) return false;
      const m = merge(a, l, b.d, r.d); let rev = r.rev;
      if (!rev || !eq(m, r.d)) {
        try {
          const x = rev ? await api(`/rest/v1/progress?app=eq.${a}&rev=eq.${rev}&select=rev`, { method: 'PATCH', body: { data: m }, head: { Prefer: 'return=representation' } })
            : await api('/rest/v1/progress?select=rev', { method: 'POST', body: { app: a, data: m }, head: { Prefer: 'return=representation' } });
          if (!x?.[0]) { r = null; continue; } rev = x[0].rev;
        } catch (e) { if (e.status === 409) { r = null; continue; } throw e; }
      }
      if (user()?.uid !== uid) return false;
      const now = read(a), f = merge(a, now, l, m); put(KB, { ...base(), uid, [a]: { rev, d: m } }); if (eq(now, f)) return false; write(a, f); return true;
    }
    throw new E('busy', 409);
  }
  const pending = () => { const b = base(); return APPS.some(a => !eq(merge(a, read(a), O(b[a]).d, O(b[a]).d), O(b[a]).d)); };
  function sync(fresh) {
    const s = user(); if (!s || s.dead) return Promise.resolve(false); if (busy) { again = true; return busy; } clearTimeout(timer); state = 'run'; paintBtn();
    return busy = lock('sync', async () => { let c = false; for (const a of APPS) if (await syncApp(a, fresh) && a === APP) c = true; return c; })
      .then(c => { state = 'ok'; tries = 0; put('namgiang.tk.luc', Date.now()); if (c) redraw(); return true; }, e => { state = e.code === 'login' ? 'login' : 'err'; if (state === 'err') { clearTimeout(timer); timer = setTimeout(sync, Math.min(300, 15 * 2 ** tries++) * 1000); } return false; })
      .finally(() => { busy = null; paintBtn(); if (again) { again = false; if (state === 'ok') soon(); } });
  }
  const soon = (ms = 3000) => { if (!user() || user().dead) return; clearTimeout(timer); timer = setTimeout(sync, ms); if (state === 'ok') { state = 'wait'; paintBtn(); } };
  function redraw() {
    window.paintXP_?.(); if ($('.quiz,.stage,.exam') || $('dialog[open]') || /^#\/(gv|giao)/.test(location.hash) || document.activeElement?.matches('input,textarea,select')) return;
    const y = scrollY; dispatchEvent(new Event('hashchange')); requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
  }
  window.paintXP_ = () => { try { APP === 'zh' ? paint() : paintXP(); } catch { } };

  /* Mỗi lần được cộng điểm thì ghi một dòng nhật ký: [điểm, tên bài, phần, đường dẫn] */
  function note() {
    const d = DB.s.xp - xp0; xp0 = DB.s.xp; if (!(d > 0)) return;
    const p = location.hash.replace(/^#\/?/, '').split('/'), title = (document.title.includes(' | ') ? document.title.split(' | ')[0] : '').slice(0, 80);
    let part = ''; try { part = APP === 'en' ? (p[0] === 'bai' ? partName(p[2] || 'v') : { de: 'Đề luyện', np: 'Ngữ pháp' }[p[0]] || 'Bài thầy cô giao') : p[2] === 'bai' ? (TABS.find(t => t[0] === (p[4] || 'tu')) || [])[1] || '' : ''; } catch { }
    const link = p[0] === 'giao' ? '' : location.hash.slice(0, 60), all = O(get(KH)), h = O(all[APP]), k = Object.keys(h).sort((x, y) => y - x)[0];
    if (k && Date.now() - k < 18e5 && h[k][2] === part && h[k][3] === link && h[k][1] === title) h[k][0] += d; else h[Date.now()] = [d, title, part, link];
    const ks = Object.keys(h).sort((x, y) => x - y); while (ks.length > HMAX) delete h[ks.shift()]; put(KH, { ...all, [APP]: h });
  }
  DB.save = () => { raw.call(DB); note(); soon(); };
  if (rawSet) DB.set = x => { rawSet.call(DB, x); xp0 = DB.s.xp; soon(); };

  /* ---------- Vào, ra tài khoản ---------- */
  const snap = () => Object.fromEntries(APPS.map(a => [a, read(a)]));
  const has = s => APPS.some(a => { const d = O(s?.[a]); return d.xp > 0 || Object.keys(O(d.wr)).length || Object.keys(O(d.box)).length; });
  const park = () => { const s = user(); if (s && pending()) put(KP, { ...O(get(KP)), [s.uid]: { l: snap(), b: base() } }); };
  const flash = m => { try { sessionStorage.ngMsg = m; } catch { } };
  async function signin(u, p) { for (let i = 0; ; i++) try { return await req('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: u + '@hocsinh.namgiang.invalid', password: p } }); } catch (e) { if (e.status !== 429 || i > 3) throw e; await new Promise(r => setTimeout(r, 2000 + Math.random() * 4000)); } }
  async function enter(t, u, bring) {
    const old = user(), same = old?.uid === t.user.id; let prof = {};
    try { prof = (await req('/rest/v1/profiles?select=username,name,cls', { token: t.access_token }))[0] || {}; } catch { }
    const s = keep(t, { u: prof.username || u, name: prof.name || '', cls: prof.cls || '' });
    if (!same) {
      const g = snap(), P = O(get(KP)), w = P[s.uid]; if (old) park(); else put(KG, bring ? null : g);
      const L = {}; for (const a of APPS) { L[a] = w?.l?.[a] || blank(a); if (!old && bring) L[a] = merge(a, g[a], {}, L[a]); }
      put(KS, s); put(KB, w?.b || { uid: s.uid }); for (const a of APPS) write(a, L[a]); if (w) { const Q = O(get(KP)); delete Q[s.uid]; put(KP, Q); }
    } else put(KS, s);
    if (APP === 'en') { DB.s.name = s.name; DB.s.cls = s.cls; raw.call(DB); } else { const e = O(get(STORE.en)); put(STORE.en, { ...e, name: s.name, cls: s.cls }); }
    if (busy) await busy; await sync(true); return s;
  }
  function wipe() { const g = O(get(KG)); clearTimeout(timer); put(KS, null); put(KB, null); put(KG, null); for (const a of APPS) write(a, g[a] || blank(a)); if (APP === 'en') { DB.s.name = DB.s.cls = ''; raw.call(DB); } else put(STORE.en, { ...O(get(STORE.en)), name: '', cls: '' }); }
  async function leave() {
    const s = user(); if (busy) await busy; await Promise.race([sync(), new Promise(r => setTimeout(r, 8000))]); const p = pending(); park();
    if (!s.dead) req('/auth/v1/logout?scope=local', { method: 'POST', token: s.at, wait: 4000 }).catch(() => { });
    wipe(); flash(p ? 'Đã đăng xuất. Phần chưa kịp lưu sẽ được gửi khi bạn đăng nhập lại trên máy này.' : 'Đã lưu tiến độ và đăng xuất.'); location.reload();
  }

  /* ---------- Giao diện ---------- */
  const pic = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  const btn = document.createElement('button'); btn.className = 'acc'; btn.type = 'button'; $('#snd').before(btn); btn.onclick = () => panel();
  const ini = s => (s.name.trim().split(/\s+/).pop() || s.u)[0].toUpperCase(), ST = { ok: 'Đã lưu', run: 'Đang lưu', wait: 'Đang lưu', err: 'Chưa có mạng, sẽ tự lưu sau', login: 'Cần đăng nhập lại' };
  function paintBtn() {
    const s = user(); btn.classList.toggle('in', !!s); if (!s) { btn.innerHTML = pic + '<span>Đăng nhập</span>'; btn.setAttribute('aria-label', 'Đăng nhập'); return; }
    const k = s.dead ? 'login' : state; btn.innerHTML = `<b>${esc(ini(s))}</b><i class="${k}"></i><span>${esc(s.name || s.u)}</span>`; btn.setAttribute('aria-label', `Tài khoản ${s.name || s.u}. ${ST[k]}`); btn.title = ST[k]; const x = $('.accst'); if (x) { x.textContent = ST[k]; x.className = 'accst ' + k; }
  }
  const MSG = { net: 'Không kết nối được. Bạn kiểm tra mạng rồi thử lại nhé.', invalid_credentials: 'Tên đăng nhập hoặc mật khẩu chưa đúng.', taken: 'Tên đăng nhập này đã có người dùng. Bạn thử thêm số phía sau.', username: 'Tên đăng nhập gồm 3 đến 24 chữ không dấu hoặc số, viết liền.', password: 'Mật khẩu cần từ 6 ký tự.', code: 'Tên đăng nhập hoặc mã khôi phục chưa đúng.', wrongpass: 'Mật khẩu chưa đúng.', slow: 'Bạn thử quá nhiều lần. Hãy đợi một lúc rồi thử lại.', login: 'Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.', ccode: 'Không có lớp nào dùng mã này. Bạn hỏi lại thầy cô nhé.', access_denied: 'Bạn chưa cho phép đăng nhập bằng Google.', identity_already_exists: 'Google này đang gắn với một tài khoản khác. Bạn đăng xuất rồi bấm Đăng nhập bằng Google để xem đó là tài khoản nào.', manual_linking_disabled: 'Trang chưa bật liên kết Google. Bạn báo thầy cô giúp nhé.', goff: 'Đăng nhập Google chưa được bật.', gapp: 'Google không cho đăng nhập trong ứng dụng này. Bạn mở trang bằng Chrome hoặc Safari nhé.', gagain: 'Phiên Google đã hết hạn. Bạn bấm Đăng nhập bằng Google lại nhé.', recent: 'Để an toàn, bạn hãy đăng xuất, đăng nhập lại bằng Google rồi xoá trong vòng 10 phút.', own: 'Đây là lớp do chính bạn tạo.', full: 'Lớp đã đủ 120 người.', many: 'Tài khoản này đã có quá nhiều lớp.', tcode: 'Mã mời chưa đúng, đã dùng hoặc đã hết hạn.', cname: 'Bạn nhập tên lớp nhé.', denied: 'Tài khoản này không có quyền làm việc đó.' };
  const say = e => { if (!(e instanceof E)) console.error(e); return MSG[e.code] || (e.status === 429 ? MSG.slow : 'Máy chủ đang bận. Bạn thử lại sau ít phút nhé.'); };
  const fu = (v = '') => `<label class="f">Tên đăng nhập<input type="text" name="u" value="${esc(v)}" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="24" required></label>`;
  const fp = (l, ac, n = 'p') => `<label class="f">${l}<span class="pw"><input type="password" name="${n}" autocomplete="${ac}" maxlength="64" required><button type="button" data-eye>Hiện</button></span></label>`;
  const norm = v => v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, '');
  /* Gắn một biểu mẫu: chạy việc, khoá nút khi chờ, báo lỗi ngay trong hộp */
  function form(d, run) {
    const f = $('form', d), er = $('.er', d); f.onsubmit = async e => { e.preventDefault(); const b = $('button.btn', f), t = b.innerHTML; if (b.disabled) return; er.textContent = ''; b.disabled = true; b.textContent = 'Đang xử lý'; try { await run(Object.fromEntries(new FormData(f))); } catch (x) { er.textContent = say(x); } if (b.isConnected) { b.disabled = false; b.innerHTML = t; } };
    $$('[data-eye]', d).forEach(b => b.onclick = () => { const i = b.previousElementSibling, h = i.type === 'password'; i.type = h ? 'text' : 'password'; b.textContent = h ? 'Ẩn' : 'Hiện'; });
  }
  const closeB = '<button type="button" class="ib accx" data-x aria-label="Đóng">' + ic('x') + '</button>';
  /* ---------- Google ----------
     Nút chỉ hiện khi Google đã bật trong Supabase. Đi bằng PKCE: mã trả về chỉ đổi được phiên khi có chuỗi bí mật nằm trong tab này. */
  const GP = SB.provider || 'google', GG = '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true" style="stroke:none"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
  let gset; const gOn = () => gset ||= req('/auth/v1/settings').then(x => !!x?.external?.[GP], () => { gset = null; return false; });
  async function goGoogle(mode, bring) {
    if (/Zalo|FBAN|FBAV|Instagram|Line\/|; wv\)/i.test(navigator.userAgent)) throw new E('gapp'); if (!await gOn()) throw new E('goff');
    const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), v = b64(crypto.getRandomValues(new Uint8Array(48))), c = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
    const q = new URLSearchParams({ provider: GP, redirect_to: location.origin + location.pathname, code_challenge: c, code_challenge_method: 's256', prompt: 'select_account' });
    const url = mode === 'link' ? (await api('/auth/v1/user/identities/authorize?skip_http_redirect=true&' + q)).url : SB.url + '/auth/v1/authorize?' + q;
    sessionStorage.ngG = JSON.stringify({ v, mode, bring: !!bring, uid: user()?.uid || null, back: location.search + location.hash }); location.assign(url);
  }
  function gBtn(d, label, mode, bring) {
    const b = $('[data-gg]', d); if (!b) return; gOn().then(on => { if (!on || !b.isConnected) return; b.hidden = false; b.innerHTML = `${mode === 'link' ? '' : '<p class="or"><span>hoặc</span></p>'}<button type="button" class="btn b2 gg">${GG}<span>${label}</span></button>`; const k = $('button', b);
      k.onclick = async () => { const er = $('.er', d); er.textContent = ''; k.disabled = true; try { await goGoogle(mode, bring?.()); } catch (e) { er.textContent = say(e); k.disabled = false; } }; });
  }
  /* Trở về từ Google. Trả true nếu trang đang xử lý việc đó */
  function gBack() {
    const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), code = q.get('code'), err = q.get('error') || h.get('error'); let g = null; try { g = JSON.parse(sessionStorage.ngG || 'null'); delete sessionStorage.ngG; } catch { }
    if (!code && !err) return false; const bad = q.get('error_code') || h.get('error_code') || err; history.replaceState(null, '', location.pathname + (g?.back || '')); if (h.get('error')) dispatchEvent(new Event('hashchange'));
    (async () => {
      if (err) throw new E(bad); if (!g) throw new E('gagain'); toast('Đang đăng nhập bằng Google');
      let t; try { t = await req('/auth/v1/token?grant_type=pkce', { method: 'POST', body: { auth_code: code, code_verifier: g.v } }); } catch (e) { throw e.status >= 400 && e.status < 500 && e.status !== 429 ? new E('gagain') : e; }
      if (g.mode === 'link') { const s = user(); if (!s || s.uid !== g.uid || t.user.id !== g.uid) throw new E('login'); put(KS, { ...s, ...keep(t), dead: undefined }); paintBtn(); sync(true); toast('Đã liên kết Google. Từ nay bạn có thể đăng nhập bằng Google.'); return; }
      const p = (await req('/rest/v1/profiles?select=username', { token: t.access_token }))[0];
      if (!p) return gNew(t, g.bring); await enter(t, p.username, g.bring); flash('Đã đăng nhập, tiến độ của bạn đã sẵn sàng.'); location.reload();
    })().catch(e => toast(say(e))); return true;
  }
  /* Lần đầu vào bằng Google: hỏi tên gọi, hoặc bỏ tài khoản trống vừa tạo để người đã có tài khoản liên kết lại */
  function gNew(t, bring) {
    const g = !user() && has(snap()), nm = String(t.user.user_metadata?.full_name || t.user.user_metadata?.name || '').slice(0, 40); let done = false;
    const d = modal(`${closeB}<h3>Chào bạn mới</h3><p>Google này chưa có tài khoản học. Tên gọi dưới đây sẽ hiện trên trang và cho giáo viên của lớp bạn vào.</p><form><label class="f">Tên gọi<input type="text" name="n" maxlength="40" value="${esc(nm)}" autocomplete="nickname" required></label><label class="f">Lớp (có thể bỏ trống)<input type="text" name="c" maxlength="20" autocomplete="off" placeholder="Ví dụ: 7A"></label>${g ? `<label class="accck"><input type="checkbox" name="bring" ${bring ? 'checked' : ''}><span>Đưa ${read('en').xp + read('zh').xp} điểm đang có trên máy này vào tài khoản. Chỉ chọn nếu đó là điểm của bạn.</span></label>` : ''}<p class="er" role="alert"></p><button class="btn big">Bắt đầu học</button></form><p class="alt"><button type="button" data-old>Tôi đã có tài khoản và mật khẩu</button></p>`); d.classList.add('accd');
    const drop = () => { if (done) return Promise.resolve(); done = true; return fn('drop', {}, t.access_token).catch(() => { }); };
    d.addEventListener('close', drop); $('[data-old]', d).onclick = async e => { e.target.disabled = true; await drop(); login('in'); toast('Bạn đăng nhập bằng mật khẩu, rồi vào Cài đặt tài khoản và bấm Liên kết Google.'); };
    form(d, async o => { const r = await fn('profile', { name: o.n, cls: o.c }, t.access_token); done = true; await enter(t, r.username, !!o.bring); d.close(); flash('Đã tạo tài khoản. Lần sau bạn chỉ cần bấm Đăng nhập bằng Google.'); location.reload(); });
  }
  function login(mode = 'in', u = '') {
    const s = user(), again = !!s?.dead, g = !s && has(snap());
    const bring = g ? `<label class="accck"><input type="checkbox" name="bring" ${mode === 'up' ? 'checked' : ''}><span>Đưa ${read('en').xp + read('zh').xp} điểm đang có trên máy này vào tài khoản. Chỉ chọn nếu đó là điểm của bạn.</span></label>` : '';
    const B = {
      in: `<h3>${again ? 'Đăng nhập lại' : 'Đăng nhập'}</h3><p>Điểm, sao và bài viết được lưu theo tài khoản, dùng máy nào cũng học tiếp được.</p><form>${fu(u || s?.u)}${fp('Mật khẩu', 'current-password')}${bring}<p class="er" role="alert"></p><button class="btn big">Đăng nhập</button></form><div data-gg hidden></div><p class="alt"><button type="button" data-go="up">Tạo tài khoản mới</button><button type="button" data-go="re">Quên mật khẩu</button></p>`,
      up: `<h3>Tạo tài khoản</h3><p>Dùng chung cho tiếng Anh và tiếng Trung. Không cần email hay số điện thoại.</p><form><label class="f">Tên gọi<input type="text" name="n" maxlength="40" autocomplete="nickname" placeholder="Ví dụ: Minh Anh" required></label><label class="f">Lớp (có thể bỏ trống)<input type="text" name="c" maxlength="20" autocomplete="off" placeholder="Ví dụ: 7A"></label>${fu(u)}${fp('Mật khẩu, từ 6 ký tự', 'new-password')}${bring}<p class="er" role="alert"></p><button class="btn big">Tạo tài khoản</button></form><div data-gg hidden></div><p class="alt"><button type="button" data-go="in">Đã có tài khoản</button></p>`,
      re: `<h3>Đặt lại mật khẩu</h3><p>Nhập mã khôi phục đã nhận lúc tạo tài khoản.</p><form>${fu(u)}<label class="f">Mã khôi phục<input type="text" name="k" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" required></label>${fp('Mật khẩu mới, từ 6 ký tự', 'new-password')}<p class="er" role="alert"></p><button class="btn big">Đổi mật khẩu</button></form><p class="alt"><button type="button" data-go="in">Quay lại đăng nhập</button></p>`
    };
    $('dialog.accd')?.close(); const d = modal(closeB + B[mode]); d.classList.add('accd');
    $$('[data-go]', d).forEach(b => b.onclick = () => login(b.dataset.go, $('[name=u]', d).value));
    gBtn(d, mode === 'up' ? 'Tiếp tục với Google' : 'Đăng nhập bằng Google', 'in', () => $('[name=bring]', d)?.checked);
    form(d, async o => {
      const u = norm(o.u); $('[name=u]', d).value = u; if (!USER.test(u)) throw new E('username'); if (mode !== 'in' && (o.p.length < 6 || new TextEncoder().encode(o.p).length > 72)) throw new E('password'); let code;
      if (mode === 'up') code = (await fn('signup', { username: u, password: o.p, name: o.n, cls: o.c })).code;
      if (mode === 're') await fn('recover', { username: u, password: o.p, code: o.k });
      let t; try { t = await signin(u, o.p); } catch (x) { if (!code) throw x; d.close(); return showCode(u, code, () => login('in', u)); }
      await enter(t, u, !!o.bring); d.close(); if (code) showCode(u, code, () => location.reload()); else { flash(mode === 're' ? 'Đã đổi mật khẩu và đăng nhập.' : 'Đã đăng nhập, tiến độ của bạn đã sẵn sàng.'); location.reload(); }
    });
  }
  function showCode(u, code, done) {
    const d = modal(`<h3>Hãy ghi lại mã khôi phục</h3><p>Khi quên mật khẩu, chỉ mã này giúp bạn lấy lại tài khoản. Hãy chép vào vở hoặc chụp màn hình.</p><div class="code"><small>${esc(u)}</small><strong>${esc(code)}</strong></div><div class="row"><button class="btn" data-x>Đã ghi lại</button><button class="btn b2" data-cp>Chép mã</button></div>`);
    d.classList.add('accd'); $('[data-cp]', d).onclick = async e => { try { await navigator.clipboard.writeText(`Tên đăng nhập: ${u}\nMã khôi phục: ${code}`); e.target.textContent = 'Đã chép'; } catch { e.target.textContent = 'Hãy chép tay'; } }; d.addEventListener('close', done);
  }
  const gName = s => /^gg[a-z0-9]{10}$/.test(s.u);
  const dk = t => { const x = new Date(+t); return x.getFullYear() * 1e4 + (x.getMonth() + 1) * 100 + x.getDate(); };
  function panel() {
    const s = user(); if (!s || s.dead) return login('in');
    const S = snap(), H = APPS.flatMap(a => Object.entries(S[a].hist).map(([t, x]) => ({ a, t: +t, x }))).filter(h => Array.isArray(h.x)).sort((x, y) => y.t - x.t), by = {}; H.forEach(h => by[dk(h.t)] = (by[dk(h.t)] || 0) + (+h.x[0] || 0));
    const D = [...Array(14)].map((_, i) => { const x = new Date(); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - 13 + i); return { n: x.getDate(), v: by[dk(x)] || 0, w: `${x.getDate()}/${x.getMonth() + 1}` }; }), mx = Math.max(1, ...D.map(x => x.v));
    let run = 0; for (let i = by[dk(Date.now())] ? 0 : 1; ; i++) { const x = new Date(); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - i); if (!by[dk(x)]) break; run++; }
    const st = a => Object.values(S[a].stars).reduce((n, o) => n + Object.values(O(o)).reduce((x, y) => x + (+y || 0), 0), 0), les = a => Object.values(S[a].stars).filter(o => Object.values(O(o)).some(v => v > 0)).length;
    const card = (a, t, u) => `<div class="pc"><b>${t}</b><span><strong>${S[a].xp.toLocaleString('vi')}</strong> điểm</span><span><strong>${st(a)}</strong> sao, <strong>${les(a)}</strong> ${u}</span></div>`;
    const href = h => !/^#\/[\w\-/.%]*$/.test(h.x[3] || '') ? '' : h.a === APP ? h.x[3] : (APP === 'zh' ? '../index.html' : 'tieng-trung/') + h.x[3];
    $('dialog.accd')?.close(); const d = modal(`${closeB}<div class="accwho"><b>${esc(ini(s))}</b><div><h3>${esc(s.name || s.u)}</h3><p>${gName(s) ? 'Tài khoản Google' : esc(s.u)}${s.cls ? ', lớp ' + esc(s.cls) : ''} <span class="accst"></span></p></div></div>
      <div class="pcs">${card('en', 'Tiếng Anh', 'Unit')}${card('zh', 'Tiếng Trung', 'bài')}</div>
      <section><h4>14 ngày gần đây${run > 1 ? `, học ${run} ngày liền` : ''}</h4><div class="days" role="img" aria-label="${H.length ? D.filter(x => x.v).map(x => `Ngày ${x.w}: ${x.v} điểm`).join('. ') || 'Chưa học ngày nào' : 'Chưa học ngày nào'}">${D.map(x => `<span title="Ngày ${x.w}: ${x.v} điểm"><i style="height:${x.v ? Math.max(8, x.v / mx * 100) : 0}%"></i><small>${x.n}</small></span>`).join('')}</div></section>
      <section><h4>Bài vừa học</h4>${H.length ? `<ul class="acch">${H.slice(0, 12).map(h => { const L = href(h), x = new Date(h.t), n = esc(h.x[1] || (h.a === 'en' ? 'Tiếng Anh' : 'Tiếng Trung')); return `<li><div>${L ? `<a href="${esc(L)}">${n}</a>` : `<b>${n}</b>`}<small>${h.x[2] ? esc(h.x[2]) + ', ' : ''}${x.getDate()}/${x.getMonth() + 1} lúc ${x.getHours()}:${String(x.getMinutes()).padStart(2, '0')}</small></div><strong>+${+h.x[0] || 0}</strong></li>`; }).join('')}</ul>` : '<p>Làm xong một bài tập, bài đó sẽ hiện ở đây.</p>'}</section>
      <section><h4>Lớp của bạn</h4><div class="acclb"><p class="muted">Đang tải...</p></div></section>
      <div class="row"><button class="btn" data-out>Đăng xuất</button><button class="btn b2" data-set>Cài đặt tài khoản</button></div>`);
    d.classList.add('accd'); paintBtn(); sync(true); classes(d); $('[data-out]', d).onclick = e => { e.target.disabled = true; e.target.textContent = 'Đang lưu'; leave(); }; $('[data-set]', d).onclick = settings; $$('.acch a', d).forEach(a => a.addEventListener('click', () => d.close()));
  }
  /* ---------- Vào lớp của giáo viên ---------- */
  const askLop = () => new URLSearchParams(location.search).get('lop'), dropLop = () => { const u = new URL(location.href); u.searchParams.delete('lop'); history.replaceState(history.state, '', u); };
  async function classes(d) {
    const box = $('.acclb', d); let L, T; try { [L, T] = await Promise.all([rpc('my_classes'), rpc('teacher_me')]); } catch (e) { box.innerHTML = `<p class="muted">${esc(say(e))}</p>`; return; }
    const gv = `${APP === 'zh' ? '../index.html' : ''}#/gv/tien-do`;
    box.innerHTML = `${L.length ? `<ul class="accl">${L.map(c => `<li><div><b>${esc(c.name)}</b><small>Giáo viên: ${esc(c.teacher)}</small></div><button type="button" data-l="${esc(c.id)}">Rời lớp</button></li>`).join('')}</ul>` : ''}<div class="row"><button type="button" class="btn b2 sm" data-j>Vào lớp bằng mã</button>${T.teacher ? `<a class="btn b2 sm" href="${gv}">Xem tiến độ lớp tôi dạy</a>` : ''}</div>`;
    $('[data-j]', box).onclick = () => join(); $('a', box)?.addEventListener('click', () => d.close());
    $$('[data-l]', box).forEach(b => b.onclick = async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để rời'; return; } b.disabled = true; try { await rpc('class_leave', { cid: b.dataset.l }); toast('Đã rời lớp'); classes(d); } catch (e) { b.disabled = false; toast(say(e)); } });
  }
  function join(code = '') {
    $('dialog.accd')?.close(); const s = user(), d = modal(`${closeB}<h3>Vào lớp</h3><p>Bạn đang dùng tài khoản <strong>${esc(s.name || s.u)}</strong>.</p><form><label class="f">Mã lớp<input type="text" name="k" value="${esc(code.slice(0, 12))}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="XXXX-XXXX" required></label><p>Giáo viên của lớp sẽ xem được tên, tên đăng nhập, điểm, sao và lịch sử học của bạn. Bài viết của bạn không hiện cho giáo viên. Bạn có thể rời lớp bất cứ lúc nào.</p><p class="er" role="alert"></p><button class="btn big">Đồng ý vào lớp</button></form>`);
    d.classList.add('accd'); d.addEventListener('close', () => { if (askLop()) dropLop(); }); form(d, async o => { const r = await rpc('class_join', { code: o.k }); sync(true); d.close(); toast(`Đã vào lớp ${r.name}`); });
  }
  function settings() {
    const s = user(); $('dialog.accd')?.close(); const d = modal(`${closeB}<h3>Cài đặt tài khoản</h3><form><label class="f">Tên gọi<input type="text" name="n" maxlength="40" value="${esc(s.name)}" required></label><label class="f">Lớp<input type="text" name="c" maxlength="20" value="${esc(s.cls)}"></label><p class="er" role="alert"></p><button class="btn">Lưu</button></form><div data-gg hidden></div><p class="alt"><button type="button" data-k="pw" ${gName(s) ? 'hidden' : ''}>Đổi mật khẩu</button><button type="button" data-k="code" ${gName(s) ? 'hidden' : ''}>Lấy mã khôi phục mới</button><button type="button" data-k="del">Xoá tài khoản</button></p>`); d.classList.add('accd');
    form(d, async o => { const v = { name: o.n.trim(), cls: o.c.trim() }; await api('/rest/v1/profiles?id=eq.' + s.uid, { method: 'PATCH', body: v, head: { Prefer: 'return=minimal' } }); put(KS, { ...user(), ...v }); if (APP === 'en') { Object.assign(DB.s, v); raw.call(DB); } paintBtn(); d.close(); toast('Đã lưu'); });
    $$('[data-k]', d).forEach(b => b.onclick = () => secure(b.dataset.k));
    if (!gName(s)) api('/auth/v1/user').then(x => {
      const G = (x.identities || []).find(i => i.provider === GP); if (!G) return gBtn(d, 'Liên kết với Google', 'link'); const b = $('[data-gg]', d); if (!b) return;
      b.hidden = false; b.innerHTML = `<div class="ggon">${GG}<div><b>Đã liên kết Google</b><small>${esc(G.identity_data?.email || '')}</small></div><button type="button">Bỏ liên kết</button></div>`;
      $('button', b).onclick = async e => { const k = e.target; if (!k.dataset.sure) { k.dataset.sure = 1; k.textContent = 'Bấm lần nữa'; return; } k.disabled = true; try { await api('/auth/v1/user/identities/' + G.identity_id, { method: 'DELETE' }); d.close(); toast('Đã bỏ liên kết Google'); } catch (x) { $('.er', d).textContent = say(x); k.disabled = false; } };
    }).catch(() => { });
  }
  function secure(k) {
    const T = { pw: ['Đổi mật khẩu', '', 'Đổi mật khẩu'], code: ['Lấy mã khôi phục mới', 'Mã cũ sẽ không dùng được nữa.', 'Lấy mã mới'], del: ['Xoá tài khoản?', 'Toàn bộ điểm, sao và bài viết trong tài khoản này sẽ mất và không lấy lại được.', 'Xoá vĩnh viễn'] }[k], s = user();
    $('dialog.accd')?.close(); const d = modal(`${closeB}<h3>${T[0]}</h3>${T[1] ? `<p>${T[1]}</p>` : ''}<form><input type="text" name="u" value="${esc(s.u)}" autocomplete="username" hidden>${gName(s) ? '' : fp(k === 'pw' ? 'Mật khẩu hiện tại' : 'Nhập mật khẩu để xác nhận', 'current-password')}${k === 'pw' ? fp('Mật khẩu mới, từ 6 ký tự', 'new-password', 'q') : ''}<p class="er" role="alert"></p><button class="btn">${T[2]}</button></form>`); d.classList.add('accd');
    form(d, async o => {
      if (k === 'pw') { if (o.q.length < 6 || new TextEncoder().encode(o.q).length > 72) throw new E('password'); let t; try { t = await signin(s.u, o.p); } catch (e) { throw e.code === 'invalid_credentials' ? new E('wrongpass') : e; } if (o.q !== o.p) await req('/auth/v1/user', { method: 'PUT', body: { password: o.q }, token: t.access_token }); put(KS, { ...user(), ...keep(t), dead: undefined }); d.close(); toast('Đã đổi mật khẩu'); }
      if (k === 'code') { const c = (await fn('newcode', { password: o.p }, await token())).code; d.close(); showCode(s.u, c, () => { }); }
      if (k === 'del') { if (busy) await busy; await fn('delete', { password: o.p }, await token()); wipe(); flash('Đã xoá tài khoản.'); location.reload(); }
    });
  }

  addEventListener('storage', e => { if (e.key !== KS) return; const a = O(JSON.parse(e.oldValue || 'null')).uid, b = O(JSON.parse(e.newValue || 'null')).uid; if (a !== b) location.reload(); });
  addEventListener('online', () => sync(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'wait') sync(); } else if (Date.now() - (get('namgiang.tk.luc') || 0) > 6e4) sync(true); });
  paintBtn(); try { if (sessionStorage.ngMsg) { toast(sessionStorage.ngMsg); delete sessionStorage.ngMsg; } } catch { } if (user()) sync(true);
  /* Liên kết vào lớp: ?lop=MÃ. Chưa đăng nhập thì mời đăng nhập trước, trang tải lại rồi hỏi vào lớp */
  if (!gBack() && askLop()) { const f = n => { if (n && !$('#app')?.children.length) return setTimeout(f, 200, n - 1); if (user() && !user().dead) join(askLop()); else { login(user() ? 'in' : 'up'); toast('Bạn tạo tài khoản hoặc đăng nhập để vào lớp nhé.'); } }; setTimeout(f, 300, 60); }
  return { panel, sync, merge, user, login, gOn, rpc, say, get state() { return state; } };
})();
