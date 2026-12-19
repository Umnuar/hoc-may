type Dialogue = [question: string, explanation: string];
const math: Record<number, Dialogue> = {
  1: [
    "“7 là số chẵn” có phải mệnh đề không?",
    "Có. Ta biết chắc câu đó sai. Một mệnh đề có thể sai, miễn là xác định được đúng hay sai. Còn “7 có chẵn không?” chỉ là câu hỏi.",
  ],
  2: [
    "A = {1, 2}, B = {2, 3}. Vì sao hợp của chúng chỉ có ba phần tử?",
    "Viết tất cả phần tử ra, em thấy số 2 có mặt ở cả hai tập. Trong hợp, mỗi phần tử chỉ được ghi một lần, nên A ∪ B = {1, 2, 3}.",
  ],
  3: [
    "Điểm (1, 2) có thuộc miền x + y < 3 không?",
    "Thay tọa độ vào, ta được 3 < 3, sai. Điểm nằm trên đường biên. Nếu đổi thành ≤ thì điểm này lại được nhận.",
  ],
  4: [
    "Một điểm thỏa x > 0 nhưng vi phạm y > 0 có là nghiệm của hệ gồm hai điều kiện này không?",
    "Không. Từ khóa là “đồng thời”. Khi vẽ hai miền, chỉ giữ phần chung của cả hai.",
  ],
  5: [
    "Vì sao cos 120° âm còn sin 120° dương?",
    "Trên nửa đường tròn đơn vị, điểm ứng với 120° ở bên trái trục tung và phía trên trục hoành. Đọc hoành độ cho cos, tung độ cho sin.",
  ],
  6: [
    "Biết hai cạnh 3, 4 và góc xen giữa 60°, có dùng ngay định lí Pythagore được không?",
    "Góc xen giữa chưa vuông. Dùng định lí côsin, cạnh còn lại có bình phương bằng 9 + 16 − 2 × 3 × 4 × cos 60° = 13.",
  ],
  7: [
    "Đi 2 m về đông và đi 2 m về tây có cùng vectơ dịch chuyển không?",
    "Hai đoạn có cùng độ dài nhưng hai mũi tên ngược hướng. Để hai vectơ bằng nhau, ta cần cả cùng hướng lẫn cùng độ dài.",
  ],
  8: [
    "Đi từ A đến B rồi đến C. Vectơ nào biểu diễn kết quả của cả hai chặng?",
    "Nối điểm đầu A với điểm cuối C. Quy tắc ba điểm cho ta vectơ AB cộng vectơ BC bằng vectơ AC.",
  ],
  9: [
    "Nhân một vectơ khác 0 với −2 thay đổi điều gì?",
    "Tách dấu và độ lớn của hệ số. Dấu âm đảo hướng, còn 2 làm độ dài tăng gấp đôi.",
  ],
  10: [
    "A(1, 3), B(4, 2). Đi từ A đến B thì mỗi tọa độ thay đổi thế nào?",
    "Lấy cuối trừ đầu theo từng trục. Ta đi sang phải 3 và xuống 1, nên vectơ AB có tọa độ (3, −1).",
  ],
  11: [
    "Hai vectơ khác 0 vuông góc có tích vô hướng bằng bao nhiêu?",
    "Công thức có thừa số cos 90° = 0. Vì vậy tích vô hướng bằng 0 dù hai vectơ đều có độ dài dương.",
  ],
  12: [
    "Dùng 3,14 thay cho π, ta sai lệch theo hướng nào?",
    "Vì π lớn hơn 3,14 nên ta đã lấy gần đúng thiếu. Sai số tuyệt đối là |π − 3,14|, xấp xỉ 0,00159.",
  ],
  13: [
    "Thay 4 bằng 100 trong dãy 2, 3, 4. Trung vị có đổi không?",
    "Sau khi sắp xếp, số ở giữa vẫn là 3. Số trung bình lại tăng từ 3 lên 35. Giá trị cực đoan tác động mạnh đến số trung bình.",
  ],
  14: [
    "Hai nhóm 4, 5, 6 và 1, 5, 9 cùng trung bình 5. Nhóm nào phân tán hơn?",
    "So sánh khoảng biến thiên. Nhóm đầu có 6 − 4 = 2, nhóm sau có 9 − 1 = 8. Các số ở nhóm sau cách xa nhau hơn.",
  ],
  15: [
    "Với y = 1/(x − 2), ta có thể nhập x = 2 không?",
    "Thay thử sẽ thấy mẫu bằng 0. Hãy xác định tập giá trị x được phép trước khi lập bảng hay vẽ đồ thị.",
  ],
  16: [
    "Giá trị nhỏ nhất của (x − 3)² + 2 là bao nhiêu?",
    "Bình phương luôn không âm. Khi x = 3, phần bình phương bằng 0, nên giá trị nhỏ nhất là 2. Đỉnh parabol là (3, 2).",
  ],
  17: [
    "Khi 1 < x < 3, tích (x − 1)(x − 3) mang dấu gì?",
    "Thừa số đầu dương, thừa số sau âm nên tích âm. Hai nghiệm chia trục số thành các khoảng để xét dấu.",
  ],
  18: [
    "Bình phương hai vế của √x = −2 được x = 4. Vì sao phải loại?",
    "Thay lại thì √4 = 2, khác −2. Bình phương có thể làm mất dấu ban đầu, vì vậy cần thử lại từng nghiệm.",
  ],
  19: [
    "Đường thẳng x = 2 có viết được dưới dạng y = ax + b không?",
    "Không. Khi x = 2 ta có vô số giá trị y. Dạng tổng quát x − 2 = 0 vẫn mô tả được đường thẳng đứng này.",
  ],
  20: [
    "Hai đường thẳng y = 2x + 1 và y = 2x − 3 có gặp nhau không?",
    "Cho hai vế phải bằng nhau, em sẽ được 1 = −3. Hai đường cùng hệ số góc và khác tung độ gốc nên song song.",
  ],
  21: [
    "Đọc tâm và bán kính của (x − 1)² + (y + 2)² = 9.",
    "Viết y + 2 thành y − (−2). Tâm là (1, −2), còn 9 là bình phương bán kính nên bán kính bằng 3.",
  ],
  22: [
    "Giữ tổng khoảng cách tới hai tiêu điểm cố định, em nghĩ đến đường nào?",
    "Nếu tổng lớn hơn khoảng cách giữa hai tiêu điểm phân biệt, ta được elip. Với hypebol, hãy chú ý trị tuyệt đối của hiệu khoảng cách.",
  ],
  23: [
    "Có 2 áo và 3 quần. Chọn một bộ gồm cả áo và quần có mấy cách?",
    "Với mỗi áo có 3 cách chọn quần. Hai nhánh cho 3 + 3 = 6 cách. Đây là lí do dùng phép nhân khi ghép các bước.",
  ],
  24: [
    "Chọn hai bạn trực nhật và chọn lớp trưởng, lớp phó khác nhau thế nào?",
    "Đổi chỗ hai bạn trực nhật vẫn là cùng một nhóm. Đổi hai chức vụ lại cho một phân công khác. Hãy xét vai trò trước khi chọn công thức.",
  ],
  25: [
    "Trong (a + b)³, vì sao hệ số của a²b là 3?",
    "Viết ba thừa số (a + b). Muốn có a²b, ta chọn b từ đúng một trong ba thừa số và chọn a ở hai thừa số còn lại.",
  ],
  26: [
    "Gieo một xúc xắc cân đối. Có sáu mặt, vì sao xác suất ra số chẵn là 1/2?",
    "Sáu kết quả đồng khả năng. Có ba kết quả thuận lợi là 2, 4, 6. Lấy 3 chia 6 được 1/2.",
  ],
  27: [
    "Tung hai đồng xu cân đối độc lập. Một sấp một ngửa có mấy trường hợp?",
    "Ghi kết quả theo thứ tự hai đồng xu. SN và NS là hai trường hợp khác nhau trong bốn kết quả đồng khả năng, nên xác suất là 2/4.",
  ],
};
const physics: Record<number, Dialogue> = {
  1: [
    "Một bạn dự đoán vật rơi từ nghỉ đi xa gấp bốn khi thời gian rơi tăng gấp đôi. Kiểm tra thế nào?",
    "Đo quãng đường ở hai thời điểm t và 2t trong cùng điều kiện. So sánh tỉ số với 4 và xem xét sai số đo. Một dự đoán khoa học cần có cách kiểm tra.",
  ],
  2: [
    "Trước khi thay đổi cách mắc mạch điện thực hành, em cần làm gì?",
    "Ngắt nguồn rồi kiểm tra với giáo viên trước khi cấp điện lại. Ta loại bỏ nguy cơ ngay từ trước khi thao tác.",
  ],
  3: [
    "Vì sao đo cùng một chiều dài ba lần lại được các số hơi khác nhau?",
    "Vị trí đặt thước và cách đọc có thể thay đổi. Đo lặp giúp đánh giá độ phân tán, nhưng lấy trung bình không loại được sai lệch do thước bị lệch vạch 0.",
  ],
  4: [
    "Đi 3 m về đông rồi 3 m về tây. Em đã đi bao xa và cách điểm đầu bao nhiêu?",
    "Cộng độ dài hai chặng được 6 m. Vị trí cuối trùng vị trí đầu nên độ dịch chuyển bằng 0.",
  ],
  5: [
    "Chạy hết một vòng sân rồi về vạch xuất phát, vận tốc trung bình có bằng 0 không?",
    "Có. Độ dịch chuyển bằng 0 nên vận tốc trung bình bằng 0. Tốc độ trung bình vẫn dương vì quãng đường đã chạy lớn hơn 0.",
  ],
  6: [
    "Đo tốc độ trung bình cần hai số đo nào?",
    "Đo quãng đường và thời gian tương ứng trên cùng chặng. Chẳng hạn 2 m trong 0,5 s cho tốc độ trung bình 4 m/s.",
  ],
  7: [
    "Đồ thị độ dịch chuyển theo thời gian nằm ngang cho biết điều gì?",
    "Thời gian tăng nhưng độ dịch chuyển không đổi. Độ dốc bằng 0, nên vận tốc bằng 0 trong khoảng đó.",
  ],
  8: [
    "Vận tốc tăng đều từ 2 lên 8 m/s trong 3 s. Mỗi giây tăng bao nhiêu?",
    "Lấy độ biến thiên vận tốc chia thời gian. Ta có (8 − 2)/3 = 2 m/s². Đơn vị cho biết vận tốc tăng 2 m/s sau mỗi giây.",
  ],
  9: [
    "Xe đi thẳng nhanh dần đều từ nghỉ đến 10 m/s trong 4 s. Có đi được 40 m không?",
    "10 m/s là tốc độ cuối. Tốc độ trung bình trong trường hợp này là (0 + 10)/2 = 5 m/s, nên xe đi 20 m.",
  ],
  10: [
    "Bỏ qua lực cản, hai vật nặng nhẹ khác nhau thả cùng lúc từ cùng độ cao sẽ thế nào?",
    "Tại cùng nơi, cả hai có cùng gia tốc rơi tự do và cùng vận tốc đầu bằng 0. Chúng chạm đất cùng lúc.",
  ],
  11: [
    "Thả vật từ nghỉ, đo độ cao h và thời gian t. Tìm g thế nào?",
    "Từ h = gt²/2 ta suy ra g = 2h/t². Khi xử lí số liệu, nhớ bình phương thời gian và dùng mét, giây.",
  ],
  12: [
    "Khi ném ngang, vì sao ta có thể xét riêng chuyển động theo hai trục?",
    "Nếu bỏ qua lực cản, trọng lực chỉ hướng xuống. Theo phương ngang vận tốc không đổi, theo phương thẳng đứng vật rơi tự do. Hai chuyển động dùng chung thời gian.",
  ],
  13: [
    "Hai lực cùng độ lớn 5 N có luôn cho hợp lực 10 N không?",
    "Chỉ khi cùng hướng. Nếu ngược hướng, chúng triệt tiêu. Vì lực là vectơ, phải xét hướng trước khi cộng.",
  ],
  14: [
    "Xe đang chạy bỗng phanh, vì sao người ngồi trên xe có xu hướng chúi về trước?",
    "Xe giảm tốc trong khi cơ thể có xu hướng duy trì vận tốc cũ do quán tính. Dây an toàn tác dụng lực giúp cơ thể giảm tốc cùng xe.",
  ],
  15: [
    "Giữ nguyên hợp lực, tăng khối lượng gấp đôi thì gia tốc thay đổi thế nào?",
    "Từ a = F/m, mẫu số tăng gấp đôi làm gia tốc giảm một nửa. F ở đây là độ lớn hợp lực.",
  ],
  16: [
    "Tay đẩy tường, tường đẩy tay. Vì sao hai lực này không triệt tiêu nhau?",
    "Một lực đặt lên tường, lực kia đặt lên tay. Muốn xét cân bằng, ta chỉ cộng các lực cùng tác dụng lên một vật.",
  ],
  17: [
    "Một vật treo yên bằng dây thẳng đứng. Khi nào lực căng bằng trọng lượng?",
    "Khi vật cân bằng và chỉ chịu trọng lực cùng lực căng dây. Hai lực ngược hướng, có độ lớn bằng nhau.",
  ],
  18: [
    "Đẩy nhẹ mà hộp chưa trượt. Ma sát nghỉ đã đạt cực đại chưa?",
    "Chưa chắc. Ma sát nghỉ điều chỉnh để cân bằng lực đẩy ngang cho đến giới hạn. Đừng thay ngay giá trị cực đại vào mọi bài.",
  ],
  19: [
    "Vì sao người nhảy dù có thể rơi với tốc độ gần như không đổi?",
    "Khi lực cản hướng lên cân bằng trọng lực, hợp lực gần bằng 0. Gia tốc gần bằng 0 dù người vẫn đang chuyển động.",
  ],
  20: [
    "Bắt đầu giải bài nhiều lực từ đâu?",
    "Chọn vật cần xét và vẽ riêng các lực tác dụng lên nó. Chọn trục thuận lợi rồi mới chiếu phương trình hợp lực lên từng trục.",
  ],
  21: [
    "Vì sao tay nắm cửa thường đặt xa bản lề?",
    "Với cùng lực đẩy vuông góc cánh cửa, khoảng cách đến trục quay càng lớn thì moment lực càng lớn. Cửa dễ quay hơn.",
  ],
  22: [
    "Hai lực song song cùng chiều, một lớn một nhỏ. Hợp lực gần lực nào hơn?",
    "Hợp lực nằm gần lực lớn hơn. Điều kiện F₁d₁ = F₂d₂ cho thấy lực lớn đi với cánh tay đòn ngắn hơn.",
  ],
  23: [
    "Giữ cặp ở độ cao không đổi và đi ngang. Lực nâng thẳng đứng sinh công bao nhiêu?",
    "Lực nâng vuông góc với độ dịch chuyển ngang. Trong công thức A = Fs cos α, cos 90° = 0 nên công của lực nâng bằng 0.",
  ],
  24: [
    "Hai máy làm cùng một công, máy thứ nhất mất nửa thời gian. Máy nào có công suất lớn hơn?",
    "Công suất trung bình bằng công chia thời gian. Cùng tử số, thời gian giảm một nửa nên công suất tăng gấp đôi.",
  ],
  25: [
    "Giữ khối lượng cố định, tăng tốc độ gấp đôi thì động năng tăng mấy lần?",
    "Động năng tỉ lệ với bình phương tốc độ. Thay v bằng 2v, ta được (2v)² = 4v², nên động năng tăng gấp bốn.",
  ],
  26: [
    "Quả bóng đang bay lên chậm dần. Động năng đi đâu?",
    "Khi chỉ có trọng lực sinh công, động năng giảm bao nhiêu thì thế năng tăng bấy nhiêu. Tổng cơ năng được bảo toàn.",
  ],
  27: [
    "Máy nhận 100 J, tạo ra 75 J có ích. Phần còn lại có biến mất không?",
    "Hiệu suất là 75/100 = 75%. Phần 25 J còn lại chuyển thành các dạng khác như nhiệt hoặc âm thanh.",
  ],
  28: [
    "Hai xe cùng khối lượng, cùng tốc độ nhưng đi ngược chiều. Động lượng có bằng nhau không?",
    "Động lượng có hướng của vận tốc. Hai vectơ này cùng độ lớn và ngược hướng, nên tổng của chúng bằng 0.",
  ],
  29: [
    "Hai người đứng yên trên sân băng đẩy nhau. Vì sao họ trượt về hai phía?",
    "Bỏ qua ngoại lực theo phương ngang, tổng động lượng ngang vẫn bằng 0. Động lượng hai người sau khi đẩy phải đối nhau.",
  ],
  30: [
    "Vì sao cần thống nhất chiều dương trước khi phân tích va chạm?",
    "Động lượng là vectơ. Trên một trục, hai xe đi ngược chiều phải mang dấu vận tốc khác nhau khi cộng động lượng.",
  ],
  31: [
    "Chạy tròn đều có gia tốc không?",
    "Có. Tốc độ không đổi nhưng hướng của vận tốc thay đổi liên tục. Gia tốc hướng vào tâm đường tròn.",
  ],
  32: [
    "Khi xe vào cua trên đường ngang, lực hướng tâm có phải một lực mới không?",
    "Đó là tên gọi theo vai trò của hợp lực hướng vào tâm. Khi xe không trượt ngang, ma sát nghỉ có thể đảm nhiệm vai trò ấy.",
  ],
  33: [
    "Kéo một lò xo dài thêm gấp đôi, lực đàn hồi có tăng gấp đôi không?",
    "Có nếu lò xo còn trong giới hạn áp dụng định luật Hooke. Phải dùng độ biến dạng so với chiều dài tự nhiên.",
  ],
  34: [
    "Cùng trong một bể nước đứng yên, hai điểm ngang nhau có áp suất khác nhau không?",
    "Trong cùng khối nước thông nhau, hai điểm có cùng độ sâu nên có cùng áp suất. Hình dạng thành bể không làm thay đổi kết quả.",
  ],
};
const english: Record<number, Dialogue> = {
  1: [
    "“Who usually cooks at home?” — “I do, but Dad is cooking today.” Ai thường nấu ăn và ai đang nấu hôm nay?",
    "I do thay cho I usually cook. Người trả lời thường nấu, còn hôm nay bố đang nấu. Để ý cách usually và today làm rõ sự đối lập giữa thói quen và việc tạm thời.",
  ],
  2: [
    "“Why do you carry that bottle?” — “So I can refill it.” Việc này giúp giảm loại rác nào?",
    "Refill nghĩa là đổ đầy lại. Dùng lại bình giúp giảm chai nhựa dùng một lần. Em thử nói trọn ý với cụm reduce plastic waste.",
  ],
  3: [
    "“Does she just sing?” — “She writes her own songs, too.” Cô ấy làm những gì?",
    "Từ too bổ sung thông tin. Cô ấy vừa hát vừa sáng tác, vì thế có thể gọi cô ấy là a singer-songwriter.",
  ],
  4: [
    "“Did they pay you?” — “No, I volunteered at the library.” Người nói đã làm gì?",
    "Volunteered cho biết người nói tự nguyện giúp việc tại thư viện. Em thử thay at the library bằng một nơi em muốn giúp đỡ.",
  ],
  5: [
    "“What is this app for?” — “It helps me organise my notes.” Câu hỏi muốn biết tên hay công dụng?",
    "What is … for? hỏi về mục đích. Có thể trả lời bằng It helps me + động từ, chẳng hạn It helps me learn new words.",
  ],
  6: [
    "“Can girls apply for this job?” — “Of course. Everyone should have the same chance.” Ý chính là gì?",
    "The same chance chỉ cơ hội như nhau. Một cách diễn đạt khác là Everyone should have equal opportunities.",
  ],
  7: [
    "“Why did the two countries work together?” — “To improve access to education.” Họ hợp tác vì mục đích gì?",
    "To improve diễn tả mục đích. Access to education là cơ hội tiếp cận giáo dục. Thử nối hai lượt lời bằng They worked together to…",
  ],
  8: [
    "“Do you study online?” — “Partly. We also meet in class.” Bạn ấy học theo hình thức nào?",
    "Partly và also cho thấy có cả học trực tuyến lẫn gặp trực tiếp. Cách kết hợp này gọi là blended learning.",
  ],
  9: [
    "“Why are there fewer birds here?” — “People have cut down most of the trees.” Đâu là nguyên nhân?",
    "Cut down nghĩa là chặt hạ. Thử nối kết quả với nguyên nhân bằng because, bắt đầu với There are fewer birds here…",
  ],
  10: [
    "“Can we feed the wild animals?” — “Please don’t. Just watch them from a distance.” Du khách nên làm gì?",
    "From a distance là từ xa. Người hướng dẫn đề nghị quan sát mà không cho động vật hoang dã ăn. Em thử nêu lại quy tắc với Visitors should…",
  ],
};
export function dialogue(id: string) {
  const e = /-u(\d+)-getting-started$/.exec(id);
  if (e) return english[Number(e[1])];
  const m = /^math-(?:sgk|sbt)-extra-bai-(\d+)$/.exec(id);
  if (m) return math[Number(m[1])];
  const p = /^physics-(?:sgk|sbt-extra)-b(\d+)$/.exec(id);
  if (p) return physics[Number(p[1])];
}
