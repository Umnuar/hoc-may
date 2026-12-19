# Thiết kế học tập Học Mây

Đối chiếu mã nguồn ngày 19/12/2026. Xem [lộ trình](ROADMAP.md) để theo dõi công việc. Mục 1 ghi nhận hiện trạng, mục 2 là phạm vi giao diện đã duyệt đang hoàn thiện. Mục 3–7 là đề xuất để thử nghiệm, chưa cam kết triển khai. Mục 8 là danh sách kiểm tra, chưa phải kết quả nghiệm thu.

## 1. Người học dùng được gì trong mã hiện tại?

- [Kho bài](../src/content.ts) có 9 bài lớp 10, mỗi môn Toán, Vật lí, Tiếng Anh có 3 bài. Mỗi bài gồm lý thuyết, ví dụ và một câu chọn đáp án có giải thích. Trả lời đúng đánh dấu hoàn thành. [Ứng dụng](../src/App.tsx) chọn bài chưa xong đầu tiên theo thứ tự kho. Tỉ lệ hoàn thành chưa đo mức thành thạo.
- [Luyện tập](../src/Practice.tsx) có tự điền, kiểm tra nhanh, thẻ ôn theo ngày địa phương (1, 3, 7, 14 ngày) và sổ câu sai. Sửa đúng ngay trong bài vẫn giữ câu sai để ôn. Làm đúng khi luyện mới xóa. Dấu trang và tiến độ lưu cục bộ, có thể mất khi xóa dữ liệu trang.
- [Viết từng câu](../src/Paragraph.tsx), [viết tự do](../src/Writing.tsx) và [nghe chép](../src/Dictation.tsx) có cơ chế lưu riêng. Hồ sơ viết từng câu dùng SQLite và cookie ẩn danh. Mất cookie có thể mất liên kết với hồ sơ. Chưa có bảo đảm đồng bộ giữa thiết bị.
- [Trang chủ](../src/HomeDashboard.tsx) đã có tiến độ, hình Mây và tiệm bánh thu gọn. Có [lộ trình môn](../src/SubjectPath.tsx) và [nút toàn màn hình](../src/FullscreenButton.tsx). Cần kiểm tra toàn bộ luồng dưới đây trên trình duyệt.

## 2. Giao diện đã duyệt, đang hoàn thiện

| Khu vực | Hành vi cần nghiệm thu |
| --- | --- |
| Trang chủ | Ưu tiên một nút Học tiếp và số bài xong trên tổng bài thực. Khi chưa học, mời bắt đầu. Khi học hết, cho chọn môn hoặc ôn. Hiển thị ba môn gọn, mèo Mây nhỏ, tránh che nội dung. |
| Hôm nay | Chỉ ghi hoạt động có dữ liệu trong ngày, hiển thị trạng thái trống khi chưa học. Tách đơn bánh khỏi tiến độ học. Tiệm bánh tùy chọn, mặc định đóng, bỏ qua vẫn học được. |
| Điều hướng | Từ 1021 px dùng thanh bên máy tính. Đến 1020 px dùng ba thẻ Trang chủ, Môn học, Đã lưu. Đưa viết, nghe chép và từ vựng vào Tiếng Anh, giữ liên kết trực tiếp. |
| Trong môn | Nối các nút bài theo chương, phân biệt bài xong, bài tiếp theo và bài chưa học bằng chữ hoặc biểu tượng. Cho mở bất cứ bài nào, kể cả khi bỏ qua bài trước. |
| Tập trung | Thu gọn điều hướng khi làm bài. Thoát về đúng vị trí, trả tiêu điểm bàn phím. Đổi giao diện đêm, bật/tắt toàn màn hình, chuyển kích thước hoặc thoát bằng Esc phải giữ câu, bản gõ và phản hồi. Tôn trọng tùy chọn giảm chuyển động. Nếu trình duyệt từ chối toàn màn hình, vẫn làm bài được. |

