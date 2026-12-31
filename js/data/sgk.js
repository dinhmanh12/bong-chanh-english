/* Phần Giao tiếp và nghe của mỗi Unit, viết ở s6.js đến s9.js. S(mã Unit, nội dung), mỗi mục mở đầu bằng @ và một chữ:
   @f chức năng giao tiếp (theo mục Everyday English của sách) = nghĩa, các dòng sau là mẫu câu = nghĩa
   @d nhan đề|bối cảnh, rồi Tên: câu = nghĩa            @t tình huống đóng vai|câu gợi ý (mỗi dòng một tình huống)
   @q câu hỏi giao tiếp|ĐÚNG|sai|sai                    @c nhan đề mục Khám phá, dòng kế là đoạn đọc ngắn, rồi ? câu hỏi|ĐÚNG|sai|sai
   @l nhan đề bài nghe|bối cảnh, rồi Tên: câu (người nói một mình thì chỉ có một tên), rồi ? câu hỏi|ĐÚNG|sai|sai, T: câu đúng, F: câu sai
   @w từ thêm theo chủ đề: từ|loại|phiên âm|nghĩa|câu ví dụ
   Từ của @w chỉ dùng ở tiết 1 và tiết 8, không nối vào u.v để các đề luyện đánh số không bị đổi câu. */
BC.sgk = {};
function S(id, text) {
  const M = {}; let k; BC.lines(text).forEach(l => { if (l[0] === '@') { k = l[1]; M[k] = l.length > 2 ? [l.slice(2).trim()] : []; } else M[k].push(l); });
  const pair = l => { const i = l.indexOf(' = '); return i < 0 ? { en: l.trim(), vi: '' } : { en: l.slice(0, i).trim(), vi: l.slice(i + 3).trim() }; }, tf = l => /^[TF]: /.test(l);
  const say = l => { const i = l.indexOf(':'); return { who: l.slice(0, i), ...pair(l.slice(i + 1)) }; }, qs = a => BC.parseQ(a.filter(l => l[0] === '?').map(l => l.slice(1)).join('\n')), two = l => l.split('|').map(x => x.trim());
  const [dt, ds] = two(M.d[0]), [lt, ls] = two(M.l[0]);
  BC.sgk[id] = { f: pair(M.f[0]), p: M.f.slice(1).map(pair), d: { t: dt, st: ds, l: M.d.slice(1).map(say), q: [] }, t: M.t.map(two), q: BC.parseQ(M.q.join('\n')), c: { t: M.c[0], p: M.c[1], q: qs(M.c.slice(2)) },
    l: { t: lt, st: ls, l: M.l.slice(1).filter(l => l[0] !== '?' && !tf(l)).map(say), q: qs(M.l.slice(1)), tf: M.l.filter(tf).map(l => ({ q: l.slice(3), ok: l[0] === 'T' })) }, w: BC.parseV(M.w.join('\n')) };
}
