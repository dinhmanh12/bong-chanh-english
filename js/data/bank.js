/* Ngân hàng bài tập khó dần của từng Unit (tệp b6 đến b9)
   @1 Nhận biết:   câu hỏi|đáp án ĐÚNG|sai|sai|sai|=giải thích
   @2 Thông hiểu:  câu có ___|đáp án~đáp án khác|=giải thích
   @3 Vận dụng:    câu có [phần sai]|phần đúng|=giải thích   hoặc   câu gốc|câu mới có ___|đáp án~đáp án khác
   @4 Vận dụng cao: tên đoạn văn, dòng kế là đoạn có {đúng|sai|sai|sai}, các dòng sau là viết lại câu như @3
   @5 tên bài đọc nâng cao, dòng kế là bài đọc, các dòng sau là câu hỏi như @1
   @6 tên dự án|sản phẩm|bước|bước|bước */
BC.bank = {};
BC.parseW = s => BC.lines(s).map(l => {
  const a = l.split('|').map(x => x.trim()), x = a[a.length - 1].startsWith('=') ? a.pop().slice(1).trim() : '', all = a.pop().split('~').map(z => z.trim()).filter(Boolean);
  return a.length > 1 ? { t: 'rw', o: a[0], q: a[1], all, x } : { t: /\[.+\]/.test(a[0]) ? 'fix' : 'gap', q: a[0], all, x };
});
function B(id, s) {
  const p = {}; s.split(/^@/m).slice(1).forEach(b => { const i = b.indexOf('\n'); p[b[0]] = [b.slice(1, i < 0 ? undefined : i).trim(), i < 0 ? '' : b.slice(i + 1)]; });
  const d = BC.lines(p[4][1]), qs = []; const txt = d[0].replace(/\{([^}]+)\}/g, (_, o) => { qs.push(o.split('|').map(x => x.trim())); return `(${qs.length}) ______`; });
  const j = p[6][0].split('|').map(x => x.trim());
  BC.bank[id] = { a: BC.parseQ(p[1][1]), b: BC.parseW(p[2][1]), c: BC.parseW(p[3][1]), cl: { t: p[4][0], p: txt, q: qs }, d: BC.parseW(d.slice(1).join('\n')), r: BC.parseR(p[5][0] + '\n' + p[5][1]), pj: { t: j[0], o: j[1], s: j.slice(2) } };
}
