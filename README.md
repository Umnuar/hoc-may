# Học Mây · Dictation & Writing

Hai phần luyện tiếng Anh tại [Học Mây](https://umnuar.github.io/hoc-may/).

- **Dictation** mở kho bài nghe ở /exercises.
- **Writing** mở bài dịch từng câu ở /writing, có mục Từ đã lưu và viết cả đoạn ở /writing/free.

Dùng Node.js 24 trở lên. Chạy npm ci, npm run dev để phát triển và npm test để kiểm thử. Xem [hướng dẫn triển khai GitHub Pages](docs/DEPLOYMENT.md).

## Paragraph Writing

Dùng Node.js 24 trở lên. Chạy `npm run dev` rồi vào /writing. Bản dựng thử chạy bằng `npm run build` và `npm run preview`. Cả hai lệnh chạy máy chủ đều gắn API trong vite.config.ts. Chỉ sao chép dist lên hosting tĩnh sẽ thiếu API. Giữ máy chủ này trên máy cá nhân. Trước khi mở công khai cần có đăng nhập, giới hạn sử dụng theo tài khoản và máy chủ triển khai riêng.

- /writing/free giữ luồng viết cả đoạn và bản nháp trong localStorage. /writing/beginner/email mở danh sách. /writing/1 mở bài số 1. Mở Từ đã lưu ngay trong Writing.
- src/catalog.ts chứa 24 bài mẫu cho 18 tổ hợp. Đặt ID mới cố định khi thêm bài, dùng mỗi cặp câu Việt và Anh làm một bước. Mỗi từ cần xuất hiện trong ví dụ. Không đổi thứ tự câu trong bài đang được học nếu chưa chuyển đổi dữ liệu.
- server.ts lưu hồ sơ trong SQLite tại thư mục người dùng (~/.hocmay-writing.sqlite). Cookie mayid nối trình duyệt với hồ sơ ẩn danh. Mất cookie sẽ mất liên kết với hồ sơ cũ. Các lần nộp của lượt hiện tại được giữ đến khi làm lại bài. Không dùng cơ chế này cho giao dịch thật.
- Mỗi ngày theo giờ Việt Nam có 60 credit thử nghiệm. Chấm thành công tốn một lượt kể cả khi chưa đạt. Sau hai lần chưa đạt cùng một câu có thể mở gợi ý. Mỗi câu đạt cộng 5 điểm và ghi ngày học. Hoàn thành cộng thêm 10 điểm. Bright Mind ghi nhận một câu đạt trong ngày.
- Nếu chưa cấu hình AI, máy chủ so sánh câu đã chuẩn hóa với mẫu, bỏ qua hoa thường, dấu câu và một số dạng rút gọn. Accuracy là độ tương đồng ký tự của lần vừa nộp. Phải khớp sau chuẩn hóa để sang câu. Không dùng chỉ số này làm điểm năng lực tiếng Anh.

### Tùy chọn chấm bằng AI

Đặt WRITING_AI_URL (URL đầy đủ của endpoint Chat Completions hỗ trợ JSON object), WRITING_AI_MODEL và nếu cần WRITING_AI_KEY trong .env.local rồi khởi động lại máy chủ. Không dùng tiền tố VITE_ cho khóa. Khi bật, câu gốc, bản dịch tham khảo và câu người học nhập được gửi tới nhà cung cấp đã chọn. Có thể phát sinh chi phí của nhà cung cấp. Mô hình cần xác nhận đạt và cho ít nhất 80/100. Lỗi mạng hoặc phản hồi không hợp lệ không trừ credit. Kiểm thử tự động dùng dịch vụ mô phỏng, không gọi nhà cung cấp thật.

## Dictation

Truy cập /exercises để chọn chủ đề hoặc /exercises/short-stories/1-first-snowfall.1/listen-and-type để làm bài đầu. Cần chạy máy chủ Vite với npm run dev hoặc npm run preview sau khi build. Bộ bài mẫu có 13 chủ đề, 26 bài và 110 câu tự biên soạn. Cả những chủ đề liên quan đến video đều dùng MP3. Mức CEFR và các nhãn luyện thi chỉ nhằm định hướng.

- Enter kiểm tra, mở gợi ý hoặc sang câu. Ctrl nghe lại, phím dấu huyền phát hoặc dừng. Trong Full transcript, Space phát hoặc dừng và hai phím mũi tên chuyển câu.
- Điểm đúng chỉ tính khi chép đúng. Bỏ qua sẽ mở đáp án và có thể ôn lại cuối bài. Tiến độ, bản gõ, ghi chú và cài đặt nằm trong localStorage của trình duyệt. Chọn từ để nghe cách đọc và xem IPA. Micro tùy chọn có thể dùng dịch vụ nhận dạng của trình duyệt. Giọng đọc từ phụ thuộc hệ điều hành.
- Thêm bài vào dictation-data.json với id cố định, category thuộc src/listenTypes.ts, section, title, level và lines. Mỗi phần tử lines gồm câu tiếng Anh, nghĩa tiếng Việt và tùy chọn cách đọc cho số hoặc tên riêng. Giữ thứ tự câu đã có để bảo toàn tiến độ.
- Khi thay nội dung, chạy pwsh -File scripts/dictation-audio.ps1 trên Windows có giọng tiếng Anh System.Speech, FFmpeg và FFprobe. Sau đó chạy node scripts/full-audio.mjs để ghép bài và tạo mốc đồng bộ, node scripts/ipa.mjs để cập nhật từ điển, rồi khởi động lại Vite. Đọc IPA-NOTICES.md để biết nguồn IPA. Toàn bộ MP3 đã được tạo sẵn.
- Máy chủ cung cấp danh sách qua GET /api/dictation/catalog, chấm qua POST /api/dictation/{id}/{index}/check, văn bản qua GET /api/dictation/{id}/transcript và phiên âm qua GET /api/dictation/ipa?word=... . Chỉ số câu bắt đầu từ 0. Lời bài chỉ được tải khi cần xem, không có cơ chế thi kín.
