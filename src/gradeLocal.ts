import type { Grade } from "./writingModel";
export function gradeLocal(text: string, suggestion: string): Grade {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/’/g, "'")
      .replace(/\bi'm\b/g, "i am")
      .replace(/\bi'll\b/g, "i will")
      .replace(/\bcan't\b/g, "cannot")
      .replace(/\bcolour\b/g, "color")
      .replace(/[^a-z0-9À-ỹ]+/gi, " ")
      .trim();
  const a = clean(text),
    b = clean(suggestion);
  const passed = a === b;
  let distance = 0;
  const improvements: string[] = [];
  if (!passed) {
    // Keep one edit-distance row. The diagonal still belongs to the previous row.
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let diagonal = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const above = row[j];
        row[j] = Math.min(
          above + 1,
          row[j - 1] + 1,
          diagonal + Number(a[i - 1] !== b[j - 1]),
        );
        diagonal = above;
      }
    }
    distance = row[b.length];
    const words = new Set(a.split(" "));
    const missing = b.split(" ").filter((w) => !words.has(w));
    improvements.push(
      missing.length
        ? "Đối chiếu các từ trong mẫu: " + missing.join(", ")
        : "Xem lại thứ tự và các từ thừa so với mẫu.",
    );
  }
  if (/^[a-z]/.test(text))
    improvements.push("Viết hoa đầu câu hoặc tên riêng.");
  if (/[.!?,]$/.test(suggestion) && text.at(-1) !== suggestion.at(-1))
    improvements.push("Kiểm tra dấu cuối câu “" + suggestion.at(-1) + "”.");
  return {
    suggestion,
    passed,
    accuracy: 100 * (1 - distance / Math.max(1, a.length, b.length)),
    improvements,
    comment: passed
      ? "Bạn đã khớp nội dung mẫu!"
      : "Bản dịch chưa khớp mẫu. Cách diễn đạt khác vẫn có thể đúng.",
  };
}
