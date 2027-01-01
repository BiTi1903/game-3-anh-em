# Giao diện chung

Màu, chữ, nút, icon, cửa sổ và thứ tự các tệp CSS.

Đối chiếu tới commit `0066036`.
Trong Unity, `Pics` theo dõi biểu tượng khi gắn vào bảng và bỏ theo dõi khi tháo ra. Thử danh sách có hơn 9 biểu tượng giống nhau, cuộn qua lại rồi đổi màn. Ảnh đồ lấy từ `wardrobeSheet` theo đúng bản app.


## Thứ tự CSS
- Vòng hoàng đạo và sao trắng bán trong suốt đặt trên nền lâu đài. `welcome.css` điều khiển hào quang. Khi thử trên điện thoại, kiểm tra cả trạng thái giảm chuyển động.
- Nền đăng nhập trong `storybook.css`, lớp tải phim trong `welcome.css`. Kiểu hộp thư và dải thông báo nằm trong `mailbox.css`, nạp sau `lobby-home.css`.
- Thứ tự `<link>` trong `index.html` là thứ tự đè nhau. Từ `theme.css` tới trước `kitchen.css` là gói đăng nhập, từ `kitchen.css` trở đi là gói game.
- Tệp CSS mới phải thêm vào `index.html`. Tên chỉ dùng chữ thường, số, dấu chấm, gạch ngang và nằm thẳng trong `public/`, vì build đọc theo mẫu đó.
- Trước khi xóa một lớp CSS, nhớ rằng tên lớp có thể được ghép lúc chạy, như `section+'View'` trong `doll.js` hay `'r-'+type` trong `resources.js`. Tìm cả phần đầu và phần đuôi của tên.
- `lantern.css` nạp sau cùng và giữ chất liệu của mọi linh kiện chung: giấy viền gỗ mật ong, đầu cửa sổ màu tím có ngôi sao, nút vàng (`--honey`), nút tím (`--accent-face`), nút nhạt (`--quiet`), thẻ (`--card-edge`), nút hủy màu san hô. Nút, thẻ, tab mới thì dùng lớp sẵn có (`go`, `yellow`, `gold`, `light`, `blue`, `bad`, `danger`) để tự nhận kiểu, đừng viết màu riêng. Mỗi bảng chỉ một nút vàng. Nền bạc hà luôn có nghĩa là đang chọn, hàng chỉ để đọc thì nền giấy ấm.
- `moonrise.css` (gói đăng nhập) giữ màu vàng, tím sơn mài và nút vàng dùng chung. `moonlit.css` nạp ngay trước `lantern.css`, chỉ nói về màu và nền của sảnh, Thời trang, không đổi khoảng cách. Hai tệp này không có hoạt ảnh và ít `filter`, vì trong app Unity mỗi lần tô lại tốn bộ xử lý.
- `panels.css`, `layout.css` nạp gần cuối và nói lời cuối về khoảng cách của bảng. Trước khi thêm luật mới, tìm bộ chọn đó trong các tệp nạp sau.
- Khung chung ba đảo ở `islands.css`, phần riêng ở `farm.css`, `island-map.css`, `lagoon.css`.

## Quy ước
- Thông báo nổi `#toast` tự xuống dưới hàng nút trên cùng (`topRow`, `placeNotice` trong `lobby-window.js`). Cửa sổ mở sau thì thông báo được nâng lên trên cửa sổ đó. Riêng lời nhắc nâng nhà (`nestHint`) tạm ẩn khi xem mái hoặc đang mở bảng trong Tổ Ấm. Thông báo sau tự xóa cờ này.
- Số hiện cho người chơi đi qua `format.js`: `money` cho tiền, `plain` cho số thường, `seconds` cho giây, `brief` khi hết chỗ. Đừng ghép số thẳng vào chuỗi.
- Màu lấy từ biến `--ui-*` trong `theme.css`. Chủ game đổi bộ màu ở admin qua `look.js`, hai nơi phải khớp (`tests/look.test.mjs`). Bộ mặc định **Dải ngân hà** dùng mã `galaxy` và nhận cả mã `violet` đã lưu. Xanh ngọc là tùy chọn `jade`.
- Titan One chỉ cho tên nơi chốn và trùm, còn lại Nunito. Chữ nhỏ nhất 12px và luật chữ nào cũng ghi độ đậm.
- Nút tối thiểu 44px (`--tap`). Vàng là việc chính lúc này, xanh nhạt là việc khác.
- Nút rời trò dùng `wayOut('Về sảnh')` hoặc `wayOut('Chọn trò')` của `art.js`, ghi đúng nơi nó dẫn tới. Nút Tạm dừng dùng `ic('pause')`, nằm ngoài cùng bên phải.
- Icon nét dùng `glyph()`, tài nguyên dùng `amount()` để có cả hình lẫn chữ cho trình đọc màn hình.
- Số viết bằng `money`, `decimal`, `brief` trong `format.js`.
- Cửa sổ đóng khi chạm ra ngoài, trừ khi có `data-hold`.
- Cửa sổ chung là `#modal`, mở bằng `panel()`. Cửa sổ phải đứng riêng thì là `dialog` có lớp `gameWindow`, bên trong dùng `.modal-head`, `.exit`, `.body` để giống hệt cửa sổ chung.
- Không dùng lookbehind trong regex, iOS dưới 16.4 sẽ không mở được game.

