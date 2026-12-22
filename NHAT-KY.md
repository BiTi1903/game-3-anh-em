# Nhật ký thay đổi

Mỗi lần sửa game thêm một mục mới lên đầu: ngày, pull request, sửa gì và điều chưa kiểm tra.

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
