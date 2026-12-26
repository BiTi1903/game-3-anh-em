# Trạng thái hiện tại

Trang này chỉ ghi việc đang làm, lỗi còn lại và quyết định đang chờ, giữ dưới 100 dòng. Việc đã xong nằm ở [NHAT-KY.md](NHAT-KY.md).

Đối chiếu tới commit `fe7a476`.

## Đang chạy

- Quản trị có mốc khôi phục từng hồ sơ và mục Thư & thông báo. Thư toàn máy chủ hiển thị cả với tài khoản mới cho tới khi thu hồi. Hướng dẫn trong README.
- Trang và API phát hành tự động mỗi lần `main` đổi. Gộp hai pull request sát nhau làm bản đang phát hành dừng giữa chừng, nên chờ bản trước xong rồi mới gộp tiếp.
- APK chỉ mở trang web, không phải build lại khi sửa game.
- Cửa hàng nạp tiền có sẵn nhưng chỉ hiện khi chủ game bấm **Mở bán** trong admin.

## Đang làm

| Việc | Đụng tới | Lưu ý |
| --- | --- | --- |
| Tách các tệp lớn, giữ nguyên cách chơi và bản lưu | còn `models.js`, `nest.js`. `island.js`, `pet-farm.js`, `pet-habitat.js`, `farm.js`, `fish.js` đã tách xong | tránh sửa lớn các tệp này ở nhánh khác |

## Lỗi và giới hạn đã biết

- Máy ảo dựng nhà Tổ Ấm vẫn có khung dài 93 đến 140 ms.
- Tổ Ấm mất khoảng 4 giây để vào trên máy giả lập chậm 4 lần, có màn tải che.
- Tệp còn quá lớn, khó đọc và khó sửa: `nest.js`, `models.js`. Đang tách, xem bảng trên.
- Nhiều tệp CSS đè nhau theo thứ tự nạp, xem [interface.md](docs/modules/interface.md).

## Chưa kiểm tra

Những điều này không kiểm tra được trong máy ảo, nên đừng ghi là đã chạy tốt:

- Điện thoại thật, nhất là Safari và iPhone; bản APK mới.
- Trận nhiều người bằng nhiều máy thật, thoại trong phòng.
- Âm thanh và nhạc sảnh nghe bằng tai.
- Thanh toán SePay bằng tiền thật.
- Độ khó Vườn Hộ Vệ với người chơi thật, hiện mới đo bằng máy chơi thử.

## Chờ chủ game quyết định

- Gộp bớt nút ở sảnh.
- Đổi chi phí EXP cấp 14 đến 16.
- Ảnh kỷ niệm nhà Pet.

Đã quyết: hướng dẫn Tổ Ấm giữ đủ các bước, không rút ngắn. Trời, giờ và mùa trong Tổ Ấm người chơi không chỉnh được.

## Đợt gần nhất

- Tổ Ấm: 59 món đặc biệt mua bằng vàng hoặc kim cương, chạm vào là hoạt động, sao lấp lánh, đặt tự do.
- Tổ Ấm: mặt trời, trăng sao, đom đóm và nét riêng của bốn mùa, Góc bốn mùa nhặt mỗi ngày, hướng dẫn mới năm chặng có hình.
- Tổ Ấm: người và Pet hết bị đen, trời tự đổi, hai góc camera, nhà bên cạnh theo nút xem.
- PR 69: giao diện mới cho bản đồ và chọn đội Vườn Hộ Vệ, không đổi luật.
- PR 70: mục tiêu ở sảnh dẫn thẳng tới chỗ làm, đảo Tổ Ấm rộng hơn, sửa lỗi theo hai báo cáo rà soát.
- PR 71: nhạc sảnh riêng, bỏ tiếng sóng, thời tiết Tổ Ấm chỉ nghe trong Tổ Ấm.
