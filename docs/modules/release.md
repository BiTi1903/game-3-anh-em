# Build, máy chủ cục bộ và phát hành

Lệnh chạy, bản build, cơ sở dữ liệu, GitHub Actions, script vẽ ảnh và bản đồ mã nguồn.

Đối chiếu tới commit `99e2186`.

Worker và máy chủ cục bộ dùng cùng hai gói do `scripts/pack-admin.mjs` tạo cho trang quản trị. Áp dụng migration `0011_game_mail.sql` trước khi phát hành tính năng hộp thư, giữ nguyên các bảng hồ sơ hiện có.

Android dùng `drawable/dawn.xml` và `drawable/star_gate.xml` trước khi WebView tải xong. Android 12 trở lên dùng thêm `values-v31/styles.xml`. Muốn cập nhật lớp này cần ký bản APK mới bằng đúng khóa phát hành. Bản web tự cập nhật riêng.

## Lệnh
| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Máy chủ cục bộ cổng 3000, dữ liệu SQLite riêng |
| `npm run lint` | ESLint, chạy `npm run docs` trước |
| `npm run build:github` | Bản cho GitHub Pages ở `dist/github` |
| `node --test tests/tên.test.mjs` | Một tệp test |
| `npm run docs` | Cập nhật bản đồ mã nguồn. Thêm `-- uses`, `-- outline`, `-- check`, `-- stamp` để tra cứu, xem đầu `scripts/codemap.mjs` |
| `npm run verify` | Mọi bước kiểm tra trước phát hành, chạy trên GitHub |

Các lệnh `npm run test:ui…` mở bản build, nên phải chạy `build:github` trước.

## Phát hành
- Khi đổi tranh sảnh, chạy kiểm thử Sảnh Danh Vọng trong `scripts/check-release-ui.mjs` để kiểm tra giải mã đủ bốn ảnh từ bản đóng gói. Kiểm thử admin dùng cơ sở dữ liệu tạm để kiểm tra cả hai luồng gửi.
- Đẩy lên `main` là phát hành thật: workflow **Chibi release** chạy `check`, `backend` (migration và Worker), `pages` (nhánh `gh-pages`).
- `production.json` ghi tên Worker, D1 và địa chỉ API. Trang ngắn `/dao-bi-an/` nằm ở kho `BiTi1903.github.io`, chép tay khi đổi trang khởi động.
- Khi đổi `#islandLoad` hay `arrival.css`, build lại và đồng bộ `dao-bi-an/index.html` ở kho trang ngắn sau khi game lên Pages. Trang này nhúng màn tải trước khi có CSS chính. `launch.js` giữ nguyên nút DOM đó và chỉ lắp tiếp từ `#gate`. Đổi mã `data-scene` nếu bản mới đòi cấu trúc mới.
- `npm test` đòi đúng số bài đã ghi trong `scripts/test-core.mjs`. Khi thêm hoặc bớt bài trong danh sách `files` hoặc `scripts/check-release-ui.mjs`, cập nhật số tương ứng. Hiện có 41 bài chính và 12 bài trình duyệt, gồm Sảnh Danh Vọng.

