# Trạng thái hiện tại

Trang này chỉ ghi việc đang làm, lỗi còn lại và quyết định đang chờ, giữ dưới 100 dòng. Việc đã xong nằm ở [NHAT-KY.md](NHAT-KY.md).

Đối chiếu tới commit `b3ec539`.

## Đang chạy
- Tổ Ấm hiện cấp nhà cần có trên thẻ thang ở **Trang trí → Cầu thang** và **Phòng khách**. Nhà cấp 3 đặt ở T1 lên T2, cấp 4 đặt ở T2 lên sân thượng, cấp 6 có phòng ở T3, cấp 9 có T4.
- Khi dạo chơi ở góc Tổng quát, nút T1, T2, T3 chỉ đổi tầng đang xem cho nhà mình và các nhà bên, nhân vật đứng yên. Nhà thấp hơn hiện tầng cao nhất của mình. Đã bỏ nút **Xem tầng** riêng.
- Tổ Ấm có **Thêm → Chụp ảnh → Ngắm trời**, cá đuối, sứa, tinh vân và dải thú sáng rõ cả trong sương, hiện một phút rồi nghỉ năm phút. Đã bỏ các đảo trang trí xa.
- Khi chủ nhà lưu, khách ở đó và nhà bên nhận bản mới cả khi điểm không đổi. Còi và tiếng khởi động xe truyền một lần cho người ở gần.
- Tổ Ấm báo khi nhà lên cấp được (bảng tên, cửa sổ, dấu ở sảnh), nâng xong liệt kê những gì vừa mở và dẫn tới chỗ dùng. Đồ của cấp hiện tại giữ chữ Mới tới khi mua hoặc lên cấp nữa.
- Tổ Ấm giữ mẫu từng món khi cất kho, cho đổi màu trong Thêm và tách công tắc đèn khỏi thao tác chính. Xe dùng ở tầng trệt. Khi tranh ghế lái, máy chủ có thể xếp người đến sau sang ghế phụ.
- Vườn tưới từng chậu hoặc vuốt ngang. Admin có lịch sử giao dịch tự động và bộ lọc Cần xem.
- Đo hình bằng `node scripts/measure-map.mjs --cpu` trên dữ liệu thử. Không chạy cùng lúc với lint hoặc build nếu cần so sánh.
- Tổ Ấm thêm định vị, thu nhỏ đến các nhà đang thấy, tự căn đồ khi trang trí, chia chỗ theo từng món, hiệu ứng Tele và hai bộ Kho báu. Khi qua cầu, khách đi cùng xuống xe ở nhà hiện tại.
- Tổ Ấm có ba góc nhìn. Chat giữ nguyên camera. Đổi công cụ giữ giờ và thời tiết. Bạn bè có Tele và cửa hàng hiệu ứng. Xe của mình có thể sang nhà bên qua cầu ghép từ hai nửa do từng chủ nhà chọn, xe của chủ nhà thì ở lại nhà họ.
- Tổ Ấm chỉ có một Pet đang trang bị đi theo. Tháo Pet hoặc cho nghỉ thì đi một mình. Mặt trời, trăng và cầu vồng theo vị trí trong cảnh 3D.
- Admin chọn người nhận trong danh sách hoặc tìm theo tên, tài khoản, mã hồ sơ. Khi sảnh báo tin mới, game cập nhật ngay dải chữ và chấm đỏ. Phong bì chỉ đếm thư chưa đọc. Thông báo chỉ chạy ngang, không bấm mở, trên mọi màn hình sau đăng nhập. Chỉ người đang online lúc gửi thấy, chạy một lần, vào lại không nhận. Hai loại dùng chung lịch sử gửi để admin có thể thu hồi.
- Quản trị có mốc khôi phục từng hồ sơ và mục Thư & thông báo. Thư toàn máy chủ hiển thị cả với tài khoản mới cho tới khi thu hồi. Hướng dẫn trong README.
- Trang và API phát hành tự động mỗi lần `main` đổi. Gộp hai pull request sát nhau làm bản đang phát hành dừng giữa chừng, nên chờ bản trước xong rồi mới gộp tiếp. APK chỉ mở trang web, không phải build lại khi sửa game.
- Cửa hàng nạp tiền có sẵn nhưng chỉ hiện khi chủ game bấm **Mở bán** trong admin.

