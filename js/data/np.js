/* Cẩm nang ngữ pháp. N(mã, lớp bắt đầu học, nhóm, tên, nội dung), mỗi dòng mở đầu bằng một dấu:
   * cách dùng     | hàng | của | bảng (hàng đầu là tiêu đề)     ~ dấu hiệu nhận biết hoặc mẹo nhớ     > ví dụ = nghĩa
   x câu sai → câu đúng (vì sao)     ? trắc nghiệm như @1 của bank.js     + điền từ, sửa lỗi, viết lại như @2 @3 của bank.js */
BC.np = [];
BC.npGroups = [['thi', 'Các thì'], ['dt', 'Động từ'], ['cau', 'Kiểu câu'], ['md', 'Mệnh đề và câu ghép'], ['danh', 'Danh từ, mạo từ, đại từ'], ['tt', 'Tính từ, trạng từ, so sánh'], ['gt', 'Giới từ'], ['tu', 'Cấu tạo từ và phát âm']];
function N(id, lop, nh, t, s) {
  const o = { id, lop, nh, t, u: [], tb: [], n: [], ex: [], er: [], a: [], b: [] }, pair = l => { const i = l.indexOf(' = '); return { en: l.slice(0, i).trim(), vi: l.slice(i + 3).trim() }; };
  BC.lines(s).forEach(l => { const c = l[0], x = l.slice(1).trim();
    if (c === '*') o.u.push(x); else if (c === '|') o.tb.push(x.split('|').map(z => z.trim())); else if (c === '~') o.n.push(x); else if (c === '>') o.ex.push(pair(x)); else if (c === '?') o.a.push(...BC.parseQ(x)); else if (c === '+') o.b.push(...BC.parseW(x));
    else { const i = x.indexOf(' → '), r = x.slice(i + 3), m = /^(.*?[.!?”"]) \((.+)\)$/.exec(r); o.er.push({ no: x.slice(0, i), ok: m ? m[1] : r, why: m ? m[2] : '' }); } });
  BC.np.push(o);
}
N('htd', 6, 'thi', 'Thì hiện tại đơn', `
* Thói quen, việc lặp lại: She walks to school every day.
* Sự thật luôn đúng: Water boils at 100°C.
* Lịch trình cố định của tàu xe, phim, trường học, kể cả khi nói về tương lai: The train leaves at six tomorrow.
* Trạng thái, cảm xúc, sở hữu: like, know, want, need, have, belong.
| Dạng | I / you / we / they | he / she / it
| Khẳng định | I work. | She works.
| Phủ định | They don't work. | He doesn't work.
| Câu hỏi | Do you work? | Does she work?
| Động từ to be | I am, you are, we are, they are | he is, she is, it is
| Thêm es | tận cùng o, s, x, z, ch, sh | goes, washes, watches
| Phụ âm + y | đổi y thành ies | study, studies (nhưng play, plays)
~ always, usually, often, sometimes, rarely, never, every day, once a week, on Mondays
~ Đã có do, does thì động từ chính về nguyên mẫu.
> My mother works in a hospital. = Mẹ mình làm việc ở bệnh viện.
> Cats don't like water. = Mèo không thích nước.
> What time does the film start? = Bộ phim bắt đầu lúc mấy giờ?
> He is always friendly to us. = Bạn ấy luôn thân thiện với chúng mình.
x She don't like fish. → She doesn't like fish. (Ngôi thứ ba số ít dùng doesn't)
x Does he goes to school by bus? → Does he go to school by bus? (Sau does là động từ nguyên mẫu)
x I am go to school every day. → I go to school every day. (Không dùng am trước động từ thường)
? My father ___ coffee every morning.|drinks|drink|is drink|drinking
? ___ your parents live in Hue?|Do|Does|Are|Is
? The Earth ___ around the sun.|goes|go|is go|going
? She ___ her homework at school.|never does|does never|never do|is never do
? How often ___ he ___ his teeth?|does / brush|does / brushes|do / brush|is / brush
+ My cousin ___ (watch) cartoons after dinner.|watches
+ We ___ (not have) lessons on Sunday.|don't have
+ The bus [leave] at 6.30 every morning.|leaves
+ [Is] your sister speak English?|Does
+ Nam is a fast runner.|Nam ___.|runs fast
`);
N('httd', 6, 'thi', 'Thì hiện tại tiếp diễn', `
* Việc đang xảy ra lúc nói: Listen! The baby is crying.
* Việc đang diễn ra trong giai đoạn này: I'm reading a good book this week.
* Kế hoạch đã sắp xếp trong tương lai gần: We're meeting Lan at six tonight.
* Với always, diễn tả lời phàn nàn: He is always losing his keys.
| Dạng | Công thức | Ví dụ
| Khẳng định | S + am / is / are + V-ing | They are playing chess.
| Phủ định | S + am / is / are + not + V-ing | She isn't sleeping.
| Câu hỏi | Am / Is / Are + S + V-ing? | Are you listening?
| Tận cùng e | bỏ e, thêm ing | make, making
| Một nguyên âm + một phụ âm | gấp đôi phụ âm cuối | run, running; sit, sitting
| Tận cùng ie | đổi ie thành y | lie, lying
~ now, at the moment, at present, right now, Look!, Listen!, this week
~ Không dùng tiếp diễn với like, love, hate, know, understand, want, need, believe, belong, have (có).
> Look! It's snowing. = Nhìn kìa! Tuyết đang rơi.
> My brother is learning to drive this month. = Tháng này anh mình đang học lái xe.
> What are you doing at the weekend? = Cuối tuần này bạn định làm gì?
> I'm not watching TV now. You can turn it off. = Mình không xem TV đâu. Bạn tắt đi cũng được.
x She is play the piano now. → She is playing the piano now. (Sau to be cần V-ing)
x I am knowing the answer. → I know the answer. (know chỉ trạng thái, không dùng tiếp diễn)
x They are runing in the park. → They are running in the park. (Gấp đôi n)
? Be quiet! The students ___ a test.|are doing|do|does|is doing
? I usually walk to school, but today I ___ a bike.|am riding|ride|rides|riding
? She ___ a new phone. She doesn't need one.|doesn't want|isn't wanting|don't want|not wants
? What ___ now? – He's cooking.|is he doing|does he do|he is doing|do he do
? We ___ to Da Nang next Monday. We've got the tickets.|are flying|fly often|flies|flew
+ Listen! Someone ___ (knock) at the door.|is knocking
+ The boys ___ (not swim) now. They are having lunch.|aren't swimming
+ She is [writeing] a letter.|writing
+ He [is liking] ice cream very much.|likes
+ My parents ___ (visit) my aunt this evening. They called her yesterday.|are visiting
`);
N('htht', 9, 'thi', 'Thì hiện tại hoàn thành', `
* Việc bắt đầu trong quá khứ, kéo dài đến nay: I have lived here since 2015.
* Kinh nghiệm từ trước đến giờ: She has been to Japan twice.
* Việc vừa xảy ra, hoặc đã xong mà không nói rõ lúc nào, kết quả còn ở hiện tại: I've lost my key.
* Sau so sánh nhất: This is the best film I have ever seen.
| Dạng | Công thức | Ví dụ
| Khẳng định | S + have / has + V3 | He has finished his work.
| Phủ định | S + haven't / hasn't + V3 | We haven't eaten yet.
| Câu hỏi | Have / Has + S + V3? | Have you ever tried surfing?
| for | for + khoảng thời gian | for two years, for a long time
| since | since + mốc thời gian | since Monday, since I was six
| been / gone | been: đã đến rồi về; gone: đã đi, chưa về | She has gone to the shop.
~ just, already, yet, ever, never, so far, recently, for, since, three times, It's the first time
~ Có mốc quá khứ rõ ràng (yesterday, in 2010, ago) thì dùng quá khứ đơn, không dùng thì này.
~ have / has been + V-ing nhấn mạnh việc kéo dài liên tục: It has been raining all day.
> I have just finished my homework. = Mình vừa làm xong bài tập.
> They haven't arrived yet. = Họ vẫn chưa đến.
> She has worked here for ten years. = Cô ấy đã làm ở đây mười năm.
> It's the first time I have flown. = Đây là lần đầu mình đi máy bay.
x I have seen him yesterday. → I saw him yesterday. (Có yesterday thì dùng quá khứ đơn)
x She has lived here since three years. → She has lived here for three years. (Khoảng thời gian dùng for)
x Have you ever ate durian? → Have you ever eaten durian? (Cần V3: eaten)
? We ___ each other since primary school.|have known|knew|know|has known
? He has ___ his report.|already finished|finished already yet|yet finished|already finish
? I haven't seen her ___ last summer.|since|for|in|ago
? ___ you ever been to Sa Pa?|Have|Has|Did|Are
? My parents ___ married for twenty years.|have been|has been|were|are
+ She ___ (write) three emails so far this morning.|has written
+ I ___ (not hear) from him recently.|haven't heard
+ They have [went] to the cinema. They will be back at ten.|gone
+ I started learning English five years ago.|I have ___ five years.|learned English for~learnt English for~been learning English for
+ This is my first visit to Hue.|I have never ___ before.|been to Hue~visited Hue
`);
N('qkd', 6, 'thi', 'Thì quá khứ đơn', `
* Việc đã xảy ra và kết thúc ở một thời điểm trong quá khứ: We moved here in 2018.
* Chuỗi việc nối tiếp nhau: She got up, had breakfast and left.
* Thói quen trong quá khứ: My grandfather walked to school every day.
| Dạng | Động từ thường | To be
| Khẳng định | S + V2 / V-ed | I / he / she / it was; you / we / they were
| Phủ định | S + didn't + V | wasn't, weren't
| Câu hỏi | Did + S + V? | Was she...? Were they...?
| Thêm ed | tận cùng e thì thêm d: liked | phụ âm + y đổi thành ied: studied
| Gấp đôi | stop, stopped; plan, planned | visit, visited (không gấp đôi)
| Bất quy tắc | go, went; see, saw; buy, bought | take, took; write, wrote; have, had
~ yesterday, last week, two days ago, in 2010, when I was a child
~ Đã có did, didn't thì động từ về nguyên mẫu.
> We went to the zoo last Sunday. = Chủ nhật trước chúng mình đi sở thú.
> She didn't come to the party. = Bạn ấy đã không đến bữa tiệc.
> Where did you buy this hat? = Bạn mua chiếc mũ này ở đâu?
> They were very tired after the trip. = Họ rất mệt sau chuyến đi.
x I didn't went to school. → I didn't go to school. (Sau didn't là nguyên mẫu)
x Did you saw him? → Did you see him? (Sau Did là nguyên mẫu)
x We was late yesterday. → We were late yesterday. (We đi với were)
? They ___ a new house two years ago.|bought|buy|have bought|buyed
? ___ you at home last night?|Were|Did|Was|Are
? He ___ the answer, so he kept quiet.|didn't know|didn't knew|doesn't knew|wasn't know
? When ___ the accident ___?|did / happen|did / happened|was / happen|does / happened
? She ___ up, put on her coat and left.|stood|stands|stand|was stand
+ My aunt ___ (teach) Maths from 2005 to 2015.|taught
+ We ___ (not be) at school yesterday.|weren't
+ I [studyed] for the test last night.|studied
+ She [writes] me a letter last month.|wrote
+ It's three years since I last visited Hue.|I last ___ ago.|visited Hue three years
`);
N('qktd', 8, 'thi', 'Thì quá khứ tiếp diễn', `
* Việc đang diễn ra tại một thời điểm xác định trong quá khứ: At 8 p.m. last night, I was doing my homework.
* Việc đang diễn ra thì có việc khác xen vào: I was sleeping when the phone rang.
* Hai việc cùng diễn ra song song: While Mum was cooking, Dad was cleaning.
| Dạng | Công thức | Ví dụ
| Khẳng định | S + was / were + V-ing | They were singing.
| Phủ định | S + wasn't / weren't + V-ing | He wasn't listening.
| Câu hỏi | Was / Were + S + V-ing? | Were you sleeping?
| when | việc dài (tiếp diễn) + when + việc ngắn (quá khứ đơn) | I was reading when he came.
| while | while + việc dài (tiếp diễn) | While I was reading, he came.
~ at this time yesterday, at 7 p.m. last Sunday, while, when
> We were having dinner when the lights went out. = Chúng mình đang ăn tối thì mất điện.
> What were you doing at nine last night? = Chín giờ tối qua bạn đang làm gì?
> While she was walking home, it began to rain. = Khi bạn ấy đang đi bộ về nhà thì trời bắt đầu mưa.
> They weren't paying attention. = Họ đã không chú ý.
x While I cooked, the phone was ringing once. → While I was cooking, the phone rang. (Việc dài dùng tiếp diễn, việc ngắn dùng quá khứ đơn)
x They was playing football. → They were playing football. (They đi với were)
x When I came, she was slept. → When I came, she was sleeping. (Cần V-ing)
? I ___ a shower when the postman came.|was having|had|have|am having
? What ___ at 10 a.m. yesterday?|were they doing|did they|they were doing|are they doing
? She cut her finger while she ___ vegetables.|was chopping|chopped to|is chopping|chops
? While we were walking, we ___ an old friend.|met|were meeting|meet|have met
? They ___ TV when the earthquake happened.|weren't watching|didn't watching|wasn't watching|not watched
+ At this time last week, we ___ (lie) on the beach.|were lying
+ He fell when he ___ (climb) the tree.|was climbing
+ I was doing the washing-up when I [was breaking] a plate.|broke
+ My brothers [was sleeping] at that time.|were sleeping
+ During dinner, the phone rang.|While we ___ dinner, the phone rang.|were having~were eating
`);
N('qkht', 9, 'thi', 'Thì quá khứ hoàn thành', `
* Việc xảy ra trước một việc khác trong quá khứ: The train had left when we arrived.
* Hay gặp trong lời nói gián tiếp, khi câu gốc ở quá khứ đơn hoặc hiện tại hoàn thành.
| Dạng | Công thức | Ví dụ
| Khẳng định | S + had + V3 | She had gone.
| Phủ định | S + hadn't + V3 | They hadn't eaten.
| Câu hỏi | Had + S + V3? | Had you met him before?
| Trước, sau | việc xảy ra trước: had + V3 | việc xảy ra sau: quá khứ đơn
~ before, after, by the time, when, already, by 2010
~ Khi before, after đã cho biết rõ thứ tự thì dùng quá khứ đơn cũng được: After he locked the door, he left.
> When I got home, everyone had gone to bed. = Khi mình về đến nhà, mọi người đã đi ngủ.
> She was sad because she had lost her cat. = Bạn ấy buồn vì đã làm lạc con mèo.
> By 2020, they had built three schools. = Đến năm 2020, họ đã xây xong ba ngôi trường.
> Had you ever seen snow before that trip? = Trước chuyến đi đó bạn đã từng thấy tuyết chưa?
x When we arrived, the film has started. → When we arrived, the film had started. (Mốc là quá khứ nên dùng had)
x He had went home before I came. → He had gone home before I came. (Cần V3: gone)
? By the time the doctor came, the fever ___.|had gone|has gone|goes|was go
? I was hungry because I ___ breakfast.|hadn't had|haven't had|don't have|didn't had
? She told me she ___ that film before.|had seen|has seen|sees|had saw
? After they ___ the work, they went home.|had finished|have finished|finish|had finish
? It was the first time he ___ a plane.|had taken|has taken|takes|had took
+ He couldn't get in because he ___ (forget) his key.|had forgotten
+ The match ___ (already start) when I turned on the TV.|had already started
+ When I met her, she had [live] there for ten years.|lived
+ He washed the car, then he went out.|After he ___ the car, he went out.|had washed~washed
`);
N('tld', 6, 'thi', 'Thì tương lai đơn', `
* Dự đoán: I think people will live on Mars.
* Quyết định ngay lúc nói: It's cold. I'll close the window.
* Lời hứa, đề nghị giúp: I'll carry that bag for you.
| Dạng | Công thức | Ví dụ
| Khẳng định | S + will + V | She will come.
| Phủ định | S + won't + V | It won't rain.
| Câu hỏi | Will + S + V? | Will they win?
| Có thể, chưa chắc | S + might / may + V | We might be late.
~ tomorrow, next year, in 2050, soon, in the future; I think, I hope, I'm sure, perhaps
> Robots will do most of the housework. = Robot sẽ làm phần lớn việc nhà.
> I won't tell anyone. = Mình sẽ không nói với ai.
> Will you be at home this evening? = Tối nay bạn có ở nhà không?
> Perhaps we'll travel by flying cars. = Có lẽ chúng ta sẽ đi lại bằng ô tô bay.
x She will goes with us. → She will go with us. (Sau will là nguyên mẫu)
x I will to help you. → I will help you. (Sau will không có to)
x When she will come, I will tell her. → When she comes, I will tell her. (Mệnh đề when chỉ tương lai dùng hiện tại đơn)
? “The phone is ringing.” – “I ___ it.”|'ll answer|answer to|am answer|answered
? I think it ___ sunny tomorrow.|will be|is be|will|be
? ___ people travel to other planets in 2100?|Will|Do|Are|Did
? I promise I ___ late again.|won't be|don't be|won't|am not be
? She ___ come, but she isn't sure.|might|will|must to|is
+ In 2040, students ___ (not need) to carry heavy books.|won't need
+ Wait a minute. I ___ (help) you with that box.|will help
+ My sister will [becomes] a doctor.|become
+ I'm sure our team is going to win.|Our team ___, I'm sure.|will win
+ Perhaps he will come late.|He ___ late.|might come~may come
`);
N('gan', 7, 'thi', 'Be going to và cách nói tương lai', `
* be going to: dự định đã có từ trước: I'm going to learn the guitar this summer.
* be going to: đoán dựa vào dấu hiệu trước mắt: Look at those clouds! It's going to rain.
* Hiện tại tiếp diễn: lịch hẹn đã sắp xếp với người khác.
* Hiện tại đơn: lịch tàu xe, chương trình.
| Tình huống | Dùng | Ví dụ
| Quyết định ngay lúc nói | will | OK, I'll do it.
| Dự định có sẵn | be going to | I'm going to paint my room.
| Đã hẹn, đã đặt vé | be + V-ing | I'm seeing the dentist at four.
| Lịch cố định | hiện tại đơn | The plane lands at 9.15.
~ Hỏi: am, is, are + S + going to + V? Phủ định: thêm not sau to be.
> We are going to build a new house next year. = Năm sau nhà mình định xây nhà mới.
> Be careful! You're going to fall. = Cẩn thận! Bạn sắp ngã đấy.
> She isn't going to sell her bike. = Bạn ấy không định bán xe đạp.
> What time does the show begin tonight? = Tối nay buổi diễn bắt đầu lúc mấy giờ?
x I going to visit my aunt. → I'm going to visit my aunt. (Thiếu to be)
x Look! That tree will fall! It is moving. → Look! That tree is going to fall! (Có dấu hiệu trước mắt)
? Why are you filling that bucket? – I ___ the car.|'m going to wash|wash|washed|will to wash
? Look out! That glass ___ off the table.|is going to fall|falls|fell|will to fall
? We ___ dinner with the Smiths tonight. They invited us last week.|are having|have usually|had|has
? The museum ___ at 9 a.m. tomorrow, according to the website.|opens|is open to|opening|has opened
? “We have no milk.” – “Really? I ___ some.”|'ll get|'m getting always|get|got
+ They ___ (be going to / move) to Ha Noi next month.|are going to move
+ She is going [visit] her grandma on Sunday.|to visit
+ He has a plan to study abroad.|He ___ study abroad.|is going to
+ It's very cloudy. It ___ (rain).|is going to rain
`);
N('used', 9, 'thi', 'Used to và be used to', `
* used to + V: thói quen hoặc trạng thái trong quá khứ, nay không còn: I used to be afraid of dogs.
* be used to + V-ing: đã quen với việc gì: She is used to getting up early.
* get used to + V-ing: đang dần quen: You'll get used to living here.
| Dạng | Công thức | Ví dụ
| Khẳng định | S + used to + V | He used to smoke.
| Phủ định | S + didn't use to + V | We didn't use to have a car.
| Câu hỏi | Did + S + use to + V? | Did you use to live here?
| Đã quen | S + be used to + V-ing / danh từ | I'm used to the noise.
~ Sau did, didn't viết use to, không có d.
> There used to be a lake here. = Ngày trước ở đây có một cái hồ.
> My father didn't use to cook. = Trước kia bố mình không nấu ăn.
> They are used to the cold weather. = Họ đã quen với thời tiết lạnh.
x I use to play chess when I was small. → I used to play chess when I was small. (Khẳng định cần used)
x She is used to get up early. → She is used to getting up early. (be used to + V-ing)
? People ___ travel on horseback a hundred years ago.|used to|use to|are used to|used
? Did your grandmother ___ live in a cottage?|use to|used to|using to|be used to
? He is used to ___ alone.|living|live|lived|lives
? We ___ have the Internet when I was five.|didn't use to|didn't used to|don't use to|weren't used to
+ She ___ (use to / have) long hair, but now it's short.|used to have
+ I'm not used to [eat] spicy food.|eating
+ My uncle lived in Hue, but he doesn't live there now.|My uncle ___ in Hue.|used to live
+ Spicy food isn't strange to me any more.|I'm ___ spicy food.|used to eating~used to
`);
N('be', 6, 'dt', 'To be, have got và there is / there are', `
* to be nói tên, tuổi, nghề, tính chất, vị trí: She is twelve. The book is on the desk.
* have / have got nói sự sở hữu và đặc điểm: He has (got) blue eyes.
* there is / there are nói có cái gì ở đâu: There is a park near my house.
| | Số ít | Số nhiều
| Khẳng định | There is a lamp. | There are two lamps.
| Phủ định | There isn't a lamp. | There aren't any lamps.
| Câu hỏi | Is there a lamp? | Are there any lamps?
| Không đếm được | There is some milk. | There isn't any milk.
| have got | He has got a bike. | They have got bikes.
~ Khi liệt kê, chia theo danh từ đứng gần nhất: There is a bed and two chairs in the room.
> There are thirty students in my class. = Lớp mình có ba mươi học sinh.
> Is there a bank near here? = Gần đây có ngân hàng không?
> My sister has short hair. = Chị mình tóc ngắn.
x There is three books on the table. → There are three books on the table. (Danh từ số nhiều)
x There have a cinema in my town. → There is a cinema in my town. (Không dùng have sau there)
x I have twelve years old. → I am twelve years old. (Nói tuổi dùng to be)
? There ___ some water in the bottle.|is|are|have|be
? ___ there any eggs in the fridge?|Are|Is|Do|Have
? My cousins ___ very friendly.|are|is|have|be
? There ___ a sofa and two armchairs in the living room.|is|are|have|has
+ There ___ (not be) any milk left.|isn't
+ She [is] long black hair.|has
+ My school has twenty classrooms.|There ___ in my school.|are twenty classrooms
+ There is a big garden behind the house.|The house ___ behind it.|has a big garden~has got a big garden
`);
N('can', 7, 'dt', 'Can, could, may, might', `
* can: khả năng ở hiện tại, xin phép thân mật: I can swim. Can I sit here?
* could: khả năng trong quá khứ, nhờ hoặc xin phép lịch sự: Could you help me?
* may / might: có thể xảy ra nhưng chưa chắc: It may rain. She might be at home.
* may: xin phép trang trọng: May I come in?
| Ý nghĩa | Hiện tại | Quá khứ hoặc nhẹ hơn
| Khả năng | can, can't | could, couldn't
| Xin phép | Can I...? May I...? | Could I...?
| Nhờ việc | Can you...? | Could you...?
| Đoán | may (khoảng 50%) | might (ít chắc hơn)
~ Sau các từ này luôn là động từ nguyên mẫu không to, không thêm s.
~ be able to thay cho can ở các thì khác: You will be able to drive when you're eighteen.
> My brother could read when he was four. = Em mình biết đọc từ khi bốn tuổi.
> We might go camping if the weather is nice. = Nếu trời đẹp, có thể chúng mình sẽ đi cắm trại.
> Could you speak more slowly, please? = Bạn nói chậm hơn được không?
x She can to dance. → She can dance. (Không có to)
x He cans swim. → He can swim. (Không thêm s)
x I couldn't came. → I couldn't come. (Sau couldn't là nguyên mẫu)
? ___ you swim when you were six?|Could|Can|May|Might
? She isn't in her room. She ___ be in the garden.|might|can't|mustn't|could to
? ___ I use your phone, please?|May|Will|Must|Would
? One day people will ___ live on the Moon.|be able to|can|could|able to
+ I'm sorry, I ___ (can, thể phủ định) come yesterday because I was ill.|couldn't
+ Nam can [plays] three instruments.|play
+ Perhaps she knows the answer.|She ___ the answer.|may know~might know
+ He is able to run very fast.|He ___ very fast.|can run
`);
N('must', 6, 'dt', "Must, have to, mustn't, needn't", `
* must: bắt buộc, do người nói hoặc nội quy: You must wear a helmet.
* have to: bắt buộc do hoàn cảnh bên ngoài: I have to get up at five to catch the bus.
* mustn't: cấm: You mustn't smoke here.
* don't have to / needn't: không cần, làm cũng được: You don't have to come if you're busy.
| | Hiện tại | Quá khứ | Tương lai
| Bắt buộc | must / have to | had to | will have to
| Không cần | needn't / don't have to | didn't have to | won't have to
| Cấm | mustn't | couldn't | mustn't
~ mustn't là cấm, don't have to là không cần. Hai cụm này khác hẳn nhau.
~ must còn để suy đoán chắc chắn: You must be tired after that long trip.
> We have to wear uniforms on Mondays. = Thứ hai chúng mình phải mặc đồng phục.
> You mustn't feed the animals. = Bạn không được cho thú ăn.
> She didn't have to wait long. = Cô ấy không phải đợi lâu.
x You must to be quiet. → You must be quiet. (Sau must không có to)
x He have to go now. → He has to go now. (Ngôi thứ ba số ít dùng has to)
x I must stay at home yesterday. → I had to stay at home yesterday. (Quá khứ dùng had to)
? It's a holiday. We ___ go to school today.|don't have to|mustn't|must|have to
? You ___ touch that wire. It's dangerous!|mustn't|needn't|must|don't have to
? She ___ look after her brother last night.|had to|must|has to|have to
? ___ you have to wear a uniform?|Do|Must|Are|Have
+ My father ___ (have to) work late every Friday.|has to
+ You must [finishing] this today.|finish
+ It isn't necessary to book a table.|You don't ___ a table.|have to book~need to book
+ Parking is not allowed here.|You ___ here.|mustn't park~must not park
`);
N('should', 6, 'dt', 'Should, ought to, had better', `
* should / shouldn't + V: khuyên nên hoặc không nên.
* ought to + V: nghĩa như should, ít dùng hơn.
* had better (not) + V: khuyên mạnh, nếu không nghe sẽ có hậu quả.
| Cấu trúc | Khẳng định | Phủ định
| should | You should rest. | You shouldn't stay up late.
| ought to | You ought to rest. | You ought not to stay up late.
| had better | You'd better rest. | You'd better not stay up late.
~ Hỏi xin lời khuyên: What should I do? Should I call her?
> You should drink more water. = Bạn nên uống nhiều nước hơn.
> We'd better leave now, or we'll miss the bus. = Ta nên đi ngay, không thì lỡ xe.
> Children shouldn't eat too many sweets. = Trẻ em không nên ăn quá nhiều kẹo.
x You should to see a doctor. → You should see a doctor. (Sau should không có to)
x You had better to go. → You had better go. (Sau had better không có to)
x You don't should shout. → You shouldn't shout. (Phủ định là shouldn't)
? You look ill. You ___ go to bed.|should|shouldn't|must to|can't
? It's cold outside. You'd ___ wear a coat.|better|should|rather to|ought
? You ___ to apologise to her.|ought|should|had better|must
? What ___ we do to save energy?|should|ought|are|have
+ You ___ (should, thể phủ định) play loud music at night.|shouldn't
+ She should [exercises] more.|exercise
+ It's a good idea to learn some Thai before the trip.|You ___ some Thai before the trip.|should learn~ought to learn
+ If I were you, I wouldn't buy that phone.|You ___ that phone.|shouldn't buy~should not buy
`);
N('vingto', 9, 'dt', 'Động từ + V-ing hay + to V', `
* Một số động từ chỉ đi với V-ing, một số chỉ đi với to V, phải học theo nhóm.
* Sau giới từ luôn dùng V-ing: She is good at drawing.
* Sau động từ khuyết thiếu, let, make là nguyên mẫu không to: Mum lets me go out.
| Nhóm | Động từ
| + V-ing | enjoy, finish, avoid, mind, suggest, practise, dislike, detest, fancy, keep, can't stand, give up, spend time
| + to V | want, decide, hope, plan, agree, promise, refuse, learn, offer, need, would like, manage, afford
| Cả hai, nghĩa gần giống | like, love, hate, prefer, start, begin, continue
| + người + to V | ask, tell, want, advise, invite, allow, encourage, remind
| + người + V | let, make, help (có thể thêm to)
~ Khác nghĩa: stop V-ing (thôi hẳn), stop to V (dừng lại để làm); remember V-ing (nhớ là đã làm), remember to V (nhớ phải làm).
~ would like + to V, nhưng like + V-ing.
> I enjoy listening to music. = Mình thích nghe nhạc.
> They decided to stay at home. = Họ quyết định ở nhà.
> Remember to lock the door! = Nhớ khoá cửa nhé!
> My teacher encouraged me to join the contest. = Cô động viên mình tham gia cuộc thi.
x I enjoy to swim. → I enjoy swimming. (enjoy + V-ing)
x She wants going home. → She wants to go home. (want + to V)
x My mum let me to watch TV. → My mum let me watch TV. (let + người + nguyên mẫu)
? Would you mind ___ the window?|opening|to open|open|opened
? He promised ___ me with my homework.|to help|helping|help|helped
? She is interested in ___ photos.|taking|to take|take|took
? The film made me ___.|cry|to cry|crying|cried
? We stopped ___ a rest because we were tired.|to have|having|have|had
+ I can't afford ___ (buy) a new laptop.|to buy
+ They finished ___ (paint) the wall at noon.|painting
+ My parents don't allow me [stay] out late.|to stay
+ She suggested [to eat] out.|eating
+ Watching cartoons is fun for my brother.|My brother enjoys ___.|watching cartoons
`);
N('cumdt', 9, 'dt', 'Cụm động từ (phrasal verbs)', `
* Cụm động từ gồm động từ và một hoặc hai từ nhỏ như up, off, on. Nghĩa thường khác nghĩa từng từ.
* Nếu tách được, đại từ phải đứng giữa: turn it off, không viết turn off it.
| Cụm | Nghĩa | Cụm | Nghĩa
| get up | thức dậy | turn on / off | bật / tắt
| look after | chăm sóc | look for | tìm
| look up | tra cứu | look forward to + V-ing | mong đợi
| give up | từ bỏ | take care of | chăm sóc
| pass down, hand down | truyền lại | set up | thành lập
| get on with | hoà thuận với | run out of | hết, cạn
| come down with | mắc bệnh | cut down on | cắt giảm
| carry out | tiến hành | find out | tìm ra
| put on / take off | mặc vào / cởi ra | put off | hoãn
| go on | tiếp tục | grow up | lớn lên
~ Học cụm động từ kèm một câu ví dụ sẽ nhớ lâu hơn học nghĩa rời.
> I'm looking forward to meeting you. = Mình rất mong được gặp bạn.
> We have run out of sugar. = Nhà mình hết đường rồi.
> The students carried out a survey. = Học sinh đã tiến hành một khảo sát.
> Please turn it down. It's too loud. = Vặn nhỏ lại giúp mình, to quá.
x Turn off it, please. → Turn it off, please. (Đại từ đứng giữa)
x I look forward to see you. → I look forward to seeing you. (look forward to + V-ing)
x She takes after her sick mother every day. → She looks after her sick mother every day. (take after là giống ai, look after là chăm sóc)
? Could you ___ my cat while I'm away?|look after|look for|look up|look like
? He has ___ smoking.|given up|put on|turned up|taken off
? If you don't know the word, look ___ in a dictionary.|it up|up it|it for|after it
? The meeting was ___ until Friday because of the storm.|put off|put on|taken off|turned off
? We need to cut ___ sugar.|down on|down in|off of|up with
+ My shoes were dirty, so I took them ___.|off
+ He gets on well [to] his classmates.|with
+ The scientists did an experiment.|The scientists ___ out an experiment.|carried
+ I'm eager to see you soon.|I'm looking ___ you soon.|forward to seeing
`);
N('menh', 6, 'dt', 'Câu mệnh lệnh, rủ rê, đề nghị', `
* Mệnh lệnh dùng động từ nguyên mẫu, không có chủ ngữ: Open your books.
* Cấm hoặc ngăn: Don't + V. Thêm please cho lịch sự.
* Rủ rê: Let's + V; Shall we + V?; Why don't we + V?; How about / What about + V-ing?
| Mục đích | Mẫu câu | Trả lời
| Ra lệnh, hướng dẫn | Turn left. Don't run! | OK. / Sorry.
| Rủ | Let's go swimming. | Great idea! / I'm sorry, I can't.
| Rủ | How about going to the park? | Sounds good.
| Mời | Would you like some tea? | Yes, please. / No, thanks.
| Mời | Would you like to join us? | I'd love to.
| Giúp | Shall I open the door? | Yes, thank you.
~ Sau Let's, Shall we, Why don't we là nguyên mẫu; sau How about là V-ing.
> Don't touch the paintings, please. = Xin đừng chạm vào tranh.
> Let's not argue. = Chúng ta đừng cãi nhau.
> Why don't we take a taxi? = Sao mình không đi taxi nhỉ?
x Doesn't run in the hall! → Don't run in the hall! (Mệnh lệnh phủ định luôn là Don't)
x Let's going home. → Let's go home. (Let's + V)
x What about play chess? → What about playing chess? (What about + V-ing)
? ___ talk in the library.|Don't|Doesn't|Not|No
? How about ___ a pizza?|ordering|order|to order|ordered
? ___ we meet at the station?|Shall|Let's|Would|How about
? Would you like ___ to my party?|to come|coming|come|came
+ ___ (be) careful! The floor is wet.|Be
+ Why don't we [watching] a film?|watch
+ Let's have a picnic.|How about ___ a picnic?|having
+ You mustn't open that box.|___ that box!|Don't open~Do not open
`);
N('wh', 6, 'cau', 'Câu hỏi có từ để hỏi (Wh-questions)', `
* Từ để hỏi đứng đầu, sau đó là trợ động từ, chủ ngữ, động từ.
* Khi hỏi về chủ ngữ (ai làm, cái gì xảy ra) thì không cần trợ động từ: Who broke the window?
| Từ hỏi | Hỏi về | Ví dụ
| What | cái gì, việc gì | What do you do?
| Who / Whose | ai / của ai | Whose bag is this?
| Where / When | ở đâu / khi nào | Where does she live?
| Why | lí do | Why are you late?
| Which | cái nào (có lựa chọn) | Which bus goes to the zoo?
| How | thế nào, bằng cách nào | How do you go to school?
| How much / many | bao nhiêu | How many pens are there?
| How often / long / far | tần suất / bao lâu / bao xa | How often do you swim?
| How old / tall / heavy | tuổi / cao / nặng | How tall is he?
~ Trật tự: từ hỏi + trợ động từ + chủ ngữ + động từ nguyên mẫu.
> How long does it take to get there? = Đi đến đó mất bao lâu?
> Who called me last night? = Tối qua ai gọi cho mình?
> What is your teacher like? = Cô giáo bạn tính tình thế nào?
x Where you live? → Where do you live? (Thiếu trợ động từ)
x Who did break the vase? → Who broke the vase? (Hỏi chủ ngữ thì không dùng did)
x How many money do you have? → How much money do you have? (money không đếm được)
? ___ is your birthday? – In May.|When|Where|What|Which
? ___ book is this? – It's Lan's.|Whose|Who|Who's|Which one
? How ___ is it to the beach? – Two kilometres.|far|long|much|often
? ___ do you usually have for breakfast?|What|Who|When|How
? Who ___ the cake? – My mum did.|made|did make|makes did|did made
+ How ___ does the film last? – Ninety minutes.|long
+ Why [does] you like this song?|do
+ What time [the lesson starts]?|does the lesson start
+ I go to the dentist twice a year. (Đặt câu hỏi)|How ___ to the dentist?|often do you go
`);
N('yn', 7, 'cau', 'Câu hỏi Yes/No', `
* Câu hỏi chỉ cần trả lời Yes hoặc No, đảo trợ động từ hoặc to be lên đầu.
* Trả lời ngắn lặp lại đúng trợ động từ của câu hỏi.
| Thì | Câu hỏi | Trả lời ngắn
| to be | Are you ready? | Yes, I am. / No, I'm not.
| Hiện tại đơn | Does he like tea? | Yes, he does. / No, he doesn't.
| Quá khứ đơn | Did they win? | Yes, they did. / No, they didn't.
| Tiếp diễn | Is she sleeping? | Yes, she is. / No, she isn't.
| Hoàn thành | Have you eaten? | Yes, I have. / No, I haven't.
| Khuyết thiếu | Can you swim? | Yes, I can. / No, I can't.
~ Trả lời Yes thì không viết tắt: Yes, I am (không viết Yes, I'm).
> Did you enjoy the festival? = Bạn có thích lễ hội không?
> Is there a lift in this building? = Toà nhà này có thang máy không?
x Do she like music? → Does she like music? (Ngôi thứ ba số ít)
x Did you be at home? → Were you at home? (to be không đi với did)
x Are you like fish? → Do you like fish? (like là động từ thường)
? ___ your brother play the drums?|Does|Do|Is|Are
? Did you see the parade? – Yes, I ___.|did|do|saw|was
? ___ they at the concert last night?|Were|Did|Was|Are
? Is he a doctor? – No, he ___.|isn't|doesn't|not|wasn't being
+ ___ (be) it cold in Moscow now? – Yes, it is.|Is
+ Did she [bought] a costume?|buy
+ They visited the museum. (Đổi thành câu hỏi)|___ the museum?|Did they visit
+ She can speak Thai. (Đổi thành câu hỏi)|___ Thai?|Can she speak
`);
N('tag', 9, 'cau', 'Câu hỏi đuôi (tag questions)', `
* Dùng để xác nhận lại điều vừa nói: You're a student, aren't you?
* Vế trước khẳng định thì đuôi phủ định, vế trước phủ định thì đuôi khẳng định.
* Đuôi dùng cùng trợ động từ và đại từ thay cho chủ ngữ.
| Câu chính | Đuôi
| She is kind, | isn't she?
| They don't smoke, | do they?
| He went home, | didn't he?
| You have met Nam, | haven't you?
| I am late, | aren't I?
| Let's go, | shall we?
| Open the door, | will you?
| Nobody called, | did they?
~ never, rarely, hardly, nobody, nothing mang nghĩa phủ định nên đuôi khẳng định.
~ This, that đổi thành it; these, those đổi thành they; there giữ nguyên.
> It's a beautiful day, isn't it? = Hôm nay đẹp trời nhỉ?
> You can swim, can't you? = Bạn biết bơi mà, đúng không?
> He never eats meat, does he? = Anh ấy không bao giờ ăn thịt, phải không?
x She likes tea, isn't she? → She likes tea, doesn't she? (likes đi với does)
x He never lies, doesn't he? → He never lies, does he? (never mang nghĩa phủ định)
? Your sister works here, ___?|doesn't she|isn't she|does she|didn't she
? They haven't left yet, ___?|have they|haven't they|do they|did they
? Let's take a photo, ___?|shall we|will we|don't we|do we
? There is a bank near here, ___?|isn't there|isn't it|is there|doesn't there
+ You were at home last night, ___ you?|weren't
+ Nam bought a new bike, ___?|didn't he
+ This is your book, isn't [this]?|it
`);
N('it', 7, 'cau', 'Chủ ngữ giả It', `
* It chỉ thời gian, ngày tháng, thời tiết, khoảng cách: It's five o'clock. It's raining.
* It + take + người + thời gian + to V: ai mất bao lâu để làm gì.
* It + be + tính từ + (for ai) + to V: làm việc gì thì thế nào.
| Dùng cho | Ví dụ | Viết lại
| Khoảng cách | It is 3 km from here to the lake. | The distance from here to the lake is 3 km.
| Thời gian cần | It took me two hours to finish. | I spent two hours finishing.
| Nhận xét | It is easy to learn. | Learning is easy.
~ spend + thời gian + V-ing, nhưng It takes + thời gian + to V.
> How far is it from your house to the market? = Từ nhà bạn đến chợ bao xa?
> It takes me ten minutes to walk to school. = Mình đi bộ đến trường mất mười phút.
> It's dangerous to swim here. = Bơi ở đây nguy hiểm.
x There is 5 km from here to the zoo. → It is 5 km from here to the zoo. (Chỉ khoảng cách dùng It)
x It takes me an hour doing my homework. → It takes me an hour to do my homework. (It takes + to V)
? ___ is very cold today.|It|There|This day|That
? It ___ us three hours to get there yesterday.|took|spent|takes|cost
? It is important ___ on time.|to be|being to|be|been
? I spent an hour ___ the kitchen.|cleaning|to clean|clean|cleaned
+ How far is ___ from Hue to Da Nang?|it
+ It is difficult [understand] this poem.|to understand
+ She spent two days making this cake.|It took ___ this cake.|her two days to make
+ Learning to cook is useful.|It is ___ to cook.|useful to learn
`);
N('bd', 9, 'cau', 'Câu bị động', `
* Dùng khi việc quan trọng hơn người làm, hoặc không biết ai làm: My bike was stolen.
* Công thức chung: be (chia theo thì) + V3. Người làm thêm bằng by.
* Cách đổi: tân ngữ lên làm chủ ngữ, be chia theo thì của câu gốc, động từ về V3.
| Thì | Chủ động | Bị động
| Hiện tại đơn | They clean the room. | The room is cleaned.
| Hiện tại tiếp diễn | They are cleaning the room. | The room is being cleaned.
| Hiện tại hoàn thành | They have cleaned the room. | The room has been cleaned.
| Quá khứ đơn | They cleaned the room. | The room was cleaned.
| Tương lai đơn | They will clean the room. | The room will be cleaned.
| Khuyết thiếu | They must clean the room. | The room must be cleaned.
~ Bỏ by people, by them, by someone vì không cho thêm thông tin.
~ Thứ tự: nơi chốn + by ai + thời gian: The bridge was built here by local people in 1990.
> English is spoken all over the world. = Tiếng Anh được nói khắp thế giới.
> This temple was built in the 11th century. = Ngôi đền này được xây vào thế kỉ 11.
> The results will be announced tomorrow. = Kết quả sẽ được công bố ngày mai.
> Rubbish must be put in the bin. = Rác phải được bỏ vào thùng.
x The house built in 1990. → The house was built in 1990. (Thiếu to be)
x The letter was wrote by Lan. → The letter was written by Lan. (Cần V3)
x The accident was happened last night. → The accident happened last night. (happen không có dạng bị động)
? The Harry Potter books ___ by J. K. Rowling.|were written|wrote|were wrote|are writing
? Rice ___ in many Asian countries.|is grown|grows by|is growing|grew
? The new bridge ___ next year.|will be opened|will open by|is opened to|will opened
? The trees must ___ every day.|be watered|water|be water|watered
? Our school ___ right now.|is being painted|is painting|was painted|paints
+ This photo ___ (take) in Sa Pa last year.|was taken
+ The windows are [clean] every week.|cleaned
+ People make chocolate from cocoa beans.|Chocolate ___ from cocoa beans.|is made
+ Someone stole my bag yesterday.|My bag ___ yesterday.|was stolen
+ They have finished the report.|The report ___.|has been finished
`);
N('tt1', 8, 'cau', 'Câu tường thuật: câu kể', `
* Kể lại lời người khác. Động từ tường thuật ở quá khứ thì lùi thì của câu được kể.
* Đổi đại từ theo người nói, đổi từ chỉ thời gian và nơi chốn.
* say + (that); tell + người + (that).
| Lời nói trực tiếp | Lời nói gián tiếp
| hiện tại đơn: I like | quá khứ đơn: he liked
| hiện tại tiếp diễn: I am going | quá khứ tiếp diễn: she was going
| quá khứ đơn, hiện tại hoàn thành | quá khứ hoàn thành: had + V3
| will, can, may, must | would, could, might, had to
| now, today, tonight | then, that day, that night
| yesterday, tomorrow | the day before, the next day
| last week, next week, ago | the week before, the following week, before
| here, this, these | there, that, those
~ Không lùi thì khi động từ tường thuật ở hiện tại (He says) hoặc nói về sự thật hiển nhiên.
> “I am tired,” she said. She said that she was tired. = Cô ấy nói rằng cô ấy mệt.
> He told me he would call the next day. = Anh ấy bảo mình là hôm sau sẽ gọi.
> They said they had visited Hue the week before. = Họ nói tuần trước đó họ đã đến Huế.
x She said me that she was busy. → She told me that she was busy. (tell + người)
x He said that he will come. → He said that he would come. (will đổi thành would)
? Minh said that he ___ in a small town.|lived|lives in|living|is live
? She ___ us that the shop was closed.|told|said|spoke|talked
? He said he couldn't find his keys ___.|there|here|this|now
? They said they ___ to the zoo the day before.|had been|have been|are|will be
+ “We are leaving,” they said. They said that they ___ (leave).|were leaving
+ He told me that he [can] help me.|could
+ “I bought this yesterday,” Lan said.|Lan said she had bought that ___.|the day before~the previous day
+ “My brother is a pilot,” said Hoa.|Hoa said ___ a pilot.|that her brother was~her brother was
`);
N('tt2', 8, 'cau', 'Câu tường thuật: câu hỏi', `
* Câu hỏi Yes/No: asked (ai) if / whether + S + V lùi thì.
* Câu hỏi có từ để hỏi: asked (ai) + từ hỏi + S + V lùi thì.
* Trật tự như câu kể: chủ ngữ trước động từ, bỏ do, does, did, bỏ dấu hỏi.
| Trực tiếp | Gián tiếp
| “Do you like tea?” | She asked me if I liked tea.
| “Where do you live?” | He asked where I lived.
| “What are you doing?” | He asked what I was doing.
| “Did you go out?” | She asked whether I had gone out.
| “Will it rain?” | They asked if it would rain.
~ asked không cần to: asked me, không viết asked to me. wanted to know, wondered cũng dùng cấu trúc này.
> She asked me where the station was. = Cô ấy hỏi mình nhà ga ở đâu.
> He wanted to know if we were free. = Anh ấy muốn biết chúng mình có rảnh không.
x She asked me where did I live. → She asked me where I lived. (Không đảo trợ động từ)
x He asked that I was hungry. → He asked if I was hungry. (Câu hỏi Yes/No dùng if hoặc whether)
? The teacher asked us ___ we had finished.|if|that|what|did
? He asked me what time ___.|it was|was it|is it|it is being
? She wondered why ___ late.|he was|was he|did he|he is be
? Tom asked Mai ___ speak Japanese.|if she could|could she|if could she|that she can
+ They asked me how old I ___ (be).|was
+ She asked if I [want] a drink.|wanted
+ “Where are you going?” he asked me.|He asked me ___.|where I was going
+ “Do you like the film?” Lan asked.|Lan asked me ___ the film.|if I liked~whether I liked
`);
N('tt3', 9, 'cau', 'Tường thuật lời khuyên, yêu cầu, gợi ý', `
* Yêu cầu, ra lệnh: asked / told + người + (not) to V.
* Khuyên: advised + người + (not) to V, hoặc advised + V-ing.
* Gợi ý: suggested + V-ing, hoặc suggested / recommended that + S + (should) + V.
* Hứa, từ chối, đề nghị giúp: promised / refused / offered + to V.
| Lời nói | Tường thuật
| “Sit down, please.” | He asked me to sit down.
| “Don't be late.” | She told us not to be late.
| “You should rest.” | The doctor advised me to rest.
| “Let's eat out.” | Dad suggested eating out.
| “Why don't you call him?” | She suggested that I should call him.
| “I'll help you.” | He promised to help me.
~ suggest không đi với người + to V: không viết suggested me to go.
> The teacher told us to open our books. = Cô bảo chúng mình mở sách.
> My friend suggested going by train. = Bạn mình gợi ý đi tàu.
> She recommended that we should book early. = Cô ấy khuyên chúng mình nên đặt chỗ sớm.
x He suggested me to buy this. → He suggested that I should buy this. (suggest + that hoặc V-ing)
x She told me don't worry. → She told me not to worry. (told + người + not to V)
? The guard told us ___ the grass.|not to walk on|don't walk on|to not walking|not walk on
? My sister suggested ___ a taxi.|taking|to take|take|took
? The dentist advised me ___ less candy.|to eat|eating|eat|ate
? She recommended that he ___ harder.|should study|studying|to study|studied to
+ Mum asked me ___ (wash) the dishes.|to wash
+ He suggested [to go] to the beach.|going
+ “Don't touch the wire,” he told me.|He told me ___ the wire.|not to touch
+ “Let's plant some trees,” said Nga.|Nga suggested ___ some trees.|planting
`);
N('don', 7, 'md', 'Câu đơn, câu ghép, câu phức', `
* Câu đơn: một mệnh đề độc lập, có thể có nhiều chủ ngữ hoặc động từ: Nam and Lan sing well.
* Câu ghép: hai mệnh đề độc lập nối bằng for, and, nor, but, or, yet, so, hoặc trạng từ nối như however, therefore.
* Câu phức: một mệnh đề chính và một mệnh đề phụ (because, although, when, if, who, which).
| Từ nối | Ý nghĩa | Ví dụ
| and | thêm | I sing, and she dances.
| but / yet | trái ngược | He is small, but he is strong.
| or | lựa chọn, nếu không | Hurry, or we'll be late.
| so | kết quả | It rained, so we stayed in.
| however | tuy nhiên | It's old; however, it works.
| therefore | do đó | He was ill; therefore, he stayed at home.
| otherwise | nếu không thì | Study; otherwise, you'll fail.
~ Có dấu phẩy trước and, but, or, so khi nối hai mệnh đề. Trước however, therefore là dấu chấm phẩy hoặc dấu chấm, sau đó là dấu phẩy.
> She was tired, but she kept working. = Chị ấy mệt nhưng vẫn làm tiếp.
> We can stay here, or we can go out. = Ta có thể ở lại hoặc ra ngoài.
x Because it rained, so we stayed at home. → Because it rained, we stayed at home. (Có because thì bỏ so)
x He was ill, however he went to work. → He was ill; however, he went to work. (Dấu chấm phẩy trước, dấu phẩy sau however)
? Which is a compound sentence?|I called him, but he didn't answer.|I called him twice.|I called him because I was worried.|My sister and I called him.
? Put on a coat, ___ you'll catch a cold.|or|so|and|but
? The shop was closed; ___, we went home.|therefore|however|because|although
? He has a car, ___ he rarely drives it.|but|so|or|because
+ I like apples, ___ my brother likes them too.|and
+ She studied hard, [but] she got good marks.|so
+ Although he is rich, he lives simply.|He is rich, ___ simply.|but he lives
+ It was late, so we took a taxi. (therefore)|It was late; ___ a taxi.|therefore, we took
`);
N('dk1', 6, 'md', 'Câu điều kiện loại 1', `
* Việc có thể xảy ra ở hiện tại hoặc tương lai nếu điều kiện đúng: If it rains, we'll stay at home.
* Mệnh đề chính có thể dùng can, may, must, should hoặc câu mệnh lệnh.
* unless = if ... not. Loại 0 (cả hai vế hiện tại đơn) dùng cho sự thật: If you heat ice, it melts.
| Mệnh đề if | Mệnh đề chính | Ví dụ
| hiện tại đơn | will + V | If you hurry, you will catch the bus.
| hiện tại đơn | can / may / must / should + V | If you feel ill, you should rest.
| hiện tại đơn | mệnh lệnh | If you see her, tell her to call me.
| unless + khẳng định | will + V | Unless you hurry, you will be late.
~ Không dùng will trong mệnh đề if. Mệnh đề if đứng trước thì có dấu phẩy.
> If we don't act now, many animals will disappear. = Nếu không hành động ngay, nhiều loài vật sẽ biến mất.
> You can go out if you finish your homework. = Làm xong bài thì con được ra ngoài.
x If it will rain, I will stay home. → If it rains, I will stay home. (Vế if không dùng will)
x Unless you don't study, you will fail. → Unless you study, you will fail. (unless đã có nghĩa phủ định)
? If she ___ early, we will go to the market.|comes|will come|came|come
? If you eat too much, you ___ ill.|will feel|felt|feels|would felt
? ___ you water the plants, they will die.|Unless|If|When|Because
? If you want to be healthy, you ___ smoke.|shouldn't|should|won't to|didn't
+ If he ___ (not study), he won't pass.|doesn't study
+ If you [will see] Nam, give him this book.|see
+ Work hard or you will fail.|If you ___, you will fail.|don't work hard
+ If you don't leave now, you'll miss the train.|Unless ___, you'll miss the train.|you leave now
`);
N('dk2', 9, 'md', 'Câu điều kiện loại 2', `
* Điều không có thật hoặc khó xảy ra ở hiện tại: If I had wings, I would fly to school.
* Khuyên nhẹ nhàng: If I were you, I would tell the truth.
| Mệnh đề if | Mệnh đề chính | Ví dụ
| quá khứ đơn | would + V | If I had money, I would buy a boat.
| were cho mọi ngôi | could / might + V | If he were taller, he could reach it.
| didn't + V | wouldn't + V | If it didn't rain, we wouldn't stay here.
~ So sánh: loại 1 có thể xảy ra (If I have time); loại 2 trái với thực tế (If I had time, nhưng tôi không có).
> If I were a bird, I would travel the world. = Nếu là chim, mình sẽ bay khắp thế giới.
> What would you do if you met an alien? = Bạn sẽ làm gì nếu gặp người ngoài hành tinh?
> If she lived nearer, we could meet every day. = Nếu bạn ấy sống gần hơn, bọn mình có thể gặp nhau hằng ngày.
x If I would have time, I would help you. → If I had time, I would help you. (Vế if dùng quá khứ đơn)
x If I was you, I will go. → If I were you, I would go. (were ở vế if, would ở vế chính)
? If I ___ you, I would apologise.|were|am|will be|be
? If we had a car, we ___ to the beach.|would drive|will drive|drove|drive
? He would be healthier if he ___ smoking.|stopped|stops|would stop|will stop
? What ___ you buy if you won a million dollars?|would|will|do|did
+ If I ___ (know) her number, I would call her.|knew
+ If they lived here, they [will] visit us often.|would
+ I don't have a bike, so I walk to school.|If I ___, I wouldn't walk to school.|had a bike
+ You should see a doctor.|If I ___, I would see a doctor.|were you
`);
N('wish', 9, 'md', 'Câu ước với wish', `
* wish + quá khứ đơn: ước điều trái với hiện tại: I wish I had a sister.
* wish + could + V: ước có khả năng làm việc gì.
* wish + would + V: mong người khác thay đổi hoặc việc gì xảy ra: I wish it would stop raining.
| Sự thật | Câu ước
| I am not tall. | I wish I were taller.
| I don't know the answer. | I wish I knew the answer.
| I can't swim. | I wish I could swim.
| My brother is noisy. | I wish my brother weren't so noisy.
~ Sự thật phủ định thì câu ước khẳng định, và ngược lại. to be dùng were cho mọi ngôi.
~ He, she, Nam đi với wishes.
> I wish I lived near the sea. = Ước gì mình sống gần biển.
> She wishes she had more free time. = Bạn ấy ước có nhiều thời gian rảnh hơn.
x I wish I can fly. → I wish I could fly. (Sau wish lùi thì)
x He wishes he has a dog. → He wishes he had a dog. (Quá khứ đơn sau wish)
? I wish today ___ Sunday.|were|is|will be|be
? She wishes she ___ speak five languages.|could|can|will|may
? I wish we ___ to wear uniforms.|didn't have|don't have|haven't|won't have
? He wishes his parents ___ so busy.|weren't|aren't|don't be|not be
+ I wish I ___ (have) a bigger room.|had
+ Lan wishes she [knows] how to cook.|knew
+ I'm sorry I can't go with you.|I wish I ___ with you.|could go
+ It's a pity that he lives so far away.|I wish he ___ so far away.|didn't live
`);
N('qh1', 9, 'md', 'Mệnh đề quan hệ xác định', `
* Cho biết đang nói đến người hoặc vật nào, đứng ngay sau danh từ, không có dấu phẩy.
* who chỉ người, which chỉ vật, that chỉ cả hai, whose chỉ sở hữu, where chỉ nơi chốn, when chỉ thời gian.
* Bỏ được who, which, that khi chúng là tân ngữ: The book (that) I read was good.
| Đại từ | Thay cho | Ví dụ
| who / that | người làm chủ ngữ | The man who lives here is a doctor.
| who / whom / that | người làm tân ngữ | The girl (who) I met is kind.
| which / that | vật | The bus which goes to school is late.
| whose + danh từ | sở hữu | A boy whose father is a chef.
| where | nơi chốn | The town where I was born.
| when | thời gian | The day when we met.
~ Sau where cần một mệnh đề đủ chủ ngữ và động từ: the house where I live, nhưng the house which has a garden.
> The phone that I bought last week is broken. = Chiếc điện thoại mình mua tuần trước bị hỏng rồi.
> I have a friend whose mother is a singer. = Mình có một người bạn có mẹ là ca sĩ.
x The man which called you is my uncle. → The man who called you is my uncle. (Chỉ người dùng who)
x The book that I bought it is good. → The book that I bought is good. (Bỏ it vì đã có that)
? The woman ___ teaches us Art is from Hue.|who|which|whose|where
? This is the house ___ my grandparents lived.|where|which|who|whose
? I know a boy ___ dog can dance.|whose|who|which|his
? The film ___ we saw last night was boring.|which|who|whose|where
+ The students ___ (đại từ quan hệ) won the prize are in class 9A.|who~that
+ The girl who [live] next door is a dancer.|lives
+ The bag is mine. It is on the chair.|The bag ___ on the chair is mine.|which is~that is
+ I met a man. His wife is a pilot.|I met a man ___ a pilot.|whose wife is
`);
N('qh2', 9, 'md', 'Mệnh đề quan hệ không xác định', `
* Bổ sung thông tin cho danh từ đã rõ (tên riêng, my mother, the sun), bỏ đi câu vẫn đủ nghĩa.
* Luôn có dấu phẩy, không dùng that, không bỏ đại từ quan hệ.
| | Xác định | Không xác định
| Dấu phẩy | không | có
| that | dùng được | không dùng
| Bỏ đại từ | bỏ được khi là tân ngữ | không bỏ
| Ví dụ | The boy who sits here is Nam. | Nam, who sits here, is my friend.
~ Danh từ là tên riêng, vật duy nhất, hoặc có my, his, this thì thường cần dấu phẩy.
~ which còn thay cho cả câu đứng trước: He was late, which made me angry.
> My mother, who is a nurse, often works at night. = Mẹ mình, một y tá, thường làm ca đêm.
> Ha Long Bay, which has many islands, is a natural wonder. = Vịnh Hạ Long, nơi có nhiều đảo, là một kì quan thiên nhiên.
x Hue, that is an old city, is beautiful. → Hue, which is an old city, is beautiful. (Sau dấu phẩy không dùng that)
x My father who is 45 is a driver. → My father, who is 45, is a driver. (Cần dấu phẩy)
? Mr Ba, ___ lives next door, is a gardener.|who|that|which|whose
? The Eiffel Tower, ___ is in Paris, was built in 1889.|which|that|who|where
? Lan, ___ brother is my classmate, plays the violin.|whose|who|which|that
? Da Lat, ___ I spent my childhood, is a cool city.|where|which|that|who
+ The Sun, ___ is a star, gives us light.|which
+ My best friend, [that] is from Laos, speaks Vietnamese well.|who
+ Ba Dinh Square is in Ha Noi. It is a historic place.|Ba Dinh Square, ___ in Ha Noi, is a historic place.|which is
+ Picasso was born in Spain. He painted this picture.|Picasso, ___ in Spain, painted this picture.|who was born
`);
N('tg', 8, 'md', 'Mệnh đề chỉ thời gian', `
* Nối hai việc theo thời gian bằng when, while, before, after, until, as soon as, since.
* Nói về tương lai: mệnh đề thời gian dùng hiện tại đơn, mệnh đề chính dùng will.
| Từ nối | Nghĩa | Ví dụ
| when | khi | When I got home, it was dark.
| while | trong khi | While he was cooking, I set the table.
| before / after | trước / sau khi | Wash your hands before you eat.
| until / till | cho đến khi | Wait here until I come back.
| as soon as | ngay khi | I'll call you as soon as I arrive.
| since | từ khi | I've known her since we were six.
~ Đứng đầu câu thì có dấu phẩy, đứng sau mệnh đề chính thì không.
> I will wait until you finish. = Mình sẽ đợi đến khi bạn xong.
> As soon as the bell rang, the students ran out. = Chuông vừa reo, học sinh đã chạy ra.
x I'll phone you when I will arrive. → I'll phone you when I arrive. (Mệnh đề thời gian không dùng will)
x While I had dinner, he phoned. → While I was having dinner, he phoned. (while đi với tiếp diễn)
? I'll tell him as soon as I ___ him.|see|will see|saw|seeing
? Don't go out ___ the rain stops.|until|while|as soon|since
? ___ we were camping, we heard a strange noise.|While|Until|Before that|Since
? She brushed her teeth ___ she went to bed.|before|until|while|as
+ We'll start when everyone ___ (be) here.|is
+ I haven't seen him [until] he moved away.|since
+ I arrived and immediately called her.|As ___ I arrived, I called her.|soon as
+ He did his homework, then he watched TV.|After he ___, he watched TV.|did his homework~had done his homework
`);
N('nn', 9, 'md', 'Mệnh đề chỉ lí do, kết quả, mục đích, nhượng bộ', `
* Lí do: because / since / as + mệnh đề; because of + danh từ hoặc V-ing.
* Nhượng bộ: although / though / even though + mệnh đề; despite / in spite of + danh từ hoặc V-ing.
* Mục đích: so that + mệnh đề (can, could, will, would); to V, in order to V, so as to V.
* Kết quả: so + tính từ + that; such + (a/an) + tính từ + danh từ + that.
| Ý nghĩa | + mệnh đề | + danh từ, V-ing hoặc to V
| lí do | because it rained | because of the rain
| nhượng bộ | although it rained | despite the rain
| mục đích | so that I can pass | to pass, in order to pass
~ Có although thì không dùng but. Có because thì không dùng so.
> Although it was late, they continued working. = Dù đã muộn, họ vẫn làm tiếp.
> She spoke slowly so that we could understand. = Cô nói chậm để chúng mình hiểu.
> The match was put off because of the storm. = Trận đấu bị hoãn vì bão.
x Although he was tired, but he went on. → Although he was tired, he went on. (Bỏ but)
x Because of it rained, we stayed in. → Because it rained, we stayed in. (because of + danh từ)
x Despite he is old, he runs fast. → Although he is old, he runs fast. (despite + danh từ hoặc V-ing)
? ___ the heavy rain, the match continued.|Despite|Although|Because|So that
? She saves money ___ she can buy a bike.|so that|because of|in order to|although
? He stayed at home ___ his illness.|because of|because|although|so
? The box was ___ heavy that I couldn't lift it.|so|such|too|very
? ___ she studied hard, she didn't pass.|Although|Despite|Because of|So
+ I got up early ___ (từ nối hai từ chỉ mục đích) I could catch the first bus.|so that
+ In spite of [he was] poor, he was happy.|being
+ Although the weather was bad, we had fun.|Despite ___, we had fun.|the bad weather
+ He couldn't sleep because the street was noisy.|He couldn't sleep because of ___.|the noisy street~the noise of the street~the noise
`);
N('so', 9, 'md', 'So ... that, such ... that, too, enough', `
* so + tính từ / trạng từ + that: quá đến nỗi mà.
* such + (a / an) + tính từ + danh từ + that: nghĩa tương tự, có danh từ.
* too + tính từ + (for ai) + to V: quá nên không thể.
* tính từ + enough + to V; enough + danh từ: đủ.
| Mẫu | Ví dụ
| so ... that | The tea is so hot that I can't drink it.
| such ... that | It is such hot tea that I can't drink it.
| too ... to | The tea is too hot for me to drink.
| not ... enough to | The tea is not cool enough for me to drink.
~ Trong mẫu too và enough không lặp lại tân ngữ: too hot to drink, không viết drink it.
> He is old enough to vote. = Anh ấy đủ tuổi đi bầu cử.
> It was such a good book that I read it twice. = Cuốn sách hay đến nỗi mình đọc hai lần.
> We don't have enough time. = Chúng mình không đủ thời gian.
x She is enough tall to play basketball. → She is tall enough to play basketball. (Tính từ đứng trước enough)
x The bag is too heavy for me to carry it. → The bag is too heavy for me to carry. (Bỏ it)
? It was ___ cold day that we stayed in bed.|such a|so|too|such
? He isn't strong ___ to lift the box.|enough|too|so|such
? The soup is ___ salty to eat.|too|so|enough|such
? She spoke ___ fast that nobody understood.|so|such|too|very
+ There isn't ___ milk for everyone.|enough
+ The coat is [so] small for me to wear.|too
+ The film was so sad that I cried.|It was ___ film that I cried.|such a sad
+ He is too young to drive.|He isn't ___ drive.|old enough to
`);
N('danhtu', 6, 'danh', 'Danh từ đếm được, không đếm được, số nhiều', `
* Danh từ đếm được có số ít và số nhiều: a pen, two pens.
* Danh từ không đếm được không thêm s, không dùng a / an: water, rice, money, information, furniture, homework, news, advice.
* Muốn đếm thì dùng đơn vị: a bottle of water, two pieces of advice.
| Quy tắc số nhiều | Ví dụ
| thông thường + s | book, books
| tận cùng s, x, ch, sh + es | box, boxes; watch, watches
| phụ âm + y thành ies | city, cities (nhưng boy, boys)
| tận cùng f, fe thành ves | leaf, leaves; knife, knives
| một số từ tận cùng o + es | tomato, tomatoes; potato, potatoes
| bất quy tắc | child, children; man, men; foot, feet; tooth, teeth; mouse, mice; person, people
| giữ nguyên | sheep, fish, deer
~ news trông như số nhiều nhưng đi với động từ số ít: The news is good.
> I need some advice about my studies. = Mình cần vài lời khuyên về việc học.
> There are two mice under the bed. = Có hai con chuột dưới gầm giường.
> Could I have a slice of bread? = Cho mình một lát bánh mì được không?
x I have many homeworks today. → I have a lot of homework today. (homework không đếm được)
x There are three childs. → There are three children. (Số nhiều bất quy tắc)
x The news are bad. → The news is bad. (news đi với động từ số ít)
? She gave me some useful ___.|information|informations|an information|informationes
? How many ___ do you have?|teeth|tooths|tooth|teeths
? We need two ___ of bread.|loaves|loafs|loaf|breads
? The furniture in this room ___ new.|is|are|be|were being
+ There are five ___ (woman) in the office.|women
+ I bought three ___ (tomato).|tomatoes
+ She has a lot of [luggages].|luggage
+ Where [are] the money?|is
`);
N('luong', 7, 'danh', 'Some, any, much, many, few, little', `
* some: câu khẳng định, lời mời, lời xin. any: câu phủ định, câu hỏi.
* many, a few, few + danh từ đếm được số nhiều. much, a little, little + danh từ không đếm được.
* a few, a little: có một ít, đủ dùng. few, little: rất ít, gần như không có.
* a lot of, lots of dùng cho cả hai loại.
| | Đếm được | Không đếm được
| nhiều | many, a lot of | much, a lot of
| một ít | a few | a little
| rất ít | few | little
| ít hơn / ít nhất | fewer / the fewest | less / the least
| câu hỏi | How many...? | How much...?
~ much thường dùng trong câu phủ định và câu hỏi. Câu khẳng định nên dùng a lot of.
> Would you like some tea? = Bạn uống trà không?
> I have a few friends in Hue. = Mình có vài người bạn ở Huế.
> There is little water left. = Còn rất ít nước.
x There isn't some milk. → There isn't any milk. (Phủ định dùng any)
x I have a little friends. → I have a few friends. (friends đếm được)
x How much apples do you want? → How many apples do you want? (apples đếm được)
? Can I have ___ sugar, please?|some|any|many|a few
? He has ___ money, so he can't buy that car.|little|few|many|a few
? Only ___ students passed the test. It was hard.|a few|a little|much|any
? There aren't ___ buses at night.|many|much|some|a little
+ How ___ (much hoặc many) milk do you drink?|much
+ She made [less] mistakes than me.|fewer
+ We don't have [many] time.|much
+ There are a lot of parks in my city.|My city has ___ parks.|many~a lot of~lots of
`);
N('mao', 6, 'danh', 'Mạo từ a, an, the', `
* a / an + danh từ đếm được số ít, nhắc lần đầu hoặc nói nghề nghiệp: She is a doctor.
* an trước âm nguyên âm: an apple, an hour, an MP. a trước âm phụ âm: a uniform, a European.
* the: vật đã nhắc đến, vật duy nhất, so sánh nhất, số thứ tự, nhạc cụ.
* Không mạo từ: nói chung (Dogs are friendly), tên người, hầu hết tên nước, bữa ăn, môn học, môn thể thao.
| Dùng the | Không dùng the
| the sun, the Earth, the sky | Mars, Venus
| the USA, the UK, the Philippines | Viet Nam, France, Japan
| the Red River, the Pacific, the Alps | Lake Ba Be, Mount Fansipan
| play the piano | play football
| in the morning | at night
| the first, the best | have breakfast, go to school, go to bed
~ Nhìn âm đọc, không nhìn chữ viết: an hour /ˈaʊə/, a university /ˌjuː/.
> I saw a cat. The cat was black. = Mình thấy một con mèo. Con mèo đó màu đen.
> He plays the guitar in a band. = Anh ấy chơi ghi-ta trong một ban nhạc.
> Life is beautiful. = Cuộc sống tươi đẹp.
x She is an university student. → She is a university student. (university bắt đầu bằng âm /j/)
x My father is engineer. → My father is an engineer. (Nghề nghiệp số ít cần a hoặc an)
x I love the music. → I love music. (Nói chung thì không dùng the)
? We waited for ___ hour.|an|a|the|(không điền gì)
? ___ Pacific is the largest ocean.|The|A|An|(không điền gì)
? They play ___ badminton after school.|(không điền gì)|the|a|an
? It was ___ best day of my life.|the|a|an|(không điền gì)
+ She lives in ___ (a, an, the) USA.|the
+ He is [a] honest man.|an
+ We have [the dinner] at seven.|dinner
+ Can you play [a] violin?|the
`);
N('sohuu', 6, 'danh', "Sở hữu: 's, my, mine", `
* Tên người hoặc vật sống + 's: Nam's bike. Số nhiều tận cùng s chỉ thêm dấu phẩy trên: my parents' room.
* Số nhiều không có s thì thêm 's: children's books.
* Đồ vật thường dùng of: the door of the house.
* Tính từ sở hữu đứng trước danh từ, đại từ sở hữu đứng một mình.
| Chủ ngữ | Tính từ sở hữu | Đại từ sở hữu
| I | my | mine
| you | your | yours
| he | his | his
| she | her | hers
| it | its | (ít dùng)
| we | our | ours
| they | their | theirs
~ its là của nó; it's là it is hoặc it has.
> This is my pen. Yours is on the desk. = Đây là bút của mình. Bút của bạn ở trên bàn.
> The girls' bags are in the classroom. = Cặp của các bạn nữ ở trong lớp.
> Lan and Mai's mother is a nurse. = Mẹ của Lan và Mai là y tá.
x This book is my. → This book is mine. (Đứng một mình dùng mine)
x The dog wagged it's tail. → The dog wagged its tail. (Của nó là its)
x That is the Nam's house. → That is Nam's house. (Không dùng the trước tên người)
? Is this phone ___?|yours|your|you|you're
? My ___ names are Hoa and Binh.|parents'|parent's|parents|parents's
? They love ___ school.|their|theirs|they|them
? The ___ playground is next to the café.|children's|childrens'|children|childs'
+ That isn't her coat. ___ (she) is blue.|Hers
+ This is my [brother] room.|brother's
+ This car belongs to us.|This car is ___.|ours
+ These shoes belong to my sister.|These are ___.|my sister's shoes~my sister's
`);
N('daitu', 8, 'danh', 'Đại từ: nhân xưng, phản thân, bất định', `
* Đại từ chủ ngữ đứng trước động từ, đại từ tân ngữ đứng sau động từ hoặc giới từ.
* Đại từ phản thân khi chủ ngữ và tân ngữ là một: She cut herself. By myself nghĩa là một mình.
* Đại từ bất định đi với động từ số ít: Everyone is here.
| Chủ ngữ | Tân ngữ | Phản thân
| I | me | myself
| you | you | yourself, yourselves
| he / she / it | him / her / it | himself / herself / itself
| we / they | us / them | ourselves / themselves
| Người | someone, anyone, no one, everyone | số ít
| Vật | something, anything, nothing, everything | số ít
~ some- dùng trong câu khẳng định, any- dùng trong câu phủ định và câu hỏi. Tính từ đứng sau: something new.
~ one / ones thay cho danh từ đã nhắc: I like the red one. another: một cái khác; the other: cái còn lại; others: những cái khác.
> He made this cake himself. = Bạn ấy tự làm chiếc bánh này.
> Is there anything interesting on TV? = Trên TV có gì hay không?
> Everybody knows the song. = Ai cũng biết bài hát đó.
x Me and Lan are friends. → Lan and I are friends. (Làm chủ ngữ dùng I)
x Everyone are ready. → Everyone is ready. (Động từ số ít)
x I didn't see nobody. → I didn't see anybody. (Không dùng hai lần phủ định)
? My grandmother lives by ___.|herself|her|hers|she
? There is ___ in my shoe!|something|anything|nothing of|everything
? I have two brothers. One is a pilot, and ___ is a chef.|the other|another|other|others
? Give the letter to ___, please.|him|he|his|himself
+ We enjoyed ___ (phản thân) at the party.|ourselves
+ Somebody [have] taken my umbrella.|has
+ She did it without anyone's help.|She did it ___.|by herself~herself~all by herself
+ There is nothing in the box.|There isn't ___ in the box.|anything
`);
N('ss1', 6, 'tt', 'So sánh hơn của tính từ', `
* So sánh hai người hoặc vật: Nam is taller than Lan.
* Nhấn mạnh bằng much, a lot, far: much better. Không dùng very trước so sánh hơn.
| Loại | Cách thêm | Ví dụ
| Một âm tiết | + er | tall, taller
| Tận cùng e | + r | nice, nicer
| Một nguyên âm + một phụ âm | gấp đôi + er | big, bigger; hot, hotter
| Hai âm tiết tận cùng y | y thành ier | noisy, noisier
| Tính từ dài | more + tính từ | more expensive
| Bất quy tắc | học thuộc | good, better; bad, worse; far, farther; many, more; little, less
~ Một số từ hai âm tiết như narrow, quiet, clever thường thêm er.
~ less + tính từ: kém hơn: less crowded.
> The countryside is more peaceful than the city. = Nông thôn yên bình hơn thành phố.
> This exercise is much easier than that one. = Bài này dễ hơn bài kia nhiều.
x She is more taller than me. → She is taller than me. (Không dùng cả more và er)
x My bag is heavier that yours. → My bag is heavier than yours. (Dùng than)
x This is very better. → This is much better. (Nhấn mạnh bằng much)
? My room is ___ than yours.|bigger|biger|more big|big
? Gold is ___ than silver.|more expensive|expensiver|expensive|most expensive
? Today is ___ than yesterday.|worse|badder|bad|more bad
? This test is ___ easier than the last one.|much|very|more|so
+ Lan is ___ (happy) now than before.|happier
+ A train is [more fast] than a bus.|faster
+ My bike is cheaper than his.|His bike is ___ mine.|more expensive than
+ This road is not as wide as that one.|This road is ___ that one.|narrower than
`);
N('ss2', 6, 'tt', 'So sánh nhất', `
* So sánh từ ba người hoặc vật trở lên: She is the tallest in the class.
* Luôn có the (hoặc my, his). Sau đó thường là in + nơi chốn, of + nhóm.
| Loại | Cách thêm | Ví dụ
| Tính từ ngắn | the + est | the tallest, the biggest, the noisiest
| Tính từ dài | the most + tính từ | the most beautiful
| Bất quy tắc | học thuộc | the best, the worst, the farthest, the most, the least
| Có kinh nghiệm | the + nhất + hiện tại hoàn thành | the best film I have ever seen
| Một trong những | one of the + nhất + danh từ số nhiều | one of the oldest cities
~ in the world, in my class, of the three, of all
> Mount Everest is the highest mountain in the world. = Everest là ngọn núi cao nhất thế giới.
> It's one of the most popular games. = Đó là một trong những trò chơi được ưa thích nhất.
x He is tallest boy in the team. → He is the tallest boy in the team. (Thiếu the)
x It is the most cheap shop. → It is the cheapest shop. (cheap là tính từ ngắn)
x She is one of the best student. → She is one of the best students. (Sau one of the là danh từ số nhiều)
? This is ___ river in Viet Nam.|the longest|longest|the longer|the most long
? He is the ___ person I have ever met.|most interesting|interestingest|more interesting|interesting
? Which is the ___ way to the station?|best|goodest|better|well
? It is one of the most famous ___ in Asia.|temples|temple|temple's|templeses
+ February is the ___ (short) month of the year.|shortest
+ That was the [baddest] day of my life.|worst
+ No one in my class is taller than Hung.|Hung is ___ in my class.|the tallest~the tallest student
+ I have never read a better book.|This is ___ I have ever read.|the best book
`);
N('ss3', 7, 'tt', 'So sánh bằng: as ... as, the same as, like, different from', `
* as + tính từ / trạng từ + as: bằng, như. not as / not so ... as: không bằng.
* the same + danh từ + as: cùng ... với. like: giống như. different from: khác với.
| Mẫu | Ví dụ
| as ... as | My sister is as tall as me.
| not as ... as | The book isn't as good as the film.
| the same ... as | She is the same age as my brother.
| like | He looks like his father.
| different from | This hat is different from mine.
| gấp mấy lần | This box is twice as heavy as that one.
~ not as ... as có thể viết lại bằng so sánh hơn: A isn't as big as B, tức là B is bigger than A.
> Jazz isn't as popular as pop here. = Ở đây nhạc jazz không phổ biến bằng nhạc pop.
> Your shoes are the same as mine. = Giày của bạn giống giày của mình.
x She is as taller as me. → She is as tall as me. (Giữa as và as là tính từ gốc)
x My idea is different with yours. → My idea is different from yours. (different from)
x He is the same tall as me. → He is the same height as me. (the same + danh từ)
? This song is not as ___ as that one.|good|better|best|well
? Her bag is the same ___ mine.|as|like|from|than
? Your handwriting is different ___ hers.|from|as|than of|like
? He swims ___ a fish.|like|as|same|than
+ The blue shirt is as ___ (cheap) as the red one.|cheap
+ She can't sing as [good] as you.|well
+ The film is more interesting than the book.|The book isn't as ___ the film.|interesting as
+ Nam and Hung are both 1.6 metres tall.|Nam is as ___ Hung.|tall as
`);
N('ss4', 9, 'tt', 'So sánh kép', `
* Càng ... càng: The + so sánh hơn + S + V, the + so sánh hơn + S + V.
* Ngày càng: so sánh hơn and so sánh hơn: colder and colder; more and more crowded.
| Loại | Mẫu | Ví dụ
| Tính từ ngắn | the + er | The bigger the city is, the noisier it is.
| Tính từ dài | the more + tính từ | The more modern life is, the busier we are.
| Danh từ | the more / fewer / less + danh từ | The more trees we plant, the cleaner the air is.
| Động từ | the more + S + V | The more you read, the more you know.
~ Tính từ đứng ngay sau the more, không để cuối vế: the more expensive it is, không viết the more it is expensive.
> The harder you work, the better your marks are. = Càng chăm học, điểm càng cao.
> It's getting hotter and hotter. = Trời ngày càng nóng.
x The more older he gets, the wiser he is. → The older he gets, the wiser he is. (Không dùng cả more và er)
x More you eat, fatter you get. → The more you eat, the fatter you get. (Thiếu the ở cả hai vế)
? The ___ the weather is, the better I feel.|warmer|warm|warmest|more warm
? The more you practise, ___ you will speak.|the more fluently|more fluently|the most fluently|the fluent
? The film got ___ and more exciting.|more|most|much|the more
? The ___ people use cars, the less pollution there is.|fewer|less|few|least
+ The ___ (early) we leave, the sooner we will arrive.|earlier
+ The more expensive the hotel is, the [good] the service is.|better
+ If you exercise more, you will be healthier.|The more you exercise, ___ you will be.|the healthier
+ As the city grows, it becomes more crowded.|The bigger the city grows, ___ it becomes.|the more crowded
`);
N('trangtu', 8, 'tt', 'Trạng từ và so sánh trạng từ', `
* Trạng từ chỉ cách thức bổ nghĩa cho động từ: She sings beautifully.
* Thường tạo bằng tính từ + ly. Sau be, look, feel, smell, taste, seem dùng tính từ.
| Tính từ | Trạng từ | So sánh hơn | So sánh nhất
| slow | slowly | more slowly | the most slowly
| careful | carefully | more carefully | the most carefully
| happy | happily | more happily | the most happily
| good | well | better | the best
| bad | badly | worse | the worst
| fast, hard, early, late | giữ nguyên | faster, harder, earlier, later | the fastest, the hardest
~ hardly nghĩa là hầu như không, lately nghĩa là gần đây, khác với hard và late.
~ friendly, lovely, lonely tận cùng ly nhưng là tính từ.
> He drives more carefully than his brother. = Anh ấy lái xe cẩn thận hơn em trai.
> The soup smells delicious. = Món súp thơm ngon.
> She worked hard all day. = Cô ấy làm việc chăm chỉ cả ngày.
x She speaks English good. → She speaks English well. (Bổ nghĩa cho động từ dùng well)
x He works hardly. → He works hard. (hardly nghĩa là hầu như không)
x The cake tastes well. → The cake tastes good. (Sau taste dùng tính từ)
? He plays the piano ___.|beautifully|beautiful|beauty|more beautiful
? You look ___ today. What's wrong?|sad|sadly|sadness|more sadly
? Please speak ___. I can't follow.|more slowly|slowlier|slow more|slower than
? She runs ___ than her friends.|faster|more fast|fastly|fast
+ They live ___ (happy) in the countryside.|happily
+ He did the test ___ (bad) than me.|worse
+ My mother is a careful driver.|My mother ___.|drives carefully
+ She answered the question very [good].|well
`);
N('tansuat', 6, 'tt', 'Trạng từ tần suất', `
* Cho biết việc xảy ra thường xuyên đến mức nào.
* Đứng trước động từ thường, sau to be, giữa trợ động từ và động từ chính.
| Từ | Mức độ | Ví dụ
| always | 100% | She always smiles.
| usually | khoảng 80% | We usually eat at seven.
| often | khoảng 60% | He often plays chess.
| sometimes | khoảng 40% | I sometimes cook.
| rarely, seldom | khoảng 10% | They rarely eat out.
| never | 0% | I am never late.
~ Cụm như every day, twice a week đứng cuối câu. sometimes, usually có thể đứng đầu câu.
~ never, rarely đã mang nghĩa phủ định nên không dùng thêm don't.
> Do you often go to the library? = Bạn có hay đến thư viện không?
> My father is usually at home on Sundays. = Chủ nhật bố mình thường ở nhà.
x He goes always to school by bike. → He always goes to school by bike. (Đứng trước động từ thường)
x I don't never eat fish. → I never eat fish. (never đã phủ định)
? She ___ late for school.|is never|never is|does never|never
? We ___ our grandparents on Sundays.|often visit|visit often to|are often visit|often visits
? He doesn't ___ watch TV.|usually|is usually|usual|usually to
? How ___ do you play tennis? – Once a week.|often|many|long|far
+ They ___ (usually / have) lunch at noon.|usually have
+ My brother [is always play] games.|always plays
+ I go swimming on Mondays and Fridays.|I go swimming ___ a week.|twice
+ She hardly ever drinks coffee.|She ___ coffee.|rarely drinks~seldom drinks
`);
N('tinhtu', 7, 'tt', 'Vị trí tính từ, -ed và -ing', `
* Tính từ đứng trước danh từ hoặc sau be, look, feel, become, seem.
* -ing tả tính chất của sự vật gây cảm xúc: The film is boring.
* -ed tả cảm xúc của người: I am bored.
* Nhiều tính từ đi cùng nhau thì xếp theo thứ tự: ý kiến, kích thước, tuổi, hình dáng, màu, nguồn gốc, chất liệu.
| -ing (gây ra) | -ed (cảm thấy)
| interesting | interested in
| exciting | excited about
| surprising | surprised at / by
| frightening | frightened of
| disappointing | disappointed with
| confusing | confused about
~ Thứ tự thường gặp: a beautiful big old round red Vietnamese wooden table (thực tế chỉ nên dùng hai, ba tính từ).
> I was surprised at the ending. = Mình ngạc nhiên về cái kết.
> She has long black hair. = Bạn ấy có mái tóc đen dài.
x I'm very exciting about the trip. → I'm very excited about the trip. (Cảm xúc của người dùng -ed)
x He bought a leather small bag. → He bought a small leather bag. (Kích thước trước, chất liệu sau)
? The lesson was so ___ that I fell asleep.|boring|bored|bore|boredom
? We were ___ by the news.|shocked|shocking|shock|shockingly
? She lives in a ___ house.|lovely old stone|stone old lovely|old lovely stone of|stone lovely old
? The instructions were ___, so I got lost.|confusing|confused|confuse|confusion
+ I'm not ___ (interest) in horror films.|interested
+ It was an [excited] match.|exciting
+ The film bored us.|We were ___ the film.|bored with~bored by
+ The table is round. It is wooden.|It is a ___ table.|round wooden
`);
N('gttg', 7, 'gt', 'Giới từ chỉ thời gian', `
* at: giờ, thời điểm. on: ngày. in: tháng, năm, mùa, buổi.
| Giới từ | Dùng với | Ví dụ
| at | giờ, lễ, đêm, cuối tuần | at 7 o'clock, at night, at Tet, at the weekend
| on | thứ, ngày tháng, buổi của một ngày | on Monday, on 5 May, on Sunday morning
| in | tháng, năm, mùa, thế kỉ, buổi | in June, in 2025, in summer, in the morning
| for | khoảng thời gian | for two hours
| since | mốc bắt đầu | since 2019
| from ... to | từ ... đến | from 8 to 10 a.m.
| before / after / by | trước / sau / trước hạn | by Friday
| until / during | cho đến / trong suốt | during the lesson
~ Không dùng giới từ trước this, last, next, every: I saw him last Monday.
~ on time: đúng giờ đã định; in time: kịp lúc.
> We have a picnic at the weekend. = Cuối tuần chúng mình đi dã ngoại.
> My birthday is on 12 October. = Sinh nhật mình là ngày 12 tháng 10.
x I was born on 2012. → I was born in 2012. (Năm dùng in)
x See you on next Monday. → See you next Monday. (Trước next không có giới từ)
? The film starts ___ 8 p.m.|at|on|in|for
? They got married ___ a rainy day.|on|in|at|by
? We go skiing ___ winter.|in|on|at|since
? You must hand in your work ___ Friday.|by|until|for|during
+ The shop is closed ___ Tet.|at
+ I get up early [on] the morning.|in
+ He phoned me while I was having the lesson.|He phoned me ___ the lesson.|during
+ She started to work here in 2018.|She has worked here ___ 2018.|since
`);
N('gtnc', 6, 'gt', 'Giới từ chỉ nơi chốn và chuyển động', `
* in: bên trong, vùng lớn. on: trên bề mặt, tầng, đường. at: điểm, địa chỉ cụ thể.
| Giới từ | Nghĩa | Ví dụ
| in | trong | in the box, in Ha Noi
| on | trên bề mặt | on the wall, on the second floor
| at | tại | at the bus stop, at 12 Le Loi Street
| under / above | dưới / phía trên | under the table
| next to, beside, by | bên cạnh | next to the bank
| between / among | giữa hai / giữa nhiều | between the bed and the desk
| in front of / behind | trước / sau | behind the door
| opposite | đối diện | opposite the park
| across / along / through | qua / dọc theo / xuyên qua | across the road
| into / out of | vào / ra khỏi | into the room
~ at home, at school, at work; in bed, in hospital, in the sky; on the left, on a bus, in a car.
~ arrive in + thành phố, nước; arrive at + nơi nhỏ. Không nói arrive to.
> The cat is sleeping under the bed. = Con mèo đang ngủ dưới gầm giường.
> Go along this street and turn left. = Đi dọc phố này rồi rẽ trái.
x The picture is in the wall. → The picture is on the wall. (Trên bề mặt dùng on)
x We arrived to the airport at six. → We arrived at the airport at six. (arrive at + nơi nhỏ)
? My flat is ___ the third floor.|on|in|at|under
? The bank is ___ the café and the school.|between|among|next|opposite of
? They walked ___ the bridge.|across|between|among|in
? I'll meet you ___ the bus stop.|at|on the|in|to
+ There are some birds ___ the sky.|in
+ My house is next [of] the post office.|to
+ The lamp is behind the sofa.|The sofa is ___ the lamp.|in front of
+ The desk is under the shelf.|The shelf is ___ the desk.|above~over
`);
N('gtdt', 8, 'gt', 'Giới từ đi với tính từ và động từ', `
* Nhiều tính từ và động từ luôn đi kèm một giới từ cố định. Nên học theo cụm.
* Sau giới từ là danh từ, đại từ hoặc V-ing.
| Giới từ | Tính từ | Động từ
| of | fond of, proud of, afraid of, full of, tired of | think of, dream of, consist of
| at | good at, bad at, surprised at | look at, laugh at, arrive at
| in | interested in | believe in, take part in, succeed in
| about | excited about, worried about, crazy about | talk about, think about, care about
| for | famous for, responsible for, good for, late for | wait for, look for, ask for, apply for
| with | bored with, busy with, pleased with | agree with, deal with
| on | keen on | depend on, spend on, concentrate on
| to | similar to, addicted to, harmful to | listen to, belong to, talk to
| from | different from | borrow from, protect from
> She is famous for her voice. = Cô ấy nổi tiếng nhờ giọng hát.
> It depends on the weather. = Còn tuỳ thời tiết.
> I'm afraid of making mistakes. = Mình sợ mắc lỗi.
x I'm interested on history. → I'm interested in history. (interested in)
x She is good in cooking. → She is good at cooking. (good at)
x Listen me, please. → Listen to me, please. (listen to)
? My brother is keen ___ chess.|on|in|at|of
? Too much sugar is harmful ___ your teeth.|to|for of|with|at
? He is responsible ___ the sound.|for|of|to|with
? We are waiting ___ the bus.|for|to|at|on
+ Are you worried ___ the exam?|about
+ Many students took part ___ the race.|in
+ He is proud [for] his son.|of
+ My sister likes painting very much.|My sister is fond ___.|of painting
`);
N('catu', 8, 'tu', 'Cấu tạo từ: tiền tố và hậu tố', `
* Bài “dạng đúng của từ”: xác định chỗ trống cần từ loại gì, rồi thêm đuôi hoặc đầu cho hợp nghĩa.
* Sau mạo từ, tính từ, giới từ thường là danh từ. Trước danh từ, sau be là tính từ. Bổ nghĩa cho động từ là trạng từ.
| Đuôi | Tạo ra | Ví dụ
| -tion, -ment, -ness, -ity, -ance | danh từ | pollution, development, happiness, ability, performance
| -er, -or, -ist, -ian | danh từ chỉ người | teacher, actor, artist, musician
| -ful, -less, -ous, -al, -ive, -able, -y | tính từ | useful, homeless, dangerous, natural, creative, suitable, rainy
| -ly | trạng từ | quickly, carefully
| -ise, -en, en- | động từ | organise, widen, enlarge
| un-, in-, im-, ir-, il-, dis- | nghĩa trái ngược | unhappy, incorrect, impossible, irregular, illegal, dislike
| re-, over- | lại, quá mức | rebuild, overcook
~ Làm xong nhớ xem câu mang nghĩa khẳng định hay phủ định, danh từ số ít hay số nhiều.
> The noise pollution here is terrible. = Ô nhiễm tiếng ồn ở đây thật kinh khủng.
> It was careless of him to leave the door open. = Anh ấy thật bất cẩn khi để cửa mở.
x She sings beautiful. → She sings beautifully. (Bổ nghĩa cho động từ dùng trạng từ)
x There are many tourist here. → There are many tourists here. (Danh từ số nhiều)
? His ___ made everyone laugh.|performance|perform|performed|performing of
? It is ___ to park here. You'll be fined.|illegal|legal|legally|illegally
? She is a famous ___.|scientist|science|scientific|scientifically
? We need to ___ the road. It's too narrow.|widen|wide|width|widely
+ Thank you for your ___. (KIND)|kindness
+ He was ___ and broke three glasses. (CARE)|careless
+ The ___ of the new school took a year. (BUILD)|building
+ I ___ with you. I think you are wrong. (AGREE)|disagree
`);
N('phatam', 7, 'tu', 'Phát âm đuôi -s, -es và -ed', `
* Đuôi -s, -es có ba cách đọc, tuỳ âm cuối của từ (không phải chữ cuối).
* Đuôi -ed có ba cách đọc.
| Đuôi | Đọc là | Khi âm cuối là | Ví dụ
| -s / -es | /s/ | /p/, /t/, /k/, /f/, /θ/ | stops, cats, books, laughs
| -s / -es | /ɪz/ | /s/, /z/, /ʃ/, /tʃ/, /ʒ/, /dʒ/ | buses, washes, watches, pages
| -s / -es | /z/ | các âm còn lại | pens, plays, dogs
| -ed | /ɪd/ | /t/, /d/ | wanted, needed
| -ed | /t/ | /p/, /k/, /f/, /s/, /ʃ/, /tʃ/ | stopped, looked, washed, watched
| -ed | /d/ | các âm còn lại | played, opened, lived
~ Nhìn âm chứ không nhìn chữ: laugh kết thúc bằng /f/ nên laughs đọc /s/, laughed đọc /t/.
~ Ngoại lệ: tính từ naked, wicked, crooked đọc /ɪd/.
> She watched the birds and listened to their songs. = Cô ấy ngắm chim và nghe chúng hót.
> He misses his friends and writes to them. = Anh ấy nhớ bạn bè và viết thư cho họ.
? Từ nào có đuôi -ed đọc là /ɪd/?|visited|cooked|played|laughed
? Từ nào có đuôi -s đọc là /s/?|maps|bags|rooms|days
? Từ nào có đuôi -es đọc là /ɪz/?|changes|goes|lives|makes
? Từ nào có đuôi -ed đọc khác ba từ còn lại?|cleaned|helped|asked|brushed
? Từ nào có đuôi -s đọc khác ba từ còn lại?|hats|pens|girls|cars
? Từ nào có đuôi -ed đọc là /t/?|missed|begged|filled|decided
`);
N('trongam', 8, 'tu', 'Quy tắc trọng âm', `
* Danh từ và tính từ hai âm tiết: phần lớn nhấn âm đầu: TAble, HAPpy.
* Động từ hai âm tiết: phần lớn nhấn âm sau: deCIDE, reLAX.
* Đuôi -tion, -sion, -ic, -ical, -ity, -ian, -ious: nhấn âm ngay trước đuôi.
* Đuôi -ee, -eer, -ese, -ette: nhấn chính đuôi đó.
* Danh từ ghép: thường nhấn phần đầu.
| Quy tắc | Ví dụ
| trước -tion, -sion | celeBRAtion, poLLUtion, deCIsion
| trước -ic, -ical | scienTIfic, hisTOrical
| trước -ity | aBIlity, comMUnity
| đuôi -eer, -ese, -ee | engiNEER, VietnaMESE, emploYEE
| danh từ ghép | BLACKboard, RAINcoat
| tiền tố un-, re-, dis- | không nhận trọng âm: unHAPpy, reWRITE
| đuôi -ful, -less, -ness, -ly, -er | không đổi trọng âm: CAREful, HAPpiness
~ Ngoại lệ hay gặp: hoTEL, maCHINE, poLICE (danh từ nhấn âm hai); VIsit, ENter, OPen, HAPpen, LISten (động từ nhấn âm đầu).
~ Vừa là danh từ vừa là động từ: a PREsent, to preSENT; a REcord, to reCORD.
> The population of the city is increasing. = Dân số thành phố đang tăng.
> The engineer explained the machine. = Người kĩ sư giải thích về cỗ máy.
? Từ nào có trọng âm rơi vào âm tiết thứ hai?|begin|happy|table|mother
? Từ nào có trọng âm khác ba từ còn lại?|hotel|winter|garden|teacher
? Từ nào có trọng âm rơi vào âm tiết cuối?|engineer|pollution|community|holiday
? Từ “celebration” nhấn âm tiết thứ mấy?|Thứ ba|Thứ nhất|Thứ hai|Thứ tư
? Từ nào có trọng âm khác ba từ còn lại?|visit|decide|relax|enjoy
? Từ nào có trọng âm rơi vào âm tiết đầu?|beautiful|computer|tomorrow|important
`);
