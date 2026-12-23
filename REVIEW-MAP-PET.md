# Đảo Bí Ẩn · Nhật ký nâng cấp Pet, bản đồ và điều khiển

## Rà soát từ bản `78276dc`

- **Giao việc.** Khi đổi mã Pet thành chỉ số đảo, thao tác trước đây có thể chạy nhầm vào nhánh kéo chậu. Chỉ gieo và tưới theo hàng mới đi qua nhánh này. Nhận quà đúng giờ cộng một ca, không tự nhận khi xem. Số ca ảnh hưởng trực tiếp hoặc qua bố mẹ tới 13 loài, gồm các mã 13, 14, 15, 18, 19, 21, 25, 27, 28, 29, 30, 31 và 32. Giữ tiến độ và trứng đã trả sao.
- **Thức ăn cá.** Mở bể ở chế độ ngắm. Chọn **Cho ăn**, xem chi phí, rồi chạm nước. Muốn rải nhiều viên, bật thêm **Rải đàn**. Mật cần bật riêng. Kết thúc lượt thì bể trở lại chế độ ngắm. Hết phần vườn thì người chơi tự chọn đổi sang cám.
- **Đảo Pet.** Cột trái cuộn riêng. Đồng hồ ca làm và chuyến đi nằm cùng chân dung. Hồ sơ chia thành Chăm sóc, Gắn bó và Kỹ năng. Thẻ thám hiểm tách thời lượng và từng món quà. Trên màn hình ngang thấp, hồ sơ có nút về riêng để dành chỗ cho mô hình.
- **Ghé thăm.** Dùng một ảnh chụp trạng thái tại thời điểm vào thăm. Ẩn Pet còn đi xa, hiện công việc, màu thừa hưởng, ánh kim và phụ kiện đủ điều kiện. Không gửi tên riêng của Pet, chỉ số thân thiết hay số dư. Mở lại lượt thăm để lấy thay đổi mới.
- **Tầng mây.** Tầng 3, 4 và 5 tặng lần lượt 2, 3 và 4 hạt hiếm khi bấm nhận, kể cả vườn cũ. Vào **Chọn giống → Hạt hiếm** để nhận quà và đổi 3 cà rốt, 2 dâu tây hoặc 1 bí vàng lấy 1 hạt. Giới hạn tương ứng 1, 2 hoặc 3 lượt mỗi ngày, làm mới lúc 0 giờ Việt Nam.
- **Dựng cảnh.** Dùng lại nền và mô hình khi chọn Pet, trì hoãn nâng chi tiết đến lúc rảnh. Máy yếu ưu tiên Pet đang chăm, giữ các Pet khác ở cột trái. Khi xoay bếp, tạm giảm độ phân giải cảnh, hoãn dựng kệ mới, giữ nguyên độ nét nút bấm. Chỉnh ánh sáng, nhịp chuyển động, vòng chọn và ánh nắng trong nước. Tôn trọng tùy chọn giảm chuyển động.

### Cách kiểm tra lại

Chạy `npm run verify`, `node --test tests/ranked.test.mjs` và `node scripts/measure-map.mjs` với dữ liệu cục bộ. Kiểm tra dọc 320 × 568, ngang 568 × 320 và 844 × 390. Mở liên kết có mã phòng, tải lại, kiểm tra mã và thử vào chế độ chơi trên máy.

Lần kéo camera bếp 40 bước trên Chromium dựng hình bằng CPU ở 568 × 320 cho trung vị khoảng cách khung hình 36 → 27 ms và phân vị 95 là 93 → 73 ms. Đây là một lần so sánh cục bộ. Thời gian đến khung hình đầu khi chọn Pet và FPS liên tục là hai chỉ số riêng. SwiftShader dao động theo tải máy, cần đo thêm trên điện thoại thật.

## Chọn Pet, thám hiểm và hiệu suất sau `0c1a8f1`

