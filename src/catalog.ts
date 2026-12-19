import { passages } from "./passages.ts";
export const levels = ["Beginner", "Intermediate", "Advanced"];
export const kinds = [
  "Emails",
  "Diaries",
  "Essays",
  "Articles",
  "Stories",
  "Reports",
];
export const topics =
  "Personal & Communication|Everyday Life|Transportation & Travel|School & Education|Work & Business|Public Services|Health & Medicine|Shopping & Money|Food & Drink|Entertainment & Leisure|Nature & Environment|Science & Technology|Culture & Society|Government & Politics|History & Geography|Sports & Fitness|Arts & Literature|Religion & Spirituality|Law & Justice|Philosophy & Ethics".split(
    "|",
  );
export const slug = (i: number) =>
  ["email", "diary", "essay", "article", "story", "report"][i];
export type Exercise = {
  id: number;
  title: string;
  topic: string;
  level: number;
  kind: number;
  lines: string[][];
  vocab: Term[];
};
export type Term = {
  term: string;
  meaning: string;
  type: string;
  example: string;
};
function make(
  id: number,
  level: number,
  kind: number,
  t: number,
  title: string,
  body: string | string[][],
  words: string,
): Exercise {
  const lines =
    typeof body === "string" ? body.split("|").map((l) => l.split("~")) : body;
  const vocab = words.split("|").map((pair, i) => {
    const [term, meaning] = pair.split(":");
    const example =
      lines.find((l) => l[1].toLowerCase().includes(term.toLowerCase()))?.[1] ??
      "";
    return {
      term,
      meaning,
      example,
      type: i < 2 ? "Word" : i === 2 ? "Noun phrase" : "Verb phrase",
    };
  });
  return { id, level, kind, topic: topics[t], title, lines, vocab };
}
const original = (id: string) =>
  passages.find((p) => p.id === id)!.lines.map(([a, b]) => [a, b]);
