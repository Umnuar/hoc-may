# Lộ trình phát triển Học Mây

- **Cập nhật lần cuối:** 2026-12-19
- **Mục đích:** Ghi nhận hiện trạng tính năng, kiến trúc lưu trữ, giới hạn kỹ thuật, phạm vi đang thực hiện đã được phê duyệt và các đề xuất tương lai để đảm bảo tính liên tục giữa các phiên làm việc.
- **Tài liệu liên quan:** [README.md](../README.md) · [IPA-NOTICES.md](../IPA-NOTICES.md)

## Quy ước trạng thái

| Nhãn trạng thái | Ý nghĩa |
| --- | --- |
| **Đã triển khai** | Đã có trong mã nguồn hiện tại và có thể chạy/kiểm chứng trực tiếp. |
| **Đã phê duyệt & Đang thực hiện** | Phạm vi đã được người dùng chốt, đang triển khai hoặc hoàn thiện; chỉ chuyển sang *Đã triển khai* sau khi đạt đủ tiêu chí chấp nhận và QA. |
| **Đề xuất (Chưa phê duyệt)** | Định hướng tương lai để tham khảo và cân nhắc sau; **không** xem là đã bàn giao, chưa cam kết tiến độ hay số lượng cụ thể. |

---

## 1. Hiện trạng hệ thống (Kiểm kê ngày 2026-12-19)

### 1.1 Tính năng đã triển khai

- **Nền tảng kỹ thuật:** React 19, TypeScript, Vite 8, Node.js 24+ (sử dụng `node:sqlite`), bộ kiểm thử `tsx --test` với `jsdom` (`npm test` chạy [tests.mjs](../tests.mjs), [paragraph.test.mjs](../paragraph.test.mjs), [dictation.test.mjs](../dictation.test.mjs)).
- **Bài học cốt lõi lớp 10** ([src/content.ts](../src/content.ts), [src/App.tsx](../src/App.tsx), [src/SubjectPath.tsx](../src/SubjectPath.tsx)):
  - Gồm 3 môn cố định ở lớp 10: **Toán học** (`m1`–`m3`), **Vật lí** (`p1`–`p3`), **Tiếng Anh** (`e1`–`e3`) — tổng cộng 9 bài học ngắn.
  - Mỗi bài gồm lý thuyết ngắn, ví dụ, 1 câu trắc nghiệm kèm giải thích; mở bài bằng `<dialog>` gốc của trình duyệt.
  - Hỗ trợ lưu dấu trang (`/#saved`), tìm kiếm bài học theo tiêu đề/chủ đề/môn và đếm chuỗi ngày học liên tiếp (`streak`).
- **Luyện tập và ôn thẻ** ([src/Practice.tsx](../src/Practice.tsx), [src/review.ts](../src/review.ts)):
  - 4 chế độ luyện tập: **Thẻ ghi nhớ** (lịch ôn ngắt quãng 1, 3, 7, 14 ngày theo ngày địa phương), **Tự điền đáp án** (9 câu tự nhập tương ứng 9 bài trong `src/review.ts`), **Kiểm tra nhanh** (tối đa 6 câu ngẫu nhiên chấm cuối bài) và **Sổ câu sai** (lưu câu làm sai để ôn riêng; chỉ xóa khỏi sổ khi trả lời đúng trong mục Luyện tập).
  - Điểm kiểm tra và mức độ nhớ thẻ tách biệt khỏi trạng thái hoàn thành bài học (`done`).
- **Tiệm bánh Mây** ([src/Shift.tsx](../src/Shift.tsx), [src/Bakery.tsx](../src/Bakery.tsx)):
  - Hoạt động khởi động hằng ngày gồm 3 đơn (Toán, Vật lí, Tiếng Anh) sinh xác định theo ngày địa phương, có gợi ý, giải thích, sao tích lũy và chế độ chơi lại.
