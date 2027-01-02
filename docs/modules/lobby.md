# Sảnh

Điểm vào của game, màn sảnh, cửa sổ chung, Cài đặt, phim mở đầu và cài lên điện thoại.

Đối chiếu tới commit `01119bd`.

## Luồng chính
- Lớp trời ở màn tải dùng hai ảnh trong suốt `app/zodiac.svg` và `app/north-star.svg`. Nền Android khi WebView chưa sẵn sàng do ứng dụng vẽ riêng.
- Trong Bạn bè, nút Tele mở Tổ Ấm qua `openSide` với `spot.tele` là mã công khai. Giữ màn tải cho đến khi biết điểm đến. Nút Ghé thăm vẫn mở vườn.
- Mục Danh Vọng trong Chọn trò lấy số sảnh từ `boards.length` của [Sảnh Danh Vọng](fame.md). Không cộng thêm sảnh tổng.
- Khi chơi online, `island.js` gắn `mountMailbox` cạnh chat. Khi sảnh báo `mailStamp` mới, gọi `mailBadge` để cập nhật chấm đỏ và dải chữ, kể cả trong trận. Đọc thư, mở lại game hoặc có mạng trở lại cũng làm mới. Mốc 90 giây chỉ dùng để kiểm tra lại khi không có tin mới. Lọc chưa đọc ở máy chủ trước khi chia trang. Mở thư mới đánh dấu đã đọc.
- `#mailRibbon` nhận riêng thông báo từ `mailBadge`. Gắn trực tiếp vào trang để chạy liên tục khi chuyển màn, vào trận, mở chat hay hộp thoại. Lớp nổi dùng `popover=manual` và `pointer-events:none`, không có nút hay cửa sổ đọc. Xoay máy giữ tiến độ. Khi giảm chuyển động, từng đoạn chữ lần lượt hiện ra.
- Dải chữ tạm dừng khi trang ở nền. Chạy hết mới ghi mã thứ tự theo `profileKey()` trên thiết bị. Không tạo biên nhận thư. Thu hồi có hiệu lực ở lần đồng bộ kế tiếp.
- Ba cổng trên bãi cỏ là Đảo Kỳ Bí, Tổ Ấm (`#nest`) và Vườn Hộ Vệ. Sảnh Danh Vọng (`#fameDoor`) ở thanh dưới. Màn ngang có nhóm thì Tổ Ấm và Vườn Hộ Vệ thu nhỏ để cùng nằm trên cột nút chơi.
- Màn dọc đặt ba cổng ở cùng một hàng. Ảnh trong `app/` dùng lại cho nút, nhóm đảo và chuyển cảnh. Kiểm tra cả trường hợp có nhiệm vụ, thư mới và thông báo ở 320 × 568 và 568 × 320.
- Phim mở đầu đang tạm ẩn: `filmShown` trong `film-asset.js` là `false` nên không có nút, không hỏi, không tải. Đổi thành `true` là phim hiện lại và các bài test phim chạy lại.
- Người mới vào sảnh gặp **Lộ trình mở khóa** (`door-map.js`) rồi mới tới hướng dẫn ngắn. Người còn mục chưa mở thấy một lần, dấu đã xem lưu trên máy theo hồ sơ (`mapDue` trong `door-marks.js`). Mở lại bằng `data-act="doorMap"` trong Cấp nhân vật hoặc Chọn trò.
- Mục chưa đủ cấp vẫn hiện ở sảnh, thanh dưới và Chọn trò, kèm ổ khóa do `seal` gắn. Chạm Tổ Ấm khi còn khóa thì mở lộ trình, mục khác mở Cấp nhân vật.
- Trong `welcome-film.js`, `.filmLoad` bọc cả lâu đài và thẻ tiến độ. Ẩn cả lớp khi phim phát. Vòng hoàng đạo và sao trong `app/` xoay bằng CSS nếu thiết bị cho phép. Đây là màn tải tài nguyên trước trailer.
- Phim mở đầu hỏi trước khi tải: bản nhẹ 18 MB hoặc 2K 73 MB (`ask`). Phim đã có trên máy phát ngay, không hỏi. Test trình duyệt đi qua câu hỏi bằng `choose` trong `check-welcome-film.mjs`.
- Nút `#cardLink` chỉ hiện khi hết phiên, chưa lưu được hoặc mất kết nối. Cửa sổ Tài khoản mở từ Cài đặt.
- Màn tải dùng `#islandLoad` trong `index.html`, ảnh `app/star-island.webp` và các nét SVG trên hệ tọa độ 1254 × 1254. Khi thay tranh phải căn lại tâm cổng (880, 295) và hai dòng nước. `main.js` đẩy tiến độ vào `.sailTrack` theo các bước tải thật.
- Logo `app/dao-bi-an.svg` dùng cho màn tải, đăng nhập và sảnh. Ba PNG web xuất từ `art-source/portal-icon.svg` ở 180, 192 và 512 px. Android dùng ảnh 512 px ở `android/res/drawable-nodpi/icon.png` từ bản APK 3.5.1. Nút cài trong `mobile.js` chỉ xuất hiện sau khi máy chủ xác nhận có tệp đúng kiểu.
- `main.js` đăng nhập trước, sau đó mới tải `island.js` và CSS của game, rồi gọi `enterIsland(user, sendRoom)`.
- `enterIsland` nối các phần `lobby-*.js`. Mỗi phần là một hàm nhận `app` và trả về những hàm phần khác cần, phần đứng sau gọi qua `app.tên()`. Mọi thứ đang hiện nằm trong `ui`. `lobbyHero` thêm sau cùng vì phải chờ mẫu nhân vật tải xong. `tests/screen-parts.test.mjs` bắt tên thiếu hoặc sai thứ tự.
- Nút mang `data-act="tên"`, bảng `handlers` trong `lobby-actions.js` nối tên với hàm. `panel(title, body, kind)` mở cửa sổ `#modal`, `openMode(load, show)` tải một màn khi cần, `openSide(load)` mở trò chiếm cả màn trong `#tableGames`.
- Trò trong `#tableGames` xuất hàm `openTable({root, user, save, refresh, tone, toast, onBack, …})` và trả về đối tượng có `stop()`.
- `syncHeader()` đối chiếu vàng, kim cương và EXP vừa hiển thị với hồ sơ. `openSide` gọi khi trở về từ trò toàn màn hình, trước khi chuyển sang cửa sổ khác. Không lưu thêm hay chờ mạng. `refresh('farm')` dùng lại hàm này rồi lưu khi nhân vật không thay đổi.
- Số dư ở sảnh và Tổ Ấm đều dùng `money()` để hiện đủ chữ số. Kiểm tra cả khi nhận thưởng và khi chỉ chi tiền, EXP không đổi.
- Phòng nhiều người (`call`, `sync`, `perform` trong `lobby-room.js`, `launch` trong `lobby-match.js`) cũng nằm ở đây, xem [multiplayer.md](multiplayer.md).