- **Đảo Pet.** Chọn từ cột trái, chạm lại để bỏ chọn. Kéo để xoay và chụm hai ngón để thu phóng. Chạm nền hoặc Pet đang chạy không đổi lựa chọn. Các nút hoạt động và vật phẩm trong trò khám phá vẫn nhận chạm.
- **Phẩm Pet.** Chia theo điểm vườn gốc trong bảng trứng, trước khi tăng độ khó. Thường dưới 6 ô, Hiếm từ 6, Sử thi từ 24, Huyền thoại từ 72, Thần thoại từ 150. Xếp từ cao xuống thấp. Cùng phẩm thì so bậc, cấp và mã loài. Đây là cách trình bày, không thay đổi giá ấp hay thứ tự chỗ ở đã lưu. Trứng chưa nở chỉ hiện tên theo màu và điều kiện ấp. Sổ khám phá cũng giữ bí mật ngoại hình.
- **Thám hiểm.** Chọn Pet bên trái để xem cấp, điểm đến, thời gian và quà theo Pet. Pet đi xa vắng mặt trên đảo. Chạm đồng hồ ở cột trái để xem chuyến đi. Nhận quà để Pet trở về. Mỗi lúc một chuyến.
- **Vườn.** Gieo giống thường miễn phí. Chọn **Cách nhận** để xem nguồn hạt hiếm và đến thám hiểm hoặc bến tàu. Màn gieo cho biết số chậu đủ hạt, mỗi chậu Dâu tinh tú cần 1, Sen nguyệt cần 2, Quả phượng cần 3. Giữ giới hạn 3–12 chậu mỗi tầng. Đã bỏ lớp phủ màu theo tầng. Xưởng hiện sức chứa, thu gọn danh sách và đánh dấu nguyên liệu cho đơn ghim.
- **Bể cá.** Chọn **Ngắm cá** để gọi cá mà không thả thức ăn. Chọn **Cho ăn** để bật lại. Chạm cá xem tên, cấp, phẩm và biến thể ánh kim nếu có. Ẩn giao diện cũng khóa thả thức ăn.
- **Sảnh và thời trang.** Kho súng và xếp hạng ở mục Thêm. Trên điện thoại dọc, tăng chỗ cho ảnh và giá của từng bộ. Hồ sơ có nút phóng lớn Pet. Luyện tập Pixel hiện lần lượt hướng dẫn ngắm và tích đạn.
- **Dựng cảnh.** Trên cấu hình thấp, đổi Pet dùng lại mô hình. Khi thiếu WebGL, bếp và bể giữ màu lẫn độ sâu của cảnh tĩnh, dựng lại khi đổi góc, kích thước hoặc bố trí. Bếp loại bớt quầy ngoài khung ở đường CPU, giới hạn số khung chờ GPU. Cá ở xa dùng lưới gọn và đuôi uốn riêng. Nhịp mục tiêu khi thao tác là 60 FPS, có giảm tải khi trễ khung. Bếp một người khi đứng yên ưu tiên tiết kiệm pin ở 30 FPS.
- **Kiểm tra bổ sung tại máy phát triển.** So sánh từng điểm ảnh của 60 khung với đường dựng không dùng bộ đệm, gồm cả thay góc, vật che và đổi kích thước. Đã kiểm tra 30 loài cá với hai cá thể cùng hình dáng, mỗi con có tư thế độc lập. Các bài này kiểm tra tính đúng của mô hình và bộ đệm. Cần đo FPS và nhiệt độ trên điện thoại thật.

## Sổ khám phá và rà soát giao diện sau `2f7b799`

### Chơi thử từ đầu

- Khi vào sảnh lần đầu, chọn **Pet**, **Cây** hoặc **Đảo** trong **Sổ khám phá**. Có thể đến khu vực tương ứng, xem hướng dẫn hoặc vào sảnh ngay. Lời mời vào phòng được ưu tiên. Để xem lại, mở **Nhiệm vụ → Sổ khám phá**.
- Khi **cấp tài khoản**, **cấp Chibi** hoặc **cấp vườn** đạt 2, 3, 4, sổ mở trang tương ứng. Chỉ cần một trong ba đạt mốc. Nếu vừa vượt nhiều mốc, sổ mở trang cao nhất, có nút xem lại. Sổ đợi về sảnh để tránh ngắt ván chơi, thao tác chăm Pet và hộp nhận thưởng.
- Mở trang chỉ cho xem hình và điều kiện. Ví dụ để ấp Rồng sương cần hái 6 chậu, có Bé Mochi và Mèo cam cùng đạt cấp 2, có 2 sao và tổ trống. Sau khi đón Rồng sương sẽ mở Đài Sao nếu đây là cư dân đầu tiên. Khi Pet lên cấp, bảng thưởng cũng cho biết kỹ năng cấp sau hoặc tên kỹ năng thức tỉnh.
- Trang đầu dùng lại ba tệp WebP tổng cộng khoảng 120 KiB khi chưa có bộ nhớ đệm. Sổ dùng ảnh trong game và không tạo thêm cảnh 3D. Không ghi dữ liệu xem trước vào tiến độ hoặc máy chủ.

| Trang | Mốc tài khoản | Hoặc số nhiệm vụ Chibi | Hoặc số chậu đã hái | Pet | Cây | Đảo |
| --- | ---: | ---: | ---: | --- | --- | --- |
| 1 | 1 | 0 | 0 | Rồng sương | Dâu tinh tú | Đài Sao |
| 2 | 2 | 3 | 6 | Cá heo hồng khổng lồ | Đào tiên | Đầm Vỏ Ốc |
| 3 | 3 | 6 | 25 | Kỳ Lân Ngọc Diệp | Sen nguyệt | Đồi Cỏ May |
| 4 | 4 | 10 | 75 | Linh Miêu Nhật Thực | Quả phượng | Nhà Lá Thu |

### Mục tiêu trên đảo bị lệch khi chạm

Ở 844 × 390, chạm chính giữa vỏ ốc thứ ba và ngôi sao thứ hai ở bên phải từng bị hụt. Vị trí theo camera nằm trong `transform` của nút. Thu nhỏ nút còn 96% khi nhấn cũng làm dịch vị trí theo chiều ngang khoảng 25 px tại x = 629, lớn hơn bán kính nút 23 px. Đã bỏ dịch chuyển và thu nhỏ riêng cho mục tiêu trên đảo, dùng viền sáng khi bấm. Kiểm thử giao diện so sánh vị trí trước và trong lúc nhấn.

Đã hoàn thành Bắt bướm, Mò ngọc, Tìm mật và Nối sao bằng hồ sơ thử mở 32 Pet. Mỗi hoạt động trả 2 sao và 3 điểm thân thiết trong lượt có thưởng. Ở Đầm Vỏ Ốc, Pet vẫn có thể đứng trước hình vỏ ốc. Nên ưu tiên vẽ vật cần tìm phía trên Pet trong lúc chơi.

### Nhận xét khi chơi và điểm cần ưu tiên