Kiểm tra riêng việc trở lại đúng bước còn dang dở sau tải lại. Lưu nháp theo bài và bước, tránh ghi đè khi chuyển bài hoặc khi phản hồi cũ về muộn. Báo rõ nếu lưu thất bại. Chỉ xóa nháp khi đã lưu kết quả hoặc người học chủ động bỏ.

## 3. Đề xuất tổ chức chương trình

Làm sâu lớp 10 trước. Thử Toán, Vật lí và Tiếng Anh, sau đó Hóa học, Sinh học và Tin học, rồi các môn còn lại ở mục 7. Chỉ mở rộng lớp 11 rồi 12 khi đã kiểm chứng quy trình biên soạn, chấm và chuyển tiến độ. Mỗi đợt thử một chủ đề trọn vẹn mỗi môn trước khi nhân rộng.

Tách **vị trí trong sách** khỏi **kỹ năng**. Lưu lớp, môn, bộ sách, tập, năm xuất bản, lần tái bản, năm học áp dụng, chương, bài, trang, nguồn đối chiếu và người duyệt. Một bài có thể gắn nhiều kỹ năng và ngược lại. Ví dụ hai ấn bản dạy đọc đỉnh parabol ở các chương khác nhau cùng trỏ tới mã minh họa `math.quadratic.vertex`. Giữ mã bài, câu và kỹ năng ổn định, lưu phiên bản nội dung riêng. Khi đổi sách, giữ bằng chứng kỹ năng, chỉ chuyển trạng thái bài tương đương đã đối chiếu. Chưa xác minh thì ghi chờ duyệt, không tự gán trang sách.

Bốn lối vào dùng chung ngân hàng câu hỏi.

1. **Theo SGK** chọn lớp, bộ và ấn bản, theo thứ tự chương của bản đã duyệt.
2. **Theo chủ đề** tìm kỹ năng, xem kiến thức nền và chọn bài phù hợp dù khác thứ tự sách.
3. **Theo đề kiểm tra** chọn phạm vi, thời lượng và tỉ trọng kỹ năng. Chốt phiên bản đề khi bắt đầu, hiện lời giải sau nộp.
4. **Ôn cá nhân** ưu tiên lỗi lặp, kỹ năng đến hạn và câu mới cùng dạng. Hiển thị lý do từng gợi ý và cho đổi bài.

## 4. Đề xuất một vòng học

**Chẩn đoán → bài ngắn → luyện có hướng dẫn → tự làm → ôn lại.** Dùng vài câu kiểm tra kiến thức nền, cho bỏ qua. Nếu sai, chỉ ra bước thiếu và mời học lại. Mỗi bài ngắn có một mục tiêu quan sát được, ví dụ giải từng bước và một lỗi thường gặp. Khi luyện, mở dần câu hỏi gợi ý, bước mẫu rồi lời giải. Cuối lượt đổi dữ kiện để người học tự làm và giải thích.

**Mỗi chủ đề dự kiến có 55 câu**, chia thành 7 nhóm và có thể làm trong nhiều buổi.

| Nhóm | Số câu | Mục đích |
| --- | ---: | --- |
| Kiểm tra đầu vào | 5 | Tìm kiến thức nền còn thiếu |
| Nhận biết | 10 | Nhớ khái niệm và ký hiệu |
| Thông hiểu | 10 | Giải thích và phân biệt |
| Vận dụng | 10 | Tự giải bài mới |
| Nâng cao | 5 | Kết hợp kỹ năng |
| Tình huống thực tế | 5 | Áp dụng kiến thức vào đời sống |
| Kiểm tra cuối bài | 10 | Làm độc lập |