## Dễ sai
- Thông báo `#toast` tự tìm chỗ trống bằng `placeNotice` trong `lobby-window.js`: tránh tiêu đề và nút của cửa sổ đang mở, kể cả bảng trượt trong Tổ Ấm (sự kiện `sheetopen`).
- `openMode` phát sự kiện `placeopen` khi vào mục khác để Tổ Ấm trả bộ nhớ cảnh đang giữ hoặc dựng sẵn (`nest-kept.js`). `launch` của trận đấu cũng phát sự kiện này.
- Đóng một đảo trong admin là đóng cả mục bên trong. Luôn hỏi `isShut` trong `site.js`, đừng đọc thẳng `site.closed`. Thêm mục con thì thêm vào bảng `inside`.
- `#toast` phải nằm trên cửa sổ vừa mở, ví dụ báo lên cấp cùng lúc với quà. `MutationObserver` trong `lobby-window.js` lo việc này, đừng tự đặt `top` cho nó.
- Đổi mẫu nhân vật thì chạy lại `scripts/welcome-art.mjs` để vẽ ba bạn nhỏ ở màn đăng nhập.
- Thêm một mục chơi cần: nút hoặc dòng trong `game-menu.js`, `handlers` trong `lobby-actions.js`, cấp mở trong `journey.js`, tên trong `features` của `worker/settings.js` để admin đóng được.
- Chọn trò cuộn bằng chính `#modal`, không phải `.body`. Màn ngang thấp có cột nhóm `.shelfNav`, `shelfNav()` trong `game-menu.js` đánh dấu nhóm đang xem và hiện mũi tên khi còn trò bên dưới. Cột chỉ có khi mở từ ba nhóm trở lên.
- Tên ba đảo chỉ khai ở `places.js`.
- Kiểm tra `closed(key)` và `locked(key)` trước khi mở mục, cả khi đi từ lời mời hoặc mục tiêu.
- Cảnh sảnh là ảnh tĩnh: trời `lobby-sky.webp`, quảng trường `lobby-terrace.webp` (màn ngang) và `lobby-terrace-tall.webp` (màn dọc), ba đảo `lobby-isle-*.webp`. Trời và quảng trường nặn bằng `scripts/kit/lobby.py`, chụp bằng `node scripts/lobby-stills.mjs /tmp/kit`. Ba đảo vẽ thẳng bằng `python3 scripts/kit/doors.py [mystery nest guard]` (thêm `DRAFT=1 OUT=/tmp/thu` để xem nháp). Ba ảnh đều vuông 640 và đầy sát mép, nên không phóng thêm bằng CSS. Trong `#base`, `--m` là một mét của nhân vật, `--wide` và `--low` phải khớp `views` trong `lobby-stills.mjs`, nếu không ngôi sao giữa sân lệch khỏi chân nhân vật.
- Không chạy lại `lobby_isles.py terrace` hay `lobby_sky.py day`, hai lệnh đó vẽ cảnh đồng cỏ cũ đè lên ảnh mới.
- Bố cục sảnh nằm hết trong `lobby-home.css`. Phải xem ở 320×568, 568×320, 844×390 và máy tính.
- Màn đăng nhập phải nhẹ: không được kéo theo Three.js hay mã trò chơi.

