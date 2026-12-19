export type Passage = {
  id: string;
  title: string;
  level: string;
  genre: string;
  focus: string;
  tip: string;
  lines: [string, string, string][];
};
export const passages: Passage[] = [
  {
    id: "cat",
    title: "Vị khách bên cửa sổ",
    level: "A2",
    genre: "Miêu tả",
    focus: "Hiện tại đơn",
    tip: "Khi kể thói quen của Mây, dùng it hoặc tên riêng với động từ thêm -s hoặc -es.",
    lines: [
      [
        "Mỗi sáng, một chú mèo trắng đến bên cửa sổ phòng tôi.",
        "Every morning, a white cat comes to my bedroom window.",
        "white;cat|kitten;window;morning",
      ],
      [
        "Tôi gọi nó là Mây vì bộ lông của nó mềm như mây.",
        "I call it May because its fur is as soft as a cloud.",
        "call|named|name;fur|coat;soft;cloud",
      ],
      [
        "Trong lúc tôi ăn sáng, nó thường ngồi yên trên ghế.",
        "While I have breakfast, it usually sits quietly on a chair.",
        "breakfast;chair|seat;quiet|quietly|still",
      ],
      [
        "Đôi khi nó cố bắt bóng của chính mình.",
        "Sometimes it tries to catch its own shadow.",
        "sometimes|occasionally;catch|chase;shadow",
      ],
      [
        "Nhờ Mây, tôi luôn bắt đầu ngày mới với một nụ cười.",
        "Thanks to May, I always start my day with a smile.",
        "day|morning;smile|smiling",
      ],
    ],
  },
  {
    id: "home",
    title: "Bữa tối không điện thoại",
    level: "A2",
    genre: "Đời sống",
    focus: "Trạng từ tần suất",
    tip: "Đặt usually trước động từ thường. Dùng take turns + V-ing để diễn đạt việc thay phiên nhau.",
    lines: [
      [
        "Gia đình tôi thường ăn tối lúc bảy giờ.",
        "My family usually has dinner at seven.",
        "family;dinner|supper;seven|7",
      ],
      [
        "Trước bữa ăn, mọi người để điện thoại trong một chiếc hộp.",
        "Before the meal, everyone puts their phone in a box.",
        "before;phone|phones;box",
      ],
      [
        "Chúng tôi thay phiên nhau kể về một điều thú vị trong ngày.",
        "We take turns sharing something interesting about our day.",
        "turns|one by one;day;interesting|fun|exciting",
      ],
      [
        "Sau bữa tối, anh trai tôi rửa bát còn tôi lau bàn.",
        "After dinner, my brother washes the dishes while I wipe the table.",
        "brother;dishes|plates|washing up;table",
      ],
    ],
  },
  {
    id: "invite",
    title: "Hẹn cậu ở hội sách",
    level: "A2",
    genre: "Tin nhắn",
    focus: "Lời mời",
    tip: "Dùng Would you like to + động từ nguyên mẫu để mời bạn. Sau Let’s dùng động từ nguyên mẫu.",
    lines: [
      [
        "Cuối tuần này cậu có rảnh không?",
        "Are you free this weekend?",
        "free|available;weekend",
      ],
      [
        "Trường mình sẽ tổ chức hội sách vào sáng thứ Bảy.",
        "Our school is holding a book fair on Saturday morning.",
        "school;book fair|book festival;saturday;morning",
      ],
      [
        "Cậu có muốn đi cùng mình không?",
        "Would you like to come with me?",
        "come|go|join;me|us",
      ],
      [
        "Hãy gặp nhau trước cổng trường lúc tám giờ nhé!",
        "Let’s meet at the school gate at eight!",
        "meet;gate|entrance;eight|8",
      ],
    ],
  },
  {
    id: "recipe",
    title: "Trà chanh của bà",
    level: "A2",
    genre: "Hướng dẫn",
    focus: "Câu mệnh lệnh",
    tip: "Bắt đầu mỗi bước bằng động từ nguyên mẫu. Có thể dùng first, then và finally để nối các bước.",
    lines: [
      [
        "Đầu tiên, hãy pha một tách trà và để nguội.",
        "First, make a cup of tea and let it cool.",
        "tea;cool",
      ],
      [
        "Tiếp theo, vắt nửa quả chanh vào cốc.",
        "Next, squeeze half a lemon into the cup.",
        "half;lemon|lime;squeeze",
      ],
      [
        "Thêm một thìa mật ong và khuấy đều.",
        "Add a spoonful of honey and stir well.",
        "honey;stir|mix;spoonful|spoon|teaspoon|tablespoon",
      ],
      [
        "Cuối cùng, cho vài viên đá vào và thưởng thức.",
        "Finally, add a few ice cubes and enjoy.",
        "ice;enjoy",
      ],
    ],
  },
  {
    id: "rain",
    title: "Một lần lỡ chuyến xe",
    level: "B1",
    genre: "Kể chuyện",
    focus: "Quá khứ đơn và tiếp diễn",
    tip: "Dùng quá khứ tiếp diễn làm nền cho hành động bất ngờ ở quá khứ đơn. Ví dụ “I was walking when …”.",
    lines: [
      [
        "Chiều hôm qua, trời bắt đầu mưa khi tôi đang đợi xe buýt.",
        "Yesterday afternoon, it started to rain while I was waiting for the bus.",
        "yesterday;rain|raining;bus;waiting",
      ],
      [
        "Tôi chạy vào một hiệu sách nhỏ để trú mưa.",
        "I ran into a small bookstore to get out of the rain.",
        "bookstore|bookshop|book store|book shop;rain|shelter",
      ],
      [
        "Trong lúc xem sách, tôi tìm thấy một cuốn truyện mà tôi từng rất thích hồi nhỏ.",
        "While I was browsing, I found a storybook I used to love as a child.",
        "found|discovered;child|kid|childhood|little|young",
      ],
      [
        "Khi tôi nhìn ra ngoài, xe đã đi mất.",
        "When I looked outside, the bus had already left.",
        "bus;left|gone|departed",
      ],
      [
        "Tôi không thấy tiếc vì đã có một cuốn sách hay để đọc trên chuyến xe tiếp theo.",
        "I had no regrets because I had a good book to read on the next bus.",
        "regrets|regret|mind|sorry|upset;book;next",
      ],
    ],
  },
  {
    id: "letter",
    title: "Lá thư gửi câu lạc bộ",
    level: "B1",
    genre: "Email",
    focus: "Văn phong lịch sự",
    tip: "Mở đầu bằng I am writing to … Khi hỏi gián tiếp, dùng Could you tell me when the club meets? với trật tự câu kể.",
    lines: [
      [
        "Tôi viết thư này để đăng ký tham gia câu lạc bộ nhiếp ảnh của trường.",
        "I am writing to apply to join the school photography club.",
        "writing;join|apply|sign up;photography|photo;club",
      ],
      [
        "Tôi đã chụp ảnh phong cảnh được hai năm.",
        "I have been taking landscape photos for two years.",
        "landscape|landscapes|scenery;two|2;years",
      ],
      [
        "Tuy nhiên, tôi vẫn gặp khó khăn khi chụp ảnh vào ban đêm.",
        "However, I still find it difficult to take pictures at night.",
        "difficult|difficulty|trouble|struggle|hard;night|dark",
      ],
      [
        "Thầy cô có thể cho tôi biết khi nào câu lạc bộ họp không?",
        "Could you tell me when the club meets?",
        "when|time|schedule;meets|meet|meetings|meeting",
      ],
      [
        "Tôi rất mong nhận được phản hồi của thầy cô.",
        "I look forward to hearing from you.",
        "hearing|reply|response|answer",
      ],
    ],
  },
  {
    id: "river",
    title: "Dòng sông sau buổi dọn rác",
    level: "B1",
    genre: "Báo cáo",
    focus: "Câu bị động",
    tip: "Dùng was/were + phân từ quá khứ khi muốn nhấn mạnh kết quả thu gom. Với waste không đếm được, dùng was.",
    lines: [
      [
        "Chủ nhật tuần trước, ba mươi học sinh đã tham gia dọn rác bên bờ sông.",
        "Last Sunday, thirty students took part in a riverside cleanup.",
        "sunday;thirty|30;students|pupils;river|riverside|riverbank",
      ],
      [
        "Trong hai giờ, hơn năm mươi ki-lô-gam rác đã được thu gom.",
        "In two hours, more than fifty kilograms of rubbish were collected.",
        "two|2;hours;50|fifty;collected|gathered|picked up",
      ],
      [
        "Phần lớn rác là chai nhựa và túi ni lông.",
        "Most of the waste consisted of plastic bottles and bags.",
        "plastic;bottles;bags",
      ],
      [
        "Các chai được phân loại rồi gửi đến một trung tâm tái chế.",
        "The bottles were sorted and sent to a recycling centre.",
        "sorted|separated;sent|taken|delivered;recycling",
      ],
      [
        "Nhóm đề nghị đặt thêm thùng rác dọc bờ sông.",
        "The group suggested putting more bins along the riverbank.",
        "bins|cans|containers;more|extra|additional",
      ],
    ],
  },
  {
    id: "future",
    title: "Một ngày làm bác sĩ thú y",
    level: "B1",
    genre: "Nhật ký",
    focus: "Kế hoạch và dự định",
    tip: "Dùng hope to + động từ và be going to + động từ. Vet là cách gọi ngắn của veterinarian.",
    lines: [
      [
        "Hôm nay tôi đã đến thăm một phòng khám thú y gần nhà.",
        "Today I visited a veterinary clinic near my home.",
        "today;clinic|hospital;near|close",
      ],
      [
        "Một bác sĩ đã chỉ cho tôi cách chăm sóc mèo con bị thương.",
        "A vet showed me how to care for an injured kitten.",
        "vet|veterinarian|doctor;injured|hurt|wounded;kitten|cat",
      ],
      [
        "Công việc này đòi hỏi cả kiến thức lẫn sự kiên nhẫn.",
        "This job requires both knowledge and patience.",
        "knowledge;patience",
      ],
      [
        "Từ học kỳ tới, tôi dự định dành nhiều thời gian hơn cho môn Sinh học.",
        "Starting next term, I am going to spend more time studying biology.",
        "term|semester;more;biology",
      ],
      [
        "Tôi hy vọng một ngày nào đó mình có thể mở phòng khám riêng.",
        "I hope to open my own clinic one day.",
        "hope|dream;own;clinic|hospital",
      ],
    ],
  },
  {
    id: "tech",
    title: "Có nên cấm điện thoại?",
    level: "B2",
    genre: "Nghị luận",
    focus: "Lập luận hai chiều",
    tip: "Thử dùng although cho ý nhượng bộ và instead of + V-ing khi đề xuất giải pháp. Tránh ghép although và but trong cùng một cấu trúc.",
    lines: [
      [
        "Nhiều người cho rằng điện thoại nên bị cấm hoàn toàn trong lớp học.",
        "Many people believe that phones should be banned entirely from classrooms.",
        "phones|smartphones|mobile phones;banned|prohibited|ban;class|classrooms|classroom",
      ],
      [
        "Mặc dù thông báo có thể khiến học sinh mất tập trung, điện thoại cũng là một công cụ học tập hữu ích.",
        "Although notifications can distract students, phones can also be useful learning tools.",
        "notifications|alerts;distract|distracting|distraction;useful|helpful|valuable",
      ],
      [
        "Chẳng hạn, học sinh có thể tra cách phát âm của một từ mới chỉ trong vài giây.",
        "For instance, students can look up the pronunciation of a new word in seconds.",
        "pronunciation|pronounce;word;seconds",
      ],
      [
        "Vấn đề nằm ở cách sử dụng thiết bị chứ không chỉ ở bản thân thiết bị.",
        "The problem lies in how the device is used, not just in the device itself.",
        "problem|issue;device|phone;used|use|using",
      ],
      [
        "Thay vì cấm hoàn toàn, giáo viên nên quy định rõ khi nào học sinh được phép dùng điện thoại.",
        "Instead of imposing a complete ban, teachers should set clear rules about when students may use their phones.",
        "teachers;rules|guidelines|limits;when",
      ],
      [
        "Cách này có thể giúp học sinh dần hình thành thói quen sử dụng công nghệ có trách nhiệm.",
        "This approach could help students gradually develop responsible habits when using technology.",
        "responsible|responsibly;technology|tech;habits",
      ],
    ],
  },
  {
    id: "travel",
    title: "Du lịch và làng biển",
    level: "B2",
    genre: "Phân tích",
    focus: "Nguyên nhân và hệ quả",
    tip: "Phân biệt because + mệnh đề với because of + cụm danh từ. Có thể dùng as a result để nối hai câu.",
    lines: [
      [
        "Trong vài năm qua, lượng khách đến làng chài của tôi đã tăng đáng kể.",
        "Over the past few years, the number of visitors to my fishing village has grown considerably.",
        "visitors|tourists;village;grown|increased|risen",
      ],
      [
        "Nhờ đó, nhiều gia đình đã có thêm nguồn thu nhập.",
        "As a result, many families have gained an additional source of income.",
        "families|households;income|earnings",
      ],
      [
        "Tuy nhiên, lượng rác thải cũng tăng nhanh hơn khả năng xử lý của địa phương.",
        "However, the amount of waste has grown faster than the local community can manage.",
        "waste|rubbish|trash;faster|outpaced|exceeded",
      ],
      [
        "Nếu tình trạng này tiếp diễn, bãi biển có thể mất đi vẻ đẹp tự nhiên.",
        "If this continues, the beach may lose its natural beauty.",
        "beach;natural;beauty|charm",
      ],
      [
        "Chính quyền nên dùng một phần doanh thu từ du lịch để cải thiện hệ thống thu gom rác.",
        "Local authorities should invest some tourism revenue in improving waste collection.",
        "authorities|government|council;revenue|income|money;collection|collecting",
      ],
      [
        "Bảo vệ môi trường cũng chính là bảo vệ sinh kế lâu dài của người dân.",
        "Protecting the environment also safeguards local livelihoods in the long run.",
        "environment;livelihoods|livelihood|income;long|future",
      ],
    ],
  },
  {
    id: "science",
    title: "Giấc ngủ trước kỳ thi",
    level: "B2",
    genre: "Giải thích",
    focus: "So sánh và đối chiếu",
    tip: "Dùng whereas để đối chiếu hai vế và the more …, the harder … cho quan hệ tăng tiến.",
    lines: [
      [
        "Trước kỳ thi, một số bạn thức khuya để ôn hết bài, trong khi những bạn khác chọn đi ngủ sớm.",
        "Before exams, some students stay up late to revise everything, whereas others go to bed early.",
        "exam|exams|tests;late;early",
      ],
      [
        "Tôi từng nghĩ rằng học càng lâu thì kết quả càng tốt.",
        "I used to think that the longer I studied, the better my results would be.",
        "longer|more;better;results|scores|grades",
      ],
      [
        "Thế nhưng, càng mệt tôi càng khó tập trung vào những chi tiết nhỏ.",
        "Yet the more tired I became, the harder it was to focus on small details.",
        "tired|exhausted;focus|concentrate;details",
      ],
      [
        "Vì vậy, tôi bắt đầu chia nội dung cần ôn thành những phần ngắn hơn.",
        "I therefore started dividing my revision into shorter sections.",
        "dividing|splitting|divide|split|breaking;shorter|smaller",
      ],
      [
        "Thay đổi này giúp tôi vừa có thời gian nghỉ ngơi vừa nhớ được nhiều hơn vào sáng hôm sau.",
        "This change gave me time to rest and helped me remember more the next morning.",
        "rest|relax|breaks;remember|recall|retain;morning",
      ],
    ],
  },
  {
    id: "story",
    title: "Bưu thiếp từ tương lai",
    level: "B2",
    genre: "Sáng tác",
    focus: "Quá khứ hoàn thành",
    tip: "Dùng had + phân từ quá khứ cho việc xảy ra trước một mốc trong quá khứ. Dùng would để diễn tả tương lai nhìn từ mốc đó.",
    lines: [
      [
        "Khi mở hộp thư vào một buổi sáng tháng Mười, tôi phát hiện một tấm bưu thiếp không có tem.",
        "When I opened the mailbox one October morning, I found a postcard without a stamp.",
        "october;postcard;stamp",
      ],
      [
        "Bức ảnh trên đó là ngôi trường cũ đã bị phá bỏ mười năm trước.",
        "The picture showed my old school, which had been torn down ten years earlier.",
        "school;demolished|torn down|destroyed|knocked down;ten|10",
      ],
      [
        "Điều khiến tôi rùng mình là nét chữ ở mặt sau giống hệt chữ của tôi.",
        "What made me shiver was that the handwriting on the back was identical to mine.",
        "handwriting|writing;back;mine|my own|my handwriting",
      ],
      [
        "Tin nhắn chỉ có một dòng ngắn ngủi.",
        "The message consisted of just one short line.",
        "message|note;line|sentence",
      ],
      [
        "Nó nói rằng ngày mai tôi sẽ gặp một người mà tôi đã quên từ lâu.",
        "It said that the next day I would meet someone I had long forgotten.",
        "meet|see;forgotten|forgot;tomorrow|next day|following day",
      ],
    ],
  },
];
