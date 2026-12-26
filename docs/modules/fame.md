# Sảnh Danh Vọng

Mười một sảnh 3D trưng nhân vật thật của người đứng đầu: đẹp nhất, nhiều đồ nhất, cấp cao nhất và các bảng của từng trò, từng đảo.

Đối chiếu tới commit `96074e4`.

## Luồng chính

- Vào từ nút **Danh Vọng** ở sảnh, mục trong Chọn trò hoặc ô Danh Vọng của Bảng xếp hạng. Cả ba dùng `data-act="fame"`, `lobby-actions.js` mở màn tải `cover()` của Tổ Ấm với ảnh và mẹo riêng.
- `fame.js` lấy bảng bằng lệnh `fame` của `/api/duel`, giữ một phút, rồi gọi `fameScene().open(sảnh, ba người)`. Vuốt là đổi sảnh, chạm một người là ngắm gần. Người hạng 4 đến 10 mượn bục cao nhất trong lúc xem.
- `worker/fame.js` tính mọi bảng một lần rồi cất trong `fame_board`. Quá số phút trong admin mới tính lại. Hồ sơ bị khóa không lên bảng.
- Tim: lệnh `heart`, mỗi người mỗi ngày một số tim, mỗi người nhận một tim từ cùng một bạn trong ngày. Tim cộng điểm đẹp trong mấy ngày gần nhất.

## Thêm hoặc sửa một sảnh

1. `boards` trong `fame-rules.js`: khóa, tên sảnh, cách ghi điểm, tư thế khi người chơi chưa chọn dáng.
2. `podiums` và `scenery` trong `fame-sets.js`: bục và phông nền, dựng bằng bộ cọ của Tổ Ấm (`nest-kit.js`, `nest-cuts.js`).
3. `themes` trong `fame-themes.js`: trời, đèn, sàn, đồ bày thêm và hiệu ứng bay.
4. `signs` trong `fame.js`: hình của nút.
5. `worker/fame.js`: cách xếp hạng.

## Chỗ dễ sai

- `spike`, `jewel` và `star` nhận số màu, không nhận `[màu, 'gem']`. Không lồng `k.move` trong `k.move`.
- Máy vẽ bằng CPU không có hiệu ứng, bóng và phản chiếu. Không đưa `redraw` cho `studio()` ở mức đó, nếu không vải phủ mất màu tóc.
- Sảnh nền sáng đặt `day:true` để tia sáng và đèn không làm cháy hình.
- `#tableGames button` và `#tableGames header` có kiểu chung, nên luật cho nút trong `fame.css` phải bắt đầu bằng `#tableGames`.
- Nút ở sảnh ẩn khi có nhóm và trên màn dọc thấp hơn 640px, vì chỗ đó dành cho nhân vật.
- Đổi mẫu của sảnh chính thì chạy lại `node scripts/build-fame-art.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/fame-fx.js` | Hào quang, tia sáng, cánh hoa, sao, pháo hoa, bong bóng | `picture` `shapes` `atlas` `effects` `forgetPictures` |
| `public/fame-rules.js` | Mười hạng mục, cách chấm điểm và số chỉnh được | `listed` `fame` `boards` `crown` `closetOf` `beautyOf` |
| `public/fame-scene.js` | Cảnh 3D của một sảnh: ba người, bục, camera, phản chiếu sàn | `fameScene` |
| `public/fame-sets.js` | Bục và phông nền riêng của từng sảnh, vương miện | `podiums` `scenery` `crown` `draw` |
| `public/fame-themes.js` | Trời, đèn, sàn, đồ bày và hiệu ứng của từng sảnh | `themes` `reach` `groundPicture` |
| `public/fame-tips.js` | Mẹo ở màn tải | `fameTips` |
| `public/fame.css` | Giao diện sảnh |  |
| `public/fame.js` | Màn Sảnh Danh Vọng: đổi sảnh, xem một người, top 10, thả tim | `halls` `openTable` |
| `scripts/build-fame-art.mjs` | Vẽ ảnh `fame-hall.webp` cho nút ở sảnh và màn tải |  |
| `worker/fame.js` | Bảng danh vọng, tính lại theo phút, nhận tim | `fameApi` |
| `tests/fame.test.mjs` | Chấm điểm, xếp hạng, tim và hồ sơ bị khóa |  |
<!-- hết tệp -->