## Kiểm thử
`node --test tests/screen-parts.test.mjs tests/mobile.test.mjs tests/dismiss.test.mjs tests/discoveries.test.mjs`. Giao diện: `npm run build:github && npm run test:ui`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/discoveries.css` | Sổ khám phá |  |
| `public/discoveries.js` | Nội dung Sổ khám phá theo cấp | `eggName` `discoveryLevel` `portraitPosition` `discoveryPage` |
| `public/dismiss.js` | Chạm ra ngoài để đóng cửa sổ | `dismissOutside` |
| `public/doc.html` | Trang xem game trong khung điện thoại dọc trên máy tính |  |
| `public/door-map.js` | Lộ trình mở khóa: Tổ Ấm, các đảo, trò chơi theo cấp | `houseSteps` `doorMapBody` `doorMap` |
| `public/door-marks.js` | Ổ khóa trên nút chưa đủ cấp và dấu đã xem lộ trình | `seal` `mapDue` `mapSeen` |
| `public/film-asset.js` | Tải và giữ phim theo từng phần | `filmShown` `partSize` `filmSeconds` `filmAsset` `plays2K` `savedFilm` `saveFilm` `filmBytes` `clearFilms` `downloadFilm` |
| `public/game-menu.js` | Danh sách Chọn trò | `icon` `shelfNav` `gameMenu` |
| `public/index.html` | Khung trang, thứ tự CSS và các vùng màn hình |  |
| `public/island.js` | Mở sảnh: chuẩn bị hồ sơ, trạng thái `ui`, nối các phần `lobby-*.js`, đọc liên kết mời | `enterIsland` |
| `public/isles.css` | Đảo Kỳ Bí |  |
| `public/isles.js` | Trang Đảo Kỳ Bí và cổng ba đảo | `islesPage` `drawIsles` `drawGateway` |
| `public/lobby-actions.js` | Bảng `handlers`: mọi nút `data-act` của sảnh, phím bấm | `lobbyActions` |
| `public/lobby-arms.js` | Kho súng, skin súng, chọn bản đồ Đấu súng | `lobbyArms` |
| `public/lobby-front.js` | Phần nhìn quanh nhân vật: thanh trên, thanh nút, bảng tên, ô phòng, `refresh` | `lobbyFront` |
| `public/lobby-games.js` | Tải và mở Bếp, Caro, Bom Hoa, Tìm màu, bảng Chọn trò | `lobbyGames` |
| `public/lobby-hero.js` | Nhân vật trên bãi cỏ: xoay, chạm, đổi mức hình ảnh, lời Pet nói | `lobbyHero` |
| `public/lobby-home.css` ~300 | Bố cục sảnh |  |
| `public/lobby-invites.js` | Mời, vào phòng, chuyển phòng, kick, ảnh nhóm | `lobbyInvites` |
| `public/lobby-isles.js` | Vào ba đảo, vào trò trong `#tableGames` (`openSide`) và đường về | `lobbyIsles` |
| `public/lobby-match.js` | Một trận: bắt đầu, tạm dừng, kết quả, nhận thưởng | `lobbyMatch` |
| `public/lobby-maze.js` | Mê cung nhìn từ sảnh: chọn vườn, đua, vào và ra | `lobbyMaze` |
| `public/lobby-panels.js` | Nhân vật, nhiệm vụ, tạp hóa, hồ sơ, cài đặt, cách chơi | `lobbyPanels` |
| `public/lobby-pictures.js` | Chờ đủ ảnh của sảnh rồi mới bỏ màn tải | `picturesShown` |
| `public/lobby-progress.js` | Nhiệm vụ, lên cấp, mở tính năng và `save` sau mỗi thay đổi | `lobbyProgress` |
| `public/lobby-room.js` | Phòng chung: gọi máy chủ (`call`), đồng bộ (`sync`), nhận trạng thái mới (`setRoom`) | `lobbyRoom` |
| `public/lobby-window.js` | Cửa sổ chung `panel`, thông báo ngắn `toast`, tải trò `openMode` | `lobbyWindow` |
| `public/lobby.css` | Phim tour và phần cũ của sảnh |  |
| `public/mailbox.css` | Phong bì, bảng thư và dải thông báo toàn game |  |
| `public/mailbox.js` | Danh sách thư, số chưa đọc và thông báo chạy ngang | `mountMailbox` |
| `public/main.js` | Điểm vào: đăng nhập, tải `island.js` rồi vào sảnh |  |
| `public/mobile.js` | Cài lên màn hình chính, chia sẻ phòng, đăng ký `sw.js` | `installButton` `bindInstall` `offerInstall` `shareRoom` |
| `public/paper-rain.js` | Giấy màu rơi khi thắng trận, tự dừng và tự gỡ; nghỉ khi máy bật giảm chuyển động | `paperRain` |
| `public/places.js` | Tên ba đảo, chỉ khai ở đây | `places` |
| `public/preferences.js` | Bảng Cài đặt, mức đồ họa, điều khiển | `deviceFields` `frameRates` `levels` `setPicture` `choices` `preset` `automaticQuality` `controlsLayout` `preferences` |
| `public/tour.js` | Sổ khám phá | `tour` `discover` |
| `public/welcome-film.js` | Phim mở đầu | `firstFilm` `welcomeFilm` |
| `public/welcome.css` | Đăng nhập, đăng ký |  |
| `scripts/kit/doors.py` ~900 | Blender: vẽ Đảo Kỳ Bí, Tổ Ấm và Vườn Hộ Vệ ở sảnh |  |
| `scripts/kit/lobby.py` ~400 | Blender: nặn quảng trường, phố hải đăng, thuyền và mây của sảnh |  |
| `scripts/kit/studio.py` | Blender: vật liệu, đèn và máy chụp cho `doors.py` |  |
| `scripts/loading_island.py` | Ảnh tải cũ, giữ tham khảo |  |
| `scripts/lobby_isles.py` ~1200 | Blender: cảnh sảnh |  |
| `scripts/lobby_sky.py` | Vẽ trời |  |
| `scripts/lobby-stills.mjs` | Chụp mẫu `.kit` thành ảnh trời, quảng trường ngang và dọc của sảnh |  |
| `scripts/welcome-art.mjs` | Vẽ ba bạn nhỏ ở màn đăng nhập bằng mẫu nhân vật trong game |  |
| `scripts/check-welcome-film.mjs` ~500 | Trình duyệt: phim mở đầu |  |
| `tests/discoveries.test.mjs` | Sổ khám phá |  |
| `tests/dismiss.test.mjs` | Đóng cửa sổ |  |
| `tests/mobile.test.mjs` | Cài đặt, APK, trang ngoại tuyến; chạy khi phát hành |  |
<!-- hết tệp -->