Mỗi câu cần mã, phiên bản, kỹ năng, độ khó, dữ kiện, đáp án chấp nhận, lời giải, gợi ý, mã lỗi và tình trạng duyệt. Bộ sinh theo tham số phải lưu hạt giống để tái tạo đề, giới hạn miền giá trị, loại đề vô nghiệm ngoài chủ đích và đáp án trùng. Kiểm tra tự động các biên, so với lời giải độc lập và cho giáo viên duyệt mẫu ở từng mức trước khi mở. Tránh đếm việc đổi số đơn thuần thành độ phủ kỹ năng mới.

**Thành thạo** được theo dõi riêng theo kỹ năng. Ví dụ thử nghiệm, đạt tạm thời khi đúng độc lập 4 trong 5 câu khác nhau gần nhất và xác nhận bằng câu mới ở buổi sau. Chưa đủ mẫu thì ghi thiếu dữ liệu. Lưu lần thử đầu, mức gợi ý, loại lỗi và ngày ôn. Sai dấu hai lần thì mời xem lại bước đổi dấu và hẹn câu tương đương ngày mai. Đúng độc lập thì giãn lịch 1 → 3 → 7 → 14 ngày. Sai lại thì rút ngắn lịch, giữ lịch sử. Tách lỗi kiến thức khỏi lỗi nhập liệu hoặc sự cố dịch vụ.

## 5. Ba chủ đề thử nghiệm lớp 10

### Toán — hàm số bậc hai

Cho kéo hệ số của y = ax² + bx + c với a khác 0, dự đoán chiều mở trước khi vẽ. Với y = x² − 4x + 3, hướng dẫn viết (x − 2)² − 1, tìm đỉnh (2, −1), trục x = 2 và nghiệm 1, 3. Yêu cầu tự kiểm bằng thế số. Thử a âm, nghiệm kép, không có nghiệm thực và trường hợp a = 0 chuyển sang giải thích suy biến.

Ở hình học, kéo đỉnh tam giác, dự đoán vị trí giao các trung tuyến rồi chứng minh. Kiểm tra trọng tâm bằng trung bình tọa độ, cảnh báo ba điểm thẳng hàng. Cho nhập tọa độ bằng bàn phím và đọc bảng giá trị. Đối chiếu hình, công thức và đáp án ở nhiều mức thu phóng.

### Vật lí — vận tốc

Chọn gốc, chiều dương, chuyển động thẳng đều và thời gian tính bằng giây. Từ x₀ = 2 m đến x = 14 m trong 4 s, vận tốc bằng 3 m/s. Kéo vận tốc để xem vật và đồ thị x theo t thay đổi đồng bộ. Hỏi vì sao đi rồi quay lại điểm đầu có vận tốc trung bình bằng 0 dù quãng đường dương.

Hiện giả thiết và đơn vị trên từng trục. Kiểm tra đứng yên, vận tốc âm, 36 km/h = 10 m/s, không chia cho khoảng thời gian bằng 0. So mô phỏng với x = x₀ + vt ở các mốc cố định, quy định sai số trước khi thử và kiểm tra khi đổi tốc độ phát.

### Tiếng Anh — Family Life

Bài mẫu tự biên soạn, chưa gắn ấn bản. Học cụm “do the dishes”, nghe và chép câu, tra IPA, rồi so sánh “I usually cook” với “I’m cooking now”. Đóng vai hai người chia việc nhà theo thời gian thực, luyện hỏi lại, đề nghị đổi việc và chốt lịch. Cho phép ngắt lời, nhập chữ thay giọng nói và xem lại hội thoại. Kết thúc bằng đoạn mô tả thói quen trong gia đình giả định.

