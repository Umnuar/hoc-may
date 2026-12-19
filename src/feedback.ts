import type { Passage } from "./passages";
const rules: [RegExp, string][] = [
  [/\bi (?:is|are)\b/i, "Chủ ngữ I đi với am ở hiện tại."],
  [
    /\b(?:she|he|it|the cat|my brother|everyone) (?:are|were|have|do|go|come|sit|wash|try|want|like|need|put)\b/i,
    "Kiểm tra động từ sau chủ ngữ số ít. Ví dụ “it comes”, “she has”, “he is”. Trong câu giả định, “were” vẫn có thể đúng.",
  ],
  [
    /\b(?:we|they|you) (?:is|has|does|was)\b/i,
    "Với we, they, you, hãy kiểm tra lại dạng are, have, do hoặc were.",
  ],
  [
    /\b(?:doesn['’]t|does not|did not|didn['’]t|can|should|will|could|would|must) (?:goes|went|has|likes|comes|makes|took|takes|doing|made|is|was|tries)\b/i,
    "Sau trợ động từ này, dùng động từ nguyên mẫu. Ví dụ “did not go”, “can make”.",
  ],
  [
    /\b(?:can|should|must|will|could|would) to\b/i,
    "Bỏ “to” trước động từ sau động từ khuyết thiếu. Ví dụ “can see”.",
  ],
  [
    /\b(?:look|looking) forward to (?:hear|see|meet|receive)\b/i,
    "Sau “look forward to”, dùng V-ing. Ví dụ “look forward to hearing from you”.",
  ],
  [
    /\b(?:enjoy|enjoys|enjoyed|suggested|suggest|avoid) to \w+/i,
    "Kiểm tra cấu trúc V-ing. Ví dụ “enjoy reading” và “suggest putting”.",
  ],
  [
    /\b(?:yesterday|last sunday)\b.*\b(?:I go|I run|I wait|I see|I find|I visit|it starts)\b/i,
    "Bạn đang kể chuyện đã qua. Hãy kiểm tra các dạng went, ran, waited, saw, found, visited hoặc started.",
  ],
  [
    /\b(?:two|three|ten|thirty|[2-9]|10|30) (?:year|hour|student|day|week|month|bottle|visitor)\b/i,
    "Kiểm tra danh từ đếm được sau số lớn hơn một. Ví dụ “two years”.",
  ],
  [
    /\b(?:informations|advices|homeworks|equipments|furnitures)\b/i,
    "Danh từ không đếm được này thường không thêm -s.",
  ],
  [
    /\b(?:a|an) (?:cats|phones|books|students|hours)\b/i,
    "Sau a/an cần một danh từ đếm được số ít.",
  ],
  [
    /\bit['’]s\b(?= fur| coat| shadow)/i,
    "Dùng its để chỉ sở hữu. It’s là dạng rút gọn của it is hoặc it has.",
  ],
  [
    /\b(?:very very|the the|a a|to to|is is|and and|my my)\b/i,
    "Kiểm tra xem bạn có lặp từ ngoài ý muốn không.",
  ],
  [
    /\b(?:becaus|becouse|beacause|beacuse)\b/i,
    "Chính tả của “bởi vì” là because.",
  ],
  [
    /\beveryday (?:morning|evening)\b/i,
    "Dùng every morning hoặc every evening để diễn tả thói quen.",
  ],
  [
    /\b(?:although|even though)\b[^.!?]*,?\s+but\b/i,
    "Thử bỏ “but” nếu bạn đã dùng “although” để nối hai vế.",
  ],
  [/\bi\b/, "Đại từ I luôn viết hoa."],
];
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function analyze(p: Passage, text: string) {
  const sentences =
    text
      .trim()
      .match(/[^.!?\n]+[.!?]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [];
  const notes = sentences.flatMap((sentence, i) => {
    const messages = rules.flatMap(([r, msg]) => {
      const match = sentence.match(r);
      return match ? [{ phrase: match[0], msg }] : [];
    });
    if (/^[a-z]/.test(sentence) && !/^i\b/.test(sentence))
      messages.push({
        phrase: sentence.split(" ")[0],
        msg: "Nhớ viết hoa chữ đầu câu.",
      });
    if (!/[.!?]$/.test(sentence))
      messages.push({ phrase: "", msg: "Kiểm tra dấu câu ở cuối câu." });
    return messages.length ? [{ sentence, i, messages }] : [];
  });
  const words = " " + normalize(text) + " ";
  const ideas = p.lines.map(([vi, en, keys]) => ({
    vi,
    en,
    missing: keys
      .split(";")
      .filter(
        (k) => !k.split("|").some((word) => words.includes(" " + word + " ")),
      )
      .map((k) => k.split("|")[0]),
  }));
  return { notes, ideas };
}
