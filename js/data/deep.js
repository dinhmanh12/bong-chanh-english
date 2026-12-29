/* Phần học sâu của mỗi Unit, viết ở d6.js đến d9.js. D(mã Unit, nội dung), mỗi mục mở đầu bằng @ và một chữ:
   @v từ mở rộng: từ|loại|phiên âm|nghĩa|câu ví dụ          @c cụm từ: tiếng Anh = nghĩa
   @g ngữ pháp kĩ, mỗi điểm bắt đầu bằng # và theo đúng thứ tự của mục g trong g6.js đến g9.js
      * cách dùng    | hàng | của | bảng (hàng đầu là tiêu đề)    x câu sai → câu đúng (vì sao)    > ví dụ = nghĩa
   @d nhan đề|bối cảnh, rồi Tên: câu = nghĩa, rồi ? câu hỏi|đáp án ĐÚNG|sai|sai|sai
   @p mẹo phát âm, dòng > là câu luyện = nghĩa               @s câu trả lời mẫu cho ba câu hỏi nói = nghĩa
   @h mẫu câu hay dùng = nghĩa    @o dàn ý bài viết    @m bài viết mẫu    @t bản dịch bài đọc    @q câu hỏi đọc hiểu thêm
   Khi tải trang, từ của @v được nối vào sau từ trọng tâm và câu hỏi của @q nối vào bài đọc. */
BC.deep = {};
function D(id, text) {
  const S = {}; let k; BC.lines(text).forEach(l => { if (l[0] === '@') { k = l[1]; S[k] = l.length > 2 ? [l.slice(2).trim()] : []; } else S[k].push(l); });
  const pair = l => { const i = l.indexOf(' = '); return i < 0 ? { en: l, vi: '' } : { en: l.slice(0, i).trim(), vi: l.slice(i + 3).trim() }; };
  const g = []; S.g.forEach(l => { const c = l[0], t = l.slice(1).trim(); if (c === '#') return g.push({ u: [], tb: [], er: [], ex: [] }); const o = g[g.length - 1];
    if (c === '*') o.u.push(t); else if (c === '|') o.tb.push(t.split('|').map(x => x.trim())); else if (c === '>') o.ex.push(pair(t));
    else { const i = t.indexOf(' → '), r = t.slice(i + 3), m = /^(.*?[.!?”"]) \((.+)\)$/.exec(r); o.er.push({ no: t.slice(0, i), ok: m ? m[1] : r, why: m ? m[2] : '' }); } });
  const [t, st] = S.d[0].split('|'), u = BC.units.find(x => x.id === id), x = BC.parseV(S.v.join('\n')), q = BC.parseQ(S.q.join('\n'));
  BC.deep[id] = { v: x, c: S.c.map(pair), g, d: { t, st, l: S.d.slice(1).filter(l => l[0] !== '?').map(l => { const i = l.indexOf(':'); return { who: l.slice(0, i), ...pair(l.slice(i + 1)) }; }), q: BC.parseQ(S.d.filter(l => l[0] === '?').map(l => l.slice(1)).join('\n')) },
    p: { tip: S.p.filter(l => l[0] !== '>'), ex: S.p.filter(l => l[0] === '>').map(l => pair(l.slice(1))) }, s: S.s.map(pair), h: S.h.map(pair), o: S.o, m: S.m.join(' '), t: S.t.join(' ') };
  u.v.push(...x); u.r.q.push(...q);
}
