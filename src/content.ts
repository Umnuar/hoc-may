export const subjects = {
  math: "Toán học",
  physics: "Vật lí",
  english: "Tiếng Anh",
};
export type Subject = keyof typeof subjects;
export type Lesson = {
  id: string;
  grade: number;
  subject: Subject;
  topic: string;
  title: string;
  theory: string;
  example: string;
  question: string;
  choices: string[];
  answer: number;
  reason: string;
};
function lesson(
  subject: Subject,
  id: string,
  topic: string,
  title: string,
  theory: string,
  example: string,
  question: string,
  choices: string[],
  answer: number,
  reason: string,
): Lesson {
  return {
    grade: 10,
    subject,
    id,
    topic,
    title,
    theory,
    example,
    question,
    choices,
    answer,
    reason,
  };
}
export const lessons = [
  lesson(
    "math",
    "m1",
    "Mệnh đề và tập hợp",
    "Mệnh đề và phủ định",
    "Mệnh đề là câu khẳng định có thể xác định đúng hoặc sai. Phủ định của mệnh đề P có giá trị đúng sai ngược với P. Để phủ định “mọi”, hãy tìm “ít nhất một” trường hợp không thỏa mãn.",
    "Phủ định của “Mọi số tự nhiên đều chẵn” là “Có ít nhất một số tự nhiên lẻ”. Số 3 là một ví dụ.",
    "Phủ định của “Mọi học sinh đều có sách” là gì?",
    [
      "Không ai có sách",
      "Có ít nhất một học sinh không có sách",
      "Có học sinh có sách",
    ],
    1,
    "Chỉ cần một bạn thiếu sách là khẳng định ban đầu sai.",
  ),
  lesson(
    "physics",
    "p1",
    "Động học",
    "Độ dịch chuyển và quãng đường",
    "Quãng đường tính theo toàn bộ đường đi. Độ dịch chuyển là vectơ nối vị trí đầu với vị trí cuối. Trên một trục, độ dịch chuyển có dấu theo chiều dương đã chọn.",
    "Đi 5 m về đông rồi 2 m về tây, bạn đi được 7 m và dịch chuyển 3 m về đông.",
    "Bạn chạy một vòng sân dài 400 m về đúng điểm xuất phát. Độ lớn độ dịch chuyển là bao nhiêu?",
    ["400 m", "800 m", "0 m"],
    2,
    "Điểm đầu trùng điểm cuối nên vectơ độ dịch chuyển bằng vectơ không.",
  ),
  lesson(
    "english",
    "e1",
    "Family life",
    "Present simple",
    "Dùng hiện tại đơn để diễn tả thói quen. Với he, she, it hoặc chủ ngữ số ít ở ngôi thứ ba, thêm -s hoặc -es vào động từ thường trong câu khẳng định.",
    "My sister washes the dishes every evening. → Chị tôi rửa bát mỗi tối.",
    "My father ___ dinner every Sunday.",
    ["cooks", "cook", "cooking"],
    0,
    "“Every Sunday” chỉ thói quen. “My father” tương ứng với he nên dùng cooks.",
  ),
  lesson(
    "math",
    "m2",
    "Mệnh đề và tập hợp",
    "Các phép toán trên tập hợp",
    "Giao A ∩ B chứa các phần tử thuộc cả hai tập. Hợp A ∪ B chứa phần tử thuộc ít nhất một tập. Hiệu A ∖ B chỉ giữ phần tử thuộc A và không thuộc B.",
    "A = {1, 2}, B = {2, 3}. Khi đó A ∩ B = {2} và A ∪ B = {1, 2, 3}.",
    "Với A = {2, 4, 6}, B = {4, 6, 8}, tìm A ∖ B.",
    ["{4, 6}", "{8}", "{2}"],
    2,
    "Loại 4 và 6 khỏi A vì chúng cũng thuộc B.",
  ),
  lesson(
    "physics",
    "p2",
    "Động học",
    "Tốc độ trung bình",
    "Tốc độ trung bình bằng tổng quãng đường chia cho tổng thời gian, kể cả thời gian nghỉ. Khi dùng mét và giây, kết quả có đơn vị m/s.",
    "Đi 120 m trong 60 s rồi nghỉ 20 s, tốc độ trung bình là 120 / 80 = 1,5 m/s.",
    "Một xe đi 90 km trong 2 giờ, tính cả lúc nghỉ. Tốc độ trung bình là bao nhiêu?",
    ["45 km/h", "90 km/h", "180 km/h"],
    0,
    "Lấy 90 km chia cho 2 giờ được 45 km/h.",
  ),
  lesson(
    "english",
    "e2",
    "Family life",
    "Present continuous",
    "Hiện tại tiếp diễn mô tả việc đang xảy ra. Dùng am, is hoặc are theo chủ ngữ rồi thêm động từ dạng V-ing.",
    "They are cleaning the kitchen now. → Họ đang dọn bếp.",
    "Look! Our dog ___ in the garden.",
    ["runs", "is running", "are running"],
    1,
    "“Look!” hướng sự chú ý vào hành động hiện tại. “Our dog” là số ít nên dùng is running.",
  ),
  lesson(
    "math",
    "m3",
    "Hàm số",
    "Hàm số bậc hai",
    "Đồ thị y = ax² + bx + c với a ≠ 0 là một parabol có trục đối xứng x = −b/(2a). Khi a > 0, đỉnh là điểm thấp nhất. Khi a < 0, đỉnh là điểm cao nhất.",
    "Với y = x² − 4x + 3, hoành độ đỉnh là 2. Thay x = 2 được y = −1.",
    "Trục đối xứng của y = 2x² − 8x + 1 là đường nào?",
    ["x = 2", "x = 4", "x = −2"],
    0,
    "Thay a = 2, b = −8 vào công thức được 8 / 4 = 2.",
  ),
  lesson(
    "physics",
    "p3",
    "Động học",
    "Gia tốc",
    "Gia tốc trung bình đo sự thay đổi vận tốc trong một đơn vị thời gian. Trên một trục, lấy vận tốc cuối trừ vận tốc đầu rồi chia cho khoảng thời gian.",
    "Vận tốc tăng từ 2 m/s lên 8 m/s trong 3 s thì gia tốc trung bình là (8 − 2) / 3 = 2 m/s².",
    "Vận tốc giảm từ 12 m/s xuống 4 m/s trong 4 s. Gia tốc trung bình là bao nhiêu?",
    ["2 m/s²", "−2 m/s²", "−4 m/s²"],
    1,
    "(4 − 12) / 4 = −2 m/s². Dấu âm cho biết gia tốc ngược chiều dương.",
  ),
  lesson(
    "english",
    "e3",
    "Humans and the environment",
    "The passive voice",
    "Câu bị động nhấn mạnh đối tượng chịu tác động. Ở hiện tại đơn, dùng am/is/are + phân từ quá khứ. Có thể lược bỏ người thực hiện khi không cần nêu rõ.",
    "People recycle paper. → Paper is recycled. (Giấy được tái chế.)",
    "Plastic bottles ___ here every day.",
    ["collect", "is collected", "are collected"],
    2,
    "Bottles là số nhiều và là vật được thu gom nên dùng are collected.",
  ),
];
