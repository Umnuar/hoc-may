import type { Lesson } from "./content";
export type Review = {
  wrong: string[];
  cards: Record<string, { due: string; level: number }>;
};
export const empty: Review = { wrong: [], cards: {} };
type Drill = [string, string, string];
const drills: Record<string, Drill> = {
  m1: [
    "Phủ định của x > 5 là x ≤ bao nhiêu?",
    "5",
    "Phủ định phải bao gồm cả trường hợp x = 5.",
  ],
  m2: [
    "A = {1, 3, 5}, B = {3, 5, 7}. A ∪ B có bao nhiêu phần tử?",
    "4",
    "Hợp là {1, 3, 5, 7}. Mỗi phần tử chỉ tính một lần.",
  ],
  m3: [
    "Tìm hoành độ đỉnh của y = x² + 6x + 2.",
    "-3",
    "Dùng −b/(2a) = −6/2 = −3.",
  ],
  p1: [
    "Đi 8 m về tây rồi 3 m về đông. Chọn chiều dương hướng đông. Độ dịch chuyển bằng bao nhiêu mét?",
    "-5",
    "Độ dịch chuyển là −8 + 3 = −5 m.",
  ],
  p2: [
    "Xe đi 60 km trong 1 giờ, nghỉ 30 phút rồi đi 30 km trong 30 phút. Tốc độ trung bình cả chuyến bằng bao nhiêu km/h?",
    "45",
    "Tổng quãng đường 90 km chia cho 2 giờ, kể cả lúc nghỉ.",
  ],
  p3: [
    "Xe tăng vận tốc từ 3 m/s lên 18 m/s trong 5 giây. Gia tốc trung bình bằng bao nhiêu m/s²?",
    "3",
    "Lấy (18 − 3) / 5 = 3 m/s².",
  ],
  e1: [
    "Điền dạng đúng của wash. He ___ his uniform every Friday.",
    "washes",
    "He đi với động từ ngôi thứ ba số ít. Động từ kết thúc bằng -sh thêm -es.",
  ],
  e2: [
    "Điền dạng hiện tại tiếp diễn của do. We ___ our homework now.",
    "are doing",
    "We đi với are, sau đó thêm doing.",
  ],
  e3: [
    "Chia reuse ở bị động hiện tại đơn. This bag ___ every week.",
    "is reused",
    "This bag là số ít, dùng is + reused.",
  ],
};
export function questions(l: Lesson) {
  const first = {
    id: l.id,
    question: l.question,
    choices: l.choices,
    solution: l.choices[l.answer],
    reason: l.reason,
    lesson: l,
  };
  const extra = drills[l.id];
  if (!extra) return [first];
  const [question, solution, reason] = extra;
  return [
    first,
    {
      id: l.id + "-write",
      question,
      solution,
      reason,
      choices: [] as string[],
      lesson: l,
    },
  ];
}
export type Question = ReturnType<typeof questions>[number];
export function check(q: Question, a: string) {
  const clean = (v: string) =>
    v
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace("−", "-")
      .replace(/([.,]0+)$/, "");
  return clean(q.solution) === clean(a);
}
export function mark(r: Review, id: string, right: boolean) {
  const rest = r.wrong.filter((x) => x !== id);
  return { ...r, wrong: right ? rest : [...rest, id] };
}
export function schedule(
  r: Review,
  id: string,
  known: boolean,
  now = new Date(),
) {
  const level = known ? Math.min((r.cards[id]?.level ?? 0) + 1, 4) : 0;
  const date = new Date(now);
  date.setDate(date.getDate() + [0, 1, 3, 7, 14][level]);
  return {
    ...r,
    cards: {
      ...r.cards,
      [id]: { level, due: date.toLocaleDateString("sv-SE") },
    },
  };
}
export function shuffle<T>(items: T[]) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
