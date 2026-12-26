# Vườn Hộ Vệ

Game thủ vườn 80 màn: trồng cây chặn quái, trùm, thử thách ngày, Viễn chinh và vườn vô tận.

Đối chiếu tới commit `26ac875`.

## Luồng chính
- Cổng ở sảnh hoặc Chọn trò mở `openTable` trong `guard.js`. `home()` bản đồ, `prepare()` và `team()` chọn đội, `start()` trận đấu, `album()` sổ tay.
- Luật tách hẳn khỏi hình: `create()` tạo trận `g`, vòng lặp gọi `tick(g, dt)` với bước tối đa 1/30 giây, người chơi gọi `place`, `dig`, `boost`, `collect`, `callPet`. Mọi việc xảy ra ghi vào `g.events` để `guard.js` vẽ và phát tiếng.
- `guard-art.js` vẽ, `guard-react.js` lo phản ứng khi trúng đòn, `guard-scene.js` nền dùng chung, `guard-map.js` cảnh và đường đi của bản đồ và các bảng chọn.

## Dữ liệu và luật
- Bản lưu ở `user.guard`, đọc qua `guardState()`: `wins`, `hard`, `ranks`, `kit`, `goals`, `forms`, `seeds`, `trek`. Kỷ lục ở `guardBest`, `guardDay`.
- Cây, quái, màn, bùa ở `guard-data.js`. Khoảng cách tính bằng ô, thời gian bằng giây. Sân 8 cột, 5 hàng, mỗi vườn 10 màn.
- Thưởng qua `settle()`, máy chủ kiểm tra bằng `validGuard()` theo EXP nhận được.

## Dễ sai
- Không đặt luật trong `guard.js` hay tệp vẽ, vì máy chơi thử và bài đo độ khó chỉ chạy `guard-rules.js`.
- Số ngẫu nhiên lấy từ `g.roll()` để ván ngày của mọi người giống nhau.
- Đổi số ảnh hưởng độ khó thì so trước và sau bằng `node scripts/measure-guard.mjs --levels 0-9`.
- Trang admin đóng gói các tệp này qua `admin/guard-page.js`.

## Kiểm thử
`node --test tests/guard.test.mjs`. Giao diện: `npm run build:github && npm run test:ui:guard`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `admin/guard-bot.js` | Máy chơi thử một màn | `defend` `usualTeam` `attempt` `journey` `today` `usualRank` |
| `admin/guard-page.js` | Phần game mà thẻ Vườn Hộ Vệ ở trang admin cần | `attempt` `usualRank` `perWorld` `topLevel` `levelName` `use` `gardens` `pictures` `plans` |
| `public/guard-art.js` ~800 | Vẽ cây, quái, hình nhỏ | `guardArt` `foePicture` `plantPictures` `worldPicture` |
| `public/guard-data.js` ~400 | Bảng cây, quái, trùm, tám vườn, 80 màn, bùa, dạng cây | `cols` `plants` `field` `magic` `starPower` `topLevel` `levelPower` `forms` `prizesAt` `foes` `bosses` `worlds` `perWorld` `modes` và 21 tên khác |
| `public/guard-door.js` | Chữ trên cổng ở sảnh | `doorSign` |
| `public/guard-map.js` | Cảnh nền phủ màn hình sau bản đồ, chọn đội, sổ tay; vẽ đường đi qua mười màn | `roads` `gardenMap` `meadow` |
| `public/guard-pay.js` | EXP và vàng của trận | `guardPay` `seedsPerExp` |
| `public/guard-pets.js` | Pet người chơi mang theo và sức mạnh | `petData` |
| `public/guard-progress.js` | Tiến độ, thưởng, thành tựu, thử thách ngày, Viễn chinh; `validGuard` cho máy chủ | `guardState` `has` `totalStars` `formOpen` `shaped` `shape` `loan` `hardOpen` `hasCharm` `charmRoom` `worn` `slots` `goals` `goalDone` và 8 tên khác |
| `public/guard-react.js` ~300 | Quái phản ứng khi trúng đòn, cây bị cắn, gục ngã | `flesh` `juice` `reactions` |
| `public/guard-rules.js` ~800 | Luật trận không có hình hay tiếng: `create`, `tick`, `place`, `rating`; ghi việc xảy ra vào `g.events` | `create` `pack` `wet` `fogFrom` `hidden` `icy` `spawn` `hurt` `link` `partners` `refuse` `place` `dig` `boost` và 12 tên khác |
| `public/guard-scene.js` | Nền trời, đồi, cây của từng vườn | `oval` `shape` `line` `ball` `star` `dots` `lands` `tree` `cottage` `landmark` `scenery` `lawn` |
| `public/guard.css` ~400 | Giao diện Vườn Hộ Vệ |  |
| `public/guard.js` ~800 | Màn hình Vườn Hộ Vệ: `openTable`, bản đồ, chọn đội, trận đấu | `openTable` |
| `scripts/measure-guard.mjs` | Đo độ khó từng màn với nhiều kiểu người chơi |  |
| `scripts/check-guard.mjs` | Trình duyệt: chơi bằng chạm |  |
| `tests/fixtures/guard-bot.mjs` | Trỏ tới máy chơi thử của admin |  |
| `tests/guard.test.mjs` ~300 | Luật, màn, thưởng |  |
<!-- hết tệp -->