- **Paragraph Writing & Từ vựng** ([src/Paragraph.tsx](../src/Paragraph.tsx), [src/catalog.ts](../src/catalog.ts), [src/Writing.tsx](../src/Writing.tsx), [src/passages.ts](../src/passages.ts), [src/feedback.ts](../src/feedback.ts), [server.ts](../server.ts)):
  - Luyện dịch từng câu Việt → Anh qua `/writing`, `/writing/{level}/{kind}`, `/writing/{id}` với 24 bài mẫu cho 18 tổ hợp (3 trình độ × 6 thể loại), 60 credit thử nghiệm/ngày theo giờ Việt Nam, mở gợi ý sau 2 lần chưa đạt cùng một câu, cộng điểm và ghi ngày học.
  - Mặc định chấm cục bộ bằng so sánh chuẩn hóa chuỗi và độ tương đồng ký tự trên máy chủ; hỗ trợ tùy chọn chấm bằng AI qua biến môi trường `WRITING_AI_URL`, `WRITING_AI_MODEL` và tùy chọn `WRITING_AI_KEY` trong `.env.local` (không dùng tiền tố `VITE_`).
  - Luồng viết cả đoạn tại `/writing/free` ([src/Writing.tsx](../src/Writing.tsx)): 12 đoạn mẫu A2/B1/B2 với nhận xét ngữ pháp và từ khóa chạy cục bộ trên trình duyệt.
  - Kho từ vựng đã lưu tại `/vocabulary`.