## Đang làm
- App Android chuyển hẳn sang giao diện gốc của Unity và dựng lại toàn bộ 3D theo yêu cầu chủ game 01/01/2027. Bản web giữ nguyên. Giao diện ở PR 209 (Loading, Sảnh và các cửa sổ, Đăng nhập, Tạo nhân vật, Thời trang, Tổ Ấm), 3D ở PR 210 (sảnh, nhân vật) và 211 (đàn thú). Bản thử ghép #208 (9fca658), #209 (1112994), #210 (6141abf) và #211 (58e8a5c). #209 và #211 đều chứa #210. Giữ cả nhóm ui và dan-thu trong unity/tools/look.mjs. Còn lại: ba đảo, Sảnh Danh Vọng, chụp ảnh. Chờ chủ game đồng ý gộp. Xem "Giao diện do Unity dựng" trong `unity/THIET-KE.md`.
- App Android bằng Unity (PR 188 đến 195): không còn trang web bên trong, luật chơi dùng chung tệp với bản web. Đã có đăng nhập, sảnh, Thời trang, Tổ Ấm, ba đảo, Sảnh Danh Vọng, chụp ảnh. Không có phần trò chơi, chưa có nói chuyện bằng giọng. Chủ game thử PR 192: đỡ khựng nhiều, thử PR 193: Tele hết khựng, còn khựng lúc hút lên thả xuống và khi thú ngân hà, cá heo chạy qua, đã sửa và vẽ lại cá heo ở PR 195, chờ thử lại. Bản cài lấy ở workflow **Unity app**. Chờ khóa 3.5.3 trong GitHub Secrets để ký cố định. Xem `unity/THIET-KE.md`.
- Google Play: chủ game đã có tệp 3.5.3 (mã 14) ở thử nghiệm nội bộ, bản này chưa ẩn Tiến lên và cửa hàng nạp. Chờ chủ game: khóa của tệp 3.5.3 trong GitHub Secrets, 12 người thử, hỏi giấy phép game.
- Cần thử hai máy chơi cùng lúc trên mạng di động, đặc biệt là hành khách và việc nhường ghế. Màn Android mới cần ký bằng khóa gốc trước khi thay APK 3.5.1.

## Lỗi và giới hạn đã biết

- Bài test Tổ Ấm "A new owner picks a home" trượt vào hôm món theo mùa nằm ngay lối đi, đếm 1/5 thay vì 0/5.
- Bài test Tổ Ấm "Nothing lies over a button" ở 568 x 320 và 360 x 780 có lúc trượt vì lời mời ngắm thú che cây đàn, tùy giờ chạy. "A cosy home grows" cũng có lúc trượt sẵn trên `main` vì cửa sổ mời lên cấp hiện đúng lúc bấm.
- Bài test Tổ Ấm "The hearts on a card are the hearts the home wins" trượt sẵn trên `main` (beanbag).
- Bài test Tổ Ấm "Night covers the whole photo" trượt sẵn trên `main` (ảnh tải về chưa lớn gấp đôi khung vẽ).
- Máy có tối đa 2 GB RAM: ba mái lớn nhất ở nhà cấp 15 vẫn phải dựng lại khi xem lại, vì bộ nhớ đệm mái giữ ở 24 MB.
- Máy ảo dựng nhà Tổ Ấm vẫn có khung dài 93 đến 140 ms.
- Tổ Ấm mất khoảng 4 giây để vào trên máy giả lập chậm 4 lần, có màn tải che.
- Nhiều tệp CSS đè nhau theo thứ tự nạp, xem [interface.md](docs/modules/interface.md).

## Chưa kiểm tra

Những điều này không kiểm tra được trong máy ảo, nên đừng ghi là đã chạy tốt:

- Mở Thời trang lần đầu ở chế độ nét cao trên điện thoại thật, mới đo bằng GPU giả lập.
- Bàn phím điện thoại thật khi đặt lại mật khẩu và khi nhắn tin trong trận nằm ngang.
- Điện thoại thật, nhất là Safari và iPhone. Cài cập nhật APK từ 3.5.0 lên 3.5.1 trên Android thật.
- Thấy nhau trong Tổ Ấm trên điện thoại thật và mạng di động.
- Trận nhiều người bằng nhiều máy thật, thoại trong phòng.
- Âm thanh và nhạc sảnh nghe bằng tai, nhất là tiếng nền ngẫu nhiên mới và tiếng rồng, cá voi.
- Thanh toán SePay bằng tiền thật.
- Sảnh Danh Vọng với số người chơi thật: tốc độ tính bảng và độ mượt trên máy yếu.
- Độ khó Vườn Hộ Vệ với người chơi thật, hiện mới đo bằng máy chơi thử.

## Chờ chủ game quyết định

- Gộp bớt nút ở sảnh.
- Đổi chi phí EXP cấp 14 đến 16.
- Ảnh kỷ niệm nhà Pet.

Đã quyết: hướng dẫn Tổ Ấm giữ đủ các bước, không rút ngắn. Trời, giờ và mùa trong Tổ Ấm người chơi không chỉnh được.

