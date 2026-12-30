# Chat, bạn bè và thoại

Chat sảnh, chat Tổ Ấm, chat phòng, sticker, danh sách bạn, lời mời và nói chuyện trong phòng.

Đối chiếu tới commit `c1ed9b0`.

## Luồng chính
- Thanh loa và mic đặt ở `#brand`. Khi đang hiện, chỉ ẩn ảnh logo trực tiếp bên trong để các nút thoại vẫn nhận chạm.
- Nút Hộp thư cạnh Chat ở sảnh dùng API hồ sơ riêng. Mỗi phản hồi sảnh mới gọi `onMail` với `mailStamp` gồm hai mã tin chưa thu hồi mới nhất cho tài khoản và toàn máy chủ. Máy chủ lấy mã theo chỉ mục `mailbox` trong truy vấn hồ sơ sẵn có. Thư không ghi vào chat sảnh hoặc phòng.
- `bootPlaza` trong `plaza.js` là nguồn chung: hỏi máy chủ, giữ tin, người online, tin chưa đọc. Chuyển thẻ Tổ Ấm, Phòng và Sảnh bằng `showTab`. `front()` cho biết kênh của nơi đang mở, đóng chat thì quay về kênh đó.
- Tổ Ấm có kênh riêng, chung cho mọi người đang ở Tổ Ấm. `syncNest` bật khi `gameChat.game()` là `nest`. Trang gửi `nest` (mã tin cuối đang giữ) trong cùng lần hỏi `plaza`, và gửi tin với `place:'nest'`. Ra khỏi Tổ Ấm thì thôi hỏi. Tin nói lúc đi vắng là lịch sử, không tính chưa đọc.
- `plaza.js` hỏi trạng thái trong Tổ Ấm cho danh sách bạn và kết quả tìm tên. Nút Tele gọi `handlers.nest(id)` khi người chơi đã mở Tổ Ấm. Chấm online của sảnh và trạng thái trong Tổ Ấm có nguồn riêng.
- Nút chat dùng `data-chat` cho kênh sảnh, Tổ Ấm hoặc phòng để tránh trùng nút đổi chế độ của Tổ Ấm.
- `bootGameChat` trong `game-chat.js` gắn nút chat vào thanh công cụ của từng trò và dùng lại dữ liệu của `plaza.js`. `notify` hiện tin ngắn khi đang chơi.
- Máy chủ: `plazaRoom` (sảnh, bạn bè, ghé vườn, ghé nhà) và `roomChat` (phòng) trong `worker/social.js`.

## Dữ liệu và luật
- Chat sảnh nằm trong bảng `lobby_chat`, chat Tổ Ấm trong bảng `nest_chat` cùng luật (`tables` của `worker/lobby-chat.js`), giữ 12 giờ, mỗi trang 50 tin. Chat phòng chỉ chuyển tiếp, giữ trên máy chủ 10 phút, rời phòng là mất.
- Thời hạn và số tin khai trong `chat.js` để hai phía dùng chung. Tin tối đa 80 ký tự, đã bỏ dấu `<` `>`.
- Người online là các dòng trong phòng `PLAZA0`, quá 35 giây không báo thì coi như rời.
- Tên hiển thị luôn lấy từ bản lưu trên máy chủ (`worker/names.js`), không tin tên trang gửi lên. Mã công khai của người chơi là 10 ký tự băm, không lộ tài khoản.
- Sticker thú mở theo mốc, máy chủ kiểm tra bằng `lockedSticker`.
- Lời mời có hạn 10 phút. Mời lại cùng người phải chờ 5 giây. Mời lại cũng gỡ lệnh kick.
- Thoại đi qua WebSocket tới Durable Object `RoomVoice`, không ghi vào D1.

- Chặn: bảng `player_blocks` giữ mã công khai hai bên. `plazaRoom` chặn theo cả hai chiều: danh sách bạn, sticker, lời mời, xin vào phòng, ghé thăm, Tele, quà. Tin nhắn chỉ ẩn với người bấm chặn. Thoại im cả hai chiều, chậm nhất khoảng 9 giây sau khi chặn giữa cuộc gọi. Riêng `link-end` và `link-no` vẫn dùng được để hủy cầu nối nhà.
- Báo cáo: bảng `player_reports`, giữ 90 ngày, mỗi người 20 báo cáo mỗi ngày. Lời nhắn do máy chủ tự tìm theo mã tin, không tin chữ trang gửi lên. Admin xem ở mục Báo cáo.