- **Hiện có** nghe MP3 tạo sẵn, tra IPA và nhận dạng giọng nói tùy trình duyệt. Xem [ghi chú IPA](../IPA-NOTICES.md). Nhận dạng ra đúng chữ chưa đủ để kết luận phát âm đúng.
- **Đề xuất phát âm** thử dịch vụ như Azure Pronunciation Assessment để phản hồi âm, trọng âm và độ trôi chảy. Cho nghe lại, đánh dấu đoạn chưa chắc chắn và thử lại khi nhiễu. Đánh giá độ dễ hiểu với nhiều giọng và thiết bị, rà soát chênh lệch trước khi dùng điểm. Tránh phạt biến thể giọng hợp lệ.
- **Đề xuất giọng mẫu** có thể dùng ElevenLabs TTS để tạo MP3 từ văn bản được phép dùng. Nếu điều khoản cho phép, lưu đệm theo văn bản, giọng, mô hình và phiên bản, làm mới khi thay đổi. TTS chỉ tạo âm mẫu. Tách riêng âm thu của học sinh khỏi kho MP3.
- **Quyền riêng tư** giải thích trước khi bật mic về nơi xử lý, mục đích, thời hạn giữ và cách xóa. Chỉ thu sau đồng ý, có dấu hiệu đang thu và nút dừng. Mặc định không lưu bản thu lâu dài. Khi từ chối mic hoặc mất mạng, vẫn cho luyện bằng chữ.
- **Writing hiện tại** [máy chủ](../server.ts) mặc định so khớp mẫu sau chuẩn hóa. Độ giống ký tự có thể thấp dù câu diễn đạt đúng. Chế độ AI tùy cấu hình yêu cầu kết luận đạt và ít nhất 80/100. Chưa xác nhận chất lượng chấm thực tế. Đề xuất kiểm thử chấm theo nghĩa bằng cặp diễn đạt tương đương, phủ định đảo nghĩa, sai thì và thiếu ý. Tách phản hồi nghĩa, ngữ pháp và cách diễn đạt. Báo chế độ đang dùng và cho yêu cầu xem lại.

## 6. Đề xuất cho Tin học, Lịch sử và Ngữ văn

### Tin học — chạy Python trong trình duyệt

Dùng môi trường Python như Pyodide trong Web Worker riêng để giao diện vẫn phản hồi. Cung cấp đề, ví dụ vào/ra, trình soạn thảo lưu nháp, Chạy thử, Dừng, Nộp và bảng kết quả từng ca. Ví dụ viết hàm đếm số chẵn, thử [] → 0, [0, −2, 3, 4] → 3 và [1, 1] → 0. Gợi ý kiểm tra số 0 nếu chỉ sai ca thứ hai.

Tách môi trường chạy khỏi dữ liệu ứng dụng, giới hạn truy cập mạng, tệp và cầu nối JavaScript. Worker riêng chưa đủ bảo đảm cô lập. Giới hạn thời gian, bộ nhớ và đầu ra, hủy rồi tạo lại môi trường khi vượt ngưỡng. Thử vòng lặp vô hạn, lỗi cú pháp, in quá nhiều, chạy lại sau lỗi và tải môi trường thất bại. Phân biệt lỗi chương trình với lỗi hệ thống. Ca kiểm thử gửi xuống trình duyệt có thể xem được, chỉ dùng để tự luyện. Thi chính thức cần cơ chế chấm độc lập đã thẩm định.

### Lịch sử — lập luận dựa trên nguồn

Cho hai tư liệu đã duyệt về cùng sự kiện. Học sinh xếp mốc, xác định ai viết, viết khi nào, cho ai, rồi đánh dấu câu thuật lại sự kiện và câu diễn giải nguyên nhân. Ví dụ phân biệt ngày xảy ra sự kiện với ngày hồi ký được viết. Chấm riêng thứ tự, bằng chứng và lập luận. Chấp nhận cách diễn giải khác có căn cứ.

Mỗi mốc cần tên sự kiện, địa điểm, ngày hoặc khoảng thời gian, hệ lịch và độ chắc chắn. Mỗi trích đoạn cần tác giả hoặc cơ quan, xuất xứ, bản dịch, ấn bản, trang hoặc liên kết, quyền sử dụng và ngày đối chiếu. Phân biệt tư liệu gốc với nghiên cứu về sau. Gắn từng nhận định với đoạn hỗ trợ, ghi rõ điểm còn tranh luận. Không tự điền ngày thiếu hay tạo trích dẫn bằng AI.