| Khu vực | Nhận xét | Hướng xử lý |
| --- | --- | --- |
| Vào game, sảnh và nhiệm vụ | Có lối tắt chậu chín và cá đói. Người mới phải nhớ vị trí của nhiều nút. Sổ mới đưa ra mục tiêu cụ thể ngay khi vào game. | Ưu tiên chỉ dẫn một bước gần nhất. Kiểm tra tỉ lệ vào đảo và gieo cây lần đầu trước khi thêm chỉ dẫn thường trực. |
| Đảo Pet | Bốn đảo khác nhau về địa hình, hoạt động và sản phẩm. Đồi Cỏ May bắt bướm, Đầm Vỏ Ốc mò ngọc, Nhà Lá Thu tìm mật, Đài Sao nối sao. Khi mở bảng chăm ở 568 × 320, một phần sân bị che. | Dùng dải chân dung để chọn Pet bị khuất hoặc thu gọn bảng. Cân nhắc tự dịch camera khi chọn Pet sát mép phải. |
| Hồ sơ và tiến hóa | Có thể so các cấp, xem phụ kiện và kỹ năng. Khung hình ngang rất ngắn làm Pet thu nhỏ, phải cuộn nhiều để thấy thao tác bên dưới. | Nên cho phóng to riêng mẫu Pet. Giữ tên, cấp và nút chăm ở cùng tầm nhìn. |
| Vườn, Xưởng, giao hàng | Vuốt dọc đổi tầng và vuốt ngang qua chậu tiết kiệm thao tác. Thu nhanh có kiểm tra sức chứa. Danh sách xay kéo dài ở màn ngang khi đủ giống. | Ưu tiên nguyên liệu cho đơn ghim, hiển thị sản lượng và chỗ trống ngay trước lúc thu nhiều chậu. |
| Nuôi cá | Cá có hình riêng và bộ lọc. Chạm nước thả thức ăn khi còn khẩu phần. Vệt bẩn và thao tác chụm cần phân biệt với cú chạm. | Nên cho bật khóa cho ăn khi chỉ muốn xem bể. Ưu tiên cảnh báo cá yếu hơn báo có quà. |
| Thời trang và máy ảnh | Có thể thử cả bộ, xem giá và so sánh. Trước khi sửa, ở 390 × 844, mép dưới hộp thoại cắt qua nút chụp. | Đã cân lại khung xem, xếp 3 cột khi ngang thấp, tăng vùng chạm. Thử xuất PNG được 1800 × 2250. |
| Đấu súng và mê cung | Bảng chọn có hình riêng cho 8 bản đồ súng và 12 mê cung. Khi luyện bắn trên màn hẹp, dòng hướng dẫn và dòng đếm ngược cùng nằm gần tâm ngắm. | Nên lần lượt hiển thị hai thông tin. Đo trễ lúc kéo và nhả bắn trên máy thật. |
| Bom Hoa, Caro, Tiến Lên và bida | Một số nút trong chọn bản đồ Bom Hoa chỉ cao 30 px, chọn luật Caro 37 px. Các lá bài trên tay rộng khoảng 37 px ở 320 × 568. | Đã nâng các nút trên và nút chat ở bàn chơi lên ít nhất 40 px. Đã tăng bề rộng lá bài trên tay ở màn dọc nhỏ. Đo tiếp độ chính xác khi kéo cơ trên màn thấp. |
| Bếp và tìm màu | Bếp có nhiều mô hình và chữ nhỏ cùng lúc. Khi tốc độ vẽ thấp, thao tác đổi góc nhìn khó hơn. Trò tìm màu dễ hiểu, thời gian đếm ngược ngắn. | Ưu tiên bếp khi tối ưu máy yếu. Với tìm màu, kiểm tra độ phân biệt màu ở độ sáng màn hình thấp. |

### Hiệu suất

Chromium, chế độ đồ họa Thấp, tắt WebGL để thử đường dựng dự phòng bằng CPU trên máy ảo. Dữ liệu giả trên máy, mỗi cảnh lấy mẫu khoảng 4,5 giây sau khi chờ 1,35 giây. Đếm số lần gọi `present` từ cảnh đang chơi. 95% số khoảng cách thời gian giữa hai lần vẽ liên tiếp nằm ở mức P95 hoặc thấp hơn. Mẫu ngắn có thể dao động theo tải máy.

| Cảnh | Kích thước | Lần vẽ | FPS trung bình | P95 |
| --- | --- | ---: | ---: | ---: |
| Bể 8 cá | 390 × 844 | 43 | 9,6 | 232 ms |
| Đồi Cỏ May, 7 Pet | 390 × 844 | 41 | 9,1 | 222 ms |
| Mở bảng chăm Pet | 390 × 844 | 37 | 8,2 | 264 ms |
| Bếp, góc thứ nhất | 568 × 320 | 29 | 5,9 | 426 ms |
| Luyện đấu súng Pixel | 568 × 320 | 108 | 23,8 | 116 ms |

- Khi mở sổ cá, bể nền ngừng gửi khung trong khoảng đo. Đường dự phòng CPU chủ động giãn nhịp ở Đảo Pet (100 ms) và bể (80 ms). Tăng giới hạn FPS đơn thuần không xử lý được các khoảng khựng dài. Nên đo phần dựng vật thể, tải mẫu, đổi góc nhìn và chi phí vẽ khi đứng yên riêng.
- Đã xem các màn hình dọc 320 × 568, 390 × 844 và ngang 568 × 320. Sổ đầu còn được kiểm ở 844 × 390 và 1366 × 768. Đã thử lối vào, đổi thẻ, quay lại hướng dẫn, mở từ Nhiệm vụ và chuyển đến vườn.
- Chưa đo nhiệt độ hoặc FPS liên tục 20–30 phút trên điện thoại Android và iPhone thật. Chưa kiểm thử tải nhiều phòng trực tuyến, chưa chơi trọn từng bản đồ chiến đấu.

