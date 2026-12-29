/* Bài tập luyện thêm và nguồn câu cho đề luyện (tệp m6 đến m9). X(mã Unit, nội dung), mỗi mục mở đầu bằng @ và một chữ:
   @a trắc nghiệm từ vựng, ngữ pháp: câu hỏi|đáp án ĐÚNG|sai|sai|sai|=giải thích      @e giao tiếp, viết như @a
   @s đồng nghĩa (dòng bắt đầu bằng +) và trái nghĩa (bắt đầu bằng -): câu có [từ]|ĐÚNG|sai|sai|sai
   @w dạng đúng của từ: câu có ___ (TỪ GỐC)|đáp án~đáp án khác
   @b điền từ (có ___) và sửa lỗi (có [phần sai]), viết như @2 và @3 của js/data/bank.js      @r viết lại câu
   @n tên thông báo, dòng kế là thông báo, các dòng sau là câu hỏi như @a
   @o tên bài, các dòng sau là câu theo ĐÚNG thứ tự
   @c tên đoạn văn, dòng kế là đoạn có {đúng|sai|sai|sai}
   @l tên bài đọc, dòng kế là bài đọc, rồi câu hỏi như @a, rồi câu Đúng (T: ...) và Sai (F: ...) */
BC.more = {};
BC.parseC = (t, s) => { const q = []; return { t, p: s.replace(/\{([^}]+)\}/g, (_, o) => { q.push(o.split('|').map(x => x.trim())); return `(${q.length}) ______`; }), q }; };
function X(id, text) {
  const S = {}; let k; BC.lines(text).forEach(l => { if (l[0] === '@') { k = l[1]; S[k] = l.length > 2 ? [l.slice(2).trim()] : []; } else S[k].push(l); });
  const Q = a => BC.parseQ(a.join('\n')), W = a => BC.parseW(a.join('\n')), tf = l => /^[TF]: /.test(l);
  BC.more[id] = { a: Q(S.a), e: Q(S.e), s: S.s.map(l => ({ ...BC.parseQ(l.slice(1))[0], syn: l[0] === '+' })), w: W(S.w), b: W(S.b), r: W(S.r),
    n: { t: S.n[0], p: S.n[1], q: Q(S.n.slice(2)) }, o: { t: S.o[0], l: S.o.slice(1) }, c: BC.parseC(S.c[0], S.c[1]),
    l: { t: S.l[0], p: S.l[1], q: Q(S.l.slice(2).filter(l => !tf(l))), tf: S.l.slice(2).filter(tf).map(l => ({ q: l.slice(3), ok: l[0] === 'T' })) } };
}
