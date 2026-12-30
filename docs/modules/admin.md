# Quản trị, Con số và nạp tiền

Trang admin, số chỉnh được, cấu hình công khai, sửa hồ sơ người chơi, tặng quà và gói nạp.

Đối chiếu tới commit `70c0a05`.

## Con số
- Mọi số ảnh hưởng cách chơi khai bằng `numbers(mã, {area, title}, …)` hoặc `table(mã, {…}, hàng, cột)` của `numbers.js` ngay tại tệp luật.
- Đọc số lúc dùng (`mill.cost`), không chép vào hằng số khi tệp nạp. Giá trị hay câu chữ tính từ số thì đặt trong `derive()`.
- Mã nhóm, tên khóa và thứ tự hàng là vĩnh viễn, vì số chủ game đã sửa lưu theo `mã.khóa.thứ tự`.
- Tệp luật mới có số thì thêm vào danh sách import trong `worker/numbers.js`, nếu không trang admin không thấy.
- Người đang mở game nhận số mới sau lần lưu kế tiếp. Máy chủ kiểm tra bản lưu bằng cả số cũ lẫn số mới (`numbersAt`).

## Trang admin
- Lịch sử lọc theo mã đơn, mã hồ sơ hoặc số thứ tự. Mục Cần xem đánh dấu thao tác trừ vàng, trừ kim cương, thay đổi khóa, hoàn nguyên hoặc thiếu bản sao. Vẫn dùng `previewUndo` trước khi khôi phục.
- Sự kiện nạp tự động và nhận quà thẻ tháng dùng target `topup`, thiết bị `system` và số phiên bản âm riêng. Chỉ ghi khi câu UPDATE liền trước thực sự thành công trong cùng batch. Tìm theo mã đơn hay 8 ký tự đầu của mã hồ sơ. Nhật ký mới chỉ ghi bốn ký tự cuối của tài khoản nhận tiền.
- `admin/brand.js` đóng gói ảnh đảo `public/app/star-island.webp` cùng bản quản trị, dùng chung tranh với màn tải game.
- `admin/app.js` điều khiển điều hướng, bản nháp cấu hình, tìm kiếm và hồ sơ. Giao diện dùng phông và hình từ game qua `brand.js`, màu theo `lookVars`. Đóng gói thành `admin/app.bundle.js`, phục vụ tại `/admin/app.js`. Không sửa tệp sinh ra.
- Các lệnh `op` gửi tới `/api/admin`. Cấu hình cũ chỉ được đưa vào bản nháp. Sửa hồ sơ, gửi thư và giao dịch nạp tiền có hiệu lực ngay khi xác nhận.
- Tìm người theo tên, tài khoản hoặc từ 8 ký tự đầu mã hồ sơ. Tìm vật phẩm lọc cả kho và danh sách cấp. `revokeNest` chỉ thu hồi phần dư, giữ đồ ban đầu và số lượng cần cho nhà hiện tại cùng mọi bản bố trí đã lưu.
- `checkpoint` ghi mốc vào `admin_events` với revision âm bằng `-rev-1`, mỗi phiên bản một mốc. `previewUndo` trả phần thay đổi có thể hiển thị, không ghi. `undoPlayer` kiểm tra lại phiên bản, yêu cầu lý do, cho hoàn tác một lần phần còn áp dụng được hoặc thay toàn bộ tiến độ và trạng thái khóa từ bản sao. Không đổi mật khẩu hay biên nhận thư. Không có bản sao đầy đủ nếu dữ liệu vượt ngưỡng `largest`.
- Với một người nhận, `messages.js` tải danh sách tài khoản chưa khóa bằng `players` theo từng trang. Có thể tìm theo tên, tài khoản hoặc mã hồ sơ. Chọn người trước khi xem lại và gửi.
- `messages.js` gọi `sendMail`, `sentMail`, `withdrawMail`. Lịch sử gửi của admin giữ cả hai loại để cho phép thu hồi. Chỉ `kind=letter` có trong hộp thư, số chưa đọc và biên nhận. Mọi truy vấn kiểm tra người nhận và trạng thái thu hồi.
- `mailBadge` gửi riêng tối đa năm thông báo gần nhất trong 24 giờ sau mã trang đã phát. Trang chỉ phát tin gửi khi đang online: lần đồng bộ đầu tiên, hoặc sau hơn 35 giây mất liên lạc, bỏ qua mọi tin đã có. Mốc 24 giờ chỉ để biết tin bị thu hồi. Dải chữ tự chạy qua cả màn chơi và hộp thoại. Không có nút mở hay đóng, không ghi nội dung thông báo vào hồ sơ hay nhật ký thao tác. Thông báo cố định cần bấm Đã hiểu trong cấu hình trang hoạt động độc lập.
- `headSize` đo chiều cao thật của thanh đầu trang vào `--head`. Thanh tìm trang phục `.stick` dính ngay dưới đó, màn thấp thì dính sát mép trên. `countShop` đếm giá trong nháp khác bản đã xuất bản. Nút gửi `.sendBar` dính ở đáy và ghi tên cùng mã người nhận.
- Thiết bị ký yêu cầu bằng khóa riêng. Chỉ duyệt qua workflow **Admin devices**.
- Cấu hình nằm một dòng trong `game_settings`, kiểm tra bằng `cleanSettings`. Lịch sử ở `admin_events`.
- Tài nguyên sửa được trong hồ sơ khai ở `worker/player-edit.js`.