## Dễ sai
- `build-github.mjs` thay chuỗi trong mã nguồn, ví dụ `fetch('/api/duel',{`. Đổi cách viết các dòng gọi API là build báo lỗi.
- Bảng mới: thêm tệp `drizzle/`, khai trong `worker/cloudflare.js` và `server.mjs`. Không sửa migration đã phát hành.
- Bản Google Play: chạy tay workflow **Google Play bundle** trên `main`, cần hai secret `ANH3_KEYSTORE_B64` và `ANH3_STORE_PASS` của khóa đã ký tệp 3.5.3 (mã 14, chứng thư `25:59:07:87…1A:2B`), khác khóa của APK 3.5.1. Khóa có mật khẩu riêng thì thêm `ANH3_KEY_PASS`. Tệp `.aab` nằm ở mục Artifacts của lần chạy. Mã phiên bản tự tăng (100 cộng số lần chạy). Bản này nhắm API 36 và thêm `Anh3Play` vào user agent, nhờ đó `playBuild` trong `site.js` tắt cửa hàng nạp và Tiến lên. Pull request có sửa `android/` thì workflow build bằng khóa tạm rồi mở thử trên máy ảo Android 16 (`android/try.sh`).
- Không thay APK nếu chưa build và xác minh chữ ký. APK 3.5.1 (mã 12) dùng cùng gói `vn.biti1903.daobian` và chứng thư với 3.5.0. Tăng mã phiên bản khi ký bản cập nhật và so sánh chứng thư với bản trước.
- Khi đổi tên APK, cập nhật `mobile.js`, `_headers`, `build-github.mjs` và các kiểm thử cài đặt. Đưa APK đã xác minh lên thư mục `dao-bi-an/` trong kho trang ngắn trước khi game hiện liên kết mới. Kiểm tra kiểu nội dung và SHA-256 của bản tải về.
- `chibi-storage.json` trên `gh-pages` giữ dấu của D1, không xóa.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `drizzle/0000_rooms.sql` | Bảng `rooms` |  |
| `drizzle/0001_profiles.sql` | Bảng `player_saves` |  |
| `drizzle/0002_game_codes.sql` | Bảng `game_settings`, `game_attempts` |  |
| `drizzle/0003_maze.sql` | Chỗ thứ năm của phòng |  |
| `drizzle/0004_password.sql` | Cột mật khẩu đã băm |  |
| `drizzle/0005_ranked.sql` | Bảng `duels` và điểm |  |
| `drizzle/0006_resilience.sql` | Chỉ mục và biên nhận |  |
| `drizzle/0007_scores.sql` | Chỉ mục xếp hạng |  |
| `drizzle/0008_administration.sql` | Thiết bị và lịch sử quản trị |  |
| `drizzle/0009_topup.sql` | Đơn nạp |  |
| `drizzle/0010_lobby_chat.sql` | Tin sảnh |  |
| `drizzle/0011_game_mail.sql` | Thư trong game, chỉ mục người nhận và biên nhận theo tài khoản. |  |
| `drizzle/0012_fame.sql` | Bảng tim và bảng danh vọng đã tính |  |
| `drizzle/0013_nest_chat.sql` | Tin Tổ Ấm |  |
| `drizzle/0014_nest_hearts.sql` | Tim nhà đẹp theo tuần |  |
| `drizzle/0015_nest_links.sql` | Hàng xóm Tổ Ấm: liên kết, lời mời và lượt ghi |  |
| `drizzle/0016_player_safety.sql` | Bảng chặn và báo cáo người chơi |  |
| `scripts/atlas-page.mjs` | Trang trống để script vẽ ảnh bằng mẫu trong game |  |
| `scripts/build-github.mjs` | `npm run build:github`: sửa đường dẫn API, đóng gói cho Pages |  |
| `scripts/build.mjs` | `npm run build` |  |
| `scripts/codemap.mjs` | `npm run docs`: bản đồ mã nguồn, tìm phụ thuộc, mã commit của tài liệu |  |
| `scripts/deploy-cloudflare.mjs` | Kiểm tra D1, migration, phát hành Worker |  |
| `scripts/dev.mjs` | `npm run dev` |  |
| `scripts/local-pages.mjs` | Mở bản build trong Chromium, chặn mạng thật |  |
| `scripts/local-server.mjs` | API phòng thật trên cơ sở dữ liệu trong bộ nhớ, để thử nhiều người chơi |  |
| `scripts/pack-pages.mjs` | Gộp JS và CSS bằng Rollup, esbuild |  |
| `scripts/signs.py` | Cắt phông ký hiệu nhỏ `signs.woff2` (mũi tên, tim, sao, dấu tích) mà Nunito không có. |  |
| `scripts/test-core.mjs` | `npm test`: đúng số bài đã định của bản phát hành |  |
| `scripts/validate-artifact.mjs` | Kiểm tra bản `npm run build` |  |
| `server.mjs` | Máy chủ cục bộ dùng SQLite, cùng API với Worker |  |
| `worker/bootstrap.js` | Tạo bảng khi D1 còn trống | `ready` |
| `worker/cloudflare.js` | Điểm vào Worker thật, danh sách migration | `RoomVoice` `ArenaLive` |
| `scripts/check-buttons.mjs` | Đi qua 67 màn ở ba cỡ điện thoại, chụp ảnh, tìm nút nhỏ, bị che, chữ mờ, và bấm thử từng loại nút |  |
| `scripts/check-release-ui.mjs` ~500 | Trình duyệt: các đường chính của bản phát hành |  |
| `tests/bootstrap.test.mjs` | Tạo bảng lần đầu |  |
| `tests/codemap.test.mjs` | công cụ bản đồ mã nguồn |  |
| `tests/play-store.test.mjs` | Những điều Google Play đòi hỏi: báo cáo người chơi, bản CH Play không có Tiến lên và cửa hàng nạp |  |
| `tests/published.test.mjs` | CORS của API |  |
| `tests/release.test.mjs` | Phát hành Cloudflare; chạy khi phát hành |  |
<!-- hết tệp -->
