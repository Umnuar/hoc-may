# Triển khai Học Mây

Trang công khai tại https://umnuar.github.io/hoc-may/. GitHub Pages dùng nguồn GitHub Actions. Mỗi lần đẩy lên main hoặc chạy thủ công workflow Pages, Node.js 24 chạy npm ci, npm test và npm run build:pages. Chỉ thư mục dist được triển khai. Khi đổi tên kho, cập nhật --base trong package.json.

Để kiểm tra cục bộ, chạy các lệnh trên rồi chạy npm run preview -- --base=/hoc-may/. Mở /hoc-may/ và tải lại trực tiếp /hoc-may/writing/ hoặc /hoc-may/exercises/. scripts/pages.ts tạo index.html cho từng đường dẫn. Khi thêm loại trang mới, bổ sung đường dẫn tại đây.

Bản Pages chấm Writing theo câu mẫu. Tiến độ, bài viết và từ đã lưu nằm trong localStorage của trình duyệt. Xóa dữ liệu trang sẽ xóa tiến độ. Không có đồng bộ, SQLite hay chấm AI trên Pages. Nội dung Dictation gồm cả đáp án có thể xem trong mã tải về. Không đưa dữ liệu riêng tư vào bộ bài tập.

Chạy npm run dev ở đường dẫn gốc để dùng API Node và SQLite. Chỉ cấu hình WRITING_* trên máy chủ riêng. Không đưa khóa vào VITE_*, public hoặc Git. Để quay lại bản cũ, hoàn tác commit gây lỗi trên main và kiểm tra workflow Pages.