## Nạp tiền
- Gói ở `topup-packs.js`, mã gói nằm trong đơn nên không đổi tên. `worker/topup.js` tạo đơn, nhận báo tiền từ SePay, cộng quà đúng một lần.
- Cửa hàng chỉ hiện khi chủ game đã bấm **Mở bán**. Cách bật ở README, mục Nạp tiền.

## Dễ sai
- Trang admin không được nạp tệp của game, phần cần thiết phải đóng gói qua `scripts/pack-admin.mjs`.
- Không đưa khóa SePay, token hay mã thiết bị vào kho.

## Kiểm thử
`node --test tests/admin.test.mjs tests/admin-tools.test.mjs tests/numbers.test.mjs tests/numbers-server.test.mjs tests/topup.test.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `admin/app.js` ~1200 | Điều hướng, cấu hình, hồ sơ và lịch sử quản trị |  |
| `admin/brand.js` | Đóng gói phông Nunito và hình đảo, nhân vật dùng trong quản trị. | `islet` |
| `admin/index.html` | Trang quản trị |  |
| `admin/messages.js` | Tìm người nhận, duyệt nội dung, gửi thư và thu hồi. | `messages` |
| `admin/reports.js` | Xem báo cáo người chơi, mở hồ sơ, đánh dấu đã xử lý | `reports` |
| `admin/style.css` ~500 | Giao diện quản trị |  |
| `public/look.js` | Bộ màu chủ game chọn | `looks` `parts` `defaultLook` `cleanLook` `lookOf` `lookName` `contrast` `lookVars` `paintLook` `applyLook` `recallLook` |
| `public/numbers.js` | `numbers`, `table`, `derive`: khai báo và áp số admin | `areas` `groups` `numbers` `table` `derive` `numbersNow` `applyNumbers` `withNumbers` `numberError` `numbersProblem` `cleanNumbers` `numberList` `numberName` `numberText` |
| `public/site.js` | Tải cấu hình đã xuất bản, đóng mục, thông báo | `isShut` `playBuild` `unityBuild` `comesLater` `leftOut` `site` `loadSettings` `configRev` `followConfig` `purchaseWarning` `updateMenu` `showNotice` |
| `public/topup-packs.js` | Gói nạp và ngân hàng | `packs` `banks` |
| `public/topup-shop.js` | Cửa hàng nạp phía người chơi | `openTopup` |
| `public/topup.css` | Cửa hàng nạp |  |
| `public/vietqr.js` | Tạo mã VietQR ngay trên máy | `checksum` `vietQr` `qrCode` |
| `scripts/admin-device.mjs` | Duyệt thiết bị, chạy từ workflow |  |
| `scripts/build-topup-art.mjs` | Vẽ ảnh gói nạp |  |
| `scripts/pack-admin.mjs` | Đóng gói `admin/guard-page.js` |  |
| `worker/admin-shell.js` | Phục vụ tệp trang quản trị | `adminAsset` |
| `worker/admin.js` | `/api/admin`: thiết bị, xuất bản, người chơi, tặng quà, lịch sử | `admin` |
| `worker/mail.js` | Thư cá nhân và toàn máy chủ, biên nhận đã đọc, kiểm tra người nhận và nhật ký gửi. | `mailStampSql` `mailAdmin` `inbox` |
| `worker/numbers.js` | Danh sách tệp có số và số đang áp dụng | `numbersRev` `useNumbers` `numbersAt` |
| `worker/player-edit.js` | Sửa hồ sơ người chơi, hoàn tác | `petCatalog` `fishCatalog` `nestCatalog` `tankSize` `resources` `limits` `detail` `applyPatch` `revert` |
| `worker/settings.js` | Cấu hình công khai và kiểm tra | `features` `textLimits` `themes` `settingKey` `plain` `record` `catalog` `cleanSettings` `defaults` `settings` `publicSettings` |
| `worker/stats.js` | Thống kê theo ngày | `dayKey` `countDay` `stats` |
| `worker/topup.js` | `/api/topup`: đơn nạp, SePay báo tiền, cộng quà | `today` `topupOpen` `codesIn` `receiveTransfer` `topup` `topupAdmin` |
| `scripts/check-admin.mjs` ~300 | Trình duyệt: trang quản trị |  |
| `tests/admin-tools.test.mjs` | Hoàn tác, tặng quà, thống kê |  |
| `tests/admin.test.mjs` | Trang quản trị; chạy khi phát hành |  |
| `tests/fixtures/admin-sandbox.mjs` | Máy chủ quản trị giả cho test |  |
| `tests/look.test.mjs` | Bộ màu khớp `theme.css` |  |
| `tests/numbers-server.test.mjs` | Số mới áp ở lần lưu sau |  |
| `tests/numbers.test.mjs` | Khai báo số |  |
| `tests/topup.test.mjs` | Nạp tiền |  |
<!-- hết tệp -->
