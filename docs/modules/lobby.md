# Sảnh

Điểm vào của game, màn sảnh, cửa sổ chung, Cài đặt, phim mở đầu và cài lên điện thoại.

Đối chiếu tới commit `a730c08`.

## Luồng chính
- `main.js` đăng nhập trước, sau đó mới tải `island.js` và CSS của game, rồi gọi `enterIsland(user, sendRoom)`.
- `enterIsland` là bộ điều phối. Nút mang `data-act="tên"`, bảng `handlers` nối tên với hàm. `panel(title, body, kind)` mở cửa sổ `#modal`, `openMode(load, show)` tải một màn khi cần, `openSide(load)` mở trò chiếm cả màn trong `#tableGames`.
- Trò trong `#tableGames` xuất hàm `openTable({root, user, save, refresh, tone, toast, onBack, …})` và trả về đối tượng có `stop()`.
- `refresh('farm')` chỉ lưu và cập nhật vàng, EXP. `refresh()` vẽ lại cả sảnh.
- Phòng nhiều người (`call`, `sync`, `perform`, `launch`) cũng nằm ở đây, xem [multiplayer.md](multiplayer.md).

## Dễ sai
- Thêm một mục chơi cần: nút hoặc dòng trong `game-menu.js`, `handlers`, cấp mở trong `journey.js`, tên trong `features` của `worker/settings.js` để admin đóng được.
- Tên ba đảo chỉ khai ở `places.js`.
- Kiểm tra `closed(key)` và `locked(key)` trước khi mở mục, cả khi đi từ lời mời hoặc mục tiêu.
- Bố cục sảnh nằm hết trong `lobby-home.css`. Phải xem ở 320×568, 568×320, 844×390 và máy tính.
- Màn đăng nhập phải nhẹ: không được kéo theo Three.js hay mã trò chơi.

## Kiểm thử
`node --test tests/mobile.test.mjs tests/dismiss.test.mjs tests/discoveries.test.mjs`. Giao diện: `npm run build:github && npm run test:ui`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/discoveries.css` | Sổ khám phá |  |
| `public/discoveries.js` | Nội dung Sổ khám phá theo cấp | `eggName` `discoveryLevel` `portraitPosition` `discoveryPage` |
| `public/dismiss.js` | Chạm ra ngoài để đóng cửa sổ | `dismissOutside` |
| `public/doc.html` | Trang xem game trong khung điện thoại dọc trên máy tính |  |
| `public/film-asset.js` | Tải và giữ phim theo từng phần | `partSize` `filmSeconds` `filmAsset` `plays2K` `savedFilm` `saveFilm` `filmBytes` `clearFilms` `downloadFilm` |
| `public/game-menu.js` | Danh sách Chọn trò | `icon` `gameMenu` |
| `public/index.html` | Khung trang, thứ tự CSS và các vùng màn hình |  |
| `public/island.js` ~1100 | Sảnh và bộ điều phối: mở trò, phòng, bảng, hồ sơ, cửa hàng, kết quả trận | `enterIsland` |
| `public/isles.css` | Đảo Kỳ Bí |  |
| `public/isles.js` | Trang Đảo Kỳ Bí và cổng ba đảo | `islesPage` `drawIsles` `drawGateway` |
| `public/lobby-home.css` | Bố cục sảnh |  |
| `public/lobby.css` | Phim tour và phần cũ của sảnh |  |
| `public/main.js` | Điểm vào: đăng nhập, tải `island.js` rồi vào sảnh |  |
| `public/mobile.js` | Cài lên màn hình chính, chia sẻ phòng, đăng ký `sw.js` | `installButton` `bindInstall` `offerInstall` `shareRoom` |
| `public/places.js` | Tên ba đảo, chỉ khai ở đây | `places` |
| `public/preferences.js` | Bảng Cài đặt, mức đồ họa, điều khiển | `deviceFields` `choices` `preset` `automaticQuality` `controlsLayout` `preferences` |
| `public/tour.js` | Sổ khám phá | `tour` `discover` |
| `public/welcome-film.js` | Phim mở đầu | `firstFilm` `welcomeFilm` |
| `public/welcome.css` | Đăng nhập, đăng ký |  |
| `scripts/loading_island.py` | Ảnh tải cũ, giữ tham khảo |  |
| `scripts/lobby_isles.py` ~1200 | Blender: cảnh sảnh |  |
| `scripts/lobby_sky.py` | Vẽ trời |  |
| `scripts/check-welcome-film.mjs` ~400 | Trình duyệt: phim mở đầu |  |
| `tests/discoveries.test.mjs` | Sổ khám phá |  |
| `tests/dismiss.test.mjs` | Đóng cửa sổ |  |
| `tests/mobile.test.mjs` | Cài đặt, APK, trang ngoại tuyến; chạy khi phát hành |  |
<!-- hết tệp -->
