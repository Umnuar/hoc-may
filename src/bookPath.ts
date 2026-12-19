import type { BookLesson, Curriculum } from "./curriculum";

export type LessonProgress = {
  id: string;
  step: number;
  part?: number;
  index: number;
  picked?: number;
  missed: number[];
};

export function orderedLessons(c: Curriculum, unitId: string) {
  function rank(l: BookLesson) {
    if (/^(Bài tập cuối|Bài tập ôn|Ôn tập chương)/i.test(l.title)) return 2;
    if (/(-lesson|-l\d+)$/.test(l.id)) return 1;
    return 0;
  }
  return c.lessons
    .filter((l) => l.unitId === unitId)
    .sort((a, b) => rank(a) - rank(b));
}

const prompts: [RegExp, string][] = [
  [
    /mệnh đề/i,
    "“Hôm nay là thứ Hai” và “Hôm nay là thứ mấy?” khác nhau ở đâu? Thử xem câu nào có thể nhận giá trị đúng hoặc sai, kể cả khi em chưa biết đáp án.",
  ],
  [
    /tập hợp|phần tử/i,
    "Vẽ hai vòng tròn giao nhau. Nếu một bạn thuộc cả hai nhóm, em sẽ đặt tên bạn ấy ở đâu? Khi cộng số người của hai nhóm, tên đó được đếm mấy lần?",
  ],
  [
    /bất phương trình/i,
    "Thay một điểm vào bất phương trình để kiểm tra nó có thuộc miền nghiệm không. Với điểm nằm trên đường biên, dấu < và ≤ khác nhau thế nào?",
  ],
  [
    /tam giác|lượng giác/i,
    "Vẽ hình rồi đánh dấu góc và cạnh đã biết. Có cặp cạnh và góc đối diện nào cùng biết không? Dữ kiện đó giúp em chọn hệ thức nào?",
  ],
  [
    /vectơ/i,
    "Vẽ hai mũi tên dài bằng nhau nhưng ngược hướng. Chúng biểu diễn cùng độ dài hay cùng vectơ?",
  ],
  [
    /mẫu số liệu|trung vị|số trung bình/i,
    "Thử thay số lớn nhất trong dãy 2, 3, 4 bằng 100. Số trung bình và trung vị thay đổi ra sao?",
  ],
  [
    /hàm số|parabol|tam thức/i,
    "Chọn một giá trị x được phép rồi tính y. Trên đồ thị, điểm (x, y) nằm phía nào của trục hoành? Dấu của y cho em biết điều gì?",
  ],
  [
    /tọa độ|đường thẳng|đường tròn|conic|elip|hypebol/i,
    "Phác hình trước khi biến đổi. Nếu một điểm thuộc đường đang xét, tọa độ của nó phải thỏa điều kiện nào?",
  ],
  [
    /tổ hợp|chỉnh hợp|hoán vị|quy tắc đếm/i,
    "Đổi chỗ hai người đã chọn. Kết quả có được tính là một cách mới không? Hãy quyết định điều này trước khi đếm.",
  ],
  [
    /xác suất/i,
    "Liệt kê các kết quả có thể xảy ra rồi khoanh những kết quả thuận lợi. Chúng có đồng khả năng không?",
  ],
  [
    /hệ phương trình/i,
    "Đặt tên và ghi đơn vị cho từng ẩn. Nếu muốn loại một ẩn, em cần phối hợp hai phương trình nào?",
  ],
  [
    /quy nạp|Newton.*nhị thức|nhị thức/i,
    "Thử công thức với n = 1 rồi n = 2. Kết quả gợi ý quy luật gì? Hai trường hợp đó đã đủ để kết luận cho mọi n chưa?",
  ],
  [
    /làm quen với vật lí/i,
    "Một bạn nói vật nặng luôn rơi nhanh hơn vật nhẹ. Em sẽ đo gì và giữ những điều kiện nào giống nhau để kiểm tra dự đoán ấy?",
  ],
  [
    /an toàn/i,
    "Trước khi bật thiết bị, hãy tìm một nguy cơ và nêu cách phòng tránh. Nếu chưa chắc cách sử dụng, em cần hỏi ai?",
  ],
  [
    /sai số|phép đo|thực hành/i,
    "Em đo trực tiếp đại lượng nào, còn đại lượng nào phải tính? Thử giải thích vì sao hai lần đo có thể cho kết quả hơi khác nhau.",
  ],
  [
    /động lượng/i,
    "Chọn chiều dương rồi vẽ vận tốc trước và sau tương tác. Trong khoảng thời gian ấy, có thể bỏ qua xung lượng của ngoại lực không?",
  ],
  [
    /chuyển động tròn/i,
    "Vẽ vận tốc ở hai điểm khác nhau trên quỹ đạo tròn. Nếu tốc độ không đổi thì hướng vận tốc có đổi không?",
  ],
  [
    /động học|vận tốc|gia tốc|rơi tự do|độ dịch chuyển/i,
    "Đi 3 m rồi quay về chỗ cũ. Quãng đường và độ dịch chuyển có bằng nhau không? Hãy chọn gốc và chiều dương trước khi tính.",
  ],
  [
    /động lực học|lực|moment/i,
    "Khoanh riêng vật đang xét. Mỗi lực tác dụng lên vật do đâu gây ra? Vẽ các mũi tên và kiểm tra hướng trước khi viết phương trình.",
  ],
  [
    /năng lượng|công suất|cơ năng/i,
    "Cùng đưa một chiếc cặp lên bàn, lần thứ hai làm nhanh hơn. Công nâng và công suất trung bình thay đổi thế nào nếu hai lần đều bắt đầu và kết thúc ở trạng thái nghỉ?",
  ],
  [
    /áp suất|biến dạng/i,
    "Cùng một lực ép, nếu diện tích tiếp xúc giảm một nửa thì áp suất thay đổi thế nào? Hãy phân biệt lực với áp suất.",
  ],
  [
    /pronunciation|ngữ âm/i,
    "Đọc chậm từng từ mẫu rồi đọc lại ở tốc độ tự nhiên. Phần âm nào dễ bị bỏ sót? Hãy dựa vào âm đọc khi so sánh.",
  ],
  [
    /listening/i,
    "Dự đoán người nói và chủ đề từ tiêu đề. Khi xem kịch bản, lần đầu tìm ý chính, lần sau tìm chi tiết chứng minh.",
  ],
  [
    /reading/i,
    "Đọc lướt để tìm ý chính. Sau đó chọn một từ khóa trong câu hỏi và tìm câu diễn đạt cùng ý trong đoạn văn.",
  ],
  [
    /speaking|communication|everyday english/i,
    "Xác định hai người đang nói với nhau và mục đích của lời thoại. Thử đáp lại bằng một câu của em trước khi nhìn mẫu.",
  ],
  [
    /writing|project/i,
    "Em đang viết hoặc trình bày cho ai? Hãy thử một câu mở đầu và hai ý hỗ trợ, rồi so với cách sắp xếp trong mẫu.",
  ],
  [
    /vocabulary/i,
    "Chọn một từ trong bài và tìm những từ thường đi cùng nó. Thử đặt cả cụm vào một câu kể về chính em.",
  ],
  [
    /grammar|thì hiện tại/i,
    "Tìm chủ ngữ, mốc thời gian và ý người nói muốn diễn đạt. Khi đổi ngữ cảnh, phần nào trong cấu trúc câu phải thay đổi?",
  ],
  [
    /getting started/i,
    "Xem tiêu đề và đoán hai người sẽ nói về điều gì. Khi đọc hội thoại, tìm một cụm từ giúp em kiểm tra dự đoán.",
  ],
];

export function promptFor(l: BookLesson, unit: string, subject: string) {
  if (subject === "math" && /thực hành trải nghiệm/i.test(l.title))
    return "Xác định câu hỏi thực tế cần trả lời. Em cần thu thập dữ liệu nào và sẽ kiểm tra kết quả bằng cách nào?";
  if (subject === "physics" && l.unitId === "physics-cd-3")
    return "Hãy lấy một ví dụ trong đời sống. Em sẽ dùng dữ liệu nào để đánh giá tác động của hoạt động ấy đến môi trường?";
  for (const text of [l.title, unit]) {
    const match = prompts.find(([pattern]) => pattern.test(text));
    if (match) return match[1];
  }
  return subject === "english"
    ? "Đọc câu hỏi trước, tìm dấu hiệu về ngữ cảnh rồi thử diễn đạt lại ý chính bằng lời của em."
    : subject === "physics"
      ? "Hiện tượng nào đang được mô tả? Thử nêu một dự đoán và một quan sát có thể dùng để kiểm tra nó."
      : "Tách điều đã biết và điều cần tìm. Hãy thử một trường hợp đơn giản rồi giải thích vì sao cách làm ấy phù hợp.";
}
