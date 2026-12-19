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
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const prev = row;
    row = [i];
    for (let j = 1; j <= b.length; j++)
      row.push(
        Math.min(
          prev[j] + 1,
          row[j - 1] + 1,
          prev[j - 1] + Number(a[i - 1] !== b[j - 1]),
        ),
      );
  }
  const passed = a === b;
  const improvements: string[] = [];
  if (!passed) {
    const missing = b.split(" ").filter((w) => !a.split(" ").includes(w));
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
    accuracy: 100 * (1 - row[b.length] / Math.max(1, a.length, b.length)),
    improvements,
    comment: passed
      ? "Bạn đã khớp nội dung mẫu!"
      : "Bản dịch chưa khớp mẫu. Cách diễn đạt khác vẫn có thể đúng.",
  };
}