## Tiếp nối bản `fd46566` · 21/12/2026

### Luật và thao tác

- Mỗi lần hái chỉ lấy chậu còn đủ chỗ cho toàn bộ sản lượng. Thu nhanh cần ít nhất 6 chậu như vậy, ưu tiên chậu ít sản lượng nếu kho chật. Hành trình dùng chung điều kiện với mở tầng. Lối tắt việc Pet ưu tiên quà đã xong, rồi đến Pet có nguyên liệu.
- Khi cá yếu, sảnh hiện thời hạn gần nhất trước thông báo trứng. Mở bể sẽ chọn con cần cứu trước. Ngọc dừng tích khi nước dưới 70%. Mốc nhắc nhận là 90% của 720 ngọc. Phần thưởng giữ nguyên.
- Độ bẩn quyết định số vệt. Trường `patches` chỉ lưu vị trí vệt còn lại khi khác mặc định. Lệnh lau mới gửi chỉ số vệt. Máy chủ đối chiếu cả chỉ số và độ bẩn, vẫn nhận lệnh cũ. Không cần đổi cơ sở dữ liệu.
- Đạn nảy một lần trên tường hoặc biên, kể cả ở góc. Đạn chạm đất hay trúng người vẫn kết thúc ngay. Đơn bếp khác kiểu hoặc kích cỡ nhận tối đa 4 sao. Giữ nguyên luật thức ăn thiếu nguyên liệu, sống hoặc cháy.

### Kiểm tra lại

- Dùng `npm run verify` để chạy toàn bộ tệp kiểm thử, đóng gói web, kiểm tra giao diện và thử đóng gói Worker. Vùng chạm đăng nhập cần cao ít nhất 40 px ở hai chiều màn hình 320 × 568. Với ô Ghi nhớ, tính cả nhãn.
- Thử 6 chậu cà rốt nghiên cứu cấp 3 cho 12 củ. Kho trống 10 hoặc 11 ô phải giữ nguyên cả 6, trống 12 ô phải nhận đủ. Với bể cấp 4 và độ bẩn 8, lau trái rồi mở lại phải còn vệt phải ở mức sạch 80%. Thử tiếp theo thứ tự ngược lại.
- Đảo chỉ chuẩn bị thêm một Pet gần vị trí đã chọn khi trình duyệt rảnh. Trên máy yếu, giữ chỗ cho thao tác người chơi trong hàng đợi GPU. Bể chỉ dựng thêm cá khi thực sự vẽ khung. Khi đo bằng `node scripts/measure-map.mjs --full`, ghi riêng lần chọn Pet đầu, các lượt sau và lúc mở lạnh. Kiểm tra trên thiết bị thật trước khi kết luận về FPS.

## Bản web sau `bea592c` · 21/12/2026

### Bàn giao

- Màn hình chờ dùng `art/loading-island.webp` (768 × 768, 67 KiB). Giữ tệp nguồn Blender 5.3.1 trong `art-source`. Khi có phiên ghi nhớ, chỉ tạo biểu mẫu đăng nhập nếu không khôi phục được. Thanh tiến trình đánh dấu các bước nạp mã, xác minh, nạp sảnh và khởi tạo sảnh.
- Kéo xuống để xem tầng cao hơn, kéo lên để xem tầng thấp hơn. Vuốt ngang vẫn chăm cây theo hàng. Mở kho từ Xưởng. Hành trình tách điều kiện hái đủ chậu và nhiệm vụ phụ, phân biệt chọn một với cần cả hai.
- Khi ghé thăm, Vườn xếp ba chậu trên mỗi bệ. Đảo Pet dùng camera để thu phóng và kéo. Giữ nền kín khung trong lúc chờ vẽ. Chỉ cập nhật góc nhìn tối đa một lần mỗi khung khi kéo. Tái sử dụng cảnh nền nếu còn đủ vùng ảnh, bỏ qua phép tính khoảng cách chi tiết giữa các Pet ở xa nhau.
- Lau ngay vệt đục trên kính, kéo ít nhất 28 px trong vệt. Hủy thao tác hoặc dùng hai ngón sẽ không tính. Khi phóng to, bắt đầu ngoài vệt để kéo cảnh. Dùng phím mũi tên khi kính có tiêu điểm. Hoàn tất vệt cuối mới tính một lượt nhiệm vụ.
- Bữa đầu của cá khởi đầu có vệt hướng dẫn. Sau đó `feed` kèm `filtered` tính ba phần cá ăn cho một đơn vị bẩn. `silt` lưu phần lẻ, `wiped` đánh dấu đã học. `wipe` kiểm tra mức bẩn trước khi trừ một vệt theo cấp bể. Máy chủ vẫn phát lại được các lệnh cũ.

### Kiểm tra bản đồ và Pet

Đo bằng `node scripts/measure-map.mjs --full` trên Chromium, SwiftShader, đồ họa Thấp. Hồ sơ giả có 60 chậu, 32 Pet đã mở và 20 cá. Mỗi cột là một lượt trên máy ảo dùng chung. Nội dung tab xuất hiện khi trình duyệt đổi cây DOM. Lần vẽ đầu tính đến khi gửi khung 3D của cảnh, có thể muộn hơn lúc thấy ảnh chờ.

| Thao tác | Trước | Sau |
| --- | ---: | ---: |
| Đổi 5 tab vườn, trung vị đến khi thay nội dung | 164 ms | 108 ms |
| Vào đảo, lần vẽ đầu | 4.791 ms | 7.998 ms |
| Đổi Pet 5 lần, trung vị đến lần vẽ tiếp theo | 140 ms | 219 ms |
| Bể cá, lần vẽ đầu | 1.930 ms | 553 ms |