## Dễ sai
- Thêm lệnh `garden` mới có `target` thì mặc định bị chặn giữa hai người đã chặn nhau. Lệnh nào phải dùng được thì thêm vào danh sách loại trừ trong `plazaRoom`.
- Trong trận, điện thoại nằm ngang mở chat ra một hàng câu nhanh (`#gameChat.line`) để không che bàn. Trò nào có hàng này nằm ở `timed`, ô lượt đọc từ bộ chọn trong `turnLine`. Đổi lớp CSS của ô lượt trong một trò thì sửa cả `turnLine` của `game-chat.js`. Tin mới vẫn tính là chưa đọc cho tới khi bấm Nhắn tin.
- Vườn Hộ Vệ chỉ có nút chat trong cửa sổ Tạm dừng, cạnh nút Tiếp tục.
- Mỗi lần hỏi máy chủ là một lần đọc hoặc ghi D1, đừng tăng nhịp hỏi.
- Lời mời vào phòng luôn đi qua kênh sảnh, kể cả khi mời từ Tổ Ấm. Máy chủ từ chối `invite` có `place:'nest'`.
- Đang có phòng mà vào Tổ Ấm thì có ba thẻ cùng loa và mic, máy hẹp xếp hai hàng.
- Danh sách tin phải giữ chỗ đang đọc khi có tin mới (`chatFeed`).
- Nút chat nằm chung thanh công cụ của từng trò, xem cả màn ngang thấp.

## Kiểm thử
`node --test tests/social.test.mjs tests/game-chat.test.mjs tests/voice.test.mjs`. Hai người chơi với máy chủ phòng thật trong bộ nhớ: bài "talk apart" của `scripts/check-nest.mjs`, dùng `scripts/local-server.mjs`.
- Sảnh hỏi `/api/room` mỗi 2,5 giây. Không ai chạm 45 giây thì giãn thành 10 giây, chạm lại là hỏi ngay (`stir` trong `plaza.js`). Máy chủ coi một người còn online trong 35 giây, nên đừng giãn quá mức đó.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/chat-panel.js` | Vẽ danh sách tin, giữ chỗ đang đọc | `chatFeed` `fitChat` |
| `public/chat.js` | Hằng số chung với máy chủ: thời hạn, số tin, biểu cảm, làm sạch chữ | `EMOTES` `chatText` `reactions` `lobbyChatLife` `lobbyPage` `inviteLife` `chatLimit` `chatLifetime` `roomKeep` `mergeChat` |
| `public/game-chat.css` ~400 | Nút và khung chat |  |
| `public/game-chat.js` | Nút chat nổi trong mọi trò | `EMOTES` `reactions` `phrases` `chatCursor` `channelArt` `switchDraft` `bootGameChat` |
| `public/plaza.js` ~600 | Khung chat sảnh và phòng, người online, bạn bè, lời mời | `offlineTime` `bootPlaza` |
| `public/room-invites.js` | Lời mời vào phòng và link phòng | `inviteText` `inviteKind` `roomLink` `candidates` `visibleChat` `roomInvites` |
| `public/safety-reasons.js` | Lý do báo cáo, dùng chung với máy chủ | `reportReasons` |
| `public/safety.js` | Cửa sổ báo cáo, chặn và bỏ chặn người chơi | `safetyDesk` |
| `public/sticker-art.js` | Hình sticker dạng vector | `animalSvg` `animalStamp` |
| `public/sticker-book.js` | Sticker thú và mốc mở | `firstAnimal` `animals` `animalFor` `stickerProgress` |
| `public/stickers.js` | Bảng sticker và biểu cảm | `sticker` `messageLine` `stickerButton` `openStickers` |
| `public/voice-processor.js` | AudioWorklet cắt gói âm |  |
| `public/voice.js` | Thoại trong phòng: mic, loa, kết nối | `voiceChat` |
| `worker/lobby-chat.js` | Tin sảnh trong bảng `lobby_chat`, tin Tổ Ấm trong `nest_chat` | `lobbyChat` `olderChat` `sayInLobby` `invitedLately` |
| `worker/safety.js` | Chặn, báo cáo, và danh sách báo cáo cho admin | `apartSql` `apartFrom` `isApart` `safety` `reportsAdmin` |
| `worker/social.js` ~400 | Chat phòng, sảnh, bạn bè, ghé nhà, thành viên phòng | `roomMember` `closeChat` `roomChat` `plazaRoom` |
| `worker/stickers.js` | Kiểm tra sticker đã mở | `lockedSticker` |
| `worker/voice.js` | Durable Object `RoomVoice` chuyển tiếp gói thoại | `openVoice` `RoomVoice` |
| `tests/game-chat.test.mjs` | Chat trong trò |  |
| `tests/social.test.mjs` | Chat sảnh, chat phòng, kick |  |
| `tests/voice.test.mjs` | Thoại |  |
<!-- hết tệp -->
