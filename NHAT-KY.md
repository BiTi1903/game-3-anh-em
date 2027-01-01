# Nhật ký thay đổi

Mỗi lần sửa game thêm một mục mới lên đầu: ngày, pull request, sửa gì và điều chưa kiểm tra.

## 01/01/2027 · PR #208–211

Nhánh QA chỉ đóng gói APK và chạy máy giả lập khi dựng bản đầy đủ. Tách lần chụp ảnh Editor để giảm tải sau khi runner mất kết nối. Chưa thử trên điện thoại thật.

## 01/01/2027 · PR #208–211

Riêng nhánh thử, ghi tóm tắt lỗi BuildReport để kiểm tra hai lần Build Android trả về mã 1. Chưa thử trên điện thoại thật.

## 01/01/2027 · PR #208–211

Nhánh kiểm tra riêng, chưa phát hành. Đã chạy lint, build:github và 128 kiểm thử liên quan. Khi ghép giữ cả kịch bản chụp UI và đàn thú. Chưa thử trên điện thoại thật.

## 01/01/2027 · PR #209

Đồng bộ mẫu mới #210 và ảnh tủ đồ Unity. Sửa đăng ký biểu tượng lặp, đồng bộ thanh tải với trình đọc màn hình, dừng khi lỗi. Tăng nút Đeo ngay lên 48px và chỉ nâng giới hạn điểm ảnh khi chụp bằng CPU. Chưa thử trên điện thoại thật.

## 01/01/2027 · App Unity: giao diện do Unity tự dựng (pull request #209, đang mở)

- Loading, Sảnh, Đăng nhập, Tạo nhân vật, Thời trang, Tổ Ấm và các cửa sổ ở Sảnh trong app vẽ bằng UI Toolkit của Unity: nút có gờ nổi, thẻ sáng trên kính tím, chữ sắc, danh sách kéo mượt và chỉ dựng phần đang thấy. Bản web giữ nguyên, luật chơi và dữ liệu không đổi.
- Nhánh này đã gộp sảnh 3D của PR 210 (tới 4a33987). Đợt sửa cuối theo ảnh: bỏ thanh cuộn, chữ canh trái, thanh tiến độ, máy màn nhỏ.
- Chưa kiểm tra: đợt sửa cuối và sảnh 3D ghép với giao diện mới chưa chụp lại trong Unity, điện thoại Android thật, số khung hình mỗi giây, chơi hai máy. Ba đảo, Sảnh Danh Vọng, chụp ảnh và cửa sổ có cảnh 3D vẫn là giao diện cũ.

## 01/01/2027 · Sửa lỗi và chữ từ loading tới Tổ Ấm (pull request đang mở)

- App Unity hết nhắc tới trò chơi không có: Cách chơi, Cài đặt, Hồ sơ, Tạp hóa, Lộ trình, Xếp hạng, bước giới thiệu và nút Tay bếp. Hồ sơ trong app hiện cấp nhà, số Pet, số cá, số bạn.
- Thêm phông nhỏ `signs.woff2` (4 KB) cho mũi tên, tim, sao, dấu tích, nên chữ không còn khoảng trống trước **Hoàn tác**, **Gợi ý**, **Xoay** trên máy không có sẵn ký hiệu.
- Tổ Ấm: lời nhắc hết bị ngăn Trang trí che, tab **Khách quen / Khách quý** hiện rõ mục đang chọn, thông báo nằm dưới thanh tiệc khi cầm dọc, đồ sân cao tạm ẩn khi đứng giữa camera và nhân vật, nút **Quay lại** ở màn tải hiện sau 4 giây thay vì 9.
- Loading dùng thanh hồng vàng như Tổ Ấm, ô mật khẩu cân giữa, màu đang chọn ở Tạo nhân vật là vàng, ba nút đầu màn Thời trang hết tràn mép trên khi xoay ngang.
- Đổi chữ: **Lọc**, **Nhà dựng sẵn**, **Hiệu ứng dịch chuyển**, **Ai được dùng đồ nhà bạn**, **Sàn giống phòng bên**, **Tắt đèn**, quà lên cấp, nhiệm vụ nhận Vương miện và lời báo khi chơi không mạng.
- Mức Cao trong app vốn đã ghi 60 FPS, không phải lỗi.
- Kiểm tra: lint, build, test liên quan, màn dọc 412 x 915 và ngang 844 x 390 trên Chromium. Chưa xem trong app Unity và trên điện thoại thật.
## 01/01/2027 · PR #211

Đồng bộ nốt hai commit nhân vật của #210. Giữ trục xương khi thú bơi thẳng đứng hoặc đứng yên, bớt cấp phát mỗi khung. Kiểm tra gửi đủ 8 con, khung cuối và số khớp. Chưa thử trên điện thoại thật.

## 01/01/2027 · App Unity: vẽ lại đàn thú bay quanh Tổ Ấm (pull request #211)

- Hươu sao, kỳ lân, cáo ba đuôi, sư tử, cá heo hồng, cá voi ngân hà và cá đuối là mô hình Unity có xương: thân liền khối, lông và bờm tạc thành lọn, mắt tròn, sừng và vòng cổ có ánh kim. Bốn con thú có dáng phi riêng từng chân. Cá heo và cá voi uốn cả thân theo đường bay. Ở rìa dải sáng, thú tan thành bụi sao.
- Bụng cá heo là một mảng ngọc trai sáng, bỏ đường nét tối ở mép dưới. Đường bay, giờ bay, lời mời ngắm thú giữ nguyên. Bản web giữ hình cũ.
- Rồng vàng có từng chiếc vảy xếp lớp, bờm lửa, gạc ngà, hàm mở được khi gầm, bốn chân bơi theo nhịp và viên ngọc trong móng.
- Chưa vẽ lại Pet. Mới xem mô hình bằng trình duyệt, chưa dựng hay chụp trong Unity, nên `Beast.cs`, `BeastImport.cs` và `Beast.shader` chưa chạy thật lần nào. Chưa thử trên điện thoại Android thật, chưa đo tốc độ.
## 01/01/2027 · PR #210

Dùng chung cách chọn ảnh thu nhỏ theo nền tảng cho giao diện Unity và khung vẽ. Kiểm tra cả hai nhân vật và mọi nhóm ảnh. Chưa thử trên điện thoại thật.

## 01/01/2027 · App Unity: nhân vật có tóc, mặt và mắt mới (PR 210)

- Dựng lại 26 kiểu tóc và 6 kiểu mái bằng từng lọn cong có bóng tô sẵn, đầu là một khối liền, mắt vẽ nhiều lớp. Bản web giữ nguyên. Đội mũ thì tóc ép sát đầu.
- Quần áo trong app mịn hơn: đường may cong, nếp váy tô bóng, viền sáng mềm trên da, tóc và vải. Ảnh nhỏ trong tủ đồ của app vẽ lại theo nhân vật mới (`scripts/wardrobe-app-atlas.mjs`). Mẫu áo váy vẫn là dáng cũ, phòng thử đồ chưa làm.
- Nhân vật của mình trong app dùng nhiều tam giác hơn, bạn bè và khách dùng bản nhẹ.
- Mới xem trong Chromium. Unity chưa dựng lần nào với phần này, chưa chạy lại test sau khi làm quần áo, chưa thử trên điện thoại Android thật.

## 01/01/2027 · App Unity: sảnh 3D thật bằng mô hình Unity gốc

- Sảnh trong app là một nơi 3D quanh nhân vật: quảng trường ngôi sao, thị trấn hải đăng, biển, mây và ba đảo bay. Mô hình đóng sẵn thành mesh của Unity với ánh sáng nướng trước và nhiều mức chi tiết. Nhân vật đổ bóng xuống sân. Bản web giữ sảnh cũ.
- Thêm cách làm mô hình dùng lại được cho các cảnh sau: `scripts/kit`, `KitImport.cs`, `KitMesh.cs`, `Kit.shader`.
- Chưa thử trên điện thoại Android thật.
## 01/01/2027 · PR #208

Khi lấy shader bạn bè, chỉ đóng bảng nâng nhà nếu bảng đang mở. Phím Escape trước đây có thể thoát khỏi nhà rồi mất scene.crowd. Chưa thử trên điện thoại thật.

## 01/01/2027 · Sửa ba lỗi hình trong app và camera ngắm thú (nhánh, chưa gộp)

- Đảo Mây trong app: tán ba cây thông ở Suối Băng nằm lọt trong chậu giữa, lá tối đâm qua thân chậu, nay về đúng cây. Bỏ thân nấm thừa nằm trong chậu ở Rừng Lá Thu. Mép cỏ hết khe hở và hết mẩu đá lòi ra.
- Tổ Ấm, app và web: camera ngắm thú đi sau thú trong cùng khung hình thay vì trễ một khung. Mô phỏng: mỗi lần rớt khung giật 0,1 điểm ảnh thay vì 8.
- Tổ Ấm trong app, mức Cao: phản chiếu sàn mờ dần thay vì tắt bật, chỉ trở lại một lần khi máy hết chậm. Sàn phủ tuyết không phản chiếu.
- Chưa thử trên điện thoại thật. Vệt đen dưới cá heo chưa tái hiện được, chưa sửa.

## 01/01/2027 · Trực tiếp main sau PR #205, #206, #207

- Trở về màu tím Dải ngân hà từ đăng nhập tới Tổ Ấm. Giữ cảnh mới, bố cục, kích thước nút và tối ưu đổi mái. Xanh ngọc thành lựa chọn riêng trong quản trị. Mã violet đã lưu vẫn cho ra tím.
- Kiểm tra màu, độ tương phản và giao diện web dọc, ngang. Chưa thử máy Android thật.

## 01/01/2027 · Tích hợp PR #205, #206 và #207

- Giữ thứ tự dựng trước mái theo các thẻ đang thấy, truyền đúng cấp nhà. Hiên và cột đổi theo mẫu mái, giữ lại cửa và tường khi thử. Thêm kiểm thử cho đổi màu, đổi mẫu và quay về mẫu ban đầu.
- Bỏ phần vùng bấm tràn khỏi nút, tránh nhắc nâng nhà đè lên Kho hoặc bảng mái. Thu gọn hàng Mẫu nhà trên màn hình thấp.
- Đã thử trên Chromium với kết xuất bằng CPU. Chưa đo trên máy Android thật, chưa thay APK.

## 01/01/2027 · Tổ Ấm: kiểm lại giai đoạn 1B, sửa mái và ảnh nhóm đồ (pull request #206)

Đo lại `163d419` (trước 1B), `0d1ad24` (1B đầu) và bản này cùng một cách: Thiên Cung cấp 15 có 480 món, 390 × 844, mức Vừa, Chromium không card đồ họa, ba thứ tự mái (Hoàng cung, Vảy rồng biển, Thiên văn), chọn ngay, sau 1 giây và sau 3 giây. Mỗi bản 9 phiên, 27 lượt đầu và 54 lượt xem lại. Thời gian tính từ lúc chạm tới khung hình có đúng mái đã chọn, trung vị / P95. Khung hình mới đầu tiên luôn đã là mái đúng.

| | `163d419` | `0d1ad24` | Bản này |
| --- | --- | --- | --- |
| Lần đầu, chọn ngay | 374 / 441 ms | 377 / 461 ms | 258 / 392 ms |
| Lần đầu, sau 1 giây | 343 / 518 ms | 303 / 490 ms | 175 / 466 ms |
| Lần đầu, sau 3 giây | 319 / 375 ms | 272 / 345 ms | 168 / 212 ms |
| Xem lại | 129 / 169 ms | 246 / 333 ms | 126 / 152 ms |
| Nút phản hồi | 80 / 88 ms | 80 / 88 ms | 80 / 88 ms |

- **Xem lại chậm là có thật**: trần 18 MB của `attic` không chứa nổi ba mái lớn (9 đến 22 MB mỗi mái), nên mái cũ bị bỏ và dựng lại. Nay trong lúc mở bảng Mái được giữ tới 64 MB (24 MB khi máy có tối đa 2 GB RAM, 80 MB khi có 8 GB), rời bảng thì về 18 hoặc 32 MB.
- **Dựng trước** (`nest-ahead.js`, `likelyRoofs`): theo thẻ đang thấy và hàng kề bên, việc khác chen vào thì tự làm tiếp. Trước đây danh sách cố định bỏ sót mái Thiên văn và dừng hẳn khi gặp việc khác.
- **Lỗi dời nhà làm đổi mái**: mở bảng Mái rồi dời cả nhà thì nhà hiện mái pha lê thay cho mái đang dùng. Mái dựng trước ghi nhầm khóa của mái đang dùng. Đã sửa, có bài test.
- **Hủy giữa chừng**: bỏ lượt dựng mái thì đất và đồ dưới mái kính không còn bị ghi là đã xong khi chưa xong. Xem thử giấy tường và gạch cũng bỏ lượt cũ. Máy có card đồ họa cũng dựng mái từng phần thay vì một mạch.
- **Dựng hình nhanh hơn** (`nest-kit.js`): đỉnh ghi vào mảng số. Hình của 546 món ở bốn mức, 19 kiểu mái, tường và sàn giống hệt bản cũ (2.310 mã băm).
- **Tất cả loại đồ**: ảnh nhóm nằm chung một tệp 75 KB. Lần mở đầu 136 xuống 96 ms (trung vị 5 phiên), từ 11 tệp tải sau khi chạm còn 0, điểm ảnh của các ảnh nhóm từ 62,6 xuống 2 MiB. Mở lại vẫn 80 ms.
- Bộ nhớ sau 20 lượt mở bảng Mái: vùng đệm đứng yên ở 135 MB khi mở và 120 MB khi rời (bản trước 115 và 117 MB), số node và listener không tăng. Đất giữ 3 bản.
- Giấy tường và sàn xem thử gần như không đổi đáng kể (72 so với 78 ms, 54 so với 51 ms).
- **Chưa đạt mục tiêu**: lần đầu dưới 150 ms và xem lại dưới 60 ms. Phần còn lại là thời gian vẽ một khung bằng CPU và 80 ms vẽ lại bảng thẻ.
- **Chưa kiểm tra**: điện thoại Android thật, app Unity, FPS và bộ nhớ GPU trên máy có card đồ họa, phiên chơi 30 phút, đổi đảo 20 vòng.
## 01/01/2027 · Giai đoạn 3: đại tu mỹ thuật Chibi 3D Fantasy (PR 207)

- **Cảnh 3D đăng nhập, tạo nhân vật, sảnh, Thời trang** vẽ lại bằng Blender trong `scripts/lantern_bay.py` theo phong cách Quần đảo đèn sao: vịnh bình minh có hải đăng, bến đèn lồng, sân la bàn, phòng thử đồ gỗ mật ong có cửa sổ tròn. Giữ tên tệp và kích thước ảnh nên giao diện không phải sửa. Ánh viền tóc trong 3D (`avatar-stage.js`) theo hướng nắng của cảnh mới.
- **Mặt ngoài nhà Tổ Ấm** (`nest-eaves.js`): mái thường có diềm gỗ dày, ngói nóc, cửa sổ hồi có đèn, cửa sổ mái, mái hiên và đèn treo trên cửa chính. Tường có đá chân tường, cột góc, bồn hoa dưới cửa sổ, mái hắt ngăn hai tầng. Mỗi mẫu nhà lớn có một nét riêng: cột phẳng cho hoàng cung, thanh gỗ cho nhà kính, vỏ sò cho Long Cung, lụa đỏ hai bên cửa Phượng Hoàng, men ngọc cho tháp pha lê.
- **Ngói** to và dày hơn, mỗi viên sáng tối khác nhau. **Đảo** hết là hình chữ nhật: mép lượn, cỏ rủ xuống, đất mật ong trên đá tím. **Trời ban ngày** dịu hơn, có biển mây hồng. Ban đêm cửa chính có vùng sáng ấm.
- **Bớt chói** ở mặt trời Phượng Hoàng và ngọc trai Long Cung ngay trên cửa chính. Mái ngân hà viền xanh bạc thay vì vàng.
- **Mái lớn nhẹ hơn**: viền mái là một khối dài thay vì từng khúc 25 cm (`mould` trong `nest-tower-parts.js`).
- **Đồ mẫu cho app** (`nest-lux.js`): dựng lại xe mui trần thân cong, đài phun nước có men ngọc và đèn dưới nước. Sofa, cầu thang, đèn, hoa anh đào, thảm đã có bản riêng từ trước, xem lại và giữ nguyên.
- Ảnh mẫu nhà, mái cửa và ba nhà khởi đầu trong cửa hàng chụp lại theo hình mới. Không đổi giá, mốc mở, đồ hay dữ liệu lưu.
- **Mái hiên cửa chính nhà cấp cao** (`porch()` trong `nest-eaves.js`): bảy mẫu nhà lớn (kính, cổ tích, pha lê, hoàng cung, ngân hà, Long Cung, Phượng Hoàng) có mái hiên riêng theo dáng nhà, huy hiệu, đèn treo và cờ lụa. Treo cao, không chạm đất nên không vướng đồ. Thêm khoảng 4.000 tam giác. Làm sau bảng đo và sau đợt kiểm thử, mới xem bằng hình ở cấp 5, 7, 8, 9, 10, 11, 12, 15, chưa chạy kiểm thử theo ý chủ game.
- **Hình từ bản Unity** (không lỗi vẽ): số lượt vẽ ngang bản chính, ví dụ trong nhà 324 và 324, nhìn ngoài 288 và 287, sảnh 21 và 21. Nhờ hình này thấy mái hiên còn lơ lửng khi tường trước hạ xuống, đã sửa và xem lại trong phòng ở cấp 9 và 12 bằng Chromium.
- **Đo trên Chromium không card đồ họa, trước và sau:**

  | | Trước | Sau |
  | --- | --- | --- |
  | Dựng mái hoàng cung ở nhà cấp 15 | 184 ms, 404.000 tam giác, 20,6 MB | 102 ms, 212.000 tam giác, 10,0 MB |
  | Dựng mái Phượng Hoàng cấp 15 | 94 ms, 8,4 MB | 87 ms, 6,8 MB |
  | Dựng mái Long Cung cấp 15 | 205 ms, 16,5 MB | 189 ms, 12,7 MB |
  | Dựng mái ngân hà cấp 15 | 76 ms, 10,4 MB | 78 ms, 7,7 MB |
  | Dựng mái pha lê cấp 8 | 33 ms, 2,7 MB | 28 ms, 2,3 MB |
  | Dựng mái gỗ nhà cấp 1 | 5 ms, 0,2 MB | 12 ms, 0,6 MB |
  | Vẽ một hình nhà cấp 1, nhìn ngoài | 207 đến 255 ms, 65 lượt vẽ | 211 đến 213 ms, 66 lượt vẽ |
  | Vẽ một hình nhà cấp 15 đầy đồ, nhìn ngoài | 1.240 ms, 219 lượt vẽ | 1.216 ms, 219 lượt vẽ |
  | Vẽ một hình nhà cấp 15 đầy đồ, trong phòng | 580 ms, 131 lượt vẽ | 524 ms, 131 lượt vẽ |

  Số đo dùng mức hình của app, máy này vẽ bằng CPU nên chỉ để so trước với sau.
- **Chưa kiểm tra**: điện thoại Android thật, số khung hình thật, mức nóng máy. Nhà cấp 4, 6, 13, 14 xem bằng dữ liệu mẫu ít đồ. Toàn bộ 546 món đồ còn lại chưa vẽ lại.
## 01/01/2027 · Giao diện Quần đảo đèn sao, giai đoạn 2 và 2B (PR 205)

- **Bộ linh kiện chung** (`public/lantern.css`, nạp cuối cùng): cửa sổ giấy viền gỗ mật ong, đầu cửa sổ màu ngọc có ngôi sao, nút đóng tròn 48 px, nút chính vàng mật ong, nút phụ màu ngọc hoặc nhạt, nút hủy màu san hô, tab, thẻ, ô nhập, thông báo, thanh dưới. Thay phần nút cũ trong `moonlit.css`.
- **Màu**: bộ mặc định `galaxy` trong `look.js` nay là Quần đảo đèn sao, bộ tím cũ vẫn chọn được trong admin với mã `violet`. Màu tím viết cứng trong các tệp CSS đổi sang ngọc, giấy và mực; màu phẩm chất của đồ giữ nguyên.
- **Sửa kèm**: bảng chọn mái ở máy nhỏ và máy nằm ngang hiện được thẻ mái; thông báo không che tên và nút đóng của bảng Tổ Ấm; chạm đúp ở Tạp hóa từng đổi kim cương hai lần, nay chỉ một lần; Kho súng cũng chặn chạm đúp; Tạp hóa còn một nút vàng.
- **Nhẹ hơn**: chọn một thẻ trong bảng Tổ Ấm chỉ vẽ lại phần thay đổi (`renew` trong `nest-page.js`). Kho tìm kiếm vẽ trước 24 thẻ thay vì 36. Mức đồ họa Thấp bỏ bóng và chuyển màu của thẻ.
- **Đo trên Chromium không GPU, CPU chậm 4 lần, 390 x 844, trung vị trước và sau**: chọn màu sơn 56 và 42 ms, mở lại Kho 41 và 38 ms, lọc Kho 82 và 86 ms, đổi chế độ 80 và 69 ms. Một phiên đo, trước khi giảm còn 24 thẻ.
- **UI Toolkit**: bản thử Kho đồ dựng được thành APK thử (commit `735cd6d`) nhưng phần đo lỗi trên máy giả lập Android, vì `Process.TotalProcessorTime` không chạy ở đó, nên chưa có số so sánh. Chưa chứng minh được lợi ích nên giữ Skia và đã gỡ bản thử khỏi nhánh.
- **Chưa kiểm tra**: dừng kiểm thử theo yêu cầu của chủ game. Mới bấm thử 28 trên 67 màn, chưa chạy `check-nest.mjs`. Các sửa cuối (vùng chạm 48 px ở Tổ Ấm, mục khóa ở thanh dưới, Gửi chat trống, 24 thẻ) chưa xem bằng ảnh. Chưa thử trên Unity và điện thoại Android thật.

## 01/01/2027 · Giai đoạn 1B: tối ưu đổi mái lần đầu Tổ Ấm (`roofOnly`, cache theo dung lượng, dựng trước khi rảnh)

- **Tách đường đổi mái nhanh `roofOnly`** (`public/nest-scene.js`):
  - Khi chỉ đổi mái (`todo` chỉ có `'roof'`), bỏ qua hoàn toàn dựng lại tường (`wallsNow`, `raise`), sàn (`buildFloor`), bóng/đèn và `syncItems()` (chỉ đồng bộ đồ khi chuyển qua lại mái kính trên GPU), đồng thời chia lát `yield* pause()` theo từng tầng mái.
  - Khi chọn mái liên tiếp (`refresh('roof')`), hủy ngay tác vụ dựng mái cũ (`if (job?.roofOnly) job = null`) và hủy `roofWarm` để không lãng phí khung hình cho mẫu đã lỗi thời.
  - Giới hạn bộ nhớ đệm mái `attic` theo **dung lượng hình học thực tế** (`bytesOf(g)`, trần `18 MB` trên CPU / `32 MB` trên GPU) và tăng bộ nhớ đệm nền đảo `lands` từ `2` lên `5` mục để xoay vòng nhiều kiểu mái không bị đẩy cache.
  - Thêm `warmRoofs()` (`public/nest-scene.js`, `public/nest-taps.js`) dựng trước tối đa 3 kiểu mái mở khóa phổ biến (Vòm hoàng cung, Vảy rồng biển, Thiên văn) từng tầng một trong lúc rảnh khi người chơi mở bảng Mái, tự dừng ngay khi người chơi thao tác.
- **Kết quả đo trên Chromium không GPU (Tổ Ấm cấp 15 Thiên Cung Phượng Hoàng, 390 × 844)**:
  - **Vòm hoàng cung (lần đầu)**: `424 ms → 100 ms` (**−76%**, phản hồi nút `16 ms`, chọn lại `75 ms`).
  - **Vảy rồng biển (lần đầu)**: `252 ms → 130 ms` (**−48%**, phản hồi nút `14 ms`, chọn lại `131 ms`).
  - **Thiên văn (lần đầu)**: `265 ms → 124 ms` (**−53%**, phản hồi nút `12 ms`, chọn lại `113 ms`).
  - Không tải trước toàn bộ 13 ảnh nhóm kho đồ (tránh tốn ~37,8 MiB RAM giải mã).
- **Chưa kiểm tra**: FPS, RAM, GPU và độ trễ APK Unity trên điện thoại Android thật.

## 31/12/2026 · Tổ Ấm · trực tiếp main, không PR

- Chặn chạm đúp khi dựng sân có phí, kiểm tra thời gian xác nhận trước khi khóa nút. Tách khóa theo mẫu sân, hiệu ứng Tele và gói tiệc.
- Lập chỉ mục phong cách và kiểm tra dấu Mới không cần sắp xếp lại từng kệ. Dùng cùng dữ liệu lần mở bảng cho bộ lọc và giao diện. Thêm kiểm thử mua sân, mã nút và dấu Mới 15 cấp.
- Đổi màu và bố cục bảng Tất cả loại đồ, đưa ô tìm và bộ lọc lên cùng hàng ở màn rộng, có nút xóa khi không có kết quả. Cho cảnh nền nghỉ ngay lúc mở bảng.
- Chưa kiểm tra Unity trên Android thật, giao dịch trực tuyến và tốc độ GPU.

## 31/12/2026 · Giai đoạn 1 (P0): sửa bấm đúp mua nhầm nhà, khóa giao dịch theo món và tối ưu Kho đồ

- **Sửa lỗi bấm đúp mua nhầm nhà** (`public/nest-grand.js`, `scripts/check-nest.mjs`):
  - `buyManor`, `tryBuy` và `raiseManor` ghi mốc thời gian `dataset.sureAt` ở lần chạm đầu và bỏ qua lần chạm thứ hai nếu cách nhau dưới `350 ms`. Đã kiểm chứng trực tiếp bấm đúp `85 ms` vào Lâu đài cổ tích (`68.000` vàng) bị chặn (`blocked: true`), còn chạm lần 2 có chủ đích sau `360 ms` vẫn mua bình thường.
  - Gọi `spare.cancel()` khi mở nhà mới, xem thử hoặc thoát xem thử để hủy tác vụ dựng trước đã lỗi thời.
- **Khóa chống bấm trùng theo hành động + ID vật phẩm & vá các điểm còn sót**:
  - `public/nest-taps.js`: đổi khóa chống bấm trùng sang cặp `hành động + ID` (`buy:<id>`, `buySkin:<key>`, `shineNow:<id>`, `levelUp:<lv>`, `buyManor:<id>`, `take:<id>`) để thao tác nhanh trên 2 món khác nhau không bị chặn nhầm; bổ sung chặn cho `data-take` (Kho báu).
  - `public/fish-taps.js`: bổ sung `polishNow` và `confirm` vào danh sách chống bấm trùng Đảo San Hô.
  - Đã đối chiếu phía máy chủ (`worker/profiles.js` + `validNest`): chặn ghi đè bằng `rev` (`409`) và kiểm tra quyền sở hữu/chi phí (`422`) nên giao dịch không thể bị cộng hoặc trừ hai lần.
- **Tối ưu mở Kho đồ** (`public/nest-view.js`): lưu sẵn ảnh đại diện theo từng phong cách (`styleThumb`) để không phải quét lặp 546 món gần 30 lần mỗi khi mở bảng Tất cả loại đồ.
- **Chưa kiểm tra**: độ trễ thực tế và FPS trên điện thoại Android thật, app Unity APK bản mới; các giai đoạn 2–6 (thử nghiệm UI Toolkit, thiết kế lại toàn bộ bố cục, nâng cấp ngoại cảnh & 15 cấp nhà, render lại 546 model 3D) chưa thực hiện.

## 31/12/2026 · Nâng cấp đồng bộ nút bấm, chuyển cửa sổ trượt mềm và chống bấm trùng toàn game

- **Thiết kế lại hệ nút bấm & chuyển cửa sổ** (`public/moonlit.css`, dùng chung cho cả bản Web lẫn app Unity Skia + V8):
  - Nút hành động chính (`.go`, `.gold`, `.yellow`, `#play`, `#map`, `.wardBuy`) có chiều sâu, bo góc, viền sáng trên và gờ nổi dưới `3px`; nút phụ Tổ Ấm, hộp thoại `#modal`, Đảo Mây/Pet/San Hô và Sảnh Danh Vọng có viền nổi và gờ dưới `2.5px`; nút nguy hiểm/hủy bỏ (`.danger`, `.bad`, `closeParty`, `allowNone`) có viền và gờ san hô; icon SVG trong nút đồng bộ nét bo tròn (`stroke-linecap/linejoin: round`).
  - Phản hồi nhấn: dùng thuộc tính `scale: 0.97` độc lập (`70 ms` nhấn xuống, `110 ms` đàn hồi) để không ghi đè `transform: translate(...)` của nút định vị trên bản đồ đảo, giữ nguyên vùng chạm và chạy ở luồng nhanh của `unity/page/move.js`.
  - Nút đang chọn (`aria-pressed="true"`, `aria-selected="true"`, `.on`, `.active`) có viền nhận biết rõ ràng trên mọi màn hình không làm xê dịch các nút bên cạnh; nút khóa/đang xử lý (`:disabled`, `.lock`, `[data-lock]`, `aria-busy="true"`) giữ nguyên độ đọc và chiều rộng.
  - Cửa sổ và bảng (`dialog#modal:not(.farmView,.islandView,.custom10)`, `.nsSheet`, `.nsDrawer`, `.famePanel`, `#gameChat`, `.carePanel`) mở bằng hiệu ứng trượt mềm `170–180 ms` chỉ dùng `transform` + `opacity`.
  - **Tự giảm hiệu ứng trên máy yếu**: khi `body[data-graphics="speed"]` hoặc `prefers-reduced-motion: reduce`, tắt hoàn toàn animation trượt và đàn hồi, chỉ đổi màu tức thì.
- **Chống bấm trùng nút mua & nâng cấp toàn game**:
  - `public/nest-taps.js`: khóa chống bấm đúp `380 ms` + `aria-busy="true"` cho mọi lệnh chi tiêu/nâng cấp Tổ Ấm (giữ nguyên xác nhận 2 chạm của mua dinh thự).
  - `public/doll.js`: thêm cờ `buying` + `aria-busy="true"` cho `buy` và `wearSet` trong Thời trang.
  - `public/farm-taps.js` & `public/fish-taps.js`: khóa chống bấm đúp `360 ms` + `aria-busy="true"` cho toàn bộ nút mua, nâng cấp, mở khóa, tiến hóa ở Đảo Mây, Đảo Pet và Đảo San Hô.
- **Chưa kiểm tra**: cảm giác nhấn, độ mượt trượt bảng và build APK mới trên điện thoại Android thật (app Unity hiện chạy V8 + Skia, chưa bật `com.unity.modules.uielements` nên cần chạy workflow **Unity app** để đóng gói APK mới nhận phần CSS/JS này).

## 31/12/2026 · Tổ Ấm: chặn rò rỉ bộ nhớ & listener khi chuyển đảo, kiểm tra nhà đầy đồ và không WebGL

- **Sửa rò rỉ bộ nhớ khi ra/vào Tổ Ấm** (`nest.js`, `nest-scene.js`, `nest-loading.js`):
  - `nest.js` (`stop()`): đóng bảng đang mở (`app.shut()`) để ngắt `IntersectionObserver`, xóa sạch cây con `box.innerHTML = ''` trước `box.remove()` nhằm cắt đứt tham chiếu từ nút vừa bấm (`EventHandler`) không cho giữ sống toàn bộ `<div class="nest">`, `<canvas class="nsView">` và 37 listener.
  - `nest-scene.js` (`stop()`): gỡ thêm `webglcontextrestored`, dọn sạch các bảng nhớ (`bodies`, `aside`, `attic`, `cuts`, `full`, `lands`, `parts.floors`, `parts.roofs`) và đặt `canvas.width = canvas.height = 0` để trả vùng đệm hình ảnh ngay lập tức.
  - `nest-loading.js` (`close()`): xóa `back.onclick`, `leave` và `el.innerHTML` khi đóng màn tải.
- **Kết quả stress-test trên Chromium không GPU (390 × 844)**:
  - **Chuyển liên tục Sảnh ↔ Tổ Ấm (4 vòng, ép GC sau mỗi vòng)**: rò rỉ listener giảm từ `+37/vòng` (`140 → 249`) về **`0/vòng`** (`103 → 104`); mức tăng JS Heap giảm **85%** (`+8,24 MB` còn `+1,23 MB`, chững dần); node DOM tồn đọng giảm **88%**.
  - **Nhà đầy đồ (Thiên Cung cấp 15 + 223 món)**: đổi tầng `158 ms`, 0 lỗi JS.
  - **Máy không hỗ trợ WebGL** (chặn `getContext('webgl'|'webgl2')`): vào sảnh và Tổ Ấm bình thường qua bộ vẽ CPU, 0 lỗi JS/console.
- **Chưa kiểm tra**: FPS, RAM, GPU và nhiệt độ trên Android thật sau 30–60 phút chơi liên tục; nhiều người chơi thật cùng lúc trong nhà đầy đồ qua mạng di động; app Unity Android thật.

## 31/12/2026 · Tổ Ấm: tối ưu hiệu suất nặng và tinh chỉnh đồ họa theo bàn giao `cbd18e0`

- **Hiệu suất Tổ Ấm** (`nest-scene.js`, `nest-trial.js`, `nest-draft.js`, `nest-grand.js`, `nest-palaces.js`):
  - Tách đường cập nhật nhanh `paper` / `tileSkin` cho thử và hủy thử màu tường, sàn; bỏ mã giấy dán tường và gạch sàn khỏi khóa cache mái (`planOf`, `cornerOf`), tăng bộ nhớ đệm mái lên 24 mục để không dựng lại mái khi sơn tường.
  - Chia nhỏ quá trình dựng cảnh (`rebuilding`) trên máy không có GPU theo ngân sách 14 ms và dừng nhường chạm đang chờ; bỏ qua dựng 3D cho đồ nội thất đang ẩn dưới mái trong `syncItems()` cho tới khi người chơi vào trong tầng; thêm `ui.scene.answer()` ở `tryManor()`.
  - Giảm độ phân giải mục tiêu chụp ảnh trên máy không có GPU từ 1,1 triệu xuống 480.000 điểm ảnh (vẫn sắc nét hơn 3 lần khung xem trực tiếp) và giản lược hình học mái vảy rồng (`sea`) ở chế độ nhẹ.
  - Bổ sung hệ số tỷ lệ thích nghi `cpuScale` (hạ tối đa tới 0,45 khi khung chậm và 0,52 lúc kéo xoay trên CPU) để Thiên Cung giữ độ mượt khi CPU chậm 3 lần.
  - Kết quả đo trên Chromium không GPU (390 × 844): **Xem thử Long Cung** `647 → 412 ms`, **Chụp ảnh** `504 → 375–399 ms`, **Hủy thử màu tường** `488 → 180–210 ms`, **Đổi tầng** `440 → 158–170 ms`, **Vẽ lại mái vảy rồng** `296–447 → 116–241 ms`, **Thiên Cung CPU 3× khi kéo xoay** `7,8 → 8,9 FPS`.
- **Đồ họa và hiển thị** (`nest-palaces.js`, `nest-manor-skins.js`, `nest-towers.js`, `nest-paint.js`, `nest-batch.js`, `nest.css`):
  - Dịu chói Thiên Cung: giảm kích thước các quầng cộng sáng và độ rực mái/tường Phượng Hoàng.
  - Tăng tương phản mái ngân hà cấp 10 (`astral`) so với nền trời đêm bằng tông chàm sáng hơn, viền vàng dày hơn và tăng phát sáng dịu.
  - Làm dày thanh khung kính `clearpane` và tăng nhẹ độ đục + hiệu ứng nhìn xiên để khung kính rõ từ xa.
  - Chuyển `#toast` trong nhà lên dải trống phía trên (giữa thanh tiêu đề ở màn ngang, dưới hàng nút thứ hai ở màn dọc) để không đè nút bấm hay che nội thất.
  - Đánh dấu các món nhiều tam giác (`heavy`, từ 12.000 tam giác trở lên gồm cả 57 món trên 20.000 tam giác) trong `nest-batch.js` để chuyển mức chi tiết xa sớm hơn, giữ nguyên độ nét khi nhìn gần.
- **Chưa kiểm tra**: FPS, RAM, GPU và nhiệt độ trên điện thoại Android thật; máy yếu không hỗ trợ WebGL ngoài giả lập; nhà đầy đồ nhiều người chơi cùng lúc; độ ổn định sau 30–60 phút chơi liên tục và chuyển đảo liên tục; app Unity Android thật.

## 31/12/2026 · Gộp PR 202, 203 và 204 trên PR 201

Giữ cơ chế tự giảm hiệu ứng Unity khi nhìn xa và khả năng tạm dừng vẽ trên CPU để nhận thao tác. Chưa kiểm tra trên điện thoại thật.

## 31/12/2026 · Tổ Ấm: sửa theo báo cáo sau PR 197 và 199 (PR 204)

- Nút bấm trên máy không có card đồ họa: chạm được xử lý trước khung hình đang chờ, khung đang vẽ dở thì bỏ và giữ hình cũ (`breath` trong `nest-scene.js`, `halt` trong `render.js`). Bấm liên tiếp 60 lần ở Thiên Cung cấp 12 và Long Cung cấp 13, đo hai lượt trong máy ảo: lâu nhất từ 184 đến 232 ms còn 144 ms, mốc 95% từ 152 đến 216 ms còn 96 đến 112 ms. Xoay camera vẫn khoảng 20 khung mỗi giây.
- Kệ đồ dài và bộ lọc Mua được dựng 36 thẻ mỗi lần, cuộn tới đâu nối thêm tới đó.
- Đổi màu mái cung đình và mái cổ tích chỉ nhuộm lại màu, không dựng lại mái.
- Nút tầng ghi rõ `Xây T2` khi tầng trên trống, lên xem tầng trống rồi có đường về chỗ cũ. Thông báo hết che hàng nút bên trái, thông báo cũ tắt khi mở bảng. Khi xem mái ở màn ngang, lời mời ngắm thú nằm dưới. Nhà to hơn khoảng 14% khi xem trọn nhà ở màn dọc.
- Diềm mái của bốn mẫu nhà dày và sáng hơn, mái tối có ánh trăng mảnh ở mép, nhà sáng hơn nền trời ban đêm. Đèn trong nhà hết loang lên mái trên máy không có card đồ họa.
- Sàn Long Cung và Thiên Cung dịu hơn khi nhìn từ xa, nay có cả trên máy không có card đồ họa. Bớt chói gần đèn, vùng sáng nhất của tinh vân tối lại.
- Đảo San Hô: đổi vùng nhanh hết để lại phần dựng dở (12 lần đổi từng để lại 19 nhóm, nay còn 3), dệt vân nắng chia ra nhiều khung nên lúc mở bớt đứng khoảng 120 ms.
- Chưa kiểm tra trên điện thoại thật, máy có card đồ họa thật và app Unity.
## 31/12/2026 · Đảo San Hô nhẹ hơn và đậm màu hơn (PR 201)

- Bản vẽ lại ở PR 198 ít lượt vẽ nhưng nặng ở từng điểm ảnh. Đo trên máy không có card đồ họa ở khung 824 x 1830, mức Cao: một hình từ khoảng 770 ms còn khoảng 320 ms, mức Vừa còn khoảng 265 ms. Bản trước PR 198 khoảng 100 ms, chưa tính tranh nền do trình duyệt vẽ.
- Cách làm: tính màu nước và sương ở đỉnh, mỗi điểm san hô tra hoa văn hai lần thay vì bảy, vẽ món gần trước rồi mới tới cát và nước.
- Nước và vực đêm đậm hơn, tia nắng bớt trắng, san hô quạt rõ màu.
- Mức Thấp, luật chơi, giá và mã giữ nguyên.
- Chưa kiểm tra: tốc độ khung hình trên điện thoại thật.
## 31/12/2026 · Vẽ lại Đảo Mây bằng 3D trong app (PR 202)

- App Unity: vườn là một cảnh 3D thật. Năm tầng đảo mây, mỗi tầng một nơi: cối xay gió và cây táo, cổng đỏ và hoa đào, nhà gỗ trong rừng phong, tháp băng và người tuyết, tháp trăng và hoa tử đằng. Có thác nước, mây trôi, chim và đảo xa.
- Chậu mặt cười biết chớp mắt và nhún khi chạm. 15 loại cây có hình riêng cho năm tuổi, lay theo gió. Gieo có đất và lá bắn lên, tưới có đám mây mưa nhỏ, hái có tia vàng, cây vừa chín lấp lánh.
- Trời đổi theo tầng, mùa, ngày đêm và mưa có sẵn của trò chơi. Trên cao có dải ngân hà và cực quang.
- Nút, chữ, chạm từng chậu, vuốt ngang và cuộn giữa các tầng giữ nguyên. Bản web giữ vườn cũ. Xưởng, Giao hàng, Nhiệm vụ chưa đổi.
- Cảnh vẽ dưới 60 lượt. Mức Thấp ít tam giác hơn và trời đơn giản hơn.
- Chưa kiểm tra: điện thoại thật và số khung hình trên điện thoại thật.
## 31/12/2026 · Tổ Ấm trong app: model mới, hiệu ứng nhẹ hơn (nối tiếp PR 200)

- App Unity có bộ model riêng, bản web giữ nguyên. Hơn 30 món dựng lại hẳn: sofa và ghế nệm rút khuy, giường có chăn rủ nếp, cầu thang con tiện, tủ sách có sách đóng gáy, đèn chùm, cây và hoa có lá thật (`nest-lux.js`). Mọi món khác được bo cạnh, thêm đường may, lá cây và bóng khe nướng sẵn (`nest-fine.js`).
- Mức Cao dùng model đầy đủ, mức Vừa ít tam giác hơn, mức Thấp giữ model cũ. Nhà bạn bên cạnh vẫn dùng model nhẹ.
- Lớp soi bóng và bóng chân đồ mờ dần rồi tắt khi nhìn từ xa, nên không còn vẽ cả nhà lần thứ hai ở góc Tổng quát. Số lần lấy mẫu mỗi điểm ảnh cũng giảm.
- Máy đuối thì bỏ từng nấc: soi bóng, độ nét thêm, rồi ánh đèn. Hết nấc mới hạ xuống 30 khung hình (`frame-budget.js`, `layers`).
- Chưa kiểm tra: độ mượt, độ nóng máy và thời gian vào nhà trên điện thoại thật. Nhà thử cấp 9 nhìn từ xa có nhiều tam giác hơn trước.

## 31/12/2026 · Tổ Ấm trong app đẹp hơn bản web (PR 200)

- App Unity có thêm một lớp hình riêng cho Tổ Ấm, bản web không đổi: bóng ở chân đồ, góc nhà và dưới mái, màu đồ hắt sang nhau, sàn và mặt bàn bóng soi hình căn phòng, đèn tỏa rộng, sao lấp lánh trên đồ quý, màu đậm hơn. Ảnh chụp trong game cũng có.
- Mức Cao có đủ, mức Vừa chỉ có đèn, sao và màu, mức Thấp giữ hình như trước.
- Chưa kiểm tra: độ mượt và độ nóng máy trên điện thoại thật ở mức Cao. Mặt nước chưa soi hình.

## 31/12/2026 · Vẽ lại Đảo Pet cho app Unity (PR 196)

- Dựng lại hẳn hình khối, không giữ dáng cũ. Đồi Cỏ May có cối xay gió và nhà đầu hồi lớn dần thành lâu đài. Đầm Vỏ Ốc có nhà trong vỏ ốc, vòm sò và ngọc. Nhà Lá Thu có nhà trên cây phong rồi chùa mái cong dưới tán. Đài Sao có vòm kính tinh vân, trăng khuyết và vòng hành tinh quay (`island-homes.js`, `island-kit.js`).
- Sau mỗi đảo có núi, vách đá và thác chảy: đồi cỏ, vòm đá biển, cột đá mùa thu, núi tinh thể, thêm mây xa (`island-wilds.js`). Cây mới từng cụm lá sáng trên tối dưới (`island-grove.js`). Bờ đảo có vách đá và bãi cát ra vào, đường mòn, hoa mọc theo khóm.
- Mọi mức đồ họa đều dùng dáng mới. So với bản đang chạy, ở mức Cao đảo cấp 5 nhẹ hơn khoảng một phần năm số tam giác (149.000 còn 120.000), đảo cấp 4 gần bằng, đảo cấp 1 đến 3 nặng hơn vì trước đó còn trống (Đồi Cỏ May cấp 3 từ 66.000 lên 82.000).
- Bốn đảo có bóng nắng thật: Pet, nhà, cây và mây đổ bóng theo một hướng nắng. Mỗi đảo một không khí riêng: Đồi Cỏ May buổi sáng, Đầm Vỏ Ốc nước trong, Nhà Lá Thu hoàng hôn có lá rơi, Đài Sao ban đêm có tinh vân (`moods` trong `island-air.js`).
- Biển có sóng, chỗ nông chỗ sâu, bọt bám bờ và ánh lấp lánh. Thác có sương. Tán cây, thông, hoa, cỏ, lau, sen đung đưa theo gió. Cỏ và hoa của mỗi đảo gộp thành một khối vẽ (`island-meadow.js`).
- Cá voi, thuyền, khinh khí cầu, tàu bay và chim vẽ lại, bay phía sau đảo nên không che nút.
- Bản đồ bốn đảo có biển động, mây trôi và bóng mây (`cloud-map-sea.js`), một lệnh vẽ, dừng khi rời bản đồ. Ảnh đảo `haven-*` vẽ lại cho khớp.
- Đủ hiệu ứng ở mức Cao, bớt ở mức Vừa. Mức Thấp và máy không có card đồ họa giữ biển vẽ sẵn.
- Mẫu đảo dựng sẵn nặng thêm khoảng 1,1 MB, 40 ảnh đảo nặng thêm 0,6 MB vì khung ảnh cao hơn để thấy trọn núi. Test `pet-islands` nâng giới hạn tam giác của hiệu ứng từ 8.000 và 20.000 lên 9.000 và 24.000 vì vật bay chi tiết hơn.
- Luật chơi, giá, thưởng, mẫu Pet, mã Pet không đổi.
- Chưa kiểm tra: điện thoại thật, nhất là số khung hình mỗi giây ở mức Cao.
## 31/12/2026 · Vẽ lại Đảo San Hô (PR 198)

- Mức Vừa và Cao: tranh nền thay bằng đáy biển 3D thật. Cát gợn sóng, đá, san hô nhiều lớp gần xa, rong đung đưa, nước xanh dần về phía xa, tia nắng, lưới nắng chạy trên cát và lưng cá, bọt nước, hạt sáng. Mọi chuyển động nằm trong shader.
- Năm vùng biển khác hẳn cảnh: vườn san hô, rừng tảo, hang pha lê, vực đêm phát sáng, đền chìm. Ba kiểu nắng đổi màu nước và con vật ở xa (đàn cá, cá đuối, sứa).
- Cá có vảy từng lớp, ánh xà cừ mạnh dần theo hạng, vây mỏng cho nước phía sau lộ qua, có bóng trên cát. Cá heo và cá voi giữ da trơn.
- Dựng lại tám món trang trí và bệ của cấp 2, cấp 3, mỗi bể gom vào một lượt vẽ. Ảnh trong cửa hàng vẽ lại theo.
- Mức Thấp giữ tranh nền, cá và bọt nước cũ, chỉ đổi đồ trang trí.
- Mỗi khung hình còn khoảng 23 lượt vẽ khi đo bằng Chrome (9 cá, 6 món), trước là 55. Số tam giác tăng từ khoảng 75 nghìn lên khoảng 270 nghìn. Không thêm ảnh hay mô hình tải về, chỉ ảnh cửa hàng nặng thêm 2 KB.
- Giá, thưởng, luật chơi, thứ tự và mã cá, đồ trang trí giữ nguyên.
- Chưa kiểm tra: tốc độ khung hình trên điện thoại thật.

## 31/12/2026 · Tổ Ấm vẽ lại vũ trụ, đồ xịn và mẫu nhà xịn (PR 197)

- Tinh vân dựng lại bằng khói ba chiều vẽ sẵn, có sợi mảnh khi nhìn gần. Sáu hành tinh nét hơn. Máy không có card đồ họa dùng tranh mới cùng cảnh.
- Vẽ lại 16 món Kho báu của hai bộ Liên Hoa Lưu Ly và Đền Tinh Tú. Kích thước, chỗ ngồi, giá và mã giữ nguyên. Ảnh kệ và ảnh bìa làm lại.
- Mọi món vàng, pha lê, băng, ngọc trai, lụa có ánh riêng và giữ màu ban đêm, trước đây vàng hóa nâu.
- Mái Hoàng cung có lưới vàng và hoa, vòm có đinh vàng. Vảy mái Long Cung và Thiên Cung có ánh ướt. Tầng trên và tháp của mọi mẫu nhà nhiều tầng có ánh đèn hắt ban đêm, trước đây xám tối.
- Món ở xa vẽ bằng ít tam giác hơn, chỉ bỏ phần nhỏ hơn một điểm ảnh (`nest-far.js`). Nhìn cả nhà cấp 12 ở khung 900 x 900: Long Cung từ 2,37 còn 1,84 triệu, Thiên Cung từ 2,40 còn 1,84 triệu, Hoàng cung từ 3,08 còn 2,45 triệu. So cùng một hình, khoảng 0,3 đến 0,4% điểm ảnh lệch hơn 16 trên 255. Màn hình nét hơn thì bớt được ít hơn.
- Bản web và app Unity dùng chung nên cả hai cùng đổi.
- Chưa kiểm tra: điện thoại thật, máy có card đồ họa thật.
## 31/12/2026 · Thú ngân hà, cá heo và Tele hết đứng hình trong app, cá heo vẽ lại (PR 195)

- App Unity: khi thú ngân hà chạy qua, mỗi hình máy gửi lại toàn bộ lưới của cả đàn cho card đồ họa dù chỉ vị trí đổi. Giờ chỉ gửi phần đổi. Dữ liệu lưới mỗi hình lúc đàn thú qua từ 6,4 MB còn 7 KB, lúc cá heo qua từ 0,6 MB còn 2 KB.
- Hình dạng thú được gửi sẵn sau màn chờ khi vào nhà, nên lần đầu thú hiện ra không phải nạp khoảng 8 MB một lúc.
- Tele: nhà mới dựng từng bước nhỏ, không còn một lần dựng 190 ms. Chỗ đứng lâu nhất lúc hút lên từ 233 đến 261 ms còn 78 đến 91 ms, lúc thả từ 53 đến 73 ms còn 34 đến 40 ms (đo phần luật chơi trên máy tính). Các lớp sáng rơi do Unity tự đẩy, nên vẫn trôi khi trò chơi đang bận dựng nhà. Tranh luồng sáng vẽ sẵn lúc vào nhà. Luồng sáng chỉ mở khi Unity đã nhận đủ nhà mới. Nhà hàng xóm dựng sau khi chân chạm đất.
- Cá heo hồng vẽ lại cho cả bản web và app: thân trơn liền, lưng hồng bụng trắng ngọc, vây lưng và đuôi cong mỏng, mắt nằm sát mặt, miệng cười, má hồng. Ban đêm hết cháy sáng, ban ngày hết loang xám.
- Chưa thử trên điện thoại thật.
## 31/12/2026 · Vẽ lại đăng nhập, sảnh và Thời trang (PR 194)

- Cảnh mới dựng bằng Blender: sân cẩm thạch viền vàng trên biển mây hoàng hôn, có lâu đài phía xa, phòng thử đồ có cửa vòm và rèm nhung, bục cho ba nhân vật ở màn đăng nhập. Tranh có sẵn ánh sáng và bóng nên máy không phải tính khi chơi.
- Đăng nhập, tạo nhân vật, sảnh và Thời trang dùng chung một bộ màu: sơn mài tím, viền vàng, nút vàng. Vị trí nút và cách chơi giữ nguyên. Bản web cũng đổi theo vì dùng chung giao diện với app.
- Nhân vật ở sảnh và trong gương có ánh chiều và đốm sáng bay lên, trong gương có thêm vòng sao xoay dưới chân, thêm một đến hai lần vẽ của card đồ họa. Máy yếu và chế độ giảm chuyển động không có phần này.
- Màn tạo nhân vật trong app nay do Unity vẽ. Trước đó bộ xử lý tô lại liên tục, mỗi lần khoảng 70 ms, kể cả khi không chạm. Đo trên máy tính, cùng một lượt chơi: tổng thời gian tô từ 3,1 giây xuống 0,6 giây. Sảnh và Thời trang bằng trước.
- Mẫu quần áo giữ nguyên.
- Chưa kiểm tra: điện thoại thật.

## 31/12/2026 · App Unity có đủ ba đảo, Tele do card đồ họa vẽ (PR 193)

- App mở Đảo Mây, Đảo Pet, Đảo San Hô với cùng luật chơi và giao diện như bản web. Đảo, bể cá, Sảnh Danh Vọng, chụp một mình và phòng ảnh đều do Unity vẽ. Ảnh của ba đảo nằm sẵn trong app.
- Đã so từng nút, chữ và vị trí với Chrome ở 65 màn của ba đảo và khoảng 140 màn ở sảnh, Cài đặt, Thời trang, Tổ Ấm, cả dọc và ngang, rồi sửa các chỗ lệch trong `unity/page`.
- Tele ở Tổ Ấm khựng vì hiệu ứng là tranh vẽ lại cả màn hình ở mỗi hình, bằng bộ xử lý. Giờ canvas có `live=true` do card đồ họa vẽ ở một chỗ riêng cạnh Unity (`Chip.cs`) và đặt thẳng lên màn hình, không tô lại các ô của trang. Đo trên máy tính không có card đồ họa: bút vẽ mất cho mỗi hình của Phượng Hoàng từ 186 ms xuống 44 ms, Cửu Vĩ Hồ từ 175 ms xuống 28 ms, và hình giống như cũ. Máy không làm được thì vẽ như cũ.
- Khi máy vẽ không kịp, hình cũ dồn thành hàng dài và màn hình đứng lại tới lúc hết hàng (máy ảo Android đứng hơn một phút). Giờ trò chơi chờ bút vẽ, không gửi thêm hình khi còn hơn sáu việc đang đợi (`Play` và `Paint` trong `App.cs`). Card đồ họa nào vẽ quá 150 ms mỗi lần, tám lần liền, thì bộ xử lý vẽ thay (`Weigh`).
- Sửa bảng Quên mật khẩu lệch khỏi màn hình, khung chat sảnh bị thấp và không co theo bàn phím, ô tích bị cắt tròn, nhãn chứa ô nhập cao quá.
- Tranh của bộ Tele đang dùng được vẽ sẵn sau màn tải khi vào nhà, cho cả bản web.
- Chưa kiểm tra: điện thoại thật.

## 31/12/2026 · App Unity hết khựng khi chạm và vuốt (PR 192)

- Mỗi lần chạm, app tính lại kiểu dáng của cả trang, khoảng 160 ms một lần. Giờ chỉ những phần tử có luật CSS thật sự đổi theo cú chạm mới được tính lại (`spots` trong `unity/page/select.js`). Giá trị như `--drawer` truyền xuống cả cây mà không bắt mọi phần tử tính lại (`carried` trong `style.js`).
- Bỏ `OnDemandRendering`: trên Android, Unity đứng thêm khoảng 0,25 giây mỗi lần đổi số hình, tức là ở mọi cú chạm đầu sau khi màn hình đứng yên. App giờ chạy đều một nhịp, xin màn hình 120 hoặc 60 Hz để cảnh 3D 60 hình mỗi giây ra đều (`Rhythm.cs`, `quick` trong `GameActivity.java`). Vì vậy mức Cao trong app là 60 FPS thay cho 90 (`paceOf` trong `preferences.js`), bản web vẫn 90.
- Chữ và nút được tô bằng nhiều nhân cùng lúc, bỏ qua nhóm không chạm ô đang tô, hình lớn được thu nhỏ sẵn lúc tải.
- Tranh vẽ trên canvas đi thẳng từ bút vẽ sang Unity (`lend`), luật chơi không phải chờ. Tin dài của cảnh 3D được nghe từng phần qua nhiều hình. Mọi kiểu vẽ được chuẩn bị sau màn mở đầu.
- Sửa lỗi có chỗ bấm không ăn: ngón tay trúng phần `::before` hoặc `::after` nằm trên nút thì app báo lỗi và bỏ cú bấm.
- Đã cho máy tự bấm khoảng 150 nút và vuốt các màn ở sảnh, Cài đặt, Thời trang, ví, Nhiệm vụ, Xếp hạng, Tổ Ấm trên máy tính, đo từng cái, và so kiểu dáng giữ lại với kiểu dáng tính mới ở mọi màn. Còn lần đầu mở Thời trang, Trang trí và xem mái nhà lớn mất khoảng 0,1 đến 0,2 giây.
- Bản web không đổi cách chạy. Chưa kiểm tra: điện thoại thật, nhất là màn hình 90, 120 và 144 Hz.

## 30/12/2026 · Tổ Ấm chạy hẳn trong app Unity (PR 191)

- App Unity không còn trang web bên trong. Unity vẽ nhà 3D, giao diện, chữ, chạm, bàn phím và phát âm thanh. Luật chơi, giá và lưu tiến độ là cùng tệp `public/` với bản web, nên sửa bản web thì lần dựng app sau có theo. Cách làm ở `unity/THIET-KE.md`.
- Trong app có sảnh, Thời trang và Tổ Ấm. Đăng nhập, giữ đăng nhập, lưu tiến độ, thăm nhà và chat dùng máy chủ hiện tại. Mật khẩu không được giữ trên máy.
- Trong `public/`, `unity-view.js` là tệp chỉ chạy trong app. `nest-batch.js`, `nest-paint.js`, `nest-scene.js`, `nest-shade.js`, `render.js` có thêm nhánh cho app. Trình duyệt và APK hiện tại giữ nguyên.
- Đã so giao diện của hơn 30 màn với bản web ở cả chiều dọc và ngang, so ánh sáng, bóng, màu, trời, cá voi và rồng với bản web, so từng tiếng, chơi thử hai người trên máy chủ thử.
- Trên máy ảo Android 16, bằng cả bản cho chip điện thoại: vào sảnh, Tổ Ấm ngày và đêm, Trang trí, xoay ngang dọc, gõ bàn phím, nút trở về, ra màn hình chính rồi mở lại. App dùng khoảng 700 MB bộ nhớ. Đã sửa: app bị khóa ở chiều dọc, biểu tượng mặc định của Unity, màn tải đóng trước khi nhà vẽ xong trên máy chậm.
- Chưa có trong app: ba đảo, phần trò chơi, nói chuyện bằng giọng. Chưa kiểm tra: điện thoại thật (độ mượt, nóng máy, nghe bằng tai), đăng nhập online thật trong app.

## 30/12/2026 · App Unity hết hồng trong Tổ Ấm (PR 190)

- Trên máy dùng card đồ họa Mali (Vivo X300), Tổ Ấm trong app Unity bị phủ màu hồng. Những vật vẽ hàng loạt đọc vị trí từ một loại bộ nhớ mà card này không cho đọc lúc dựng hình. Nay vị trí nằm trong ảnh, máy nào cũng đọc được.
- Vị trí hàng loạt, xương nhân vật và bản đồ bóng được đọc đủ số lẻ trên điện thoại. Mây bên trong thú ngân hà được gửi đúng.
- Lúc dựng, bản shader cho điện thoại được đọc lại để chặn lỗi cùng loại, vì máy ảo không lộ lỗi này. Phần chơi thử để lấy kiểu vẽ tách ra chạy song song.
- Chưa kiểm tra: điện thoại thật.

## 30/12/2026 · App Unity mở đúng trang game (PR 189)

- Bản cài đầu mở nhầm địa chỉ máy chủ nên báo "Chưa kết nối được". Nay app lấy địa chỉ từ thẻ canonical của `public/index.html`.
- Mỗi lần dựng, đúng tệp gửi người chơi được mở trên máy ảo Android với trang đã phát hành: đăng nhập, sảnh và Tổ Ấm chơi trên máy, không dùng tài khoản thật (`unity/tools/live.cjs`).
- Nút **Thử lại** nền vàng chữ đậm, hết dải đen cạnh camera.
- Chưa kiểm tra: điện thoại thật, đăng nhập online thật.

## 30/12/2026 · App Unity (PR 188)

- Thư mục `unity` là app Android mới: Unity vẽ 3D của sảnh, Thời trang và Tổ Ấm, giao diện web nằm trong suốt lên trên, dùng chung tài khoản và máy chủ. Cách làm ở `unity/THIET-KE.md`. Thay cho bản thử một nhà.
- Trang game chỉ đổi cách chạy khi mở trong app đó: ẩn phần trò chơi, ba đảo ghi **Sắp có**. Nhiệm vụ của phần chưa có trong app cũng ẩn, nút Xếp hạng mở Sảnh Danh Vọng. Ảnh chụp và ảnh trong cửa hàng vẫn do trang vẽ. Trình duyệt và APK hiện tại giữ nguyên.
- Kiểu vẽ được lấy và dịch tự động từ game. Thêm hiệu ứng mới có shader riêng thì phải build lại app mới thấy.
- Chưa kiểm tra: điện thoại thật.

## 30/12/2026 · Chuẩn bị bản Google Play (PR 186)

- Chạm tên trong chat hoặc nút ⋯ ở danh sách bạn để **Báo cáo** hoặc **Chặn**. Chặn áp dụng hai chiều cho danh sách bạn, lời mời, xin vào phòng, ghé thăm, Tele, quà và thoại. Tin nhắn chỉ ẩn với người bấm chặn. Bỏ chặn ở cuối danh sách bạn.
- Admin có mục **Báo cáo**: xem lời nhắn máy chủ giữ, số người đã báo cáo, mở hồ sơ, đánh dấu đã xử lý. Báo cáo giữ 90 ngày.
- Bản Google Play nhắm Android 16, gói `.aab`, không có Tiến lên và cửa hàng nạp. Web và APK 3.5.1 giữ nguyên. Workflow **Google Play bundle** ký bằng khóa trong GitHub Secrets.
- Hai bài test của phần này nằm ở `tests/play-store.test.mjs`, vì bước phát hành giới hạn đúng 41 bài (PR 187).
- Đã thử hai người chơi với máy chủ trong bộ nhớ, màn dọc và ngang. Chưa thử thoại hai máy thật, bản Android trên điện thoại thật và việc duyệt của Google.

## 30/12/2026 · Màu và chữ trên Android (chưa có PR)

Thêm nền dự phòng cho bảng Bạn bè, vùng Vườn Hộ Vệ và nhãn chậu Đảo Mây. Bổ sung ký tự tiếng Việt cho Nunito và viền chữ dự phòng. Chưa xác minh trên điện thoại báo lỗi.

## 30/12/2026 · Chính sách quyền riêng tư (chưa có PR)

Thêm trang công khai và liên kết ở đăng nhập, tạo tài khoản, tài khoản online và chơi trên máy. Có hướng dẫn yêu cầu xóa qua email. Chưa kiểm tra trên WebView thật hoặc xử lý yêu cầu xóa trên máy chủ.

## 30/12/2026 · Tổ Ấm: chòm sao nằm thật trong vũ trụ (PR 185)

- Trước đây mười hai cung hoàng đạo dán vào nền trời nên bị cắt ở hai bên màn hình. Nay mỗi cung đứng một chỗ cố định quanh đảo, sáu cung thấp hơn mặt đảo, sáu cung cao ở vòng ngoài. Xoay, kéo, thu phóng thì cung dịch theo như vật thật.
- Khi dạo chơi, chạm vào một cung thì camera bay tới xem trọn cung đó. Thanh dưới có tên cung, nút sang cung trước, cung sau và **Góc cũ**. Thêm nút **Thêm → Ngắm chòm sao**. Trời nhiều mây thì báo chờ trời quang.
- Đêm quang bỏ các cụm mây tối màu che trời sao. Nét nối, sao và hình vẽ sáng hơn. Máy không có card đồ họa cũng vậy.
- Đo trên máy ảo không card đồ họa, nhà cấp 9, xoay camera, trung vị mỗi khung trước và sau: ngày khoảng 29 và 31 ms, đêm khoảng 30 và 33 ms.
- Chưa đo trên máy có card đồ họa, chưa thử trên điện thoại thật.

## 30/12/2026 · Tổ Ấm: sửa theo báo cáo hiệu suất (PR 184)

- Máy không có card đồ họa, góc Tổng quát đứng yên: mỗi khung từ 23 còn 6 ms ở nhà cấp 6, từ 37 còn 5,5 ms ở nhà cấp 15 đông đồ. Trước đây camera còn nhích một khoảng quá nhỏ để thấy trong nhiều giây nên cả nhà bị vẽ lại mỗi khung.
- Ngắm rồng, cá voi, đàn thú: một khung khựng không còn làm nhịp tụt từ 20 xuống 11 khung mỗi giây suốt 10 giây.
- Ngắm trời chạy 20 khung mỗi giây thay vì 11.
- Nút **Chụp** mờ đi báo đã nhận trước khi dựng ảnh: từ khoảng 128 còn 64 ms, bấm hai lần không chụp hai ảnh. Thời gian có ảnh và cỡ ảnh giữ nguyên.
- Xoay nhà đông đồ: khoảng 38 còn 36 ms mỗi khung, hình giống từng điểm ảnh. Việc bỏ sớm vật ngoài khung hình đã có sẵn.
- Máy có card đồ họa: quầng sáng và lông của thú ở xa ít điểm hơn, cả cảnh bớt khoảng 15% tam giác ở mức Cao, 11% ở mức Thấp, ảnh so cạnh nhau không khác.
- Hai lần khựng 243 và 198 ms ở góc thứ nhất trong báo cáo không lặp lại được khi đo lại nên chưa sửa.
- Đo trên máy ảo, bản cũ và mới chạy song song. Chưa thử trên điện thoại thật và máy có card đồ họa.

## 30/12/2026 · Tổ Ấm: sửa theo báo cáo đồ họa (PR 183)

- Phần lớn lỗi chỉ có trên máy vẽ bằng CPU (không có card đồ họa). Các mục dưới đây là cho máy đó, trừ khi ghi khác.
- Ảnh chụp ban đêm hết dải sáng phía dưới, tối đúng như màn hình, có cả mưa và tuyết. Ảnh ở màn 844 x 390 từ 570 x 263 lên 1543 x 713 điểm.
- Mưa, tuyết không còn rơi trong phòng. Bật tắt đèn thấy rõ quầng sáng. Đồ trong nhà có bóng mềm.
- Hươu, kỳ lân, cáo, sư tử, cá đuối, sứa có hình và màu riêng, chân cử động riêng. Mái nhìn xa bớt lấm tấm.
- Mọi máy: camera ngắm rồng, cá voi tự hạ xuống khi có nhà nằm sau đầu. Lưới đặt đồ thấy rõ trên tuyết. Đồ màu trắng trên kệ có viền. Cầu thang chỉ đứng đầu kệ Phòng khách khi cần. Lời mời ngắm không đè dòng thông báo. Ngắm trời nhìn cao hơn nóc nhà. Có card đồ họa: đèn lồng bay bớt chói khi qua trước cổng.
- Đo trên máy ảo, nhà cấp 9, xoay camera, trước và sau: đêm khoảng 31 và 30 khung mỗi giây, ngày khoảng 32 và 31, trong mức sai số.
- Chưa làm: màu rào trắng trên tuyết, màu xuân và hè, viền phòng đang chọn, bố trí sân gợi ý.
- Chưa thử trên điện thoại thật và máy có card đồ họa.

## 30/12/2026 · Tổ Ấm: camera ngắm thú hết giật, cá heo hết mờ (PR 182)

- Có nhà hàng xóm phía sau thì đường bay của rồng, cá voi, cá heo bị gấp khúc, camera ngắm thú giật và xoay mạnh. Nay đường bay cong mềm. Mô phỏng năm nhà, mức giật lớn nhất của camera từ 435 còn 5 mét mỗi giây.
- Camera ngắm thú đi cùng khung hình với thú nên hết rung, và không khựng lại khi quay về.
- Cá heo vẽ đặc cả khi trời nhiều mây, tuyết hoặc hoàng hôn. Trước đây bị nửa trong suốt.
- Cá heo lộn vòng liền mạch, không bay qua trước nhà sát ống kính nữa. Sứa, cá đuối, hạc sát camera tự nhường chỗ.
- Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: đảo nằm giữa vũ trụ, camera ra xa hơn (PR 178)

- Bỏ hẳn thung lũng, ruộng, sông, núi dưới đảo. Bốn phía và bên dưới là vũ trụ, cả ban ngày: sao, tinh vân, thiên hà, sáu loại hành tinh, cung hoàng đạo, ngân hà xoay, cực quang, thêm sông sao chảy uốn dưới đảo.
- Màu và hình theo mô tả ảnh của NASA, ESA: vách bụi sáng ở gờ, lõi vàng và rãnh tối của dải ngân hà, thiên hà lõi sáng.
- Máy không có card đồ họa trước đây chỉ có nền một màu và ít sao, nay thấy cùng vũ trụ đó bằng tranh vẽ sẵn (thêm khoảng 0,5 MB, chỉ tải khi cần, hành tinh dùng chung).
- Camera nhìn được ra ngoài mép đất 7 m hai bên và quá hai đảo vườn trước cổng, thu nhỏ thêm khoảng 16 đến 24%.
- Trước và sau, xoay quanh nhà cấp 9: card đồ họa giả lập ngày 219 còn 206 ms, đêm 240 còn 222 ms. Máy không có card đồ họa ngày 12 lên 13 đến 15 ms, đêm 12,3 lên 14 ms, đứng yên thì không thêm.
- Chưa thử trên điện thoại thật và máy có card đồ họa.
## 29/12/2026 · Tổ Ấm: sáu gói tiệc theo phẩm, có sân khấu (PR 181)

- Tiệc Nhà vẫn miễn phí. Năm gói mua một lần, giữ mãi: Đêm Hoa Đăng 12.000 vàng, Vũ Trường Neon 36.000 vàng, Vũ Hội Hoàng Gia 680, Đại Nhạc Hội Ngân Hà 1.600, Lễ Hội Phượng Hoàng 2.800 kim cương. Kéo dài 20 tới 60 phút. Giá và thời lượng sửa trong admin, đều là số tạm.
- Mỗi gói có sân khấu riêng nổi trước cổng, đi lên được: sàn nhảy, màn hình, đèn rọi chạy theo nhịp nhạc, nhạc phối riêng. Có nút Xem thử trước khi mua.
- Tám kiểu pháo hoa: cầu, trái tim, ngôi sao, vòng đôi, liễu rủ, xoắn ốc, cọ vàng, cánh phượng. Gói cao có nhiều kiểu hơn và bắn dày hơn.
- Nút Vui cho mọi người: thả tim, vỗ tay, gậy sáng, nâng ly, pháo giấy. Cả nhà bấm đầy thanh lửa thì đại tiệc bùng nổ. Thêm năm điệu nhảy.
- Chủ nhà có bàn điều khiển: chọn kiểu pháo, phun lửa, thả giấy hoặc hoa hoặc đèn trời, đổi màu đèn, gọi mọi người cùng nhảy.
- Đo trên máy ảo, trước và trong lúc tiệc: không có card đồ họa 11,2 và 11,2 khung mỗi giây. Có WebGL giả lập 6,7 và 6,7 khung mỗi giây, thêm khoảng 15 lượt vẽ, lúc dựng sân khấu có một khung dài khoảng 70 ms.
- Chưa thử trên điện thoại thật, máy có card đồ họa và hai máy thật. Chưa nghe nhạc bằng tai.
## 30/12/2026 · Tổ Ấm: phần Hàng xóm qua bài test cấu trúc (PR 180)

- `nest-linking.js` trả các hàm theo đúng mẫu các phần khác nên `screen-parts` đọc được. Game chạy như cũ, không có gì mới để thử.

## 29/12/2026 · Tổ Ấm: trả thú ngân hà về hình cũ (PR 179)

- Hươu, kỳ lân, cáo ba đuôi, sư tử và cá đuối về đúng hình trước PR 174. Ảnh thử hươu, kỳ lân, cáo, sư tử trùng khớp từng điểm ảnh với bản cũ.
- Cá voi mới, đàn cá heo hồng và tốc độ cá đuối giữ nguyên.
- Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: Thăm nhà, mời làm hàng xóm, bốn nhà quanh một nhà (PR 176)

- Nút **Thăm nhà** có chữ ở Dạo chơi. Bảng Bạn bè có mục Hàng xóm và nút **Mời kế bên**.
- Hai chủ nhà đồng ý thì có cầu, cả hai thấy cùng một cầu. Tối đa bốn nhà: phải, trái, sau, trước. Trước đây chỉ có hai nhà tự xếp hai bên.
- Hủy từ một phía, bấm hai lần. Cầu mất ở cả hai đầu, chỗ đó để trống, vẫn là bạn bè, tim và đồ giữ nguyên. Người bị hủy hoặc bị từ chối chờ 24 giờ mới mời lại được.
- Lời mời hết hạn sau 7 ngày, tối đa 8 lời mời đang chờ. Các số này sửa trong admin, nhóm **Tổ Ấm · Hàng xóm**, là số tạm.
- Nhà chưa nối ai vẫn đứng trong dãy tự xếp như cũ. Nối lần đầu thì chỉ còn hàng xóm đã đồng ý.
- D1 thêm ba bảng mới, không đổi bảng cũ.
- Đo trên máy ảo, nhà cấp 6, hai hàng xóm bản cũ và bốn hàng xóm bản mới: nhìn gần 52 và 67 lượt vẽ, nhìn cả xóm 119 và 181. Hai hàng xóm bản mới là 54 và 125. Số khung hình và thời gian vào nhà ngang nhau.
- Đã thử mời, đồng ý, hủy, đi qua lại hai cầu mới ở bốn cỡ màn hình. Chưa thử trên điện thoại thật và bằng hai máy thật.
## 30/12/2026 · Tổ Ấm: xe hết bị nhân đôi khi có bạn, rà lại đồng bộ (PR 177)

- Chủ nhà lên xe thì máy bạn không còn chiếc thứ hai để lái. Trước đây máy bạn tự đoán chỗ xe đậu, lệch vài phân so với máy chủ nhà là hiện hai chiếc, và bấm **Về chỗ cũ** thì lệch mãi tới khi vào lại nhà.
- Bạn thấy đúng xe đã nâng sao khi chủ nhà đang lái. Trước đây xe đang chạy luôn hiện bản chưa nâng cấp.
- Chủ nhà lái xe sang nhà khác thì chỗ đậu ở nhà trống với mọi người, máy chủ từ chối ai lên chiếc đó. Nhìn từ nhà bên cạnh cũng chỉ còn một chiếc.
- Lái xe về nhà mình luôn nhập lại đúng chiếc cũ, kể cả khi xe đặt ở vị trí lẻ.
- Cho Pet nghỉ hoặc gọi Pet ra thì bạn thấy ngay, trước đây phải vào lại Tổ Ấm.
- Đã chạy hai trình duyệt chơi chung ở 1272 x 605 và 390 x 844, bản cũ ra hai xe, bản mới một xe. Chưa thử bằng hai điện thoại thật và mạng di động.

## 29/12/2026 · Tổ Ấm: mỗi xe một tiếng kèn theo phẩm (PR 175)

- 40 xe có kèn mới, không xe nào trùng xe nào. Trước đây gần hết ô tô dùng chung một tiếng.
- Phẩm thấp là chuông, còi bóp, tiếng bíp. Cao cấp có hai nốt. Quý hiếm có hợp âm hoặc điệu riêng. Siêu phẩm có cả câu nhạc và tiếng vang: Long Xa Hoàng Đế thổi kèn cung đình, Hỏa Long gầm rồi thổi tù và, Phi Thuyền có tiếng vọt không gian.
- Ngựa, trâu vẫn kêu tiếng của mình. Xe cảnh sát và xe kem giữ tiếng cũ vì đã riêng. Xe cứu hỏa hết dùng chung còi với xe cảnh sát.
- Tiếng do máy tính tạo ra, không dùng bản thu. Vào Tổ Ấm tải thêm khoảng 450 KB một lần, sau đó giữ trên máy.
- Đã đo từng tiếng trên máy ảo. Chưa ai nghe bằng tai, chưa thử hai điện thoại thật.

## 29/12/2026 · Tổ Ấm: thú ngân hà dễ thương hơn, thêm cá heo hồng (PR 174)

- Hươu, kỳ lân, cáo ba đuôi và sư tử: đầu và mắt to, mõm, chân ngắn, má hồng, miệng cười, màu sáng hơn trên nền vũ trụ.
- Cá voi mẹ và con: thân tròn ngắn, mắt to, bụng nhạt, vây nhỏ, vòi phun bụi sao.
- Đàn cá heo hồng ngân hà mới: sáu con (máy yếu bốn, không có card đồ họa ba) nhảy sóng quanh dãy nhà, thỉnh thoảng lộn vòng, mọi người thấy chung. Khoảng năm phút có một lời mời bấm để ngắm.
- Cá đuối bơi vòng nhanh gần gấp đôi, vỗ cánh nhanh hơn, mắt to hơn.
- Độ nặng riêng phần ngoại cảnh, trung bình 32 góc nhìn, trước và sau: ban đêm 21,4 và 22,3 lượt vẽ, 167 và 187 nghìn tam giác. Ban ngày 10,6 và 11 lượt vẽ, 38 và 52 nghìn tam giác.
- Chưa đo trên điện thoại thật và máy có card đồ họa.
## 29/12/2026 · Tổ Ấm: nút bật tắt đèn cả nhà (PR 173)

- Tắt đèn cả nhà thì tháp, vòm, cửa sổ, cổng, đèn lối đi và đèn viền đảo cũng tắt. Trước đây chỉ đồ đạc tắt, từ PR 172 tháp còn sáng rõ hơn nên nhà trông như chưa tắt.
- Bật đèn cả nhà thì mọi đèn đều sáng. Trước đây đèn nào từng tắt riêng sẽ bị bỏ lại, bấm bao nhiêu lần cũng không sáng.
- Nhà bạn bên cạnh tắt đèn thì nhìn sang cũng thấy tối.
- Đã bấm thử ở nhà cấp 4, 5, 8, 9, 12, màn ngang và dọc, bằng card đồ họa giả lập. Chưa thử trên máy có card đồ họa và điện thoại thật.
- Máy không có card đồ họa vẽ ban đêm bằng một lớp tối phủ đều nên bật tắt đèn gần như không thấy khác, có từ trước, chưa sửa.

## 29/12/2026 · Tổ Ấm: đồ họa rõ hơn, vẽ gộp kính, dời nhà nhanh hơn (PR 172)

- Kính của mọi món vẽ gộp thay vì từng tấm. Nhà cấp 14 nhìn từ ngoài từ 345 còn 248 lượt vẽ, nhìn trong nhà từ 282 còn 178.
- Dời cả nhà ở cấp 11: mỗi ô mới từ 435 đến 622 ms còn 141 đến 296 ms. Xem thử mẫu nhà từ 289 đến 450 ms còn 211 ms.
- Màu đậm và tương phản hơn, mái, sàn, tường nổi khối, đường tuyết trên núi tự nhiên, hết dải mờ phẳng ngang núi.
- Đèn đêm: tháp và vòm sáng đều, đèn trăng và đèn sân bớt chói trắng.
- Cỏ hết xuyên tường, cửa có ngưỡng che khe, thảm gấu liền chân.
- Xem mái nhà đo lại chỉ 16 đến 21 ms nên không sửa.
- Thời gian vẽ mỗi khung hình ở cấp 9 và 14 ngang bản cũ, trong sai số của máy ảo.
- Chưa đo trên máy có card đồ họa và điện thoại thật.

## 29/12/2026 · Tổ Ấm: bớt vẽ thừa ngoài khung hình, hồ nước, ngày tuyết và đèn chùm (PR 171)

- Cá đuối và sứa trên trời chỉ vẽ khi nằm trong khung hình. Nhìn quanh 16 hướng lúc ban đêm, mức Cao: nhà cấp 1 trung bình từ 473 còn 318 nghìn tam giác mỗi khung hình, Thiên Cung từ 922 còn 744 nghìn.
- Cực quang tính lại 30 lần mỗi giây thay vì mỗi khung hình, và nghỉ khi mặt đất lấp kín màn hình.
- Hồ dưới thung lũng có bờ cát, chỗ nông sâu và gợn sáng, ban đêm phản chiếu màu trời. Trước đây ban ngày là vệt nhạt, ban đêm là mảng đen.
- Tuyết có hõm xanh và gờ sáng nên sân, nhà và mây tách nhau rõ hơn.
- Dạo chơi ở góc Tổng quát, đèn chùm và chậu treo không còn che đầu nhân vật.
- Đo lại phần khác: mỗi khung hình tốn 3 đến 5 ms CPU trên máy thử, khoảng 90 lượt vẽ, vào ra nhiều lần không rò bộ nhớ.
- Chưa đo trên máy có card đồ họa và điện thoại thật.

## 29/12/2026 · Tổ Ấm: sửa các nút và món chậm nhất, giữ nguyên hình (PR 170)

- Sửa theo bảng đo toàn bộ Tổ Ấm. Số dưới đây là bản cũ và bản mới chạy song song trên máy ảo không có card đồ họa, máy yếu là CPU chậm 4 lần.
- Xem thử Lều cắm trại, Nhà để xe, Bồn sục, Bể vầy khi sân đầy: máy thường khoảng 270 còn 33 ms, máy yếu khoảng 1.030 còn 120 ms. Chỗ đặt chọn được giống hệt bản cũ trong 3.888 lần thử.
- Cấp 12 và 15, máy yếu, tới khi cảnh 3D xong: Đổi màu mái 630 còn 278 ms, Hoàn tác khi xây 525 còn 341 ms, Rời phòng khách 532 còn 407 ms, Thôi xem mẫu nhà 461 còn 340 ms, Xem thử mẫu nhà 472 còn 397 ms, Đất 342 còn 265 ms.
- Tab Sàn hiện sau 44 ms thay vì 258 ms, Nhân bản 72 thay vì 141 ms (máy yếu).
- Tường, mái, đảo và đồ của bản vẽ trước được giữ lại. Mái chỉ đổi lớp ngói thì không dựng lại. Mái, tường cao và lối đi lại được dựng sẵn lúc rảnh. Khung sau cú bấm không chờ nhịp vẽ.
- Chưa nhanh hơn: xoay nhà, thời gian vào nhà, Nhận đơn, các nút chỉ đổi góc nhìn trên máy yếu. Phần còn lại là thời gian vẽ khung hình.
- So 26 cặp ảnh ở Thiên Cung (WebGL và bộ vẽ CPU): giống hệt. Long Cung trên bộ vẽ CPU: 10 trong 13 ảnh giống hệt, 3 ảnh lệch 3 đến 4 điểm ảnh ở chỗ hai mặt trùng nhau. Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: mọi nút hiện phản hồi trước, xem thử và hoàn tác nhanh hơn, trả lại tám mẫu trong nhà (PR 169)

- Theo bảng đo nút mới, đo lại từng nút rồi mới sửa. Không giảm nét, không bớt chi tiết.
- Bấm nút nào trang cũng hiện nút và bảng trước, cảnh 3D theo ở khung sau. CPU chậm 4 lần: Xem thử nhà từ 718 còn 35 ms, Hoàn tác từ 695 còn 68 ms, Dán giấy từ 246 còn 54 ms, Lát sàn từ 507 còn 47 ms, Chọn màu mái từ 585 còn 68 ms.
- Cảnh 3D xong sớm hơn ở cùng máy: Xem thử nhà 823 còn 508 ms, Hoàn tác màu mái 679 còn 320 ms, Hoàn tác dựng nhà 694 còn 406 ms, Chọn mái 604 còn 341 ms. Mái của vài bản vẽ gần nhất và hòn đảo được giữ lại khi không đổi.
- Sửa lỗi có từ đợt làm đẹp lối đi (PR 166): tám mẫu trong nhà bị vẽ nhầm bằng mặt lối đi trùng tên, gồm sàn Gỗ sồi, Gỗ óc chó, Gỗ bạch dương, Gỗ trắng, Ốp gỗ, Ốp gỗ trắng, giấy Mây trời và Dải ngân hà. Nay giống hệt hình trước đợt đó, và sàn gỗ hết khựng khi lát lần đầu.
- Camera về Tổng quát: đo lại khoảng 50 ms, chưa thấy chậm riêng nên không sửa. Chọn màu mái lần đầu vẫn phải dựng mái mới nên cảnh 3D gần như cũ.
- So ảnh 13 góc nhìn trước và sau: WebGL giống hệt, bộ vẽ CPU lệch nhiều nhất 29 điểm ảnh thấy được ở chỗ hai mặt trùng nhau. Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: rồng bay ngoài trời đẹp và chi tiết hơn (PR 168)

- Dựng lại con rồng vàng ban ngày: đầu và hàm liền khối có mí mắt, lông mày lửa, răng nanh, sừng nhiều nhánh, tai ngọc bích, bờm và râu từng lọn bay theo gió. Vảy xếp lớp có viền vàng, bụng có đốt, chân có bắp và năm móng, móng trước giữ viên ngọc, đuôi xòe thành chùm lửa.
- Đường bay, giờ bay, cỡ và tiếng gầm giữ nguyên. Máy có card đồ họa uốn thân rồng trong shader nên CPU nhẹ hơn trước. Máy vẽ bằng CPU dùng mẫu gọn, mỗi khung hình có rồng nặng thêm khoảng 1 đến 2 ms trên máy thử.
- Đã xem trong game bằng GPU giả lập và khi tắt WebGL. Chưa thử trên điện thoại thật và máy có card đồ họa.
## 29/12/2026 · Tổ Ấm: Tele nhìn thẳng từ trên xuống (PR 167)

- Lúc Tele, camera lên ngay trên đầu nhân vật và nhìn thẳng xuống, ở cả ba góc nhìn. Xong thì tự về góc cũ, bước đi là về luôn.
- Vẽ lại cả 16 bộ cho nằm tròn quanh nhân vật và rơi từ trên cao xuống. Đồng hồ nằm dưới chân có 12 bánh răng quanh viền, hai rồng cuộn quanh mặt trăng, chín đuôi xòe quanh người, tám kiếm lớn chụm vào giữa. Giá và thời lượng giữ nguyên.
- Người đứng xem từ góc nghiêng thấy cùng hình đó nằm đúng trên mặt đất. Hình xem thử trong cửa hàng cũng nhìn từ trên.
- Chưa thử trên điện thoại thật và máy có card đồ họa.

## 29/12/2026 · Tổ Ấm: lối đi đẹp hơn, tính vàng theo ô (PR 166)

- Làm đẹp 16 kiểu cũ (mặt đường, viền hoặc đồ hai bên), thêm 10 kiểu: Khoanh gỗ nở hoa, Gạch bông Đông Dương, Lá phong thu, Suối cá koi, Đá mặt trăng, Vảy rồng vàng, Thảm mây bồng, Pha lê cầu vồng, Dải ngân hà, Lá sen trên nước. Nhiều kiểu có viền nổi và đồ nhỏ hai bên: chậu hoa, đèn lồng, cột vàng, tinh thể, sao, lau sậy. Đồ này chỉ để ngắm, không chiếm đất.
- Lối đi tính vàng theo ô 1 x 1 m, từ 3 tới 240 vàng tùy kiểu. Vẽ xong thấy trước số ô và tổng tiền, bấm **Lát** mới trả, bỏ hoặc hoàn tác thì không mất gì. Ô đã mua xóa đi vẫn còn, lát chỗ khác không tốn thêm.
- Lối đã vẽ lúc còn miễn phí được giữ nguyên. **Tự nối cửa** với kiểu Theo cấp nhà vẫn miễn phí, kiểu theo cấp nhà còn được tặng sẵn một số ô. Lên cấp nhà, đoạn nối tới cổng mới không tính tiền.
- Giá mỗi ô, số ô tặng và mốc mở sửa ở admin. Giá là số tạm.
- Chưa thử trên điện thoại thật và máy có card đồ họa.
## 29/12/2026 · Tổ Ấm: xe nâng sao đính bạc, vàng, kim cương trên thân (PR 165)

- Bỏ vòng sáng dưới gầm và các đốm sáng bay quanh xe ở bản 2 sao, 3 sao, cho cả 44 loại xe và thú cưỡi.
- 2 sao: nẹp bạc chạy dọc thân, nắp máy và mui, đính đá xanh, sao bạc trước mũi, đá ở mâm xe.
- 3 sao: hai nẹp vàng mỗi bên kẹp hàng kim cương và hồng ngọc, hoa đá trên vòm bánh, huy hiệu sao có cánh vàng, viên kim cương đứng trên nắp máy, mâm viền vàng nạm đá.
- Chi tiết trên cửa mở theo cửa, đá ở mâm quay theo bánh. Yên và chỗ ngồi để trống. Giá nâng giữ nguyên.
- Đã xem hình cả 44 xe ở ba cấp trên máy ảo. Chưa đo độ mượt trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: Tele thẳng từ trên xuống (PR 164)

- Luồng sáng giữa hai nhà trước đây tỏa tia xiên ra bốn phía và xoắn tròn nên trông bị chéo. Nay là cột sáng và mưa sao rơi thẳng đứng từ trên xuống, cho mọi bộ Tele, màu theo từng bộ.
- Cột sáng đứng đúng chỗ người vừa bay lên, nối liền với cột ở hai đầu.
- Đã xem ở góc Tổng quát, Góc thứ ba và Góc thứ nhất. Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: đi ra và trang trí hai đảo vườn trước cổng (PR 163)

- Nhân vật đi ra được hai đảo vườn hai bên cầu gỗ, qua khoảng hở mới ở hàng rào có đá lót. Đảo trái có từ nhà cấp 2, đảo phải từ cấp 4.
- Đặt đồ của mình lên đảo được, trừ xe và cầu thang. Món to hơn đảo thì game báo. Lên cấp, đồ đi theo đảo. Ban đêm đèn đặt ở đó sáng xuống đảo.
- Đặt trúng cây hay hồ có sẵn thì vườn bên đó tự dọn, hoàn tác được. **Thêm → Sân vườn** có nút chọn từng đảo để vườn có sẵn hay đất trống, và nút Ra trang trí. Ẩn cảnh tự nhiên thì đảo vẫn còn, chỉ bớt cây hồ.
- Chưa thử trên điện thoại thật và máy có card đồ họa.

## 29/12/2026 · Tổ Ấm: tự xây lối đi ra cổng (PR 162)

- Lối từ cầu gỗ tới cửa không còn cố định. **Xây nhà → Lối đi** (hoặc **Thêm → Sân vườn → Xây lối đi**) cho kéo tay để vẽ với ba cỡ nét, xóa bớt, chạm một đoạn để đổi kiểu cả đoạn, hoàn tác được. Có ba cách: tự nối cửa, tự vẽ, không lối. Nhà cũ giữ nguyên lối tự nối cho tới khi người chơi đổi.
- 16 kiểu mặt đường, mở dần từ cấp nhà 1 đến 12: đất, đá bước, sỏi, ván gỗ, gạch đỏ, đá lát, cát vỏ sò, đá phiến, đá cuội, xương cá, cánh hoa, ngọc bích, cẩm thạch, thảm đỏ, sao đêm, cực quang. Không tốn vàng. Mốc cấp nhà và cỡ nét sửa ở admin.
- Lối đi chỉ để ngắm, không chiếm đất. Lên cấp thì lối tự dài ra tới cổng mới. Khách và nhà bên cũng thấy.
- Chưa thử trên điện thoại thật và máy có card đồ họa.
## 29/12/2026 · Tổ Ấm: nút Xem mái, Chọn mái và các nút đổi chế độ phản hồi nhanh hơn (PR 161)

- Theo bảng đo độ trễ từng nút. Không giảm nét, không bớt chi tiết.
- Tường, mái, trần đã dựng được giữ lại khi nhà không đổi, trước đây mỗi lần bấm Xem mái là dựng lại hết. Mái còn được dựng sẵn từng tầng lúc rảnh sau khi vào nhà.
- Khi bấm nút, trang hiện nút và bảng trước, cảnh 3D theo ở khung hình sau.
- Đo trên máy ảo không có GPU, từ lúc bấm tới khi cảnh 3D xong: Xem mái lần đầu khoảng 230 còn 130 ms, lần sau 180 còn khoảng 100 ms, Chọn mái 175 còn 75 đến 120 ms. CPU chậm 4 lần: Xem mái 674 còn 352 ms, lần sau 568 còn 265 ms, Chọn mái 650 còn 272 ms. Các nút khác gần như cũ ở phần 3D, nhưng nút và bảng thường hiện trong khoảng 25 ms.
- Không làm: hạ độ phân giải lúc thao tác, bớt hiệu ứng ngoài trời khi mở bảng, vì giảm đồ họa.
- So ảnh chín góc nhìn trước và sau: WebGL giống hệt, bộ vẽ CPU lệch 6 điểm ảnh ở một góc. Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: máy không có GPU đi nhanh hơn, vào nhà bớt khựng (PR 159)

- Theo báo cáo hiệu suất trên `f7cd5cb`, chỉ sửa mục đo lại thấy đúng, không giảm nét, không bớt chi tiết.
- Bộ vẽ CPU: chỉ tính màu và độ sâu cho tam giác thật sự hiện, vẽ từ gần ra xa để một điểm không bị tô nhiều lần, giữ màu đã tô khi tường mở ra lúc xoay. Ảnh so với bản cũ lệch nhiều nhất một điểm ảnh.
- Nhà thử 640 món, đi trong sân: mỗi khung từ khoảng 38 còn 27 ms. CPU chậm 4 lần từ 5,8 lên khoảng 8 khung mỗi giây, chậm 2 lần từ 11 lên 15.
- Nhịp vẽ không còn rơi thẳng từ 20 xuống 11 khung khi một khung lâu quá 55 ms, mà giãn dần.
- Vào nhà: đảo, tường, mái, đồ dựng thành nhiều bước sau màn tải. Đoạn khựng dài nhất ở CPU chậm 4 lần từ khoảng 430 còn 260 ms. Tổng thời gian tải gần như cũ.
- Thao tác bớt khựng, cả máy có card đồ họa: cầm, đặt, bật đèn, sơn trước đây tính lại ánh sáng mọi đèn và từ PR 152 dựng lại cả lối đi, cỏ hoa. Nay chỉ tính lại phần đổi. Nhà thử 327 món: mỗi lần cầm hoặc đặt từ khoảng 85 còn 25 ms, đổi sang nhìn mái từ 85 còn 5 ms. Bản đồ sáng giống hệt bản cũ trên 28 sân thử.
- Sửa lỗi cảnh đứng im khi nhà có mái cung điện mà đồ ngoài sân chắn hết lối vào.
- Không làm: hạ độ phân giải, mẫu ít chi tiết ở xa, bớt lớp trong suốt, vì làm hình kém đi.
- Đo trên máy ảo. Chưa thử trên điện thoại thật và máy có card đồ họa.

## 29/12/2026 · Ba mức đồ họa kèm FPS, chỉnh bóng và răng cưa (PR 160)

- Cài đặt có Thấp 30 FPS, Vừa 60 FPS, Cao tối đa 90 FPS và Tự động theo cấu hình máy. Mức Cao giữ nguyên đồ họa cũ. Mức Thấp trước đây chạy tới 60 FPS, nay 30.
- Tự động hạ từng mức một khi sảnh chậm, trước đây rơi thẳng xuống Thấp. Điện thoại 4 GB RAM nay mặc định Vừa, trước là Cao.
- Bóng đổ: Tự động, Tắt, Thấp, Vừa, Cao, dùng cho Tổ Ấm và Sảnh Danh Vọng. Khử răng cưa: Tự động, Tắt, Vừa, Cao, dùng cho các cảnh 3D. Lưu riêng từng máy.
- Chưa thử trên điện thoại thật, màn hình 90 hoặc 120 Hz và máy có card đồ họa.

## 29/12/2026 · Tổ Ấm: hết đứng hình khi vừa vào (PR 158)

- Nguyên nhân: từ PR 153, ánh sáng cửa sổ cần thêm một bản đồ sáng cho từng nhà, nhưng nhà bạn bên cạnh không gửi bản đồ này. Nhà bạn vừa hiện ra là mọi khung hình đều lỗi và cảnh đứng im. Chỉ xảy ra khi có nhà bạn bên cạnh và máy vẽ bằng WebGL.
- Đã thêm bài test cho bản đồ sáng của nhà bên. Đã chạy lại đúng tình huống lỗi ở mức hình cao với hai nhà bên.
- Chưa thử trên máy có card đồ họa thật và điện thoại thật.

## 29/12/2026 · Tổ Ấm: camera xem trọn nhà, vườn riêng theo mẫu nhà, cảnh nền xa (PR 157)

- Xem trọn nhà không còn cắt phượng, rồng, đỉnh tháp. Lỗi cũ: vừa căn xong thì góc nhìn tự hạ về nền nhà. Tượng tải xong sau thì căn lại.
- Khi đang xem mái, thông báo nằm thấp trên sân, bỏ gợi ý góc nhìn thứ nhất. Câu báo tặng món ngắn hơn.
- Mỗi kiểu nhà có hai khoảnh vườn riêng nhô ra trước đảo, không chiếm đất xây: ao sen và giàn bầu, hồ gương và thông uốn, cầu nhỏ và giàn hồng, cây pha lê, đài phun nước đối xứng, thiên thạch và cây phát quang, đầm san hô và cầu đá, hồ sen và cây phong. Bên trái có từ nhà cấp 2, bên phải từ cấp 4. Theo kiểu mái nên nhà đã mua cũng có.
- Cảnh nền xa rõ hơn, bớt sương, có đồi gần và ruộng bậc thang. Máy không có card đồ họa trước đây chỉ có nền trời trống, nay cũng có núi, rừng, sông.
- Mặt nước ngoài trời lăn tăn, cây đu đưa theo gió, đứng yên khi máy bật giảm chuyển động.
- Thời gian vẽ mỗi khung trên máy ảo không đổi. Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: màu nội thất và ánh sáng theo thời tiết (PR 156)

- Sửa theo góp ý của chủ dự án, phần nội thất và ánh sáng. Sàn Long Cung đổi sang ngọc trai với đường sóng xanh, sàn Phượng Hoàng còn một bông sen mỗi bốn ô với màu dịu, tường bớt mây và ô sơn.
- Lâu đài pha lê có tường trắng xanh, mái xanh tím đậm, hết khe hở giữa các mặt pha lê và hết đốm trắng lóa trên mái. Kính Biệt thự đậm hơn. Bếp ăn Cung điện hoàng gia có thảm dưới bàn, sảnh bớt một thảm (nhà mua mới).
- Trời nắng thì mặt trắng được hạ sáng. Trời mây, mưa, giông, sương có hướng nắng rõ hơn và thêm tương phản. Đồ tối có viền sáng mỏng để không chìm vào phòng tối.
- Nhà quê Việt có thêm tủ bếp trên, giỏ mây, tủ giày, balô, rèm, gối tựa cho người chọn nhà mới.
- Chưa thử trên điện thoại thật và máy có card đồ họa.
## 29/12/2026 · Tổ Ấm: bảng Tele một kiểu thẻ, màu tên là phẩm chất (PR 155)

- Sáu bộ Siêu phẩm và Thần thoại bỏ thanh màu lớn ở đầu bảng, nay dùng cùng kiểu thẻ với các mẫu cũ và nằm dưới cùng, xếp từ thường tới hiếm rồi theo giá.
- Bỏ các tiêu đề nhóm. Màu tên cho biết phẩm chất, cùng bộ màu với Pet và cá: xanh lá, tím, vàng, đỏ, năm màu.
- Phẩm của từng mẫu nằm ở `rank` trong `nest-data.js`, giá không đổi.
- Chưa thử trên điện thoại thật.

## 29/12/2026 · Nhà và nội thất Tổ Ấm có chiều sâu hơn (PR 153)

- Sửa theo bản nhận xét của chủ dự án, phần nhà và bên trong nhà. Đồ, tường có bóng ở chân, góc phòng tối dịu, gần cửa sổ sáng hơn, đèn hắt qua cửa có mép mềm. Màu trắng không còn cháy, gỗ có vân, vải có sợi, kính thấy rõ khi nhìn xiên.
- Mười món mới: khay trà, gối tựa, đồng hồ báo thức, thớt dao gia vị, nồi cơm điện, bộ đồ phòng tắm, dép, đồ bàn học, balô, quạt trần quay chậm. Rèm lay nhẹ, bếp và nồi có khói mỏng. Giá là số tạm.
- Ba nhà khởi đầu có rèm và đồ sinh hoạt. Nhà kẹo ngọt đổi sàn gỗ ấm để bớt nhạt. Bảy nhà trọn bộ được lấp phòng trống, người đã mua nhận các món này vào Kho một lần, nhà đang ở giữ nguyên.
- Lâu đài cổ tích có hoa leo quanh tháp, Lâu đài pha lê tách ba lớp trắng, xanh, tím, Long Cung còn một tông mái, Thiên Cung có nhiều ô tường và sàn trơn hơn, kính Biệt thự có khung dày.
- Bài test giao diện "Everything can be seen in the home before it is bought" trượt cả ở bản trước lần sửa này.
- Chưa thử trên điện thoại thật, chưa đo độ mượt trên máy có card đồ họa.
## 29/12/2026 · Tổ Ấm: nút trở về hết đứng ở lần bấm đầu (PR 154)

- Nguyên nhân thật: khi rời nhà, game dọn cảnh 3D và gặp lỗi ở thú ngân hà (mỗi con dùng hai lớp vật liệu), nên lần bấm đầu dừng giữa chừng và màn hình đứng im, lần hai mới ra sảnh. Chỉ xảy ra khi hình ở mức cao. Đã sửa, và từ nay dù một trò có lỗi lúc dọn thì một lần bấm vẫn ra được.
- Theo yêu cầu: đang Trang trí, Xây nhà, Sơn sửa thì bấm một lần về Dạo chơi. Đang Dạo chơi thì bấm một lần về sảnh. Thay cho cách của PR 147 là đưa thẳng ra sảnh.
- Nút trở về không bị vẽ lại khi số vàng đổi đúng lúc đang bấm, trước đây lần bấm đó bị mất.
- Chưa thử trên máy có card đồ họa và điện thoại thật.

## 29/12/2026 · Tổ Ấm: sân vườn, lối đi và cảnh quanh đảo (PR 152)

- Quanh và dưới đảo có thung lũng, sông hồ, rừng và núi xa, đổi màu theo giờ, thời tiết, mùa. Ngân hà, cực quang, thú sao giữ nguyên.
- Cỏ đậm nhạt theo mảng, có bụi cỏ, hoa, đá. Lối đi tự nối cầu gỗ với cửa, né đồ đang bày, từ đường đất lên sỏi, đá, cẩm thạch. Cung điện có thảm đỏ.
- Mép đất tự đẹp dần theo cấp nhà: hoa, hàng rào, cổng, cây, đèn, kiểu dáng theo mái. Chỉ để ngắm, không chiếm đất. Tắt được trong **Thêm → Sân vườn**.
- **Thêm → Sân vườn** có mười mẫu tự tìm chỗ trống, dùng đồ trong kho trước. Cấp mở sửa trong admin, giá lấy theo từng món.
- Ban đêm cửa sổ phòng có đèn hắt sáng ra sân, đèn cổng và lối đi sáng. Mưa có vũng nước, hoàng hôn bóng dài hơn, cỏ cây đung đưa, chim đậu hàng rào.
- Trên máy ảo thời gian vẽ một hình gần như không đổi (cấp 8: 173 và 179 ms, cung điện cấp 15: 341 và 340 ms).
- Bài test giao diện "Tổ Ấm and the lobby show the same exact balance" trượt cả ở bản trước khi sửa.
- Chưa thử trên điện thoại thật. Chưa thêm đồ vào sân của các nhà trọn bộ đã bán.

## 29/12/2026 · Tổ Ấm: nút T1, T2, T3 chỉ để xem tầng (PR 151)

- Khi dạo chơi, bấm T1, T2, T3 chỉ đổi tầng đang xem. Nhân vật đứng yên, đang ngồi hay đang chơi cũng không bị ngắt. Trước đây nhân vật bị đưa thẳng lên tầng đó.
- Muốn lên tầng thì đi cầu thang hoặc chạm vào sàn đang xem. Chưa có cầu thang thì game báo. Gạt cần đi thì góc nhìn tự về tầng nhân vật đang đứng.
- Góc sau lưng và góc nhìn từ mắt không còn nút này, vì hai góc đó luôn theo nhân vật.
- Chưa thử trên điện thoại thật.

## 29/12/2026 · Mỗi lúc chỉ một tab chơi được (PR 148)

- Mở game ở tab thứ hai thì tab đó báo **Game đang mở ở tab khác**, có nút **Chơi ở tab này**. Bấm thì tab kia lưu tiến độ rồi dừng, tab mới vào với bản vừa lưu. Đang chơi ở tab đầu thì không bị ngắt nếu chưa bấm. Chơi không tài khoản cũng vậy.
- Trước đây hai tab dùng chung một phiên đăng nhập nên máy chủ coi là một người và cho chơi cả hai, đồng thời hai tab ghi đè bản lưu tạm của nhau trên máy.
- Hai tài khoản khác nhau ở hai tab, hoặc hai trình duyệt khác nhau, không thuộc phần này. Cùng tài khoản ở máy hay trình duyệt khác vẫn theo luật cũ: đăng nhập sau thì bên trước bị thoát.
- Bài kiểm thử hai tab nằm ở `scripts/check-tabs.mjs`, vì bộ kiểm thử phát hành giữ đúng 12 bài. Lần gộp đầu để nhầm chỗ nên bản phát hành bị dừng.
- Chưa thử trên Safari, iPhone và tab bị điện thoại cho ngủ.
## 29/12/2026 · Lộ trình mở khóa đầu game, tạm ẩn phim mở đầu (PR 149)

- Phim mở đầu tạm ẩn: bỏ nút ở màn đăng nhập, không hỏi, không tải. Tệp phim vẫn còn trong kho, bật lại bằng `filmShown` trong `film-asset.js`.
- Người mới vào sảnh thấy bảng **Khám phá Đảo Bí Ẩn**: Tổ Ấm ở trên cùng kèm số EXP còn thiếu và các mốc nhà lớn dần, rồi bốn đảo, rồi từng trò theo cấp. Người chơi còn mục chưa mở thấy một lần. Cấp mở đọc từ số trong admin.
- Tổ Ấm, Vườn Hộ Vệ, Danh Vọng, Xếp hạng, Máy ảnh và mọi trò trong Chọn trò hiện từ đầu, chưa đủ cấp thì có ổ khóa ghi cấp. Trước đây bị giấu đi. Chạm Tổ Ấm khi còn khóa thì mở lộ trình.
- Người chơi cũ từ trước khi có mốc cấp vẫn mở hết như trước.
## 29/12/2026 · Tổ Ấm: bấm trở về một lần là ra sảnh (PR 147)

- Đang Trang trí, Xây nhà hoặc Sơn sửa ở nhà mình, lần bấm trở về đầu chỉ đổi sang Dạo chơi nên trông như đứng im, phải bấm lần hai mới ra. Nay một lần là ra sảnh, cả nút trong game, phím Esc lẫn nút lùi của trình duyệt. Những gì đã mua, đã đặt vẫn được lưu, món đang cầm thử và nhà đang kéo thử trả về như cũ.
- Bảng đang mở, chụp ảnh và hướng dẫn vẫn đóng trước ở lần bấm đầu.
- Chưa thử trên điện thoại thật.

## 29/12/2026 · Tổ Ấm: sửa theo bản rà soát e9ded1d (PR 146)

- Xoay máy khi còn gợi ý góc thứ nhất: gợi ý đi theo nút camera, không che nút nào. Hết chỗ thì tự ẩn.
- Số tim trên thẻ đồ và Kho báu bằng đúng số nhà nhận được. Trước đây làm tròn hai lần nên có món lệch 1.
- Nhà cấp cuối đã đầy: báo cất một món, nút **Chọn món để cất** thay cho Xem nâng cấp.
- Mở mái khi dạo chơi thì nút định vị thành **Xem trọn ngôi nhà**, bấm nữa thì xem toàn khu đất. Đóng mái thì camera về góc cũ.
- Bảng nhà ghi **Loại phòng đủ đồ** và **Bộ cùng phong cách**, kèm tên từng loại. Thẻ cầu thang và lời nhắc gọi tầng nóc là sân thượng, không gọi T5.
- Hàng chọn phạm vi sơn ở màn ngang nhỏ mờ dần ở mép để biết còn vuốt được.
- Sàn sen lửa và Sàn sóng ngọc trai dịu hoa văn khi nhìn xa, ở gần giữ nguyên. Nhà kẹo ngọt mới có bàn trà bạc hà, thảm mây xanh, bàn ăn gỗ. Nhà đã có giữ nguyên.
- Máy chậm: tìm chỗ đặt món theo mùa chia ra nhiều khung hình, không còn dồn vào khung đầu lúc vào nhà.
- Chưa thử trên điện thoại thật. Máy ảo không có GPU vẫn khựng khoảng 0,4 giây khi mở Trang trí ở CPU chậm 4 lần, phần lớn là tô hình.

## 28/12/2026 · Tổ Ấm: Tele hút lên thả xuống, ba bộ Tele thần thoại, cổng không gian đứng yên (PR 145)

- Tele hút nhân vật và Pet bay lên trong hiệu ứng, bay qua một luồng sáng cùng màu rồi rơi xuống nhà bên kia, nhún chân khi chạm đất. Không còn màn tải có hình nhà. Mạng chậm quá 9 giây mới hiện một dòng chữ và nút **Quay lại**. Bạn cùng nhà cũng thấy người mới tới rơi xuống.
- Nút trở về ở nhà bạn: camera về lại nhân vật ngay khi bấm và người nhấc lên liền. Trước đây nếu đang nhìn chỗ khác thì đứng im một đến hai giây rồi mới chuyển.
- Ba hiệu ứng mới trên kệ **Thần thoại**: Cửu Vĩ Thiên Hồ 3.200, Vạn Kiếm Quy Tông 4.500, Đồng Hồ Thời Không 6.800 kim cương. Giá sửa trong admin, nhóm Hiệu ứng Tele.
- Cổng không gian trên trời bỏ khung đá, thành vết rách phát sáng có thiên hà bên trong, đứng cố định sau dãy nhà.
- Đã thử hơn mười tình huống với nút trở về ở nhà mình và nhà bạn, không gặp lần nào treo hẳn. Chưa thử trên điện thoại thật, chưa nghe tiếng bằng tai, chưa thử hai máy thật.

## 28/12/2026 · Tổ Ấm: xếp đồ theo giá và phẩm chất, ghi số đang có và số tim (PR 143)

- Lấp lánh, Cảnh ngoài trời, Nhạc cụ, Hồ bơi, Xe cộ và Cầu thang xếp từ rẻ tới đắt, vàng và kim cương riêng. Tường, sàn, mái, cửa, mặt đất, mẫu nhà trọn bộ và Tele cũng theo giá.
- Các kệ còn lại chia năm nhóm Thường, Đẹp, Cao cấp, Quý hiếm, Siêu phẩm, trong nhóm xếp theo giá. Phẩm chất so với món cùng loại, không theo cấp mở. Kho để món quý lên đầu.
- Mỗi thẻ ghi **Có N** (tổng đang có), **Kho N** (chưa đặt) và số tim món tiếp theo cộng thêm. Bảng xem thử và Kho báu cũng ghi.
- Chưa thử trên điện thoại thật. Phẩm chất từng món do Claude tự chia, chủ game chưa duyệt.
## 28/12/2026 · Tổ Ấm: 21 món trang trí phẩm cao nhất (PR 144)

- Kệ **Cảnh ngoài trời** thêm 10 món: Hàng rào pha lê cực quang (nối cột như các hàng rào khác), Đèn đường ngân hà, Đèn cánh thiên thần, Đèn cá chép hóa rồng, Tháp đồng hồ ánh trăng, Cổng song phượng (đi qua được), Thuyền hoa đăng (hai người ngồi), Cây pha lê bảy sắc, Đài phun kỳ lân, Nhà kính pha lê.
- Kệ **Lấp lánh** thêm 11 món: Tranh biển sống động, Đèn hạc ngậm ngọc, Vách thác ánh sáng, Sofa cánh hồng (ba chỗ), Quầy nước đá ngọc, Bàn tiệc pha lê (bốn chỗ), Bồn tắm hoa sen pha lê (ngâm được), Cột bể sứa dạ quang, Thư viện cây cổ thụ, Đèn chùm thiên hà, Giường thiên nga hoàng gia (hai chỗ).
- Giá 7.800 đến 17.000 vàng hoặc 300 đến 460 kim cương, riêng hàng rào 900 vàng một đoạn. Mở ở nhà cấp 4 đến 9. Giá là số tạm, sửa trong admin.
- Món nào cũng có phần cử động hoặc ánh sáng riêng ban đêm. 15 món có hiệu ứng riêng khi chạm.
- Chưa thử trên điện thoại thật, chưa đo độ mượt khi bày nhiều món cùng lúc trên máy yếu, chưa nghe tiếng bằng tai.

## 28/12/2026 · Tổ Ấm: dùng xong thì để tại chỗ hoặc về chỗ cũ (PR 142)

- Chủ nhà lái xe, cưỡi ngựa, đẩy xe hàng tới chỗ khác rồi xuống thì hiện hai nút bằng nhau: **Về chỗ cũ** và **Để tại đây**. Không chọn trong 20 giây hoặc làm việc khác thì món đồ ở lại chỗ vừa dừng.
- Khách dùng đồ nhà bạn xong thì món đồ tự về chỗ cũ, có dòng báo. Trước đây máy của khách vẫn thấy xe nằm ở chỗ khách dừng.
- Món về chỗ cũ có ánh sáng lấp lánh. Người đứng đúng chỗ đó tự bước sang bên. Nếu có bạn vừa lên xe thì xe ở lại.
- Đồ khác (ghế, đàn, bếp, đồ cầm tay) không đổi chỗ khi dùng nên không hỏi.
- Chưa thử trên điện thoại thật và bằng hai máy thật cùng lúc.

## 28/12/2026 · Tổ Ấm: sửa theo báo cáo đồ họa (PR 141)

- Đốm trắng cạnh đầu giường, sofa, trên mái là quầng sáng của món theo mùa ngoài sân, trước đây vẽ xuyên tường. Nay tường che được, và món mới nằm cách nhà ít nhất 0,75 m khi còn chỗ.
- Mái ngói ban đêm không còn nhận đèn của phòng bên dưới nên hết sáng thành mảng, thêm chút ánh trăng để ngói giữ màu.
- Ba nhà khởi đầu (chỉ người chọn nhà mới nhận): Nhà gỗ dời cửa sổ khỏi tủ, thêm đèn tường phòng tắm và hai cửa sổ tròn ở mặt tiền. Nhà quê thêm thảm sọc dưới bộ ghế mây và lối đá sang góc phải. Vẽ lại ảnh chọn nhà.
- Mọi nhà: thảm mây có viền tím xám, Cửa hồng có khung đậm hơn, mép tường cắt và mép sàn sậm hơn để tách khỏi tuyết, chỉ giữa các tầng dày hơn, chân tường tầng trệt sậm hơn.
- Nút định vị: đang ngắm nhân vật thì bấm nữa để xem toàn khu đất. Lên cấp thì phần đất mới sáng 6 giây. Gợi ý góc thứ nhất chờ khi đang có lời mời ngắm thú.
- Máy không có GPU: đồ ngoài sân có bóng mềm sát đất, đo khoảng 4,3 lên 5 ms một lượt vẽ trên máy ảo.
- Không làm: mẫu sân tùy chọn, tầng trên lùi vào, màu sàn theo tầng. Hồ bơi mới đã có dải đậm ở thành trong. Cây tạo hàng rào là do cách bày của cảnh thử.
- Chưa thử trên điện thoại thật và máy có card đồ họa.

## 28/12/2026 · Tổ Ấm: đi dạo nhẹ hơn, bóng nắng đẹp hơn, bảng Thêm mới (PR 140)

- Bóng của tường, cây, đồ đứng yên giữ sẵn, lúc đi dạo chỉ vẽ lại bóng của người và vật cử động. Nhà Long Cung có hai nhà bên: phần vẽ bóng mỗi khung từ khoảng 460.000 xuống 79.000 tam giác, và bóng nhân vật đi theo từng khung hình. Khi trời chuyển màu mà mặt trời chưa đổi chỗ thì không vẽ lại bóng.
- Sàn và bãi cỏ vẽ sau đồ đạc: cùng một khung hình trên máy ảo từ 161 xuống 140 ms, so từng điểm ảnh không lệch.
- Mức hình cao: bóng nắng đậm và có chiều sâu hơn, Pet và bạn bè có bóng thật, bóng đồ cử động chạy theo đồ.
- Bảng **Thêm**: tám lối vào thành ô có icon màu ngay trên đầu, trước đây nằm dưới cùng. Trên màn ngang rộng, bảng Thêm, Mẫu nhà, Tất cả loại đồ và Cách chơi rộng hơn, thấy nhiều hơn.
- Chín dụng cụ xây xếp 3 x 3 bằng nhau. Thông báo hiện giữa phần nhà, không đè bảng bên cạnh. Bảng điểm ấm cúng gióng thẳng cột. Nút sáng lên khi rê chuột.
- Chưa đo trên điện thoại thật và máy có card đồ họa. Bài test "A new owner picks a home" trượt cả trên `main` trước đợt này, vì món theo mùa có hôm nằm ngay lối đi.

## 28/12/2026 · Sửa theo ba báo cáo rà soát (PR 139)

Ba báo cáo có 32 mục (R01 đến R32) và 6 việc hiệu suất Tổ Ấm. R16, R17 và phần gộp lượt vẽ đã có từ trước. Các mục còn lại đúng và đã sửa.

- Mục tạm đóng: đóng một đảo thì đóng luôn mục bên trong, kể cả lối vào từ nhiệm vụ và mục tiêu. Bảng xếp hạng ghi rõ cấp mở hoặc đang tạm đóng.
- Nhiệm vụ: súng của nhân vật đang dùng đã tối đa thì làm nhiệm vụ nâng súng bằng một trận Đấu súng. Mục tiêu Bom Hoa chỉ tính trận Bom Hoa. Nhiệm vụ Bếp chọn sẵn Mở quán hoặc công thức. Xưởng, Tàu mây, Thám hiểm, Lặn biển, công trình và lai cá báo đúng điều còn thiếu.
- Cấp nhân vật: ghim mục tiêu, xem tất cả mục tiêu, danh sách EXP đủ nguồn hơn, danh sách mốc quà đã nhận. Cấp 15 có số riêng trong admin, mốc cấp mặc định giữ nguyên.
- Tiến lên và Bida trên một máy hỏi trước khi rời, giờ đứng lại trong lúc hỏi.
- Màn thấp và nhỏ: ô Tìm màu ở cấp cao rộng ít nhất 29 px, phần hướng dẫn ở Chọn trò gọn lại, hàng thẻ Máy ảnh mờ dần ở mép còn vuốt được, tên dài có dấu ba chấm, nút tìm đồ ở Tổ Ấm không biến mất khi có gợi ý.
- Tổ Ấm: cửa sổ nâng cấp thêm thanh vàng, nút tầng gọi đúng tên khi nhà bên cao hơn.
- Tổ Ấm trên máy không có GPU, đo bằng trình duyệt 390 x 844: đi từ 11,3 lên 19,5 khung mỗi giây, xoay từ 10,8 lên 20, từ lúc bấm tới lúc vào được nhà từ 1,23 xuống 0,48 giây. Khi giả lập máy chậm 4 lần, nhịp vẽ giữ như cũ. Hình không đổi.
- Kiểm thử: cập nhật các điều kiện cũ trong bài giao diện chung, Vườn Hộ Vệ, cầu thang ba tầng, thanh thời gian thức ăn và số trang phục.
- Chưa thử trên điện thoại thật, Safari và phòng online nhiều máy thật.

## 28/12/2026 · Nâng cấp trang trí đáng tiền (PR 136)

- Tổ Ấm: món 2 sao thành **Bạc băng** (gỗ, kim loại hóa ngọc trai và bạc, có bệ và pha lê), 3 sao thành **Vàng ngọc** (khung vàng, sao, hồng ngọc, viền sáng). Tranh có khung, đèn trần có vòng treo, thảm có viền, xe có vòng sáng đi theo. Trước đây chỉ thêm vài đốm sáng.
- Giá nâng sao giảm từ 1,5 và 3 lần giá món đồ còn 0,4 và 0,8 lần, sửa trong admin. Món đã nâng tự có vẻ ngoài mới, không hoàn lại vàng chênh.
- Bấm **Xem bản 2 sao** hoặc **Xem bản 3 sao** thì thấy hai hình đặt cạnh nhau trước khi trả vàng.
- Đảo San Hô: đồ trang trí cấp 2 có đế bạc, ngọc trai, pha lê, cấp 3 có bệ vàng, pha lê lớn và vòm sáng. Đảo Pet: công trình cấp 2 có nền bạc, hoa và đèn, cấp 3 có bậc vàng, pha lê và sao trên nóc. Đảo Mây: vẽ lại chậu cấp 2, 3, 4, cấp 4 là chậu vàng. Giá ba nơi này giữ nguyên.
- Chưa thử trên điện thoại thật, chưa đo độ mượt của nhà có nhiều món 3 sao.

## 28/12/2026 · Đảo Pet: hết lộ khung, chớp giật (PR 137)

- Lúc vừa vào đảo, Pet hiện bằng mẫu tĩnh đã bị giảm nét nên mắt, miệng và lông vỡ thành mảnh, có chỗ đen. Mẫu tĩnh nay giữ đủ chi tiết như mẫu sống.
- Vá thân hở nhìn thấy bên trong ở tám Pet mã 4, 5, 7, 8, 37, 38, 39 và 42.
- Pet không còn giật tư thế khi bắt đầu cử động, không đổi cỡ hay chỗ đứng khi được chọn.
- Canvas đảo không còn trắng một khung khi khung hình đổi cỡ. Thử đổi cỡ tám lần: trước trắng tám khung, nay không khung nào.
- Đo trên máy ảo: đảo vẫn khoảng 60 khung mỗi giây như trước. Gói mẫu dựng sẵn tăng từ 26,7 lên 42,1 MB, nên ai tải trọn bộ phải tải thêm khoảng 15 MB.
- Chưa thử trên điện thoại thật và Safari. Máy không có GPU có thể còn giật nhẹ khi Pet từ cử động trở về đứng yên.
- Bài test "food hints follow live timers" trượt cả trên bản `main` trước đợt này. Chưa sửa.
## 28/12/2026 · Tổ Ấm: vẽ nhẹ hơn, giữ nguyên đồ họa (PR 138)

- Đồ đạc trước đây vẽ từng món, nhà 317 món tốn hơn 900 lượt vẽ mỗi khung hình và thêm chừng đó khi vẽ lại bóng. Nay gộp lại còn khoảng 120. Số tam giác, vật liệu, bóng, hoạt ảnh giữ nguyên.
- Sân nhà bên cạnh chia bốn góc, góc nào ngoài khung hình thì không vẽ.
- Đo trên máy ảo với nhà thử 317 món, hai nhà bên: phần tính toán mỗi khung lúc đi dạo còn khoảng một nửa. So ảnh bản cũ và bản mới ở ngày, đêm, ba góc nhìn, mái, tầng 2, lúc cầm món đồ, lái xe, mất ngữ cảnh đồ họa: chỉ lệch vài trăm điểm ảnh lẻ ở mép.
- Chưa đo trên điện thoại thật.
## 28/12/2026 · Tổ Ấm: đánh trống tự do (PR 135)

- Ngồi vào Bộ trống là mở màn gõ có chín món: trống đạp, trống con, ba tom, chập khép, chập mở, hai chũm. Chạm nhiều ngón cùng lúc được, gõ gần giữa mặt trống thì to hơn. Trên máy tính, phím cần bấm ghi ngay trên mặt trống.
- Tiếng là bản thu thật từ kho VCSL (CC0), tải khoảng 127 KB khi ngồi vào trống. Chập khép làm chập mở im như trống thật.
- Nhân vật cầm hai dùi, tay vung theo từng nhịp gõ. Bạn cùng nhà nghe được, giống lúc đánh đàn.
- Chưa nghe bằng tai, chưa đo độ trễ tiếng trên điện thoại thật và chưa thử hai máy thật.
## 28/12/2026 · Tổ Ấm: hồ bơi thật cho Biệt thự trong suốt (PR 134)

- Biệt thự trong suốt có **Hồ vô cực chân trời** thay cho bể vầy: bơi được bốn người, có Nhảy lộn vòng. Sân gỗ rộng thêm một mét, hai ghế nằm và bàn dù dời ra sau hồ. Giá nhà giữ nguyên.
- Ai đã mua nhà này được tặng hồ mới một lần khi vào Tổ Ấm. Bể vầy còn ở chỗ cũ và sân còn trống thì hồ tự thay vào, cả trong Bản thiết kế. Sân đã sửa thì hồ nằm trong Kho. Bể vầy cũ không mất, cũng nằm trong Kho.
- Ảnh ngày và đêm của mẫu nhà đã vẽ lại.
- Đã vào nhà mua từ trước và bơi thử trên máy ảo ở khung 390 x 844, 844 x 390 và 1272 x 605. Mua mới nhà này chỉ kiểm bằng test tự động. Chưa thử trên điện thoại thật.
## 28/12/2026 · Tổ Ấm: sửa theo bản review (PR 133)

- Thưởng: lần đầu đạt 3 sao mỗi bài đàn được 40, 80 hoặc 120 vàng và 5, 10 hoặc 15 EXP theo độ khó, sửa trong admin. Ba nhà đứng đầu Nhà đẹp tuần trước đeo cúp trên bảng tên, không thưởng vàng.
- Tiệc vẫn chạy khi chủ nhà ra ngoài. Tiệc tan thì khách trở lại đúng quyền dùng đồ của nhà đó.
- Ghé nhà từ bảng Nhà đẹp không còn đẩy bạn cũ khỏi danh sách bạn bè. Chủ nhà cho riêng từng khách dùng đồ được.
- Hoàn tác Dời cả nhà giữ số ô đã trả cho lần dời tới. Bản thiết kế có Đổi tên và Xóa.
- Kệ Xe cộ tách Vàng và Kim cương. Đàn tự do có nút chọn bài và tên quãng. Xuống hồ thì camera lại gần. Đèn trần không giành nút của món khác.
- Bước đổi góc nhìn cho kéo nhìn quanh. Quay lại giữa bài học đầu khi đang mở bảng hoặc đang trang trí thì chỉ tạm dừng.
- Mẫu nhà trọn bộ: mua ngay khi xem thử, camera gần hơn, ghi rõ mẫu dùng không giới hạn ô. Bậc Khách quý chỉnh được tới cấp nhà 15. Kim cương của món đi kèm nhà không bị tính hai lần.
- Màn nhỏ và nằm ngang: thanh tiệc, lời mời góc thứ nhất, bảng Xây nhà, danh sách bài, nút khách ghé, bảng Chỉnh mẫu.
- Sửa câu hướng dẫn sai, tên bản thiết kế dài tới 40 chữ, số có dấu chấm, thống nhất chữ Đơn khách. Hồ bơi nông đổi tên Bể vầy sân vườn, mở từ cấp nhà 2.
- Sửa luôn: bảng Dời cả nhà bị mất nút Xong ở màn 320 x 568.
- Chưa làm: đánh trống tự do, đổi hồ thật trong Biệt thự trong suốt.
- Bài test giao diện "distant upper rooms" (hai cỡ) và "Things of the season" ở 844 x 390 trượt cả trên bản `main` trước đợt này. Chưa sửa.
- Chưa thử trên điện thoại thật và hai máy thật. Mức thưởng là số tạm.
## 28/12/2026 · Thông báo chạy ngang chỉ tới người đang online (PR 132)

- Thông báo chỉ hiện một lần cho người đang online lúc admin gửi. Ai vào game sau, tải lại trang hoặc mất kết nối quá 35 giây rồi vào lại thì không nhận. Trước đây ai vào trong 24 giờ sau khi gửi vẫn thấy.
- Người mở game nhưng để ẩn trang quá 35 giây cũng tính là offline, giống dấu online ở danh sách bạn.
- Thư trong hộp thư giữ nguyên, người offline vào lại vẫn đọc được. Câu nhắc trong admin đã đổi theo.
- Chưa thử trên điện thoại thật.

## 28/12/2026 · Tổ Ấm: thêm mẫu xịn cho sân thượng và hồ vô cực (PR 131)

- Kệ Hồ bơi thêm ba hồ vô cực, bốn người bơi, mỗi hồ một cú nhảy riêng: **Hồ trăng** (460 kim cương, nhà cấp 6), **Hồ rồng vàng** (18.000 vàng, cấp 8), **Hồ neon** (620 kim cương, cấp 9). Cả ba tự khít mép sân và mở lan can.
- Kệ Cảnh ngoài trời thêm năm món: Chòi kính đèn sao (4.600 vàng, cấp 4), Tháp ly cầu vồng (3.800 vàng, cấp 4), Rạp phim trên mái (6.200 vàng, cấp 5), Đèn rọi trời (180 kim cương, cấp 5), Đài ngắm sao pha lê (260 kim cương, cấp 6). Chòi và rạp mỗi món hai chỗ ngồi.
- Thêm bốn kiểu lan can miễn phí: Vàng hoàng gia, Neon, Pha lê, Đèn sao. Hàng chọn lan can vuốt ngang được.
- Đèn trên sân thượng ban đêm dịu lại, vì nhiều món đèn đặt cạnh nhau làm sàn cháy trắng.
- Bài test giao diện "Everything that stands on a table" chập chờn ở máy tính xách tay, bản `main` trước đợt này cũng vậy. Chưa sửa.
- Giá là số tạm, sửa trong admin. Chưa đo độ mượt trên điện thoại thật và chưa thử hai người bơi bằng hai máy thật.

## 28/12/2026 · Tổ Ấm: tầng 4, sân thượng, hồ vô cực (PR 130)

- Nhà cấp 9 xây được tầng 4. Nhà từ cấp 4 lát được **sân thượng** trên nóc bằng công cụ mới trong Xây nhà, tầng trên nào cũng dùng được. Hai mốc nằm ở nhóm **Tổ Ấm · Tầng 4 và sân thượng** trong admin.
- Bốn kiểu lan can: kính, sắt đen, gỗ trắng, bồn hoa, hoặc không lan can. Đều miễn phí, tự ôm theo mép sân và chừa lối cầu thang. Cầu thang đặt ở tầng dưới dẫn lên sân.
- Kệ Hồ bơi thêm **Hồ vô cực chân trời**, 9.800 vàng, mở ở nhà cấp 4, bốn người bơi. Hồ này và Bể vô cực kéo gần mép sân thì tự khít mép và lan can chỗ đó tự mở. Hồ trên tầng cao phải nằm trọn trên sàn.
- Nút T chỉ vòng qua các tầng đã xây và một tầng trống kế tiếp.
- Sửa một bài test hiệu ứng đang hỏng từ PR 129 vì pháo hoa tiệc có nhiều kiểu.
- Đã thử vẽ sân, đổi lan can và bơi trên máy ảo ở khung 360 x 740, 740 x 360, 568 x 320 và 1280 x 800. Chưa đo độ mượt nhà bốn tầng trên điện thoại thật và chưa thử hai người bơi trên sân thượng bằng hai máy thật.

## 28/12/2026 · Tiệc Tổ Ấm (PR 129)

- **Thêm → Tiệc Tổ Ấm**: chủ nhà mở tiệc 15 phút, mời bạn đang online. Bạn nhận lời mời ở bất cứ đâu trong game, bấm **Tới dự** là Tele tới cạnh chủ nhà.
- Có nhạc tiệc tự ghép, năm điệu nhảy cùng nhịp trên mọi máy, pháo hoa tự bắn 24 giây một đợt và nút bắn thêm. Người trong nhà và nhà bên cạnh thấy cùng một màn pháo. Có người đàn thì nhạc tiệc im.
- Trong lúc tiệc, khách nào tới cũng dùng được đồ, kể cả khi chủ nhà chọn Chỉ mình tôi. Tan tiệc thì về như cũ.
- Tiệc không tốn vàng, không có thưởng, không ghi vào bản lưu. Bốn số nằm ở nhóm **Tổ Ấm · Tiệc** trong admin.
- Đã thử hai trang nối qua phần máy chủ thật trên máy ảo, màn 390 x 844, 844 x 390 và 320 x 568. Chưa nghe nhạc bằng tai, chưa thử bằng hai điện thoại thật, chưa đo độ mượt khi đông người.

## 28/12/2026 · Tổ Ấm: thả tim cho nhà đẹp, bảng xếp hạng tuần (PR 128)

- Sang nhà người khác thì hiện nút **Thả tim cho nhà đẹp**. Mỗi người thả một tim cho một nhà mỗi tuần, tối đa 10 tim một ngày. Không tự thả tim cho nhà mình được.
- Nút cúp cạnh nút bạn bè mở bảng **Nhà đẹp**: tuần này, tuần trước, hạng của nhà mình và nút **Ghé** để sang ngắm. Sáng thứ Hai đếm lại từ đầu. Bằng tim thì nhà đạt trước đứng trên.
- Số tim một ngày và số nhà trong bảng sửa trong admin, mục Tổ Ấm. Tim không có thưởng.
- Đã thử bốn người chơi trên máy ảo ở khung 390 x 844, 844 x 390, 1272 x 605 và 320 x 568. Chưa kiểm tra trên điện thoại thật và với nhiều người chơi thật.
## 28/12/2026 · Tổ Ấm: bạn cùng nhà nghe được bài đang đàn (PR 127)

- Ai đàn, kể cả Nghe đàn và Đàn tự do, thì người khác trong cùng nhà nghe đúng nốt, đúng tiếng nhạc cụ đó, chậm khoảng nửa giây. Đứng xa hoặc khác tầng thì nhỏ hơn. Máy bạn hiện tên người đàn và tên bài. Nhà bên cạnh không nghe.
- Máy chủ chỉ chuyển nốt hợp lệ của người đang ngồi ở nhạc cụ, không lưu gì. Bản lưu không đổi.
- Đã thử hai trang nối qua phần máy chủ thật trên máy ảo. Chưa nghe bằng tai, chưa thử hai điện thoại thật trên mạng di động.
## 28/12/2026 · Rà lại giá siêu xe và cung điện (PR 126)

- Ba siêu xe mua bằng vàng tăng giá: Hắc Báo V12 26.000 lên 32.000, Hải Vương GT 34.000 lên 48.000, Long Xa Hoàng Đế 45.000 lên 70.000. Trước đây xe đắt nhất chỉ hơn món đắt nhất trong Kho báu 5.000 vàng.
- Long Cung Đại Dương giảm từ 4.500 xuống 3.600 kim cương, nối đều với hai mẫu trước là 1.800 và 2.800.
- Giữ giá Tele, hồ bơi, trang trí, nhạc cụ, đồ bơi, ba siêu xe kim cương và Thiên Cung Phượng Hoàng.
- Mức so: làm đủ nhiệm vụ mỗi ngày được 2.190 vàng và 43 kim cương. Người chơi khoảng một giờ ước chừng 5.000 vàng, con số này là ước tính vì chưa có số liệu người chơi thật.

## 28/12/2026 · Tổ Ấm: tuyết không phủ trắng mặt nước (PR 125)

- Mùa đông, nước trong hồ bơi, ao, đài phun và bồn sục giữ màu xanh. Trước đây tuyết phủ trắng cả đáy hồ, nhìn như hồ cạn. Thành hồ, sàn gỗ và đồ xung quanh vẫn có tuyết.
- Đã xem 18 món có nước dưới tuyết và cảnh sân mùa đông ban ngày, ban đêm trên máy ảo. Chưa thử trên điện thoại thật.
## 28/12/2026 · Tổ Ấm: hồ bơi bơi được thật và 38 món trang trí mới (PR 124)

- Kệ **Hồ bơi** mới có 16 món. Bốn hồ: Bể bơi gia đình (3.200 vàng), Bể cầu trượt xoắn (6.800 vàng), Hồ thác nhiệt đới (320 kim cương), Bể vô cực (420 kim cương). Kèm bồn sục, cá heo phun nước, quầy nước ép, giường mây, ghế nằm có dù, dừa quấn đèn, phao và đèn sen thả nổi trên mặt nước.
- Xuống hồ thì lái bằng cần gạt hoặc phím mũi tên, chạm vào nước để bơi tới. Mỗi hồ có một nút riêng: **Nhảy cầu**, trượt cầu trượt, nhảy thác, nhảy bom. Có sóng, nước bắn, phao dạt ra khi bơi qua. Mỗi hồ chứa bốn người. Tốc độ bơi sửa trong admin.
- Kệ **Lấp lánh** thêm 13 món, kệ **Cảnh ngoài trời** thêm 9 món: đèn, đèn chùm, lò sưởi, vách bể cá, bếp lửa sân vườn ngồi được bốn người, vòm kính ngắm sao, đường hầm hoa đèn, đài nhạc nước. Giá và cấp mở sửa trong admin.
- Đơn khách có sân chật tìm chỗ đặt món lớn nhanh hơn nhiều.
- Đã bơi, nhảy, ngồi, nằm và mua thử trên máy ảo ở khung 390 x 844, 844 x 390 và 1272 x 605. Chưa kiểm tra: độ mượt trên điện thoại thật, hai người bơi cùng hồ bằng hai máy thật, tiếng nước nghe bằng tai.
## 27/12/2026 · Tổ Ấm: chọn bài rồi tự đánh đàn, tám nhạc cụ mới (PR 123)

- Ngồi vào đàn thì hiện danh sách 23 bài: cổ điển, lễ hội, dân ca. **Thong thả** thì nốt dừng lại chờ chạm, **Đúng nhịp** thì nốt rơi theo nhạc và chấm ba sao, **Nghe đàn** thì nhân vật tự đàn. **Đàn tự do** mở cả bàn phím. Máy tính bấm D F J K, hoặc A tới L khi đàn tự do.
- Tiếng đàn thu thật từ kho VCSL (CC0), tám bộ: đại dương cầm, dương cầm đứng, pha lê, điện tử, đàn hạc, đàn tranh, ghi-ta, mộc cầm. Bài nào cũng là giai điệu đã hết bản quyền.
- Kệ **Nhạc cụ** mới có năm món bán bằng vàng và ba món bán bằng kim cương. Giá sửa trong admin.
- Nhân vật ngồi ghế đàn thay vì đứng, tay đánh theo nốt, cầm đàn ghi-ta và dùi gõ. Camera lại gần khi vào bài.
- Đánh đàn không có thưởng. Sao và bài đã đàn lưu trên máy đang chơi. Người ở cùng nhà thấy dáng đánh đàn nhưng không nghe bài.
- Đã chơi thử cả bốn cách ở màn dọc, ngang và web 1272 x 605 trên máy ảo. Chưa kiểm tra: nghe bằng tai, độ trễ tiếng trên điện thoại thật và tai nghe bluetooth, nhịp hai bài Bắc kim thang và Lý cây đa.
## 27/12/2026 · Tổ Ấm: ngồi, nằm và dùng đồ chạm đúng món (PR 122)

- Ngồi: hông đặt đúng mặt đệm, lưng tựa vào lưng ghế, tay gác tay vịn, chân buông qua mép và đung đưa. Trước đây chân lún vào đệm. Ghế bập bênh lắc cùng người ngồi.
- Nằm: đầu trên gối, đắp chăn cùng màu giường phủ kín quần áo, một lúc thì nhắm mắt ngủ và thở đều. Ghế nằm phơi nắng thì ngả lưng.
- Dùng đồ: nhân vật đứng sát, tay chạm đúng chỗ. Bếp và bồn rửa cao thì có bục kê chân, món thấp thì quỳ xuống, bàn có ghế trống thì ngồi vào ghế. Tủ lạnh, tủ quần áo, ngăn kéo mở ra có đồ bên trong. Lấy nước thì mở tủ, cầm cốc, đóng tủ rồi uống. Cốc, gấu bông, thỏ bông, cầu tuyết, vịt được cầm lên thật.
- Đu thang: móc gối treo ngược và đung đưa. Võng: nằm trong lòng võng, gối tay sau đầu. Bàn bida có gậy.
- Đổi việc thì người chuyển tư thế dần thay vì nhảy. Người chơi khác cũng thấy như vậy.
- Đã xem từng món trên máy ảo và chạy trong Tổ Ấm ở khung 1272 x 605, 640 x 400 và 390 x 700, cả hai mức hình. Chưa thử trên điện thoại thật và chưa thử hai máy thật cùng lúc.
## 27/12/2026 · Tổ Ấm: hai cung điện Long Cung Đại Dương và Thiên Cung Phượng Hoàng (PR 119)

- **Long Cung Đại Dương**: ba tầng khảm xà cừ, mái vảy rồng, rồng vàng canh ngọc trên đỉnh, đàn cá, cá heo, sứa phát sáng, hai thác nước trước nhà. 4.500 kim cương, cấp nhà 11, kèm 142 món đồ.
- **Thiên Cung Phượng Hoàng**: điện ba tầng và hai lầu phụ, mái ngói lửa, phượng hoàng vỗ cánh trước vầng mặt trời, đèn trời bay lên. 260.000 vàng, cấp nhà 12, kèm 157 món đồ.
- Mỗi nhà có tường, sàn, mái, cửa và cửa sổ riêng. Giá và cấp mở sửa trong admin, nhóm Mẫu nhà trọn bộ.
- Phần trên mái cử động được. Khung xem thử tự lùi để thấy trọn đỉnh nhà, áp dụng cho cả năm mẫu cũ. Script vẽ ảnh mái chạy lại được.
- Đã mua, xem thử và dựng nhà trên máy ảo ở khung điện thoại dọc, ngang và máy tính. Cảnh nặng hơn cung điện hoàng gia khoảng 45%. Chưa thử độ mượt trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: sáu siêu xe đắt nhất (PR 118)

- Mua bằng vàng: Hắc Báo V12 (26.000, nhà cấp 8), Hải Vương GT (34.000, cấp 10), Long Xa Hoàng Đế bốn chỗ (45.000, cấp 12).
- Mua bằng kim cương: Kim Cương Hồng (650, cấp 9), Hỏa Long Thần Tốc biết bay (880, cấp 11), Phi Thuyền Tinh Vân biết bay (1.200, cấp 13).
- Lên và xuống xe thì cửa mở rồi khép lại, trừ phi thuyền. Lửa ống xả chỉ hiện khi xe chạy. Hỏa Long vỗ cánh. Bốn tiếng khởi động mới do máy tính tạo ra, không lấy bản thu của ai.
- Giá, cấp, tốc độ và điểm tiện nghi sửa trong admin, mục Con số.
- Đã lái thử cả sáu xe trên máy ảo, người lái hiện đủ. Chưa thử trên điện thoại thật, chưa đi chung xe bằng hai máy thật, chưa ai nghe tiếng máy bằng tai.
## 28/12/2026 · Tổ Ấm: ba bộ Tele siêu phẩm (PR 121)

- Cửa hàng Hiệu ứng Tele có nhóm Siêu phẩm: Phượng Hoàng Lửa 900, Song Long Chầu Nguyệt 1.400, Cổng Thần Vũ Trụ 2.200 kim cương. Giá sửa trong admin ở nhóm Hiệu ứng Tele.
- Mỗi bộ dài 4 đến 5 giây, trời tối lại, có tiếng riêng, chạy cả lúc rời đi và lúc tới nơi khi về nhà. Rồng quấn trước và sau nhân vật, nhân vật luôn thấy rõ.
- Bạn cùng nhà cũng thấy hiệu ứng, chỉ tối quanh người vừa tới. Máy chậm tự giảm số điểm ảnh của hiệu ứng.
- Đã chạy bài test mua, trang bị, Tele ở bốn cỡ màn và xem trên máy ảo. Chưa đo độ mượt, chưa nghe tiếng trên máy thật.

## 27/12/2026 · Tổ Ấm: dựng lại thú ngân hà, hết lộ khung và chớp giật (PR 120)

- Hươu, kỳ lân, cáo, sư tử, cá voi mẹ và con, cá đuối, sứa đều dựng lại từ đầu. Thân liền khối có cơ, mặt, tai, móng. Da là trời sao nhiều lớp có chòm sao và thiên hà nhỏ, viền sáng, bờm và đuôi bằng lụa sáng bay theo gió. Mỗi loài một màu: hươu xanh, kỳ lân tím hồng, cáo ba đuôi xanh lục, sư tử lửa. Ban ngày cùng mẫu đó màu ngọc trai và vàng.
- Hết lộ khung: trước đây thân ghép từ nhiều mảnh chồng nhau và trong suốt khi hiện ra hoặc mờ đi nên thấy phần bên trong. Giờ thân kín, chỉ mặt ngoài được vẽ.
- Hết giật: đường bay cong liền thay vì gãy khúc, không nhảy khi giờ máy chủ được chỉnh hoặc khi nhà bên hiện thêm. Rồng và cá voi dựng sẵn lúc tải nên không khựng ở lần đầu.
- Hết chớp: đốm sao trên thân không nhấp nháy khi ở xa. Camera thấy đủ xa để không cắt mất thú.
- Đã xem trong Tổ Ấm ở khung web 1272 x 605, điện thoại dọc và ngang trên máy ảo, ban ngày và ban đêm. Chưa đo độ mượt trên điện thoại thật. Cảnh ngắm đàn thú vẽ khoảng 420 nghìn tam giác, trước là khoảng 70 nghìn.

## 27/12/2026 · Tổ Ấm: ngoại cảnh vũ trụ, cực quang quanh năm (PR 117)

- Ban đêm: cực quang nhiều lớp cả bốn mùa, mỗi mùa một bộ màu, ánh màu hắt nhẹ lên mái và cỏ. Dưới đảo có ngân hà xoay chậm. 12 cung hoàng đạo quanh trời lần lượt sáng lên. Tinh vân và dải ngân hà vẽ lại, nhiều sao hơn.
- Ban ngày: trời chuyển từ tím hồng, xanh ngọc tới lam, có dải lụa ánh sáng, mây ánh ngũ sắc, quầng cầu vồng quanh mặt trời, sao lấp lánh và xoáy mây ngọc dưới đảo. Hoàng hôn có bảng màu riêng.
- Đảo: thác chảy quanh mép đất, ban đêm là ánh sao. Đáy đảo có cụm pha lê phát sáng, đá không còn đen kịt. Nhà bên cạnh cũng có.
- Chỉ đổi hình ảnh, không đổi luật hay bản lưu. Đã xem ngày, hoàng hôn, đêm, mưa, tuyết ở khung ngang và dọc bằng GPU giả lập. Chưa đo độ mượt trên điện thoại thật.

## 27/12/2026 · Thời trang: tám set đồ bơi đi biển (PR 116)

- Nữ: Dưa Hấu Mát Lạnh, Công Chúa Vỏ Sò, Kẹo Sọc Thủy Thủ, Dâm Bụt Hawaii. Nam: Dứa Nhiệt Đới, Tay Lướt Sóng, Cứu Hộ Bãi Biển, Đảo Dừa Nắng. Mỗi set có áo, váy hoặc quần, dép hở, đồ đeo lưng, đồ đội đầu và kiểu tóc, mua lẻ hay mua cả bộ đều được.
- Nhân vật dáng trẻ con nên đồ bơi che kín thân: nữ áo liền kèm váy bơi, nam áo bơi kèm quần bơi.
- Mặc đủ set thì có nền Bãi biển nắng. Giá cả bộ từ 3.500 đến 5.330 vàng, sửa trong admin mục Quần áo.
- Đã xem trong tủ đồ trên máy ảo màn dọc và ngang, chạy bài test bộ đồ. Chưa thử độ mượt trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: Tele về nhà, hiệu ứng Tele hết chéo (PR 115)

- Đang ở nhà người khác, bấm nút quay lại hoặc Về nhà mình thì hiệu ứng Tele chạy ở chỗ đang đứng rồi chạy lần nữa trước cửa nhà mình. Dùng mẫu đang trang bị. Bấm quay lại nhiều lần không thoát ra sảnh.
- Vòng sáng Tele nằm đúng mặt đất theo góc camera. Trước đây nó luôn dẹt như nhìn ngang nên trông nghiêng khỏi sân khi camera ở trên cao.
- Ngôi sao trong vòng không xoay lệch nữa. Hoa sen, nhật thực, thiên hà, mây và đốm sáng cân hai bên, nét vẽ đều.
- Đã chạy bài test Tổ Ấm liên quan, xem ba góc camera ở khung máy tính, điện thoại dọc và ngang trên máy ảo. Chưa thử trên điện thoại thật.

## 27/12/2026 · Tổ Ấm: đồ nhà ai chỉ dùng ở nhà đó (PR 114)

- Khách vẫn lái, cưỡi, bay thử được xe trong nhà bạn, nhưng không đem qua cầu về nhà mình hay sang nhà khác. Tới cầu, nút ghi Xe ở lại đây. Bấm thì xe về chỗ cũ, khách đi bộ qua. Đang bay thì hạ xuống trước.
- Xe của chính mình vẫn lái sang nhà bạn và lái về như cũ.
- Bảng Ai được dùng đồ nói rõ khách không đem xe về được.
- Đã thử trên máy ảo màn dọc và ngang, xe chạy và xe bay. Chưa thử bằng hai điện thoại thật.

## 27/12/2026 · Sảnh: Tổ Ấm lên bãi cỏ, Danh Vọng xuống thanh dưới (PR 113)

- Tổ Ấm và Sảnh Danh Vọng đổi chỗ cho nhau. Tổ Ấm là hình ngôi nhà lớn cạnh Vườn Hộ Vệ, giữ số báo có khách và dấu lên cấp. Danh Vọng nằm giữa Thời trang và Nhiệm vụ.
- Khi có nhóm, Tổ Ấm vẫn ở sảnh. Màn ngang thu nhỏ Tổ Ấm và Vườn Hộ Vệ để không che các bạn trong phòng.
- Đã xem trên máy ảo ở tám cỡ màn dọc và ngang, có mục tiêu và có nhóm. Chưa thử trên điện thoại thật.

## 27/12/2026 · Tổ Ấm: đồ bay không xuyên nhà, ngoại cảnh nhiều phía, lời mời ngắm thú ngân hà (đẩy thẳng main, không PR)

- Đệm mây và mọi món biết bay lên cao hơn mái rồi mới qua nhà. Đặt trong phòng thì lướt ra bằng cửa. Hạ xuống luôn chọn chỗ trống ngoài mái. Trước đây độ cao bay thấp hơn mái dốc và vừa lên vừa đi ngang.
- Dải thú, rồng, cá voi và đàn hạc mỗi đợt đi một phía: sau nhà, trước nhà hoặc hai đầu phố. Cá đuối, sứa, tinh thể, cổng sao, khinh khí cầu vài phút đổi chỗ một lần. Bạn bè vẫn thấy giống nhau.
- Đàn thú chạy rải trên cả dải, năm làn, cao thấp và nhanh chậm khác nhau, mỗi đợt xếp lại.
- Khi đàn thú, rồng hoặc cá voi đi qua có lời mời ở trên màn hình. Bấm vào thì camera bay tới ngắm, bấm Góc cũ hoặc hết đợt thì về đúng góc trước đó.
- Đã chạy bài test Tổ Ấm, xem ngày, đêm, màn dọc, ngang và máy không có WebGL trên máy ảo. Chưa thử độ mượt trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: dời cả nhà (PR 112)

- Xây nhà có nút Dời cả nhà, cũng có trong Thêm. Bấm Trái, Tới, Lùi, Phải hoặc kéo thẳng ngôi nhà để xem trước, chỉ mất vàng khi bấm Dời nhà. Giá 100 vàng mỗi ô, admin sửa ở nhóm Tổ Ấm · Dời cả nhà.
- Mọi tầng, đồ trong nhà và đồ treo tường đi theo. Đồ ngoài sân đứng yên, món nằm trên chỗ mới được cất vào kho và có báo trước. Nhà không ra khỏi khu đất.
- Hoàn tác đưa nhà về chỗ cũ nhưng không trả lại vàng.
- Đã chạy bài test Tổ Ấm và thử trên máy ảo màn dọc, ngang, cả nhà lớn nhất. Chưa thử trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: tường tự ẩn ở mọi góc xoay (PR 111)

- Ở góc Tổng quát và lúc sửa nhà, xoay hoặc nghiêng tới đâu thì tường nằm giữa camera và phòng cũng tự ẩn. Trước đây, khi nhìn gần thẳng mặt nhà, tường bên và vách ngăn vẫn đứng che phòng. Nhà bên dùng cùng luật.
- Kiểm tra bằng nhà mẫu trong trình duyệt ở màn dọc và ngang. Chưa thử trên điện thoại thật.

## 27/12/2026 · Tổ Ấm: chữ Mới giữ tới khi mua (PR 110)

- Đồ, tường, sàn, mái, cửa, mặt đất, mẫu nhà trọn bộ và Kho báu mở ở cấp nhà hiện tại luôn có chữ Mới. Mua món nào thì món đó hết chữ. Nhà lên cấp nữa thì chữ Mới chuyển sang đồ của cấp mới.
- Kệ và dụng cụ còn đồ mới có chấm vàng, trang Tất cả loại đồ cũng ghi Mới ở từng nhóm. Bộ lọc Mới mở và bảng liệt kê khi lên cấp bỏ những gì đã mua.
- Nhà cấp 1 không gắn chữ Mới vì mọi thứ đều mới.
- Sửa lỗi người chơi mới mở Tổ Ấm lần đầu không thấy bảng chọn nhà.
- Đã chạy bài test Tổ Ấm và thử trên máy ảo màn dọc, ngang. Chưa thử trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: nút T1, T2, T3 đổi tầng cho cả dãy nhà (PR 109)

- Ở góc Tổng quát, bấm T1, T2, T3 thì nhà đang đứng và các nhà bên cùng hiện một tầng, tường cắt theo cùng một kiểu. Nhà thấp hơn hiện tầng cao nhất của mình. Nhà mình một tầng vẫn xem được tầng trên của nhà bên.
- Bỏ nút Xem tầng và bảng chọn tầng riêng từng nhà. Đổi tầng giữ nguyên camera, chỉ dời khi phòng cần xem nằm ngoài màn hình.
- Kiểm tra bằng nhà mẫu trong trình duyệt ở màn dọc và ngang. Chưa thử trên điện thoại thật. Bài thử lái xe tay ga ở màn 844 × 390 đã lỗi từ trước đợt này vì chạm trúng gợi ý góc thứ nhất, chưa sửa.

## 27/12/2026 · Tổ Ấm hiện điều kiện đặt thang, xem tầng nhà bạn và làm rõ dải thú (đẩy thẳng main, không PR)

- Từ khi mở T2, kệ Cầu thang nằm ngay sau Kho. Phòng khách cũng có bốn mẫu mới. Thẻ ghi tầng đi, tầng đến và cấp nhà cần có cả khi đã mở. Bộ lọc Mua được loại thang chưa thể đặt ở tầng đang chọn.
- Xem tầng nhà bên từ góc Tổng quát. Khi ghé nhà bạn, nút tầng mở mái, bỏ tầng trống và tìm phòng ở xa cổng. Tầng kín chỗ vẫn xem được. Hiển thị người và đồ theo tầng đang xem.
- Giữ dải thú sáng khi mây, sương hay mưa, làm rõ các vệt mảnh ở xa. Giữ lịch hiện một phút, nghỉ năm phút.
- Kiểm tra bằng nhà mẫu trong trình duyệt dọc và ngang, cảnh WebGL có sương, các bài thử Tổ Ấm và bảng số. Chưa thử trên điện thoại thật hoặc với hai người chơi thật.

## 27/12/2026 · Tổ Ấm: gạch lát và giấy dán tường tính theo ô (PR 108)

- Lát bao nhiêu ô, dán bao nhiêu mảng tường thì trả bấy nhiêu. Nút mua ghi rõ số ô và số vàng, thẻ mẫu ghi giá một ô hoặc số ô còn lại. Bóc ra thì số ô quay về, dùng chỗ khác không mất tiền.
- Giá một ô bằng giá mẫu cũ chia 20, admin sửa số 20 ở nhóm Gạch và giấy dán tường tính theo ô.
- Mẫu đã mua trước đây, mẫu khách tặng, mẫu đi kèm nhà trọn bộ và mẫu miễn phí dùng không giới hạn. Mái và đất vẫn mua một lần cho cả nhà.
- Xây thêm phòng mà hết ô thì phần mới dùng mẫu thường, có báo.
- Mẫu mua theo ô phải dùng ít nhất 4 ô mới được tính điểm ấm cúng.
- Đã chạy bài test Tổ Ấm và thử trên máy ảo màn dọc, ngang. Chưa thử trên điện thoại thật.

## 27/12/2026 · Tổ Ấm thêm bốn mẫu cầu thang và cách xây lên T3 (đẩy thẳng main, không PR)

- Kệ Cầu thang gồm mẫu gỗ cũ, Trúc Xanh, Hoa Đào, Hoàng Gia và Ngân Hà. Giữ mã đồ cũ, thêm giá và điểm ở cuối bảng quản trị.
- Ưu tiên chỗ có lối ở cả hai đầu, tránh đặt chồng lên lỗ thang tầng dưới. Kiểm tra đồ chắn lối sau khi xếp đủ đồ. Hướng dẫn đúng cấp nhà và tầng đặt thang.
- Đã thử vẽ T2, T3 và mua thang trên Chromium ngang, dọc. Kiểm tra đường đi hai chiều sau khi lưu và mở lại ở bốn hướng xoay. Chưa thử trên điện thoại thật.

## 27/12/2026 · Tổ Ấm: ngắm trời và thấy nhà bạn đổi theo bản lưu (đẩy thẳng main, không PR)

- Dải cầu vồng ban ngày và dòng sao ban đêm hiện 60 giây, nghỉ 5 phút. Đổi đường chạy mỗi đợt, giảm trung bình 20% đàn thú, có bản nhẹ cho máy không có WebGL.
- Bỏ đảo trang trí xa, vẽ cá đuối, thêm ánh sáng trên sứa và cá voi, đổi mây và tinh vân. Trong Chụp ảnh có nút Ngắm trời và trở về góc cũ.
- Tăng tiếng nền riêng trong Tổ Ấm, tiếng rồng, cá voi và còi. Người ở cùng nhà hoặc nhà bên nghe còi và khởi động xe theo loại xe, không vọng lại cho tài xế.
- Bản vẽ cập nhật sau khi máy chủ lưu, kể cả khi điểm không đổi. Nối lại thì lấy bản mới. Đã thử hai phiên Chromium với máy chủ mô phỏng, chưa thử trên điện thoại thật và mạng di động.

## 27/12/2026 · Tổ Ấm: năm mẫu nhà trọn bộ (PR 107)

- Xây nhà có nút **Mẫu nhà trọn bộ** ở công cụ Phòng và Mái, mục Thêm cũng có. Mua một lần là có cả nhà, mẫu tường, cửa, mái riêng và đồ bày sẵn.
- Năm mẫu: Biệt thự trong suốt 45.000 vàng (cấp nhà 5), Lâu đài cổ tích 68.000 vàng (cấp 7), Lâu đài pha lê 1.800 kim cương (cấp 8), Cung điện hoàng gia 120.000 vàng (cấp 9), Cung điện ngân hà 2.800 kim cương (cấp 10).
- **Xem thử** dựng nhà ngay trên đảo để xem ban ngày, ban đêm và từng tầng, chưa mất tiền. Nhà chưa đủ cấp vẫn xem thử được.
- Khi dựng, đồ cũ về Kho, nhà cũ vào ô Bản thiết kế còn trống, hoàn tác được. Dựng xong vẫn sửa mọi thứ như nhà thường.
- Giá và cấp mở sửa trong admin ở nhóm mẫu nhà trọn bộ. Máy chủ tự tính tiền, không tin số từ máy người chơi.
- Đã chạy bài test Tổ Ấm và thử mua, dựng, hoàn tác trên máy ảo, dọc và ngang. Chưa thử trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: đặt đồ lên ghế, treo tivi, cửa không đè cửa sổ, mua một dùng một (PR 105)

- Hơn 80 món bàn, ghế, sofa, giường, tủ cho đặt đồ lên, đồ nằm đúng mặt. Ghế đang để đồ thì không ngồi được.
- Tivi, khung ảnh, đầu lân, đàn ghi-ta, gương đứng, kệ ô vuông, kệ sách thấp, bồn hoa dài treo được lên tường: kéo lên tường hoặc bấm **Treo tường**, **Đặt xuống**.
- Cửa ra vào và cửa sổ không đặt đè lên nhau. Đồ treo không che cửa, trừ rèm và dây trang trí. Thêm **Gỡ cửa** ở đầu bảng Cửa.
- Cửa và cửa sổ có giá tính từng cái như đồ đạc, gỡ ra thì gắn lại chỗ khác không mất tiền. Cửa đã gắn từ trước giữ nguyên.
- Chín món cơ bản miễn phí, đặt bao nhiêu cũng được: ghế đôn tròn, giường đơn, bàn ăn nhỏ, ghế ăn, đèn bàn, thảm chùi chân, bụi cây tròn, hàng rào gỗ trắng, lối đá. Admin đổi ở nhóm Đồ trang trí, cột **Miễn phí**.
- Đã chạy bài test Tổ Ấm và thử trong trình duyệt màn dọc, ngang, máy tính. Chưa thử trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: dải ngân hà có đàn thú chạy, cá voi mới và nhiều cảnh vật ngoài trời

- Ban đêm có dải ngân hà chảy sau dãy nhà, đàn hươu, kỳ lân, cáo và sư tử ngân hà chạy dọc trên đó. Thêm cổng sao, sứa phát sáng, tinh thể trôi và đảo bay có thác nước.
- Cá voi ngân hà lớn hơn, có xoáy ngân hà trên thân, vây tinh thể, dải sáng sau vây và vòng bụi sao. Đi cả đàn bốn con và ở lại khoảng 87 giây, trước đây khoảng 42 giây.
- Ban ngày dải ngân hà thành suối mây cầu vồng với đàn thú màu ngọc trai. Thêm khinh khí cầu và đàn hạc bay.
- Tất cả ở xa ngoài đảo, chạy theo giờ máy chủ nên mọi người thấy giống nhau. Trời xấu thì mờ đi.
- Mức hình Thấp chỉ có đảo bay và khinh khí cầu, chưa có dải ngân hà và đàn thú.
- Đã thử trên máy ảo ở bốn mùa, ngày và đêm, dọc và ngang. Chưa đo độ mượt trên điện thoại thật.

## 27/12/2026 · Tổ Ấm: mặt và đồ nhân vật đổi theo ánh sáng (PR 106)

- Mặt, tóc, quần áo và Pet sáng theo đúng chỗ đang đứng: rực ngoài nắng, ấm lúc hoàng hôn, xanh dịu ban đêm, vàng cạnh đèn và nghiêng sáng về phía đèn. Trước đây gần như một màu ở mọi nơi.
- Đứng dưới bóng cây, bóng tường thì tối đi. Đêm vẫn giữ mức sáng tối thiểu để thấy mặt.
- Bạn bè trong Tổ Ấm sáng theo chỗ của họ, không theo chỗ của mình. Phần phát sáng của trang phục vẫn sáng ban đêm.
- Sửa lỗi bóng nhân vật bị bỏ lại chỗ cũ khi đi.
- Đã xem ảnh chụp ở nhiều chỗ, năm kiểu trời, bốn bộ Hào Quang, mức hình cao và thấp trên máy ảo. Máy không có GPU dùng bộ vẽ CPU nên chưa có phần này. Chưa thử độ mượt trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: góc thứ nhất trong nhà nhìn như nhà thật

- Góc thứ nhất có đủ tường, trần nhà và mái, từ sân nhìn vào cũng thấy cả căn nhà. Trước đây tường bị cắt và nhìn thấy trời qua đầu tường.
- Góc nhìn bớt rộng nên phòng không còn méo khi cầm ngang máy. Pet đứng sát mắt không che màn hình.
- Khi bước vào nhà, cạnh nút camera hiện gợi ý **Xem bằng góc thứ nhất**. Bấm là đổi, bấm dấu đóng thì không nhắc lại trong lần chơi đó.
- Ở góc thứ nhất, nút xem tường và xem mái được ẩn vì không cần.
- Đã thử trên máy ảo ở 390x844, 844x390 và 320x568, nhà một tầng và hai tầng. Chưa thử trên điện thoại thật.
## 27/12/2026 · Tổ Ấm báo khi nhà lên cấp được và chỉ những gì vừa mở (PR 103)

- Đủ điểm ấm cúng và đủ vàng thì bảng tên nhà ngả vàng, có vệt sáng và mũi tên. Đang dạo chơi thì sao bay quanh nhà rồi hiện cửa sổ mời nâng cấp, mỗi cấp hỏi một lần cho tới khi mở lại game. Đang trang trí hay xây thì chỉ nhắc bằng một dòng chữ.
- Nút Tổ Ấm ở sảnh có dấu ↑ khi nhà nâng được.
- Nâng xong có pháo hoa, giấy màu, rồi cửa sổ **Cấp này đã mở**: tầng mới, đất, xe, đồ, Kho báu, Khách quý, mẫu tường, sàn, mái. Mỗi dòng nói cách dùng và có nút đưa tới đúng chỗ. Món mới trong danh sách có chữ **Mới**. Xem lại trong bảng nâng cấp nhà.
- **Tất cả loại đồ** có thêm bộ lọc **Mới mở**.
- Đã chạy các bài test Tổ Ấm và xem trên máy ảo rộng 320, 390, 667, 1280. Chưa thử trên điện thoại thật.
## 27/12/2026 · Tổ Ấm: xây nhà tự nối và có nút soát chỗ thiếu (PR 102)

- Vẽ phòng gần phòng cũ thì tự dính vào tường chung, không còn khe 1 ô. Vẽ tường gần tường khác thì tự nối, có ghi còn hở đầu nào. Kích thước hiện ngay lúc kéo.
- Sàn mới tự lấy mẫu của sàn bên cạnh. Muốn mẫu khác thì chọn trong danh sách sàn, chọn **Theo sàn bên cạnh** để quay lại.
- Công cụ mới **Nối**: kéo tường để nới hoặc thu phòng, cửa và tranh đi theo tường. Chạm tường giữa hai phòng để thông.
- Xây còn thiếu thì có nút **Còn … chỗ chưa xong**: tường hở, thiếu gạch, phòng chưa có cửa, tầng trên chưa có cầu thang. Bấm vào thì camera đưa tới nơi, sửa từng chỗ hoặc **Sửa hết**. Chỗ cố ý thì chọn **Để vậy**.
- Sửa mái tầng dưới còn dính khi xây lầu: chỗ tầng trên đã che, kể cả ô thông tầng và lỗ cầu thang, không còn mái chui lên. Mái tầng trên che kín cả ô thông tầng.
- Mọi thao tác hoàn tác được. Không đổi giá hay luật tính điểm.
- Đã chạy các bài test Tổ Ấm và thử trên máy ảo từ 320 tới 1024, dọc và ngang. Chưa thử trên điện thoại thật.

## 27/12/2026 · Tổ Ấm: chủ nhà chọn ai được dùng đồ

- Trong Tổ Ấm, nút ba chấm có mục **Ai được dùng đồ**: Bạn bè (mặc định), Tất cả mọi người, Chỉ mình tôi. Áp dụng cho ngồi, nằm, chơi, lái xe, bật đèn, phát nhạc. Đi lại và cầu thang luôn dùng được.
- Bạn bè là người mà chủ nhà đã sang thăm nhà hoặc vườn, tối đa 24 người gần nhất.
- Khách không được dùng thì thấy chữ **Chỉ xem** cạnh tên nhà và lý do khi chạm vào đồ. Chủ nhà đổi lúc khách đang ở đó thì khách biết ngay, đang ngồi hay đang chơi thì dừng.
- Chủ nhà không ở Tổ Ấm thì khách qua cầu có thể thấy lựa chọn cũ tới 10 phút. Ghé chơi từ danh sách bạn luôn lấy lựa chọn mới.
- Chưa thử trên hai điện thoại thật.

## 27/12/2026 · Tổ Ấm: rồng và cá voi chỉ bay ngoài trời, mọi người thấy chung một con

- Rồng và cá voi ngân hà bay vòng phía sau các nhà, cách mép đảo vài mét, không bao giờ bay vào đất hay vào trong nhà. Trước đây mỗi máy tự vạch đường bay theo camera của mình.
- Ai ở cùng nhà hoặc ở nhà bên cạnh thấy cùng một con, cùng lúc và cùng chỗ, tính theo giờ máy chủ. Vào giữa chừng thì thấy đoạn còn lại, đi qua cầu thì rồng vẫn ở nguyên chỗ.
- Rồng gầm một lần khi đang bay tới và một lần khi ngang nhà.
- Khi rồng ở ngoài khung hình, game không vẽ thêm.
- Đã chạy bài test nest liên quan, thử hai người chơi ở hai nhà cạnh nhau trên máy ảo, màn dọc và ngang. Chưa thử hai điện thoại thật.

## 27/12/2026 · Tổ Ấm: bỏ Cát trăng, thêm đất và gạch đẹp (PR 101)

- Bỏ đất **Cát trăng**, thay bằng **Đồng hoa sao** phát sáng ban đêm. Nhà đã mua Cát trăng tự có Đồng hoa sao, không mất tiền.
- Thêm ba loại đất: Thảm anh đào, Đồng oải hương, Sân ngọc hoàng cung.
- Thêm bảy loại gạch lát sàn: terrazzo (miễn phí), khối lập phương, lục giác viền vàng, men lam Bát Tràng, vảy ngọc trai, sao Địa Trung Hải, cực quang (phát sáng ban đêm).
- Giá và cấp mở sửa được trong admin ở nhóm Mặt đất và Sàn nhà. Nếu admin từng sửa giá Cát trăng thì giá đó áp cho Đồng hoa sao.
- Chưa kiểm tra trên điện thoại thật.

## 27/12/2026 · Sửa theo báo cáo rà soát, đợt 4: phim hỏi trước, giữ đăng nhập, chụp ảnh chọn bằng hình (PR 100)

- Phim mở đầu hỏi trước khi tải: bản nhẹ 18 MB hoặc bản nét 2K 73 MB. Phim đã có trên máy thì phát ngay.
- **Giữ đăng nhập 7 ngày** bật sẵn, tải lại trang không phải nhập mật khẩu. Dùng máy chung thì bỏ chọn, máy nhớ lựa chọn này.
- Sảnh không ai chạm 45 giây thì hỏi máy chủ mỗi 10 giây thay vì 2,5 giây. Chạm lại là cập nhật ngay.
- Nút **Tài khoản** ở sảnh chỉ hiện khi hết phiên, chưa lưu được hoặc mất kết nối. Bình thường mở trong **Cài đặt**.
- Phòng: khách có một nút vàng đúng việc cần làm. Khi có bạn mở phòng ảnh, khách thấy thông báo và nút **Vào chụp ảnh**. Cửa sổ mời bạn của chủ phòng có nút chính **Chọn trò**.
- Chụp một mình và Chụp nhóm chọn tư thế, biểu cảm, phông, đạo cụ, góc máy, ánh sáng bằng hình nhỏ (`picture-choices.js`). Màn nhỏ thấy đủ ảnh và nút chụp.
- Thành tựu Vườn Hộ Vệ có **Nhận tất cả**. Bảng xếp hạng gợi ý trò để chơi khi chưa có hạng.
- Đã chạy 225 bài test liên quan, 12 bài kiểm tra bản phát hành, 18 bài phim mở đầu, và xem trên máy ảo từ 320 tới 1366, dọc và ngang, có hai người chụp ảnh nhóm. Chưa thử trên điện thoại thật.

## 27/12/2026 · Sửa theo báo cáo rà soát, đợt 3: giao diện đồng bộ, vào game nhanh hơn khi mạng chậm (PR 99)

- Vào game: trong lúc gõ tên và mật khẩu, máy tải trước các tệp của sảnh. Thanh tải luôn nhích, quá 9 giây thì báo mạng chậm. Sảnh hiện đủ hình một lần thay vì từng mảng, mã của đảo và bể cá tải sau.
- Màn đăng nhập có ba bạn nhỏ vẽ lại bằng mẫu nhân vật hiện tại (`scripts/welcome-art.mjs`). Logo tách rõ Bí và Ẩn.
- Mọi cửa sổ dùng một kiểu: đặt lại mật khẩu, thông báo, mua đồ, mời bạn, Sổ khám phá. Nút chính một màu vàng. Thông báo nổi không che hàng nút trên cùng và nằm trên cửa sổ vừa mở, ví dụ khi lên cấp cùng lúc nhận quà.
- Cách gọi thống nhất trong cả game. Mê cung và Tìm màu ghi **Một mình** vì không có đối thủ máy.
- Đảo Mây: chậu trống, khay hạt giống, dụng cụ và cửa sổ nhiệm vụ dễ đọc hơn. Đảo Pet dùng hết màn máy tính bảng.
- Bếp: nút chính màu vàng, thẻ món tự sang bước kế, máy quay rộng hơn khi nằm ngang. Pizza và trân châu vẽ lại.
- Caro và Bida: bàn không nhảy khi đổi lượt, tên dài kết thúc bằng dấu ba chấm. Tạo nhân vật có khung mặt gần hơn.
- Tổ Ấm: bỏ nhóm đồ trùng tên, **Quê Việt** và **Lễ hội** gom đủ món cùng phong cách, phong cách khác nằm trong **Tất cả**.
- Màn rộng 320, màn nằm ngang và các nút nhỏ: hết đè nhau, nút đủ lớn để chạm.
- Đã chạy hơn 400 bài test liên quan, 12 bài kiểm tra giao diện, và xem trên máy ảo từ 320 tới 844, dọc và ngang, có hai người chơi Caro. Chưa thử trên điện thoại thật và mạng di động thật.

## 27/12/2026 · Sửa theo báo cáo rà soát, đợt 2: nhìn rõ trong nhà, trò nhỏ có kết quả đầy đủ (PR 98)

- Tổ Ấm: hết sương mờ khi đứng trong phòng ở hai camera theo nhân vật. Ngoài vườn sương nhẹ và xa hơn. Tele tới nhà bạn thì đứng cạnh, không chồng lên bạn, và bảng tên thu nhỏ khi máy quay ở gần.
- Đảo Mây dùng chung mùa với Tổ Ấm, đổi mỗi 24 giờ. Nông sản được thưởng theo mùa cũng đổi theo. Trang mở từ trước bản này gửi lên thì máy chủ tính lại theo mùa mới, không mất thao tác.
- Mê cung và Bếp: camera tự lùi khi đứng sát tường hoặc sát bếp, không còn màn hình một màu.
- Bom Hoa: đếm ngược 3, 2, 1, sân tự phóng to trên màn nhỏ, thanh dưới ghi tim, điểm và số bom bằng hình. Đấu súng và Bom Hoa có bảng kết quả từng người, tên người thắng, nút **Chơi lại** và **Về sảnh**. Trong phòng, khách thấy câu chờ chủ phòng.
- Tìm màu có trang cách chơi, đồng hồ chỉ chạy sau khi bấm **Bắt đầu**, và chỉ ra ô khác màu trước khi hiện kết quả. Bida, Tìm màu và Mê cung dùng cùng một kiểu cửa sổ.
- Đón Pet thì trứng nứt ra và Pet hiện hình 3D. Pet đầu tiên, thắng trận và thoát mê cung có pháo giấy (`paper-rain.js`), tắt khi máy chọn giảm chuyển động.
- Số viết thống nhất: 10.455, 1,5, số lớn ở Đảo Mây rút gọn khi hết chỗ. Tên ở Sảnh Danh Vọng xuống hai dòng thay vì bị cắt.
- Đã chạy các tệp test liên quan và thử trên máy ảo ở màn 320 tới 844, dọc và ngang, có hai người trong một phòng. Chưa thử trên điện thoại thật.

## 27/12/2026 · Sửa theo báo cáo rà soát, đợt 1: không mất tiến độ khi mở hai máy (PR 97)

- Tài khoản mở ở máy khác thì máy cũ hiện cửa sổ **Phiên đăng nhập đã kết thúc** che cả game, chỉ có nút **Đăng nhập lại**. Trước đó cửa sổ này đóng được, người chơi chơi tiếp mà không có gì được lưu.
- Chat trong trận vừa khít màn dọc. Hàng đầu tự xuống dòng, giờ và điểm nằm ở dòng cuối, nút loa và mic rộng 44px.
- Thư trong Hộp thư có lề và giữ đúng chỗ xuống dòng của người viết.
- Bảng xếp hạng chỉ sáng một mục. Hồ sơ hiện tên người chơi thay cho tên nhân vật.
- Bảng **Vừa mở khóa** dùng đúng hình của từng loại đồ, kể cả quà lưu từ trước.
- Hết lỗi chữ "phần ăn ăn" và câu "Phần dư được giữ lại" bị nuốt mất chữ "Phần". Ban đêm trong Tổ Ấm ghi "trời quang", không ghi "trời nắng".
- Lai tạo cá xếp cặp ấp được và cặp ra loài mới lên đầu. Trước đó các cặp này nằm cuối.
- **Sắp mở**, mục tiêu và thông báo lên cấp bỏ qua trò mà chủ game đang tạm đóng.
- Hướng dẫn có hình cho mục **Chế độ chơi**.
- Đã kiểm tra trên máy ảo với hai máy cùng tài khoản, màn 320 tới 844, dọc và ngang. Chưa thử trên điện thoại thật.

## 27/12/2026 · Sửa Tổ Ấm, trải nghiệm di động và lịch sử quản trị (đẩy thẳng main)

- Cất đồ giữ thông số từng bản, kể cả đồ đặt trên bàn. Thêm bảng chỉnh mẫu sau khi mua. Nút phụ cho đèn gắn trên vật dụng. Công tắc nhà lưu nhóm đèn sáng.
- Giữ xe ở tầng trệt, ưu tiên người đang tương tác khi dựng cảnh, đổi sang ghế phụ khi máy chủ phân ghế. Ẩn bớt nút lúc đi bộ.
- Tưới từng chậu và theo hàng. Chia thời gian dựng đồ, chuẩn bị Pet trước khi vào đảo, giảm nhịp vây cá xa và sửa phép đo bản đồ.
- Admin lọc các thay đổi cần kiểm tra, giao dịch và quà chung. Ghi giao dịch tự động trong cùng lượt cập nhật dữ liệu, tránh ghi trùng.
- Đã kiểm tra trên dữ liệu cục bộ. Chưa thử trên hai điện thoại thật hoặc với ngân hàng thật. Không đổi APK và khóa ký.

## 27/12/2026 · Tương tác đồ vật trong Tổ Ấm, tắt đèn cả nhà, mỗi món một dáng (PR 96)

- Lại gần món nào thì nút bên cạnh ghi món đó dùng để làm gì: ngồi, nằm, bật tắt đèn, mở nhạc, lên tầng, lái, chơi. Trước đó ghế, giường, đèn, cầu thang không có nút. Đang ngồi hay nằm có nút **Đứng dậy**, gạt cần đi thì tự thôi việc đang làm.
- Thêm hơn 70 việc với đồ trong nhà và ngoài sân, có cử chỉ, tiếng và đồ cầm tay: đọc sách, nấu, uống trà, gõ máy, tưới cây, chải đầu, đánh đàn. Sửa chỗ đứng và hướng của máy chạy bộ, kính thiên văn, trống, nhà kính, cây xăng. Nâng bảy ghế để nhân vật không chìm vào đệm.
- Nút bóng đèn cạnh nút bạn bè tắt hoặc bật hết đèn, chỉ chủ nhà thấy.
- Thăm nhà bạn chỉ hiện nút tầng khi nhà đó đã xây tầng trên.
- Trang trí bỏ Chỉnh, Tự do, Lái thử và Màu. Đồ đã đặt giữ nguyên màu, cỡ, độ nghiêng. Cất đi rồi đặt lại thì về dáng gốc.
- Năm đơn Khách quý từng đòi sơn màu đổi sang yêu cầu làm được: bày nhiều phong cách, đặt ghế cạnh lửa. Số thứ tự đơn và quà giữ nguyên.
- Sửa danh sách Khách quý bị các hạng chồng lên nhau, do trùng tên lớp CSS với nhãn Kho báu.
- Hai bài kiểm thử hay hỏng tùy lúc chạy đã chắc hơn: nhãn Đang mặc trong tủ đồ (đọc trước khi trình duyệt vẽ xong) và trời Tổ Ấm (đọc lúc thời tiết đang chuyển).
- Đã kiểm tra bằng máy xếp thử đạt 3 sao mọi đơn, bộ kiểm tra giao diện Tổ Ấm ở các cỡ màn dọc và ngang, lint, build. Chưa thử trên điện thoại thật và hai máy thật cùng dùng một món.
## 27/12/2026 · Bầu trời Tổ Ấm: vũ trụ, rồng, cá voi ngân hà, mây mới, trời chuyển dần (đẩy thẳng main, không qua PR)

- Ban đêm quanh đảo là vũ trụ tối: dải ngân hà, tinh vân tím hồng xanh, năm thiên hà xa, hành tinh có vành đai, hàng nghìn ngôi sao nhiều màu, sao băng bay ngang màn hình. Trăng, cực quang mùa đông giữ như cũ.
- Mỗi vài phút ban ngày có rồng vàng bay ngang, há miệng gầm và phun lửa sao. Ban đêm là cá voi ngân hà cùng cá voi con, để lại vệt sao. Mọi người thấy cùng lúc. Tiếng gầm và tiếng cá voi là bản thu của PR 95.
- Mây vẽ lại từ khối mây 3D, sáng tối theo mặt trời, có biển mây dưới đảo. Mỗi mùa một kiểu. Mây tan rồi tụ lại, không đổi hết cùng lúc.
- Thời tiết chuyển dần trong hai phút, mùa trong mười phút. Mây kéo tới trước rồi mới mưa, tạnh mưa rồi mây mới tan.
- Admin có thêm hai số ở nhóm **Ngày đêm, mùa và thời tiết**: thời gian trời chuyển và bao lâu có rồng hoặc cá voi.
- Mức hình thấp (vẽ bằng CPU) có sao, hành tinh, rồng và cá voi bản đơn giản, mây kiểu cũ.
- Đã thử bằng trình duyệt với GPU giả lập ở 390×844 và 844×390, nhà mở mái, nhà có mái, camera sau lưng, mức hình thấp. Chưa thử độ mượt lúc rồng bay trên điện thoại thật.
## 27/12/2026 · Âm thanh bớt lặp, thêm ngẫu nhiên (PR 95)

- Tiếng nền không còn là một vòng cố định. Lớp nền đều cắt khúc ngẫu nhiên, còn chim, cu gáy, dế, ếch, cú, gió, lá, giọt mưa, hải âu, bong bóng là từng tiếng lẻ, chọn ngẫu nhiên bản thu, lúc kêu, xa gần và trái phải.
- Tổ Ấm: giông có gió giật và sấm xa, bão tuyết có tiếng gió thay cho tiếng mưa, mùa đông ít chim. Trời đổi thì tiếng nền chuyển dần. Sấm có 5 bản. Hộp nhạc có 7 bài thay vì một câu, đàn và quả cầu mỗi lần một nét.
- Nhạc sảnh có 8 đoạn thay vì 4, thứ tự bốc thăm, thỉnh thoảng nghỉ 10 đến 26 giây. Nhạc mê cung và bắn súng đổi câu sau mỗi ô nhịp.
- Tiếng bấm, quà, nhạc cụ, giọng Pet: không phát lại bản vừa rồi, mỗi lần cao thấp và to nhỏ lệch một chút. Thêm bản thu cho 27 tiếng hay nghe.
- Thêm sẵn tiếng `nest:dragon` và `nest:whale` cho rồng và cá voi trên trời Tổ Ấm.
- Đã kiểm tra bằng 22 bài kiểm thử âm thanh, đo 386 tiếng trong Chromium và đo độ to, phổ âm của từng nơi. Chưa ai nghe bằng tai, chưa thử loa điện thoại thật.

## 27/12/2026 · Chat Tổ Ấm tách khỏi chat sảnh, lên tầng 2 dễ hơn (PR 94)

- Trong Tổ Ấm, nút chat mở kênh **Tổ Ấm** riêng, chung cho mọi người đang ở Tổ Ấm. Tin ở đó không hiện ở sảnh, tin sảnh không bật lên trong nhà. Số chưa đọc, bản nháp và tin cũ của hai kênh cũng riêng.
- Thẻ **Sảnh** vẫn nằm cạnh để xem hoặc nhắn khi cần. Lời mời vào phòng vẫn tới như trước. Đang có phòng thì có thêm thẻ **Phòng**.
- Tổ Ấm: đang dạo chơi mà bấm nút tầng còn trống thì vào thẳng Xây nhà ở tầng đó, có sẵn dụng cụ Phòng. Trước đó chỉ báo chưa có sàn. Đặt đồ lên tầng trống cũng nhắc vẽ phòng trước.
- Máy chủ thêm bảng D1 `nest_chat` (`drizzle/0013_nest_chat.sql`), giữ tin 12 giờ, không đổi bảng cũ.
- Đã kiểm tra bằng hai người chơi giả với mã máy chủ thật trong bộ nhớ, ở 390×844 và 844×390, ba thẻ ở 320×568 và 568×320. Chưa thử trên điện thoại thật.
## 26/12/2026 · Góc nhìn, đồ tương tác, Kho báu và Tele (đẩy thẳng main, không qua PR)

- Tổng quát thu nhỏ xem được các nhà đã tải và có nút quay lại nhân vật. Trang trí căn theo món, mở đúng khu vực, giữ góc rộng khi nối rào và tránh vật chắn. Xây nhà gọn bảng mẫu và góc nhìn.
- Chọn vị trí theo mô hình và kích thước, có kiểm tra chỗ cùng nhà, tầng, món và vị trí khi bấm đồng thời. Tách đệm giường tầng, chỗ ngồi, ghế lái và khách đi cùng. Sửa xích đu, cầu trượt, bập bênh, mâm xoay, bổ sung hoạt động phòng tắm và tách đường bơi.
- Liên Hoa Lưu Ly và Đền Tinh Tú có 16 mẫu mới, gồm hai quà đủ bộ. Năm hiệu ứng Tele mới, sửa trục sáng, vòng hoàng đạo màu trắng trong. Nền mở ứng dụng Android và biểu tượng vector mới ở mã nguồn.
- Đã thử bằng hồ sơ cục bộ, mô phỏng nhiều kết nối, kiểm tra giao diện dọc và ngang, lint và build GitHub. Chưa thử hết mọi phối cảnh, cỡ đồ, số người trên điện thoại thật và đường truyền di động. Chỉ kiểm tra bản Android ký thử, giữ APK phát hành 3.5.1.

## 27/12/2026 · Nút thoát các trò, hàng nút Bếp và nút gần cầu (PR 93)

- Theo trang 9 và 11 của báo cáo giao diện. Nút rời trò cùng một mũi tên và ghi nơi về: Về sảnh ở Cờ caro, Tìm màu, Mê cung, Bếp, và Chọn trò ở Bida, Tiến lên. Bảng tạm dừng của Đấu súng, Bom Hoa ghi Về sảnh, Vườn Hộ Vệ ghi Về bản đồ.
- Tạm dừng cùng hình và nằm ngoài cùng bên phải ở Đấu súng, Bom Hoa, Tìm màu, Vườn Hộ Vệ.
- Bếp còn 5 nút ở hàng trên. Chụp ảnh, động tác và góc nhìn vào Thêm, dấu ? đổi thành Gợi ý.
- Tổ Ấm: đang lái gần cầu thì nút qua cầu màu vàng, nút xuống xe màu nhạt và cách xa hơn. Mưa, tuyết phủ hết màn hình khi thăm nhà bạn. Tên chủ nhà vốn đã hiện cố định ở góc trên.
- Đã kiểm tra lint, build Pages, 139 bài kiểm thử liên quan, các bài giao diện và Chromium ở 320 × 568, 360 × 780, 568 × 320, 844 × 390. Chưa thử trên điện thoại thật.

## 27/12/2026 · Sửa giao diện điện thoại theo báo cáo UI/UX, phần Tổ Ấm và ba đảo (PR 91)

- Tổ Ấm: hai mục Khách quen và Khách quý hiện đủ, chia đôi chiều rộng. Trước đó chúng dùng chung lớp `nsWho` với ảnh đại diện bạn bè nên co còn 40 px.
- Đảo Pet: nút cho ăn luôn có hình món, kể cả màn 320, 360 px và ngang 568 px. Pet ăn hai món thì hình đứng trước số, chữ không chui dưới nút Ăn.
- Đảo San Hô: màn ngang hẹp tới 760 px đưa bốn mục cửa hàng xuống hàng riêng, không còn đè nhau 9 px. Lặn biển ghi rõ Quà chuyến lặn và Quà khảo sát, chạm vào hàng quà để xem tên từng món.
- Đảo Mây: Gieo hết, Tưới hết, Thu nhanh khi chưa dùng được vẫn mờ nhưng chạm vào thì báo lý do.
- Giữ nguyên thẻ Trứng bí ẩn: nút Mua đã nổi nhất khi chưa có trứng, và tỉ lệ nở nên thấy trước khi trả tiền.
- Đã kiểm tra lint, build Pages, 82 bài kiểm thử, 41 bài trình duyệt và ảnh ở 320×568, 360×780, 390×844, 568×320, 844×390, 1366×768. Chưa thử trên điện thoại thật.
## 27/12/2026 · Tạo nhân vật, Chọn trò và Thời trang trên máy nhỏ (PR 92)

- Tạo nhân vật: thanh mục lộ một phần mục Giày và mờ ở mép còn cuộn. Ô màu da ở máy hẹp xếp 7 ô một hàng, vùng chạm liền nhau: 43 × 41 px ở 360 × 780, trước là 36 × 39.
- Chọn trò: màn ngang thấp có cột nhóm bên trái, một chạm là tới Đảo Kỳ Bí. Còn trò bên dưới thì mép dưới mờ và có mũi tên. Dưới biển Đảo Kỳ Bí ở sảnh ghi "Vườn · Pet · Cá".
- Thời trang: viền vàng chỉ món đang thử, nhãn Đang mặc chỉ món đã lưu, hình móc áo chỉ món đã có. Ô chưa có ảnh hiện bóng áo, vẫn chọn và thử được trong lúc chờ.
- Đã kiểm tra lint, build Pages, 70 bài kiểm thử liên quan, 12 bài giao diện của bản phát hành và Chromium ở 320 × 568, 360 × 780, 390 × 844, 568 × 320, 844 × 390, 1366 × 768. Chưa thử trên điện thoại thật.

## 26/12/2026 · Trang quản trị dễ tìm và xác nhận hơn (PR 90)

- Theo trang 12 của báo cáo giao diện. Nút gửi thư ghi tên và mã người nhận, dính ở đáy màn hình khi cuộn, nút xác nhận cuối cũng ghi lại.
- Giá trang phục: thanh tìm kiếm dính theo khi cuộn, có số giá chưa xuất bản. Lọc lại thì danh sách về đầu.
- Thống kê: 14 ngày không ai chơi thì hiện "Chưa có lượt chơi được ghi nhận trong kỳ này." Ngày trong bảng không còn bị ngắt dòng trên điện thoại.
- Đã kiểm tra lint, build GitHub Pages, 12 kiểm thử quản trị và Chromium dọc, ngang với SQLite riêng. Chưa thử trên điện thoại thật.

## 26/12/2026 · Tele, góc nhìn, xe và cầu Tổ Ấm (đẩy thẳng main, không qua PR)

- Chat giữ nguyên vị trí và camera. Ba góc gồm tổng quát, sau lưng chỉ thu phóng và góc thứ nhất vuốt để nhìn. Chuyển công cụ trong nhà giữ giờ và thời tiết.
- Trong danh sách bạn ở sảnh và Tổ Ấm, Tele tìm đúng nhà và tầng kể cả khi bạn đang đi thăm. Xem thử năm hiệu ứng, mua bốn mẫu bằng vàng hoặc kim cương và trang bị lại miễn phí. Máy chủ kiểm tra tiền, quyền sử dụng và người cùng nhà.
- Thêm San Hô GT, Thủy Triều S, xe bay Cực Quang và sáu mẫu cầu, gồm đường mây và cầu vồng ngang. Mỗi bên tự chọn nửa cầu. Có thể lái xe qua và về, xe khách không được lưu vào nhà khác.
- Đã kiểm tra lint, build GitHub Pages, 135 kiểm thử liên quan và Chromium dọc, ngang. Đã thử Worker cục bộ với D1 riêng và ba kết nối WebSocket. Chưa thử trên điện thoại Android thật hoặc nhiều máy qua mạng công cộng.

## 26/12/2026 · Chọn người nhận, hiện tin mới khi đang chơi (đẩy thẳng main, không qua PR)

- Thư & thông báo hiện danh sách người nhận ngay, có tìm kiếm, xem thêm, chọn và đổi theo mã hồ sơ. Giữ loại tin sau khi gửi, luôn yêu cầu chọn lại người nhận.
- Sảnh báo mã tin mới của riêng tài khoản và toàn máy chủ. Game lấy thông báo chạy ngang và chấm đỏ báo thư chưa đọc ở lượt đồng bộ tiếp theo, không chờ danh sách bạn. Chỉ thư vào hộp thư. Có mạng trở lại hoặc quay lại game sẽ kiểm tra ngay.
- Đã kiểm tra lint, build Pages, 53 bài kiểm thử và Chromium dọc, ngang với SQLite riêng. Thử hai người trùng tên, chữ chạy khi đang online, thông báo không tạo thư và chấm đỏ hết sau khi đọc. Chưa thử trên Android thật hoặc gửi tin tới người chơi thật.

## 26/12/2026 · Một Pet đi cùng và thông báo toàn game (đẩy thẳng main, không qua PR)

- Tổ Ấm chỉ gọi đúng Pet đang đeo, giữ kiểu chạy hoặc bay và lựa chọn cho nghỉ. Ô Pet trống thì không hiện nút gọi. Khách cũng không tự chọn Pet mới ấp thay thế.
- Thông báo của admin chạy hết trên mọi màn hình trong game sau đăng nhập, kể cả chat và hộp thoại. Chạm xuyên qua dải chữ. Không có nút mở hay đóng. Thư và số chưa đọc hoạt động riêng.
- Kiểm tra lint, build Pages, kiểm thử Tổ Ấm và thư, Chromium dọc và ngang với tài khoản thử. Chưa thử trên điện thoại thật.

## 26/12/2026 · Mở Thời trang nét cao đỡ khựng (PR 89)

- Bấm vào Thời trang ngay khi vừa vào sảnh thì bộ đồ đầu tiên được đưa vào card đồ họa từng phần, mỗi khung một phần, thay vì cả bộ trong một khung. Hình vẽ ra không đổi.
- Đo trong Chromium với GPU giả lập, chế độ nét cao, bấm sau khi vào sảnh 0,9 giây: tác vụ dài nhất từ 230 đến 300 ms còn 70 đến 146 ms. Đổi lại nhân vật hiện chậm hơn khoảng 0,1 giây trên máy 60 khung một giây (ước tính 8 khung). Ở sảnh từ 6 giây thì tủ đã dựng sẵn, dài nhất khoảng 60 đến 80 ms.
- Chưa đo trên điện thoại thật.

## 26/12/2026 · Dạo chơi cùng Pet ở Tổ Ấm (đẩy thẳng main, không qua PR)

- Tách Pet khỏi nhân vật khi dạo chơi, ưu tiên loài đang đeo, giữ khoảng cách, tìm đường qua cửa và cầu thang. Thú chạy, loài có cánh bay, loài dưới nước lượn thấp. Khách thấy Pet chính và cấp đã lưu khi kết nối.
- Neo mặt trời, mặt trăng, cực quang, sao băng và cầu vồng trong không gian 3D. Trời vừa nắng sau mưa mới có cầu vồng, chỉ ban ngày và ngoài mùa đông. Vẽ lại viền đảo, bến đèn, cây, hàng rào, đèn và hộp thư ngoài sân.
- Kiểm tra `lint`, bản dựng Pages, bộ kiểm thử Tổ Ấm và thao tác trong Chromium bao gồm đi dạo, đổi góc nhìn, ghé nhà bạn. Chưa thử trên điện thoại thật.

## 26/12/2026 · Lâu đài hoàng đạo, sảnh và hộp thư (đẩy thẳng main, không qua PR)

- Nền hoàng hôn cho đăng nhập, giữ ba nhân vật. Màn tải tài nguyên trước phim có lâu đài, sao và vòng 12 cung xoay, tự dừng khi giảm chuyển động. Giữ màn vào đảo và APK 3.5.1.
- Vẽ lại ba cổng sảnh và các đảo sau cổng Đảo Kỳ Bí. Màn dọc vẫn có chỗ cho Danh Vọng. Bốn sảnh có tranh riêng sau nhân vật và bục 3D, nút chọn bằng ảnh và bảng Top 10 dễ đọc hơn.
- Phong bì báo số thư chưa đọc, lọc thư trước khi phân trang. Tách thông báo chạy ngang khỏi thư, huy hiệu và biên nhận. Chạm để xem, đóng bằng ×. Dùng mã đã xem theo thiết bị và tài khoản. Tối đa năm thông báo gần nhất trong 24 giờ. Admin có thể thu hồi từ lịch sử gửi. Không xóa dữ liệu cũ.
- Kiểm tra lint, build Pages, 117 bài kiểm thử liên quan và các luồng Chromium về phim, xoay màn hình, Hộ Vệ, Danh Vọng, admin gửi thư và thông báo. Xem cả CPU và WebGL giả lập. Chưa kiểm tra bằng điện thoại thật.
## 26/12/2026 · Sửa giao diện theo bản review 19 trang (PR 88)

- Bể cá: số cám và số ngọc là hai nhãn riêng, cho ăn xong đếm đúng. Phẩm đang chọn hết thì báo và chỉ vào kho cám.
- Quà lên cấp: mỗi tính năng có nút riêng, mục chơi được ngay đứng trước, mục còn thiếu ghi rõ thiếu gì (`door-needs.js`). Sảnh Danh Vọng mở cùng cấp với Bảng xếp hạng ở mọi lối vào.
- Sảnh máy nhỏ dọc: Chọn trò, Tạo phòng, Nhập mã chung một hàng để nhân vật to hơn. Đặt lại mật khẩu có mục chỉ chỗ lấy mã và chia hai cột khi nằm ngang.
- Chat trong trận khi nằm ngang mở thành một hàng câu nhanh, không che bàn. Bấm Nhắn tin mới mở khung lớn, trên khung có lượt và giờ. Vườn Hộ Vệ đưa chat vào cửa sổ Tạm dừng.
- Sổ Pet, trang Pet, Xưởng, dụng cụ vườn, bài trên tay Tiến lên và bảng xếp hạng xếp lại cho màn ngang 568 × 320. Tên phụ ở bốn sảnh Danh Vọng lên 12 px. Các nút nhỏ lên 44 px. Tìm màu có dấu ✕ và ✓. Sticker có thanh tiến độ. Lên cấp lúc hái chỉ hiện một dòng tin.
- Đo lại lần khựng ở Thời trang: chế độ tốc độ không có khung nào quá 60 ms, chế độ nét cao với GPU giả lập có một lần khoảng 250 đến 300 ms do dựng hình bằng CPU. Không sửa phần này.
- Kiểm tra bằng Chromium ngang và dọc với dữ liệu mô phỏng. Chưa thử trên điện thoại thật, nhất là bàn phím che ô nhập ở iPhone và Android.

## 26/12/2026 · Đảo Bí Ẩn 3.5.1 cho Android (đẩy thẳng main, không qua PR)

- Build và ký APK với biểu tượng Cổng Sao, tăng mã phiên bản lên 12. Giữ mã gói, chứng thư của 3.5.0, địa chỉ mở game và liên kết mời tại `https://biti1903.github.io/dao-bi-an/`.
- Cập nhật nút tải, hướng dẫn cài đè từ 3.5.0 và kiểm thử. Giữ bộ cài cũ cho các liên kết đã chia sẻ.
- Kiểm tra APK bằng apksigner, zipalign và aapt. Ảnh trích từ APK trùng từng điểm ảnh với bản 512 px. Chưa thử cài trên điện thoại thật.

## 26/12/2026 · Cổng Sao Trên Mây và logo Đảo Bí Ẩn (đẩy thẳng main, không qua PR)

- Vẽ lại đảo có thác nước hai tầng, cổng sao chuyển động, rương vàng và đèn trên bậc đá. Bỏ hai cây hồng. Màn ngang đặt đảo cạnh logo, màn dọc đặt đảo ở giữa.
- Trang `/dao-bi-an/` và game dùng chung màn tải. Giữ nguyên cảnh qua bước nhận CSS và mã đăng nhập, theo tiến độ thật, tắt hiệu ứng khi máy yêu cầu giảm chuyển động.
- Thay chữ hiệu ở đăng nhập và sảnh, biểu tượng web, ảnh đảo trong quản trị và biểu tượng trong mã nguồn Android. Không thay tệp APK đã ký.
- Thử Chromium với dữ liệu cục bộ, quay ngang và dọc, thử lại sau lỗi tải. Chưa đo trên điện thoại thật, chưa ký APK mới.

## 26/12/2026 · Sảnh Danh Vọng của ba đảo và Tổ Ấm (đẩy thẳng main, không qua PR)

- Mở thẳng Đảo Mây, chuyển qua Đảo Pet, Đảo San Hô và Tổ Ấm trên một hàng. Mỗi bảng có Top 10 riêng. Bỏ bảng tổng và sáu mục khác khỏi Danh Vọng. Vị trí VIP để trống đến khi mở nạp.
- Bỏ việc đọc điểm PvP, doanh số và tủ đồ khi tính hạng. Loại bộ nhớ đệm cũ, tính hạng cá nhân theo cả tiêu chí phụ, giữ tim để cổ vũ. Giữ nguyên dữ liệu người chơi và các BXH bên ngoài.
- Phóng lớn nhân vật, dọn giữa bục, thêm vườn cây và cối xay, lâu đài mây, vòm san hô, phố đèn. Tách bảng tên khỏi nút, giữ người đang xem khi xoay màn hình. Cảnh xa trên màn ngang dùng chung một khối tĩnh.
- Kiểm tra bằng SQLite cục bộ và Chromium ngang, dọc với dữ liệu mô phỏng. Chưa đo trên điện thoại thật hoặc ở tải cao với đông người chơi.

## 26/12/2026 · Làm lại hai camera Tổ Ấm (đẩy thẳng main, không qua PR)

- Góc tổng quát: một ngón kéo đất đi theo ngón tay, thả tay thì trượt nhẹ rồi dừng. Hai ngón chụm để phóng to và vặn để xoay quanh đúng chỗ giữa hai ngón. Lúc vào nhà thấy cả căn nhà. Càng lại gần góc nhìn càng thấp. Kéo quá mép đảo thì tự quay lại.
- Góc theo người: camera đứng sau lưng như game phiêu lưu, vuốt để nhìn quanh, chụm để lại gần hay ra xa, tự xoay êm về sau lưng khi đi. Vướng tường, tủ, cây thì camera tiến lại gần hoặc nhìn từ trên xuống, không đâm xuyên.
- Góc theo người có cần gạt để đi, trượt dọc tường, vào cửa và lên xuống cầu thang. Vừa đi vừa vuốt được. Chạm sàn để đi vẫn dùng được như cũ.
- Lái xe, bay cũng theo hai góc mới. Lúc trang trí, xây, sơn thì kéo chỗ trống để dời góc nhìn.
- Máy tính: kéo chuột trái để dời, chuột phải để xoay, lăn để phóng về phía con trỏ, giữ phím mũi tên hoặc WASD để đi.
- Tường cắt theo hướng nhìn được giữ lại một lúc nên xoay qua xoay lại không phải dựng lại.
- Sửa lời hướng dẫn, bảng Cách chơi. Thêm `nest-camera.js`, `tests/nest-camera.test.mjs` và bài thử vuốt bằng hai ngón trong `scripts/check-nest.mjs`.

Đã kiểm tra trên máy ảo: vuốt, chụm, vặn, cần gạt ở màn 320, 390 dọc và 667, 844 ngang, cả bản vẽ không có card đồ họa. Chưa kiểm tra: cảm giác tay và độ mượt trên điện thoại thật.
## 26/12/2026 · Tổ Ấm: người chơi thấy nhau (PR #86)

Trước đây Tổ Ấm chỉ tải ngôi nhà của bạn bè, chưa từng gửi vị trí người chơi, nên hai người cùng một nhà cũng không thấy nhau.

- Ở cùng nhà hoặc đứng ở hai nhà cạnh nhau đều thấy nhân vật của nhau, có tên trên đầu và một Pet đi theo.
- Thấy cả lúc bạn đi, lên tầng, ngồi, nằm, lái xe, chơi đồ ngoài sân và đi qua cầu.
- Có người sang nhà thì hiện lời báo. Ai vào sau tự đứng tránh sang bên.
- Khi có từ 12 nhà trở xuống, mọi người dùng chung một dãy nhà, nên nhà bên cạnh của người này cũng là nhà bên cạnh của người kia.
- Phòng đơn khách vẫn là chỗ riêng. Không đổi luật, giá, thưởng hay bản lưu.

Đã kiểm tra trên máy ảo với máy chủ Cloudflare chạy cục bộ: hai và ba tài khoản cùng lúc, đi qua cầu, xe, xích đu, giường, ghế, mất mạng rồi nối lại, cùng tài khoản trên hai máy. Chưa kiểm tra: điện thoại thật, mạng di động, trên 3 người cùng lúc. Trên máy yếu vẽ bằng CPU thì không có tên trên đầu và chỉ thấy tối đa 2 người.
## 26/12/2026 · Hàng rào và đồ trong Tổ Ấm khớp thẳng hàng (PR #87)

Trước khi sửa, thả một đoạn hàng rào lệch tối đa 30 cm so với chỗ đúng thì chỉ 7 đến 9% khớp, đặt tự do còn 1%.

- Hàng rào gỗ, tường đá, hàng rào cây, hoa hồng và ánh sao nối cột vào cột: thẳng, vuông góc hay chéo đều liền. Xoay hoặc chỉnh cỡ thì đoạn đó quay quanh cột chung, không rời hàng.
- Nút **Nối thêm đoạn** đặt tiếp một đoạn ở đầu hàng, lấy trong kho trước, hết thì mua đúng giá cũ. Lấy hàng rào từ cửa hàng cũng tự nối tiếp hàng đang thấy.
- Đồ khác hút theo tâm hoặc mép của món gần đó, tranh treo ngang nhau. Lúc kéo có vạch và vòng tròn hồng chỉ chỗ đang thẳng hàng. Đặt tự do vẫn hút nhẹ, phím mũi tên thì không hút.
- Vẽ lại năm mẫu hàng rào cho cột nằm đúng hai đầu, góc hết hở.
- Hàng rào người chơi đã đặt lệch được nắn một lần khi vào nhà, mỗi đoạn dời nhiều nhất 40 cm, bấm Hoàn tác thì về như cũ. Hai nhà mẫu có một đoạn lệch 10 cm cũng đã sửa.

Đo lại: 100% khớp khi đặt thường, 95% khi đặt tự do. Không đổi giá và số lượng đồ. Đã kiểm tra trên máy ảo ở 320×568, 390×844, 568×320, 667×375, 844×390. Chưa kiểm tra: điện thoại thật.
## 26/12/2026 · Đồng bộ số dư ở Tổ Ấm và sảnh (đẩy thẳng main, không qua PR)

- Tái hiện khi nhận quà rồi mua ghế. Bản lưu đúng, số vàng cũ vẫn hiện khi về sảnh. Cập nhật thanh sảnh cả khi chỉ chi tiền, không ghi thêm giao dịch.
- Hiển thị đủ số vàng, kim cương ở cả hai nơi. Thu gọn bố cục khi có nhiều chữ số. Thêm kiểm tra quay về sau nhận quà, mua vật phẩm bằng vàng và kim cương.
- Sửa bộ đếm kiểm thử phát hành từ 10 thành 11 để tính bài Sảnh Danh Vọng đã thêm ở PR #85.
- Dùng Chromium với dữ liệu cục bộ và máy chủ mô phỏng. Chưa thử trên điện thoại thật.

## 26/12/2026 · Sảnh Danh Vọng 3D (PR #85)

Nơi trưng nhân vật thật của người đứng đầu, theo yêu cầu của bi. Không có bản đồ đi lại, chỉ vuốt để qua từng sảnh.

- Mười một sảnh: Danh Vọng, Nhan Sắc, Thời Trang, Tinh Tú, Đấu Trường, Hộ Vệ, Bếp Ngọt, Tổ Ấm, Đảo Mây, Đảo Pet, Đảo San Hô. Mỗi sảnh có bục, phông nền, ánh sáng và hiệu ứng riêng: cánh vàng và hào quang, cổng tim hoa hồng, sàn diễn đèn bóng, sao vàng, khiên kiếm và lửa, vỏ sò và bong bóng.
- Ba người đứng đầu mặc đúng bộ đồ đang mặc, đội vương miện vàng, bạc, đồng. Chạm để ngắm gần, vuốt để xoay. Có top 10 của từng sảnh và hạng của mình.
- Thả tim: mỗi ngày 5 tim, tim cộng điểm đẹp trong 7 ngày. Số tim, cách chấm điểm và nhịp tính lại sửa được trong admin, mục Nhân vật.
- Vào từ nút Danh Vọng ở sảnh, Chọn trò và Bảng xếp hạng. Admin đóng được mục này.
- Máy chủ thêm hai bảng D1 `fame_hearts` và `fame_board` (`drizzle/0012_fame.sql`), không đổi bảng cũ.

Đã kiểm tra trên máy ảo: đủ 11 sảnh ở ba mức vẽ, dọc và ngang từ 320 đến 1366, vuốt, xem người hạng 4 trở đi, thả tim, mất mạng rồi thử lại, mở và đóng nhiều lần. Chưa kiểm tra: điện thoại thật, và bảng với số người chơi thật.
## 26/12/2026 · Danh sách bạn bè trong Tổ Ấm (PR #84)

- Lúc dạo chơi có nút **Bạn bè** (hai người) cạnh nút chat, cả ở nhà mình lẫn khi đang ở nhà bạn. Trước đây danh sách nằm trong nút ba chấm và chỉ có tên.
- Mỗi bạn có hình nam nữ, chấm xanh khi đang online, lần cuối vào game, cấp nhà và nút **Ghé chơi**. Bạn chưa xây nhà vẫn có tên, ghi "Chưa xây nhà".
- Thứ tự: đang online, nhà từng ghé, rồi những bạn khác. Tìm theo tên như cũ.
- Đang ở nhà bạn thì sang thẳng nhà bạn khác hoặc bấm **Về nhà mình**.
- Máy chủ: `garden:'homes'` nhận thêm `all`, trả thêm cấp nhà, online và lần cuối vào. Cầu sang nhà bên cạnh vẫn chỉ hỏi những bạn có nhà.

Đã kiểm tra trên máy ảo ở màn 390×844, 844×390 và 320×568. Bài thử camera đi dạo lúc qua lúc không, bản trước khi sửa cũng vậy. Chưa kiểm tra: điện thoại thật và hai người chơi thật cùng online.

## 26/12/2026 · Tách mẫu nhân vật 3D thành các phần nhỏ (PR #83)

Bước tám, cũng là tệp lớn cuối cùng trong bản đánh giá mã nguồn.

- `models.js` từ 912 dòng còn 32 dòng, chỉ ghép các phần thành hộp dụng cụ của một cảnh 3D. Dụng cụ nằm ở `model-colors`, `model-shapes`, `model-surfaces`, `model-props`, `model-pets`.
- Hàm dựng nhân vật dài hơn 640 dòng nay là `chef.js` gọi mười phần theo thứ tự: `chef-look`, `chef-limbs`, `chef-clothes`, `chef-head`, `chef-eyes`, `chef-face`, `chef-hats`, `chef-costumes`, `chef-poses`, `chef-rig`.
- Không đổi hình dáng, trang phục, dáng đứng hay cách chia bước khi dựng.
- Thêm `tests/chef-parts.test.mjs`: báo khi một phần dùng thứ mà chưa phần nào đưa ra.

Đã kiểm tra trên máy ảo: dựng 600 nhân vật ngẫu nhiên ở tám kiểu cảnh, bản cũ và bản mới cho cùng lưới, màu, vị trí và chuyển động. Lượng tải lúc mở game không đổi. Kiểm thử giao diện và các đảo đều qua. Chưa kiểm tra: card đồ họa thật và điện thoại thật.

## 26/12/2026 · Tách màn Tổ Ấm thành các phần nhỏ (PR #82)

Bước bảy của đợt tách tệp lớn theo bản đánh giá mã nguồn.

- `nest.js` từ 1.087 dòng còn 108 dòng: trạng thái, nối các phần, nút quay lại. Phần còn lại nằm trong 14 tệp: `nest-keep`, `nest-page`, `nest-drawer`, `nest-lessons`, `nest-modes`, `nest-yard`, `nest-trial`, `nest-held`, `nest-draft`, `nest-touch`, `nest-sheets`, `nest-rooms`, `nest-visits`, `nest-taps`.
- Hàm nhận chạm dài 240 dòng nay chia làm hai: xây và sơn ở `nest-draft.js`, chạm và kéo ở `nest-touch.js`.
- Không đổi giao diện, giá, thưởng, luật hay bản lưu.
- `tests/screen-parts.test.mjs` nay kiểm cả Tổ Ấm.

Đã kiểm tra trên máy ảo: máy bấm ngẫu nhiên 16 lượt trên năm kiểu nhà, dọc và ngang, bản cũ và bản mới cho cùng màn hình, bản lưu, âm thanh và hình ngôi nhà. `scripts/check-nest.mjs` cũng qua, có cả thăm nhà bạn và phòng khách quý. Chưa kiểm tra: card đồ họa thật và điện thoại thật.

## 26/12/2026 · Quản trị và hộp thư trong game (đẩy thẳng main, không qua PR)

- Làm lại tổng quan, điều hướng máy tính và điện thoại, tìm thông số, xem trước giao diện bằng hình, màu và phông chữ của game.
- Tìm người theo mã, tìm vật phẩm và lịch sử, cấp hoặc thu hồi đồ trong hồ sơ, bảo vệ đồ nhà đang dùng. Thêm mốc thủ công, xem trước khôi phục và chặn hoàn tác lặp.
- Thư riêng, thư chung, thông báo ở sảnh, thu hồi và trạng thái đọc theo tài khoản. Migration 0011 chỉ thêm bảng và chỉ mục cho hộp thư.
- Thử bằng Chromium và SQLite cục bộ. Chưa thử trên điện thoại thật hoặc ghi vào tài khoản thật.

## 26/12/2026 · Tổ Ấm: nút Chạm thử hết bị cắt chữ (PR #81)

- Điện thoại cầm ngang cỡ 844×390 nay hiện chữ ngắn trên năm nút của món đang xem thử, như màn ngang nhỏ hơn.
- Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Tổ Ấm: sân vườn ban đêm bớt chói, pháo hoa trong khung hình (PR #80)

- Bày nhiều đèn sát nhau ngoài sân thì mặt cỏ không còn cháy sáng gần trắng. Đèn trong nhà giữ nguyên. Sửa ở `lampPicture` của `nest-build.js`.
- Pháo hoa của Đài pháo hoa nổ thấp hơn và to hơn, đứng cạnh là thấy. Trước đây nổ cao quá mép trên màn hình.
- Chưa kiểm tra: điện thoại thật.
## 26/12/2026 · Tách màn sảnh thành các phần nhỏ (PR #79)

Bước sáu của đợt tách tệp lớn theo bản đánh giá mã nguồn.

- `island.js` từ 1.119 dòng còn 135 dòng: chuẩn bị hồ sơ, nối các phần và đọc liên kết mời. Phần còn lại nằm trong 13 tệp `lobby-*.js`: cửa sổ chung, tiến độ, phần nhìn, bảng, súng, mê cung, trò chơi, đảo, trận đấu, phòng chung, lời mời, nút bấm, nhân vật.
- Trạng thái đang hiện gom vào một chỗ (`ui`), giống ba đảo.
- Không đổi giao diện, số, phần thưởng, cách nói chuyện với máy chủ hay bản lưu.
- `tests/screen-parts.test.mjs` nay kiểm cả sảnh.

Đã kiểm tra trên máy ảo, bản cũ và bản mới cho kết quả như nhau: tám lượt bấm ngẫu nhiên trên năm kiểu tài khoản, dọc và ngang; hai trình duyệt chơi chung qua máy chủ thử (tạo phòng, vào, kick, Đấu súng, Bom Hoa, đua mê cung, ảnh nhóm, rời phòng); tám loại liên kết mời. Chưa kiểm tra: nạp tiền, chuyển phòng khi đang chơi trò khác, card đồ họa thật và điện thoại thật.

## 26/12/2026 · Tổ Ấm: 59 món đặc biệt, chạm được, đặt tự do (PR #78)

Chủ game muốn thêm nhiều món siêu đẹp, nhỏ, chi tiết, lấp lánh, mua bằng vàng và kim cương để có cái mà cày, chạm vào phải hoạt động thật, xây tự do hơn và nhiều cảnh ngoài trời hơn.

- **Kệ Lấp lánh**: 25 món nhỏ cho trong nhà, từ hũ sao 360 vàng tới tủ kính châu báu 200 kim cương. **Kệ Cảnh ngoài trời**: 34 món cho sân, có suối, thác, cây, vườn hoa, đảo bay, cổng sao, pháo hoa.
- Mỗi kệ có hai ngăn **Vàng** và **Kim cương**. Nút tiền ở góc hiện cả hai loại, bấm vào thấy còn thiếu bao nhiêu và kiếm ở đâu. Thiếu tiền thì nút mua ghi rõ thiếu mấy.
- **Chạm là hoạt động**: mở hộp nhẫn, hộp nhạc quay, bắn pháo hoa, thả đèn trời, ngồi đài sen, đi qua cổng sao. Nhân vật tự đi tới rồi làm động tác, có hiệu ứng và tiếng. Xem thử trong cửa hàng cũng chạm được.
- **Nâng sao thấy được**: 2 sao thì món đồ lấp lánh, 3 sao có đốm vàng bay quanh. Áp dụng cho mọi món trong Tổ Ấm, bạn sang chơi cũng thấy.
- **Đặt tự do**: bật Tự do để đặt lệch ô, chồng món nọ lên món kia, nâng cao tới 8 m, phóng 30 đến 300% và nghiêng. Kéo món nằm dưới thì món nằm trên đi theo.
- Đèn và ánh sao của cả nhà nay chỉ tốn hai lượt vẽ thay vì mỗi đèn một lượt.
- Con số mới trong admin: nhóm **Đồ mua bằng kim cương**. Món mua bằng vàng nằm trong nhóm **Đồ trang trí**. Máy chủ kiểm tra và trừ kim cương.
- Tệp mới: `nest-special.js`, `nest-jewels.js`, `nest-scenery.js`, `nest-cuts.js`, `nest-spells.js`, `nest-magic.js`, `nest-lights.js`, `nest-price.js`, `tests/nest-special.test.mjs`.
- Máy yếu không có WebGL vẫn chạm và mở được, nhưng quầng sáng và ánh lấp lánh không hiện.
- Chưa kiểm tra: điện thoại thật, độ mượt khi bày cả trăm món trên máy yếu, tiếng nghe bằng tai.
## 26/12/2026 · Bỏ CSS không còn tác dụng và đo lại độ nặng (PR #77)

Bước năm của đợt dọn mã theo bản đánh giá mã nguồn.

- Bỏ 48 khai báo CSS luôn bị luật sau đè mất và ba lớp không nơi nào dùng (`planTop`, `chatTrigger`, `evoGain`). Trong gần 20.000 khai báo chỉ có chừng đó là thừa, phần còn lại là chỉnh riêng cho từng màn và cỡ máy.
- Đo trên bản build, máy ảo chậm 4 lần: sảnh, nông trại, đảo Pet và nuôi cá không vẽ lại chữ và nút khi đứng yên. Mở rồi đóng mỗi đảo bốn lần, số phần tử và bộ nhớ JavaScript gần như không tăng.
- Sảnh chỉ tải trước nông trại và bể cá lúc rảnh, cho người đã chơi hai chỗ đó. Các màn khác tải khi mở.

Đã kiểm tra: hình ở nông trại, đảo Pet và nuôi cá giống hệt bản cũ, dọc và ngang. Các màn khác chỉ dựa vào phép so luật CSS, chưa so hình. Chưa kiểm tra: bộ nhớ của card đồ họa và điện thoại thật.

## 26/12/2026 · Tổ Ấm: mặt trời, đom đóm, bốn mùa và hướng dẫn mới

Chủ game muốn ban đêm có đom đóm, ban ngày có mặt trời, mùa nào cũng có nét riêng, và hướng dẫn phải dễ hiểu, đẹp.

- **Trời**: ban ngày có mặt trời với tia nắng, ban đêm có trăng, sao nhấp nháy, sao băng và đom đóm. Mây tan bớt khi ngang qua mặt trời, mặt trăng.
- **Bốn mùa**: xuân có cánh hoa và bướm, hạ có nắng gắt và nhiều đom đóm, thu có lá rơi và đèn trời ban đêm, đông có tuyết, băng lấp lánh và cực quang.
- **Góc bốn mùa**: mỗi ngày có 5 món theo mùa trong sân (nụ đào, hạt nắng, lá phong, nắm tuyết). Đi tới gần để nhặt, mỗi món 4 EXP và 32 vàng, nhặt đủ được thêm 20 EXP và 160 vàng. Cứ 5 món thì góc của mùa đó lớn một bậc: cây đào, vườn hướng dương, góc Trung Thu, người tuyết. Bạn sang chơi và nhà bên cạnh cũng thấy. Xem ở nút ba chấm.
- **Hướng dẫn** viết lại thành năm chặng: Đi dạo, Trang trí, Xây và sơn, Nhiệm vụ, Ra sân. Mỗi bước một hai câu ngắn và một hình động cho thấy phải làm gì. Đổi góc nhìn, dời đồ và xem thử màu nay phải tự làm chứ không chỉ đọc. Thêm bước Góc bốn mùa, lái xe. Có bìa chào mừng và bìa hoàn thành. Cách chơi cho xem lại từng chặng.
- Người đã học xong không bị bắt học lại.
- Con số mới trong admin: nhóm **Tổ Ấm · Góc bốn mùa**. Máy chủ kiểm tra số món nhặt theo ngày.
- Tệp mới: `nest-orbs.js`, `nest-finds.js`, `nest-season.js`, `nest-emblem.js`, `nest-guide-art.js`, `tests/nest-season.test.mjs`.
- Chưa kiểm tra: điện thoại thật. Trên máy yếu không có WebGL, đom đóm và cánh hoa bay không hiện.
## 26/12/2026 · Tách màn nuôi cá thành các phần nhỏ (PR #76)

Bước bốn của đợt tách tệp lớn theo bản đánh giá mã nguồn.

- `fish.js` từ 967 dòng còn 70 dòng, chỉ mở, đóng và nối các phần. Phần còn lại nằm trong 11 tệp `fish-*.js`: khung, thanh trên, kho cám, lai và lặn, cửa hàng, đàn cá, cuốn sổ, nút bấm, bể sống, trạng thái, chữ dùng chung.
- Trạng thái đang hiện gom vào một chỗ (`ui`), giống màn nông trại.
- Không đổi giao diện, số, thưởng hay bản lưu.
- `tests/screen-parts.test.mjs` nay kiểm cả màn nuôi cá.

Đã kiểm tra: máy bấm ngẫu nhiên 11 lượt, khoảng 60 loại thao tác, trên năm kiểu tài khoản, dọc và ngang. Màn hình, bản lưu, âm thanh và hình bể cá của bản cũ và bản mới giống hệt nhau. Chưa kiểm tra: card đồ họa thật và điện thoại thật.

## 26/12/2026 · Tách luật nông trại thành các phần nhỏ (PR #75)

Bước ba của đợt tách tệp lớn theo bản đánh giá mã nguồn.

- `farm.js` từ 1.110 dòng còn khoảng 150 dòng. Luật nằm trong `farm-rules-*.js` (vườn, kho, Pet, đảo, ấp, ngày), bản lưu trong `farm-save.js`, thao tác trong `farm-step*.js`.
- Chuỗi hơn 60 nhánh `else if` trong một hàm nay là bốn bảng thao tác, mỗi thao tác một hàm ngắn.
- Mọi nơi vẫn nhập từ `farm.js` như cũ. Không đổi số, mã nhóm, thứ tự trong trang admin, phần thưởng hay bản lưu.
- `worker/numbers.js` ghi rõ thêm ba tệp để thứ tự nhóm số trong trang admin giữ nguyên.
- Thêm `tests/farm-steps.test.mjs`.

Đã kiểm tra: 144.000 thao tác ngẫu nhiên chạy song song trên luật cũ và luật mới, có cả lần đổi gần 400 số như trong trang admin, cho kết quả và bản lưu giống hệt nhau. Danh sách số trong trang admin giống hệt nhau. Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Tách phần dựng đảo 3D thành các phần nhỏ (PR #74)

Bước hai của đợt tách tệp lớn theo bản đánh giá mã nguồn.

- `pet-habitat.js` từ 1.192 dòng còn khoảng 270 dòng, chỉ mở, đóng và nối các phần. Phần còn lại nằm trong 6 tệp `island-*.js`: mặt đảo, mẫu Pet, ngón tay, từng Pet, khung hình, ảnh tĩnh.
- Vòng vẽ mỗi khung hình trước là một hàm khoảng 270 dòng, nay phần của từng con Pet tách riêng.
- Không đổi hình, cách di chuyển, số hay bản lưu.
- `tests/farm-parts.test.mjs` đổi tên thành `tests/screen-parts.test.mjs`, kiểm cả màn nông trại và cảnh đảo.

Đã kiểm tra: bản cũ và bản mới đi cùng một vòng (mở đảo, chọn Pet, kéo, phóng to, xem gần, nhảy, cho ăn, chụp ảnh, chơi đảo, xoay máy) cho hình trên đảo giống hệt từng điểm ảnh khi vẽ bằng CPU. Khi vẽ bằng WebGL giả lập, các bước đều khớp với một trong những lần chạy của bản cũ. Chưa kiểm tra: card đồ họa thật và điện thoại thật.

## 26/12/2026 · Tách mã nông trại và Đảo Pet thành các phần nhỏ (PR #73)

Chủ game gửi bản đánh giá mã nguồn: hàm `openFarm()` dài 2.312 dòng, nên tách theo chức năng, giữ nguyên dữ liệu và cách chơi.

- `pet-farm.js` còn khoảng 160 dòng, chỉ mở, đóng và nối các phần. Phần còn lại nằm trong 16 tệp `farm-*.js`, tệp dài nhất khoảng 300 dòng: vườn, chọn giống, xưởng và giao hàng, mục tiêu, bản đồ đảo, xây đảo, nhà ấp, hồ sơ Pet, đồng hồ, thao tác, nút bấm.
- Trạng thái đang hiện trên màn hình gom vào một chỗ (`ui`), trước đây là 47 biến rải khắp hàm.
- Không đổi giao diện, số, thưởng hay bản lưu.
- `tests/farm-parts.test.mjs` báo lỗi khi các phần nối sai với nhau.

Đã kiểm tra: chạy bản cũ và bản mới cạnh nhau với cùng giờ và cùng thứ tự bấm, trên bốn kiểu tài khoản từ mới chơi tới lâu năm, dọc và ngang. 151 loại nút cho màn hình, âm thanh và bản lưu giống hệt nhau. Các bài trình duyệt của ba đảo và bản phát hành đều qua. Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Pull request 72 · Bộ tài liệu ghi nhớ dự án

Chủ game muốn mỗi phiên làm việc chỉ đọc phần liên quan để tiết kiệm token, nhưng không giới hạn phạm vi đọc khi cần.

- **AGENTS.md** giữ nguyên các quy tắc cũ, thêm mục Tiết kiệm token, cách tìm phụ thuộc và cách giữ tài liệu khớp với code. **CLAUDE.md** nạp sẵn AGENTS.md, CODEMAP.md và CURRENT.md cho Claude Code.
- **CODEMAP.md** là bản đồ theo module, **ARCHITECTURE.md** là cách các phần nối với nhau, **CURRENT.md** là việc đang làm và lỗi còn lại, dưới 100 dòng.
- **docs/modules/** có 19 trang, mỗi tính năng một trang: luồng chính, dữ liệu, chỗ dễ sai, bài test, từng tệp làm gì và xuất ra hàm nào. Mỗi trang ghi mã commit đã đối chiếu.
- `npm run docs` tự thêm, bỏ và đổi tên tệp trong bản đồ, chạy cùng `npm run lint`. `npm run docs -- uses`, `outline` và `check` tìm phụ thuộc, liệt kê hàm và báo trang đã cũ.
- Không đổi gì trong game.
- Tệp mới: `scripts/codemap.mjs`, `tests/codemap.test.mjs`.
- Chưa kiểm tra: mô tả từng tệp viết theo code, đã dò tự động tên hàm và tên tệp, nhưng chưa có người đọc lại từng câu.
## 26/12/2026 · Tổ Ấm: hết đen người, trời tự đổi, hai góc camera, nhà bên cạnh theo nút xem

Chủ game nhắn: "Thời tiết ko được chỉnh, mặc định thay đổi", "Xem giao diện người đen thui nè có đúng ko", "Camera 1 góc là người đi tới đâu tự xoay theo hướng đó, 1 góc là góc tổng quát cũ", "Khi ấn xem mái, tường...các nút bên trái á, thì các nhà khác cũng vậy".

- **Người đen thui là lỗi ánh sáng**: nhân vật và pet dùng chất liệu khác đồ trong nhà nên không nhận ánh sáng trời và ánh đèn. Nay người và pet sáng theo trời, ấm lên khi đứng gần đèn, và không bao giờ tối hẳn. Trời giông cũng sáng hơn một chút.
- **Thời tiết**: bỏ nút Trời và mùa ở bên trái và trong mục Thêm. Giờ, trời và mùa tự đổi theo đồng hồ, mọi nhà giống nhau. Nhà từng chọn trời riêng cũng trở lại tự đổi. Mục Thêm chỉ ghi trời lúc này và bao lâu nữa thì đổi. Lúc trang trí, xây nhà và chụp phòng khách vẫn dùng ánh sáng rõ như trước.
- **Camera** còn hai góc: tự xoay theo hướng đi, và góc tổng quát cũ. Bỏ góc nhìn từ trên cao. Tự kéo tay thì camera nhường 0,9 giây, đứng lại 1,4 giây thì thôi xoay.
- **Nhà bên cạnh** theo các nút bên trái: mở hay đậy mái, tường cắt, thấp hay đủ, và tầng đang xem. Mở mái thì thấy đồ trong nhà bạn, đèn nhà bạn sáng buổi tối, tuyết không rơi vào trong. Nhà ít tầng hơn thì giữ tầng cao nhất của nhà đó. Máy yếu chỉ vẽ những món lớn.
- Hướng dẫn bớt bước Trời và mùa, còn 20 bước. Không có con số mới nào về giá, thưởng hay mốc mở.
- `tests/nest-street.test.mjs` thêm bài cho nhà bên cạnh và bản đồ đèn chung. `check-nest.mjs` đổi bài thời tiết và camera theo cách mới.
- Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Vườn Hộ Vệ: làm lại giao diện bản đồ và chọn đội ([PR 69](https://github.com/BiTi1903/game-3-anh-em/pull/69))

Chủ game nhắn "Giao diện vườn hộ vệ làm lại đẹp hơn", kèm ảnh màn bản đồ và màn chọn đội.

- **Bản đồ**: khu vườn phủ kín màn hình thay cho khung nhỏ. Đường đi uốn mềm, có luống cây, cỏ ven đường, đoạn đã qua có chấm trắng. Cuối đường là nơi trùm đang giữ, tối cho tới khi thắng.
- **Chọn vườn**: tám hình tròn nằm gọn một hàng, vòng vàng quanh mỗi hình là số sao. Vuốt ngang bản đồ để đổi vườn. Vườn chưa mở vẫn xem trước được, trước đây bấm không được.
- **Nút màn**: có viền sáng, màn kiểu riêng hiện cả hình lẫn số, Pet đang mang đứng trên màn sắp chơi. Năm mục dưới cùng gom vào một thanh, mỗi mục một màu.
- **Chọn đội**: quái đứng trên bãi cỏ của vườn, chạm con nào thì thông tin hiện ngay dưới chân nó. Thẻ cây để giá, hình, tên không đè lên nhau, cây chưa mở hiện bóng. Đội hình và nút Vào vườn nằm chung một tấm. Lỗi mất phần dưới của hai ô "Hợp để đối phó" và mất phần trên của tên vườn đã hết.
- **Sổ tay, Thành tựu, Chuyện trên đảo, Viễn chinh, Đuổi chuột** dùng cùng cảnh nền và cùng kiểu tấm.
- Không đổi luật, số, thưởng hay bản lưu. Màn đấu giữ nguyên. Nút vẫn phẳng, màu vẫn theo bộ màu chọn trong admin.
- Đã xem [21ar/open-ui](https://github.com/21ar/open-ui) theo yêu cầu: đó là thư viện ảnh và video quay màn hình của app khác, không có mã giao diện để ghép và không ghi giấy phép, nên không chép tệp nào. Chỉ tham khảo cách chọn màn của Duolingo ABC: mỗi vườn chiếm cả màn hình, vườn khóa vẫn xem được.
- Tệp mới: `guard-map.js` (vẽ cảnh nền và đường đi). `check-guard.mjs` thêm bài vuốt đổi vườn và xem vườn chưa mở.

Đã kiểm tra: lint, build:github, chín bài trình duyệt của Vườn Hộ Vệ, các bài `guard`, `look`, `pages`, `pixel-ui`, `release`, `safari`, `sound`, ảnh chụp ở tám cỡ màn dọc, ngang và máy tính. Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Pull request 70 · Mục tiêu dẫn thẳng tới chỗ làm, và các mục còn lại của báo cáo trải nghiệm bản 027aefe

Chủ game gửi báo cáo trải nghiệm bản `027aefe` và nhắn: "Mục nào sửa rồi thì bỏ qua. Chưa sửa thấy hợp lý thì sửa".

- **Mục tiêu ở sảnh**: chạm dòng mục tiêu là tới đúng chỗ làm. Đơn hàng đủ đồ thì chạm hai lần là giao xong, trước đây phải tự tìm sang mục Giao hàng. Tàu mây, thám hiểm, xây đảo, lò nấu, máy ép, cửa hàng cá, lai tạo, lặn biển và trang trí bể cũng mở thẳng. Chỗ nào chưa đủ điều kiện thì báo còn thiếu gì. Danh sách mục tiêu và lộ trình cấp vẫn ở Hồ sơ và Nhiệm vụ.
- **Đơn thiếu đồ**: đi trồng nguyên liệu thì vườn có nút quay về đúng đơn đó. Khách vừa rời đi lúc bấm Giao thì báo rõ, hàng vẫn còn trong kho.
- **Chọn trò, màn ngang thấp**: khung hướng dẫn chiếm cả hàng, chữ rộng 695px ở 844 × 390 (trước 94px). Nút "Xem lộ trình" cao đủ 44px.
- **Đấu súng**: hướng dẫn nói đúng cách chơi bằng tay hoặc bằng chuột và phím. Trước đây nhắc "Bật tăng tốc" trong khi điện thoại không có nút đó.
- **Đảo Pet**: nút Chat vẫn còn khi đang chăm một bé.
- **Tin nhắn trong trận**: chỉ một dòng, tin đến liên tiếp có số đếm. Chỗ khác giữ ba dòng, tên người gửi to hơn.
- **Diện mạo**: "Chibi cấp 1" đổi thành "Diện mạo · Nhỏ xíu, 0/3 nhiệm vụ mở Vương miện" để không lẫn với cấp nhân vật và cấp Pet. Nhiều quà cấp chờ nhận thì ghi số mốc và tổng quà.
- **EXP nhiệm vụ**: lời hướng dẫn đọc số trong Con số, không còn ghi cứng 10.
- **Phẩm bộ đồ**: tính theo giá gốc, giảm giá không còn làm tụt phẩm.
- **Bida**: chỗ bi chạm có dấu ✓ hoặc ✕ bên cạnh màu. **Tổ Ấm**: chờ quá 9 giây thì nói đúng là mạng chậm hay đang dựng nhà.
- **Bếp, máy rộng 320px**: nút "Thêm" bị cắt ở mép phải, nay cả bảy nút nằm trong màn hình.
- Đã có sẵn nên bỏ qua: lưu khi đầy bộ nhớ, tủ đồ màn ngang, phim Full HD, tab Rạn san hô, học tiếp Tổ Ấm, tải ngầm, ghim nhà Pet, gợi ý nguyên liệu ở Bếp, chỉ đường ở Mê cung.
- Chưa làm: gộp nút ở sảnh, đổi chi phí EXP cấp 14 đến 16, ảnh kỷ niệm nhà Pet, rút ngắn hướng dẫn Tổ Ấm (chủ game đã chọn học đủ các bước), tách tệp mã lớn. Vùng tác dụng khi đặt cây ở Vườn Hộ Vệ để lại vì giao diện đó đang được làm lại ở pull request 69.
- Chưa kiểm tra: điện thoại thật, Safari, bản APK, trận nhiều người thật.

## 26/12/2026 · Pull request 70 · Đảo Tổ Ấm rộng hơn, và sửa các lỗi trong báo cáo rà soát bản 41085aa

Chủ game nhắn: "Thêm diện tích cho đảo, mặc định thêm 20%. Nâng cấp lv thì to hơn", và gửi báo cáo rà soát bản `41085aa`. Từng lỗi trong báo cáo được thử lại trên bản mới nhất trước khi sửa.

**Đảo Tổ Ấm rộng hơn**

- Nhà cấp 1 từ 12 × 10 thành 12 × 12, rộng thêm đúng 20%. Mỗi cấp cao hơn được cộng thêm nhiều hơn, từ 25% đến 40%. Cấp 2 là 16 × 14, cấp 15 là 42 × 36 (trước là 36 × 30). Cấp sau luôn rộng hơn cấp trước.
- Đất chia theo ô chẵn quanh giữa đảo, nên mỗi cấp lấy cỡ gần nhất không nhỏ hơn mức cần. Nhà và đồ đã đặt giữ nguyên chỗ, đất chỉ thêm ở mép ngoài.
- Nhóm **Đất của đảo nhà** trong Con số có hai số sửa được: rộng thêm ở cấp 1 (20%) và mỗi cấp thêm nữa (1%). Giảm hai số này thì phần xây ở mép đất ngoài cỡ mới sẽ mất.
- Giới hạn cỡ bản lưu nhà tăng từ 320.000 lên 400.000 ký tự cho hợp với đất mới.

**Lỗi trong báo cáo**

- **01, điện thoại đầy bộ nhớ**: thử lưu lại không còn báo thành công khi máy chưa ghi được. Chữ "Chưa lưu được" ở Tổ Ấm chỉ tắt khi thay đổi đã nằm trên máy hoặc trên máy chủ. Đăng xuất lúc còn thay đổi chưa giữ được thì hỏi lại một lần.
- **02, tủ đồ xem nhân vật khác giới ở 844 × 390**: danh sách áo cao 3px, nay cao 277px.
- **03, phim giới thiệu Full HD**: máy không chạy được 2K nay giữ bản Full HD, lần sau xem không tải lại. Mỗi chiều màn hình giữ một bản.
- **04, khựng khi dựng nhà**: màn hình tải của bản trước đã sửa. Khung hình dài nhất lúc chọn nhà giảm từ 203 đến 244 ms xuống 93 đến 140 ms trên trình duyệt giả lập.
- **05, sáu mục ở Rạn san hô trên màn 568 × 320**: thành một hàng vuốt ngang, chữ không còn tràn. Quầy bếp trên màn ngang thấp dùng thẻ thấp hơn, ô nhập mã nằm trong màn hình.
- **06, tải ngầm ở Đảo Mây và Đảo Pet**: mỗi lúc chỉ tải một nhóm tệp, như các trò khác.
- **07, câu chat nhanh ở Đảo Pet**: có câu riêng thay vì câu của nông trại. Đổi qua lại giữa Đảo Mây và Đảo Pet không mất tin đang gõ.
- **08, đang học dở mà tải lại trang**: học tiếp ở bước cũ. Bước đang học nhớ theo từng tài khoản trên máy đó.
- Thêm bài kiểm tra cho các lỗi trên: `tests/save-retry.test.mjs`, và các bài mới trong `check-release-ui`, `check-nest`, `check-welcome-film`, `check-islands`, `check-assets`. `check-ui` cho phép năm tệp ở màn đăng nhập, vì bản hiện tại đã tải thêm tệp âm thanh ở đó.
- Chưa kiểm tra: điện thoại thật, Safari, bản APK, mạng thật và máy chủ thật. Đo trên trình duyệt giả lập không thấy việc tải ngầm ở Đảo Mây và Đảo Pet làm chậm khung hình, nên mục 06 chỉ là phòng ngừa.

## 26/12/2026 · Âm thanh: sảnh yên hơn, có nhạc chill riêng (PR #71)

Chủ game nhắn: "Ở ngoài sảnh thì âm thanh thời tiết tổ ấm ko có nghe ở sảnh, ồn lắm. Làm 1 bản nhạc nhẹ chill cho tôi luôn".

- **Sảnh không còn tiếng sóng.** Tiếng này nghe giống mưa gió. Các bảng mở từ sảnh, kể cả Đảo pet, cũng không còn tiếng nền.
- **Thời tiết Tổ Ấm ở lại trong Tổ Ấm.** Trước đây ra sảnh rồi tiếng bão còn kéo dài tới gần 4 giây. Giờ tắt trong khoảng nửa giây, tiếng sấm đang vang cũng tắt theo.
- **Nhạc sảnh**: bản nhạc riêng của game, chậm và nhẹ, có piano cũ, đàn hạc, bass, mộc cầm và trống rất khẽ. 4 đoạn nối nhau, hơn 3 phút rưỡi mới lặp. Chỉnh to nhỏ hoặc tắt ở **Cài đặt → Âm thanh → Nhạc nền**. Nhạc dừng khi vào trò chơi, xem phim hoặc chuyển sang ứng dụng khác.
- **Sửa nốt lệch**: nốt Sol của đàn hạc, chuông và mộc cầm, cùng tiếng trống trầm, bị cao hơn khoảng nửa cung trong tiếng nhận thưởng, thắng, lên cấp, tiếng của vài pet. Bộ mẫu nhạc cụ ghi sai tên nốt. Đã đo lại từng nốt và chỉnh đúng.
- Tải thêm khoảng 286 KB mỗi đoạn nhạc, tải dần khi đang nghe, rồi máy giữ lại. Đoạn nhạc nghe xong được bỏ khỏi bộ nhớ.
- Tệp mới: `scripts/sound/song.py`, `art/sound/song-1..4.bin`. Nguồn nhạc cụ đều là CC0, ghi trong `sources.json`.
- Kiểm tra: `sound.test.mjs` và `check-sound.mjs` thêm bài cho nhạc sảnh, chỗ nối các đoạn, và tiếng bão tắt khi rời Tổ Ấm.
- Chưa kiểm tra: chưa ai nghe bằng tai, chưa thử trên điện thoại thật.

## 26/12/2026 · Tổ Ấm: đổi tường theo mảng, camera theo hướng đi, tắt bật pet, màn hình tải

Chủ game nhắn: "Thêm tắt bật pet theo ở tổ ấm", "Thêm góc nhìn camera hướng di chuyển người chơi, và tối ưu góc nhìn, hướng hiện tại", "Vào tổ ẩm bị khựng thì chuyển sang giao diện loading đi", "chỉnh lại cơ chế [đổi tường] cho đúng. Từng mảng, cả phòng...".

- **Đổi tường**: trong **Sơn sửa** có hàng chọn mỗi lần đổi bao nhiêu. Tường: Từng mảng, Cả bức, Cả phòng, Mặt ngoài, Mọi phòng. Sàn: Từng ô, Cả phòng, Mọi phòng. Trước đây chỉ có một nút nhỏ đổi qua lại, và mẫu chưa mua luôn thử lên cả phòng dù đang chọn từng mảng.
- Chọn mẫu là thấy ngay đúng phần đang chọn. Đổi sang phần khác thì chỗ xem thử lớn ra hoặc nhỏ lại theo. Từng mảng: chạm từng mảng hay kéo dọc tường để thử nhiều mảng, chạm lại để bỏ, rồi mua một lần. Mặt ngoài tự chuyển sang nhìn cả nhà có mái, đổi tường ngoài của mọi tầng.
- Khi sơn, camera lại gần căn nhà thay vì nhìn cả khu đất, nên mảng tường dễ chạm hơn.
- **Camera**: nút máy quay lúc Dạo chơi đổi giữa tự do, theo sau lưng và từ trên cao. Theo sau lưng thì camera quay theo hướng đi hoặc hướng lái, tự kéo tay thì camera nhường khoảng 2,4 giây. Góc nào cũng nhìn trước một đoạn về phía đang đi, và nâng lên khi nhà hoặc cây che mất nhân vật.
- **Pet**: nút bàn chân tắt bật pet đi theo, dùng được cả khi đang lái xe hay ở nhà bạn. Chỉ hiện khi đã có pet. Lựa chọn camera và pet lưu theo nhà (`look.cam`, `look.pets`).
- **Màn hình tải**: bấm Tổ Ấm hiện ngay hình nhà, thanh tiến trình và một mẹo chơi. Việc dựng nhà chia nhỏ phía sau. Quá 9 giây có nút Quay lại. Thăm nhà bạn từ danh sách và dựng ngôi nhà đầu tiên cũng có. Đảo nhà bạn ở hai bên dựng dần, không làm đứng hình lúc đang đi.
- Hướng dẫn có thêm bước Đổi góc nhìn (21 bước). Không có con số mới nào về giá, thưởng hay mốc mở.
- Tệp mới: `nest-loading.js`. `tests/nest.test.mjs` và `check-nest.mjs` thêm bài cho cả bốn phần.
- Chưa kiểm tra: điện thoại thật. Giả lập máy chậm 4 lần thì vào nhà mất khoảng 4 giây, màn hình tải hiện sau chưa tới 0,1 giây.

## 26/12/2026 · Tổ Ấm: hướng dẫn từng bước bắt buộc

Chủ game nhắn "thêm hướng dẫn cách chơi, chi tiết làm nv, cách đặt đồ, cách thao tác này kia", bắt buộc cho cả người mới và người đang chơi.

- **Mở Tổ Ấm là có hướng dẫn**: 20 bước ngắn, mỗi bước chiếu sáng đúng một chỗ, có bàn tay chỉ và thẻ chữ. Người chơi tự làm: đi lại, xoay, phóng to, ngồi ghế, bật đèn, chọn đồ xem thử, kéo đặt, xoay, mua hay hủy, xây phòng, sơn, mở Đơn khách, lên cấp, đổi trời, ra sân, trò chuyện.
- **Đơn khách đầu tiên** có thêm 6 bước: đọc lời khách, xem đồ còn thiếu, chọn, đặt vào phòng, giao phòng và cách được 3 sao.
- **Bắt buộc một lần cho mỗi tài khoản**, người đã có nhà cũng thấy. Chỗ khác bị khóa cho tới lượt. Thoát giữa chừng thì lần mở sau làm tiếp ở bước cũ, tải lại trang thì làm lại từ đầu. Bước nào chờ quá 14 giây có nút **Bỏ qua bước này** để không ai bị kẹt.
- Xem lại ở dấu ba chấm, **Cách chơi**, **Xem lại hướng dẫn từng bước**. Bảng Cách chơi thêm xe, cầu sang nhà bạn, trời và mùa.
- Lúc đang học, trời để Tự động luôn sáng và khô cho dễ nhìn.
- Ba gợi ý nhỏ cũ (1/3 đến 3/3) được thay bằng hướng dẫn này. Tiền thưởng trong lời hướng dẫn đọc từ **Con số**.
- Bản lưu nhà thêm mục `guide` ghi phần đã học, máy chủ kiểm tra mục này.
- Tệp mới: `nest-guide.js`, `tests/nest-guide.test.mjs`. `check-nest.mjs` chơi hết hướng dẫn ở màn dọc và ngang.
- Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Tổ Ấm: cây cầu sang nhà bạn bè

Chủ game nhắn "nếu có nhà bạn bè bên cạnh thì nối bằng cây cầu đi qua".

- **Nhà bạn nằm ngay cạnh**: hai bên đảo nhà mình là đảo nhà của bạn, vẽ đúng tường, mái, sân và xe của họ, có biển tên. Mỗi bên một cây cầu gỗ.
- **Đi qua thật**: lại gần cầu hiện nút **Sang nhà bạn**, hoặc chạm thẳng vào cầu hay đảo bên kia. Nhân vật và thú cưng đi bộ qua cầu, sang tới nơi là đang ở nhà bạn, không có màn chờ. Đi tiếp sang nhà kế, hoặc quay lại cầu để về.
- **Ai ở cạnh**: xếp thành một dãy, bạn bè đã ghé trước, rồi tới người chơi gần đây, tối đa 11 nhà. Nhà không mở được thì bỏ qua. Chỉ có một bạn thì chỉ có một cầu. Chơi trên máy, không có mạng thì không có cầu.
- Nhà bên cạnh ẩn đi lúc trang trí, xây, sơn. Đang lái xe phải xuống xe mới qua cầu. Máy không có WebGL thấy nhà bạn nhưng không thấy đồ ngoài sân và biển tên.
- Tệp mới: `nest-street.js` (cầu và đảo bên cạnh), `nest-neighbours.js` (ai ở cạnh ai), `tests/nest-street.test.mjs`. `check-nest.mjs` thêm bài đi qua cầu và đi về.
- Chưa kiểm tra: độ mượt trên điện thoại thật khi hai bên đều là nhà lớn nhiều đồ.

## 26/12/2026 · Tổ Ấm: ngày đêm, bốn mùa, mưa nắng, bão tuyết

Chủ game nhắn "thêm thời tiết, ngày đêm, mùa nắng mưa, bão tuyết,...".

- **Tự trôi theo giờ chung**: một ngày đêm trong Tổ Ấm dài 48 phút, trời đổi sau 10 phút, mỗi mùa 24 giờ. Bạn bè sang nhà nhau thấy cùng một bầu trời. Các mốc này và độ hay gặp của từng kiểu trời theo mùa sửa ở **Con số**, mục **Ngày đêm, mùa và thời tiết**.
- **Bảy kiểu trời**: nắng, nhiều mây, mưa, mưa giông có chớp và sấm, sương mù, tuyết rơi, bão tuyết. Mưa làm sân ướt, tuyết đọng dần trên đất, mái và cây. Tạnh mưa có cầu vồng. Trong nhà luôn khô.
- **Bốn mùa**: xuân có cánh hoa bay, hạ hay giông, thu cỏ cây ngả vàng và lá rơi, đông có tuyết. Ban đêm có sao, trăng, đom đóm.
- **Nút trời** ở mép trái mở bảng **Trời và mùa** để chọn cố định thời điểm, thời tiết, mùa hoặc để Tự động. Nhà cũ đang để Ban ngày chuyển sang Tự động, nhà để Trời mưa vẫn mưa.
- Lúc trang trí, xây, sơn thì trời để Tự động sẽ sáng và khô cho dễ nhìn.
- Máy không có WebGL dùng lớp phủ nhẹ cho mưa, tuyết, đêm. Người bật giảm chuyển động không thấy chớp.
- Tệp mới: `nest-weather.js` (giờ và tỉ lệ), `nest-sky.js` (ánh sáng, mưa, tuyết), `tests/nest-weather.test.mjs`.

Đã kiểm tra: lint, build:github, các bài Tổ Ấm trong Node và trình duyệt, ảnh chụp từng kiểu trời, có và không có WebGL. Chưa kiểm tra: độ mượt khi mưa, tuyết trên điện thoại thật.

## 26/12/2026 · Âm thanh toàn game làm lại từ bản thu thật (PR #67)

Chủ game nhắn "âm thanh ấn, âm thanh pet, âm thanh này kia, bạn có thể thêm, chỉnh lại cho chính xác, nghe hay thực tế, đặc biệt các pet mỗi pet âm thanh riêng, nút bấm thì chung, tiếng tương tác,..game vườn hộ vệ...tất cả âm thanh của game".

- **42 pet, 42 giọng**: mỗi pet ba tiếng (gọi, vuốt ve, chơi) phần lớn cắt từ tiếng con vật thật như mèo, sư tử, cáo, nai, cú, công, cá voi, hải cẩu, bò rừng. Con nào không có bản thu thì dùng họ hàng gần, ví dụ hổ lấy từ mèo hạ giọng. Rồng, phượng, kỳ lân ghép từ nhiều con. Pet nhỏ giọng cao, pet lớn giọng trầm, pet thức tỉnh có thêm tiếng chuông.
- **Nút bấm** chung một tiếng gõ nhẹ. Nút mới sau này tự có tiếng, không cần gắn. Bấm vào việc có tiếng riêng thì chỉ nghe tiếng đó.
- **Tương tác** có tiếng đúng việc: gieo hạt, tưới, hái, xúc đất, nấu ăn, rót nước, thái, chiên, mặc đồ, đồng xu, bài, bida, cờ, xịt màu, bước chân.
- **Vườn Hộ Vệ**: đạn trúng khác nhau theo loại (cà rốt, băng, bắp, nho, lửa), quái nhai, vỡ giáp, nổ, sét, gió, thủy triều. Tám trùm tám giọng, mỗi trùm kêu lúc đến, lúc ra chiêu và lúc gục.
- **Tổ Ấm**: đàn, trống, sáo, ghi-ta chơi câu nhạc thật. 32 xe có tiếng nổ máy và còi riêng: xe máy, trực thăng, máy bay, còi cảnh sát, nhạc xe kem, ngựa hí, trâu kêu. Bạt nhún, cầu trượt, bơi, bóng rổ có tiếng.
- **Màn đăng nhập và tạo nhân vật** trước giờ im lặng, nay nút bấm và thử đồ cũng có tiếng (PR #68).
- **Tiếng nền nhẹ** của từng nơi: sóng ở sảnh, chim trong vườn, dế ban đêm, mưa, bão, tuyết, lửa, dưới nước. Chỉnh bằng thanh **Nhạc nền**.
- Bản thu là CC0 hoặc phạm vi công cộng, danh sách ở `scripts/sound/sources.json`, cách làm lại ở `AUDIO.md`. Tổng 3,7 MB, mở game chỉ tải khoảng 0,4 MB, phần khác tải khi tới.
- Bỏ `effects.js` và `pet-voices.js`.

Đã kiểm tra: đo 383 tiếng trong Chromium (không câm, không vỡ tiếng, vang trong 60 ms), thử trong game (một lần bấm một tiếng, tắt tiếng thì im), thu một ván Vườn Hộ Vệ, `sound`, `pets`, `guard`, `nest` và các bài liên quan, lint, build:github. Chưa kiểm tra: chưa ai nghe bằng tai, chưa thử loa điện thoại thật và iPhone.

## 26/12/2026 · Sảnh mới, Đảo Kỳ Bí (PR #66)

Chủ game nhắn "cho 3 hòn đảo đó vào 1 giao diện riêng, 1 hòn đảo tên là Đảo Kỳ Bí, ấn vào sẽ show ra 3 đảo", "sửa lại ảnh nền giao diện này" (màn hình chờ), "giao diện pc lỗi hiển thị", "bỏ nút ghé thăm đi, thêm nó vào chỗ list bạn bè", "tổ ấm cho xuống thanh dưới, lấy kho súng bỏ giao diện hiển thị trò chơi đấu súng", "bỏ chữ * phối đồ này đi", "đứng gần nhau nếu có pet sẽ bị che, lúc thử đồ thì không hiển thị pet đang mang" và "thanh cuộn bạn bè đang để mặc định, và 1 số chỗ cũng vậy".

- **Đảo Kỳ Bí** (`isles.js`, `isles.css`): sảnh còn một hòn đảo mang cả ba đảo nhỏ. Chạm vào mở trang riêng dưới trời hoàng hôn với ba đảo lớn, mỗi đảo có dòng tiến độ, việc cần làm và khóa theo cấp. Rời một đảo thì về lại trang này. Ảnh ba đảo vẽ lại nét hơn.
- **Màn hình chờ** dùng Đảo Kỳ Bí dưới trời hoàng hôn tím. Trang `/dao-bi-an/` ở kho `BiTi1903.github.io` nhận ảnh đảo mới ngay, còn màu trời mới thì phải chép `dist/github/dao-bi-an/index.html` sang.
- **Bạn bè**: nút **Ghé thăm** cạnh từng người, ô tìm theo tên, mở danh sách là nhận quà tưới và quà tặng. Bỏ nút Ghé thăm ngoài sảnh.
- **Thanh dưới** có Thời trang, Tổ Ấm, Nhiệm vụ, Xếp hạng, Máy ảnh. **Kho súng** chuyển vào **Chọn trò → Đấu súng**. Bỏ dòng phối đồ.
- **Đứng cạnh nhau**: mỗi Pet có chỗ riêng giữa hai người, không che ai. Tên nằm đúng dưới chân từng người. Nhóm đứng gọn giữa thanh dưới và các nút chơi.
- **Thử đồ** mặc định ẩn Pet để thấy rõ bộ đồ, nút bàn chân hiện lại Pet.
- **PC**: thanh phòng không còn chữ đè nhau. Màn ghé thăm phủ kín khung hình, trước đây chỉ rộng 880 px.
- **Thanh cuộn** tím bo tròn ở mọi bảng, đặt một chỗ trong `theme.css`.
- Điện thoại rất nhỏ cầm ngang: thanh thoại xuống dưới thanh tài khoản, tên người chơi không bị ép dẹt.

Đã kiểm tra: lint, build:github, 531 bài trong `tests`, bài trình duyệt của bản phát hành, ba đảo, Vườn Hộ Vệ, Tổ Ấm, trang admin và hai thiết bị. Chụp sảnh ở 1536 × 760, 844 × 390, 568 × 320, 390 × 844 và 360 × 640. Bốn tài khoản cùng một phòng trên máy cục bộ. Chưa kiểm tra: điện thoại thật. Biết trước: `check-ui.mjs` dừng ở nút **Thêm** của Bếp trên khung 320 px, bản chính trước đó cũng vậy.

## 26/12/2026 · Tổ Ấm: đất rộng hơn tới cấp 15, 28 loại xe, lái xe và chơi ngoài sân

Chủ game nhắn "thêm cơ chế level nhà ở tổ ấm,...cho mở rộng đất hơn. và thêm tương tác với các vật ở ngoài như ghế, xe máy,...bạn thêm các vật ở ngoài như xe cộ,..nhiều loại...".

- **Cấp nhà**: từ 10 lên 15 cấp. Mỗi cấp mở thêm đất, cấp 10 là 26×20, cấp 15 "Thiên cung" là 36×30, chứa tới 640 món. Các cấp 3 đến 10 cũng rộng hơn trước. Giá, điểm cần có và sức chứa sửa ở **Con số**.
- **Kệ Xe cộ** mới trong Trang trí: 32 món, thêm 28 xe mới từ ván trượt, xe máy, xe buýt hai tầng, xe cứu hỏa đến khinh khí cầu, trực thăng, máy bay cánh quạt. **Sân vườn** thêm 18 món như bập bênh, xích đu trứng, khung thành, bồn sục, nhà trên cây, trạm xăng.
- **Lái xe**: chạm vào xe hoặc đứng cạnh rồi bấm nút hiện ra. Có cần lái, còi, phím mũi tên hoặc WASD trên máy tính. Xe không đi xuyên tường, đỗ ở đâu nằm lại ở đó. Trực thăng, máy bay, khinh khí cầu bay qua mái nhà rồi hạ xuống chỗ trống. Tốc độ từng xe sửa ở **Con số**, mục **Tốc độ xe cộ**.
- **Chơi ngoài sân**: xích đu, bập bênh (pet ngồi đầu bên kia), đu quay, võng, bạt nhún, cầu trượt, hồ bơi, bồn tắm, bóng rổ, đá bóng, thang đu, nhà cây, tưới cây, nướng đồ ăn và nhiều món khác. Sang nhà bạn cũng chơi được, xe của bạn ấy trở về chỗ cũ khi mình rời đi.
- Xem trước đồ sắp mua giờ có **Lái thử** và **Chơi thử**.
- Tệp mới: `nest-outdoor.js` (mô hình), `nest-play.js` (cách lái và chơi), `nest-outing.js` (nút bấm), `tests/nest-play.test.mjs`.

Đã kiểm tra: lint, build:github, các bài Tổ Ấm trong Node và trình duyệt, ảnh chụp dọc và ngang, có và không có WebGL. Chưa kiểm tra: độ mượt khi lái xe trên điện thoại thật.

## 26/12/2026 · Chat sảnh và chat phòng, nút kick, mọi thứ theo tài khoản (PR #65)

Chủ game nhắn "tôi muốn người chơi làm gì cũng đồng bộ trên máy chủ hết", "thêm nút kick cho trưởng phòng", "xem lại chat phòng và chat sảnh khác nhau, đang trong phòng ko xem được chat sảnh. chat sảnh lưu luôn trong 12 tiếng", "out phòng là mn đều mất hết tn phòng đó" và "tổ ấm cũng chưa có chat".

- **Chat sảnh** giữ tin 12 giờ trong bảng mới `lobby_chat` (`0010_lobby_chat.sql`), kéo lên để tải tin cũ. Trong phòng có hai thẻ **Phòng** và **Sảnh**, thẻ kia hiện số tin chưa đọc. Mỗi tin có giờ gửi.
- **Chat phòng** không lưu lại. Máy chủ chỉ giữ tạm tối đa 10 phút để chuyển tin, người mới vào không thấy tin trước lúc vào, rời phòng là mất, đóng phòng là xóa. Hiểu câu "mn đều mất hết" là người rời phòng mất tin, người còn trong phòng vẫn thấy.
- **Tổ Ấm** có nút chat ở góc phải, cạnh hoàn tác.
- **Kick**: chủ phòng bấm hai lần để đưa một người ra khỏi phòng chơi, bếp, Tiến lên, Bida hoặc Caro. Không kick được giữa trận, vì rời trận bị tính điểm. Người bị kick chỉ vào lại được khi chủ phòng mời.
- **Theo tài khoản**: cài đặt (âm thanh, nút bấm, góc nhìn, tắt thông báo chat, tắt loa), nhà bạn hay ghé, kỷ lục Vườn Hộ Vệ trong ngày và phòng khách quý Tổ Ấm đang làm dở. Lần đầu vào game sau bản này, máy đang dùng tự chuyển những thứ đó lên. Chỉ mức hình ảnh Thấp hoặc Cao ở lại từng máy.
- Bỏ các dòng báo tự động lưu. Nút **Tài khoản** chỉ báo khi mất kết nối hoặc phải đăng nhập lại.
- Thanh phòng của chủ phòng: bấm mã phòng để mời bạn, nhường chỗ cho nút Kick trên màn hình hẹp. Ba chỗ chữ dưới 12 px (`layout.css`, `topup.css`) lên 12 px.

Đã kiểm tra: `social.test.mjs`, `account-settings.test.mjs` và toàn bộ test, lint, build:github, test:ui, bài trình duyệt của Tổ Ấm. Chơi thử hai tài khoản trên máy cục bộ ở khung dọc và ngang: chat hai thẻ, kick ở cả năm trò, đổi máy, mất mạng rồi có lại. Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Đảo Pet: rồng và đảo cấp cao vẽ lại, cá bơi tự do, bảng nâng cấp có mũi tên

Chủ game nhắn "sửa lại giao diện các map nâng cấp thì con rồng, chi tiết các cấp sau làm đẹp, giống thật hơn, chi tiết hơn, render lại cho đẹp", "cho đàn cá bơi tự do hơn, không bơi giống như nhau nữa", "trứng ở giữa 4 map chưa giống trứng kia", "chỗ này phải dùng dấu -> hoặc icon", "tỉ lệ thường mà lại thấp hơn hiếm?" và "icon nâng đảo làm icon khác đúng hơn, đẹp hơn".

- **Rồng** (`island-dragon.js`): vảy xếp lớp, bụng khoang, đầu có hàm răng, lưỡi, mắt hổ phách, sừng, râu, bờm, vây lưng, bốn chân có vuốt, đuôi lửa, ngậm ngọc. Bốn đảo bốn màu. Điện thoại dùng bản nhẹ bằng một nửa.
- **Đảo cấp 3 đến 5** (`island-realm.js`, `island-grand.js`): tường xếp đá, mái ngói cong từng lớp, cửa sổ khung vàng sáng đèn, lan can con tiện, bậc thang trải thảm, chậu cây tỉa, cờ đuôi nheo, thác nước, vách đá nứt, mây xốp. Cây và đèn của mọi cấp cũng đổi. `clay-looks.js` giữ các chất liệu, `castLight()` đổ bóng nắng và làm tối các góc, tính một lần cho mỗi đảo.
- **Ảnh đảo** trên bản đồ và trong bảng nâng cấp (`art/haven-*.webp`) chụp lại từ đảo mới bằng `scripts/island-atlas.mjs`.
- **Đàn cá** (`reef-swim.js`): mỗi con tự chọn lối bơi: dạo, lượn vòng, lao nhanh, trồi lặn, nghỉ, rỉa san hô, thỉnh thoảng đi theo bạn một đoạn. Mỗi con một nhịp vẫy đuôi.
- **Trứng giữa bốn đảo** dùng đúng hình Trứng bí ẩn. Khi đang ấp vẫn hiện trứng của bé đó.
- **Bảng so sánh nâng cấp** có mũi tên giữa giá trị hiện tại và sau khi nâng. Mũi tên cũ giữa hai ảnh có sẵn nhưng tàng hình, vì `--ui-fill` giờ là một dải màu nên không dùng làm nét vẽ được.
- **Tỉ lệ Trứng bí ẩn**: Thường 35% lên 45%, Hiếm 38% xuống 28%. Sử thi 18%, Huyền thoại 7%, Thần thoại 2% giữ nguyên. Bảng hiện và lúc quay đọc cùng một số. Nếu trang quản trị đã lưu tỉ lệ riêng thì số đó vẫn được dùng.
- **Nút Nâng đảo** có hình hòn đảo với mũi tên đi lên. Đảo đã cao nhất có hình hòn đảo, khi có sao chờ nhận thì nút thành **Nhận sao** với hình giỏ.

Đã kiểm tra: lint, build:github, các bài kiểm thử liên quan, bài trình duyệt của các đảo, ảnh chụp trong game ở điện thoại dọc, ngang và máy tính, có và không có WebGL. Chưa kiểm tra: tốc độ trên điện thoại và máy tính có card đồ họa thật.

## 26/12/2026 · Sửa duyệt thiết bị quản trị

Workflow **Admin devices** báo lỗi `Cannot find package 'esbuild'` từ khi có trang admin Vườn Hộ Vệ, nên không duyệt thêm được thiết bị. `deploy-cloudflare.mjs` giờ chỉ gọi phần đóng gói trang admin lúc phát hành. Thêm một bài vào `admin-tools.test.mjs` để lỗi này không quay lại. Chưa kiểm tra: chạy lại workflow thật, vì cần chủ kho bấm.

## 25/12/2026 · Gói nạp kim cương và thanh toán trong game (PR 63)

Chủ game nhắn "nghiên cứu và thêm các gói nạp cho tôi, thanh toán ingame, lên sẵn hết cho tôi".

- **Cửa hàng nạp** (`topup-shop.js`): bấm số kim cương ở sảnh để mở. Có Gói tân thủ 20.000 đ, Thẻ tháng 49.000 đ và 6 gói từ 10.000 đ đến 500.000 đ, lần đầu mua mỗi gói được gấp đôi. Đổi kim cương ra vàng ngay trong đó.
- **Thanh toán** bằng mã VietQR vẽ ngay trong game (`vietqr.js`), quét bằng app ngân hàng hoặc MoMo. SePay báo tiền vào, máy chủ (`worker/topup.js`) tìm mã đơn rồi cộng quà. Thoát game sau khi chuyển vẫn nhận được. SePay gửi lại nhiều lần cũng chỉ cộng một lần.
- **Trang admin** có mục **Nạp tiền**: tài khoản nhận tiền, khóa SePay, mở và ngừng bán, doanh thu, đơn hàng, khoản chuyển cần xem. Giá và quà từng gói sửa ở **Con số**.
- **Đang tắt.** Người chơi chưa thấy nút nạp cho tới khi chủ game nhập tài khoản nhận tiền, nối SePay và bấm **Mở bán**. Cách làm ở README.
- Kho dữ liệu thêm ba bảng mới (`0009_topup.sql`), không đụng bảng cũ.

Đã kiểm tra: mua, nhận quà, nhận thẻ tháng, đổi vàng và xác nhận tay trên máy cục bộ với cuộc gọi SePay giả lập, ở 320, 390, 844 và 1366 px. Mã QR đọc lại đúng bằng jsQR. `topup.test.mjs`, lint, build:github, test:ui. Chưa kiểm tra: tiền thật, app ngân hàng thật và SePay thật.
## 26/12/2026 · Vườn Hộ Vệ: quái phản ứng thật khi trúng đòn, cắn cây và gục ngã (PR 62)

Chủ game nhắn "làm thêm hiệu ứng tương tác khi bắn trúng quái,... quái ăn... làm hiệu ứng tương tác thật hơn". Chỉ hình ảnh thay đổi, sát thương, tốc độ và độ khó giữ nguyên.

- **Trúng đạn**: quái bật ngửa, nhắm tịt mắt rồi lấy lại thăng bằng. Đạn vỡ thành miếng cà rốt, hạt bắp, mảnh băng, giọt nho rơi nảy trên đất. Nước quả dính lên người, lên nồi hoặc lên khiên rồi chảy xuống. Dâu tây làm đóng băng ở chân, Thanh long làm bén lửa và bốc khói.
- **Vỡ giáp**: nồi văng ra lăn trên cỏ, khiên gỗ gãy thành từng tấm, vương miện của quái tinh anh rơi xuống.
- **Quái gục** theo đòn cuối: ngã ngửa nổ đom đóm mắt, cháy đen rồi rã thành tro, đóng băng rồi vỡ, bị Táo đỏ hất tung. Bóng Mờ bay lên, Mẹ Bầy tan thành vũng, Cá Nóc phồng lên rồi nổ. Trùm rung lên, đổ sập xuống sân.
- **Quái ăn cây**: há miệng, chồm tới cắn rồi nhai, cây bị giật và văng mẩu. Cây mất dần từng miếng theo máu, được hồi máu thì lành lại. Cây bị ăn hết thì quái nuốt chửng và ợ một cái, trên đất còn cái hố. Khổng Lồ giơ chùy lấy đà rồi đập cây bẹp dí.
- **Đuổi chuột**: có búa gõ xuống, nồi trên đầu chuột văng ra.
- Thắng màn thì xem hết cảnh quái cuối ngã (1 đến 2 giây) rồi bảng kết quả mới hiện. Thưởng đã lưu trước đó.

Phần phản ứng nằm ở `guard-react.js`, luật chơi không đọc gì từ tệp này. Máy bật giảm chuyển động thì quái chỉ mờ đi, không văng, không rung. Đấu súng Pixel không có quái nên giữ nguyên.

Đã kiểm tra: lint, build:github, test Vườn Hộ Vệ, 54 trận máy tự chơi cho kết quả giống hệt bản trước, bài trình duyệt của Vườn Hộ Vệ, chơi thật màn 1-1 ở khung dọc, ngang và web. Vườn đông 30 quái: mỗi khung hình thêm khoảng 1 ms trên máy không có card đồ họa. Chưa kiểm tra: điện thoại thật.

## 26/12/2026 · Tổ Ấm: xem trước mọi món trong nhà trước khi mua, ảnh mới

Chủ game nhắn "khi chỉnh sửa giao diện nhà, trang trí... khi ấn vào, cái nào đang có thì hiển thị xem trước để người dùng biết hiệu ứng đồ sắp mua" và "sửa lại ảnh của tổ ấm, lấy tổ ấm xịn nhất".

- **Đồ trang trí**: chạm món nào cũng thấy ngay trong nhà, kể cả món chưa đủ cấp, món trong Kho báu và lúc nhà đã đầy. Bảng ghi tác dụng: điểm cộng thật, phòng vừa đủ đồ, ngồi, nằm, phát nhạc, sáng khi trời tối. Đèn tự chuyển sang buổi tối để thấy ánh sáng. Ghế và giường có nút **Ngồi thử**, **Nằm thử**, nhạc cụ có **Nghe thử**.
- **Giấy dán, sàn, cửa, mái, mặt đất**: chạm một mẫu là căn nhà khoác lên ngay, có nhãn **Đang xem thử** và số điểm cộng. Chạm tường hay phòng khác thì thử ở chỗ đó. Mua xong mẫu ở lại đúng chỗ vừa thử. Mẫu đã có thì bấm **Dán phòng này**. Bản thiết kế, điểm và bản lưu không đổi khi mới xem thử.
- **Kho báu**: chạm hình có dấu con mắt để xem thử món hiếm trong nhà. Món chưa mở hiện rõ hình thay cho bóng đen.
- **Ảnh Tổ Ấm** (`art/nest-house.webp`) là cung điện mái vòm vàng trên mây, dựng từ đồ cấp cao nhất trong game.

Đã kiểm tra: lint, build:github, bài trình duyệt của Tổ Ấm ở sáu cỡ màn, ảnh chụp trên máy tính và điện thoại. Chưa kiểm tra: điện thoại thật.

## 25/12/2026 · Sửa lỗi kết nối khi mở game trên iPhone, iPad (PR 61)

Chủ game nhắn "Ios bị lỗi kết nối", ở màn hình đầu tiên khi mở link bằng Safari. Mạng và máy chủ không lỗi, có hai chỗ Safari không chạy được:

- **Trang `/dao-bi-an/`** báo "Chưa tải được game. Kiểm tra kết nối rồi thử lại nhé." Safari bỏ qua thẻ `<base>` khi trang tự gọi `import('./launch.js')`, nên tìm tệp này trong `/dao-bi-an/` và gặp lỗi 404. Chrome thì tìm đúng `/game-3-anh-em/`. Giờ trang ghi đủ đường dẫn. Trang nằm ở kho `BiTi1903.github.io`, nên phải chép `dist/github/dao-bi-an/index.html` sang đó thì link mới hết lỗi.
- **iOS cũ hơn 16.4** báo "Chưa tải đủ dữ liệu game" sau khi đăng nhập, từ PR 60. `resources.js` dùng một kiểu tìm chữ (lookbehind) mà các bản đó chưa có. Đã viết lại, chữ và icon hiện ra giống hệt.

Thêm `safari.test.mjs` để hai lỗi này không quay lại.

Đã kiểm tra: tái hiện lỗi trên game thật bằng WebKitGTK 2.52 (cùng nhân với Safari), bản sửa vào được màn đăng nhập. Bộ máy JavaScript của WebKit 2.36 (đời Safari 15.4) từ chối kiểu tìm chữ cũ. So 371.709 đoạn chữ trước và sau, không khác. Lint, build:github, test:ui. Chưa kiểm tra: iPhone thật.

## 25/12/2026 · Đồng bộ giao diện, màu galaxy, đủ hoạt ảnh (PR 60)

Chủ game gửi 17 ảnh kèm nhận xét: "ko được giảm đồ họa", "thay hết = icon", "các nút cần ngang bằng nhau", "khi nâng cấp cái gì đó thì phải cho xem bản hiện tại", "đổi lại màu galaxy, màu hồng nhẹ". Phần Trứng bí ẩn và cửa hàng nằm ở PR 59.

Đồ họa:

- **Cá, Pet, trang trí luôn cử động đủ**, kể cả khi chưa chạm vào. Trước đây bể cá chỉ cho con đang chọn cử động đủ. Đảo Pet, đảo bạn bè và đồ Tổ Ấm ở mức tiết kiệm cũng bị như vậy, đã sửa luôn. Pet đói không còn nằm nghiêng. Máy không có card đồ họa, hoặc người chơi tự chọn mức Tiết kiệm, vẫn vẽ ít hơn.
- **Đảo San Hô** bỏ rong và san hô 3D dựng sẵn của từng vùng, chỉ còn nền. Đồ trang trí người chơi mua vẫn giữ.
- **Hộp quà** vẽ lại, dùng chung cho mọi thông báo và bảng thưởng (`giftIcon` trong `resources.js`, hình trong `layout.css`). Mật dâu có icon riêng.

Giao diện:

- **Màu chung** nằm ở `look.js` và `theme.css`: thanh galaxy có sao, nút hồng nhẹ, nút chính vàng. Trang admin, mục **Giao diện**, có 5 bộ màu sẵn và bộ Tự chọn. Màu chữ tự đổi theo nền để đọc được.
- **Icon thay chữ**: ngọc, vỏ ốc, sao, phần ăn, cám, hạt, tên cây trồng. Chữ vẫn còn cho máy đọc màn hình.
- **Dấu ?** ở Đảo Mây, Đảo Pet, đảo bạn bè và Đảo San Hô mở popup có icon, tên, tác dụng, cách kiếm (`legend.js`).
- **Nâng cấp** đặt bản hiện tại cạnh bản sau khi nâng (`versus.js`): đảo, giống cây, chậu, tầng, kho, lò, máy ép, công trình, bậc Pet, bậc cá, đồ trang trí bể cá. Vườn Hộ Vệ và Tổ Ấm vốn đã có.
- **Nút** trong cùng bảng rộng và cao bằng nhau, hàng nút dưới bảng dài luôn thấy khi cuộn. `layout.css` là tệp CSS nạp cuối cùng, giữ các quy tắc chung này.
- **Máy tính**: bảng rộng hơn, bản đồ Đảo Pet có một thanh đầu, Tổ Ấm không đè Đảo Mây, Tổ Ấm và Vườn Hộ Vệ có hiệu ứng rê chuột, số FPS nằm cạnh tên game. Kéo nhân vật ở sảnh để xoay.
- **Bảng xếp hạng** đổi bộ lọc không chớp, giữ nguyên chiều cao, chữ nút không bị cắt.
- **Trứng bí ẩn** (PR 59) dùng màu chung, có trong popup ? của Đảo Pet. Nút "Ánh kim là gì?" mở lại đúng mục.
- Bỏ vạch màu "tai thỏ" trên thẻ cám, nút phóng to trong Xem Pet, dòng "Sau khi mua còn...".

Đã kiểm tra: lint, build, các bài test liên quan, bộ kiểm tra trên trình duyệt cho ba đảo, Tổ Ấm, Vườn Hộ Vệ, trang admin, ảnh chụp ở bốn cỡ màn. `check-ui.mjs` dừng ở nút Thêm của bếp trên màn rộng 320 px, `main` trước đó cũng dừng đúng chỗ này, các bước sau đều đạt khi bỏ qua bước đó. Chưa kiểm tra: điện thoại thật và tốc độ khung hình trên máy yếu khi mọi con vật cùng cử động.

## 25/12/2026 · Trứng bí ẩn, mua đồ ngay trong Thời trang (PR 59)

Chủ game nhắn "thêm mua trứng pet, trứng bí ẩn này nở ngẫu nhiên theo phẩm..., giá bạn cho tạm, tôi sửa admin. 1 ngày mua bnh đó, làm nv bnh đó thì có..." và "bỏ cửa hàng đi, thời trang mua trực tiếp".

Trứng bí ẩn:

- Thẻ nằm ở đầu tab **Ấp trứng** của Đảo Pet, hiện khi đã có Pet đầu tiên. Mở ra là có ngay một Pet mới, không cần Pet bố mẹ, điểm vườn hay chờ ấp, và không trùng bé đã có. Phẩm nào đủ bé rồi thì trứng đổi thành sao.
- Số tạm: 1.000 vàng một quả, mỗi ngày mua 3 quả, xong 5 nhiệm vụ trong ngày được tặng 1 quả. Tỉ lệ Thường 35%, Hiếm 38%, Sử thi 18%, Huyền thoại 7%, Thần thoại 2%. Đủ bé thì nhận 10, 15, 25, 50, 120 sao. Tất cả sửa trong admin, **Con số → Đảo Pet → Trứng bí ẩn**.
- Nút **?** mở bảng nói tác dụng, tỉ lệ, số bé còn thiếu của từng phẩm và cách kiếm. Quà trứng cũng có một dòng trong **Nhiệm vụ hôm nay**. Sổ giải thích có thêm mục Trứng bí ẩn.
- Trứng được trừ, Pet được lưu trước khi hoạt ảnh nở chạy, nên thoát giữa chừng không mất gì. Máy chủ tự rút lại phẩm, kiểm tra vàng, giới hạn ngày và số nhiệm vụ.

Thời trang:

- Bỏ màn Cửa hàng trang phục, nút Cửa hàng ở sảnh và số vàng riêng của nó. Mua từng món hoặc cả bộ ngay trong **Thời trang**. Số vàng đang có hiện ở góc gương. Giá dùng hình đồng vàng thay cho chữ.
- Bảng xác nhận mua bỏ dòng "Sau khi mua còn...".
- Trong admin, công tắc Cửa hàng đổi tên thành **Mua bằng vàng**: tắt thì chưa mua được trang phục và Trứng bí ẩn. Tab Cửa hàng của Đảo San Hô giữ nguyên vì đó là chỗ mua cá.

Đã kiểm tra: lint, toàn bộ test (thêm `mystery-egg.test.mjs`), test:ui, bài ba đảo, mua và mở trứng khi chơi trực tuyến trên máy chủ cục bộ, đổi giá trong admin rồi mua theo giá mới, ảnh chụp dọc, ngang và web. Chưa kiểm tra: điện thoại thật.

## 25/12/2026 · Sửa theo báo cáo review lần 2 (PR 58)

Chủ game gửi báo cáo review và nhắn "chỗ nào hợp lý thì sửa hết". Mã quà và mật khẩu 6 số giữ nguyên như đã chốt ngày 24/12.

Giao diện:

- **Sảnh**: tên nhân vật không còn bị cổng Vườn Hộ Vệ và nhãn Tổ Ấm đè, cổng không che rồng đi cùng, nút Phối đồ cao 44 px.
- **Thời trang** màn ngang nhỏ: nhóm đồ thành một cột bên trái nên thấy hai hàng đồ. Bộ Thánh Nữ Pha Lê có nền tối hơn để không chìm.
- **Vườn Hộ Vệ**: màn dọc thấy ngay hàng cây đầu tiên, mục tiêu ba sao chuyển xuống dưới. Thanh Cây, Dạng, Bùa, Pet đứng yên khi cuộn.
- **Đảo Mây**: tầng trên không bị thanh đầu trang cắt, huy hiệu không đè lên hình của nút, màn ngang thấp vẫn thấy Pet trợ thủ. **Đảo San Hô**: màn dọc cho cá bơi trong vùng cao hơn và cách nhau xa hơn.
- **Tổ Ấm**: người chơi vào sâu trong nhà hơn, mỗi Pet có chỗ đứng riêng cùng phòng và tự tránh khi đứng chồng lên nhau.
- Nút trong các bảng cao 44 px trên mọi cỡ máy, chữ nhỏ nhất 12 px. Ngọc, sao và phần ăn có dấu chấm ngăn hàng nghìn. Nút quay về trên ba đảo chỉ còn mũi tên, giống Tổ Ấm và Vườn Hộ Vệ.

Hiệu suất:

- Máy Android 6 GB RAM không còn bị ép xuống mức Thấp. Máy nào chạy chậm thật thì được hạ mức và nhớ trong 14 ngày.
- Sảnh ẩn hẳn khi mở Đảo Mây, Đảo Pet hoặc Thời trang.
- Pet ở sảnh, Thời trang, Tổ Ấm và Mê Cung gộp thành một khối có xương: Pet Thần thoại từ 32 đến 36 lượt vẽ còn 6. Bài test `pet-rig.test.mjs` so chuyển động của khối gộp với bản rời.
- Đồ Tổ Ấm ở mức Thấp giảm từ 919.000 còn 668.000 tam giác cho cả 326 món, riêng bồn hoa tròn từ 15.396 còn 7.004.

Code: bỏ chữ `export` ở hơn 30 hàm chỉ dùng trong tệp của nó, bỏ CSS `.choosePet`.

Báo cáo nói chưa đúng, nên không sửa: `.closetView`, `.storeView`, `.st-*` và `.r-*` vẫn đang dùng. Cây hạt hiếm trả 1,7 đến 1,8 điểm mỗi phút, cao hơn cây thường 1 điểm mỗi phút, vì báo cáo đọc nhầm cột EXP của Pet thành số phút.

Chưa làm: tách `pet-farm.js` và các hàm quá dài, 328 khai báo CSS bị ghi đè, hằng số `LOOK_SLOT`, đường cong EXP sau cấp 15, phân quyền thiết bị admin. Trần `xpAllowance` đổi được trong trang admin.

Đã kiểm tra: lint, toàn bộ test, test:ui, bài Vườn Hộ Vệ, Tổ Ấm và ba đảo, ảnh chụp ở sáu cỡ màn dọc và ngang. Chưa kiểm tra: điện thoại thật.
## 25/12/2026 · Phim mở đầu mới dài 47,6 giây, 2K (PR 57)

Chủ game nhắn "đẩy video mới nhất lên", rồi "đẩy lên bản full ko giảm chất lượng" và "vậy giảm 2K cũng được". Phim mới là bản dựng lần 4, thay trailer 25 giây.

- **Bản ngang** 2560 × 1440 làm từ phim 4K. **Bản dọc** 1440 × 2560 dựng lại từ đầu theo khung 9:16, máy quay lùi rộng hơn và chữ to hơn, không cắt hai bên của bản ngang. Mỗi bản 73 MB. Bản 4K gốc nặng 285 MB, GitHub chặn tệp trên 100 MB nên không đưa lên được.
- Lần đầu mở game và nút xem lại đều chiếu bản 2K. Máy không giải mã được 2K thì tự nhận bản Full HD 18 MB.
- Cách tải giữ nguyên: chờ đủ phim rồi mới phát, tải tiếp khi rớt mạng, nút **Vào game** bấm được ngay từ đầu. Phim đã tải được giữ trên máy, xem lại không tải lại. Máy từng lưu phim 4K cũ được xóa bản đó khi mở game.
- Bảng tải ghi **Tải tài nguyên**, dòng dưới ghi **Phim mở đầu · 2K**. Bỏ chữ trailer ở mọi chỗ người chơi thấy.
- Người đã xem phim cũ hoặc đã đăng nhập không bị chiếu lại. Muốn xem thì bấm nút phim cạnh logo ở màn đăng nhập.

Mã dựng phim và bản 4K không nằm trong kho này. Đã kiểm tra: lint, build:github, bài test phim mở đầu và kho tài nguyên, ảnh chụp phim ở màn dọc và ngang. Chưa kiểm tra: điện thoại thật và tốc độ tải trên mạng di động thật.

## 24/12/2026 · Sửa toàn bộ báo cáo review, trừ mã quà và mật khẩu (PR 56)

Chủ game nhắn "Sửa hết trừ mã quà và mật khẩu". Mã quà và mật khẩu 6 số giữ nguyên.

Cơ chế chơi:

- **Ngày của quà và nhiệm vụ** lấy theo giờ máy chủ. Máy chủ từ chối ngày tương lai và ngày lùi, nên chỉnh giờ điện thoại không làm mới nhiệm vụ, Thử thách ngày hay đơn ngày của Tổ Ấm.
- **Tìm màu** trả đủ khi qua màn mới. Chơi lại màn cũ được 8 vàng và 3 EXP.
- **Giao hàng vườn** trả vàng và EXP theo số sao của đơn, Tàu mây trả 60 vàng thay vì 18. **EXP của cây** tính theo phút trồng, nên cây lâu không còn thua cà rốt.
- **Quà theo cấp** từ cấp 20 đến 500, mỗi quà nhận một lần. Người đã qua cấp đó nhận được ngay.
- Mọi con số mới đều chỉnh được trong trang admin.

Người mới:

- **Phim mở đầu** dùng bản 720p khoảng 4 MB và có nút **Vào game** ngay từ đầu. Nút này từng được bỏ theo ý chủ game ngày 23/12, bản review đề nghị thêm lại. Đã xóa bốn bản phim không dùng tới.

Hình ảnh:

- Bộ đồ cũ rẻ hơn bộ Hào Quang. Dạ Hội có cánh riêng, thêm dáng váy và quần. Mắt và miệng ôm theo mặt, vòng hào quang tròn và không hở phía sau, Hồng Trà Hoàng Cung có voan liền.
- Làm lại ba cá heo, cá mập và hai cá voi. Bốn con rồng khác dáng nhau. Cá Đuối Thiên Hà sáng hơn.

Giao diện:

- Một cách viết số có dấu chấm ở mọi nơi. Nút bấm cao ít nhất 44 px.
- Sảnh ngang nhỏ không còn che nhau. Bếp không còn đè chữ, nút chính ghi **Vào bếp**.
- Xưởng còn một nút Xay với nút cộng trừ. Nút khóa ở Vườn Hộ Vệ đọc rõ. Kho súng dùng bộ icon chung. Làm lại màn mở đầu của Bida, Tiến lên và nền Tìm màu.

Tài khoản và admin:

- **Hoàn tác** chỉ lấy lại phần đã sửa lần đó. **Về trước lần này** đưa cả hồ sơ về bản cũ, có cảnh báo.
- **Tặng quà nhiều người**, sửa Tổ Ấm và Vườn Hộ Vệ, trang **Thống kê**. Số người theo ngày và tổng vàng đếm từ bản này.
- Tên trong phòng, chat và xếp hạng lấy từ tài khoản. Đổi tên lúc đang trong phòng thì vào lại phòng mới thấy.
- Danh sách bạn có ô tìm theo tên và nhớ 24 bạn đã ghé từ máy này.
- Máy chủ từ chối bản lưu thì **Tài khoản → Thử lấy lại** khôi phục phần còn dùng được.

Hiệu suất và code:

- Hình Tự động hạ mức khi sảnh chạy dưới khoảng 25 khung hình một giây, trước là 13.
- Gộp các đoạn trùng, bỏ hàm và lớp CSS không dùng, bỏ 237 khai báo CSS luôn bị ghi đè. So kiểu hiển thị của 23 màn ở hai chiều màn hình trước và sau khi dọn, chỉ khác màu ngẫu nhiên của Tìm màu.
- Bỏ `wrangler.pages.json` và `scripts/check-pages.mjs`. Giữ `functions/api` và các APK cũ vì bài test của bản phát hành còn dùng.

Chưa làm được:

- Lịch sử git vẫn khoảng 212 MB. Muốn giảm phải viết lại lịch sử của nhánh chính.
- Kết quả đấu online vẫn do máy chủ phòng quyết định.

Đã kiểm tra: lint, build:github, các bài test liên quan, bài trình duyệt của bản phát hành, phim mở đầu, Vườn Hộ Vệ, Tổ Ấm, ba đảo và admin. Chưa kiểm tra: điện thoại thật, âm thanh trên máy thật, dữ liệu và trang đang chạy thật.

## 24/12/2026 · Tổ Ấm: sửa theo bản đánh giá To-Am-Review.html (PR 55)

Chủ game gửi bản đánh giá Tổ Ấm và nhắn "sửa cho tôi". Đã sửa các lỗi ưu tiên 1 và 2 cùng những đề xuất về giao diện, độ mượt, cơ chế mà bản đánh giá nêu rõ cách sửa. Giá, thưởng và mốc giữ nguyên.

Lỗi chơi:

- **Lưu ngay**: mỗi thay đổi ghi vào máy trong cùng lần chạm, trước đây chờ gần một giây nên thoát nhanh là mất. Máy chủ vẫn nhận gộp sau 0,9 giây. Có nhãn "Đã lưu trên máy", và "Chưa lưu được" khi bộ nhớ đầy.
- **Phòng làm dở của khách quý** lưu theo mã người chơi, không theo tên. Hai người trùng tên không ghi đè nhau. Bản cũ theo tên vẫn mở được.
- **Đồ xem thử** không còn cộng điểm ấm cúng, nên không nâng cấp nhà được bằng món chưa mua.
- **Sàn chưa mua** không lát được bằng công cụ Phòng và Nền. Sàn lát kiểu đó từ trước trở về sàn gỗ miễn phí, cả khi bạn bè ghé thăm.
- **Nhận đơn khách quý lúc đang chọn Mái** không còn kẹt ở công cụ khách không cho dùng.
- **Đồ khách cần phải nằm trong phòng kín**. Đơn "Quán trà sân nhà" vẫn tính đồ ngoài sân. Món đang ở ngoài sân được báo riêng, và phòng cần đặt sáng lên khi kéo.

Giao diện:

- Bảy công cụ xây nhà hiện hết cùng lúc. Lúc xóa có nút đỏ "Đang xóa", Hoàn tác và Thoát xóa.
- Bảng món đồ: chỉnh một thứ mỗi lần bằng thanh kéo và nút cộng trừ. Hủy xem thử, Mua, Cất vào kho, Xong luôn nằm trong màn hình, kể cả 568 × 320. Nhân bản và Nâng sao nằm trong Thêm.
- **Tất cả** trong Trang trí mở danh sách loại đồ, tìm theo tên không cần dấu, lọc đang có, mua được, chưa sở hữu. Hai loại vừa xem đứng đầu hàng.
- Chọn nhà đầu tiên thấy cả ba căn, điểm và số chỗ còn trống, bấm chọn rồi mới xác nhận. Ba việc nhỏ hướng dẫn người mới thay cho bảng chữ dài.
- Kho báu nói đủ câu mốc cần đạt và có nút tới đúng chỗ làm mốc đó. Từ hòn đảo khác quay lại Tổ Ấm thì mở lại đúng bộ sưu tập.
- Mẫu đang chọn có dấu tích. Hàng màu và danh sách giữ nguyên chỗ cuộn, bàn phím không mất vị trí. Lời nhắc không che nút.
- Nút giao phòng thay bằng lời báo còn thiếu gì, chạm vào là tới đồ cần mượn.

Độ mượt, đo trên trình duyệt vẽ bằng CPU, 390 × 844:

- Kéo ghế trong nhà 54 món: mỗi khung hình tính 0,9 ms, trước là 21,8 ms. Nhà 400 món: 1,4 ms, trước là 37,7 ms. Phần nhà đứng yên được giữ lại, chỉ vẽ món đang cầm.
- Vẽ phòng: 95% lần đổi ô hiện ra trong 38 ms, trước là 76 ms. Nhà 400 món: 41 ms, trước là 94 ms.
- Mở bảng che kín nhà thì ngừng vẽ cảnh phía sau.

Mã nằm ở `public/nest.js` (thao tác), `nest-view.js` (bảng chữ), `nest.css`, `nest-scene.js` (vẽ), `nest-orders.js` (đơn khách, phòng làm dở), `profile.js` (lưu). `worker/social.js` bỏ sàn chưa mua khi gửi nhà cho bạn bè xem. Bản lưu không đổi cấu trúc, không có migration D1.

- Kiểm thử: `lint`, 48 bài gồm `nest`, `nest-orders`, `pages`, `release`, `archipelago`, `check-release-ui` (6/6), và 20 bài thao tác thật trong `scripts/check-nest.mjs`, có bốn bài mới cho các lỗi trên.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone, app Android, tốc độ khung hình khi có GPU, hai máy cùng một tài khoản, và thời gian lên cấp với người chơi thật. Phòng làm dở của khách quý vẫn chỉ nằm trên một máy. Không thay APK.

## 24/12/2026 · Tổ Ấm: Khách quý, 24 đơn khó và 42 mẫu hoàn thiện hiếm (PR 54)

Chủ game muốn thêm đồ xịn mở khóa khó hơn, mở dần dần, đồ đẹp nằm ở mốc khó, và chạy thêm một luồng song song với Kho báu. PR này nối vào nhánh của PR 53, chưa lên game thật.

- **Khách quý** là tab mới trong Đơn khách, có sáu hạng, mỗi hạng bốn đơn: Khách phương xa (nhà cấp 4, 20 sao), sành điệu (cấp 5, 34 sao), kỳ lạ (cấp 6, 48 sao), quyền quý (cấp 7, 62 sao), hoàng gia (cấp 8, 78 sao), thần tiên (cấp 9, 95 sao). Trong một hạng, xong đơn này mới mở đơn sau. Hạng chưa mở cho xem trước quà và điều kiện.
- **Yêu cầu riêng**: 20 kiểu, ví dụ chia đủ phòng có cửa riêng, đèn chiếu 85% sàn, chừa lối đi, ghế sát lò sưởi, đèn hai bên giường, cây ngoài sân, giường trên gác, giới hạn vàng hoặc số món, không lặp đồ, đủ màu, đủ điểm ấm cúng. Hàng chữ trên phòng báo ngay còn thiếu gì. Từ hạng quyền quý, khách cho đập tường và xây thêm.
- **42 mẫu hoàn thiện mới**: 15 giấy dán, 13 sàn, 5 mái (phủ tuyết, nhà kính, cung đình có rồng chầu, vòm vàng, bánh kem), 5 cửa (kính màu, tàu ngầm, nguyệt môn, trái tim, son đinh đồng), 4 mặt đất. 24 mẫu chỉ khách quý tặng, 18 mẫu bán từ nhà cấp 5 tới cấp 10. Dải ngân hà, đáy biển, dung nham, vòng phép sáng lên buổi tối. Tranh vẽ bằng mã trong `public/nest-patterns.js`.
- **Phòng làm dở** của khách quý giữ trên máy đang chơi, mỗi người chơi tối đa sáu phòng trên một máy. Đơn chưa đủ 3 sao thì căn phòng vẫn còn để làm tiếp.
- **Bảng chọn mẫu** dùng một ảnh vẽ sẵn (`public/art/nest-skins.webp`), trước đây máy phải vẽ từng mẫu lúc mở bảng. Thêm mẫu mới thì chạy `node scripts/build-nest-art.mjs build skins`.
- **Khách quen hôm nay** chỉ chọn trong 24 đơn thường.
- **Máy chủ** kiểm thứ tự mở đơn, cấp nhà, số sao, và không cho mua mẫu chỉ để tặng (`vipAllowed` trong `public/nest-vip.js`, `validNest`). Bản lưu không đổi cấu trúc, không có migration D1.
- **Admin**: nhóm Tổ Ấm có thêm bậc và thưởng của khách quý, cách đo yêu cầu, và mọi con số của từng đơn.
- Kiểm thử: `lint`, 40 bài phát hành, `check-release-ui` (6/6), 22 bài trong `tests/nest.test.mjs` và `tests/nest-orders.test.mjs`, 16 bài thao tác thật trong `scripts/check-nest.mjs` ở năm cỡ màn hình. Một người xây tự động (`tests/nest-builder.mjs`) đạt 3 sao ở cả 24 đơn, bằng đồ khách cho mượn và trong giới hạn của đơn.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone, app Android, và độ khó có vừa sức người chơi thật không. Phòng làm dở chưa đồng bộ giữa hai máy. Không thay APK.

## 24/12/2026 · Tổ Ấm: Kho báu, 80 món hiếm mở dần theo mốc (PR 53)

Chủ game muốn thêm nhiều đồ xịn, khó mở hơn, mở từng món một chứ không mở hết cùng lúc, đồ đẹp nằm ở mốc khó.

- **Kho báu** là tab mới trong Trang trí, có 10 bộ, mỗi bộ 8 món: Xứ sở kẹo (nhà cấp 2), Hội chợ mây (3), Thủy cung san hô (4), Rừng tiên (5), Cung trăng và Tháp phép thuật (6), Lâu đài băng (7), Điện rồng vàng (8), Trạm vũ trụ (9), Thiên cung (10).
- **Mở lần lượt**: mỗi món cần có món đứng trước và đạt mốc riêng, ví dụ số loại đồ, sao từ đơn khách, đơn 3 sao, đồ 3 sao, mẫu giấy dán, cấp nhân vật, số Pet, số loài cá, điểm vườn, màn Vườn Hộ Vệ. Món thứ tám đẹp nhất bộ, không bán, tặng khi đủ bảy món, mỗi nhà một cái.
- **Bảng của từng bộ** cho thấy món đã có, món tiếp theo kèm thanh tiến độ, món về sau chỉ hiện bóng. Khi một món vừa mở có lời báo và chấm đỏ.
- **Mô hình** làm riêng: `public/nest-wonders.js` (80 món), chín con vật nặn trong Blender (`scripts/nest_sculpt.py`), nhiều món phát sáng và chuyển động như vòng quay ngựa gỗ, đu quay, đoàn tàu, rồng vàng. Máy yếu dùng bản ít chi tiết.
- **Đèn**: nhiều đèn gần nhau không còn trắng xóa, vàng bạc bắt sáng buổi tối, đồ cao hơn một tầng được chiếu tới đỉnh. Sửa mặt bị lộn của khung cửa và cửa sổ, vẽ lại ảnh nhỏ.
- **Đặt món mới** ngoài vườn thì đồ nằm phía trước nhà, góc nhìn dời theo.
- **Máy chủ** kiểm thứ tự, mốc, giá và quà của từng món trong `fairLadder` (`public/nest-ladder.js`). Bản lưu không đổi cấu trúc, không có migration D1.
- **Admin**: nhóm Tổ Ấm có thêm bảng món hiếm (giá, điểm) và bảng bộ sưu tập (cấp nhà mở, mốc của từng món).
- Kiểm thử: `lint`, 40 bài phát hành, `check-release-ui` (6/6), 15 bài trong `tests/nest.test.mjs`, 10 bài thao tác thật trong `scripts/check-nest.mjs` ở năm cỡ màn hình. Nhà có 18 đến 20 món hiếm vẽ bằng CPU mất khoảng 26 đến 40 ms một khung trên máy thử.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone, app Android, và nhịp mở khóa có hợp với người chơi lâu ngày không. Không thay APK.

## 24/12/2026 · Tổ Ấm: khu xây và trang trí nhà (PR 53)

Chủ game muốn một trò xây nhà lớn riêng: tự do chỉnh, thiết kế, nâng cấp, nhiều đồ đẹp như Play Together. Làm thành khu mới trong game, mở từ ngôi nhà ngoài sảnh ở cấp 7. Người chơi có hồ sơ từ trước vào được ngay.

- **Đồ trang trí**: 246 món 3D ở 14 nhóm, có góc Việt (chõng tre, xích lô, mâm cơm), Tết, Noel, sân vườn, hồ bơi. Mỗi món xoay, đổi 15 màu, đổi màu gỗ, phóng từ 50% đến 180%, chỉnh độ cao. Đồ nhỏ đứng trên bàn và đi theo bàn. Đèn bật tắt, ghế ngồi được, giường nằm được.
- **Xây nhà**: kéo để vẽ phòng, tường và nền trên lưới 1 mét, 13 kiểu cửa và cửa sổ, 7 kiểu mái tự ôm theo tường, 3 tầng có cầu thang. Sửa tường không tốn vàng, hoàn tác được. Giấy dán và sàn mua một lần, dùng mãi.
- **Nâng cấp**: 10 cấp từ Nhà nhỏ tới Cung điện mây. Điểm ấm cúng tính từ đồ, phòng đủ đồ, phòng cùng phong cách và giấy dán. Đồ nâng được tới 3 sao.
- **Đơn khách**: 24 đơn, đồ cho mượn, trả vàng, EXP và một món quà. Mỗi ngày có một đơn làm lại được và một khách ghé tặng vàng.
- **Thêm**: bốn thời điểm trong ngày, chụp ảnh, ba bản thiết kế đã lưu, thăm nhà bạn. Máy chủ chỉ gửi ngôi nhà, không gửi bản lưu.
- **Máy chủ** kiểm giá đồ, giấy dán, sao, cấp nhà và quà của đơn trong `validNest`. Bản lưu có thêm mục `nest`, bản lưu cũ không phải đổi. Không có migration D1.
- **Admin**: nhóm Tổ Ấm có giá, điểm, cấp mở của từng món, từng cấp nhà, phần thưởng, và công tắc bật tắt khu này.
- **Máy yếu**: mức Thấp vẽ bằng CPU vẫn chơi được. Cung điện 428 món vẽ một khung khoảng 15 ms trên máy thử, lúc xoay sang góc mới có khung tới 90 ms. Đồ khuất dưới mái không vẽ.
- Kiểm thử: `lint`, 40 bài phát hành, 13 bài mới trong `tests/nest.test.mjs`, 9 bài thao tác thật trong `scripts/check-nest.mjs` (`npm run test:ui:nest`) ở 320 × 568, 390 × 844, 667 × 375, 844 × 390, 1024 × 768, 1280 × 720. Vẫn đạt `check-release-ui`, `check-guard`, `check-islands`.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone, app Android, thăm nhà giữa hai tài khoản thật trên máy chủ thật, và mức giá có hợp với người chơi lâu ngày không. Không thay APK.

## 24/12/2026 · Sảnh: cửa vào Vườn Hộ Vệ là cổng không gian (PR 52)

Chủ game thấy nhà kính xấu, muốn vẽ lại kiểu quái vật đấu cây và pet, làm thành cổng không gian.

- Ảnh mới `public/art/guard-gate.webp` thay `guard-house.webp`: vòng đá có tinh thể, bên trong là trời xoáy, ba con quái của Vườn Hộ Vệ chui ra, bí, hướng dương, cà rốt và một bé pet đeo băng đỏ chặn phía trước. Dựng bằng `gate()` trong `scripts/lobby_isles.py` (`python3 scripts/lobby_isles.py gate`).
- Cổng to hơn nhà kính khoảng 15% trên máy tính, biển tên đặt thấp hơn để không che cây và pet, hình nơi vừa sáng lại nằm phía sau cổng.
- Đã đo chồng lấn ở 22 cỡ màn, đạt `check-guard` (8/8). Chưa kiểm tra: điện thoại thật, Safari, app Android, phòng đông người.

## 24/12/2026 · Áp dụng bản review thiết kế: chữ, nút, khung và lời trong game (PR 50)

Làm hết sáu phần của bản review, trên nền PR 49. Không đổi giá, thời gian, phần thưởng, chỉ số quái hay cấu trúc bản lưu. Mọi con số trong lời mới đều đọc từ luật hiện hành nên vẫn sửa được trong admin.

- **Phông chữ**: hai tệp Nunito tĩnh thay bằng `nunito-variable.woff2` (thêm `nunito-ext.woff2` cho ký tự hiếm, chỉ tải khi cần). Tên cũ `Text` đã bỏ. Titan chỉ còn ở tên đảo, tên trùm và lúc đặc biệt. Cỡ chữ theo vai trò: 18 px cho tên, 16 px cho nút chính, 15 px cho lời dẫn, 13 px cho số và thời gian. Không còn chữ dưới 12 px ở 20 màn đã đo, trước đó là 28% đến 42% trên các cỡ điện thoại.
- **Một ngôn ngữ cho mọi bảng** (`public/panels.css` là tệp mới, nạp sau cùng): màu vàng chỉ dành cho việc chính trong nhóm, danh sách ngang hàng dùng nút nhạt, thẻ đã chọn có nền bạc hà và dấu tích, tab gạch chân xanh, mục đang mở ở thanh dưới có nền sáng, cảnh báo dùng chữ màu gạch kèm biểu tượng, đỏ đậm chỉ cho bán cá. Lệnh chung dùng một bộ biểu tượng nét 2 px, một kiểu viền bàn phím.
- **Bảng chia món**: tên bé, món ăn, XP nhận được, món dùng và số còn lại, cảnh báo hết món. Chỉ danh sách cuộn, cảnh báo và nút luôn trong tầm nhìn ở 568 × 320.
- **Hồ sơ Pet**: tên, cấp, XP và thanh tiến độ ở đầu, ba tab Chăm sóc, Gắn bó, Kỹ năng.
- **Khay gieo hạt**: hạt là thẻ có thời gian và điểm, hạt đang gieo có dấu tích. Vẫn một chạm là gieo.
- **Cửa hàng cá**: chọn cá trước, nút "Mua cá hề · 5 ngọc" và "Sau khi mua còn 141 ngọc" ở dưới.
- **Chuẩn bị trận**: chỉ "Vào vườn" màu vàng. Chạm một ô trong đội thì cây thay hiện ngay trong khung đó. Mục tiêu "Không dùng lượt cứu làn" được giải thích ở lần đầu.
- **Đảo Mây, Đảo Pet, San Hô, sảnh**: trợ thủ có hàng riêng, đồng hồ chi tiết chỉ ở chậu đang chọn, "Sạch 100%" được ưu tiên khi thiếu chỗ, cấp đảo nằm dưới tên đảo.
- **Lời trong game**: sửa theo bảng gợi ý, ví dụ "Nâng đảo", "Cho 8 bé ăn thêm", "3 củ → 1 phần ăn", "Còn 20 cá đói", "7 giờ 59 phút".
- **Chạm hai lần**: bữa ăn, lên cấp bằng món ăn, mua cá và đổi cây chỉ trừ một lần.
- Kiểm thử: `lint`, 223 bài luật, `check-islands`, `check-guard`, `check-release-ui`, `check-welcome-film`, `check-ui`. Thêm bài giữ mốc 12 px, bài đọc thời gian thành lời, bài chạm hai lần và bài đổi cây tại chỗ. Vài bài cũ sửa theo nhãn và thao tác mới. So trước sau 20 màn ở năm cỡ 320 × 568, 390 × 844, 568 × 320, 844 × 390, 1440 × 900.
- Gộp với PR 51: giữ vị trí nhà kính mới. Biển ở màn thấp ghi cả mục tiêu, ví dụ "8-10 · Hạ Vua Giông", và canh theo mép phải để không tràn màn 568 × 320.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone, cỡ chữ lớn của máy, mạng tải phông chậm, và bài thử 3 giây với 5 người mới mà bản review đề nghị. Không thay APK.

## 24/12/2026 · Sảnh: nhà kính không còn bị nút che (PR 51)

Trên màn ngang (máy tính và điện thoại xoay ngang), nút "Chơi chung", "Chọn trò", "Tạo phòng" đè lên biển nhà kính và mái nhà chồng lên nhãn Đảo San Hô. Sửa trong `public/lobby-home.css`.

- Nhà kính đứng ngay trên cụm nút, dù cụm cao bao nhiêu (trước đây chừa một khoảng cố định).
- Máy tính: nhà kính đứng thấp gần nhân vật, Đảo San Hô treo cao phía ngoài, đối xứng với hai đảo bên trái.
- Màn thấp (điện thoại xoay ngang): nhà kính nhỏ hơn và biển chỉ còn màn chơi, ví dụ "Tiếp tục 1-5". Mục tiêu và quà xem trong Vườn Hộ Vệ.
- Điện thoại dọc và máy tính bảng dọc: biển không còn chạm mép phải.
- Sửa lỗi có sẵn: sau khi thoát Vườn Hộ Vệ, cả sảnh đôi lúc bị trôi lên và mất thanh trên cùng (`overflow:clip`).
- Kiểm thử: thêm một bài vào `scripts/check-guard.mjs`. Đạt `check-guard` và `check-islands`.
- Chưa kiểm tra: điện thoại thật, Safari, app Android, phòng đông người. Người mới còn dòng mục tiêu trên màn rất thấp thì mái nhà kính vẫn chạm nút Chat một chút.

## 24/12/2026 · Sửa theo review sau cập nhật: ba đảo, sảnh, Vườn Hộ Vệ (PR 49)

Làm hết mục ưu tiên 1 và 2 của bản review. Mục 3 là đo cân bằng và thử với người thật nên chưa làm, không đổi chỉ số quái hay phần thưởng nào.

- **Đảo Pet**: bộ lọc đang bật được kéo vào giữa hàng và có dòng "Sắp lên cấp · 1 bé, Bỏ lọc". Bảng cho ăn luôn hiện "Dùng 3 món · Sẽ hết 3 loại" ngay trên nút, chỉ danh sách bé cuộn. Hồ sơ có dòng cấp, XP và độ no, hàng "Xem ngoại hình cấp", món giúp lên cấp ghi "Ăn để lên cấp 7". Thẻ trên đảo không còn cắt XP. Chuyến đi có nhãn "Đi nhanh · Nhiều sao mỗi giờ" hoặc "Đi lâu · Có trứng ánh kim", tính từ số trong admin. Khung nhìn lùi 6% ở màn ngang thấp để nút không che chân Pet (`islandFrame` trong `public/terrain-view.js`).
- **Đảo Mây**: thanh trợ thủ hiện đủ tên và tác dụng. Nút xay ghi "Xay 6 cây → 12 phần". Đơn hàng ghi "Có 6 · Cần 2", thiếu thì có nút "Tìm nguyên liệu" dẫn tới chậu đang lớn hoặc khay gieo. Thưởng ghi rõ "Nhân vật +4 EXP". Hành trình ghi "Chọn 1 việc để lên tầng 4".
- **Đảo San Hô**: gợi ý trong bể theo đúng bước đang làm và không bị bàn tay che. Bỏ huy hiệu số cá đói trên nút Cho ăn. Cám hết ghi "Hết". Lần mua đầu có nhãn "Đủ mua" và cách kiếm ngọc còn thiếu. Màn ngang thấp gập hàng mục chính vào nút "Cửa hàng ▾" để thấy giá.
- **Vườn Hộ Vệ**: chạm một thẻ trong đội là danh sách tự cuộn tới cây thay, cây chưa mang đứng trước. Đội 7 đến 8 cây xếp hai hàng trên điện thoại dọc. Biển nhà kính và bản đồ báo cả dạng cây, ví dụ "Thắng 8-10 · Mở 2 dạng Quả phượng" (`prizesAt` trong `public/guard-data.js`). Gió có mũi tên ở cuối mỗi làn và chữ "Gió xuôi · Quái nhanh hơn". Nút Vào vườn của Thử thách ngày và Viễn chinh ghi mục tiêu riêng.
- **Sảnh**: nhãn đảo ghi "1 cây chín", "20 cá đói", việc đã ghim đứng trước với dấu ⚑. Nhà kính không còn che nhãn Đảo San Hô ở màn 568 × 320.
- **Chung**: nút của sảnh, ba đảo và Vườn Hộ Vệ cao ít nhất 44 px ở máy nhỏ (`--tap` trong `public/touch.css`), chữ 8,8 đến 10 px tăng lên 11 đến 12 px, chỗ hẹp thì rút câu. Bếp và các bảng khác giữ mốc 40 px ở máy nhỏ nhất vì đủ một hàng nút.
- Giữ theo ý chủ game: không thêm lại nút cho cả đàn cá ăn, ảnh xem trước cấp đảo sau và chuyến đi tự lặp.
- Kiểm thử: chụp chín cỡ màn từ 320 × 568 đến 1440 × 900. Đạt 7 tệp test liên quan, `check-islands`, `check-guard`, `check-release-ui`, `check-ui`. Thêm bảy bài mới cho các lỗi trong bản review.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone, người chơi thật. Không thay APK.

## 24/12/2026 · Nút "Chơi ngay trên web" luôn hiện đủ (PR 48)

- Trước khi đăng nhập, nút "Chơi ngay trên web" bị khuất ở đáy cửa sổ "Tải và cài đặt" trên màn hình cỡ iPhone 13. Kiểu dáng giữ nút ở đáy nằm trong `public/polish.css`, tệp chỉ tải sau khi đăng nhập. Nay phần đó chuyển sang `public/mobile.css`, có sẵn từ màn đăng nhập. Chỉ phần hướng dẫn cuộn, tiêu đề và nút đứng yên.
- Kiểm thử: thêm một bài trong `scripts/check-welcome-film.mjs`, giả lập iPhone 13 và Pixel 7 ở 390 × 664, 375 × 553, 320 × 568, 568 × 320 và 844 × 390. Bài này trượt ở bản cũ.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone. Không thay APK.

## 24/12/2026 · Cửa sổ "Tải và cài đặt" không còn che trailer (PR 47)

- Lần đầu mở game bằng trình duyệt điện thoại, cửa sổ "Tải và cài đặt" tự hiện sau 120 phần nghìn giây nên đè lên trailer đang chạy. Nay cửa sổ chỉ hiện khi trailer đã kết thúc và màn đăng nhập đã mở. `public/mobile.js` bỏ hẹn giờ, `public/profile.js` gọi `offerInstall()` đúng lúc.
- Các trường hợp không có trailer (đã xem, giảm chuyển động, tiết kiệm dữ liệu, đã đăng nhập, chơi trên máy) vẫn hiện cửa sổ một lần như cũ. Liên kết mời, máy tính và ứng dụng đã cài vẫn không tự hiện.
- Kiểm thử: thêm hai bài giả lập iPhone 13 và Pixel 7 trong `scripts/check-welcome-film.mjs`. Hai bài này trượt ở bản cũ và đạt ở bản mới.
- Chưa kiểm tra: điện thoại thật, Safari trên iPhone. Không thay APK.

## 24/12/2026 · Vườn Hộ Vệ: hai dạng cây, cốt truyện, nhà kính ở sảnh, Viễn chinh (PR 43)

Làm giai đoạn 4 và 5 của bản review.

- **Hai dạng của cây** (`forms` trong `public/guard-data.js`, luật trong `public/guard-rules.js`): thắng trùm vườn 5, 6, 7, 8 lần lượt mở hai dạng của Sen trắng, Cà rốt, Bí vàng, Quả phượng. Dạng nào cũng có mặt yếu. Sen Bão đẩy xa ở một làn, Sen Sương đẩy yếu ở ba làn và làm chậm. Cà Rốt Xiên trúng hai quái, Cà Rốt Liên Thanh bắn nhanh nhưng gần. Bí Gai làm quái cắn bị đau, Bí Đá nhiều máu nhưng hồi thẻ lâu. Phượng Xòe quét ba làn, Phượng Rực dồn một làn. Đổi miễn phí ở mục Dạng khi chọn đội.
- **Mượn cây mới**: màn ngay sau khi mở một cây, cây đó được nâng tạm lên cấp trung bình của đội.
- **Cốt truyện** (`chapters`): Pet của người chơi kể tám chương. Mỗi trùm giữ ánh sáng của một nơi trên đảo, hạ trùm thì nơi đó sáng lại. Chạm công trình trên bản đồ để đọc lại.
- **Nhà kính ở sảnh** (`#greenhouse`, `public/guard-door.js` là tệp mới): biển ghi màn đang chơi, mục tiêu và phần thưởng kế tiếp, phía sau là công trình vừa sáng lại. Chạm là tới thẳng màn đó, nút Quay lại về sảnh. Chỉ hiện khi tính năng đã mở. Lối vào trong Chọn trò giữ nguyên.
- **Thử thách ngày**: mọi người cùng vườn, cùng sáu cây cấp 3, cùng Pet, không bùa, không dạng riêng. Kết quả ghi thời gian, số cây mất và lần tốt nhất trong ngày trên máy đó. Chưa có bảng xếp hạng chung.
- **Viễn chinh**: mở khi thắng 20 màn. Năm chặng liền nhau ở năm khu vườn, Pet canh làn, giọt sao và phép giữ qua các chặng. Sau mỗi chặng chọn một trong ba món: hai món giúp sức hoặc Rương hạt giống, rương chỉ nhận được nếu thắng chặng sau. Quái mạnh dần theo số vườn đã thắng. Rời giữa trận là hết chuyến, nghỉ ở màn chọn đội thì đi tiếp được khi chưa tải lại trang.
- Chín hình mới (nhà kính và tám công trình) dựng bằng `scripts/lobby_isles.py`.
- Số mới sửa được trong admin: Dạng của cây, Mở dạng của cây, Thử thách ngày, Viễn chinh, và thưởng Viễn chinh. Bản lưu có thêm `guard.forms` và `guard.trek`. Trang cũ chưa tải lại vẫn lưu được.
- Máy chơi thử: đủ 80 màn Thường. 34 lượt màn khó dần ở ba vườn cuối, mỗi dạng thắng 29 đến 33 lượt, dạng gốc 29 đến 33 (đo lại sau PR 45). Thử thách ngày thắng 28 trên 30 ngày. Viễn chinh: cây cấp 1 qua khoảng 2 chặng, cây cấp 8 thường đi hết 5 chặng.
- Chưa kiểm tra: người chơi thật, điện thoại thật, iPhone, ứng dụng Android, sảnh khi đang trong phòng nhiều người. Không thay APK.

## 24/12/2026 · Đặt lại mật khẩu bằng mã do chủ game cấp (PR 42)

Từ PR 31, người chưa lưu mã khôi phục mà quên mật khẩu thì không vào lại được. Đã thử từng cách trên máy chủ cục bộ: đăng nhập, đăng ký lại tên cũ, khôi phục không có mã, đều bị từ chối, và trang admin không có mục đặt lại.

- **Trang admin**: hồ sơ người chơi có nút **Quên mật khẩu**. Chủ game nhập tên đăng nhập người chơi báo và cách đã xác minh, máy chủ cấp mã 12 ký tự. Tên đăng nhập phải khớp hồ sơ, vì tên hiển thị có thể trùng nhau. Lần cấp mã được ghi vào Lịch sử, không ghi mã.
- **Màn hình đăng nhập**: **Quên mật khẩu?** nhận cả mã mới lẫn mã khôi phục đã lưu trước đây. Người chơi tự đặt mật khẩu, chủ game không biết mật khẩu.
- **An toàn**: mã dùng một lần trong 24 giờ. Máy chủ chỉ lưu bản băm có khóa, gắn với mật khẩu hiện tại, nên đổi mật khẩu hoặc cấp mã mới là mã cũ hỏng. Đổi xong thì các phiên đăng nhập cũ hết hiệu lực, tiến độ giữ nguyên.
- **Lời chào** có ô mới **Cách liên hệ khi quên mật khẩu**, hiện trong hộp Quên mật khẩu. Đang để trống, chủ game cần điền.
- Không đổi cấu trúc D1. Mã nằm trong bảng `game_settings` sẵn có.
- Bài thử mới `tests/password-reset.test.mjs`, và `scripts/check-admin.mjs` đi hết luồng cấp mã rồi đổi mật khẩu bằng trình duyệt thật.
- Chưa kiểm tra: máy chủ thật, điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 24/12/2026 · Cân lại độ khó Vườn Hộ Vệ (PR 45)

- **Đo bằng nhiều người chơi giả lập** (`scripts/measure-guard.mjs`, tệp mới): mỗi màn cho 200 người máy khác nhau chơi, khác tốc độ, đội cây, Pet, bùa, cấp cây và số lần đặt nhầm. Chạy `node scripts/measure-guard.mjs`, thêm `--levels 0-9` để đo vài màn hoặc `--numbers tệp.json` để thử số trước khi ghi vào game.
- **Sửa 27 màn** (bảng `tuned` trong `public/guard-data.js`), 53 màn còn lại giữ nguyên. Giảm khó 15 màn bị vọt, nặng nhất là 5-10 (Thường 46% → 87% người máy thắng), 2-8 (59% → 94%) và 7-8 Khó (11% → 60%). Tăng khó 12 màn quá dễ, chủ yếu là Lăn bí, Xe hàng, Giữ hoa quý và trùm 4-10, 7-10.
- **Số mới trong admin**: mỗi màn có thêm ô "Phần thêm ở chế độ Khó". Số 100 là như cũ. Nhờ vậy sửa được riêng màn Khó mà không đổi màn Thường.
- Máy chơi thử cũ vẫn thắng đủ 80 màn Thường, thắng 56 màn Khó (trước là 54).
- **Còn là phỏng đoán, cần người chơi thật xác nhận**: 12 màn tăng khó, các màn Sương mù (máy nhìn xuyên sương), Đuổi chuột (tốc độ chạm là giả định) và mức tỉ lệ thắng nên có của từng vườn. Màn Xe hàng 5-5 và 7-5 máy vẫn thắng gần như 100%.
- Chưa kiểm tra: người chơi thật, điện thoại thật. Màn nào đã sửa số trong trang admin thì số đó vẫn được dùng thay cho số mới. Không thay APK.

## 24/12/2026 · Sửa Đảo Mây, Đảo Pet và Đảo San Hô theo bản review (PR 46)

Làm hết ưu tiên 1 và 2 của bản review, thêm mục tiêu nhà riêng cho Pet ở ưu tiên 3.

- **Chia món cho Pet** (`public/meal-plan.js`, tệp mới): cả đảo ăn thì cho nhiều bé ăn nhất có thể, bé đói lả trước, sau đó mới tới món ruột. Trước đây tùy chỗ đứng trên đảo mà ba món nuôi được hai hoặc ba bé. Nút trên đảo là "Cho ăn" khi có bé đói và "Nuôi lớn" khi các bé đang no. Nuôi lớn, hoặc bữa dùng tới món cuối cùng, mở bảng ghi ai ăn món gì, được bao nhiêu XP và kho còn lại bao nhiêu.
- **Quà không mất khi kho phần ăn đầy**: phần dư nằm trong `heldFood` của vườn, kho có chỗ là tự vào. Áp dụng cho ca làm, thám hiểm, nhiệm vụ, bánh mì, mật dâu và quà bạn gửi. Thẻ quà báo trước số phần sẽ giữ lại.
- **Trứng đầu tiên nở sau 10 giây**, trước là 48 giây trong khi nút ghi 10 giây. Chữ, đồng hồ và lúc nở cùng đọc một số trong admin.
- **Bản đồ và đảo**: một nhãn cho mỗi đảo gồm quà, sao và kho đầy. Dấu nhỏ báo đảo còn lượt dạo chơi hôm nay. Hàng dưới bản đồ báo bé đói, quà chờ, kho gần đầy, chạm là tới nơi. Bỏ số thứ tự của đảo.
- **Mục tiêu nhà cho Pet** (`public/home-goal.js`, tệp mới): thiếu ngọc thì chạm ô trống để ghim nhà ở đó. Tiến độ hiện trên đảo và trong bể cá, đủ ngọc thì bấm về đúng ô đã chọn.
- **Trứng và ca làm**: thẻ trứng ghi đảo sẽ ở và vai trò, bảng ấp nói trước ca làm mở ở bao nhiêu điểm. Ca chưa mở ghi điểm còn thiếu thay vì mời gieo cây chưa mở.
- **Khay gieo** ghi xay được mấy phần và cây nào dành cho Pet vừa mở, có nút quay lại Pet. "Vườn cấp" đổi thành "Hạng vườn" cho khỏi nhầm với tầng.
- **Sổ Pet** có lọc Đói, Rảnh, Có quà, Sắp lên cấp và chia theo đảo.
- **Đảo San Hô**: cửa hàng ghi "Mua thêm" hoặc "Loài mới" và còn thiếu mấy ngọc. Lúc cho ăn vẫn thấy số cá còn đói. Hồ sơ cá đang đói đưa nút cho ăn lên trước, nâng bậc gập lại. Con sò ghi lý do ngọc chậm.
- **Chữ và số**: số ô xây, thưởng giao hàng, tiệc Pet, hạt và ngọc thám hiểm đọc từ luật chơi thay vì viết sẵn. Thông báo xong nhiệm vụ không còn đè lên kết quả vừa bấm.
- **Màn hình nhỏ**: đã xem 320 × 568, 390 × 844, 568 × 320 và 844 × 390 với 11 bé trên đảo và 20 cá. Nút chính cao ít nhất 44 điểm. Cửa hàng cá ở màn ngang nhỏ hiện trọn giá và nút mua.
- Không làm theo ba gợi ý. Nút cho cả đàn cá ăn một lần và ảnh xem trước cấp đảo kế tiếp đã được chủ dự án cho bỏ. Pet thám hiểm lặp lại tới khi quay về thì bản review đề nghị thử trước.
- Kiểm thử: thêm `tests/pet-care.test.mjs` và ba bài trong `scripts/check-islands.mjs`. Bốn tệp test cũ sửa giống hệt PR 44. `scripts/check-ui.mjs` đạt khi chạy cùng bản sửa của PR 44.
- Chưa kiểm tra: người chơi thật, điện thoại thật, iPhone, ứng dụng Android. Ở 568 × 320 hàng nút vẫn che chân các bé đứng trước. Không thay APK.

## 24/12/2026 · Sửa lỗi chụm phóng to trên Đảo Pet, cập nhật các bài test cũ (PR 44)

- **Đảo Pet và đảo của bạn** (`public/pet-habitat.js`): chụm hai ngón, kéo hoặc lăn chuột bắt đầu ngay trên một pet nay có tác dụng. Từ 22/12, khi pet trên đảo thành nút bấm, game bỏ qua mọi cử chỉ bắt đầu trên nút. Trên màn dọc pet nằm giữa đảo nên chụm thường không phóng to. Sau một lần chụm, lần chạm pet kế tiếp cũng bị bỏ qua. Chạm vào pet vẫn chọn pet như cũ.
- **7 bài test hỏng sẵn** đều do bài test cũ, không phải lỗi game. `tests/camera.test.mjs` thiếu `document.addEventListener` mà `public/calm.js` cần. Sáu bài còn lại giữ số trước đợt tăng 20% độ khó (22/12), hai bài trong đó còn giữ số trước bốn phẩm cám (PR 36).
- **`scripts/check-ui.mjs`** chạy lại được đến hết. Các bước cũ đổi theo số và màn hình hiện tại: ngọc mỗi bữa, thời gian cà rốt, EXP, Kho cám, giá ghép đôi.
- Thêm một bài trong `scripts/check-islands.mjs` cho cử chỉ bắt đầu trên pet. Bài này hỏng trên bản cũ và đạt trên bản sửa.
- Không đổi giá, thời gian, thưởng hay bản lưu. Đã chạy lint, build, đóng gói thử Worker, đủ 458 bài test và các kịch bản giao diện, đều đạt.
- Chưa kiểm tra: chụm trên đảo của bạn (dùng chung mã với Đảo Pet), điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 24/12/2026 · Sửa Vườn Hộ Vệ theo bản tổng hợp review (PR 41)

Làm giai đoạn 1, 2 và 3 của bản review. Giai đoạn 4 (hai nhánh tiến hóa cây, cốt truyện, nhà kính trên đảo) và 5 (Viễn chinh, Thử thách ngày cùng cấp cây) chưa làm.

- **Luật chơi** (`public/guard-rules.js`): hoa quý có ô riêng, không trồng chồng, nhổ hay dùng giọt sao lên được. Trước đây Sen trắng đặt lên hoa làm máu hoa từ 2.000 còn 798. Màn Kho nắng (2-8, 4-8, 7-8) giữ đúng ngân sách: Hướng dương nghỉ, Sen nguyệt chỉ ru ngủ, Pet Mưa nắng đổi thành hồi mọi thẻ. Khỉ bị hạ vẫn trả lại nắng đã trộm. Sao canh làn tính theo việc Pet đã từng lao ra, Còi cứu hộ không lấy lại được sao.
- **Bản đồ**: ổ khóa thay bằng số màn, kiểu màn và bóng trùm. Cây hoặc bùa sắp mở hiện ngay trên ổ, phần thưởng gần nhất nằm trong nút Chơi.
- **Chọn đội**: khay đội luôn hiện ở dưới, chạm một thẻ rồi chọn cây để thay. Cây, Bùa, Pet thành ba thẻ. Chạm quái để xem cách đối phó trước khi vào trận. Cây đã mở đứng trước. Màn 1-1 vào thẳng vườn.
- **Trong trận** (`public/guard-art.js`): sân cao hơn ở màn dọc, màn 1-1 chỉ vẽ ba làn. Làn sắp thủng hiện đỏ, kéo thẻ thì thấy tầm đánh và đường nối cặp hợp sức, nồi và khiên nứt dần, phong cảnh nhạt bớt. Khi thua, game nêu tên quái, gợi ý cây và có nút Đổi đội rồi thử lại.
- **Trùm**: thanh máu giảm dần, có vạch nổi giận. Mọi trùm nhắm ô trước 2 giây, riêng Nguyệt Thực mở cổng như cũ. Đang chơi nhanh thì game về tốc độ thường trong lúc trùm nhắm. Vua Giông chỉ gọi gió xuôi khi nổi giận.
- **Pet**: khi có cặp cây hợp sức, chạm Pet một lần để chọn cặp cần che chở 8 giây, chạm lần nữa để tung kỹ năng. Hai cách dùng chung thời gian hồi.
- **Lâu Đài Mây**: báo hướng gió trước 5 giây. Màn 8-1 có nhóm Chạy Bộ theo gió xuôi. Màn 8-4 có Diều Thả Lính và Phù Thủy Mây cùng tới ở hai làn, độ đông còn 90%, cho mượn Pet Gió lốc nếu chưa có.
- Năm số mới sửa được trong admin, mục Vườn Hộ Vệ · Luật chơi: thời gian trùm nhắm, mốc nổi giận, thời gian báo gió, thời gian che chở, số Chạy Bộ ở 8-1.
- Máy chơi thử thắng đủ 80 màn Thường ở cấp cây thường có.
- Chưa kiểm tra: người chơi thật, điện thoại thật, iPhone, ứng dụng Android, màn Khó sau khi đổi. Không thay APK.

## 24/12/2026 · Hiệu ứng riêng cho từng pet và cá ngũ sắc (PR 40)

- **15 pet ngũ sắc, mỗi con một quyền năng** (`public/pet-aura.js`, bảng `spells`). Trước đây con nào cũng chung một vòng hào quang. Nay có bảy loại: lửa (Hỏa Long, Linh Miêu), băng và tinh thể (Băng Phượng, Kiếm Long), nước xoáy (Cá Đuối, Long Ngư, Linh Quy), sét (Bạo Chúa, Thần Long), hoa lá (Kỳ Lân Ngọc Diệp, Cổ Long), vòng chú (Kỳ Lân Thất Bảo, Tam Giác Long), lông vũ (Sư Ưng, Phượng Hoàng). Mỗi loại có vật bay riêng: tàn lửa, bông tuyết, bong bóng, cánh hoa, chữ chú, lông vũ.
- Vuốt ve, chơi hoặc bấm Múa ngũ sắc thì quyền năng bung to, vòng phép hiện dưới chân, cột sáng phun lên. Trên đảo vòng phép chỉ hiện lúc này, vì vòng nằm yên dưới chân nghĩa là pet đang được chọn.
- **9 cá ngũ sắc** (`public/reef-spells.js`, tệp mới): dải lụa, ngân hà, lửa hoặc nước uốn theo đường bơi, kèm bong bóng, cánh hoa, bướm, sao, lông vũ. Chạm cá thì có vòng nước xoáy quanh thân lúc cá lộn. Không nhấp nháy. Cả bể dùng một lượt vẽ.
- Hàm nhiễu, chữ chú, ngôi sao, lông vũ và tia sét trong `public/spell-shapes.js` (tệp mới) phỏng theo bộ mã mở Eteru-ThreeJS-VFX của SunneV, giấy phép Apache 2.0, đã viết gọn lại cho game. Giấy phép ở `public/eteru-LICENSE.txt`. Không đưa thư viện đó vào game.
- Máy không có chip đồ họa không có hiệu ứng này. Máy bật giảm chuyển động thì bể cá không có dải theo cá.
- Đo bằng trình duyệt vẽ bằng CPU: hiệu ứng của bốn pet trên một đảo tốn 3,4 → 6,6 phần nghìn giây mỗi khung hình, bể có bốn cá ngũ sắc 6,3 → 7,5. Lint, build và 75 bài test liên quan đều đạt.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 23/12/2026 · Tải nhanh trailer 4K và tài nguyên ở sảnh (đẩy thẳng main, không có PR)

- Tải một trailer 4K theo hướng màn hình, chia 12 đoạn tối đa 4 MiB, tối đa 4 yêu cầu đồng thời. Kiểm tra từng đoạn bằng SHA-256 của bản phát hành, lưu đoạn đúng để tải tiếp sau khi mất mạng hoặc đổi mạng. Dùng lại bản nguyên tệp đã lưu trước đây. Nếu máy chủ trả cả video, dùng ngay phản hồi đó. Vẫn chờ đủ phim 25 giây ở độ phân giải 4K trước khi phát.
- Hiện tốc độ trung bình khi tải trailer, không tính các đoạn đã lưu. Khi chọn tải toàn bộ, ưu tiên yêu cầu mạng của người chơi. Sảnh rảnh tải tối đa 4 gói song song, duy trì 1 lượt khi máy dựng hình chậm thay vì chờ tới 12 giây giữa các lượt. Tải nền vẫn nhường thao tác và trận đấu.
- Từ máy kiểm tra đến GitHub Pages, video dọc 48,3 MB mất 9,6–15 giây khi tải một lượt và 4,4–6,5 giây khi thử tải từng đoạn song song. Trên Chromium cục bộ với độ trễ 65 ms và giới hạn riêng từng yêu cầu, thời gian lấy đủ video giảm từ 7,11 xuống 2,37 giây. Xem lại đọc bản lưu trong 0,15 giây, không tải thêm byte video nào.
- Đã chạy lint, build GitHub Pages và 38 bài kiểm thử liên quan. Kiểm tra màn dọc và ngang, đoạn sai nội dung, ngắt giữa chừng, mở lại, phát từ bộ nhớ, tải nền khi máy chậm và dừng khi thao tác hoặc vào trận.
- Chưa đo trực tiếp trên Wi-Fi và 5G của người chơi, iPhone hay Android thật. Số đo trên máy kiểm tra không đại diện cho mọi nhà mạng. Ứng dụng Android dùng chung bản web, không thay tệp APK.

## 23/12/2026 · Tải video trước đăng nhập, gom gói hình và mô hình (đẩy thẳng main, không có PR)

- Lần đầu mở game, màn Tải tài nguyên hiển thị phần trăm và dung lượng của đúng một trailer 4K theo chiều màn hình. Chờ tải đủ khoảng 48,3 MB và kiểm tra phim trước khi phát. Mạng bị ngắt thì hiện Tải lại, tự thử lại khi mạng trở về. Tải dở chưa đánh dấu hoàn tất. Vẫn giữ lối vào bằng liên kết mời, phiên đã đăng nhập, giảm chuyển động và tiết kiệm dữ liệu.
- Người chơi có thể bỏ chọn “Tải phần còn lại khi vào sảnh”. Nếu bật, game dùng lúc rảnh ở sảnh, giữ lựa chọn Wi-Fi và dừng tải nền khi vào trận. Màn đăng nhập không chờ các gói phụ. Kho tài nguyên lưu video khi trình duyệt cho phép, dùng lại khi xem lần sau và tính dung lượng trong Cài đặt. Xóa tài nguyên cũng xóa bản phim đã lưu, giữ nguyên tiến độ.
- Khi cần nhiều tệp, game tải theo gói tối đa 32 tệp và 512 KiB. Kiểm tra mã nội dung trước khi lưu từng tệp, tách riêng phần HD. Tệp cập nhật lẻ, máy chưa có luồng tải mới hoặc gói bị lỗi vẫn tải từng tệp. Các cảnh chơi giữ nguyên địa chỉ tệp.
- Đo riêng “Tải tất cả” trên Chromium cục bộ, màn 390 × 844, độ trễ giả lập 70 ms mỗi yêu cầu. Từ 1.329 yêu cầu và 16,386 giây xuống 143 yêu cầu và 2,751 giây. Phép đo không gồm tải hoặc phát trailer, không đại diện tốc độ mạng thực tế trên điện thoại.
- Sửa lỗi bấm Xóa tài nguyên trong 6 giây đầu có thể bỏ qua xác nhận. Kho mới chỉ giữ lại danh sách tệp, các lượt tải dở tiếp tục ghi vào kho cũ đã tách ra.
- Đã chạy lint, build GitHub Pages và 37 bài kiểm thử liên quan trên máy cục bộ. Kiểm tra khung tải ngang, dọc, ngắt mạng, thử lại, mở lần sau, xóa và cập nhật từng tệp. Đối chiếu 1.285 tệp trong 76 gói với bản gốc.
- Chưa thử iPhone và ứng dụng Android trên máy thật. APK dùng chung trang web và không đổi tệp cài đặt.

## 23/12/2026 · Trailer Đảo Bí Ẩn 4K dài 25 giây (đẩy thẳng main, không có PR)

- Dựng riêng bản ngang 3840 × 2160 và dọc 2160 × 3840, 30 khung hình mỗi giây, nhạc và âm thanh theo cảnh. Mở đầu bằng Đảo Bí Ẩn. Hai giây cuối chỉ có tranh và dòng “Bạn đã sẵn sàng chưa?”.
- Chúa Tể Tinh Không và màn múa của Thánh Nữ Pha Lê. Danh mục hiện tại chưa có tên “Vũ Khúc Pha Lê” nên dùng bộ nữ Hào Quang có cánh và tiara pha lê. Bốn đảo cấp 5, pet cấp 10, bể 20 cá, gieo Sen trắng và Quả phượng tại Vườn Trăng. Bốn cảnh chơi gồm Vườn Hộ Vệ, Mê Cung, Bắn Súng và Làm Bếp.
- Phát lần đầu trước đăng nhập, xem lại bằng biểu tượng phim. Giữ các ngoại lệ cho lời mời, máy đã đăng nhập hoặc đã xem, giảm chuyển động và tiết kiệm dữ liệu. Chỉ tải một bản 4K theo chiều màn hình. Hiển thị tiến độ, chờ tải hết, kiểm tra kích thước và thời lượng rồi mới phát từ tệp cục bộ. Nếu lỗi, trả về đăng nhập. Trình duyệt chặn tiếng tự phát thì chạm vào phim để bật tiếng.
- Phát kín khung nhìn, xin toàn màn hình khi có thao tác và trình duyệt hỗ trợ. Không còn nút bỏ qua, tua hay thanh điều khiển. Xoay máy giữ nguyên phim và thời điểm, bảo toàn chữ trên màn hình quá rộng hoặc gần vuông.
- Đã kiểm tra bằng FFmpeg và ffprobe, mỗi phim có 750 khung hình, tiếng stereo dài 25 giây. Lint, build máy chủ và build GitHub Pages đều đạt. Đã chạy đạt 9 bài trình phát, 18 bài di động và phát hành, cùng bài quản trị và khôi phục. Đã xem giao diện trình phát trên Chromium ở 390 × 844 và 844 × 390.
- Chưa thử trên iPhone, điện thoại Android thật hoặc WebView của APK. Không thay APK hay dữ liệu người chơi.

## 23/12/2026 · Vẽ lại bốn đảo Pet, mỗi cấp một dáng khác hẳn, hiệu ứng mới (PR 38)

- **Vẽ lại nhà và nền đảo** (`public/island-realm.js`, tệp mới). Cấp 2 là ngôi làng nhỏ. Cấp 3 nhà xây lại to hơn trên ngọn đồi, có cầu thang, hai thác nước, hồ nhỏ. Cấp 4 là lâu đài trên đồi hai tầng, có tháp và cờ. Cấp 5 cả đảo bay lên trời, thác đổ xuống mây, bầu trời riêng cho từng đảo.
- **Mỗi đảo một kiểu nhà.** Đồi Cỏ May: cối xay gió. Đầm Vỏ Ốc: vỏ sò và ngọc trai. Nhà Lá Thu: lâu đài dưới cây lớn. Đài Sao: đài thiên văn có vành đai. Màu mái đổi theo cấp.
- **Hiệu ứng thay mới** (`public/island-fx.js`). Cấp 3: thác chảy, tia nắng. Cấp 4: vòng phép xoay giữa sân, ba dải sáng bay quanh mái. Cấp 5: rồng lượn quanh cung điện, mây trôi. Bỏ pháo hoa và đèn trời của PR 37. Máy yếu dùng khoảng một nửa số hạt, máy bật giảm chuyển động thì đứng yên, máy không có chip đồ họa thì không có hiệu ứng.
- **Chuyển động bên ngoài đảo từ cấp 3** (`public/island-travel.js`, tệp mới). Cấp 3: sóng vỗ vào bờ, thuyền buồm, đàn chim, cá nhảy bắn nước. Cấp 4: thêm đàn chim thứ hai, cá voi, khinh khí cầu. Cấp 5: thuyền bay hoặc cá voi bay lượn quanh đảo, mây trôi ngang, Đài Sao có sao băng. Màu theo từng đảo. Bỏ hai con cá heo đứng yên ở Đầm Vỏ Ốc.
- Hiệu ứng được nạp từng phần, mỗi khung hình một phần, để không bị khựng.
- Công trình người chơi đặt ở phía sau nay đứng trên bậc đồi (`groundAt`, `footOf`). Vị trí đã lưu không đổi.
- Hình đảo trên bản đồ và câu báo khi nâng cấp đổi theo. Giá, số sao và điều kiện nâng cấp không đổi.
- Đã chạy lint, build, 41 bài test liên quan, kịch bản đảo và giao diện, đều đạt. Đã sửa bài test so số tam giác giữa hai cấp liền nhau (cấp 2 và cấp 3 nay gần bằng nhau) thành so với cấp 1 và so độ cao nền nhà, thêm 1 bài cho công trình trên bậc đồi. Trên máy yếu giả lập, mở đảo cấp 5 mất khoảng 465 phần nghìn giây (bản trước 458), lúc hiện hiệu ứng khựng khoảng 90 phần nghìn giây (bản trước 89), nhịp hình như cũ. Gói tải nặng thêm khoảng 1 MB.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 23/12/2026 · Vườn Hộ Vệ đợt 2: 80 màn, giao diện mới, thêm cơ chế, trang Admin riêng (PR 39)

- **Ba khu vườn mới, tổng 8 khu, 80 màn.** Bãi Biển (thủy triều phủ ba cột ngoài), Núi Lửa (miệng lửa phun định kỳ), Lâu Đài Mây (gió đổi chiều). Thêm 7 quái (Cá Nóc, Ốc Mượn Hồn, Khỉ Trộm Nắng, Nhím Lửa, Gấu Ngủ Gật, Phù Thủy Mây, Diều Thả Lính) và 3 trùm (Bạch Tuộc Mực, Rồng Nham Thạch, Vua Giông).
- **Ba kiểu màn mới:** Sương mù, Giữ hoa quý, Đuổi chuột.
- **Cơ chế mới:** chế độ Khó mở khi qua hết 10 màn của một khu, 12 bùa đeo trước trận, 9 cặp cây hợp sức khi đứng cạnh nhau, quái tinh anh từ màn 2-2, 18 thành tựu nhận thưởng một lần.
- **Giao diện:** vẽ lại bản đồ, chọn đội, màn đấu, sổ tay và thêm trang Thành tựu. Mỗi khu có cảnh nền riêng (`public/guard-scene.js`, tệp mới), lần đầu gặp thứ mới có bảng giới thiệu. Nút và khung vẫn phẳng.
- **Admin có tab Vườn Hộ Vệ:** sửa từng màn (kiểu màn, số đợt, độ đông, máu quái, nắng, chọn quái bằng hình), sửa cây, quái, trùm, luật, thưởng, và nút "Cho máy chơi thử" theo bản nháp chưa xuất bản. Tệp `admin/guard-page.js`, `admin/guard-bot.js`; `scripts/pack-admin.mjs` đóng gói thành `/admin/guard.js` khi phát hành và khi mở máy thử.
- `public/numbers.js` có thêm kiểu số `flags` (nhiều ô đánh dấu trong một con số).
- **Bản lưu:** màn đã qua, sao, hạt giống, cấp cây và điểm BXH Game (`guardBest`, `guardBestTime`) giữ nguyên. Thêm `hard`, `kit`, `goals` trong `guard`, máy chủ kiểm trong `validGuard`. Trang mở từ trước bản này vẫn lưu được.
- **Kiểm tra:** `npm run verify` đạt, 18 bài luật chơi (thêm 6), 6 bài chạm ở bốn cỡ màn hình (thêm 1, chạy lướt mọi kiểu màn mới), bài Admin có thêm bước sửa và chơi thử một màn. Máy chơi tự động thắng cả 80 màn thường, khoảng một nửa màn Khó với cây cấp thông thường, thắng 38/40 Thử thách ngày, trụ 32 đến 36 đợt ở Vườn vô tận.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, tốc độ khung hình thật, nghe âm thanh bằng tai, lưu trên máy chủ thật. Độ khó mới chỉ cân bằng bằng máy chơi, chưa có người chơi thử. Không thay APK.

## 23/12/2026 · Đảo Pet xịn hơn hẳn theo từng cấp, thêm hiệu ứng chuyển động (PR 37)

- **Công trình mới theo cấp** (`public/island-grand.js`, tệp mới). Cấp 2 có cổng hoa trước cửa (Đầm Vỏ Ốc là vương miện ngọc trai) và dù biển. Cấp 3 mở đảo phụ bên phải có cầu nối. Cấp 4 có đảo phụ bên trái, hai tòa tháp, lan can và đường lát quanh bờ. Cấp 5 đổi mái tháp, lan can và đường lát sang vàng, thêm cổng ở cầu cảng.
- **Mỗi đảo một kiểu.** Đồi Cỏ May: hải đăng, nhà kính, đảo bay có thác. Đầm Vỏ Ốc: tháp san hô, quán lá, cá heo. Nhà Lá Thu: chùa ba tầng, nhà bí ngô, đèn lồng lớn. Đài Sao: tên lửa, cụm pha lê, hành tinh.
- **Hiệu ứng chuyển động** (`public/island-fx.js`, tệp mới). Cấp 2: bướm, bong bóng, lá thu hoặc đom đóm. Cấp 3: đèn tỏa sáng, cánh hoa bay. Cấp 4: đèn trời, ánh lấp lánh trên biển. Cấp 5: pháo hoa, vòng sao quanh mái, thác nước, đài phun, cực quang. Chạy trên chip đồ họa, 1 đến 2 lượt vẽ. Máy yếu dùng khoảng một nửa số hạt. Máy bật giảm chuyển động thì hiệu ứng đứng yên. Máy không có chip đồ họa thì không có hiệu ứng.
- Hình đảo trên bản đồ và câu báo khi nâng cấp đổi theo. Giá và số sao của đảo không đổi.
- Đã chạy lint, build, 40 bài test liên quan, 12 kịch bản giao diện, đều đạt. Nới giới hạn số tam giác trong `tests/pet-islands.test.mjs` từ 42.000 lên 62.000, thêm 1 bài cho hiệu ứng. Trên máy yếu giả lập, mở đảo cấp 5 chậm hơn khoảng 20 phần nghìn giây, nhịp hình và độ giật như cũ. Gói tải nặng thêm khoảng 1 MB.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 23/12/2026 · Bốn phẩm cám no 1, 3, 6, 12 giờ, cá đói và Pet đói, đặt lại cám về 0 (PR 36)

- **Bốn phẩm cám cho cá**, mỗi phẩm một kho riêng (`dishes` trong `public/fish-food.js`), thay bốn món cũ no 8 đến 24 giờ:

| Phẩm | No | Cách kiếm | Mua bằng ngọc | Đổi phần ăn |
| --- | --- | --- | --- | --- |
| Cám viên | 1 giờ | Tự hồi 1 viên mỗi 10 phút, Cho cá ăn +5 | 5 viên 10 ngọc | không |
| Cám rau | 3 giờ | Lau bể +2 | 3 viên 18 ngọc | 2 phần |
| Cám tảo | 6 giờ | Lặn biển +1 | 2 viên 40 ngọc | 5 phần, bể cấp 2 |
| Cám rồng | 12 giờ | Xong cả ba việc trong ngày +1 | 1 viên 60 ngọc | 15 phần, bể cấp 3 |

- Mỗi chuyến lặn mang về thêm 1 viên theo nơi lặn: Rừng tảo cám viên, Rạn tím cám rau, Vực ánh trăng cám tảo, Đền sao cám rồng.
- Phẩm cao cho cá lớn nhanh hơn (1, 2, 3, 5 điểm) và trả nhiều ngọc hơn mỗi bữa (50, 100, 150, 200%). Cá ăn tiếp được khi độ no còn lại bằng nửa viên cám mới, nên cho ăn phẩm cao ngay sau phẩm thấp vẫn được.
- **Đặt lại cám.** Mọi người chơi cũ mở bản mới có 0 cám ở cả bốn kho (`feedRule` trong `public/fish-food.js`), số cũ ghi lại ở `rations.before`. Túi cám viên bắt đầu hồi khi mở bể. Phần ăn của Đảo Mây, ngọc, cá và độ no đang có giữ nguyên. Người chơi mới vẫn có túi cám đầy.
- **Cá đói** (`hunger`, `hungerStage` trong `public/aquarium.js`): No tạo đủ ngọc. Đói chỉ còn 30% ngọc. Đói thêm 24 giờ thì đói lả: ngừng ngọc, không đi lặn, không ghép đôi.
- **Pet đói** (`petHunger`, `petStage` trong `public/farm.js`): mỗi bữa no 8, 12, 18 hoặc 24 giờ tùy nông sản, nay tính cho mọi cấp. Đói thì làm việc, thám hiểm lâu hơn 50%. Đói thêm 24 giờ thì đói lả, nằm nghỉ, không đi làm, không thám hiểm. Trợ thủ vẫn giữ kỹ năng. Pet của người chơi cũ bắt đầu no sẵn 8 giờ từ lần đầu mở Đảo Pet.
- **Không mất gì vì đói:** cá và Pet không mất, không tụt cấp, không giảm thân thiết. Một bữa bất kỳ là khỏe lại.
- **Hiện trong game:** Kho cám ghi rõ no bao lâu và cách kiếm từng phẩm, nhiệm vụ mỗi ngày thành bốn việc, nhãn Đói và Đói lả trên cá, Pet và ở sảnh, bảng giải thích trong dấu ?.
- **Chỉnh trong admin:** `reef.dishes`, `reef.bag`, `reef.tasks`, `reef.hunger`, `reef.pearls`, `pets.meals`, `pets.hunger`.
- Trang đang mở từ bản cũ vẫn lưu được: máy chủ giữ kho cám mới và độ no của cá (`keepFoodRule` trong `worker/world.js`).
- Tính thử bằng mô phỏng 4 ngày, ngọc ròng mỗi ngày so với luật cũ: người mới 752 còn 543, người chơi vừa 3.482 còn 3.353, người chơi nhiều 7.682 còn 7.377.
- Đã chạy lint, build, bài test liên quan, 40 bài test chính, 12 kịch bản giao diện (đạt cả 12). Các bài còn hỏng đều đã hỏng sẵn trước phần này.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, máy chủ thật. Không thay APK.

## 23/12/2026 · Chỉnh mọi con số trong admin, làm lại giao diện admin (PR 35)

- **Tab Con số.** Khoảng 1.950 số trong 80 nhóm sửa được ngay trên trang admin: thời gian trồng, ấp, làm việc và lặn, giá và giá nâng cấp, điểm vườn, mốc mở khóa theo cấp nhân vật, tầng, trứng và cá, số hạt giống, phần thưởng, EXP, nhiệm vụ, tỉ lệ hiếm, sức mạnh trong các trò chơi và vàng ban đầu.
- **Có hiệu lực không cần phát hành.** Bấm Xuất bản là máy chủ dùng số mới. Người đang mở game nhận số mới sau lần lưu kế tiếp, người mở sau nhận ngay. Người đang chơi mất mạng lúc đổi số vẫn lưu được phần đã làm theo số cũ trong 7 ngày.
- **Tìm và sửa nhanh.** Tìm có hoặc không dấu, lọc các số khác gốc, nhập thời gian bằng giây, phút, giờ hoặc ngày, nhân cả một cột, trả một số hay cả nhóm về gốc. Số sai khoảng hoặc sai thứ tự bị báo ngay tại ô và máy chủ cũng từ chối.
- **Giao diện admin mới.** Trang đầu là ô "Bạn muốn chỉnh gì?" và sáu hòn đảo. Menu gồm Tổng quan, Con số, Quần áo, Mục chơi, Lời chào, Người chơi, Lịch sử, Thiết bị. Lịch sử ghi từng số cũ và mới kèm đơn vị, khôi phục được bản trước.
- **Nơi đặt số.** Cách khai báo ở đầu `public/numbers.js`. Số của vườn và pet ở `public/farm-numbers.js`, `public/farm-catalog.js`, `public/pet-traits.js`; của hồ cá ở `public/reef-numbers.js`, `public/aquarium.js`; của cửa hàng ở `public/shop-numbers.js`; các trò chơi giữ số trong tệp của mình. Máy chủ đọc qua `worker/numbers.js`.
- Số gốc không đổi so với trước. Pet đã thức tỉnh giữ cấp 10 dù admin nâng mốc EXP.
- Chưa đưa vào admin: lượng gam nguyên liệu trong Tiệm Bếp (gắn với hình món), số ô tối đa của kho và lò (gắn với bố cục màn hình), và các số cám, đói, phần ăn của cá đang được làm lại ở phần việc khác. Mã quà giữ nguyên, chỉ số vàng của quà sửa được.
- Đã chạy lint, build, 6 kịch bản giao diện, bài test máy chủ mới (`tests/numbers-server.test.mjs`) và toàn bộ bài test: 414 đạt, 7 bài hỏng đều đã hỏng sẵn trên `main`. Đã thử trên trình duyệt: đổi một số trong admin, trang game đang mở nhận số mới sau khoảng 20 giây.
- Chưa kiểm tra: điện thoại thật, ứng dụng Android, đổi số trên máy chủ thật. Không thay APK.

## 23/12/2026 · Bảng nâng cấp đảo dễ hiểu, đảo đẹp dần theo cấp, thêm Sổ giải thích (PR 34)

- **Bảng nâng cấp đảo** viết lại (`islandSheet` trong `public/pet-glossary.js`): đảo đang cho gì, rồi muốn lên cấp sau cần những gì, còn thiếu bao nhiêu. Không còn xem trước cấp sau cho gì. Nâng xong hiện hình đảo mới và những gì vừa được thêm.
- **Đảo đẹp hơn theo từng cấp** (`public/island-ranks.js`, tệp mới). Cấp 2 thêm bồn hoa và viền hoa quanh bờ, cấp 3 thêm hai nhà nhỏ, sân lát đá, dây đèn, cấp 4 thêm cầu tàu, đèn nước, cờ, cấp 5 thêm viền vàng, đèn trên cây và một cảnh riêng cho mỗi đảo. Nhà chính cũng to dần. Hình trên bản đồ đổi theo cấp: 40 ảnh `public/art/haven-*-<cấp>.webp` thay 8 ảnh cũ, vẽ lại bằng `scripts/island-atlas.mjs`.
- **Sổ giải thích** (`glossary` trong `public/pet-glossary.js`): Sao, Hạt hiếm, Trứng ánh kim, Pet Ánh kim, Phần ăn, Ngọc cá, Thân thiết, Thức tỉnh, Bậc Pet. Mỗi mục ghi dùng làm gì, kiếm ở đâu, có nút tới đúng chỗ. Mở bằng ô sao ở đầu Đảo Pet, trong dấu ?, dấu ? cạnh trứng ánh kim và "Ánh kim là gì?" trong hồ sơ Pet.
- **Chỉnh trong admin:** nhóm `pets.lodge` (giá, số Pet, số ca, sao, thời gian, ô xây, quà của từng cấp đảo) và `pets.gild` (số mảnh, tỉ lệ Ánh kim). Chữ trong game đọc từ các số này.
- Admin giảm số ô xây thì công trình đã xây vẫn giữ.
- Lựa chọn khi làm: "bỏ xem trước cấp sau nữa" hiểu là bỏ hẳn phần xem trước, chỉ còn điều kiện nâng.
- Đã chạy lint, build, bài test liên quan (đảo, Pet, vườn, bảng số, mô hình 3D), 12 kịch bản giao diện: 11 đạt, 1 hỏng ở trang admin rộng 390px, hỏng sẵn trên nhánh admin. Trên máy yếu giả lập, mở đảo cấp 5 chậm hơn trước khoảng 20 phần nghìn giây.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, máy chủ thật. Không thay APK.

## 23/12/2026 · Điểm vườn tính theo từng loại cây, giúp bạn bè cũng được điểm, trồng và ấp lâu hơn (PR 33)

- **Điểm vườn.** Trước đây điểm càng cao thì mỗi điểm càng cần nhiều cây. Nay mỗi chậu trả một số điểm cố định theo giống: cà rốt 1, lúa mì 2, dâu 4, bắp 6, táo 10, bí 12, nho 15, hướng dương 20, dâu tinh tú 20, thanh long 30, đào 35, việt quất 45, sen nguyệt 55, sen trắng 60, quả phượng 90 (cột `points` trong `public/farm-catalog.js`).
- **Giúp bạn bè.** Tưới giúp hoặc tặng thức ăn ở Ghé thăm được 20 điểm mỗi bạn, tối đa 10 bạn mỗi ngày (`helpFriend` trong `public/farm.js`). Máy chủ chỉ cộng khi lượt giúp đã gửi thật (`readInbox` trong `worker/world.js`).
- **Mốc mở khóa đổi theo thang điểm mới**, công sức trồng tương đương: tầng 2 đến 5 từ 6, 18, 40, 75 thành 10, 80, 1.400, 7.500. Trứng cao nhất từ 381 thành 95.000. Mọi mốc nằm ở `gates` trong `public/farm-catalog.js` và cột `need`.
- **Người chơi cũ** được đổi điểm một lần sang thang mới (`gardenScore`, dấu `scoreRule` trong bản lưu), không mất điểm, tầng, hàng chậu, pet hay thứ đã mở. BXH và trang admin đọc cùng cách đổi.
- **Thời gian trồng lâu hơn khoảng 3,3 lần:** cà rốt 18 giây thành 1 phút, bắp 108 giây thành 6 phút, nho 4 phút 48 thành 15 phút, việt quất 12 thành 45 phút, sen trắng 18 phút thành 1 giờ.
- **Ấp trứng lâu gấp 4 lần ở mọi phẩm:** từ 12 giây đến 45 phút thành 48 giây đến 3 giờ. Trứng đang ấp giữ giờ cũ.
- **Pet bố mẹ** chỉ còn là điều kiện từ phẩm Huyền thoại (tên đỏ) trở lên (`parentsNeeded` trong `public/pet-traits.js`). Phẩm thấp hơn chỉ cần điểm vườn, sao và thử thách.
- **Số hạt giống theo từng loại** hiện ở góc thẻ khi gieo và trong thư viện giống: `∞` là hạt không giới hạn, `×N` là số chậu còn đủ hạt.
- Bảng "Cách kiếm điểm vườn" và "Hành trình lên mây" viết lại theo cách tính mới.
- **Chỉnh trong admin:** các nhóm `garden.crops`, `garden.gates`, `garden.help`, `garden.seeds`, `garden.seedPrice`, `pets.eggs`, `pets.hatching`, `pets.trials`.
- **Bước đóng gói** `scripts/build.mjs` ghép máy chủ bằng esbuild, vì cách ghép tự viết không hiểu các kiểu import và export mà bảng số dùng.
- Lựa chọn khi làm: "pet đỏ" hiểu là Huyền thoại vì phẩm này có tên màu đỏ trong game. Phần ăn và sao từ mỗi chậu giữ nguyên, nên trồng lâu hơn thì kiếm chậm hơn. EXP nhân vật mỗi chậu tăng theo thời gian trồng.
- Đã chạy lint, build, đóng gói thử Worker, 12 kịch bản giao diện, toàn bộ 418 bài test vì thay đổi chạm nhiều nơi: 411 đạt, 7 bài hỏng đều đã hỏng sẵn trên `main` (trước khi sửa là 16).
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, giúp bạn giữa hai tài khoản thật trên máy chủ. Nhịp chơi tính từ bảng số, chưa đo trên người chơi thật. Không thay APK.

## 23/12/2026 · Dọn code dư, code trùng và file rác (PR 32)

Không đổi cách chơi, hình ảnh hay bản lưu.

- **Ảnh không dùng:** xóa `crew`, `habitats`, `moon-palace`, `planter`, `sky-orchard`, `terraces` trong `public/art` (1,6 MB).
- **APK cũ:** xóa bản 3.3, 3.3.1 và 3.3.2 trong `public` (1,0 MB), không còn chỗ nào dẫn tới. Giữ `anh-3.apk`, `3 Anh Em.apk`, 3.4.0 và 3.5.0 vì bước phát hành hoặc bài test có kiểm tra.
- **CSS của màn hình đã bỏ:** xóa hơn 200 quy tắc (17 KB) như quán cũ, bảng chọn trò cũ, thanh lọc cá cũ, nút chụp chung cũ, và 4 hiệu ứng động không ai gọi.
- **Hàm không ai gọi:** `temperaments`, `stationX`, `atHome`, `groupNames`, `dishTitle`, một âm thanh và hai biểu tượng.
- **Code trùng gộp lại:** `mergeProgress` dùng chung phần gộp với `mergePartial` (`public/save-merge.js`), động tác bơi dùng chung một hàm `swim` (`public/reef-models.js`), máy chủ dùng chung `answer`, `error`, `reader` (`worker/responses.js`), năm script vẽ ảnh dùng chung `scripts/atlas-page.mjs`.
- Đã chạy lint, build, đóng gói thử Worker, 236 bài test liên quan, 12 kịch bản giao diện. 6 bài hỏng trong nhóm này đã hỏng sẵn trên `main`, giống hệt bản cũ. So kiểu hiển thị của từng phần tử giữa CSS cũ và mới ở 294 trạng thái màn hình (điện thoại dọc, ngang, máy tính): không khác. Ảnh do script vẽ ra giống từng byte. Danh sách file game tải về máy không đổi.
- Còn lại: phần chỉ bài test cũ dùng (quán cũ trong `tests/fixtures/legacy`, kho Firestore cũ, các nhánh `db.storage` ở máy chủ), muốn xóa phải bỏ luôn các bài test đó. File của các bản phát hành trước vẫn còn trên nhánh `gh-pages`.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, phòng online thật. Không thay APK.

## 23/12/2026 · Làm gọn Đảo San Hô, thêm cách kiếm điểm vườn, giao diện máy tính không còn kéo giãn (PR 31)

- **Cách kiếm điểm vườn.** Bảng mới trong Đảo Mây (`scoreGuide` trong `public/pet-farm.js`), mở từ "Hành trình lên mây" hoặc dấu ?: điểm đang có, còn bao nhiêu tới điểm sau, 3 quy tắc, số chậu cần hái cho một điểm theo từng cây. Số lấy từ công thức thật, đổi công thức thì bảng đổi theo. Cách tính điểm không đổi.
- **Giao diện máy tính (`public/desktop.css`, tệp mới, nạp sau cùng).** Chỉ áp dụng khi màn hình rộng từ 900px và cao từ 470px. Thanh dưới, thẻ và nút rộng vừa chữ. Bảng dừng ở chỗ nội dung hết, tối đa 1080px. Cài đặt, Kho súng, Nhiệm vụ, Cách chơi, EXP xếp hai cột. Áp dụng cho Đảo Mây, Đảo Pet, Đảo San Hô và các bảng ở sảnh.
- **Đàn cá.** Bỏ mục Trợ thủ (vẫn chọn ở Đảo Pet), Đặc tính & thưởng, Quản lý. Thưởng của đặc tính vẫn được tính như cũ. Bể phụ chỉ hiện khi bể đầy hoặc đang có cá trong đó. Thẻ Nâng bậc vẽ lại, ghi rõ còn thiếu gì. Ba thanh No, Sức khỏe, Thân thiết dùng chung một thang màu: xanh từ 70%, vàng từ 35%, đỏ khi thấp hơn (`meterLevel` trong `public/fish.js`).
- **Cửa hàng và Thư viện tách việc.** Cửa hàng chỉ bày loài bể hiện tại nuôi được và ghi cấp bể sau bán thêm mấy loài. Thư viện là bộ sưu tập đủ 35 loài, xếp theo phẩm. Cá chưa gặp ở cả hai nơi hiện bóng đen của đúng loài đó và chữ "Bí ẩn" theo màu phẩm (`mystery` trong `public/fish-guide.js`).
- Nâng bể, Bố trí và hướng dẫn "Cách nuôi cá" vẽ lại, câu chữ ngắn hơn.
- **Bỏ mã khôi phục.** Không còn nút "Lấy mã khôi phục" và "Khôi phục vườn, pet và cá cũ". Người đã lưu mã trước đây vẫn dùng được ở "Quên mật khẩu?". Máy chủ và dữ liệu cũ giữ nguyên. Người chưa có mã mà quên mật khẩu thì không tự vào lại được.
- **Trò Tìm màu** dùng nền phẳng thay cho ảnh.
- Đã chạy lint, build, 6 kịch bản giao diện, 80 bài liên quan (đảo, bể cá, trang tĩnh, phát hành, tài khoản, mở tính năng). Sửa `scripts/check-release-ui.mjs` và `scripts/check-ui.mjs` theo giao diện mới. `scripts/check-ui.mjs` vẫn hỏng sẵn trên `main` ở nhiều dòng, đã so hai bản và không thêm lỗi nào.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, đăng nhập thật trên máy chủ. Không thay APK.

## 23/12/2026 · Pet và cá ngũ sắc to gấp đôi, 9 cá mỗi loài một dáng, thêm rồng, phượng, khủng long (PR 30)

- **Pet ngũ sắc to gấp đôi pet thường** trên đảo, ở sảnh và trong hồ sơ (`prismScale` trong `public/pet-prism.js`, `titanReach` trong `public/pet-titans.js`). Trên đảo pet lớn không đứng ra sau nhà nữa (`public/pet-habitat.js`). Ở sảnh khủng long đứng xa hơn để không che mặt nhân vật (`public/models.js`).
- **Sáu pet mới (`public/pet-titans.js`).** Hỏa Long Dung Nham và Bạo Chúa Hổ Phách (Nhà Lá Thu), Băng Phượng Cực Quang (Đài Sao), Cổ Long Ngọc Bích và Kiếm Long Lưu Ly (Đồi Cỏ May), Tam Giác Long Tử Tinh (Đầm Vỏ Ốc). Mỗi con một kiểu lung linh riêng: than hồng, cực quang, hổ phách, ngọc bích, thạch anh tím, kính màu. Có trứng, thử thách, kỹ năng, tiếng kêu và lời thoại riêng.
- **Chín cá ngũ sắc vẽ lại, mỗi loài một dáng (`public/reef-prism.js`):** rồng dây, phượng cánh sao, hải long, cá vàng tròn, cá xiêm, cá đuối công, cá bướm, cá voi cõng vườn, cá chép hóa rồng. To khoảng gấp đôi cá thường.
- **Cá không còn chớp sáng.** Bỏ vệt lóe, bụi sao và quầng sáng ở mọi loài cá. Chỉ pet ngũ sắc còn lấp lánh. Cá chỉ lộn vòng khi được chạm hoặc cho ăn.
- **Toàn bộ cá bơi chậm còn một nửa**, rong, nắng, bong bóng cũng giảm một nửa (`public/reef.js`, `public/reef-models.js`).
- **Cá Sử thi và Huyền thoại thêm chi tiết** (`finery` trong `public/reef-models.js`): viền mang vàng, hạt ngọc bên sườn, mào, tia đuôi.
- **Ảnh pet `portraits.webp` chuyển từ lưới 6 × 6 sang 7 × 7**, đã sửa mọi nơi dùng ảnh này, kể cả Vườn Hộ Vệ. Vẽ lại `reef-book.webp`. `scripts/garden-atlas.mjs` chỉ còn vẽ mầm cây. Mô hình dựng sẵn từ 21,0 lên 24,2 MB.
- Số khối hình của cá ngũ sắc ngang bản trước, nên phần nhẹ hơn đến từ việc bỏ hiệu ứng và giảm chuyển động.
- Lỗi có sẵn trên nhánh chính, chưa sửa ở đây: 5 bài trong `tests/ecosystem.test.mjs`, bài "Sweeping either way" trong `tests/pet-islands.test.mjs`, dòng 363 và 449 của `scripts/check-ui.mjs`.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, tốc độ khung hình trên máy yếu. Không thay APK.

## 23/12/2026 · Người mới mở dần tính năng theo cấp, thêm EXP nhân vật (PR 29)

- **Mở theo cấp nhân vật, không theo ngày (`public/journey.js`).** Người chơi mới bắt đầu với Đảo Mây, Thời trang, Bom Hoa. Cấp 2 Đảo Pet. 3 Xưởng, Cửa hàng. 4 Giao hàng, Nhiệm vụ vườn. 5 Đảo San Hô, Máy ảnh. 6 Vườn Hộ Vệ, Ghé thăm. 7 Bếp. 8 Pet thám hiểm, Mê cung. 9 Đấu súng, Kho súng. 10 Xếp hạng, Cờ caro. 11 Lặn biển, Tiến lên. 12 Tàu mây, Xây đảo Pet. 13 Bida. 14 Trang trí bể. 15 Lai tạo cá. 16 Máy ép dâu, Tìm màu. Mốc điểm vườn và bậc bể cá có sẵn vẫn áp dụng bên trong từng tính năng.
- **21 mục tiêu một lần**, mỗi mục tiêu trả 15 đến 60 EXP, đọc thẳng từ bản lưu nên không mất khi tải lại. Mục tiêu đang làm hiện ở sảnh, chạm để xem lộ trình.
- **EXP mới (`public/experience.js`).** Hái cây theo thời gian trồng, cho Pet và cá ăn, đón Pet, gặp loài cá mới, ca làm, thám hiểm, lặn biển, nấu món, giao hàng, nhiệm vụ hằng ngày, Tiến lên, Bida, Cờ caro online. EXP của Bom Hoa, Vườn Hộ Vệ, Đấu súng, Bếp, Mê cung, Tìm màu giữ nguyên. Người chơi cũ cũng nhận các nguồn này.
- **Thang cấp.** 14 cấp đầu cần ít EXP hơn, từ cấp 15 vẫn 100 EXP mỗi cấp. Không ai bị tụt cấp, một số người chơi cũ dưới cấp 14 sẽ thấy cấp tăng.
- **Người chơi cũ giữ nguyên mọi thứ đã mở.** Chỉ hồ sơ tạo sau bản này có trường `journey`. Khóa chỉ nằm ở giao diện, máy chủ không chặn, bạn mời vào phòng vẫn chơi được trò chưa mở.
- Người mới xem hướng dẫn 5 bước thay cho Sổ khám phá. Đảo khóa có màu xám và ghi cấp mở, trò còn xa được ẩn, nhiệm vụ của tính năng chưa mở cũng ẩn.
- Thêm tính năng mới: thêm dòng vào `ladder`, `featureNames`, `doorNotes`, và `sources` nếu có trả EXP.
- Đã chạy lint, build, `npm test`, 6 kịch bản giao diện, các tệp test liên quan và bài mới `tests/journey.test.mjs`. Đổi số EXP mong đợi trong 4 bài test cũ. 3 bài trong các tệp đó và `scripts/check-ui.mjs` (thời gian cà rốt 12s) đã hỏng sẵn trên `main`, chưa sửa. Chưa kiểm tra: điện thoại thật, ứng dụng Android, phòng online thật. Tốc độ lên cấp tính từ bảng số, chưa đo trên người chơi thật. Không thay APK.

## 23/12/2026 · Vườn Hộ Vệ thành game lớn: 50 màn, 15 cây, 15 quái, 5 trùm

[PR 28](https://github.com/BiTi1903/game-3-anh-em/pull/28)

biti yêu cầu nâng Vườn Hộ Vệ từ game nhỏ thành một game lớn, chơi kiểu giữ vườn theo làn, dùng cây và Pet của chính game.

- **Nội dung mới.** 5 khu vườn, mỗi khu 10 màn và một luật riêng (Đồng Cỏ, Đồi Hoa Đào, Rừng Lá Thu, Suối Băng, Vườn Trăng). Có thêm kiểu màn xe hàng, bí lăn, kho cây có sẵn và trùm cuối khu. "Vườn vô tận" mở sau 5 màn, "Thử thách ngày" mở sau 3 màn.
- **Cây và Pet.** 15 cây lấy từ 15 giống trồng ở Đảo Mây, trồng chồng cùng loại để lên 2 rồi 3 sao, dùng giọt sao để tung chiêu mạnh, nâng cấp lâu dài bằng hạt giống. Pet của người chơi canh từng làn, một Pet làm đội trưởng có chiêu riêng.
- **Hình và nhân vật.** Toàn bộ quái, trùm, tên và bản đồ là vẽ mới bằng mã trong repo. Không chép mã, hình, âm thanh, tên hay nhân vật của game khác.
- **Tệp.** `public/guard-data.js` (mọi con số và tên), `guard-rules.js` (luật chơi), `guard-progress.js` (sao, quà, kiểm bản lưu), `guard-art.js` (hình), `guard-pets.js` (Pet), `guard.js` và `guard.css` (màn hình).
- **Bản lưu.** Thêm `guard` (sao, hạt giống, cấp cây, đội hình) và `guardBest`, `guardBestTime` cho BXH Game. Máy chủ kiểm trong `worker/economy.js`, gộp hai máy trong `public/save-merge.js`. Tài khoản cũ bắt đầu từ màn 1-1.
- **Kiểm tra.** `tests/guard.test.mjs` (12 bài), `npm run test:ui:guard` (5 bài chơi bằng chạm ở bốn cỡ màn hình), người chơi tự động `tests/fixtures/guard-bot.mjs` thắng cả 50 màn, vài màn cuối khu cần nâng cấp cây trước.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, tốc độ khung hình trên máy yếu, nghe âm thanh bằng tai, lưu tài khoản trên máy chủ thật. Độ khó mới cân bằng bằng máy chơi tự động, chưa có người chơi thử. Không thay APK.

## 23/12/2026 · Làm lộng lẫy pet và cá ngũ sắc, thêm 4 pet và 5 cá, tên hiện màu theo phẩm (PR 27)

- **Pet ngũ sắc (`public/pet-prism.js`, `public/pet-aura.js`).** Vẽ lại Sư Ưng Hoàng Kim, Cá Đuối Thiên Hà, Kỳ Lân Ngọc Diệp, Long Ngư San Hô, Linh Miêu Nhật Thực: to hơn 20%, lông vảy đổi màu theo góc nhìn, vòng hào quang và bụi sao. Thêm bộ Tứ Linh: Thần Long Ngũ Sắc (Đài Sao), Kỳ Lân Thất Bảo (Đồi Cỏ May), Linh Quy Lưu Ly (Đầm Vỏ Ốc), Phượng Hoàng Ngũ Sắc (Nhà Lá Thu), có trứng, thử thách, kỹ năng và lời thoại riêng.
- **Cá ngũ sắc (`public/reef-prism.js`, `public/reef.js`).** Thêm phẩm hiển thị "Ngũ sắc" (`fishGrade`). Vẽ lại Long ngư cầu vồng, Phượng ngư thiên hà, Thiên long tinh tú, Cá ngũ sắc và cho to hơn 27%. Thêm Xiêm Vương Thất Bảo, Khổng Tước Lưu Ly, Hồ Điệp Tiên Ngư, Kình Ngư Cầu Vồng, Lý Ngư Hóa Long cùng 5 công thức lai. Giá và cấp bể của cá cũ giữ nguyên, Cá ngũ sắc vẫn rẻ như trước.
- **Tương tác.** Nút "Múa ngũ sắc" trên đảo và trong hồ sơ pet, pet thỉnh thoảng tự múa. Cá ngũ sắc bung sáng và lộn vòng khi được chạm hoặc cho ăn, bơi theo ngón tay khi kéo trên kính.
- **Tên theo màu phẩm (`public/grade-name.js`).** Ấn vào pet hay cá thì tên hiện màu của phẩm: xanh lá, tím, vàng, đỏ, ngũ sắc. Áp dụng cho mọi phẩm, cả thông báo, hộp thoại, sổ pet, cửa hàng và thư viện cá.
- **Pet ngũ sắc đi cùng ở sảnh (`public/models.js`)** đứng sát sau vai, chân chạm đất, để nhân vật không bị thu nhỏ.
- **Dọn dẹp.** Bỏ `public/mythic-pets.js`, `public/mythic-data.js`, `scripts/mythic_pets.py` vì không còn dùng. Vẽ lại `portraits.webp` và `reef-book.webp`. Mô hình dựng sẵn tăng khoảng 4 MB.
- Lỗi có sẵn trên nhánh chính, chưa sửa ở đây: bài "Sweeping either way" trong `tests/pet-islands.test.mjs`, dòng 363 và 449 của `scripts/check-ui.mjs`.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, tốc độ khung hình trên máy yếu. Không thay APK.

## 22/12/2026 · Cảnh sảnh mới, bấm ra ngoài thì cửa sổ đóng

[PR 22](https://github.com/BiTi1903/game-3-anh-em/pull/22)

- **Cảnh sảnh.** Nhân vật đứng trên sân đá tròn giữa vườn hoa, phía sau là biển mây và ba hòn đảo. Đảo, sân và trời dùng chung một kiểu và một hướng nắng. Trước đây cảnh trộn nền vẽ tay với đảo bóng tròn, đảo xếp rời rạc.
- **Màn dọc.** Ba đảo treo thành vòng cung phía trên nhân vật thay vì nằm chen giữa nhân vật và nút Chọn trò. **Màn ngang.** Đảo nằm trên trời, không đè lên thanh dưới.
- **Nhẹ hơn khi đứng yên.** Cảnh là ảnh tĩnh. Bỏ bóng đổ bằng CSS và chuyển động trôi của ba đảo. Đo bằng Chromium giả lập điện thoại: số lớp trình duyệt phải ghép mỗi khung hình từ 12 còn 6. Ảnh của sảnh từ 181 lên 246 KB, tải một lần.
- **Nơi sửa.** Bố cục ở `public/lobby-home.css`. Đảo và sân dựng bằng `scripts/lobby_isles.py` (cần `bpy`), trời bằng `scripts/lobby_sky.py` (cần numpy, Pillow). Ảnh: `public/art/isle-*.webp`, `lobby-terrace.webp`, `lobby-sky.webp`. Bỏ `isle-hero.webp`.
- **Bấm ra ngoài thì cửa sổ đóng** (`public/dismiss.js`), áp dụng cho mọi cửa sổ trong game, đi qua đúng lối thoát như phím Esc và nút Back của Android. Kéo thanh trượt hay bôi chữ ra ngoài không làm đóng. Cửa sổ vừa hiện chưa tới 0,4 giây thì chưa đóng, để không mất lời mời khi đang bấm dở.
- Ở Đảo San Hô và Ghé thăm, bấm ra ngoài đóng hẳn thay vì lùi một trang. Bấm vào mép trong của bảng Sticker không còn làm đóng.
- **Giữ lại, không đóng khi bấm ra ngoài:** kết quả trận, mã khôi phục vừa lấy, thông báo chưa tải đủ dữ liệu, hướng dẫn từng bước. Thời trang và Cửa hàng chiếm hết màn hình nên vẫn đóng bằng nút.
- Bài kiểm tra mới: `tests/dismiss.test.mjs`.
- Chưa kiểm tra: điện thoại thật, FPS trên GPU thật, Safari, ứng dụng Android. Không thay APK, không đổi bản lưu.

## 23/12/2026 · Mở Pet và cá từ phẩm Hiếm trở lên khó hơn 50% (PR 26)

- **Pet (`public/pet-traits.js`, `public/pet-trials.js`).** 28 trứng từ phẩm Hiếm: sao và thời gian ấp nhân 1,5. Thám hiểm, ca làm, giao hàng, Pet thức tỉnh nhân 1,5 rồi làm tròn. Bố mẹ cần thêm 1 cấp (yêu cầu cấp 2 giữ nguyên, tối đa cấp 10).
- **Điểm vườn** tăng theo thời gian trồng, không theo con số, vì điểm về sau tốn nhiều giờ trồng hơn. Ví dụ 24 thành 28, 72 thành 86, 240 thành 336, mỗi mốc đều tốn khoảng 1,5 lần thời gian.
- **Cá (`public/aquarium.js`).** 24 loài từ phẩm Hiếm: giá mua, phí ghép đôi, thời gian ấp nhân 1,5, vỏ ốc nhân 1,5 rồi làm tròn. Ba lần nâng bể đầu, vốn để mở phẩm, từ 105, 265, 625 thành 158, 398, 938 ngọc. Lần thứ tư giữ 1.320.
- **Giữ nguyên:** phẩm thấp nhất, Pet và cá đã có, trứng đang ấp, phẩm của từng loài, giá bán cá, chi phí nâng bậc và tiến hóa.
- Bảng số trong code vẫn ghi số gốc. Mức tăng nằm ở `rareEffort` trong `public/farm-catalog.js`, loài mới thêm vào bảng tự tăng theo.
- Đã chạy lint, build, 6 kịch bản giao diện và các tệp test liên quan. 15 test khác trong 13 tệp đó đã hỏng sẵn trên `main` từ đợt tăng 20%, chưa sửa. Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 23/12/2026 · Chia Xếp hạng thành BXH Game và BXH Đảo (PR 25)

- **Hai phần trong Xếp hạng (`public/duels.js`, `public/duels.css`).** BXH Game giữ nguyên các bảng cũ và thêm bảng Vườn Hộ Vệ. BXH Đảo có ba bảng: Đảo Mây, Đảo Pet, Đảo San Hô. Bản chơi trên máy cũng có hai phần này.
- **Cách xếp BXH Đảo (`worker/ranked.js`).** Đảo Mây theo điểm vườn rồi số đơn đã giao. Đảo Pet theo số Pet rồi tổng cấp Pet. Đảo San Hô theo số loài cá đã gặp rồi cấp bể. Người chưa mở đảo nào kể từ khi các đảo bắt đầu lại thì chưa có hạng.
- **Vườn Hộ Vệ** xếp theo `guardBest` (số đợt ở Vườn vô tận) rồi `guardBestTime` (giây). Bảng trống cho tới khi bản Vườn Hộ Vệ mới ghi hai số này.
- Không đổi bản lưu hay cấu trúc cơ sở dữ liệu. Kiểm tra bằng test xếp hạng và Chromium với tài khoản giả, màn hình dọc và ngang. Chưa kiểm tra: dữ liệu thật, điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 23/12/2026 · Sửa lỗi P0 đồng bộ dữ liệu (401/409/422), lỗi Admin cá + hoàn tác hồ sơ & rò rỉ WebGL Thời trang (đẩy thẳng main, không có PR)

- **Chống mất dữ liệu khi đồng bộ 401/409/422 (`public/save-merge.js`, `public/profile.js`).**
  - Hết phiên đăng nhập (401) khi còn thay đổi chưa gửi (`dirty`) vẫn giữ bản lưu tạm cục bộ để tự gộp khi đăng nhập lại thay vì xóa trắng.
  - Xung đột 409 dùng `mergePartial` để giữ nguyên các nhóm thay đổi độc lập không đụng nhau (tên nhân vật, trang phục, tay bếp, giao dịch…) thay vì bỏ toàn bộ thay đổi cục bộ.
  - Tự phục hồi 422 báo trạng thái trung thực (*"Đã khôi phục theo bản chuẩn máy chủ"*) thay vì báo nhầm đã lưu, đồng thời tự thử lại sau 8 giây nếu rớt mạng lúc đang phục hồi để không bị kẹt ở *"Đang lưu…"*.
- **Sửa lỗi Admin cá, thêm Vườn Hộ Vệ & hoàn tác hồ sơ người chơi (`worker/admin.js`, `worker/settings.js`, `admin/app.js`).**
  - Chừa sẵn 1 chỗ khi bể cá đang ấp trứng (`tank.egg`) để tránh tặng thành 20 cá + 1 trứng → nở ra con thứ 21 bị mất khi tải lại.
  - Không cho xóa cá khiến bể không còn con nào đang hoạt động (luôn giữ tối thiểu 1 con không đi lặn); hiển thị trạng thái `(lặn)` và `★` hiếm trên từng thẻ cá.
  - Chi tiết hóa nhật ký Admin (ghi rõ `#key`, bậc, hiếm của cá; `[key]` trang phục; `(#id)` Pet), tự lưu snapshot trước khi sửa hồ sơ và thêm nút **Hoàn tác** (`undoPlayer`) trong Lịch sử.
  - Bổ sung `guard: 'Vườn Hộ Vệ'` vào danh sách tính năng quản lý trong Admin (`worker/settings.js`).
- **Sửa rò rỉ bộ lắng nghe WebGL ở Thời trang (`public/doll.js`).** Gỡ `webglcontextlost` listener và `clearTimeout(rescue)` trong `dispose()` khi đóng phòng thử đồ để không tích lũy listener qua nhiều lần mở.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 22/12/2026 · Thêm xóa vật phẩm/Pet/Cá trong Admin & tăng +20% độ khó các map và Pet (đẩy thẳng main, không có PR)

- **Xóa vật phẩm trong Admin (`worker/admin.js`, `admin/app.js`, `admin/style.css`).** Bổ sung nút đánh dấu xóa (`revoke`, `revokePets`, `revokeFish`) cho từng Trang phục đang sở hữu (tự gỡ khỏi `look`/`handStyle`), từng Pet (tự gỡ khỏi đảo/trợ thủ/chuyến đi) và từng con Cá trong bể (luôn giữ tối thiểu 1 con).
- **Tăng +20% độ khó các map & Pet (`public/farm-catalog.js`, `public/farm.js`, `public/pet-traits.js`, `public/aquarium.js`).** Tăng +20% thời gian trồng cây & nấu công thức, điểm vườn lên tầng sau 6 chậu đầu, chi phí nâng kho/lò/máy ép/tầng vườn, chi phí sao & thời gian ấp trứng Pet, chi phí thức tỉnh (`25 → 30`), thời gian làm việc trên đảo & thám hiểm, giá mua cá, giá nâng bể cá (`[105, 265, 625, 1320]`), thời gian lặn và lai tạo cá (vẫn giữ nguyên mốc cấp 10 của Pet để không hạ cấp Pet đã thức tỉnh của người chơi cũ).
- Cập nhật kỳ vọng số liệu tương ứng ở `tests/cloud-farm.test.mjs`, `tests/pets.test.mjs`, `tests/progress.test.mjs`. Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 22/12/2026 · Cơ chế game online (1 phiên/tài khoản, tự lưu 100%) & mở rộng trang Admin tặng Pet, Cá, khôi phục bản cũ (đẩy thẳng main, không có PR)

- **1 tài khoản chỉ online 1 thiết bị (`worker/access.js`, `worker/profiles.js`, `public/profile.js`, `public/island.js`).** Khi thiết bị mới đăng nhập (`load`), máy chủ ghi mốc `login:<id>` để thu hồi ngay phiên cũ; thiết bị cũ tự ngắt phòng/chat/mic và hiện bảng thông báo *"Phiên đăng nhập đã kết thúc"* (nút *Đăng nhập lại*), tránh 2 máy ghi đè mất dữ liệu nhau.
- **Tự lưu & đồng bộ 100%, bỏ hết nút lưu/đồng bộ tay (`public/profile.js`).** Tự gửi bản lưu sau 300 ms, tự đồng bộ máy chủ mỗi 15 giây / khi quay lại tab / khi về sảnh, tự gộp hoặc tự lấy bản chuẩn máy chủ khi lệch bản (409/422) mà không còn kẹt trạng thái bắt người chơi bấm chọn bản.
- **Mở rộng trang Admin (`worker/admin.js`, `admin/app.js`, `admin/style.css`).** Bổ sung mục **Tặng Pet** (đủ 32 loài), **Tặng Cá** (đủ 30 loài, tối đa 20 con/bể), **Khôi phục vườn, Pet & cá cũ** (khi tài khoản có `islandArchive`), cùng ô chỉnh **Điểm vườn** và **Cấp bể cá (0–4)**.
- Cập nhật kịch bản kiểm tra 2 thiết bị ở `scripts/check-devices.mjs`. Chưa kiểm tra: 2 điện thoại thật đăng nhập cùng lúc trên mạng thật, iPhone, ứng dụng Android. Không thay APK.

## 22/12/2026 · Tự động đồng bộ máy chủ nhanh hơn & tự phục hồi khi lệch bản lưu 422 (đẩy thẳng main, không có PR)

- **Tự động đồng bộ máy chủ (`public/profile.js`).** Rút chu kỳ tự kiểm tra bản mới từ máy chủ xuống 15 giây khi ở sảnh (thay vì 90 giây), tự đồng bộ khi quay lại cửa sổ game (`focus`) hoặc vừa thoát trận/đóng bảng về sảnh.
- **Tự phục hồi lỗi 422 không cần bấm tay.** Khi bản lưu cục bộ bị lệch luật/bản cũ khiến máy chủ trả 422, game tự sao lưu tạm bản chưa đồng bộ (`.previous`) rồi tự kéo bản chuẩn từ máy chủ ngay khi về sảnh (không khóa cứng đồng bộ mãi mãi như trước), trong khi xung đột sửa cùng một mục trên 2 máy (409) vẫn giữ cơ chế hỏi để không ghi đè mất dữ liệu.
- Chưa kiểm tra: dữ liệu thật trên D1 của tài khoản người chơi (máy AI không có quyền/token truy cập D1 thật), điện thoại thật, iPhone, APK Android. Không thay APK.

## 22/12/2026 · Trả âm thanh về bản gốc (đẩy thẳng main, không có PR)

- Khôi phục Web Audio của dcafd2a, bỏ hai đợt phối âm ngoài và nhạc nền từng khu. Giữ Vườn Hộ Vệ, không thay đổi dữ liệu người chơi.
- Kiểm tra tổng hợp âm thanh bằng Chromium. Chưa nghe trên loa điện thoại thật.

## 22/12/2026 · Làm dịu âm nút và thay giọng Pet (đẩy thẳng main, không có PR)

- Cố định 9 tiếng nút theo chức năng, giảm âm cao và hạn chế chồng tiếng khi chạm nhanh. Thêm 11 bản thu động vật, dùng tiếng rừ rừ khi vuốt mèo và giữ giọng dự phòng khi mất mạng. Nguồn và giấy phép có trong Cài đặt.
- Kiểm tra bằng Web Audio trên Chromium. Chưa nghe thử trên loa điện thoại và tai nghe thật.

## 22/12/2026 · Vườn Hộ Vệ (đẩy thẳng main, không có PR)

- Thêm trò chơi đơn trong Chọn trò → Thư giãn. Dùng hình nông sản và Mochi của game, 4 làn, 3 màn, 5 cây, nâng cấp và kỹ năng Pet. Nắng và tiến độ chỉ dùng trong lượt chơi.
- Kiểm tra luật thắng thua, chi phí, tạm dừng và thao tác trên Chromium mô phỏng màn hình dọc, ngang. Chưa đo FPS trên điện thoại thật.

## 22/12/2026 · Âm thanh tương tác, tiến hóa Pet và nhạc theo khu vực (đẩy thẳng main, không có PR)

- Phối 56 mẫu CC0 với hiệu ứng Web Audio. Ghi nguồn và tên tệp gốc trong AUDIO.md. Game giải mã một gói âm thanh khoảng 220 KiB, có tiếng tổng hợp dự phòng khi mất mạng hoặc tải chậm.
- 32 loài Pet thay đổi giọng theo cấp và mốc riêng. Tách tiếng vuốt, chải, tắm, ăn, chơi, nở trứng, lên cấp, tiến hóa và thức tỉnh. Xem lại từng giai đoạn trong hồ sơ có âm thanh theo đúng hình thái.
- Thêm nhạc theo khu vực, giảm nhạc khi Pet lên tiếng. Bổ sung phản hồi khi chạm, thử đồ, mua bán, chăm vườn, nuôi cá, nấu ăn và chơi các trò. Dùng các thanh âm lượng sẵn có, giảm tiếng chồng khi chạm nhanh.
- Kiểm tra 120 ca liên quan, Chromium ngang và dọc, tín hiệu đầu ra Web Audio, tắt tiếng từng kênh hiệu ứng và Pet, phát lại tiến hóa Mèo cam trên dữ liệu thử. Chưa đánh giá bằng loa và tai nghe trên điện thoại thật hoặc cuộc gọi nhiều người. Giữ nguyên APK.

## 22/12/2026 · Trailer lần đầu, Tiến lên đủ hạng và lượt 20 giây (đẩy thẳng main, không có PR)

- Khôi phục tự chiếu trước đăng nhập lần đầu theo trình duyệt. Nếu máy chặn tự phát có tiếng, chạm vào phim để bật tiếng. Giữ biểu tượng xem lại, mốc bỏ qua 10 giây và đường vào thẳng khi có lời mời, phiên đã lưu, tùy chọn giảm chuyển động hoặc tiết kiệm dữ liệu.
- Tiến lên đánh tới khi chỉ còn một người giữ bài. Viền sáng trên bộ gợi ý, bấm Đánh để dùng hoặc chọn lại. Bàn tự bỏ khi không thể chặn, báo lý do, xử lý lượt kế sau khi người giữ cái hết bài và hiển thị thứ hạng. Người đã hết bài có thể rời mà không hủy ván của người còn lại.
- Tiến lên, bida và caro cùng dùng lượt 20 giây. Bida tính giờ từ lúc bi dừng. Có đường ngắm, điểm tiếp xúc, màu báo đúng nhóm, luật chạm băng và quyền đặt bi trắng sau lỗi hoặc hết giờ. Máy chủ kiểm tra vị trí trước khi nhận cú đánh. Chuyển bảng điều khiển sang cạnh bàn ở màn ngang rộng.
- Khi chơi, nút loa và mic nằm trong Chat, có dấu trạng thái trên nút mở Chat. Rút gọn nhắc nhập tin trên màn nhỏ.
- Kiểm tra Chromium ngang và dọc, bàn PvP ba trình duyệt với SQLite riêng, mô phỏng 900 ván bài và kiểm tra lượt hết giờ. Chưa thử trên iPhone, WebView Android và cuộc gọi mic giữa điện thoại thật. Không thay APK.

## 22/12/2026 · Mở trailer có tiếng từ màn đăng nhập (đẩy thẳng main, không có PR)

- Bấm biểu tượng phim cạnh logo để tải và xem trailer dọc hoặc ngang. Không tự phát khi vào game. Ẩn điều khiển, chặn tua và chỉ hiện chữ “Bỏ qua” khi đã phát được 10 giây. Kết thúc phim giữ nguyên nội dung đang nhập.
- Bỏ nút “Chơi trên máy” trên màn đăng nhập. Giữ đường dẫn trực tiếp và dữ liệu chơi cục bộ.
- Khắc phục trường hợp đóng phim sau 3,2 giây chờ dữ liệu. Thêm bản 480p và 720p từ bản gốc 4K cho cả hai chiều. Chọn theo mạng và màn hình, hạ chất lượng tại vị trí đang xem khi bị khựng. Nếu không phát được thì trả lại biểu mẫu kèm thông báo.
- Đã thử Chromium với 7 kích thước màn hình, mô phỏng chậm 4,5 giây trước khi nhận dữ liệu, mạng 0,85–10 Mbps và đổi tốc độ giữa phim. Chưa kiểm tra Safari trên iPhone hoặc WebView Android thật. Không thay APK.

## 22/12/2026 · Phim mở đầu 4K và ảnh kết trên mây (đẩy thẳng main, không có PR)

- Dựng lại phim bằng model, camera và bố cục riêng ở 3840 × 2160 và 2160 × 3840. Giữ 18,5 giây ở 30 hình/giây. Từ giây 16, chỉ còn tranh cối xay gió trên mây và câu “Bạn đã sẵn sàng chưa?”. Các tranh nền dùng độ chi tiết sẵn có trong game.
- Tạo thêm hai bản Full HD từ khung hình 4K. Trình phát ưu tiên 4K khi phần hình hiển thị vượt Full HD và kết nối đủ nhanh. Trình duyệt có thể bỏ qua nguồn 4K không hỗ trợ hoặc không mở được để phát Full HD. Giữ cờ đã xem, nút bỏ qua và quy tắc không tải phim khi người chơi quay lại.
- Bổ sung kiểm tra độ phân giải thực, số bản được tải, mạng chậm và dự phòng khi thiếu tệp 4K trong `scripts/check-welcome-film.mjs`. Chưa xác minh trên máy Android, iPhone và mạng di động thật. Giữ nguyên APK và dữ liệu người chơi.

## 22/12/2026 · Thêm nút Đăng xuất ở Cài đặt/Hồ sơ & bật lại bấm trực tiếp vào Pet trên đảo (đẩy thẳng main, không có PR)

- **Thêm nút Đăng xuất dễ tìm.** Bổ sung nút `Đăng xuất` (hoặc `Đăng nhập online` khi đang chơi trên máy) vào cuối bảng **Cài đặt** (`public/preferences.js`) và bảng **Hồ sơ người chơi** (`public/island.js`), song song với mục Tài khoản ở góc sảnh; sửa `signout` ở `public/profile.js` để vẫn đăng xuất mượt ngay cả khi phiên đã hết hạn.
- **Bật lại bấm trực tiếp vào Pet trên Đảo Pet.** Đổi các `.wanderer` trên đảo từ `<span aria-hidden="true">` thành nút `<button data-farm="resident">` (`public/pet-farm.js`) và bật lại `pointer-events: auto; cursor: pointer` (`public/touch.css`) để bấm thẳng vào bất kỳ Pet nào đang đi dạo trên đảo là mở bảng thông tin/chăm sóc ngay, trong khi chạm đất trống vẫn gọi Pet lại như cũ. Cập nhật kiểm tra UI ở `scripts/check-release-ui.mjs` và `scripts/check-ui.mjs`.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android. Không thay APK.

## 22/12/2026 · Phim Đảo Bí Ẩn trước lần đăng nhập đầu tiên (đẩy thẳng main, không có PR)

- Dựng hai góc máy riêng cho màn dọc và ngang, mỗi phim 18,5 giây ở 30 hình/giây. Dùng bốn bộ Hào Quang, pet cấp 10 đã thức tỉnh ở bậc Thần thoại, bể 20 cá, thu hoạch, mê cung, bida và đấu súng. Nhạc và hiệu ứng âm thanh được tạo riêng cho phim.
- `public/profile.js` và `public/welcome-film.js` phát một lần trên trình duyệt trước khi hiện biểu mẫu. Có bật/tắt tiếng, bỏ qua, thoát bằng Esc và nút xem khi máy chặn tự phát. Lỗi tải hoặc phát bị đứng sẽ trả về đăng nhập. Bỏ qua với link mời, chơi trên máy, phiên đã nhớ, chế độ tiết kiệm dữ liệu hoặc giảm chuyển động.
- `public/intro/` nằm ngoài danh sách tải tài nguyên của game. Chỉ yêu cầu một bản theo chiều màn hình lúc bắt đầu. Xoay máy vẫn giữ toàn khung và vị trí phát. Trạng thái đã xem dùng khóa riêng, không thay đổi dữ liệu nhân vật.
- Kiểm tra bằng Chromium với bản Pages cục bộ ở cả hai chiều, `node --test scripts/check-welcome-film.mjs` sau khi build, và kiểm tra chức năng đăng nhập bằng SQLite riêng. Chưa thử trên Safari iPhone, Android WebView thật hoặc mạng di động. Giữ nguyên APK.

## 22/12/2026 · Đổi nút thành "Chat", sửa thiếu popup chat & tách loa nghe độc lập với mic (đẩy thẳng main, không có PR)

- **Đổi nút thành "Chat".** Đổi nhãn và biểu tượng nút `.plazaToggle` (`public/plaza.js`) và `#gameChatToggle` (`public/game-chat.js`) thành biểu tượng bong bóng chat + chữ `Chat` ở cả sảnh lẫn trong phòng (vẫn giữ màu vàng nổi bật khi đang ở trong phòng).
- **Sửa các trường hợp thiếu popup chat.** `public/game-chat.js` đưa `#gameChatPop` lên lớp trên cùng của hộp thoại đang mở (`dialog[open]`) nên không còn bị ẩn khi đang mở Trang phục, Cửa hàng, Phòng chờ hay Sổ cá; lọc bỏ lời mời/tin nhắn gửi riêng người khác ngay trong `findLast` để không nuốt mất tin chat thật; gọi `animation.play()` khi tin mới đến liên tiếp; luôn hiện popup khi gửi câu nhanh/sticker; truyền trạng thái `lobbyOpen` từ `public/plaza.js` để tránh đè lên khung chat sảnh đang mở.
- **Tách Loa nghe và Mic nói độc lập.** `public/voice.js` và `public/game-chat.css` thêm nút **Loa** (mặc định bật khi vào phòng, lưu `anh3.voiceSpk`) tự động kết nối kênh nghe của phòng không cần xin quyền mic, giúp ai bật mic thì nói còn người kia chỉ cần bật loa là nghe được ngay; giữ nguyên kết nối nghe khi tắt mic hoặc từ chối quyền mic, tự mở khóa `AudioContext` khi chạm màn hình.
- Chưa kiểm tra: 2 điện thoại thật nói chuyện trực tiếp trên mạng 4G/Wi-Fi, iPhone, ứng dụng Android. Không thay APK.

## 22/12/2026 · Sửa đồng bộ chat nhanh, lời mời, mở mic ổn định hơn & phóng to popup chat (đẩy thẳng main, không có PR)

- **Đồng bộ chat nhanh & lời mời.** Rút chu kỳ đồng bộ ở `public/plaza.js` (1,1 giây khi đang mở chat/chọn bạn, 1,5 giây trong phòng, 2,5 giây ở sảnh thay vì 5–12 giây), tự gọi đồng bộ ngay khi mở khung chat, quay lại tab/ứng dụng hoặc có mạng lại, theo dõi thêm `#tableGames` và `#modal`. Sửa `post()` không bỏ sót tin khi vừa đổi phòng. Sửa `public/room-invites.js` nhận lời mời gửi sát lúc vừa vào sảnh và không bị kẹt hàng đợi "Xin vào phòng" (`handledAsks`). Tăng số lần thử ghi đồng thời lên 8 và làm mới trạng thái online mỗi 12 giây ở `worker/social.js`.
- **Sửa mở mic chập chờn & đồng bộ số người.** `worker/voice.js` loại bỏ socket đang đóng/bị thay thế khỏi số lượng phòng ngay lập tức, hạ chu kỳ kiểm tra ghế xuống 8 giây (khớp ping 9 giây từ client để người tắt mic/nghe không bị đá nhầm) và nới trần burst lên 26 gói/giây. `public/voice-processor.js` sao chép buffer trước khi gửi tránh ghi đè gói âm thanh và hạ ngưỡng nhận giọng (`0.0045`) giảm đứt chữ. `public/voice.js` thêm tự nối lại WebSocket khi mạng chập chờn (tối đa 4 lần), tự đánh thức `AudioContext`, bộ đệm chống giật 80–420 ms kèm làm mượt đầu gói, ngõ nối tắt tiếng tránh vọng cục bộ, giữ thoại 15 giây khi lỡ ẩn tab và đặt `#voiceBar` lên lớp trên cùng khi đang mở `#modal`.
- **Popup chat to dài hơn.** Nới rộng và cao hơn khung `#gameChat` (`420×490`), `#plazaChat .plazaPanel` (`430×540`) và thông báo nổi `#gameChatPop` (tối đa `520px`, hiện 3 dòng trong 5,5 giây) kèm viền và chữ rõ hơn ở `public/game-chat.css`, `public/game-chat.js`.
- Chưa kiểm tra: 2 điện thoại thật nói chuyện trực tiếp trên mạng 4G/Wi-Fi, iPhone, ứng dụng Android. Không thay APK.

## 22/12/2026 · Bỏ video xem trước, mở khóa 90 FPS, đồng bộ giao diện & tối ưu Đảo San Hô (đẩy thẳng main, không có PR)

- **Bỏ video xem trước.** Gỡ 6 clip xem trước 5 giây, `public/clips.js`, `public/clips.css`, `scripts/check-clips.mjs` và các lời gọi ở `public/index.html`, `public/island.js`, `public/pet-farm.js`, `public/preferences.js`.
- **Mở khóa 90 FPS.** Thêm `highRefreshCap()` trong `public/render.js` và nối `max: highRefreshCap()` vào `frameBudget` ở `public/scene-surface.js`, `public/avatar-stage.js`, `public/play.js`, `public/maze.js`, `public/restaurant.js`, `public/hand-room.js`, `public/photo.js`, `public/booth.js`, `public/bloom.js` để thiết bị mạnh tự động nâng lên 90 FPS và hạ về 60 FPS nếu khựng.
- **Đồng bộ giao diện & viền nút.** Bổ sung viền rõ (`1.5px`), căn đều chữ/kích thước nút cho Đơn vườn, Tàu mây (3 cột đều), Đạo cụ tăng tốc (lưới 3 cột + icon sao/phần ăn), Bảng xếp hạng (lưới 2×4 / 4×2 đối xứng) và hộp thoại Đảo San Hô (`public/islands.css`, `public/farm.css`, `public/touch.css`, `public/duels.css`, `public/island-theme.css`, `public/lagoon.css`, `public/pet-farm.js`).
- **Icon cám ở Đảo San Hô.** Nâng cấp icon `.r-feed` và hiển thị icon cám kèm số lượng ở thanh trên cùng lẫn ví trong sổ cá (`public/fish.js`, `public/touch.css`, `public/islands.css`).
- **Cá bơi êm hơn & biểu hiện khi đói.** Kéo dài hành trình bơi và ưu tiên bơi thẳng thay vì quay đầu giữa bể (giảm >50% lần xoay) ở `public/reef.js`; cá đói nhiều bơi chậm, nổi lên gần mặt nước và hiện bong bóng suy nghĩ hình cám (đỏ + `!` khi đói lả) ở `public/reef.js`, `public/lagoon.css`.
- **Giao diện & logic Lai tạo cá.** Tự chọn cá bố/mẹ cấp 2 đủ điều kiện, bổ sung thanh chọn cá bố/mẹ trực tiếp ngay trong tab Lai tạo (`breedPick`), sắp xếp cặp sẵn sàng và công thức lai loài mới lên đầu kèm thẻ nhận diện (`public/fish.js`, `public/lagoon.css`).
- **Đàn cá & Nâng bậc.** Bỏ 2 bộ lọc "Đến bữa" và "Hiếm" ở Đàn cá (giữ "Tất cả" và "Nâng bậc"), thiết kế lại thẻ Nâng bậc với tiến trình 5 bậc, quyền lợi bậc kế tiếp và danh sách điều kiện đạt/thiếu rõ ràng (`public/fish.js`, `public/fish-guide.js`, `public/touch.css`, `public/lagoon.css`, `scripts/check-ui.mjs`).
- Chưa kiểm tra: điện thoại thật, màn hình 90/120Hz phần cứng thật, iPhone, ứng dụng Android, phòng trực tuyến. Không thay APK.

## 22/12/2026 · Cân bằng cám, phần ăn, ngọc và thêm bán cá

[PR 20](https://github.com/BiTi1903/game-3-anh-em/pull/20)

- **Đặt lại cám và phần ăn của mọi người chơi.** Lần đầu bản lưu nạp vào bản này, phần ăn về 20 (người chưa hái cây nào giữ mức đang có, tối đa 20), cám về đầy phần tự hồi theo cấp bể (5–25 viên) và dự trữ về 0. Sao, ngọc, nông sản, món trong kho, cá và Pet giữ nguyên. Số cũ nằm lại trong bản lưu ở `farm.foodBefore` và `aquarium.rations.before`. Dấu đã đặt lại là `farm.foodRule` và `aquarium.rations.rule`, lấy từ `foodRule` trong `public/fish-food.js`, nên mỗi bản lưu chỉ bị đặt lại một lần.
- **Nguồn cám.** Tự hồi 1 viên mỗi 20 phút thay vì 3 phút, tức 72 viên một ngày. Bể 20 cá ăn khoảng 60 viên.
- **Nguồn phần ăn** (`public/farm-catalog.js`, `public/farm.js`). Xay trả ít hơn, cây ngắn ngày cần 2–3 cây một mẻ. Món nấu, ca làm trên đảo, thám hiểm, mật dâu và đổi hạt hiếm đều giảm. Thưởng phần ăn khi hái tính theo thời gian cây lớn, phần lẻ cộng dồn ở `farm.crumbs`. Mỗi ca nhận tối đa 8, 10, 15 hoặc 24 phần. Kho thức ăn chứa 100–250 phần theo cấp kho, thiếu chỗ thì chưa xay hay đổi món.
- **Bốn món ăn** (`dishes` trong `public/fish-food.js`): Cám viên no 8 giờ, Rau vườn 12 giờ, Bánh tảo 18 giờ, Tiệc biển 24 giờ. Trước đây món nào cũng no 6 giờ. Chọn món ngay trên thanh dưới khi đang cho ăn hoặc trong bảng Thức ăn. Cá ăn lại sau một phần tư thời gian no, riêng cá cấp 1 sau 5 phút để lớn nhanh. Từ lúc hết no đến lúc đói lả vẫn là 42 giờ. Sảnh chỉ nhắc "Cho ăn" khi cá đói từ một nửa.
- **Pet cấp 10** no 8–24 giờ theo nông sản, trước đây ăn lại sau 30 giây. Pet đang lớn ăn như cũ để không chậm lên cấp.
- **Ngọc theo thời gian** gấp ba: 3–21 ngọc mỗi giờ một cá, trước là 1–7. Vỏ trai chứa 720–6.000 ngọc theo cấp bể, trước là 720 ở mọi cấp.
- **Bán cá** ở Cửa hàng và trong bảng thông tin cá, có hỏi lại. Giá theo cấp, tối đa khoảng nửa giá mua, cộng thêm khi tiến hóa hoặc ánh kim. Bán được cá trong bể phụ. Không bán được con cuối cùng hoặc con đang lặn.
- **Mua cá** thì cá rơi từ trên mặt nước xuống rồi mới bơi (`public/reef.js`, `public/tank-view.js`). Máy bật giảm chuyển động thì cá hiện ngay.
- **Bỏ nút "Cho cả đàn ăn"** và `feedSchool` trong `public/world.js`. Bước `school` trong nhật ký cũ vẫn phát lại được. "Cho cả đảo ăn" ở Đảo Pet giữ nguyên.
- `worker/world.js`: trang mở từ trước bản này không gửi các dấu mới, máy chủ tự bù từ bản đã lưu để không từ chối lần lưu hồ sơ của họ.
- Tính thử bằng luật cũ và mới với cùng kịch bản: người chơi vừa (12 cá, 3 lần vào, 40 phút một ngày) từ dư khoảng 6.000 phần ăn mỗi ngày còn dừng ở mức đầy kho 175, ngọc từ khoảng 1.500 lên 3.000 một ngày. Người chơi rất nhiều (20 cá cấp cao, cho ăn mỗi 5 phút suốt 2 giờ) có tổng ngọc giảm khoảng 10% vì cá ăn ít bữa hơn, phần theo thời gian thì tăng 3,5 lần.
- Bài kiểm tra: sửa kỳ vọng của 28 bài theo số mới, không xóa bài nào. Bài về nút "Cho cả đàn ăn" đổi thành cho từng con ăn. Thêm 4 bài ở `tests/batch-care.test.mjs` và 2 bài ở `scripts/check-islands.mjs`.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, bản lưu thật của người chơi, cân bằng khi nhiều người chơi thật trong vài ngày.

## 22/12/2026 · Đảo Mây, Đảo Pet, Đảo San Hô: nhẹ hơn khi zoom, chọn pet bằng danh sách

[PR 21](https://github.com/BiTi1903/game-3-anh-em/pull/21)

- **Đảo Pet, zoom.** Khung của mỗi pet giữ cố định 100 px, vị trí và độ lớn chỉ đổi bằng `transform` (`public/pet-habitat.js`, `public/farm.css`). Trong lúc chụm hoặc kéo, nền dùng lại bản đã vẽ và pet không được chọn tạm đứng dáng. Cả hai nét lại 150 mili giây sau khi dừng tay.
- **Đảo Pet, chọn pet.** Chỉ chọn được trong danh sách. Chạm vào pet trên đảo không đổi lựa chọn nữa. Khi có pet được chọn, các pet khác cập nhật dáng mỗi 80 mili giây.
- **Độ chi tiết.** Bỏ ngưỡng cạnh màn hình 640. Pet đang chọn dùng model đầy đủ khi hiện từ 230 điểm ảnh trên máy đủ sức, trở lại bản gọn khi dưới 190. Cảnh rộng tính theo diện tích hiển thị hoặc mức đồ họa Cao (`wideScene` trong `public/terrain-view.js`).
- **Ảnh chờ Đảo Pet.** `islandFrame` và `islandPicture` trong `public/terrain-view.js` đặt ảnh chờ đúng khung của camera 3D, nền chờ cùng màu biển. Có thêm bộ ảnh ngang `public/art/haven-wide-0..3.webp`. Dựng lại cả hai bộ bằng `scripts/island-atlas.mjs`.
- **Đảo San Hô.** Bong bóng di chuyển trong vertex shader, máy không có GPU vẫn tính bằng CPU. Cá cùng loài, cùng dáng dùng chung hình học và xương riêng (`public/reef-models.js`). Model cá đổi ở mức zoom 1,42 khi vào và 1,28 khi ra, nên không đổi qua lại (`public/reef.js`).
- **Màn ngang thấp.** Danh sách pet xếp hai cột, hiện đủ 8 con. Bảng công cụ của Đảo Mây gọn trong một màn, nút mùa chuyển xuống hàng liên kết (`public/islands.css`, `public/pet-farm.js`).
- **Hướng dẫn.** Sửa lời nhắc cho cá ăn và chọn pet trong `public/tour.js`, `public/fish.js` và README.
- Bài kiểm tra đọc độ lớn của pet từ `transform` thay cho chiều rộng, và kiểm tra rằng chạm pet trên đảo không đổi lựa chọn. Thêm bài cho ảnh chờ, bong bóng và hình cá dùng chung.
- Đo bằng Chromium mô phỏng điện thoại, CPU chậm 4 lần, không có GPU: khi zoom Đảo Pet, thời gian tính bố cục mỗi khung từ khoảng 2,3 còn 1,3 mili giây. FPS gần như không đổi, 57 đến 59 ở cả hai bản. Bể cá không còn gửi lại dữ liệu bong bóng mỗi khung (trước là 12 đến 13 KB).
- Không đổi luật, giá, thưởng hay bản lưu.
- Chưa kiểm tra: điện thoại thật, FPS trên GPU thật, iPhone, ứng dụng Android. Không thay APK.

## 22/12/2026 · Thay đồ không đứng hình, nhân vật nhẹ hơn

[PR 24](https://github.com/BiTi1903/game-3-anh-em/pull/24)

- **Thử đồ.** Bộ cũ vẫn cử động trong lúc bộ mới được dựng từng phần nhỏ ở bên cạnh, xong mới đổi. Bấm liên tục thì chỉ làm bộ cuối. Các bộ đang nhìn thấy trên kệ được chuẩn bị trước lúc máy rảnh. Bộ nhớ đệm giới hạn theo dung lượng hình khối: 20 MB, máy yếu 9 MB (`choose`, `scout`, `show` trong `public/avatar-stage.js`, `lookAhead` trong `public/doll.js`). Sảnh và màn tạo nhân vật đổi đồ theo cùng cách. `public/fitting-rig.js` bỏ đi vì mỗi bộ nay có khớp riêng.
- **Dựng từng phần.** `chefSteps` trong `public/models.js` cùng `finery.js`, `runway.js`, `couture.js`, `voyage.js` là hàm tạo (generator), nghỉ giữa các phần. `chef` vẫn dựng một lần cho chỗ khác.
- **Ít lần vẽ hơn.** Khoảng 30 ngôi sao lấp lánh của mỗi bộ gộp thành một lưới (`public/sparkle.js`), các mảnh cắt từ cùng một loại vải gộp với nhau (`public/mesh-batch.js`). 92 set: trung vị 39 còn 26 lưới, nhiều nhất 62 còn 48.
- **Lụa và tóc.** Bỏ MeshPhysicalMaterial, thay bằng Phong có viền sáng (`satin` trong `public/pet-look.js`). Shader ngắn đi 43%. Hình gần như không đổi.
- **Khớp tay chân.** Tính nhanh hơn khoảng 10 lần trên CPU (`public/skin.js`). Trong bếp, Mê cung và nhóm bạn ở sảnh, cả nhân vật thành một lưới do GPU xoay khớp (`joinRig` trong `public/mesh-batch.js`, bật bằng `studio({skinned:true})`). Trung vị 22 còn 4 lần vẽ mỗi người. Máy không có WebGL vẫn dùng cách cũ.
- **Mất bộ nhớ đồ họa.** Khi điện thoại thu hồi rồi trả lại, nhân vật trong tủ đồ hiện lại. Nếu không trả lại sau 2,5 giây thì mở phòng thử mới.
- **Khung nhân vật** trong Thời trang cao hơn khoảng 15% ở màn dọc, rộng hơn khoảng 7% ở màn ngang của điện thoại (`public/studio.css`).
- **Đo** bằng Chromium giả lập, CPU chậm 4 lần, không tính thời gian GPU. Từ lúc bấm đến khi bộ mới hiện: khoảng 510 còn 155 mili giây. Lần khựng dài nhất: 91 còn 50. Mở Thời trang: không đổi, khoảng 80. Cảnh 8 người đi lại: 236 còn 54 lần vẽ, 4,1 còn 1,8 mili giây JavaScript mỗi khung hình.
- **Đã đo và không làm.** Đóng gói sẵn từng bộ thành tệp: mở tệp mất 2,6 mili giây so với dựng tại chỗ 3,0, lại phải tải thêm khoảng 68 KB mỗi bộ. Tách ảnh nền tủ đồ ra lớp riêng: ảnh chỉ vẽ lại khi đổi cảnh, mỗi lần dưới 5 mili giây và không nằm trên luồng chính.
- Bài kiểm tra về phòng thử đồ trong `tests/streaming.test.mjs` viết lại theo cách mới.
- Không đổi giá, luật hay bản lưu. Chưa kiểm tra: điện thoại thật, GPU thật, iPhone, ứng dụng Android, phòng trực tuyến có bạn bè. Không thay APK.

## 22/12/2026 · Tải sẵn tài nguyên về máy, cập nhật chỉ tải phần đã đổi

[PR 23](https://github.com/BiTi1903/game-3-anh-em/pull/23)

- **Mã nội dung cho từng tệp.** Trước đây 904 model 3D dùng chung một mã, đổi màu một Pet thì máy tải lại cả 17 MB dù chỉ 27 tệp khác. Nay mỗi tệp có mã riêng (`scripts/pack-models.mjs`). `scripts/pack-assets.mjs` ghi `asset-list.json` lúc build: mọi tệp game có thể gọi, kèm mã, dung lượng và nhóm.
- **Kho trên máy** ở `public/sw.js`, viết lại. Tệp có trong danh sách được lưu một lần, lần sau đọc từ máy, không hỏi lại mạng cho đến khi bản mới ghi mã khác. Chỉ lưu khi nội dung khớp mã. Bản cũ còn mở không bị nhận nhầm code bản mới. Tài khoản, tiến độ và phòng vẫn chỉ ở máy chủ.
- **APK Android** nay cũng dùng kho này (`public/mobile.js`), không cần cài lại APK. Khi mất mạng, ứng dụng vẫn hiện màn hình báo lỗi riêng của nó.
- **Màn hình "Tải tài nguyên"** hiện một lần trên mỗi máy khi vào game: Tải tất cả, hoặc Vừa chơi vừa tải. Vào bằng link mời thì bỏ qua, lần sau mới hỏi. Tải nền dùng 2 luồng, chờ lúc người chơi không chạm và hình không khựng (`public/calm.js`), dừng hẳn khi đang trong trận, bếp hoặc mê cung.
- **Cài đặt → Tài nguyên trên máy**: dung lượng đã dùng, tải toàn bộ, tải HD, chỉ tải khi có Wi-Fi, kiểm tra và sửa, xóa. Mục Wi-Fi chỉ hiện khi trình duyệt cho biết loại mạng, iPhone và đa số máy tính không cho biết. "HD" là bản chi tiết cao của 4 đảo Pet, thứ duy nhất game có hai mức.
- **Không thêm KTX2/Basis.** Ảnh vải lớn đã nén sẵn dạng ETC2 (`public/art/fabric`), Pet, đảo và nhân vật tô màu theo đỉnh nên không có texture để nén.
- Đo bằng Chromium với độ trễ 100 mili giây mỗi yêu cầu, mở lại game từ 1.128 còn 646 mili giây, số yêu cầu mạng từ 55 còn 9. Tải tất cả là khoảng 42 MB, gồm 7 MB video giới thiệu.
- Sáu ảnh trong `public/art` không nơi nào gọi tới (crew, habitats, moon-palace, planter, sky-orchard, terraces, khoảng 1,6 MB) nên không nằm trong danh sách. Chưa xóa khỏi kho.
- Bài kiểm tra mới: `tests/assets.test.mjs`, `scripts/check-assets.mjs` (`npm run test:ui:assets`).
- Lần đầu mở bản này, máy tải lại ảnh đã lưu theo kiểu cũ một lần. Không đổi luật, giá, thưởng hay bản lưu.
- Chưa kiểm tra: điện thoại thật, iPhone, APK trên máy Android thật (mới giả lập bằng Chromium), GitHub Pages thật.

## 22/12/2026 · Hiệu suất chung, sảnh sau khi thoát map, bếp và các map

[PR 19](https://github.com/BiTi1903/game-3-anh-em/pull/19)

- **Sảnh lag một lúc sau khi thoát Thời trang hoặc map.** Có ba nguyên nhân trong mã. (1) Khung hình bị trễ lúc đóng map làm bộ giữ nhịp hạ FPS và độ nét của sảnh, rồi nhiều giây sau mới tăng lại. Nay sảnh khởi động lại nhịp khi hiện ra, lấy lại độ nét đã giữ được trước đó và không chấm điểm 1,2 giây đầu (`restart` trong `public/frame-budget.js`). Chế độ Tự động cũng không xét 3 giây đầu. (2) Phòng thử đồ được dựng lại ngay khi sảnh vừa hiện. Nay việc này chờ sảnh ổn định và người chơi không chạm (`keepRoom` trong `public/avatar-stage.js`). (3) Cửa sổ Thời trang đã đóng vẫn giữ 392 phần tử và 55 canvas. Nay cửa sổ trả lại hết khi đóng (`public/island.js`).
- **Việc nền dùng chung một luật chờ** ở file mới `public/calm.js`: không chạy khi đang chạm, khi cảnh vừa mở hoặc khi khung hình đang trễ. Khi đang chạm, cảnh 3D hạ độ nét sớm hơn và tăng lại chậm hơn.
- **Hiện FPS** chỉ đếm khung hình thật sự được vẽ, không còn báo 60 trong lúc chờ shader. Bảng có thêm thời gian CPU, thời gian GPU (trình duyệt hỗ trợ mới có) và lần khựng dài nhất trong 3 giây (`public/frame-meter.js`).
- **Chọn cách vẽ.** Bỏ `failIfMajorPerformanceCaveat` vì cờ này đẩy cả máy có GPU sang vẽ bằng CPU. Chỉ trình duyệt thật sự dùng GPU giả lập, ở mức Thấp, mới vẽ bằng CPU (`public/render.js`). Phần vẽ bằng CPU nhanh hơn khoảng 25%, ảnh ra giống từng điểm ảnh.
- **Tải trang.** Luồng vẽ ảnh nền dùng chung gói mã với trang, bỏ khoảng 408 KB bị tải hai lần. Có hai gói mới `pack-base.js` và `pack-drawing.js`; bản dựng tự dừng nếu gói của luồng nền chạm vào trang (`scripts/pack-pages.mjs`). Màn đăng nhập nay có bốn file mã thay vì ba, tổng dung lượng gần như cũ.
- **Hàng đợi vẽ ảnh nhỏ.** Một lần lỗi hoặc mạng chậm không còn tắt luồng nền cả phiên: nghỉ vài giây rồi thử lại, bỏ hẳn sau ba lần lỗi liên tiếp (`public/preview-queue.js`).
- **Bếp và Mê Cung mở theo từng bước nhỏ** (`public/steps.js`), có dòng "Đang mở…" thay vì đứng hình. Kệ hàng và ảnh món dựng ở luồng nền, bảng tên hàng trên mỗi kệ gom thành một ảnh. Hoa, đèn và bảng gỗ trong Mê Cung dựng dần từ gần ra xa.
- **Bom Hoa** chỉ vẽ lại các ô vừa đổi, vẽ mỗi khung hình một bản đồ ở màn chọn, vẽ chân dung ở luồng nền và giới hạn 60 khung hình trên màn 90/120 Hz.
- **Cần điều khiển Mê Cung** nổi theo ngón tay ở một phần ba bên trái, giống bếp, Đấu súng và Bom Hoa.
- Đo bằng Chromium không có GPU, CPU chậm 4 lần, tác vụ dài nhất khi mở: bếp 505 còn khoảng 165 ms, Mê Cung 399 còn 117 ms, Bom Hoa 231 còn 154 ms, màn chọn Bom Hoa 128 còn 89 ms.
- Đã kiểm tra và không cần sửa: sau khi thoát từng map chỉ còn vòng vẽ của sảnh chạy; vào ra mỗi map bốn lần, bộ nhớ và số canvas không tăng.
- `scripts/check-ui.mjs` nay cho phép bốn file mã ở màn đăng nhập và chữ đo thêm sau số FPS. Bài mới: `tests/calm.test.mjs`, `tests/steps.test.mjs`, `tests/preview-queue.test.mjs`.
- Không đổi luật, giá, thưởng hay bản lưu. Không thay APK.
- Chưa kiểm tra: điện thoại thật, GPU thật, iPhone, ứng dụng Android, phòng trực tuyến. Lỗi sảnh lag được tìm từ mã và bản giả lập, chưa tái hiện được trên máy thật.

## 22/12/2026 · Sửa các lỗi thấy khi chơi thử bản đang chạy

[PR 18](https://github.com/BiTi1903/game-3-anh-em/pull/18)

- **Đấu súng.** Tên bản đồ và lời nhắc đầu trận không còn bị ép vào 174 px (`public/play.js`). Tia lửa sát camera không phóng thành ô vàng lớn (`public/arcade.js`).
- **Font tiêu đề** `public/art/titan.woff2` có thêm 94 chữ tiếng Việt, tiêu đề không còn trộn hai font. Dựng bằng `scripts/titan_vietnamese.py` từ `art-source/titan-one.woff2`, từ 17 lên 19 KB. Tên bên trong font đổi thành "Dao Bi An Display" vì giấy phép giữ riêng tên gốc.
- **Bếp.** Treo đèn cao hơn để góc 3 không bị che bảng hiệu (`public/restaurant-furniture.js`).
- **Tiến lên.** Bỏ viền sáng luôn nằm ở ghế bot đầu tiên (`public/tables.css`).
- **Đảo Mây.** Nhãn trên "Thu nhanh" ghi "Đầy" khi kho hết chỗ. Màn ngang ẩn biểu tượng khi có nhãn.
- **Đảo Pet.** Số đảo nằm trong bảng tên thay vì trôi bên cạnh.
- **Đảo San Hô.** Vỏ trai trống vẽ khép lại (`public/lagoon.css`). Cá chưa gặp chỉ ghi "Cần bể" khi bể chưa đủ cấp, còn lại ghi "Chưa gặp".
- **Thời trang.** Trên máy chậm, hình xem trước chỉ dừng khi mắt đang mở (`public/avatar-stage.js`, `public/models.js`).
- **Bom Hoa.** Ẩn cần điều khiển và nút bom khi đã bị loại.
- **Chung.** Bảng hướng dẫn cài đặt phẳng như các khung khác. Hộp thoại dài trên máy tính giữ góc bo khi có thanh cuộn. Lời nhắc tạm dừng chỉ nói đến phím trên máy có chuột.
- **Vào Mê cung và Đảo Pet lần đầu.** Nguyên nhân là trình duyệt liên kết từng shader ngay trong khung hình đầu. Mê cung nay liên kết shader ở nền trước khi vẽ, chờ tối đa 3 giây (`public/maze.js`). Đảo Pet trên máy yếu chuẩn bị shader lúc rảnh (`warmMap` trong `public/pet-farm.js`). Đo bằng Chromium không có GPU: lần khựng dài nhất ở Mê cung từ 442–514 còn 388–453 mili giây, phần còn lại chủ yếu là máy đo tự vẽ bằng CPU. Mức giảm trên GPU thật chưa đo.
- Bài "Fish catalogue" trong `scripts/check-release-ui.mjs` nay đợi chữ "Chưa gặp" thay cho "Bể cấp 2" ở cá đã đủ cấp bể.
- Không đổi luật, giá, thưởng hay bản lưu. Độ khó của bot Đấu súng giữ nguyên.
- Chưa kiểm tra: điện thoại thật, FPS trên GPU thật, iPhone, ứng dụng Android, phòng trực tuyến, âm thanh. Không thay APK.

## 22/12/2026 · Video 5 giây theo khu vực (đẩy thẳng main, không có PR)

- Sảnh, Thời trang, Đảo Pet, Sổ Pet, Đảo Mây và Đảo San Hô có sáu clip riêng. Dựng từ model và hình trong game tại 5320da1, kèm nhạc nền, xuất MP4 960 × 540 ở 24 khung hình mỗi giây.
- Chỉ yêu cầu clip khi vào khu đó lần đầu trong phiên. Có thể bỏ qua hoặc dùng nút quay lại. Cài đặt có công tắc tự phát trên thiết bị và nút xem lại từng clip. Tự bỏ qua trên mạng 2G, chế độ tiết kiệm dữ liệu và giảm chuyển động.
- Kiểm tra bằng Chromium mô phỏng điện thoại. Chưa thử trên iPhone hay Android thật. Không thay đổi lưu trữ, tài khoản, phòng hoặc APK.

## 22/12/2026 · Bỏ nút nổi 3D, đổi tên và làm lại giao diện ba hòn đảo (PR #16)

- **Bỏ nổi 3D trong cả game.** Nút, khung, hộp thoại và thẻ ở mọi màn đều phẳng: không cạnh dày, không bóng cứng, không chuyển màu, không viền dày quanh khung. Bóng dưới nhân vật, Pet, cá và cây vẫn giữ vì đó là hình vẽ.
- **Đổi tên.** Nông trại là Đảo Mây, Nuôi cá là Đảo San Hô, Đảo Pet giữ nguyên. Tên nằm ở `public/places.js`. `index.html` chép lại ba tên cho lần vẽ đầu, `tests/pixel-ui.test.mjs` kiểm tra hai nơi khớp nhau.
- **Giao diện chung ba đảo** ở `public/islands.css`: thanh trên (về, tên đảo, tiền, công cụ), thanh dưới, thẻ chuyển trang và nút dụng cụ dùng một kiểu. Thanh dưới của Đảo Mây và Đảo Pet có thêm lối sang San Hô, bấm Về thì trở lại chỗ cũ. Luật cũ bị thay đã xóa khỏi `farm.css`, `lagoon.css`, `island-map.css`, `touch.css`, `game-chat.css`.
- **Đảo Mây.** Chạm chậu trống thì khay giống hiện ngay tại bảng dụng cụ, không che vườn, giữ giống vừa chọn để gieo tiếp và ghi "Đơn cần" ở giống đơn đang thiếu. Thêm Tưới hết, Xay hết, Nhận tất cả quà. Xưởng hiện mức đầy của kho.
- **Đảo Pet.** Thêm Cho cả đảo ăn và Giao việc, hiện khi đảo có từ hai bé.
- **Đảo San Hô.** Sáu thẻ nằm một hàng có biểu tượng. Thêm Cho cả đàn ăn khi có từ hai cá đói, ẩn khi đang thả từng viên. Cá chưa gặp trong Thư viện đổi sang nền sáng vì chữ "Bí ẩn" trên nền tối gần như không đọc được.
- **Không đổi luật, giá, thưởng hay bản lưu.** Các nút một chạm (`waterAll`, `millAll`, `claimAll`, `feedIsland`, `workIsland` trong `public/farm.js`, `feedSchool` trong `public/world.js`) lặp lại thao tác lẻ đã có, nên máy chủ phát lại nhật ký như cũ. Chúng chừa lại nông sản của đơn hoặc món đã ghim.
- Bài kiểm tra mới: `tests/batch-care.test.mjs` (luật và phát lại trên máy chủ), `scripts/check-islands.mjs` (`npm run test:ui:islands`, bấm thử các nút mới ở màn dọc và ngang).
- Bản cũ từng có nút Cho cả đàn ăn rồi bỏ, không ghi lý do. Bài "Feeding stays active" nay kiểm tra nút này ẩn khi đang thả từng viên thay vì không tồn tại.
- Chưa kiểm tra: điện thoại thật, iPhone, ứng dụng Android, phòng nhiều người chơi trực tuyến. Không thay APK.

## 22/12/2026 · Mở Thời trang nhanh hơn, nhân vật nhẹ hơn

[PR 17](https://github.com/BiTi1903/game-3-anh-em/pull/17)

- **Phòng thử đồ giữ sẵn** (`public/avatar-stage.js`). Lúc sảnh rảnh, game dựng trước khung vẽ 3D, shader, vải và bộ đang mặc. Đóng tủ thì giữ lại. Khi người chơi sang màn hình khác khoảng 15 giây thì trả bộ nhớ. Máy có từ 2 GB RAM trở xuống không dựng trước, chỉ giữ lại sau khi đóng. Tạo dáng vẫn dùng khung riêng.
- **Đổi đồ.** Dựng mô hình và vẽ nằm ở hai khung hình, shader mới biên dịch ở nền. Độ nét không còn tụt vì vài khung hình dài lúc tải đồ (`settle` trong `public/frame-budget.js`).
- **Việc làm lúc rảnh** (`public/render-idle.js`). Trên máy yếu, việc chuẩn bị trước có khi không bao giờ chạy vì trình duyệt luôn chỉ còn 2–3 mili giây. Nay chạy sau khoảng 0,65 giây chờ.
- **Âm thanh** được mở lúc rảnh trên Chromium, không đợi lần chạm đầu.
- **Nhân vật nhẹ hơn.** Đầu, lọn tóc và suối tóc có thêm bản `Mid` từ `scripts/sculpt.py` (chạy bằng gói Python `bpy`). Trong gương ở chế độ thường, trung vị 56 bộ từ 26.514 còn 15.562 tam giác. Ở sảnh từ 12.372 còn 9.108. Hình gần như không đổi.
- Đo bằng Chromium giả lập điện thoại, CPU chậm bốn lần, không tính thời gian GPU, trung vị 3 lượt. Mở tủ lần đầu: từ 311 còn 132 mili giây, chế độ nhẹ từ 240 còn 106. Đóng rồi mở lại: từ 266 còn 72 mili giây, chế độ nhẹ từ 161 còn 74.
- Đã thử chỉ tạo ô trang phục đang nhìn thấy, nhưng đo không nhanh hơn nên không đưa vào.
- Chưa đo trên điện thoại thật, chưa thử Safari.

## 22/12/2026 · Dựng sẵn Pet và nền đảo khi build game

[PR 15](https://github.com/BiTi1903/game-3-anh-em/pull/15)

- **Bước xuất model tự động** (`scripts/pack-models.mjs`, chạy trong `npm run build:github`). Dựng sẵn 864 dạng Pet ở xa (32 loài, đủ cấp và bậc) và 40 nền đảo (4 đảo, 5 cấp, 2 mức chi tiết) bằng chính code của game. Thêm Pet hay cấp mới thì lần build sau tự có. Tổng 17 MB trên máy chủ, mỗi lần vào đảo tải khoảng 150 đến 250 KB. Tệp không nằm trong repo.
- **Định dạng dùng chung** (`public/model-pack.js`, tải bằng `public/model-store.js`). Có khớp, vật liệu, xương nên trang phục dùng lại được. Mặt đảo giãn theo bề ngang màn hình nên tệp lưu hai đầu rồi trộn, vì vậy không dùng GLB.
- **Pet** (`public/pet-rest.js`, `public/pet-habitat.js`). Vào đảo là hiện bản nhẹ dựng sẵn. Khớp cử động dựng sau, lúc máy rảnh hoặc khi Pet được chạm. Pet có màu di truyền do Worker dựng. Thiếu tệp hoặc mất mạng thì game tự dựng như cũ sau tối đa 1,5 giây.
- **Nền đảo** (`public/pet-islands.js`). Phần cố định tách khỏi sóng, thuyền, cối xay và ngọc trai. Bắt đầu tải khi mở bản đồ và ngay lúc chạm vào đảo, không đợi 750 mili giây.
- Đo trên Chromium giả lập điện thoại, CPU chậm 4 lần, chạy xen kẽ với bản đang có trên `main`, 3 lượt: hình đầu tiên từ khoảng 180 còn 145 mili giây, hiện đủ 8 Pet và nền từ khoảng 890 còn 680, lần khựng dài nhất từ khoảng 175 còn 80.
- Chọn từng Pet không nhanh hơn. Chưa đo trên điện thoại thật. Bản chạy qua `server.mjs` và Cloudflare chưa có tệp dựng sẵn nên vẫn tự dựng.

## 22/12/2026 · Giảm số bản đồ của Bom Hoa, Đấu súng và Mê cung

[PR 14](https://github.com/BiTi1903/game-3-anh-em/pull/14)

- **Bom Hoa** từ 18 còn 6: Đảo Dừa, Hồ Băng, Rừng Trúc, Suối Kẹo, Núi Lửa, Vũ Trụ Tím. Bỏ ba thẻ nhóm vì sáu bản đồ vừa một trang.
- **Đấu súng** từ 8 còn 4: Đảo Bí Ẩn, Vườn Đào, Băng Trôi, Đêm Sao.
- **Mê cung** từ 12 còn 6: Rừng đom đóm, Trăng tím, Đêm cực quang, Đồi hổ phách, Ngõ hoa đào, Đảo lửa. Đua PvP vẫn có đường đi riêng theo mã phòng, chỉ lấy màu của một trong sáu vườn này.
- Danh sách bản đồ nằm ở `public/arena-config.js`. Mỗi bản đồ giữ số cũ (ví dụ Đêm Sao vẫn là số 6) vì phòng, bản lưu và máy chưa tải lại trang gọi bản đồ bằng số. Không dùng lại số của bản đồ đã bỏ.
- Chủ phòng dùng bản cũ mà chọn bản đồ đã bỏ thì máy chủ không mở trận và nhắc tải lại trang. Khách dùng bản mới gặp trận như vậy thì ở lại sảnh và thấy thông báo.
- Kỷ lục mê cung không bị xóa hay giảm. Bảng xếp hạng Mê cung (Ải) tính tối đa 6 ải, bằng ải thì xét tổng thời gian. Kỷ lục cũ có tính vườn đã bỏ thì giữ nguyên thời gian, cho đến khi người chơi qua số vườn còn lại nhiều bằng kỷ lục đó (tối đa sáu).
- Bố cục và cảnh của các bản đồ còn lại giống hệt bản trước. Đã chơi thử bằng Chromium ở 390 × 844, 844 × 390 và 320 × 568, gồm phòng có một máy bản cũ và một máy bản mới. Chưa thử trên điện thoại thật.

## 22/12/2026 · Giảm tải sảnh, phòng thử đồ, đảo và bể cá trên điện thoại

Đẩy trực tiếp lên `main` theo yêu cầu, không mở PR. Mốc đối chiếu là `00fbd70`.

- Tách cảnh nhân vật, mức chi tiết, ghép lưới, vật liệu, bảng chăm Pet, đồng hồ, chậu cây và nền nước thành mô-đun riêng. Sảnh dựng từng bạn cùng phòng qua nhiều khung hình. Gương giữ mức riêng để xem gần, chuẩn bị bộ đang mặc khi máy rảnh ở chế độ nhẹ và chuẩn bị shader trang sức trên WebGL.
- Tủ đồ nạp ảnh khi người chơi chạm, dùng chung yêu cầu và giới hạn bộ nhớ đệm ảnh. Worker tạo ảnh khi thiếu ô trong bảng ảnh và dựng trước lưới cá ở xa. Chỉ gửi dạng, loài, màu hiếm và hoa văn. Nếu thiếu Worker, game vẫn dựng được tại chỗ.
- 13 mẫu vải dùng KTX 1.1 chứa ETC2 sRGB có đủ 10 mức độ phân giải. Chỉ tải mẫu cần dùng khi WebGL hỗ trợ. WebP vẫn dùng được khi thiếu hỗ trợ hoặc tệp lỗi. Tạo lại các tệp trong `public/art/fabric` bằng `python3 scripts/pack-fabrics.py` với ImageMagick 7 và etcpak 0.9.15. Mỗi tệp khoảng 171 KiB.
- Bảng chăm đặt trên cao, hiện vòng tại điểm dẫn Pet, giữ vị trí, hướng và lệnh di chuyển khi chuyển độ chi tiết. Bảng nhận quà cập nhật ngay khi đủ hai ca và hiện tổng mảnh Ánh kim. Duy trì chế độ không có requestIdleCallback. Bỏ qua chậu chín chưa đổi, chia việc cập nhật đàn cá theo khung hình và tái sử dụng hạt cám. Không chỉnh kinh tế hoặc định dạng bản lưu.
- Cảnh bốn người mặc đồ cơ bản giảm từ 142.000 còn 30.000 tam giác ở chế độ chi tiết và từ 29.672 còn 24.752 ở chế độ nhẹ. Bốn bộ cầu kỳ trong mẫu đo còn 107.676 và 64.900 tam giác tương ứng. Còn khựng khi mở tủ và tải đảo lần đầu. Chromium giả lập CPU chậm ba lần mất khoảng 276 ms mở tủ ở lượt cuối, trung vị thử 10 món khoảng 112 ms.
- `node scripts/measure-map.mjs --full --cpu` đo cả lúc chạm và chỉ ghi nhận khung hình của đúng đối tượng. Kiểm tra với dữ liệu giả, màn dọc và ngang, có và không có callback chạy lúc rảnh. Đã đối chiếu màu ETC2 trên WebGL giả lập và thử lỗi tải mẫu. Chưa đo trên Android, iPhone hay GPU vật lý và chưa thử phòng trực tuyến có bốn máy thật. Không thay APK.

## 22/12/2026 · Giảm khựng hình ở Thời trang, Đảo Pet, nông trại và hồ cá

[PR 13](https://github.com/BiTi1903/game-3-anh-em/pull/13)

- **Ghép mô hình 3D** (`public/models.js`, `public/mesh-lod.js`, `public/pet-look.js`). Mỗi lần đổi đồ, chọn Pet hay cá, máy phải ghép lại mô hình ngay giữa lúc vẽ. Nay việc này nhanh hơn 2 đến 4 lần. Hình ra giống hệt bản cũ.
- **Mở ảnh lớn** (`public/picture.js`). Ảnh hoa văn, ảnh thu nhỏ trong tủ đồ, mặt cỏ Đảo Pet và nền hồ cá được giải nén ở luồng riêng, không chặn màn hình. Khi thêm ảnh lớn cần vẽ lên canvas hoặc mô hình 3D, dùng `picture()`.
- **Thời trang.** Chất liệu đá quý được chuẩn bị ngay khi mở tủ.
- **Sảnh.** Khi có màn hình khác che, sảnh chỉ kiểm tra 5 lần mỗi giây, không chạy 60 lần nữa.
- **Bóng mờ quanh nhân vật** ở Thời trang và sảnh đã bỏ, vì trình duyệt phải làm mờ lại cả khung mỗi hình. Bóng dưới chân vẫn còn.
- Đo bằng Chromium giả lập điện thoại yếu, so với bản trước. Thử 53 món đồ: lần khựng dài nhất từ 281 còn 93 mili giây, số lần khựng quá 50 mili giây từ 43 còn 19. Mở hồ cá: từ khoảng 210 còn khoảng 95 mili giây. Vào Đảo Pet: từ khoảng 250 còn khoảng 170 mili giây. Đổi thẻ và chọn ô trong nông trại, chọn từng Pet: gần như không đổi.
- Lần đầu mở Thời trang vẫn khựng khoảng 240 mili giây trên máy yếu giả lập.
- Chưa đo trên điện thoại thật.

## 22/12/2026 · Giữ khung hình ổn định ở Đảo Pet và bể cá

[PR 12](https://github.com/BiTi1903/game-3-anh-em/pull/12)

- **Độ nét tự động** (`public/frame-budget.js`). Trước đây game bỏ qua kiểu cứ 3–4 hình lại mất 1, hoặc cứ vài giây lại thử độ nét cao rồi tụt tiếp. Nay phát hiện cả hai, và mỗi lần thử thất bại thì chờ lâu hơn (15 giây, tối đa 5 phút) mới thử lại. Tối đa vẫn 60 hình mỗi giây. Máy yếu có thể thấy hình mờ hơn một chút. Sảnh, mê cung, đấu súng, bếp, máy ảnh dùng chung bộ này.
- **Đảo Pet.** Vật liệu của Pet được chuẩn bị lúc vào đảo, không đợi đến lần chạm đầu. Mô hình chi tiết dựng trước, đổi vào sau.
- **Bể cá.** Chọn hoặc cho cá khác ăn không còn dựng hai con cá ngay lúc chạm. Mỗi khung hình chỉ dựng một phần.
- **Sảnh.** Ba hòn đảo đứng yên khi có màn hình khác che lên.
- Đo bằng Chromium giả lập điện thoại 390 × 844. Máy yếu giả lập: Đảo Pet từ 47 lên 58 FPS, bể cá từ 47 lên 58 FPS. Lần chạm Pet đầu tiên, khi giả lập trình điều khiển biên dịch chậm 80 mili giây: từ khoảng 280 còn khoảng 40 mili giây.
- Chưa đo trên điện thoại thật. Màn hình 90 Hz vẫn chưa đều nhịp vì giữ tối đa 60 FPS.

## 22/12/2026 · Làm đẹp các map

[PR 11](https://github.com/BiTi1903/game-3-anh-em/pull/11)

- **Đảo Pet.** Dựng lại cả bốn đảo bằng khối tròn, mịn, cùng kiểu với Pet: cối xay, vỏ sò, nhà trên cây, đài thiên văn, cây cối, bờ cát, sóng, đảo nhỏ ngoài khơi. Bốn công trình tự xây cũng đổi theo. Phần dựng hình nằm ở `public/clay.js`.
- **Bản đồ Đảo Pet.** Nền trời mờ đổi thành mặt biển. Hình bốn đảo và năm tầng vườn được chụp từ chính mô hình mới. Khi sửa đảo, chạy lại `node scripts/island-atlas.mjs`.
- **Mê cung.** Tường cây có lá và hoa, lối đi lát đá, bầu trời có trăng, sao và cực quang, đèn hắt sáng lên tường. Bố cục, cổng ra và cách chơi giữ nguyên.
- **Bom Hoa.** 18 bản đồ có cảnh riêng quanh bàn, như dừa, tuyết, nấm, đèn lồng, núi lửa, hành tinh. Bàn chơi có viền đảo. Khối đá và bụi hoa có sáng tối.
- **Đấu súng.** Tám đấu trường có công trình riêng bên bờ, như cần cẩu, chùa, lều tuyết, nhà bánh, vòng quay, kim tự tháp. Màu nước theo từng nơi.
- **Bể cá.** Màn hình dọc nhìn thấy rạn san hô thay vì nền cát trống.
- Đã kiểm tra bằng Chromium giả lập ở 390 × 844, 844 × 390 và 1280 × 760. Khi không có GPU, mê cung giảm từ 60 còn khoảng 50 khung hình mỗi giây. Chưa kiểm tra trên điện thoại thật và chưa đo khi có nhiều người trong mê cung.

## 22/12/2026 · Làm đẹp lại 32 Pet

- Cả 32 Pet dùng chung một bộ mặt mới: mắt nhiều lớp có ánh sáng, miệng cười, má hồng, râu và ria cong mượt. Màu và dáng riêng của từng loài giữ nguyên.
- Bộ lông có bóng đổ theo màu của chính Pet nên trông tròn, mềm ở mọi mức đồ họa. Lông trắng không còn bị xám.
- Dựng lại các chi tiết xấu: bờm sư tử, ngà ma mút, tai mèo và cáo, gạc hươu, đảo trên lưng cá voi, bờm và cánh thiên mã, mai rùa, cánh cú và công, vây cá, râu rồng.
- Chuyển động mới: lấy đà trước khi nhảy, chạm đất thì nhún, thỉnh thoảng nhìn quanh. Khi được vuốt ve, Pet nhắm mắt cười, dụi đầu và thả tim.
- Trang Xem Pet và Sổ Pet phóng Pet to hơn. Ảnh đại diện nét gấp đôi, vẽ lại bằng `scripts/portrait-atlas.mjs`.
- Thẻ Pet trên đảo xếp lại: ảnh kèm phẩm, thanh kinh nghiệm, kỹ năng nằm riêng một dòng và không che món ăn.
- Mã mới: `public/pet-look.js` (mặt, lông) và `public/pet-motion.js` (nhịp cử động).
- Đã kiểm tra bằng Chromium giả lập điện thoại dọc, ngang và máy tính. Chưa thử trên Android hoặc iPhone thật và chưa đo FPS trên máy thật.

## 22/12/2026 · Sảnh mới với các hòn đảo nổi

- Nông trại, Đảo Pet và Nuôi cá thành ba hòn đảo 3D nổi quanh nhân vật, nhãn "chín", "Cho ăn", "Nở rồi" gắn trên đảo. Nhân vật đứng trên một hòn đảo riêng. Ảnh dựng từ `scripts/lobby_isles.py`.
- Thời trang, Kho súng, Nhiệm vụ, Xếp hạng, Cửa hàng và Máy ảnh gom vào một thanh ở dưới. Chọn trò là nút nổi nhất, Tạo phòng và Nhập mã phòng nhẹ hơn.
- Bố cục sảnh nằm trong một tệp `lobby-home.css`, bỏ các luật cũ chồng nhau ở 17 tệp CSS khác. Sửa lỗi nút Cửa hàng bị che trên điện thoại khi chơi trên máy.
- Tên và trạng thái đóng của Nông trại, Pet, Nuôi cá đặt từ trang quản trị vẫn hiện khi đảo đang có nhãn báo.
- Màn hình dọc hẹp hơn 360 px ẩn nút âm thanh ở sảnh, vẫn bật tắt được trong Cài đặt.
- Đã xem trên trình duyệt ở 10 cỡ màn hình từ 320×568 đến 1920×1080, phòng 1, 2 và 4 người. Chưa thử trên điện thoại thật và Safari.

## 22/12/2026 · Thêm skill làm giao diện cho Claude

[PR 8](https://github.com/BiTi1903/game-3-anh-em/pull/8). Chỉ thêm công cụ cho Claude trong `.claude/skills`, không đổi game.

- `emil-design-eng` và `choreograph` của Emil Kowalski ([emilkowalski/skills](https://github.com/emilkowalski/skills), commit 82d613b, MIT): chuyển động và độ mượt của nút, bảng, cửa sổ. `choreograph` đi kèm vì skill chính dẫn sang nó.
- `impeccable` 4.13.16 ([pbakaus/impeccable](https://github.com/pbakaus/impeccable), commit c65dbb6, Apache 2.0): review và chỉnh giao diện. Lần đầu dùng, skill tải bộ kiểm tra 0.1.51 từ GitHub và đối chiếu mã SHA-256.
- `frontend-design` của Anthropic ([anthropics/skills](https://github.com/anthropics/skills), commit c82f95b, Apache 2.0): định hướng thiết kế.
- `.impeccable/config.json` tắt gửi thống kê và tắt hook tự kiểm tra sau mỗi lần sửa.
- Chưa dùng các skill này để sửa màn hình nào. Không chạy test game vì không có tệp game nào đổi.

## 22/12/2026 · Gọn sảnh, Đảo Pet, Hạt giống và Nhiệm vụ bể cá

Đẩy trực tiếp lên `main`, không có pull request riêng.

- Cửa hàng và Thư viện cá cùng tra danh sách loài đã gặp. Ô bán cá chưa gặp chỉ hiện khóa, phẩm, giá và điều kiện. Khi đi từ Thư viện, ô tương ứng có viền vàng.
- Nhiệm vụ bể cá hiện tiến độ ngày, phần thưởng và trạng thái từng việc. Tách phần dựng giao diện kho cám khỏi danh sách nhiệm vụ.
- Hạt giống chia thành Đổi & nhận, Nơi kiếm và Cách dùng. Hiện nông sản thiếu, số lượt đổi, nguồn thưởng và số chậu có thể gieo. Màn hình ngang thấp dùng hai cột.
- Thời trang có 10 biểu tượng chỉnh mặt và 15 biểu tượng phụ kiện ngay dưới danh mục. Có thể vuốt hoặc bấm mũi tên.
- Sảnh dùng biểu tượng bong bóng thoại, căn lại logo và các nút để vàng và kim cương nằm gọn trong ô. Trên Đảo Pet, chuyển Toàn màn hình, Chat và Trợ giúp sang phải.
- Đã kiểm tra bằng Chromium giả lập kích thước điện thoại dọc, ngang và máy tính. Chưa kiểm tra trên Android hoặc iPhone thật. Giữ nguyên APK và dữ liệu người chơi.

## 22/12/2026 · Giảm tính toán lặp khi chơi

Đẩy trực tiếp lên `main`, không có pull request riêng. Tích hợp trên bản đã gộp PR 3–7.

- Đảo Pet, bể cá và bếp dùng bộ dựng hình CPU của game khi chọn đồ họa Thấp trên trình duyệt chỉ có WebGL phần mềm. Giữ WebGL khi có GPU. Tái sử dụng màu chiếu sáng của cảnh tĩnh khi xoay camera.
- Bếp chỉ so lại bố trí khi dữ liệu đổi. Vườn chỉ lưu vị trí để quay về từ bể cá. Pet nhận thưởng trong một lượt duyệt và dùng chung cách tính phẩm từ trứng.
- Đàn cá có lại nút Đến bữa và Hiếm. Danh sách Đến bữa cập nhật theo giờ máy chủ khi cá đến lượt ăn.
- Cập nhật kiểm tra giao diện, so ảnh có và không dùng bộ nhớ đệm, đối chiếu thưởng từng pet với nhận tất cả.
- Chưa đo trên Android và iPhone thật, chưa kiểm tra nhiệt độ khi chơi lâu hoặc tải phòng trực tuyến đông người.

## 22/12/2026 · Sửa các lỗi trong đợt review

Mã quà giữ nguyên. Chưa thử trên điện thoại thật.

**Lưu game** ([PR 3](https://github.com/BiTi1903/game-3-anh-em/pull/3), [PR 7](https://github.com/BiTi1903/game-3-anh-em/pull/7))
- Trang mở từ bản cũ hoặc điện thoại sai giờ không còn bị từ chối lưu.
- Vườn và bể cá chạy theo giờ máy chủ. Nhiệm vụ ngày đổi lúc 0 giờ Việt Nam.
- Hạn mức XP mỗi tài khoản: 3.000 lúc đầu, thêm 5 mỗi giây, tối đa 20.000.

**Đăng nhập và đấu súng** (PR 7)
- Tối đa 40 lần đoán sai mật khẩu mỗi giờ cho một tài khoản. Phiên 7 ngày tự gia hạn khi còn chơi.
- Khách chuyển ứng dụng không làm cả phòng đấu chậm lại. Mất kết nối lâu thì gọi máy chủ thưa hơn.

**Cơ chế chơi** ([PR 6](https://github.com/BiTi1903/game-3-anh-em/pull/6), PR 3)
- Mỗi đồng hồ tăng tốc chỉ dùng cho một việc, tối đa 10 lượt mỗi ngày.
- Cá đói không chết, chỉ đói lả và khỏe lại khi được cho ăn.
- Điểm vườn tính theo thời gian lớn của cây sau 6 chậu đầu.
- Thưởng ngọc của Pet tính đủ phần lẻ, thông báo giao hàng hiện đúng số sao, bể vượt giới hạn không còn hiện số chỗ âm.

**Đồ họa và trang phục** ([PR 4](https://github.com/BiTi1903/game-3-anh-em/pull/4))
- 8 bộ cao cấp đúng màu và hoa văn vải. iPhone không còn luôn bị đặt đồ họa Thấp.
- Sửa cánh, tà áo, băng đô, tóc sau gáy, mưa, cây và nhà trên đảo.

**Giao diện** ([PR 5](https://github.com/BiTi1903/game-3-anh-em/pull/5))
- Các nút dưới vườn không còn đè chữ. Tên bản đồ không còn thành "undefined".
- Nút Quay lại của trình duyệt đóng màn hình trên cùng thay vì thoát game.
- Sửa chữ và nút ở nuôi cá, sảnh và kho súng.

**Hiệu suất** (PR 7)
- Mở vườn tải 698 KB thay vì 1.024 KB, Đảo Pet 365 KB thay vì 768 KB.
- Gom code nhận quà bị lặp, bỏ `play-tips.js` không dùng.