Thời gian vào đảo và đổi Pet còn cao. Mẫu đảo đầu chỉ có 2 khung ở lượt trước, mẫu chăm Pet sau chỉ có 6 khung. Chưa đủ dữ liệu để kết luận thay đổi FPS trên điện thoại. Khi thử trên máy thật, đo riêng lần mở lạnh và lần quay lại, cùng mức đồ họa. Kiểm tra thu nhỏ từ 1× đến mức thấp nhất, kéo lệch khi phóng to, xoay máy và mở chăm từng Pet. Trên máy chậm ưu tiên xem thời gian dựng địa hình và tải mẫu Pet ban đầu.

Kiểm tra bố cục Chromium và WebKit ở 320 × 568 và 568 × 320 với dữ liệu giả. Tài khoản đã nhớ, thao tác hai ngón, vuốt hai chiều, hủy vuốt và ghi nhận nhiệm vụ có kiểm thử riêng.

## Bản web sau `fb7d7d9` · 20/12/2026

### Bàn giao

- Vườn giữ các chậu khi đổi tab, ẩn Pet và thẻ trợ thủ. Tưới từng chậu hoặc vuốt theo hàng. Thu nhanh cần ít nhất 6 chậu hái được, có tính phần thưởng và chỗ còn lại. Hành trình nêu rõ mốc thiếu, dẫn đến đúng nơi thực hiện. Ghé thăm đã chuyển về sảnh.
- Sổ Pet, Cây trồng và Công trình mở theo khu. Vườn ấp dùng thẻ, ưu tiên trứng đã đủ điều kiện. Nút bốn góc thu gọn giao diện ở vườn, bản đồ và từng đảo. Dùng Fullscreen API khi có hỗ trợ. Thoát bằng chính nút này. Chat phòng và sảnh có nút, bản nháp và số tin riêng.
- Thành tựu 18–20 dùng số giống đã nâng cấp, ca làm và loài cá đã gặp. Giữ số thứ tự nhiệm vụ cũ. Tăng chi phí các bậc cao của giống cây, Pet, đảo và cá. Xem các hàm tính giá trong `public/farm.js` và `public/aquarium.js`.
- Thêm 10 loài cá với ID 20–29. Dựng lại ảnh sổ bằng `node scripts/fish-atlas.mjs`. Rải đàn dùng một sự kiện `feed` cho từng con chạm viên cám. Viên bị lỡ không tốn cám. Chỉ ghi `clean` sau khi lau hết rêu. Lệnh cũ `school` vẫn hỗ trợ phát lại nhật ký.
- Bữa cách nhau 5 phút. Lần mở bể đầu tiên ghi `watch` để khởi động đồng hồ cho cá cũ. Đọc hồ sơ và ghé thăm không kích hoạt đồng hồ. Từng con có 6 giờ kiếm ngọc sau khi ăn nếu nước sạch từ 70%. Sau đó yếu dần và mất khi nhịn đủ 48 giờ. Đồng hồ tạm dừng trong bể phụ hoặc khi đi lặn. Nếu bể chính không còn cá bơi, tặng 1 cá hề cấp đầu với mã cá thể mới.
- `tide.at` lưu mốc quyết toán. `tide.bank` giữ phần ngọc chưa nhận theo đơn vị 1/36.000.000 ngọc. Khi cá được cho ăn, nâng cấp hoặc chuyển bể, chốt thu nhập theo trạng thái cũ trước khi áp dụng thay đổi. `income` chuyển số nguyên vào ví. Worker tính lại theo cùng nhật ký. Không thay đổi lược đồ D1.
- Chạy `npm run verify` và `npm run test:all`. Kiểm tra riêng vòng đời và chống nhận trùng bằng `node --test tests/reef-life.test.mjs`. Đo bố cục đông Pet và cá bằng `node scripts/measure-map.mjs --full` với dữ liệu giả. Trước khi kết luận về FPS, cần đo trên điện thoại thật.

Các mục cũ bên dưới ghi lại trạng thái ở lần bàn giao tương ứng.

## Bản web sau `0b1ae9d` · 20/12/2026

Trong dự án, **Pet** bao gồm Nông trại, Nuôi cá và Đảo Pet. Cả ba khu dùng cùng danh sách loài đã nở, cấp, độ thân thiết, bậc và trạng thái bận. Khi trợ thủ đi làm hoặc thám hiểm, một Pet rảnh sẽ tạm thay cho đến khi bạn nhận quà. Có thể chọn lại trợ thủ trong **Nuôi cá → Đàn cá** hoặc ở vườn.

### Thêm ba loài, giữ nguyên ID và trứng cũ

| Pet | Đảo | Bố mẹ | Mốc thu hoạch | Thử thách tích lũy | Thời gian ấp |
| --- | --- | --- | --- | --- | --- |
| Kỳ Lân Ngọc Diệp | Đồi Cỏ May | Hươu Thần Rừng và Bướm Tiên Cầu Vồng cấp 8 | 150 | 16 đơn, 12 việc trên đảo, 1 Pet thức tỉnh | 13 phút |
| Long Ngư San Hô | Đầm Vỏ Ốc | Hải Long Ngọc Bích và Kỳ Giông Anh Đào cấp 9 | 195 | 14 chuyến thám hiểm, 20 việc trên đảo, 2 Pet thức tỉnh | 16 phút |
| Linh Miêu Nhật Thực | Nhà Lá Thu | Hồ Ly Cửu Vĩ và Cú Bạc Ngân Hà cấp 10 | 240 | 18 chuyến thám hiểm, 24 đơn, 25 việc trên đảo, 3 Pet thức tỉnh | 20 phút |