function email(
  id: number,
  t: number,
  title: string,
  name: string,
  body: string,
  words: string,
) {
  return make(
    id,
    0,
    0,
    t,
    title,
    "Thân gửi " +
      name +
      ",~Dear " +
      name +
      ",|" +
      body +
      "|Thân mến,~Best wishes,|An~An",
    words,
  );
}
export const catalog = [
  email(
    1,
    0,
    "A Gift for My Birthday",
    "Elena",
    "Cảm ơn bạn vì chiếc khăn quàng cổ xinh xắn.~Thank you for the lovely scarf.|Mình thích màu xanh của nó.~I love its blue color.|Mình sẽ đeo nó đến trường vào ngày mai.~I will wear it to school tomorrow.",
    "scarf:khăn quàng cổ|tomorrow:ngày mai|lovely scarf:chiếc khăn xinh xắn|wear it:đeo nó",
  ),
  email(
    2,
    3,
    "An Invitation to the Book Fair",
    "Sam",
    original("invite")
      .map((l) => l.join("~"))
      .join("|"),
    "fair:hội chợ|gate:cổng|book fair:hội sách|come with me:đi cùng mình",
  ),
  email(
    3,
    8,
    "Dinner on Friday Night",
    "Lily",
    "Tối thứ Sáu bạn có rảnh không?~Are you free on Friday night?|Gia đình mình muốn mời bạn ăn tối.~My family would like to invite you to dinner.|Bố mình sẽ làm bánh táo.~My dad will make an apple pie.",
    "dinner:bữa tối|free:rảnh|apple pie:bánh táo|invite you:mời bạn",
  ),
  email(
    4,
    2,
    "My First Train Trip",
    "Alex",
    "Hôm qua mình đi tàu đến Huế.~Yesterday I took a train to Hue.|Mình ngồi cạnh một cửa sổ lớn.~I sat next to a large window.|Mình có thể nhìn thấy biển.~I could see the sea.",
    "train:tàu hỏa|sea:biển|large window:cửa sổ lớn|took a train:đi tàu",
  ),
  email(
    5,
    15,
    "Sunday Football",
    "Tom",
    "Đội của mình cần thêm một cầu thủ.~My team needs one more player.|Bạn muốn tham gia không?~Would you like to join us?|Chúng mình chơi ở công viên vào sáng Chủ nhật.~We play in the park on Sunday mornings.",
    "team:đội|player:cầu thủ|Sunday mornings:các sáng Chủ nhật|join us:tham gia cùng chúng mình",
  ),
  email(
    6,
    5,
    "A Lost Library Card",
    "Kim",
    "Mình không tìm thấy thẻ thư viện.~I cannot find my library card.|Mình đã để nó trên bàn của bạn phải không?~Did I leave it on your desk?|Hãy kiểm tra giúp mình nhé.~Please check for me.",
    "desk:bàn học|check:kiểm tra|library card:thẻ thư viện|leave it:để nó lại",
  ),
  email(
    7,
    9,
    "Midnight Music",
    "Ben",
    "Đêm qua mình nghe thấy tiếng nhạc lúc nửa đêm.~Last night I heard music at midnight.|Một người hàng xóm đang chơi đàn piano.~A neighbor was playing the piano.|Bản nhạc rất hay.~The music was beautiful.",
    "midnight:nửa đêm|neighbor:hàng xóm|the piano:đàn piano|heard music:nghe thấy tiếng nhạc",
  ),
  make(
    8,
    0,
    1,
    1,
    "Dinner Without Phones",
    original("home"),
    "box:hộp|brother:anh hoặc em trai|my family:gia đình tôi|take turns:thay phiên",
  ),
  make(
    9,
    0,
    2,
    3,
    "Why I Like Reading",
    "Đọc sách là sở thích của tôi.~Reading is my hobby.|Sách giúp tôi học từ mới.~Books help me learn new words.|Tôi cũng có thể khám phá nhiều nơi qua sách.~I can also explore many places through books.|Vì vậy tôi đọc sách mỗi ngày.~That is why I read every day.",
    "hobby:sở thích|explore:khám phá|new words:từ mới|help me:giúp tôi",
  ),
  make(
    10,
    0,
    3,
    8,
    "Grandma’s Lemon Tea",
    original("recipe"),
    "honey:mật ong|lemon:chanh|ice cubes:đá viên|stir well:khuấy đều",
  ),
  make(
    11,
    0,
    4,
    1,
    "The Cat at My Window",
    original("cat"),
    "shadow:cái bóng|fur:lông thú|white cat:mèo trắng|have breakfast:ăn sáng",
  ),
  make(
    12,
    0,
    5,
    3,
    "Our Class Survey",
    "Lớp chúng tôi có ba mươi học sinh.~There are thirty students in our class.|Hai mươi bạn đi xe đạp đến trường.~Twenty students cycle to school.|Những bạn còn lại đi bộ.~The others walk.|Không ai đi xe buýt.~Nobody takes the bus.",
    "cycle:đi xe đạp|nobody:không ai|our class:lớp chúng tôi|takes the bus:đi xe buýt",
  ),
  make(
    13,
    1,
    0,
    16,
    "Joining the Photography Club",
    [
      ["Kính gửi thầy cô,", "Dear teachers,"],
      ...original("letter"),
      ["Trân trọng,", "Kind regards,"],
      ["Minh", "Minh"],
    ],
    "landscape:phong cảnh|club:câu lạc bộ|landscape photos:ảnh phong cảnh|look forward to:mong đợi",
  ),
  make(
    14,
    1,
    1,
    6,
    "A Day at the Vet",
    original("future"),
    "patience:sự kiên nhẫn|knowledge:kiến thức|injured kitten:mèo con bị thương|care for:chăm sóc",
  ),
  make(
    15,
    1,
    2,
    15,
    "The Value of Team Sports",
    "Theo tôi, thể thao đồng đội dạy chúng ta cách hợp tác.~In my opinion, team sports teach us how to cooperate.|Khi chơi bóng chuyền, mỗi người đều có một vai trò riêng.~When we play volleyball, everyone has a particular role.|Nếu không giao tiếp, chúng ta dễ mắc lỗi.~Without communication, we are likely to make mistakes.|Những kỹ năng này cũng hữu ích trong các dự án ở trường.~These skills are also useful in school projects.",
    "cooperate:hợp tác|communication:giao tiếp|team sports:thể thao đồng đội|make mistakes:mắc lỗi",
  ),
  make(
    16,
    1,
    3,
    12,
    "A Market After Dark",
    "Khi mặt trời lặn, khu phố cổ trở nên nhộn nhịp.~When the sun sets, the old town comes alive.|Người bán hàng treo những chiếc đèn lồng nhiều màu trên quầy.~Vendors hang colorful lanterns above their stalls.|Khách có thể vừa thưởng thức món ăn địa phương vừa nghe nhạc sống.~Visitors can enjoy local food while listening to live music.|Chợ đóng cửa lúc mười giờ nhưng nhiều người vẫn nán lại chụp ảnh.~The market closes at ten, but many people stay to take photos.",
    "vendors:người bán hàng|stalls:quầy hàng|live music:nhạc sống|comes alive:trở nên nhộn nhịp",
  ),
  make(
    17,
    1,
    4,
    2,
    "The Bus I Missed",
    original("rain"),
    "browsing:xem lướt|child:trẻ em|next bus:chuyến xe tiếp theo|ran into:chạy vào",
  ),
  make(
    18,
    1,
    5,
    10,
    "Cleaning the Riverbank",
    original("river"),
    "rubbish:rác|sorted:phân loại|plastic bottles:chai nhựa|took part in:tham gia",
  ),
  make(
    19,
    2,
    0,
    4,
    "Requesting a Revised Schedule",
    "Kính gửi bà Lee,~Dear Ms Lee,|Tôi viết thư để đề nghị điều chỉnh lịch giao hàng theo thỏa thuận gần đây của chúng ta.~I am writing to request a revised delivery schedule in line with our recent agreement.|Do nhu cầu tăng đột ngột, kho của chúng tôi đã gần hết chỗ.~Due to a sudden rise in demand, our warehouse is nearly full.|Chúng tôi rất cảm kích nếu bà có thể hoãn đợt giao tiếp theo một tuần.~We would appreciate it if you could postpone the next delivery by one week.|Xin vui lòng xác nhận liệu sự thay đổi này có phát sinh thêm chi phí hay không.~Please confirm whether this change would incur additional costs.|Trân trọng,~Yours sincerely,|An~An",
    "warehouse:nhà kho|postpone:trì hoãn|additional costs:chi phí bổ sung|incur additional costs:phát sinh chi phí bổ sung",
  ),
  make(
    20,
    2,
    1,
    3,
    "The Night Before Exams",
    original("science"),
    "revise:ôn tập|details:chi tiết|shorter sections:các phần ngắn hơn|stay up late:thức khuya",
  ),
  make(
    21,
    2,
    2,
    11,
    "Should Phones Be Banned?",
    original("tech"),
    "notifications:thông báo|distract:làm mất tập trung|clear rules:quy định rõ ràng|look up:tra cứu",
  ),
  make(
    22,
    2,
    3,
    10,
    "Tourism in a Fishing Village",
    original("travel"),
    "revenue:doanh thu|livelihoods:sinh kế|natural beauty:vẻ đẹp tự nhiên|has grown:đã tăng",
  ),
  make(
    23,
    2,
    4,
    16,
    "A Postcard from the Future",
    original("story"),
    "stamp:tem|handwriting:chữ viết tay|old school:trường cũ|torn down:phá bỏ",
  ),
  make(
    24,
    2,
    5,
    5,
    "Assessing the New Bus Route",
    "Báo cáo này đánh giá tác động của tuyến xe buýt mới sau sáu tháng hoạt động.~This report assesses the impact of the new bus route after six months of operation.|Dữ liệu được thu thập thông qua khảo sát hành khách vào giờ cao điểm.~Data were collected through passenger surveys during peak hours.|Mặc dù thời gian di chuyển trung bình giảm, tình trạng quá tải vẫn thường xuyên xảy ra.~Although average travel time decreased, overcrowding remained a frequent problem.|Một số hành khách cho biết họ phải đợi đến chuyến thứ ba mới lên được xe.~Several passengers reported having to wait for the third bus before they could board.|Chúng tôi kiến nghị tăng tần suất chạy xe vào buổi sáng trước khi mở rộng tuyến.~We recommend increasing morning service frequency before extending the route.",
    "overcrowding:quá tải|frequency:tần suất|peak hours:giờ cao điểm|were collected:được thu thập",
  ),
];
