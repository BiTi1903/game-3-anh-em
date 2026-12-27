# Chơi nhiều người

Phòng, đồng bộ trận đấu, bàn Caro, bài, bida, xếp hạng và máy chủ phía sau.

Đối chiếu tới commit `53c292e`.

## Hai loại phòng
- **Phòng sảnh** (bảng `rooms`, `/api/room`): Đấu súng, Bom Hoa, Mê cung, ảnh nhóm và Bếp. Tối đa 4 người, mã 6 ký tự. Các lệnh `create`, `join`, `sync`, `start`, `finish`, `reset`, `duel` (đua mê cung), `snap` (ảnh nhóm), `kick`, `leave`.
- **Bàn** (bảng `duels`, `/api/duel`): Caro, Tiến lên, bida. Máy chủ giữ luật và lượt đi. Các lệnh `create`, `join`, `find`, `ready`, `poll`, `move`, `again`, `kick`, `leave`, `rank`.

## Đồng bộ trận
- Tổ Ấm dùng `ArenaLive` tên `nest-street`. API sảnh xác thực phiên, chuyển danh sách mã hoặc mục tiêu Tele qua đường nội bộ `/locate`. `NestStreet` loại phòng riêng, người chưa có vị trí và kết nối đã đóng. Xem [Tổ Ấm](nest.md).
- Chủ phòng chạy trận và gửi khung hình, khách chỉ gửi điều khiển. `gameFrame` và `receiveFrame` ở `play.js`, Bom Hoa cũng theo cách này.
- `arenaLink` dùng WebSocket tới Durable Object `ArenaLive`. Mất kết nối thì quay về HTTP, nhịp do `roomCadence` quyết định. Khoảng 9 giây một lần vẫn ghi HTTP để D1 có bản mới.
- Khung hình sau khung đầu bỏ ngoại hình cho nhẹ, `restoreRoster` ghép lại theo số ghế.
- Bếp có đường riêng: di chuyển qua WebSocket, còn hàng, đơn và tiền luôn qua HTTP. Xem [kitchen.md](kitchen.md).
- Tổ Ấm cũng dùng lớp `ArenaLive` nhưng ở đối tượng riêng `nest-street`, xem [nest.md](nest.md).

## Trả thưởng
- Kết thúc trận, `settleBattle` cộng thưởng trong một giao dịch, mỗi trận một lần nhờ khóa của `match_points`. Trang nhận bằng `reconcile`.
- Xếp hạng ở `ranking` trong `worker/ranked.js`.

## Dễ sai
- Bàn Caro và Bida giữ một hàng cao cố định cho lời nhắc và nút (`.duelFoot`), để bàn không nhảy khi đổi lượt hoặc hết trận.
- Máy cũ và máy mới có thể chung một phòng. Trường mới phải có giá trị mặc định khi thiếu.
- Ghi D1 luôn kèm điều kiện (`round`, `touched`, `rev`) để hai yêu cầu cùng lúc không đè nhau.
- Người bị kick không vào lại bằng mã, chỉ vào lại khi chủ phòng mời.
- Worker chỉ nhận WebSocket từ `https://biti1903.github.io`.

## Kiểm thử
`node --test tests/room.test.mjs tests/ranked.test.mjs tests/resilience.test.mjs tests/side-games.test.mjs`. Thử tay: `npm run dev`, mở hai trình duyệt với hai tài khoản.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `functions/api/duel.js` | Bản Cloudflare Pages cũ của `/api/duel` |  |
| `functions/api/room.js` | Bản Cloudflare Pages cũ của `/api/room` |  |
| `public/duels.css` | Bàn cờ và xếp hạng |  |
| `public/duels.js` ~400 | Caro online, bảng xếp hạng, hàm `request` cho bàn bài và bida | `request` `bootDuels` |
| `public/kick.js` | Nút kick hai lần chạm | `kickButton` `sure` |
| `public/live.js` | WebSocket của trận đấu, mất thì quay về HTTP | `arenaLink` |
| `public/room-sync.js` | Nhịp hỏi phòng và ghép danh sách người chơi | `quickPolls` `roomCadence` `restoreRoster` |
| `public/turn-clock.js` | Thời gian mỗi lượt | `turnMs` `showClock` |
| `worker/battle-payout.js` | Trả thưởng trận đúng một lần | `settleBattle` |
| `worker/boards.js` | Đọc bản lưu và ba bảng đảo, dùng chung cho Xếp hạng và Sảnh Danh Vọng | `saved` `islandBoards` |
| `worker/card-room.js` | Bàn Tiến lên | `cardRoom` |
| `worker/index.js` ~400 | Định tuyến API và `/api/room`: tạo, vào, đồng bộ, kết thúc, ảnh nhóm, mê cung | `readSeat` `liveFrame` `room` `profile` |
| `worker/kick.js` | Danh sách bị mời ra và mời lại | `publicId` `kickedOut` `kickLater` `kickGone` `addKicked` `isKicked` `forgive` |
| `worker/live.js` | Durable Object `ArenaLive`: chuyển tiếp trận và bếp | `ArenaLive` |
| `worker/pool-room.js` | Bàn bida | `poolRoom` |
| `worker/ranked.js` | `/api/duel`: Caro, xếp hạng, ghi điểm | `recordPoints` `duelApi` |
| `worker/responses.js` | Dạng trả lời JSON chung | `answer` `timedAnswer` `error` `reader` `limit` `slots` |
| `worker/tables.js` | Phần chung của bàn bài và bida | `tableLife` `seat` `openTable` `tableCode` |
| `tests/pages.test.mjs` | API qua Pages Functions; chạy khi phát hành |  |
| `tests/ranked.test.mjs` ~400 | Caro, xếp hạng, điểm |  |
| `tests/room.test.mjs` ~300 | Phòng bốn người, trận, bếp, ảnh |  |
<!-- hết tệp -->
