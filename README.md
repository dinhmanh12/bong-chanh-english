# Nam Giang English

Trang dạy và học tiếng Anh THCS (lớp 6 đến 9). Trang tĩnh, không cần cài đặt: mở `index.html` là chạy.

## Có gì
- 48 Unit, mỗi Unit tám tiết: từ vựng và phát âm, ngữ pháp, đọc hiểu, nói và viết, ôn tập và trò chơi, bài tập bốn mức, đọc nâng cao và dự án, giao tiếp và nghe.
- Học theo sách (`#/sach/6` đến `#/sach/9`, `js/sach.js`): chương trình cả năm theo bảy tiết của sách Global Success, bốn bài ôn tập mỗi khối (`#/sach/6/1`). Lịch tuần là dự kiến, sửa ở `SACH`.
- Tiết 8, giao tiếp và nghe: mẫu câu theo mục Everyday English, hội thoại, đoạn đọc, bài nghe, 10 từ thêm mỗi Unit. Dữ liệu ở `js/data/s6.js` đến `s9.js`, định dạng ghi ở đầu `js/data/sgk.js`. Từ ở đây không nối vào `u.v` để đề đánh số không đổi câu.
- Phần học sâu của mỗi Unit: 20 từ, cụm từ, hội thoại có câu hỏi nghe hiểu, ngữ pháp có bảng và lỗi hay gặp, bản dịch bài đọc, câu trả lời nói mẫu, dàn ý và bài viết mẫu. Dữ liệu ở `js/data/d6.js` đến `d9.js`, định dạng ghi ở đầu `js/data/deep.js`, phần hiển thị ở `js/deep.js`.
- Bài tập khó dần theo bốn mức: nhận biết, thông hiểu, vận dụng, vận dụng cao. Dữ liệu ở `js/data/b6.js` đến `b9.js`, định dạng ghi ở đầu `js/data/bank.js`.
- Kho câu hỏi bổ sung, 50 câu mỗi Unit: `js/data/m6.js` đến `m9.js`, định dạng ghi ở đầu `js/data/more.js`.
- Đề luyện (`#/de`): 312 đề 15 phút, 45 phút, giữa kì, cuối kì và ôn thi vào lớp 10. Đề được ghép từ hai kho câu hỏi theo số đề, nên cùng một số đề luôn ra cùng câu hỏi; sửa kho câu hỏi thì đề có thể đổi. Mã ở `js/luyen.js`.
- Cẩm nang ngữ pháp (`#/np`): 51 chủ điểm, 424 câu luyện. Dữ liệu ở `js/data/np.js`.
- Giáo án tám tiết mỗi Unit (tiết 8 dùng cho tiết tăng cường, không nằm trong phân phối 105 tiết), giáo án ôn tập, phân phối chương trình 105 tiết và bộ tạo đề kiểm tra: `js/plans.js`.
- Phiếu đánh giá cho phụ huynh (`#/gv/danh-gia`, `js/phieu.js`): nhập điểm từng buổi, tự xếp Đạt hoặc Chưa đạt theo điểm cần đạt, in cả lớp một tờ A4 ngang hoặc riêng từng em. `#/gv/danh-gia/em` xem điểm một em qua nhiều buổi. Phiếu lưu trên máy trước rồi gửi lên tài khoản giáo viên (`may-chu/phieu-danh-gia.sql`); hai máy sửa cùng một phiếu thì giữ cả hai bản.
- Khu giáo viên: sửa và thêm bài, giáo án từng tiết, trình chiếu, phiếu bài tập, giao bài bằng liên kết, sổ điểm, công cụ lớp học, sao lưu.

## Sửa nội dung cho mọi học sinh
1. Vào **Giáo viên > Dữ liệu**, tải `noi-dung.json`.
2. Tải tệp đó lên thư mục gốc của kho này, ghi đè tệp cũ.

Nội dung gốc nằm trong `js/data/`. Định dạng được ghi ở đầu tệp `js/data/dsl.js`.

## Nguồn
Trên web, phần nguồn và giấy phép nằm ở `nguon.html`, chân trang chỉ có một link nhỏ. Giữ trang này vì CC BY-SA và Arphic PL yêu cầu ghi nguồn.
Tên và thứ tự Unit theo khung sách Tiếng Anh 6–9 Global Success. Từ vựng kèm ví dụ, bài đọc, câu hỏi và giáo án được biên soạn riêng, không chép từ sách. Phông chữ Grandstander và Be Vietnam Pro theo giấy phép SIL OFL 1.1.