- **Vườn ấp** tăng yêu cầu cho 12 loài cũ và thêm 3 loài mới. Sổ Pet hiển thị các mốc đã đạt, kể cả khi chưa mở trứng. Chi phí chỉ trừ lúc bắt đầu ấp.
- **Nâng bậc** thêm bậc Thần thoại cho 32 loài. Mỗi loài có một tổ hợp riêng gồm loại cá được hỗ trợ, phần thưởng mỗi bữa, cây khoái khẩu, quà thu hoạch và điều kiện huấn luyện. Bậc cuối yêu cầu cấp 10, thức tỉnh, 75 điểm thân thiết, 55 sao, 80 phần ăn và thử thách của loài. Chọn **Hồ sơ → Nâng bậc** để xem chi tiết.
- **Đồ họa** dùng Blender 5.3.1 qua Python 3.13 để tạo 16 bề mặt từ 8 hình cơ sở, mỗi hình có hai mức chi tiết. Mã nguồn trong [mythic_pets.py](scripts/mythic_pets.py). [mythic-pets.js](public/mythic-pets.js) lắp các khớp, tạo chuyển động, chớp mắt và phản ứng. Số tia sáng và nhịp lóe thay đổi theo bậc. Cấu hình thấp dùng ít hạt hơn. Ba loài mới có âm thanh riêng.
- **Thu nhanh** mở ở 9 chậu kể cả chậu mở rộng, hoặc sớm hơn với trợ thủ cấp 5. Một lần bấm thu cây chín ở mọi tầng tới khi đầy kho.
- **Đảo Pet** mở ở trạng thái chưa đánh dấu. Chạm lại để thu bảng chăm sóc và bỏ vòng sáng. Kéo ngang ở 1× để xoay camera. Khi phóng to, kéo để di chuyển. Dùng **3D** để mở các nút xoay, zoom, chụp ảnh. Bấm số × để trở về góc ban đầu. Bể cá giữ góc nhìn cố định và thu gọn nút zoom.
- **Nuôi cá** cho mở sổ ngay khi cá đang ăn. Bữa ăn chỉ ghi một lần. Dời trang trí miễn phí và kiểm tra món ở vị trí gốc trước khi di chuyển, nâng cấp hay bán.
- **Đồng bộ** dùng thời điểm hoạt động trong ba khu để kiểm tra nhật ký từng máy. Đổi tên ở máy khác không làm mất quyền ghi bữa ăn trước đó. Giữ kiểm tra số thứ tự, thời gian và số dư. Không thay đổi cấu trúc D1.
- **Nhớ đăng nhập** cần người chơi chọn trên máy riêng. Thiết bị chỉ lưu phiên có hạn 7 ngày, được mã hóa bằng khóa trình duyệt không xuất được. Mỗi lần mở lại đều kiểm tra phiên với máy chủ. Đăng xuất xóa phiên trên thiết bị.
- **Tìm màu** giảm dần thời gian và độ chênh màu. Từ ải 15 cần tìm đúng 2 bảng liên tiếp, từ ải 30 cần 3 bảng. Các bảng dùng chung một đồng hồ và chỉ thưởng một lần khi hoàn thành ải. Sai một lần mất tim và bị trừ thời gian. Chế độ tương phản vẫn giữ mức chênh màu lớn hơn.

### Đảo, vườn và bể cá

- Đồi Cỏ May mở sẵn. Ba đảo tiếp theo mở theo loài Pet ấp được. Bản đồ có bậc I đến IV và lối vào Vườn ấp từ đảo khóa. Khi thăm bạn và chụp đảo chỉ hiện Pet cùng cảnh vật. Đã bỏ nhân vật, Vẫy tay, Nhảy và dữ liệu cử chỉ khỏi phòng.
- Đảo cấp 4 cần 4 cư dân, 8 ca đã hoàn thành và 45 sao. Đảo cấp 5 cần 5 cư dân, 20 ca và 90 sao. Số ca tính chung cho tài khoản. Cấp 4 giảm 20% thời gian ca mới. Cấp 5 thưởng thêm 6 phần ăn ở Đồi Cỏ May, 2 hạt hiếm ở Đầm Vỏ Ốc, 3 sao ở Nhà Lá Thu hoặc 2 sao và 1 hạt hiếm ở Đài Sao.
- Chạm chậu trống để chọn giống. Vuốt ngang hoặc dùng Gieo hết chỉ chọn một lần. Mũi tên lên và vuốt lên đều đi đến tầng cao hơn. Giao hàng, Hành trình và Nhiệm vụ tách điều kiện, mốc hoàn thành và nút nhận quà.
- Vườn có 4 cấp tại 0, 6, 25 và 75 lượt hái. Trên mỗi tầng, chạm tên tầng để mở hàng 2 đến 4 bằng sao, tối đa 12 chậu mỗi tầng và 60 chậu cả vườn. Hàng mở rộng cũ, thứ tự mua, cây và nâng cấp chậu giữ nguyên. Nút bên phải tên tầng chuyển hàng, ví dụ 4/4 là chậu 10 đến 12.
- Bể có 20 loài sau khi thêm Kỳ lân băng, Sư tử hỏa san, Cá kiếm ánh trăng, Hải vương ngọc và Thiên long tinh tú. Blender 5.3.1 dựng lại hình khối ở hai mức chi tiết qua [reef.py](scripts/reef.py). Sổ cá dùng ảnh kết xuất từ mô hình. Mỗi loài có kỹ năng thức tỉnh và hiệu ứng sáng theo bậc.
- Cám miễn phí hồi một phần sau mỗi 3 phút tới giới hạn theo cấp bể. Gói 5 phần tốn 10 ngọc. Nhiệm vụ cho ăn, dọn bể và lặn về thưởng 3, 2 và 4 phần, làm mới lúc 0 giờ Việt Nam. Cám mua và quà không chiếm chỗ của phần tự hồi. Rải đàn giới hạn theo số phần thực có, số cá đang đói và bộ lọc.

