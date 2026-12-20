# Đảo Bí Ẩn 3.4.0 · Đánh giá Map và Pet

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
