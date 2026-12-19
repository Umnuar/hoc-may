export type ListenLesson = {
  id: number;
  title: string;
  category: string;
  categoryTitle: string;
  section: string;
  level: string;
  number: number;
  count: number;
  starts: number[];
};
export const topics = [
  ["short-stories", "Short Stories", "Truyện ngắn"],
  ["english-conversations", "Conversations", "Hội thoại thường ngày"],
  ["stories-for-kids", "Stories for Kids", "Truyện thiếu nhi"],
  ["toeic", "TOEIC Listening", "Tiếng Anh công sở"],
  ["ielts-listening", "IELTS Listening", "Nghe học thuật"],
  ["youtube", "Random Videos", "Chuyện quanh ta"],
  ["news", "News", "Bản tin ngắn"],
  ["ted-ed", "TED", "Bài nói khám phá"],
  ["toefl-listening", "TOEFL Listening", "Đời sống đại học"],
  ["medical-english-oet", "Medical English (OET)", "Tiếng Anh y khoa"],
  ["english-pronunciation", "IPA", "Phân biệt âm"],
  ["numbers", "Numbers", "Nghe số"],
  ["spelling-names", "Spelling Names", "Đánh vần tên"],
] as const;
export function lessonUrl(l: ListenLesson) {
  const slug = l.title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return (
    "/exercises/" +
    l.category +
    "/" +
    l.number +
    "-" +
    slug +
    "." +
    l.id +
    "/listen-and-type"
  );
}