Người có chuyên môn phải đối chiếu mốc, ngữ cảnh, đáp án và nguồn trước khi công bố. Có nút báo sai theo mã câu. Khi phát hiện sai lệch, tạm ẩn câu ảnh hưởng, xác minh, ghi phiên bản cùng lý do sửa, duyệt lại và thông báo hoặc tính lại kết quả bị ảnh hưởng.

### Ngữ văn — từ đề bài đến bản sửa

Ví dụ yêu cầu phân tích tác dụng của một chi tiết lặp trong đoạn văn được phép sử dụng. Học sinh gạch động từ yêu cầu, xác định phạm vi, lập dàn ý, viết luận điểm, chọn dẫn chứng theo dòng, giải thích liên hệ, viết nháp và sửa. Giữ các phiên bản để so sánh. Khi chỉ kể lại, gợi ý “Chi tiết này làm thay đổi cách em hiểu nhân vật ra sao?”.

| Tiêu chí minh họa | Điểm tối đa | Bằng chứng đạt mức tối đa |
| --- | ---: | --- |
| Hiểu đề | 2 | Trả lời đúng yêu cầu và phạm vi |
| Luận điểm và bố cục | 2 | Ý chính rõ, các đoạn nối hợp lý |
| Dẫn chứng | 2 | Chính xác, liên quan, truy được về văn bản |
| Phân tích | 3 | Giải thích tác dụng và mối liên hệ với luận điểm |
| Diễn đạt | 1 | Câu rõ nghĩa, dùng từ phù hợp |
| **Tổng** | **10** | |

Công khai thang trước khi viết. Thiếu hoàn toàn bằng chứng cho tiêu chí thì 0, có một phần thì ghi mức điểm kèm đoạn cụ thể và điều cần bổ sung. AI chỉ gợi ý sửa và ước lượng từng tiêu chí, phải báo khi thiếu văn bản đối chiếu. Không bịa dẫn chứng, áp đặt một văn mẫu hay kết luận đạo văn. Giáo viên duyệt điểm chính thức, tiếp nhận giải trình và hiệu chỉnh bằng bài mẫu có nhiều cách đọc hợp lý.

## 7. Đề xuất cho các môn còn lại

| Môn | Bài tương tác và sản phẩm | Điều kiện trước khi phát hành |
| --- | --- | --- |
| Hóa học | Kéo hệ số cân bằng H₂ + O₂ → H₂O, đếm nguyên tử mỗi vế và giải thích tỉ lệ 2:1:2. | Kiểm tra bảo toàn nguyên tố, nhận hệ số tương đương, phân biệt hệ số và chỉ số. |
| Sinh học | Gắn nhãn sơ đồ tế bào thực vật và động vật, giải thích chức năng một cấu trúc. | Duyệt nhãn, ngoại lệ, nguồn hình và mô tả thay thế. |
| Địa lí | Đọc bản đồ và biểu đồ mưa, chọn tháng mưa nhiều nhất và dẫn số liệu. | Ghi địa bàn, nguồn, năm, đơn vị, chú giải và cách xử lý số liệu thiếu. |
| Giáo dục kinh tế và pháp luật | Phân bổ ngân sách giả định, phân tích tình huống quyền người tiêu dùng và nêu căn cứ. | Kiểm tra tổng chi, phạm vi áp dụng và hiệu lực văn bản. Duyệt lại khi quy định đổi. |
| Công nghệ | Vẽ sơ đồ khối hệ tưới tự động, dự đoán đầu ra khi cảm biến mất tín hiệu. | Kiểm tra logic, giả thiết, trường hợp lỗi và an toàn mô hình. |
| Mĩ thuật | Thử hai bố cục áp phích, chú thích điểm nhấn và lý do chọn màu. | Kiểm tra quyền dùng hình, chấm theo mục tiêu và giải thích lựa chọn, chấp nhận nhiều phong cách. |
| Âm nhạc | Nghe đoạn nhịp mẫu, gõ lại và đánh dấu phách mạnh. | Duyệt nhịp chuẩn, quyền âm thanh, bù độ trễ thiết bị và có ký hiệu trực quan. |
| Giáo dục thể chất | Sắp xếp các phần của buổi vận động, tự nhận xét theo hướng dẫn giáo viên. | Giáo viên duyệt tính phù hợp và phương án điều chỉnh. Không bắt buộc quay video hay tự chấm an toàn động tác. |
| Giáo dục quốc phòng và an ninh | Ghép biển báo với ý nghĩa, chọn cách báo tin trong tình huống an toàn cộng đồng giả định. | Giáo viên đối chiếu tài liệu chính thức còn áp dụng, chỉ dùng tình huống phù hợp lứa tuổi. |

