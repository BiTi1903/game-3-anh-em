# 3 Anh Em

Tệp này là quy tắc bắt buộc, đọc ở đầu mỗi phiên. Claude Code tự nạp tệp này cùng CODEMAP.md và CURRENT.md qua CLAUDE.md, thấy rồi thì không mở lại. Công cụ khác tự đọc ba tệp đó.

## Quy tắc của dự án

Dùng nhánh main mới nhất của BiTi1903/game-3-anh-em, Node.js 24 và npm ci --ignore-scripts. Đọc production.json để biết tên Worker, D1 và URL. npm run dev chạy SQLite riêng. Không lấy dữ liệu thật để thử. Không đưa token vào máy AI hay kho Git.

Mỗi lần sửa game, ghi vào đầu `NHAT-KY.md`: ngày, pull request, sửa gì và điều chưa kiểm tra.

Mọi con số ảnh hưởng cách chơi (giá, thời gian, điểm, mốc mở, thưởng, tỉ lệ) phải sửa được trong trang admin. Khai báo bằng `numbers()` hoặc `table()` của `public/numbers.js` ngay chỗ đặt số, đọc số lúc dùng chứ không sao chép vào hằng số, và dùng `derive()` cho giá trị hay câu chữ tính từ số. Tệp mới có số thì thêm vào danh sách import trong `worker/numbers.js`. Không đổi mã nhóm hoặc thứ tự hàng đã có, vì số admin đã sửa lưu theo mã đó.

Sau mỗi đợt sửa theo yêu cầu của chủ dự án, chạy `npm run lint`, `npm run build:github` và chỉ những tệp test liên quan đến phần sửa. Chủ dự án muốn chạy khoảng một nửa số test để tiết kiệm token. Không xóa test, vì Chibi release vẫn chạy đủ `npm run verify` trước khi phát hành. Khi thành công, commit phần sửa và push lên `main` của `BiTi1903/game-3-anh-em`. Kiểm tra lại mã commit trên GitHub. Dùng GitHub connector khi không có checkout được xác thực. Không force push. Nếu nhánh đã thay đổi, hợp nhất thay đổi của chủ dự án trước khi đẩy.

Không đưa khóa ký, file chứa mật khẩu, tài khoản mẫu của phiên kiểm thử hoặc cơ sở dữ liệu cục bộ vào kho. Khi đổi game, kiểm tra giao diện ở cả chiều ngang và dọc. Chỉ thay APK nếu đã build và xác minh chữ ký thành công.

Sau khi push, kiểm tra cả ba bước check, backend và pages của Chibi release. GitHub Actions tự phát hành Worker và GitHub Pages. Nếu thiếu quyền hoặc có lỗi, báo rõ phần chưa phát hành. Giữ nguyên D1, tên miền và chibi-storage.json qua các lần cập nhật. Không xóa, đổi hoặc nhập lại kho dữ liệu khi đổi tài khoản AI. Hướng dẫn kết nối một lần nằm ở README.

## Tiết kiệm token

- Đầu phiên chỉ đọc AGENTS.md, CODEMAP.md và CURRENT.md.
- Chỉ đọc tài liệu module liên quan đến yêu cầu.
- Không đọc toàn bộ source nếu không cần thiết.
- Ưu tiên tìm tên hàm và đọc đoạn code liên quan.
- Chỉ xem git diff và lịch sử thay đổi cần thiết.
- Không đọc toàn bộ nhật ký, file build, thư viện,
  dữ liệu model hoặc tài nguyên tự sinh.
- Chỉ chạy kiểm thử liên quan đến phần sửa.
- Chỉ xuất log lỗi và kết quả tổng hợp.
- Kết thúc công việc phải cập nhật tài liệu liên quan.
- Khi tài liệu khác với code, ưu tiên kiểm tra code.

Tiết kiệm nghĩa là không đọc lại phần không liên quan, **không phải giới hạn phạm vi đọc**. Khi cần để làm đúng thì đọc thêm bao nhiêu cũng được, kể cả cả tệp hay cả module khác. Không cách nào bảo đảm tuyệt đối không bỏ sót, nên luôn dùng cả ba:

1. **Tài liệu**: CODEMAP.md chỉ ra module, trang trong `docs/modules/` chỉ ra tệp và những chỗ dễ sai.
2. **Tìm phụ thuộc** trước khi đổi hàm, dữ liệu hay lớp CSS dùng chung: `npm run docs -- uses public/farm.js` cho biết tệp nào dùng nó và bài test gần nhất. Sau đó `git grep -n tênHàm` để thấy từng chỗ gọi. Tên trong chuỗi như `data-act`, `data-farm`, lớp CSS và lời gọi API chỉ `git grep` mới thấy.
3. **Kiểm thử** phần vừa sửa và những phần dùng nó.

Những tệp dài, chỉ tìm rồi đọc đúng mục: README.md, NHAT-KY.md, REVIEW-MAP-PET.md, AUDIO.md. Không mở `public/three.module.js`, `public/*.bundle.js`, `public/reef-data.js`, `public/art/`, `dist/`, `node_modules/`, `package-lock.json`.

## Giữ tài liệu khớp với code

Mỗi lần sửa game, trước khi commit:

1. `npm run lint` tự chạy `npm run docs`: thêm tệp mới, bỏ tệp đã xóa, theo tệp đổi tên và viết lại CODEMAP.md. Tệp mới hiện chữ "(mới, chưa mô tả)", hãy thay bằng một câu nói tệp làm gì. Nếu tệp nằm nhầm trang, chuyển dòng đó sang trang đúng.
2. Đổi luồng chính, dữ liệu, luật hay chỗ dễ sai thì sửa trang trong `docs/modules/`. Thêm tính năng mới thì thêm một trang theo mẫu các trang đang có. Đổi cách các phần nối với nhau thì sửa ARCHITECTURE.md.
3. Sửa CURRENT.md: thêm việc đang làm, lỗi còn lại, quyết định đang chờ, và xóa mục đã xong. Giữ dưới 100 dòng, chi tiết để trong NHAT-KY.md.
4. Trang nào đã đối chiếu với code thì ghi mã commit sau khi commit phần code: `npm run docs -- stamp farm CURRENT`. `npm run docs -- check` cho biết trang nào có code mới hơn mã đã ghi. Khi đó xem `git diff <mã cũ> -- <tệp>`, không cần đọc lại cả module.

Gộp nhánh mà xung đột ở bảng tệp hoặc CODEMAP.md thì giữ các dòng của cả hai bên rồi chạy `npm run docs`.

Xong một đợt sửa lớn thì cập nhật tài liệu và mở đoạn chat mới, thay vì kéo dài đoạn chat cũ.