### Trò chuyện và nhân vật

- Tin của mình ở bên phải. Khi đọc lại, tin mới giữ nguyên vị trí cuộn. Vùng chat co theo bàn phím. Lời mời hiện thành từng popup, kể cả khi người nhận đang mở bảng khác.
- Chạm biểu tượng gà cạnh ô nhập để xem 12 sticker động vật mới. Theo dõi điều kiện từng mẫu trong [sticker-book.js](public/sticker-book.js). Chat và Ảnh nhóm dùng chung hình vector. Máy chủ kiểm tra điều kiện theo hồ sơ của người gửi. Bốn biểu cảm cơ bản vẫn có sẵn.
- Bỏ Cỡ và Vóc dáng. Hồ sơ cũ, nhân vật mới và bộ yêu thích dùng chung tỉ lệ gốc, giữ cấp và trang phục.
- Bộ kiểm tra mặc định còn 147 trong số 294 bài. Chạy đầy đủ khi cần với `npm run test:all`. Kiểm tra giao diện dọc và ngang vẫn nằm trong `npm run verify`.

### Kiểm tra hiệu suất trên máy phát triển

Chạy `node scripts/measure-map.mjs` với Chromium, SwiftShader và chế độ Nhanh. Các số dưới đây là từng lượt đo với dữ liệu giả ở bước tối ưu vùng vẽ, trước khi thêm 5 loài cá và thay giao diện chat. Kết quả dao động lớn. “Lần vẽ đầu” tính tới khi gửi khung vẽ, có thể trước khi tải đủ cảnh. Tác vụ liên quan đến GPU vật lý, nhiệt độ và pin cần đo riêng trên điện thoại.

| Tình huống | Trước, tại 0b1ae9d | Sau khi tối ưu vùng vẽ |
| --- | --- | --- |
| Đảo 7 Pet, từ bấm đến lần vẽ đầu | 5.185 ms | 3.793 ms |
| Đảo 7 Pet, tốc độ vẽ trong khoảng lấy mẫu | 3,8 FPS | 13,9 FPS |
| Đổi Pet 5 lần, trung vị tới khung trình duyệt tiếp theo | 78 ms | 60 ms |
| Đổi Pet, tốc độ vẽ trong khoảng lấy mẫu | 17,9 FPS | 9,1 FPS |
| Bể 20 cá, từ bấm tới lần vẽ đầu | 1.327 ms | 683 ms |
| Bể 20 cá, tốc độ vẽ trong khoảng lấy mẫu | 12,6 FPS | 13,9 FPS |

Vẫn thấy khựng trong mô phỏng, nhất là khi chuyển tab vườn (136–984 ms tới khung tiếp theo). Vườn ghi cả lần vẽ tĩnh đầu tiên từ bản này. Mẫu hoạt ảnh vườn quá ít để kết luận về FPS. Khi đi từ đảo sang bể rồi trở về, kiểm tra WebGL cho thấy cả ba lần dùng cùng một canvas và ngữ cảnh vẫn hoạt động. Bộ nhớ đệm chỉ giữ tối đa một vùng vẽ đã tháo trong 12 giây.

## Lưu trữ bản đánh giá 3.4.0 trước đợt nâng cấp


Map và Pet gồm **Nông trại, Đảo Pet và Nuôi cá**. Đợt rà soát này bắt đầu từ `f100ec6`. Các phép thử dùng dữ liệu giả trên máy phát triển.

## Kết quả đáng chú ý

Thao tác lặp lại trong một khu đã nhanh hơn lần mở đầu. Ở lượt đo bên dưới, cả năm lần đổi tab vườn và năm lần chọn Pet đều đạt mục tiêu phản hồi. **Lần tải đầu vẫn có thể khựng.** Giao diện vườn và hình đại diện tạm xuất hiện trước khi mô hình 3D hoạt động.

| Khu vực | Phản hồi nút | Nội dung hoặc lần vẽ đầu | FPS khi đã mở | 95% khoảng cách giữa các lần vẽ |
| --- | ---: | ---: | ---: | ---: |
| Mở Nông trại ở 844 × 390 | 51 ms | Pet trong vườn 2.294 ms | 54,4 | ≤ 33 ms |
| Đổi 5 tab trong vườn | 8–47 ms | Thay nội dung sau 22–74 ms | — | — |
| Vào đảo 7 Pet ở 360 × 740 | 48 ms | 1.359 ms | 34,4 | ≤ 51 ms |
| Đổi Pet 5 lần | 11–27 ms | Khung kế tiếp sau 11–27 ms | 57,9 | ≤ 27 ms |
| Bể 20 cá ở 568 × 320 | 5 ms | 221 ms | 59,4 | ≤ 20 ms |
| Sổ cá, cửa hàng, bố trí | 9–44 ms | — | — | — |

### Cách đọc số đo