## 8. Checklist nghiệm thu tính năng tương lai

Các ô trống là việc cần xác minh cho từng đợt phát hành. Chỉ đánh dấu khi có bằng chứng, ghi lý do nếu không áp dụng.

- [ ] Ghi mục tiêu, môn, lớp, ấn bản, kỹ năng, ví dụ đúng/sai, quyền sử dụng, phiên bản và kết quả duyệt chuyên môn.
- [ ] Thử luồng bắt đầu, bỏ qua, sai, dùng gợi ý, đúng, hoàn tất, học lại và ôn đến hạn. Kiểm tra đổi ngày, đổi sách, dữ liệu cũ và chống cộng tiến độ hai lần.
- [ ] Chạy kiểm thử liên quan, `npm test` và `npm run build`. Ghi ngày, phiên bản mã và lỗi còn mở. Kiểm tra riêng bộ sinh, đáp án tương đương, thang điểm và ca biên theo môn.
- [ ] Kiểm tra trình duyệt máy tính và điện thoại, sát ngưỡng 1020/1021 px, bàn phím, cảm ứng, phóng to, chế độ đêm, giảm chuyển động, toàn màn hình và quay lại bằng lịch sử. Xác nhận nháp còn nguyên sau đổi chế độ và tải lại.
- [ ] Thử mất mạng, hết hạn dịch vụ, từ chối mic, lỗi lưu và phản hồi chậm. Phân biệt dịch vụ mô phỏng với kiểm thử thật được phép. Kiểm tra thông báo, quyền xóa dữ liệu và đường học thay thế.
- [ ] Kiểm tra trực tiếp liên kết sâu, API, lưu bền, khôi phục dữ liệu và phương án quay lui trên môi trường đích trước khi công bố.

**Giới hạn QA và triển khai.** Lần rà soát tài liệu này chỉ đối chiếu mã, chưa chạy lại kiểm thử, kiểm tra trực quan hay xác minh bản chạy công khai. [Cấu hình Vite](../vite.config.ts) gắn API cho môi trường phát triển và xem thử. Chỉ tải thư mục dist lên hosting tĩnh sẽ thiếu API viết và nghe chép. Trước khi mở công khai cần máy chủ phù hợp, lưu trữ bền, xác thực, giới hạn sử dụng và quản lý khóa phía máy chủ. Chưa có cơ sở xác nhận môi trường thật đáp ứng các điều kiện đó.

**Cập nhật tài liệu.** Khi thay đổi hành vi, sửa mục hiện trạng và [lộ trình](ROADMAP.md) trong cùng đợt. Ghi ngày, phạm vi, bằng chứng kiểm thử, hạn chế và cách chuyển dữ liệu nếu đổi mã. Ghi quyết định thay thế bên cạnh đề xuất cũ. Cập nhật [mục lục](README.md) khi thêm hoặc đổi tên tệp. Không đưa khóa, cookie, bản thu hoặc bài làm có thể nhận diện người học vào tài liệu.