## Trang tiếng Trung
Nằm riêng trong `tieng-trung/`: 64 bài từ HSK 1 đến HSK 7-9, 11.079 từ, dữ liệu nét chữ, trò chơi và đề luyện.
- Bài học soạn trong `tieng-trung/nguon/hsk1.txt` đến `hsk7.txt`, từ vựng trong `nguon/tu-vung/`. Sửa xong, chạy `python3 nguon/build.py` trong `tieng-trung/` để tạo lại `data/`.
- Phần chi tiết của từng bài (câu ví dụ cho từ mới, bài thứ hai, ngữ pháp thêm, lỗi hay mắc, mẫu câu, chuyện văn hoá, bài viết mẫu) nằm trong `nguon/them/m1.txt` đến `m7.txt`; cú pháp ghi ở đầu `nguon/build.py`.
- Ngữ pháp bổ sung theo cấp nằm trong `nguon/np/g1.txt` đến `g7.txt` (đối chiếu với đề cương HSK mới, ví dụ tự soạn). Trang ngữ pháp gộp phần này với ngữ pháp trong bài.
- Bài đọc và câu ngữ pháp cho đề đánh số nằm trong `nguon/de/d1.txt` đến `d7.txt`: mỗi cấp 8 bài đọc và 24 câu.
- `zh-luyen.js`: 8 đề đánh số mỗi cấp, bản in kèm đáp án, luyện theo kỹ năng, trang ngữ pháp. Đề và bộ luyện tạo từ hạt giống cố định nên máy nào cũng ra cùng một đề; đổi dữ liệu hoặc cách rút câu thì đề cũng đổi theo. Điểm lưu ở `best["3.d2"]`, sao bộ luyện ở `sets["3.nghe.1"]`.
- Đổi js hoặc css thì tăng số `?v=` trong `tieng-trung/index.html`; đổi dữ liệu thì tăng cả số trong `zh-core.js`.
- Trang dùng chung `css/style.css`, `css/fonts.css`, `js/art.js` với phần tiếng Anh.
- Nguồn: danh sách từ HSK-3.0 và CC-CEDICT (CC BY-SA 4.0), Hán Việt hanviet-pinyin-words (MIT), Hanzi Writer (MIT), nét chữ Make Me a Hanzi (Arphic PL).

## Đăng nhập và lưu tiến độ
Dùng chung cho hai trang, chạy trên Supabase (dự án `nam-giang-english`). Học sinh dùng tên đăng nhập và mật khẩu, không cần email.
- `js/account.js`, `css/account.css`: hộp đăng nhập, bảng quá trình học, đồng bộ. Tệp này bọc `DB.save`, nên nạp sau `core.js` hoặc `zh-core.js`. Đổi tệp thì tăng `?v=` ở cả hai `index.html`.
- Được đồng bộ: điểm, sao, bài viết, bài học gần nhất, lịch sử học, từ đang ôn và điểm đề HSK. Thêm trường mới cần lưu thì khai báo trong `F` và `blank` của `js/account.js`.
- Không đồng bộ: sổ điểm, danh sách lớp, bài giáo viên tự sửa.
- `may-chu/csdl.sql`: bảng và quyền (mỗi người chỉ đọc, sửa được dòng của mình). `may-chu/tai-khoan/index.ts`: hàm tạo tài khoản, đặt lại mật khẩu bằng mã khôi phục, xoá tài khoản.
- Đăng nhập Google: nút tự hiện khi Google được bật trong Supabase, không cần sửa mã. Cần: OAuth client loại Web trong Google Cloud (redirect URI `https://xcnamhndoqxrmvkscidp.supabase.co/auth/v1/callback`), bật Google và Manual linking trong Supabase, và thêm `https://dinhmanh12.github.io/bong-chanh-english/**` vào Redirect URLs. Client Secret chỉ dán vào Supabase, không ghi vào kho này.
- Người vào bằng Google lần đầu có tên đăng nhập tự sinh dạng `gg` cộng 10 ký tự; tài khoản mật khẩu liên kết với Google trong Cài đặt tài khoản và giữ nguyên tiến độ.
- Khoá trong `js/account.js` là khoá công khai. Không bao giờ đưa khoá `service_role` hay `sb_secret_` vào kho này.

## Lớp học và trang giáo viên xem tiến độ
Trang ở **Giáo viên > Tiến độ lớp** (`#/gv/tien-do`, tệp `js/lop.js`). Xem được cả tiếng Anh và tiếng Trung.
- Mọi trang `#/gv` chỉ mở cho tài khoản giáo viên; khách và học sinh thấy trang đăng nhập hoặc ô nhập mã mời (`Teacher.view` trong `js/lop.js`). Đây là khoá ở giao diện: trang là trang tĩnh, kho mã công khai, nên nội dung soạn sẵn như đề và đáp án vẫn nằm trong các tệp `js/`. Dữ liệu học sinh thì do máy chủ khoá.
- Giáo viên tạo tài khoản như bình thường, rồi nhập mã mời một lần để mở quyền. Mọi giáo viên đều tạo được mã mời cho giáo viên khác ngay trên trang (mã dùng một lần, hạn 7 ngày).
- Giáo viên tạo lớp, gửi liên kết `?lop=MÃ`. Học sinh đăng nhập, đồng ý thì vào lớp, và tự rời lớp được trong hộp tài khoản (`js/account.js`).
- `may-chu/lop-hoc.sql`: bảng `teachers`, `teacher_codes`, `classes`, `members` và các hàm. Không ai đọc thẳng được các bảng này; mỗi hàm tự kiểm tra người gọi. Giáo viên chỉ xem được học sinh đang ở trong lớp mình tạo, và không nhận được bài viết của học sinh.
- Điểm do trình duyệt của học sinh gửi lên, dùng để theo dõi việc học, không nên dùng làm điểm thi. Khi hiển thị phải coi dữ liệu này là chưa tin được: chữ qua `esc`, số qua `N`.
- Cấp mã mời quản trị từ SQL: `insert into public.teacher_codes (hash, admin, expires_at) values (private.hash_code('MÃ 16 KÝ TỰ IN HOA'), true, now() + interval '14 days')`. Không ghi mã thật vào kho này.