- Chạy `node scripts/measure-map.mjs` từ thư mục gốc sau khi cài phụ thuộc. Chromium dùng WebGL qua SwiftShader và chế độ đồ họa nhanh. Máy chủ chỉ nghe trên loopback, SQLite chạy trong RAM và các yêu cầu ra ngoài bị chặn.
- Thời gian phản hồi tính từ sự kiện `click` đến callback khung hình tiếp theo. Thời gian thay nội dung đo lúc các phần tử trang thay đổi. Cột lần vẽ đầu dùng lần báo vẽ của canvas tương ứng. Các mốc này không đo độ trễ cảm ứng vật lý, thời gian màn hình thực sự hiển thị điểm ảnh hay thời điểm mọi mô hình đạt đủ chi tiết.
- Mỗi cảnh được lấy mẫu trong 3,2 giây sau 0,8 giây ổn định. FPS tính theo lần gửi vẽ, không phải số lần trình duyệt gọi hàm hoạt ảnh. Số liệu trên thuộc một lượt đo trong đợt sửa, trước khi bổ sung tải mô-đun ngay khi đặt tay lên nút. Các lần đo khác cho thấy thời gian khởi động và FPS dao động mạnh khi thay đổi kích thước màn hình và tải máy. Có lần mở vườn vượt 1 giây mới có khung phản hồi.
- Chưa thể xác nhận 30 FPS trên điện thoại yếu hay 60 FPS trên điện thoại mạnh. Nên đo riêng máy Android thật sau khi mở lạnh, xoay ngang dọc, chuyển nhiều khu liên tục và sau 10 phút chơi. Theo dõi cả khoảng cách khung hình và mức tiêu thụ bộ nhớ.

## Rà soát theo thao tác

| Phần chơi | Phát hiện và cách xử lý |
| --- | --- |
| Vườn | Bảng lệnh có thể che Pet khi xoay ngang, số cây chín sát mép bị cắt. Đã tách vùng Pet, đặt số lượng trong nút tầng và kiểm tra khung của Pet ở cả hai chiều. |
| Nhiệm vụ | Pet đã đạt cấp 10 thiếu hành động ăn. Cho ăn nhẹ dùng một phần, tăng thân thiết, cách nhau 30 giây và tính vào nhiệm vụ. Cá đã ăn chuyển sang bể phụ vẫn tính vào mốc đầu. |
| Đảo Pet | Đổi Pet liên tục có thể tạo nhiều lượt dựng. Chỉ cập nhật lựa chọn liên quan và hủy lượt dựng cũ. Chơi bắt bướm, tìm ngọc, lấy mật và nối sao trên đảo 3D. Có thể chào, nhảy và thả tim với người trong cùng phòng, cùng đảo. |
| Thăm bạn | Đã sửa lỗi cảnh 3D tìm bảng chăm sóc không tồn tại. Một lần tải cho phép chuyển giữa đảo, vườn và bể. Nút ⛶ ẩn điều khiển. Khách chỉ xem, gọi Pet, chọn cá hoặc gửi quà, tưới giúp theo giới hạn hiện có. |
| Nuôi cá | Chạm nước thả thức ăn, ưu tiên cá được chọn hoặc cá gần nhất còn đói. Chạm lại cá để bỏ chọn. Kéo và chụm ngón không tiêu thức ăn. Bật Rải đàn rồi chạm nước để tối đa 5 cá ăn. Giao dịch được ghi ngay khi thả, tránh mất bữa khi rời màn hình. |
| Sổ cá | Lọc theo cá đói, cá hiếm và khả năng nâng. Kiểm tra mã từng cá, bậc kế tiếp và trạng thái đi lặn trước khi trừ ngọc. Không hiện nút nâng của cá ngoài bộ lọc. |
| Cửa hàng | Dùng ảnh từ mô hình gốc cho 15 loài và 8 món trang trí. Có mục nâng bể, giá, sức chứa và điều kiện mở. Bố trí dùng để dời, nâng hoặc thu hồi vật đã đặt. |
| Hai thiết bị | Đối chiếu với bản lưu đã xác nhận khi về sảnh, kết nối lại và khi phiên bản xung đột. Gộp các thay đổi độc lập. Hai máy cùng thay đổi một nhóm tiến độ sẽ cần chọn bản lưu. Khi lấy bản máy chủ, giữ bản chờ cục bộ ở khóa có đuôi `.previous`. |
| Độ trễ | Lần khởi tạo âm thanh đầu tiên từng mất 102 ms trên Chromium. Phản hồi hình ảnh được ưu tiên. Khi đổi tab nhanh, chỉ dựng trang được chọn cuối. Bỏ các lượt vẽ nhân vật chờ GPU và dừng cảnh bị che. Cá ở xa cập nhật dáng ít hơn. |
| Android | Bản 3.4.0 dùng cùng mã gói và chứng thư với 3.3.2. Kiểm tra định dạng PNG cho WebView và trình duyệt. Chưa kiểm tra trình chọn tệp trên điện thoại thật. |

## Kiểm thử lại

- `npm run verify` chạy lint, kiểm thử tự động, đóng gói web và Pages, kiểm tra giao diện trên trình duyệt và đóng gói Worker thử.
- `scripts/check-ui.mjs` kiểm tra chiều ngang, dọc, thao tác đa điểm, cho ăn, cửa hàng, nhiệm vụ và các nút. `scripts/check-devices.mjs` kiểm tra hai phiên chơi, xung đột, ảnh và ghé thăm.
- `node scripts/fish-atlas.mjs --decor` kết xuất lại ảnh đồ trang trí khi mô hình thay đổi. Game chỉ tải ảnh đã tạo sẵn trong cửa hàng.
