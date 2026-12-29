# Học Mây

Luyện tiếng Anh bằng cách nghe rồi chép lại từng câu, hoặc dịch từng câu từ tiếng Việt.

**[Dùng thử](https://umnuar.github.io/hoc-may/)** · [Ghi chú kỹ thuật](docs/KY-THUAT.md) · [Triển khai](docs/DEPLOYMENT.md)

![Trang luyện nghe chép chính tả của Học Mây](docs/hoc-may.png)

## Tính năng

- **Nghe chép (Dictation):** 13 chủ đề, 26 bài, 110 câu. Có gợi ý, phím tắt và ôn lại câu đã bỏ qua ở cuối bài.
- **Dịch câu (Writing):** 24 bài dịch từng câu từ tiếng Việt, có mục Từ đã lưu và phần viết cả đoạn.
- **Tra cách đọc:** chọn một từ để nghe và xem phiên âm IPA.
- **Tự lưu tiến độ:** bản trên web lưu trong trình duyệt, không cần tài khoản. Xóa dữ liệu trang sẽ mất tiến độ.

Bản trên web chấm bài viết theo câu mẫu. Muốn chấm bằng AI thì chạy trên máy, xem [ghi chú kỹ thuật](docs/KY-THUAT.md#tùy-chọn-chấm-bằng-ai).

## Chạy trên máy

Cần Node.js 24 trở lên.

```bash
npm ci
npm run dev
```

Kiểm thử bằng `npm test`.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/` | Giao diện React và bộ bài viết (`src/catalog.ts`) |
| `dictation-data.json` | Bộ bài nghe |
| `public/dictation/` | File MP3 của từng câu và cả bài |
| `server.ts`, `dictation.ts` | API chạy cùng Vite trên máy |
| `scripts/` | Tạo âm thanh, phiên âm và bản GitHub Pages |

## Giấy phép

Mã nguồn dùng giấy phép [MIT](LICENSE). Dữ liệu phiên âm trong `dictation-ipa.json` theo giấy phép riêng của từng nguồn, trong đó phần giọng Anh là GPL-3.0. Xem [IPA-NOTICES.md](IPA-NOTICES.md).
