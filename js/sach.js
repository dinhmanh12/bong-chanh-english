/* Trang Học theo sách: chương trình cả năm của từng khối, chia đúng bảy tiết như sách Tiếng Anh Global Success, và bốn bài ôn tập.
   Số tiết là lịch dự kiến 35 tuần, mỗi tuần ba tiết; trường có thể xếp khác. */
const SACH = { u: [2, 9, 16, 27, 35, 42, 55, 62, 69, 80, 87, 94], r: [23, 49, 76, 101], k: [[25, 26, 'Ôn và kiểm tra giữa học kì 1', 'k1'], [51, 54, 'Ôn và kiểm tra cuối học kì 1', 'k2'], [78, 79, 'Ôn và kiểm tra giữa học kì 2', 'k3'], [103, 105, 'Ôn và kiểm tra cuối học kì 2', 'k4']] };
const tuan = (a, b) => { const x = Math.ceil(a / 3), y = Math.ceil(b / 3); return x === y ? `Tuần ${x}` : `Tuần ${x} đến ${y}`; };
function sachRows(u) {
  const D = deepOf(u), G = sgkOf(u), B = bankOf(u), en = s => `<span lang="en">${esc(s)}</span>`, words = a => a.map(v => en(v.w)).join(', ');
  return [
    ['Getting Started', D ? `Hội thoại mở bài: ${en(D.d.t)}. ${esc(D.d.st)}` : 'Từ vựng mở bài', [['v', 'Nghe hội thoại']]],
    ['A Closer Look 1', `<b>Từ vựng:</b> ${words([...u.v, ...(G?.w || [])])}.<br><b>Phát âm:</b> ${esc(u.s)}`, [['v', 'Học từ, phát âm']]],
    ['A Closer Look 2', `<b>Ngữ pháp:</b> ${GRAM(u.g).map(x => esc(x.t)).join('; ')}.`, [['g', 'Học ngữ pháp'], ...(B ? [['x', 'Làm bài tập']] : [])]],
    ['Communication', G ? `<b>${en(G.f.en)}</b>: ${esc(G.f.vi)}.<br><b>Khám phá:</b> ${en(G.c.t)}` : 'Luyện nói theo cặp', [[G ? 'c' : 'w', 'Luyện giao tiếp']]],
    ['Skills 1', `<b>Đọc:</b> ${en(u.r.t)}${B ? `, ${en(B.r.t)}` : ''}.<br><b>Nói:</b> ${(u.sp || []).map(en).join(' ')}`, [['r', 'Đọc'], ['w', 'Nói']]],
    ['Skills 2', `${G ? `<b>Nghe:</b> ${en(G.l.t)}. ${esc(G.l.st)}<br>` : ''}<b>Viết:</b> ${en(u.wr || '')} (${u.wn} từ)`, [...(G ? [['c', 'Nghe']] : []), ['w', 'Viết']]],
    ['Looking Back và Project', `Ôn từ vựng, ngữ pháp bằng trò chơi và bài tổng hợp.${B ? `<br><b>Dự án:</b> ${en(B.pj.t)}. ${esc(B.pj.o)}` : ''}`, [['o', 'Ôn tập'], ...(B ? [['p', 'Dự án']] : [])]]];
}
Student.book = function (el, g, n) {
  el.className = 't' + g; if (n) return Student.review(el, g, +n);
  const us = BC.units.filter(u => u.grade === g && !DB.isHidden(u.id)).map(u => DB.get(u.id)), last = (DB.s.last || '').split('/')[0], open = us.some(u => u.id === last) ? last : us[0]?.id;
  const unit = u => { const t = SACH.u[u.no - 1]; return `<details class="su" ${u.id === open ? 'open' : ''}><summary><b>${u.no}</b><span><strong lang="en">${esc(u.en)}</strong><small>${esc(u.vi)}. ${tuan(t, t + 6)}, ${starsOf(u.id)}/${maxStars(u)} sao</small></span></summary><ol>${sachRows(u).map((r, i) => `<li><div><h4><small>Tiết ${i + 1}</small> <span lang="en">${r[0].replace(' và ', ' &amp; ')}</span></h4><p>${r[1]}</p></div><div class="row">${r[2].map(l => `<a class="btn b2 sm" href="#/bai/${esc(u.id)}/${l[0]}">${l[1]}</a>`).join('')}</div></li>`).join('')}</ol></details>`; };
  const part = i => us.filter(u => u.no > i * 3 && u.no <= i * 3 + 3).map(unit).join('') + `<a class="sr0" href="#/sach/${g}/${i + 1}">${ic('star')}<span><b>Review ${i + 1}</b>Ôn tập Unit ${i * 3 + 1}, ${i * 3 + 2}, ${i * 3 + 3}. ${tuan(SACH.r[i], SACH.r[i] + 1)}</span></a><a class="sr0" href="#/de/${g}">${ic('clock')}<span><b>${SACH.k[i][2]}</b>${tuan(SACH.k[i][0], SACH.k[i][1])}. Luyện đề trên web</span></a>`;
  el.innerHTML = `<div class="wrap lesson"><a class="crumb" href="#/lop/${g}">${ic('left')} Bản đồ lớp ${g}</a><h1>Tiếng Anh ${g}: học theo sách</h1>
    <p class="lead">Chương trình cả năm theo sách Tiếng Anh ${g} Global Success, bộ sách dùng thống nhất ở Hà Nội và cả nước từ năm học 2026-2027. Bấm vào một Unit để xem bảy tiết như trong sách và phần luyện trên web của từng tiết.</p>
    <p class="small muted">Tuần học là lịch dự kiến, trường em có thể xếp khác. Tên bài, ngữ pháp, phát âm và chức năng giao tiếp theo sách; bài đọc, bài nghe và bài tập do Nam Giang English tự soạn, dùng kèm với sách giáo khoa.</p>
    ${g === 9 ? `<div class="sheet"><h3>Thi vào lớp 10 ở Hà Nội</h3><p>Năm học 2027-2028, môn thi thứ ba là Ngoại ngữ: trắc nghiệm, 60 phút (Công văn 7401/SGDĐT-QLT ngày 24/12/2026).</p><p class="row" style="margin-top:12px"><a class="btn" href="#/de/9">Luyện đề vào lớp 10 ${ic('right')}</a></p></div>` : ''}
    <section class="shk"><h2>Học kì 1 <small>18 tuần</small></h2>${part(0)}${part(1)}</section><section class="shk"><h2>Học kì 2 <small>17 tuần</small></h2>${part(2)}${part(3)}</section></div>`;
};
Student.review = function (el, g, n) {
  const us = BC.units.filter(u => u.grade === g && u.no > (n - 1) * 3 && u.no <= n * 3).map(u => DB.get(u.id)); if (us.length < 3) return App.lost(el, 'Không có bài ôn tập này.');
  const key = `on-${g}-${n}`, un = u => `<b>Unit ${u.no}</b> <span lang="en">${esc(u.en)}</span>`, W = { v: us.flatMap(u => [...u.v, ...(sgkOf(u)?.w || [])]) };
  const mk = () => us.flatMap(u => { const G = sgkOf(u), w = pick([...u.v, ...(G?.w || [])], 4); return [...pick(u.q, 3).map(Q.mc), ...pick(G?.q || [], 1).map(Q.mc), Q.mean(w[0], W), Q.word(w[1], W), Q.hear(w[2], W), Q.type(w[3])]; });
  el.innerHTML = `<div class="wrap lesson"><a class="crumb" href="#/sach/${g}">${ic('left')} Học theo sách, lớp ${g}</a><h1>Review ${n}: Unit ${us[0].no} đến ${us[2].no}</h1><p class="lead">Đọc lại phần tóm tắt, tự nói thành lời, rồi làm bài kiểm tra ở cuối trang.</p>
    ${jumps([['o-v', 'Từ vựng'], ['o-p', 'Phát âm'], ['o-g', 'Ngữ pháp'], ['o-c', 'Giao tiếp'], ['o-k', 'Kĩ năng'], ['o-q', 'Kiểm tra']])}
    <section id="o-v" class="deck"><h2>Từ vựng</h2>${us.map(u => `<div class="sheet" data-box><p>${un(u)}</p><dl class="gl" style="margin:12px 0">${[...u.v, ...(sgkOf(u)?.w || [])].map(v => `<div><dt lang="en">${esc(v.w)}</dt><dd class="nghia" hidden>${esc(v.m)}</dd></div>`).join('')}</dl>${togBtn('.nghia', 'Hiện nghĩa', 'Ẩn nghĩa')}</div>`).join('')}</section>
    <section id="o-p"><h2>Phát âm</h2>${tbl([['Unit', 'Nội dung'], ...us.map(u => [`${u.no}`, u.s])])}</section>
    <section id="o-g"><h2>Ngữ pháp</h2>${tbl([['Unit', 'Điểm ngữ pháp', 'Công thức', 'Ví dụ'], ...us.flatMap(u => GRAM(u.g).map(x => [`${u.no}`, x.t, x.f.join('; '), x.e[0] || '']))])}</section>
    <section id="o-c"><h2>Giao tiếp</h2>${us.map(u => { const G = sgkOf(u); return G ? `<h3 style="margin-top:18px"><span lang="en">${esc(G.f.en)}</span></h3><p>Unit ${u.no}. ${esc(G.f.vi)}</p><div class="cols">${G.p.slice(0, 3).map(p => pairLi(p, 'bx')).join('')}</div>` : ''; }).join('')}</section>
    <section id="o-k"><h2>Kĩ năng</h2><p>Làm lại những phần em còn ít sao.</p><div class="npcs" style="margin-top:14px">${us.map(u => { const G = sgkOf(u), a = [['r', `Đọc: ${u.r.t}`], ...(G ? [['c', `Nghe: ${G.l.t}`]] : []), ['w', 'Nói và viết']]; return a.map(x => `<a class="npc" href="#/bai/${esc(u.id)}/${x[0]}"><b>${esc(x[1])}</b><small>Unit ${u.no}</small></a>`).join(''); }).join('')}</div></section>
    <div id="o-q"></div><div class="row"><a class="btn b2" href="#/de/${g}">${ic('clock')} Làm đề kiểm tra lớp ${g}</a></div></div>`;
  bindDeep(el); const box = $('#o-q', el), go = () => runQuiz(box, mk(), { title: `Review ${n}`, retry: go, onDone: r => { saveBest(key, Math.round(r.right / r.total * 100)); DB.s.xp += r.right * 5; DB.save(); paintXP(); } });
  box.className = 'quiz'; box.innerHTML = `<div class="row sp"><div><h3>Bài kiểm tra ôn tập</h3><p>24 câu lấy từ ba Unit, mỗi lần làm một bộ câu khác.${bestOf(key) ? ` Cao nhất của em: ${bestOf(key)}%.` : ''}</p></div><button class="btn big">Bắt đầu ${ic('right')}</button></div>`; $('button', box).onclick = go;
};
