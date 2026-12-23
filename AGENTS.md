# 3 Anh Em

Dùng nhánh main mới nhất của BiTi1903/game-3-anh-em, Node.js 24 và npm ci --ignore-scripts. Đọc production.json để biết tên Worker, D1 và URL. npm run dev chạy SQLite riêng. Không lấy dữ liệu thật để thử. Không đưa token vào máy AI hay kho Git.

Mỗi lần sửa game, ghi vào đầu `NHAT-KY.md`: ngày, pull request, sửa gì và điều chưa kiểm tra.

Mọi con số ảnh hưởng cách chơi (giá, thời gian, điểm, mốc mở, thưởng, tỉ lệ) phải sửa được trong trang admin. Khai báo bằng `numbers()` hoặc `table()` của `public/numbers.js` ngay chỗ đặt số, đọc số lúc dùng chứ không sao chép vào hằng số, và dùng `derive()` cho giá trị hay câu chữ tính từ số. Tệp mới có số thì thêm vào danh sách import trong `worker/numbers.js`. Không đổi mã nhóm hoặc thứ tự hàng đã có, vì số admin đã sửa lưu theo mã đó.

Sau mỗi đợt sửa theo yêu cầu của chủ dự án, chạy `npm run lint`, `npm run build:github` và chỉ những tệp test liên quan đến phần sửa. Chủ dự án muốn chạy khoảng một nửa số test để tiết kiệm token. Không xóa test, vì Chibi release vẫn chạy đủ `npm run verify` trước khi phát hành. Khi thành công, commit phần sửa và push lên `main` của `BiTi1903/game-3-anh-em`. Kiểm tra lại mã commit trên GitHub. Dùng GitHub connector khi không có checkout được xác thực. Không force push. Nếu nhánh đã thay đổi, hợp nhất thay đổi của chủ dự án trước khi đẩy.

Không đưa khóa ký, file chứa mật khẩu, tài khoản mẫu của phiên kiểm thử hoặc cơ sở dữ liệu cục bộ vào kho. Khi đổi game, kiểm tra giao diện ở cả chiều ngang và dọc. Chỉ thay APK nếu đã build và xác minh chữ ký thành công.

Sau khi push, kiểm tra cả ba bước check, backend và pages của Chibi release. GitHub Actions tự phát hành Worker và GitHub Pages. Nếu thiếu quyền hoặc có lỗi, báo rõ phần chưa phát hành. Giữ nguyên D1, tên miền và chibi-storage.json qua các lần cập nhật. Không xóa, đổi hoặc nhập lại kho dữ liệu khi đổi tài khoản AI. Hướng dẫn kết nối một lần nằm ở README.