## Kiểm thử
`node --test tests/pixel-ui.test.mjs tests/look.test.mjs tests/safari.test.mjs`. Đổi CSS dùng chung thì chạy `node scripts/check-buttons.mjs` (67 màn, ba cỡ máy, `SHOTS=thư-mục` để lấy ảnh, `PRESS=1` để bấm thử). Xem ảnh ở 320×568, 390×844, 568×320, 844×390 và 1366×768. `npm run test:ui:all` đi hết các màn nhưng lâu, chỉ chạy khi cần.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/arrival.css` | Màn tải Cổng Sao, dòng thác và chế độ giảm chuyển động |  |
| `public/art.js` | Icon tiền, khuôn mặt, chân dung nhân vật | `defaults` `names` `ic` `wayOut` `item` `face` `registerPortrait` `drawHero` `drawFaces` |
| `public/desktop.css` | Máy tính và máy bảng lớn |  |
| `public/format.js` | Cách viết số kiểu Việt | `money` `plain` `decimal` `seconds` `brief` |
| `public/grade-name.js` | Tên có màu theo phẩm | `gradeName` |
| `public/island-theme.css` | Màu giấy và nhãn, nạp sau |  |
| `public/island.css` | Thẻ tài khoản, chọn vườn mê cung và nhiều phần nhỏ |  |
| `public/island3d.css` ~400 | Chỉnh thêm cho nhiều màn, nạp sau |  |
| `public/islands.css` ~500 | Khung chung của ba đảo: thanh đầu, thanh dưới, dụng cụ |  |
| `public/lantern.css` | Bộ linh kiện chung của mọi màn: cửa sổ, nút, tab, thẻ, ô nhập, thông báo, thanh dưới. Nạp cuối cùng. Paper and honey wood for |  |
| `public/layout.css` ~500 | Khoảng cách chung, nạp cuối cùng |  |
| `public/mobile.css` | Vùng an toàn của điện thoại |  |
| `public/moonlit.css` | Sảnh và Thời trang màu sơn mài tím viền vàng, nạp trước `lantern.css` |  |
| `public/moonrise.css` | Đăng nhập, tạo nhân vật và các màu `--gold`, `--lacquer`, `--sun`, nằm trong gói đăng nhập |  |
| `public/panels.css` ~400 | Ngôn ngữ chung của mọi bảng |  |
| `public/polish.css` ~400 | Chỉnh cuộn và nút chính của các bảng |  |
| `public/privacy.html` | Chính sách quyền riêng tư và cách yêu cầu xóa tài khoản. |  |
| `public/resources.js` | Hình và chữ của sao, ngọc, cám, hạt | `unseen` `amount` `withIcons` `writeLine` `giftIcon` |
| `public/scene-ui.js` | Bộ icon nét, đóng bảng, chạm nhận quà | `glyph` `dismissSheet` `rewardTap` |
| `public/spell-shapes.js` | Hình ánh sáng dùng chung cho Pet và cá | `noise` `signs` `bits` `kinds` |
| `public/storybook.css` | Màu giấy và nền trời |  |
| `public/studio.css` | Máy ảnh, bếp, nhiều màn khác |  |
| `public/style.css` | Chữ, nút, cửa sổ cơ bản |  |
| `public/symbols.js` | Hình minh họa nhỏ | `symbol` |
| `public/theme.css` | Biến màu `--ui-*`, nạp đầu tiên |  |
| `public/touch.css` ~800 | Cỡ chạm tối thiểu, màu phẩm |  |
| `scripts/titan_vietnamese.py` | Thêm dấu tiếng Việt cho phông Titan One |  |
| `scripts/check-ui.mjs` ~800 | Trình duyệt: đi hết các màn, chạy lâu |  |
| `tests/pixel-ui.test.mjs` | Cỡ chữ, tên đảo, cách đọc giờ |  |
| `tests/safari.test.mjs` | Mã chạy được trên Safari cũ |  |
<!-- hết tệp -->