## Đợt gần nhất
- App Unity, PR 210 và 211. Sảnh 3D, tóc, mặt, quần áo, đàn thú có xương và rồng vàng dùng chung bản dựng. Còn phòng thử đồ, Tổ Ấm và ba đảo. Chưa xác minh trên điện thoại thật.
- Giao diện giữ bố cục mới và trở lại màu tím Dải ngân hà mặc định.
- Đã tích hợp #205, #206, #207. App giữ giao diện Skia. Cần kiểm tra trực tiếp trên Android, chưa dựng lại toàn bộ 546 món đồ.
- Tổ Ấm giai đoạn 1B, kiểm lại và sửa tiếp: xem lại mái đã chọn nhanh như trước khi có 1B và nhanh gấp đôi bản 1B đầu, mái được dựng trước theo thẻ đang thấy, dời nhà hết bị đổi sang mái khác, **Tất cả loại đồ** chỉ tải một ảnh nhỏ. Số đo trong NHAT-KY. Chưa đo trên Android thật, trong app Unity và trên máy có card đồ họa.
- Tổ Ấm chặn chạm đúp ở mẫu sân trả vàng và nhà, tách khóa theo gói tiệc và Tele. Kho đồ tra nhóm theo phong cách, cập nhật dấu Mới theo quyền sở hữu. Chưa đo APK trên Android thật.
- Giao diện toàn game (`moonlit.css`, `nest-taps.js`, `doll.js`, `farm-taps.js`, `fish-taps.js`): thống nhất nút bấm có chiều sâu/gờ nổi, nhấn thu `scale: 0.97` đàn hồi 70/110 ms, trượt mềm cửa sổ 180 ms và tự tắt hiệu ứng trên máy yếu. Chưa thử trên Android thật và chưa build APK mới.
- Tổ Ấm: chặn rò rỉ bộ nhớ & event listener khi ra/vào Tổ Ấm (`nest.js`, `nest-scene.js`, `nest-loading.js` — rò rỉ listener từ +37/vòng về 0/vòng, mức tăng heap sau GC giảm 85%), đã kiểm tra nhà đầy 223 món và chế độ không WebGL đều 0 lỗi. Chưa đo trên điện thoại Android thật, nhiều người chơi thật và phiên 30–60 phút.
- Tổ Ấm: tối ưu hiệu suất theo bàn giao `cbd18e0` (nhanh hơn rõ rệt khi Xem thử Long Cung, Chụp ảnh, Hủy thử màu tường, Đổi tầng, Mái vảy rồng và Thiên Cung CPU 3×), dịu chói Thiên Cung, tăng tương phản mái ngân hà cấp 10, viền khung kính rõ hơn, đẩy thông báo lên vùng trống trên cùng và hạ chi tiết sớm ở khoảng cách xa cho 57 món nhiều tam giác. Chưa đo trên điện thoại Android thật, nhà đông người và phiên 30–60 phút.
- Đảo Mây trong app Unity là cảnh 3D thật, bản web giữ vườn cũ (PR 202). Chưa thử trên điện thoại thật. Nhánh `claude/project-thread-flvq5y` sửa chậu Suối Băng, camera ngắm thú và phản chiếu sàn Tổ Ấm, chưa gộp. Vệt đen dưới cá heo chưa tái hiện được, chờ ảnh chụp màn hình.
- Tổ Ấm trong app Unity: model riêng dựng lại, lớp hiệu ứng riêng (PR 200) nay tắt khi nhìn xa và tự giảm khi máy đuối. Chưa đo trên điện thoại thật.
- Tổ Ấm: sửa theo báo cáo sau PR 197 và 199, nút bấm nhanh hơn trên máy không có card đồ họa, kệ đồ nối dần, diềm mái sáng, sàn dịu khi nhìn xa. Đảo San Hô hết để lại phần dựng dở (PR 204). Chưa thử trên điện thoại thật.
- Đảo Pet: dựng lại nhà, cây, núi, thác của bốn đảo ở cả năm cấp, thêm bóng nắng thật, biển động, cây cỏ theo gió, mỗi đảo một không khí riêng (PR 196). Chưa đo FPS trên điện thoại thật. Còn Đảo Mây chưa vẽ lại.
- Đảo San Hô: đáy biển 3D cho năm vùng, nắng khúc xạ, cá có vảy óng và vây xuyên sáng, tám món trang trí mới, cả bản web và app (PR 198). Bản nhẹ hơn, đậm màu hơn ở PR 201, chờ chủ game duyệt. Chưa đo FPS trên điện thoại thật.
- Tổ Ấm: vẽ lại tinh vân, hành tinh, 16 món Liên Hoa Lưu Ly và Đền Tinh Tú, mái Hoàng cung, ánh vàng và pha lê, đồ ở xa bớt tam giác (PR 197). Chưa thử trên điện thoại thật.
- Đăng nhập, tạo nhân vật, sảnh và Thời trang vẽ lại theo tông tím vàng, cảnh dựng bằng Blender, cả bản web và app (PR 194). Mẫu quần áo chưa vẽ lại. Chưa thử trên điện thoại thật.
- Báo cáo và chặn người chơi, mục Báo cáo trong admin, bản Google Play nhắm Android 16 không có Tiến lên và cửa hàng nạp (PR 186). Chưa thử trên điện thoại thật.
- Tổ Ấm: sửa theo báo cáo hiệu suất, góc Tổng quát đứng yên nhẹ hơn khoảng bốn lần trên máy không có card đồ họa, ngắm thú và Ngắm trời giữ 20 khung mỗi giây, thú xa nhẹ hơn trên card đồ họa (PR 184). Chưa thử trên điện thoại thật.
- Tổ Ấm: sửa theo báo cáo đồ họa 30/12, chủ yếu cho máy không có card đồ họa: ảnh chụp đêm, mưa trong phòng, bật tắt đèn, thú bay, bóng đồ (PR 183). Chưa thử trên điện thoại thật.
- Tổ Ấm: mười hai chòm sao nằm thật trong không gian quanh đảo, chạm vào hoặc bấm **Thêm → Ngắm chòm sao** để camera tới xem (PR 185). Chưa thử trên điện thoại thật.
- Tổ Ấm: đảo nằm giữa vũ trụ cả ngày lẫn đêm, bỏ ruộng và núi bên dưới, camera ra xa hơn quanh hai đảo vườn (PR 178). Chưa thử trên điện thoại thật.
- Tổ Ấm: nút **Thăm nhà**, **Mời kế bên**, tối đa bốn hàng xóm nối cầu, hủy được từ hai phía (PR 176). Chưa thử trên điện thoại thật và hai máy thật.
- Tổ Ấm: xe hết bị nhân đôi khi có bạn, xe đang chạy hiện đúng số sao, xe đi vắng thì chỗ đậu trống, Pet nghỉ thì bạn thấy ngay (PR 177). Chưa thử bằng hai điện thoại thật.
- Tổ Ấm: cá voi dáng tròn, mắt to, thêm đàn cá heo hồng ngân hà, cá đuối bơi nhanh gần gấp đôi (PR 174). Hươu, kỳ lân, cáo, sư tử, cá đuối giữ hình cũ theo ý chủ game (PR 179). Camera ngắm thú hết giật, cá heo hết mờ (PR 182). Chưa thử trên điện thoại thật.
- Tổ Ấm: vẽ gộp kính, dời nhà và xem thử mẫu nhà nhanh hơn, màu đậm hơn, mái sàn tường nổi khối, tháp sáng đều ban đêm, sửa sáu lỗi hình (PR 172). Chưa đo trên máy có card đồ họa và điện thoại thật. Kéo **Dời cả nhà** cũng chưa thử trên điện thoại thật.
- Tổ Ấm: cá đuối, sứa, cực quang không vẽ khi nằm ngoài khung hình, ngày tuyết rõ hơn, đèn chùm hết che đầu nhân vật (PR 171). Chưa thử trên điện thoại thật.
- Tổ Ấm: dựng lại rồng bay ban ngày với vảy xếp lớp, bờm bay theo gió, móng giữ ngọc (PR 168). Chưa thử trên điện thoại thật.
- Tổ Ấm: đi ra và đặt đồ lên hai đảo vườn trước cổng, đồ đi theo đảo khi lên cấp (PR 163). Chưa thử trên điện thoại thật.
- Tổ Ấm: tự xây lối đi ra cổng (PR 162), nay 26 kiểu có viền và đồ nhỏ hai bên, tính vàng theo ô 1 x 1 m, xem trước rồi mới trả (PR 166). Giá và mốc cấp nhà là số tạm. Chưa thử trên điện thoại thật.
- Tổ Ấm: máy không có GPU vẽ nhanh hơn khoảng 30%, vào nhà dựng từng bước, cầm và đặt đồ hết tính lại cả sân, hình giữ nguyên (PR 159). Xem mái, Chọn mái nhanh khoảng gấp đôi, nút hiện trước cảnh 3D (PR 161). Mọi nút phản hồi trước, Xem thử nhà và Hoàn tác nhanh hơn, tám mẫu sàn gỗ, ốp gỗ, mây, ngân hà về đúng hình cũ (PR 169). Bốn món sân vườn lớn, đổi màu mái, hoàn tác, rời phòng khách, Tab Sàn, Nhân bản nhanh hơn, xoay nhà và vào nhà chưa nhanh hơn (PR 170). Chưa thử trên điện thoại thật.
- Ba mức đồ họa Thấp 30, Vừa 60, Cao 90 FPS, tự chọn theo máy, chỉnh riêng bóng đổ và khử răng cưa (PR 160). Chưa thử trên điện thoại thật và màn hình trên 60 Hz.
- Tổ Ấm: camera xem trọn nhà không cắt đỉnh mái, mỗi kiểu nhà có hai khoảnh vườn riêng trước đảo (PR 157). Sàn Long Cung màu ngọc trai, sàn Phượng Hoàng bớt hoa văn, vách và mái pha lê khác màu, nắng bớt gắt, trời mưa bớt xám (PR 156). Lối đi, cỏ hoa, rào và cổng lớn theo cấp nhà, mười mẫu trong **Thêm → Sân vườn** (PR 152). Chưa thử trên điện thoại thật.
- Tổ Ấm: phòng có bóng chân đồ và ánh cửa sổ, mười món đồ nhỏ mới, cân màu mười mẫu nhà (PR 153). Hết đứng hình khi vừa vào mà có nhà bạn bên cạnh (PR 158). Giá món mới là số tạm. Chưa thử trên điện thoại thật.
- Mỗi lúc chỉ một tab chơi được, tab mở sau hỏi rồi mới chuyển (PR 148). Chưa thử trên Safari và điện thoại thật.
- Đầu game có Lộ trình mở khóa, Tổ Ấm ở trên cùng, mục chưa đủ cấp có ổ khóa. Phim mở đầu tạm ẩn (PR 149). Chưa thử trên điện thoại thật.
- Tổ Ấm: Tele hút lên thả xuống không màn tải, ba bộ Tele thần thoại, cổng không gian đứng yên (PR 145). Bảng Tele một kiểu thẻ, màu tên là phẩm chất (PR 155). Luồng sáng rơi thẳng (PR 164), camera và cả 16 bộ nhìn thẳng từ trên xuống (PR 167). Chưa thử trên điện thoại thật.
- [Sảnh Danh Vọng](docs/modules/fame.md) có bốn bảng riêng của ba đảo và Tổ Ấm. Chưa mở nạp nên để trống vị trí VIP, chưa hiển thị bảng VIP.