- **Dictation — Nghe chép chính tả** ([src/Dictation.tsx](../src/Dictation.tsx), [src/Listening.tsx](../src/Listening.tsx), [src/listenTypes.ts](../src/listenTypes.ts), [dictation.ts](../dictation.ts)):
  - Tuyến `/exercises`, `/exercises/{category}` và `/exercises/{category}/{number}-{slug}.{id}/listen-and-type`.
  - Gồm 13 chủ đề, 26 bài nghe và 110 câu tự biên soạn kèm tệp MP3 dựng sẵn (`public/dictation/*`), mốc đồng bộ ([dictation-timing.json](../dictation-timing.json)), từ điển phiên âm IPA ([dictation-ipa.json](../dictation-ipa.json)) và API `/api/dictation/*`.
  - Hỗ trợ phím tắt (Enter, Ctrl, `` ` ``, Space, mũi tên trong Full transcript), tra IPA/nghe đọc từng từ và micro tùy chọn theo trình duyệt.
- **Tiện ích giao diện** ([src/FullscreenButton.tsx](../src/FullscreenButton.tsx), [src/desktop.css](../src/desktop.css), [src/style.css](../src/style.css), [src/home.css](../src/home.css)):
  - Chế độ Sáng/Tối (`data-theme="day" | "night"`, mặc định theo hệ điều hành nếu người học chưa chọn) và nút Toàn màn hình (tự ẩn nếu trình duyệt không hỗ trợ Fullscreen API).

### 1.2 Lưu trữ dữ liệu hiện tại

| Vị trí lưu trữ | Khóa / Tệp | Phạm vi dữ liệu | Nguồn xử lý |
| --- | --- | --- | --- |
| `localStorage` | `hocmay.v1` | `done` (bài đã xong), `saved` (bài đã lưu), `days` (ngày học), `review` (`wrong`, `cards`), `night` (chế độ tối), `shift` (tiến độ Tiệm bánh Mây), `journal` (nháp & lịch sử `/writing/free`) | [src/App.tsx](../src/App.tsx) |
| `localStorage` | `hocmay.sentence.{id}.{count}.{index}.{version}` | Bản nháp câu đang nhập trong Paragraph Writing | [src/Paragraph.tsx](../src/Paragraph.tsx) |
| `localStorage` | `hocmay.listen.{id}` | Tiến độ từng bài Dictation, bản gõ, trạng thái đúng/bỏ qua và ghi chú | [src/Dictation.tsx](../src/Dictation.tsx), [src/Listening.tsx](../src/Listening.tsx) |
| `localStorage` | `hocmay.listen.settings` | Cài đặt phát âm thanh, tốc độ, phím tắt của Dictation | [src/Listening.tsx](../src/Listening.tsx) |
| SQLite cục bộ + Cookie | `~/.hocmay-writing.sqlite` (bảng `learners`) + cookie `mayid` (`HttpOnly`, `SameSite=Strict`, `Max-Age=31536000`) | Điểm, ngày học, credit hằng ngày, lịch sử lượt nộp bài và danh sách từ vựng đã lưu của Paragraph Writing | [server.ts](../server.ts) |
| Tệp tĩnh & dữ liệu repo | `dictation-data.json` (chặn đọc trực tiếp trong `vite.config.ts`), `dictation-ipa.json`, `dictation-timing.json`, `public/dictation/*` | Nội dung bài nghe, mốc thời gian, phiên âm IPA và MP3 tạo sẵn | [dictation.ts](../dictation.ts), [vite.config.ts](../vite.config.ts) |

### 1.3 Hạn chế hiện tại

- **Nội dung cốt lõi còn nhỏ và cố định lớp 10:** `grade = 10` đang đặt cứng trong [src/App.tsx](../src/App.tsx); mỗi môn hiện chỉ có 3 bài mẫu, mỗi bài 1 câu trắc nghiệm + 1 câu tự nhập và trả lời đúng 1 câu đã tính hoàn thành bài.
- **Chưa có tài khoản và đồng bộ đa thiết bị:** Xóa dữ liệu trình duyệt sẽ mất toàn bộ `localStorage`; mất cookie `mayid` sẽ mất liên kết với hồ sơ trong `~/.hocmay-writing.sqlite`. Cơ chế hiện tại chỉ phù hợp dùng cục bộ, chưa có xác thực hay giới hạn sử dụng theo tài khoản cho môi trường công khai.
- **Phụ thuộc máy chủ Vite cho API:** Paragraph Writing và Dictation gắn middleware trong [vite.config.ts](../vite.config.ts) (`npm run dev` / `npm run preview`). Triển khai thuần tĩnh thư mục `dist/` sẽ thiếu API của hai phần này.
- **Giới hạn đánh giá tự động:** Chế độ chấm mặc định của Paragraph Writing và `/writing/free` chỉ dựa trên chuẩn hóa chuỗi / quy tắc ngữ pháp và từ khóa cục bộ, chưa đánh giá đầy đủ ngữ nghĩa hay độ tự nhiên (chỉ số `accuracy` không phải điểm năng lực tiếng Anh). Chấm AI là tùy chọn cần tự cấu hình endpoint bên ngoài.
- **Âm thanh Dictation và giọng đọc phụ thuộc môi trường:** MP3 Dictation dùng giọng tổng hợp tạo trên Windows (`System.Speech` + FFmpeg qua `scripts/dictation-audio.ps1`); đọc từng từ và micro phụ thuộc trình duyệt/hệ điều hành; lời bài tải khi xem nên không phải cơ chế thi kín.
- **Hai kiểu định tuyến song song:** Ứng dụng hiện dùng cả hash routing (`/#subjects/...`, `/#saved`) lẫn pathname routing (`/writing...`, `/vocabulary`, `/exercises...`), cần đảm bảo tương thích ngược khi chỉnh sửa điều hướng.

---

## 2. Đã phê duyệt & Đang thực hiện (Cập nhật 2026-12-19)

> **Phạm vi chốt:** Chỉ các hạng mục dưới đây đã được phê duyệt và đang trong quá trình thực hiện. Mọi thay đổi giao diện không được làm mất dữ liệu người học hiện có hay phá vỡ các đường dẫn đang hoạt động.

- [ ] **1. Trang chủ tối giản theo tiến độ thực (`Học tiếp`), 3 môn gọn và khối `Hôm nay`**
  - *Trạng thái:* Đang thực hiện (2026-12-19)
  - *Mô tả:* Tinh giản trang chủ thành bảng điều khiển học tập gọn nhẹ xoay quanh 3 khu vực thực chất: khối **Học tiếp** dẫn thẳng tới bài kế tiếp theo tiến độ thật, **3 môn học** hiển thị gọn (Toán học, Vật lí, Tiếng Anh), và khối **Hôm nay** phản ánh trạng thái học thực tế trong ngày.
  - *Tiêu chí chấp nhận:*
    - Số liệu hiển thị khớp 100% với dữ liệu thực (`hocmay.v1` và ngày học đồng bộ từ Writing/Dictation), không hiển thị số liệu giả hoặc các khối quảng bá thừa.
    - Từ trang chủ, người học mở được bài kế tiếp hoặc vào đúng môn học chỉ bằng một thao tác.
- [ ] **2. Mèo Mây cỡ nhỏ và Tiệm bánh Mây dạng tùy chọn**
  - *Trạng thái:* Đang thực hiện (2026-12-19)
  - *Mô tả:* Giữ hình ảnh mèo Mây nhỏ gọn, thân thiện thay vì chiếm diện tích lớn; đặt Tiệm bánh Mây (`Shift`/`Bakery`) trong khối đóng/mở tùy chọn (`Giải trí · Tiệm bánh`) để không làm loãng luồng học chính.
  - *Tiêu chí chấp nhận:*
    - Mặc định khi vào trang chủ, Tiệm bánh Mây ở trạng thái thu gọn, không đẩy khu vực học chính xuống sâu.
    - Khi người học chủ động mở ra, vẫn hoàn thành được 3 đơn/ngày, xem gợi ý, tích sao và chơi lại như hiện tại.
- [ ] **3. Khung điều hướng mới: Sidebar trên PC và 3 tab trên mobile**
  - *Trạng thái:* Đang thực hiện (2026-12-19)
  - *Mô tả:* Trên màn hình máy tính (`>= 1021px`), chuyển điều hướng sang thanh bên trái (sidebar) gồm 3 mục chính (`Trang chủ`, `Môn học`, `Đã lưu`), nhóm lối tắt nhanh 3 môn lớp 10 và cụm tiện ích người học. Trên mobile (`<= 1020px`), dùng thanh đáy cố định gồm đúng 3 tab chính.
  - *Tiêu chí chấp nhận:*
    - Desktop hiển thị sidebar cố định bên trái, nội dung chính không bị che hoặc lệch khung; lối tắt môn cập nhật đúng `aria-current`.
    - Mobile hiển thị đúng 3 tab ở cạnh dưới, tôn trọng `env(safe-area-inset-bottom)`, vùng chạm dễ bấm và không gây cuộn ngang.
- [ ] **4. Lộ trình theo chương không khóa (Chapter path without locks)**
  - *Trạng thái:* Đang thực hiện (2026-12-19)
  - *Mô tả:* Trong từng môn học, sắp xếp bài học theo nhóm chương/chủ đề (`topic`) rõ ràng, đánh dấu bài đã hoàn thành và bài đã lưu, **không** khóa bài phía sau.
  - *Tiêu chí chấp nhận:*
    - Người học mở được bất kỳ bài nào trong mọi chương mà không bị bắt buộc hoàn thành bài trước.
    - Tiêu đề chương hiển thị chính xác theo từng môn và không bị lặp sai khi lọc hoặc tìm kiếm.
- [ ] **5. Chế độ tập trung khi làm bài (Focus mode during exercises)**
  - *Trạng thái:* Đang thực hiện (2026-12-19)
  - *Mô tả:* Khi người học đang ở trong phiên làm bài (Luyện tập `.session`, hộp thoại bài học `dialog[open]`, không gian làm bài Writing `.workbench` / `.desk`, màn hình nghe chép Dictation `.ls`), tự động ẩn sidebar/tab điều hướng và footer để tối đa hóa vùng tập trung, vẫn giữ nút thoát tự nhiên.
  - *Tiêu chí chấp nhận:*
    - Chuyển vào/ra chế độ tập trung không làm unmount component đang làm bài, không mất bản nháp đang gõ hoặc trạng thái câu hiện tại.
    - Nút thoát/quay lại có sẵn và đưa người học trở về khung điều hướng đầy đủ.
- [ ] **6. Duy trì chế độ đêm (Night mode) và toàn màn hình (Fullscreen)**
  - *Trạng thái:* Đang thực hiện (2026-12-19)
  - *Mô tả:* Bảo toàn hoàn toàn nút chuyển Sáng/Tối và nút Toàn màn hình trong khung giao diện mới, đảm bảo khả năng truy cập trên cả desktop và trạng thái tập trung.
  - *Tiêu chí chấp nhận:*
    - Chuyển Sáng/Tối lưu bền vững vào `hocmay.v1.night` và hiển thị rõ ràng, đủ tương phản trên toàn bộ các trang.
    - Nút Fullscreen bật/tắt ổn định (hỗ trợ thoát bằng `Esc`), hiển thị thông báo khi bị trình duyệt chặn và tự ẩn khi trình duyệt không hỗ trợ.
- [ ] **7. Đưa Writing, Dictation và công cụ môn học hiện có vào dưới môn Tiếng Anh**
  - *Trạng thái:* Đang thực hiện (2026-12-19)
  - *Mô tả:* Mọi môn học dùng chung thanh công cụ môn (`Bài học`, `Luyện tập`); riêng môn **Tiếng Anh** tích hợp thêm lối vào các công cụ sẵn có gồm **Writing**, **Dictation** và **Từ vựng**, kèm nút quay lại `← Tiếng Anh` khi đang ở các công cụ này.
  - *Tiêu chí chấp nhận:*
    - Trang chủ không còn các thẻ rời cho Writing/Dictation; người học truy cập tự nhiên từ môn Tiếng Anh.
    - Toàn bộ đường dẫn hiện có (`/writing`, `/writing/free`, `/writing/{level}/{kind}`, `/writing/{id}`, `/vocabulary`, `/exercises`, `/exercises/{category}`, `/exercises/.../listen-and-type`) vẫn hoạt động đầy đủ và giữ nguyên dữ liệu cũ.

---

## 3. Đề xuất tương lai (CHỈ MANG TÍNH ĐỀ XUẤT — Chưa phê duyệt, chưa triển khai)

> **Lưu ý quan trọng:** Toàn bộ các mục trong phần này **chưa được phê duyệt và chưa có trong sản phẩm**. Không trình bày bất kỳ mục nào dưới đây như tính năng đã bàn giao, không tự ý ấn định mốc thời gian hay cam kết số lượng bài học/môn học trước khi có quyết định riêng.

1. **Ánh xạ chương trình lớp 10 theo bộ sách / ấn bản vào hệ kỹ năng dùng chung** *(Đề xuất)*
   - Xây dựng lớp ánh xạ từ mục lục của từng bộ SGK/ấn bản lớp 10 về cùng một hệ kỹ năng cốt lõi để học sinh dùng các bộ sách khác nhau vẫn chia sẻ kho bài luyện và không mất tiến độ khi đổi góc nhìn.
2. **Tổ chức lối học theo SGK / chủ đề / đề kiểm tra / ôn tập cá nhân** *(Đề xuất)*
   - Cho phép cùng một ngân hàng kỹ năng được truy cập theo nhiều mục đích: bám sát trình tự SGK, luyện sâu theo chủ đề, làm đề kiểm tra tổng hợp hoặc ôn tập cá nhân hóa.
3. **Thử nghiệm mẫu trước khi nhân rộng (1 unit Tiếng Anh và 1 bài Toán / Vật lí)** *(Đề xuất)*
   - Thiết kế và kiểm chứng cấu trúc dữ liệu, định dạng nội dung và luồng tương tác trên đúng 1 unit Tiếng Anh và 1 bài mẫu cho Toán/Vật lí trước khi mở rộng quy mô toàn chương trình.
4. **Theo dõi mức độ thành thạo và ôn tập lỗi sai (Mastery & Error review)** *(Đề xuất)*
   - Nâng cấp mô hình tiến độ vượt ra ngoài trạng thái nhị phân (`done`) và danh sách câu sai đơn giản (`wrong`), hướng tới theo dõi mức độ thành thạo theo kỹ năng và chu trình ôn lỗi sai có mục tiêu.
5. **Sinh bài tập tham số hóa kèm lời giải được rà soát** *(Đề xuất)*
   - Nghiên cứu cơ chế sinh biến thể bài tập bằng tham số (đặc biệt hữu ích cho Toán và Vật lí) đi kèm quy trình kiểm tra/rà soát lời giải nhằm tăng độ phong phú bài luyện mà vẫn đảm bảo độ chính xác học thuật.
6. **Học tương tác đặc thù từng môn và mở rộng dần các môn / khối lớp khác** *(Đề xuất)*
   - Phát triển các thành phần tương tác phù hợp đặc thù từng môn học (thay vì chỉ trắc nghiệm thuần) và chỉ mở rộng dần sang các môn học/khối lớp khác sau khi mô hình lớp 10 đã được kiểm chứng.
7. **Phản hồi ngữ nghĩa bằng AI và âm thanh ElevenLabs có cache tùy chọn** *(Đề xuất)*
   - Mở rộng phản hồi ngữ nghĩa sâu hơn bằng AI (luôn ở chế độ tùy chọn, bảo vệ khóa phía máy chủ, kiểm soát chi phí) và cân nhắc tùy chọn tạo âm thanh chất lượng cao qua ElevenLabs kết hợp cơ chế lưu đệm (cache) để tối ưu chi phí và độ trễ.

---

## 4. Danh sách kiểm thử QA (Desktop · Mobile · Sáng/Đêm · Tiến độ · Routes)

Chạy kiểm thử thủ công theo bảng dưới đây kết hợp kiểm thử tự động trước khi đánh dấu hoàn thành bất kỳ hạng mục nào ở Mục 2:

### 4.1 Kiểm thử tự động & Build
- [ ] `npm test` vượt qua toàn bộ các bộ kiểm thử (`tests.mjs`, `paragraph.test.mjs`, `dictation.test.mjs`).
- [ ] `npm run build` hoàn tất không có lỗi TypeScript (`tsc --noEmit`) hoặc lỗi đóng gói Vite.

### 4.2 Giao diện Desktop (`>= 1021px`)
- [ ] Sidebar bên trái cố định, hiển thị đủ: logo Học Mây, 3 mục điều hướng chính (`Trang chủ`, `Môn học`, `Đã lưu`), lối tắt 3 môn lớp 10, chuỗi ngày học, nút Sáng/Tối và nút Toàn màn hình.
- [ ] Trang chủ hiển thị gọn: khối `Học tiếp`, 3 môn học, khối `Hôm nay`, mèo Mây cỡ nhỏ và Tiệm bánh Mây thu gọn mặc định; mở Tiệm bánh Mây hoạt động trơn tru.
- [ ] Trong từng môn, bài học gom theo chương/chủ đề và mở được tự do không khóa; riêng Tiếng Anh có đủ công cụ `Bài học`, `Luyện tập`, `Writing`, `Dictation`, `Từ vựng`.
- [ ] Chế độ tập trung (Focus mode) kích hoạt đúng khi mở dialog bài học, vào phiên Luyện tập, vào bài Paragraph Writing / `/writing/free`, và vào màn hình nghe Dictation; thoát ra khôi phục sidebar đầy đủ.
- [ ] Nút Toàn màn hình bật/tắt được và thoát đúng bằng phím `Esc`.

### 4.3 Giao diện Mobile (`<= 1020px` và màn hình hẹp `<= 480px`)
- [ ] Thanh điều hướng đáy cố định hiển thị đúng 3 tab (`Trang chủ`, `Môn học`, `Đã lưu`), không tràn ngang, tôn trọng `safe-area-inset-bottom`.
- [ ] Nội dung chính không bị thanh tab đáy che khuất ở cuối trang.
- [ ] Thanh công cụ môn Tiếng Anh, bộ lọc, ô tìm kiếm và nút bấm dễ chạm, không vỡ bố cục ở chiều rộng nhỏ (`<= 480px`).
- [ ] Khi vào chế độ tập trung (làm bài/gõ văn bản), thanh điều hướng ẩn đúng và không làm mất dữ liệu đang nhập.

### 4.4 Chế độ Sáng / Đêm (Light / Night)
- [ ] Khi chưa có `hocmay.v1.night`, giao diện nhận đúng mặc định theo hệ điều hành (`prefers-color-scheme`).
- [ ] Chuyển đổi Sáng ↔ Đêm hoạt động tức thì và giữ nguyên sau khi tải lại trang.
- [ ] Kiểm tra độ tương phản chữ, viền, thẻ đang chọn, gợi ý và thông báo lỗi ở cả 2 chế độ trên: Trang chủ, Môn học, Dialog bài học, Luyện tập, Tiệm bánh Mây, Writing, Vocabulary, Dictation và Đã lưu.

### 4.5 Tiến độ & Lưu trữ dữ liệu (Progress & Persistence)
- [ ] Làm đúng bài học cập nhật `done`, `days`, tỷ lệ phần trăm môn/tổng và bài tiếp theo ở `Học tiếp`, giữ nguyên sau reload.
- [ ] Làm sai trong bài học ghi vào `review.wrong`; trả lời đúng trong mục Luyện tập xóa khỏi Sổ câu sai; lật và chấm thẻ ghi nhớ cập nhật `review.cards`.
- [ ] Đánh dấu lưu / bỏ lưu bài đồng bộ ngay giữa Trang chủ, Môn học, Dialog bài học và trang `/#saved`.
- [ ] Hoàn thành đơn trong Tiệm bánh Mây cập nhật `shift` và `days`, chơi lại không cộng trùng sao.
- [ ] Paragraph Writing giữ nguyên bản nháp câu (`hocmay.sentence.*`), credit, điểm và từ vựng đã lưu (SQLite + cookie `mayid`) sau reload; `/writing/free` giữ nguyên `journal`.
- [ ] Dictation giữ nguyên tiến độ từng câu (`hocmay.listen.{id}`) và cài đặt (`hocmay.listen.settings`) sau reload.

### 4.6 Tuyến đường & Lịch sử trình duyệt (Routes)
- [ ] `/` — Trang chủ.
- [ ] `/#subjects`, `/#subjects/math`, `/#subjects/physics`, `/#subjects/english` — Danh sách môn & lộ trình chương từng môn.
- [ ] `/#subjects/math/practice`, `/#subjects/physics/practice`, `/#subjects/english/practice` — Luyện tập theo môn.
- [ ] `/#saved` — Bài học đã lưu kèm lọc theo môn và tìm kiếm.
- [ ] `/writing`, `#writing`, `/writing/free`, `/writing/beginner/email`, `/writing/1`, `/vocabulary` — Toàn bộ luồng Writing và Từ vựng hoạt động, có nút `← Tiếng Anh` quay về `/#subjects/english`.
- [ ] `/exercises`, `/exercises/short-stories`, `/exercises/short-stories/1-first-snowfall.1/listen-and-type` — Toàn bộ luồng Dictation hoạt động, có nút `← Tiếng Anh` quay về `/#subjects/english`.
- [ ] Nút Back/Forward của trình duyệt và tải lại trang trực tiếp tại từng route đều hiển thị đúng màn hình, không lỗi trắng trang.

---

## 5. Quy ước cập nhật tài liệu

1. **Ghi rõ ngày thay đổi (`YYYY-MM-DD`)** ở dòng `Cập nhật lần cuối` và bên cạnh hạng mục vừa chuyển trạng thái.
2. **Chỉ chuyển sang *Đã triển khai* khi đã kiểm chứng:** Mã nguồn phải có trong kho, chạy `npm test` và `npm run build` đạt, đồng thời hoàn tất các mục QA liên quan ở Mục 4.
3. **Giữ ranh giới rạch ròi giữa *Đang thực hiện* và *Đề xuất*:** Chỉ chuyển mục từ Mục 3 lên Mục 2 sau khi người dùng phê duyệt phạm vi và tiêu chí chấp nhận cụ thể. Không ghi mốc thời gian hoặc số lượng cam kết cho các mục chưa phê duyệt.
4. **Đồng bộ khi đổi dữ liệu hoặc tuyến đường:** Mọi thay đổi với `localStorage`, lược đồ SQLite, cookie hoặc route cần được cập nhật đồng thời tại Mục 1.2 của tài liệu này và [README.md](../README.md), kèm ghi chú tương thích dữ liệu cũ.
5. **An toàn bí mật:** Không bao giờ ghi giá trị khóa API, mật khẩu, token hay cookie thật vào tài liệu; chỉ nêu tên biến môi trường khi cần hướng dẫn cấu hình.

---

## 6. Bước tiếp theo (Next steps)

1. **Hoàn thiện gói giao diện & điều hướng đã phê duyệt (Mục 2):** Đảm bảo đầy đủ 7 hạng mục đang thực hiện đạt toàn bộ tiêu chí chấp nhận (đặc biệt là bố cục trang chủ `Học tiếp` + 3 môn gọn + `Hôm nay`, sidebar PC / 3 tab mobile, lộ trình chương không khóa, focus mode không làm mất state, Night/Fullscreen và gom công cụ dưới Tiếng Anh).
2. **Nghiệm thu theo danh sách QA (Mục 4):** Chạy `npm test`, `npm run build` và rà soát thủ công trên Desktop/Mobile, Sáng/Đêm, tiến độ lưu trữ và toàn bộ routes; cập nhật trạng thái các mục đã đạt trong tài liệu này.
3. **Chốt phạm vi giai đoạn tiếp theo cùng người dùng:** Sau khi gói giao diện ổn định, chọn hạng mục ưu tiên từ Mục 3 để phê duyệt chính thức (gợi ý khởi đầu theo hướng đã thảo luận: thiết kế ánh xạ kỹ năng lớp 10 và thử nghiệm mẫu 1 unit Tiếng Anh cùng 1 bài Toán/Vật lí trước khi mở rộng).
