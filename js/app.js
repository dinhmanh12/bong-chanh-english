/* Điều hướng: #/  #/lop/6  #/sach/6  #/sach/6/1 (ôn tập 1)  #/bai/g6u1/v  #/np/htd  #/de/9/c1/2  #/giao/<mã>  #/gv/... */
const App = {
  leave: null,
  lost(el, m = 'Không tìm thấy bài này.') { el.innerHTML = `<div class="wrap band done">${Art.bird()}<h3>${esc(m)}</h3><p style="margin:12px 0 20px">Bài có thể đã bị xoá hoặc ẩn đi.</p><a class="btn" href="#/">Về trang chủ</a></div>`; },
  go() {
    try { App.leave?.(); } catch { } App.leave = null; confetti.run = null; window.speechSynthesis?.cancel(); $('.tip')?.remove(); $$('dialog').forEach(d => d.close());
    let p; try { p = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); } catch { p = ['']; } const old = $('main'), [a, b, c] = p; let el = old, keep = a === 'bai' && old.dataset.unit === b;
    if (!keep) { el = document.createElement('main'); el.id = 'app'; el.tabIndex = -1; old.replaceWith(el); }
    let stay = false; if (!a) Student.home(el); else if (a === 'lop' && GRADES[b]) Student.grade(el, +b); else if (a === 'bai') stay = Student.unit(el, b, c); else if (a === 'de') Student.exams(el, b, c, p[3]); else if (a === 'np') Student.gramBook(el, b); else if (a === 'sach' && GRADES[b]) Student.book(el, +b, c); else if (a === 'giao') Student.assign(el, b); else if (a === 'gv') Teacher.view(el, p.slice(1)); else App.lost(el, 'Trang này không có.');
    $$('.nav a').forEach(x => { const h = x.getAttribute('href').slice(2), g = a === 'lop' || a === 'sach' ? b : a === 'bai' ? DB.get(b)?.grade : 0, on = ['gv', 'np', 'de'].includes(h) ? a === h : h === 'lop/' + g; x.classList.toggle('on', on); on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); });
    const h = $('h1', el); document.title = (h && a ? h.textContent + ' | ' : '') + 'Nam Giang English'; if (!stay) { scrollTo(0, 0); if (App.ready) el.focus({ preventScroll: true }); } if (!keep) el.classList.add('view'); App.ready = true; $$('.steps:not(.drag) .on,.side .on', el).forEach(x => { const w = x.parentElement; w.scrollLeft = x.offsetLeft - w.offsetLeft - 40; });
  }
};
$('.brand').insertAdjacentHTML('afterbegin', Art.bird());
const sb = $('#snd'), ps = () => { sb.innerHTML = ic(DB.s.sound ? 'sound' : 'mute'); sb.setAttribute('aria-label', DB.s.sound ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'); }; ps(); sb.onclick = () => { DB.s.sound = !DB.s.sound; DB.save(); ps(); Snd.ok(); };
paintXP(); DB.pull().finally(() => { App.go(); addEventListener('hashchange', App.go); });
