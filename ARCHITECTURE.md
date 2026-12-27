# Kiến trúc

Các phần của game nối với nhau thế nào. Chi tiết từng tính năng ở `docs/modules/`, danh sách tệp ở [CODEMAP.md](CODEMAP.md).

Đối chiếu tới commit `48808cb`.

## Tổng quan

```
Điện thoại, máy tính, APK (WebView)
  └─ public/  JavaScript ES module và Three.js, không framework
       │  HTTP  /api/profile /api/room /api/duel /api/config /api/admin /api/topup
       │  WebSocket  /api/live /api/voice
       ▼
  worker/index.js  Cloudflare Worker
       ├─ D1: tài khoản, phòng, bàn, cấu hình, nạp tiền
       └─ Durable Objects: ArenaLive (khung trận, vị trí trong Bếp và Tổ Ấm), RoomVoice (thoại)
```

Tele đi từ API sảnh đã xác thực đến `ArenaLive` của Tổ Ấm qua `ARENAS`. Vị trí lấy từ WebSocket đang mở. D1 chỉ cung cấp bản vẽ, kiểu cầu và quyền dùng hiệu ứng.

Khi D1 đã lưu thay đổi ở nhà, Worker dùng `waitUntil` để báo mã nhà công khai cho `ArenaLive` qua đường nội bộ `/changed`. Người ở gần đọc lại nhà bằng API thăm nhà. Thông báo không mang hồ sơ và không quyết định kết quả lưu. Tiếng còi và khởi động xe đi riêng qua WebSocket, không lưu ở D1.

- Trang phát hành trên GitHub Pages (nhánh `gh-pages`), API trên Worker. Hai nơi khác tên miền, nên `build-github.mjs` thay `/api/…` bằng địa chỉ trong `production.json`.
- Khi làm việc, `npm run dev` chạy `server.mjs`: cùng mã `worker/`, thay D1 bằng SQLite, không có WebSocket.
- APK chỉ là vỏ WebView mở trang web, nên sửa game không cần build lại APK.

## Các lớp của trang

1. **Khởi động**: `index.html` nạp CSS và `main.js`. `profile.js` lo đăng nhập, rồi `island.js` mở sảnh.
2. **Sảnh** `island.js` nối các phần `lobby-*.js`: mở cửa sổ, tải màn khi cần, giữ phòng nhiều người.
3. **Màn chơi**: mỗi trò một tệp chính (`pet-farm.js`, `fish.js`, `nest.js`, `guard.js`, `kitchen.js`, `play.js`, `fame.js`…). Màn đọc và đổi `user`, rồi gọi `save()`.
4. **Luật**: tệp thuần, không đụng trang (`farm.js`, `aquarium.js`, `nest-rules.js`, `guard-rules.js`, `pantry.js`, `caro.js`, `tien-len.js`, `pool-physics.js`…). Máy chủ và test nhập cùng tệp này.
5. **Dùng chung**: mẫu 3D (`models.js`, `pets.js`, `render.js`), âm thanh (`sound.js`), số chỉnh được (`numbers.js`), giao diện (`theme.css`, `symbols.js`, `format.js`).

Chiều phụ thuộc: màn chơi dùng luật, luật dùng `numbers.js`. Luật không được nhập màn chơi, và `worker/` chỉ được nhập tệp luật và danh mục.

## Dữ liệu người chơi

`user` là một đối tượng JSON duy nhất, lưu nguyên khối ở `player_saves.data`:

| Phần | Nội dung | Máy chủ kiểm tra bằng |
| --- | --- | --- |
| `coins`, `xp`, `purchases`, `look`, `handStyle` | vàng, EXP, đồ đã mua, đang mặc | `worker/economy.js`, tính theo tổng |
| `farm`, `aquarium` | vườn, Pet, cá, ngọc | `worker/world.js`, phát lại từng thao tác |
| `nest` | nhà, đồ, đơn khách | `validNest` |
| `guard` | tiến độ Vườn Hộ Vệ | `validGuard` |
| `daily`, `tasksDone`, `journey`, `mazeStages`, `colorBest`… | nhiệm vụ ngày, mốc mở, kỷ lục trò nhỏ | `validDay`, trần EXP trong `battle-rewards.js` |
| `settings`, `friends`, `nestDrafts` | cài đặt, bạn bè, bản nháp | chỉ kiểm tra dạng dữ liệu |

Đường đi của một thay đổi: màn chơi đổi `user`, `save()` ghi vào máy và gửi lên, máy chủ kiểm tra, ghi khi `rev` khớp. Hai máy cùng chơi thì trộn bằng `save-merge.js`. Đọc [account.md](docs/modules/account.md) trước khi thêm trường mới hoặc nguồn tiền mới.

## Con số chỉnh được

Trang quản trị gửi thư qua `/api/admin` đã ký. Worker lưu một bản nội dung trong `game_mail` và ghi thao tác vào `admin_events`. Sảnh đọc thư qua `/api/profile`, máy chủ lấy người nhận từ phiên và lưu trạng thái đọc trong `mail_reads`. Khôi phục hồ sơ không làm mất thư hoặc phát lại thông báo đã đọc.

Tệp luật khai số bằng `numbers()` và `table()`. Admin sửa, `game_settings` giữ, trang và Worker nhận qua `/api/config`. Vì vậy số phải được đọc lúc dùng. Xem [admin.md](docs/modules/admin.md).

## Chơi cùng nhau

- **Phòng sảnh** (`rooms`): chủ phòng chạy trận, khách gửi điều khiển, Durable Object chuyển tiếp, D1 giữ kết quả.
- **Bàn** (`duels`): máy chủ giữ luật, hai bên chỉ gửi nước đi.
- **Bếp chung**: máy chủ chạy `pantry.js` cho từng lệnh.
- **Chat, người online, lời mời**: hỏi HTTP theo nhịp. **Thoại**: WebSocket.

Xem [multiplayer.md](docs/modules/multiplayer.md) và [chat.md](docs/modules/chat.md).

## Đổi chỗ này thì xem chỗ kia

| Đổi | Kiểm tra thêm |
| --- | --- |
| Luật vườn, Pet, cá | phát lại trên máy chủ (`worker/world.js`), bản lưu cũ |
| Vàng, EXP, giá | `worker/economy.js`, trần EXP trong `battle-rewards.js` |
| Trường mới trong `user` | `save-merge.js`, hàm `…State()` của phần đó, `worker/economy.js` |
| Danh mục đồ, Pet, cây, cá, món Tổ Ấm | chỉ thêm ở cuối; ảnh ghép và danh sách mẫu dựng sẵn |
| Dòng gọi `fetch('/api/…')` hay địa chỉ WebSocket | chuỗi trong `scripts/build-github.mjs` |
| Tệp CSS | thứ tự trong `index.html`, tệp nạp sau có thể đè |
| Bảng D1 | `drizzle/`, `worker/cloudflare.js`, `server.mjs` |
| Mục chơi mới | `lobby-actions.js`, `game-menu.js`, `journey.js`, `worker/settings.js` |
| `models.js`, `render.js`, `numbers.js`, `closet.js` | gần như cả game dùng: chạy `npm run docs -- uses` và xem nhiều màn |
