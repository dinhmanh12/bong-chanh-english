/* Định dạng dữ liệu bài học (dễ đọc, dễ sửa tay)
   v : mỗi dòng  từ|từ loại|phiên âm|nghĩa|câu ví dụ
   g : # tên điểm ngữ pháp   = công thức   - ghi chú   > ví dụ
   s : âm trọng tâm: từ ví dụ
   r : dòng 1 là tên bài đọc, dòng 2 là bài đọc, các dòng sau là câu hỏi
   q : câu hỏi|đáp án ĐÚNG|sai|sai|sai|=giải thích   (đáp án được xáo khi hiển thị) */
window.BC = { units: [] };

BC.lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
BC.parseV = s => BC.lines(s).map(l => {
  const [w, p, i, m, e] = l.split('|').map(x => (x || '').trim());
  return { w, p, i, m, e: e || '' };
}).filter(x => x.w);
BC.parseQ = s => BC.lines(s).map(l => {
  const a = l.split('|').map(x => x.trim());
  const x = a.length > 2 && a[a.length - 1].startsWith('=') ? a.pop().slice(1).trim() : '';
  return { q: a[0], a: a.slice(1).filter(Boolean), x };
}).filter(x => x.q && x.a.length > 1);
BC.parseR = s => {
  const l = BC.lines(s);
  return { t: l[0] || '', p: l[1] || '', q: BC.parseQ(l.slice(2).join('\n')) };
};
function U(grade, no, en, vi, o) {
  BC.units.push({
    id: `g${grade}u${no}`, grade, no, en, vi, s: o.s || '',
    v: BC.parseV(o.v), g: BC.lines(o.g).join('\n'), r: BC.parseR(o.r), q: BC.parseQ(o.q)
  });
}
