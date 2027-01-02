# Sảnh Danh Vọng

Bốn bảng độc lập của Đảo Mây, Đảo Pet, Đảo San Hô và Tổ Ấm. Mỗi sảnh 3D có ba bục vinh danh và danh sách Top 10.

Đối chiếu tới commit `2f7fc1b`.

## Luồng chính

- Vào từ nút **Danh Vọng** trên thanh dưới của sảnh, mục trong Chọn trò hoặc ô Danh Vọng của Bảng xếp hạng. Cả ba dùng `data-act="fame"`, `lobby-actions.js` mở màn tải `cover()` của Tổ Ấm với ảnh và mẹo riêng.
- `fame.js` lấy bảng bằng lệnh `fame` của `/api/duel`, giữ một phút, rồi gọi `fameScene().open(sảnh, ba người)`. Vuốt là đổi sảnh, chạm một người là ngắm gần. Người hạng 4 đến 10 mượn bục cao nhất trong lúc xem.
- Mở mặc định Đảo Mây. Chưa mở nạp nên để trống vị trí VIP, không dựng bảng VIP hoặc bảng tổng. Chỉ thêm VIP khi có dữ liệu cấp VIP thật, không lấy cấp nhân vật hay đồ đang mặc để thay thế.
- `worker/fame.js` dùng điểm vườn, số Pet, số loài cá và tổng sao đơn khách. Khi hòa, lần lượt xét số đơn giao, tổng cấp Pet, cấp bể và cấp nhà. Hồ sơ bị khóa không lên bảng.
- Máy chủ tính cả bốn bảng một lần rồi cất trong `fame_board`. Thời gian giữ do admin đặt. Trường riêng `hidden.version` loại bảng cũ khi đọc và tặng tim. Chỉ trả mã công khai. Hạng cá nhân xét cả tiêu chí phụ trong 500 vị trí đầu, xa hơn hiển thị 500+.
- Chỉ bỏ Pet đi cùng ở bản sao trang phục trên bục. Giữ nguyên đồ trong hồ sơ. Hai linh thú ở rìa cảnh Đảo Pet chỉ có trên màn ngang.
- Tim: lệnh `heart`, mỗi người mỗi ngày một số tim, mỗi người nhận một tim từ cùng một bạn trong ngày. Tim chỉ để cổ vũ. Admin chỉnh được số ngày hiển thị tim.

## Thêm hoặc sửa một sảnh

1. `boards` trong `fame-rules.js`: khóa, tên sảnh, cách ghi điểm, tư thế khi người chơi chưa chọn dáng.
2. `podiums` trong `fame-sets.js` dựng bục. `panoramas` trong `fame.js` nạp từng phông WebP phía sau canvas trong suốt. Nếu lúc dựng chưa có ảnh do lỗi tải, dùng `scenery` và `horizon` làm phương án dự phòng.
3. `themes` trong `fame-themes.js`: trời, đèn, sàn, đồ bày thêm và hiệu ứng bay.
4. Ảnh chọn sảnh trong `islands`, ký hiệu chuyển sảnh trong `signs` ở `fame.js`. Kiểm tra số cột trong `.fameHalls` của `fame.css`.
5. `worker/fame.js`: cách xếp hạng.

## Chỗ dễ sai

- `spike`, `jewel` và `star` nhận số màu, không nhận `[màu, 'gem']`. Không lồng `k.move` trong `k.move`.
- Máy vẽ bằng CPU không có hiệu ứng, bóng và phản chiếu. Không đưa `redraw` cho `studio()` ở mức đó, nếu không vải phủ mất màu tóc.
- Sảnh nền sáng đặt `day:true` để tia sáng và đèn không làm cháy hình.
- `#tableGames button` và `#tableGames header` có kiểu chung, nên luật cho nút trong `fame.css` phải bắt đầu bằng `#tableGames`.
- Nút Danh Vọng nằm trong `#menu`, vẽ lại mỗi lần gọi `showMenu`, nên `drawFame` trong `lobby-progress.js` đặt lại việc ẩn hiện sau mỗi lần vẽ. Có nhóm vẫn bấm được.
- Mẫu `scenery.fame` và `podiums.fame` trong `scripts/build-fame-art.mjs` tạo ảnh cũ. Nút và màn chuyển hiện dùng `app/laurels.webp`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/fame-fx.js` | Hào quang, tia sáng, cánh hoa, sao, pháo hoa, bong bóng | `picture` `atlas` `effects` `forgetPictures` |
| `public/fame-rules.js` | Bốn bảng, cách xếp hạng và thông số admin | `listed` `ladderSize` `fame` `boards` |
| `public/fame-scene.js` | Cảnh 3D của một sảnh: ba người, bục, camera, phản chiếu sàn | `fameScene` |
| `public/fame-sets.js` | Bục và phông nền riêng của từng sảnh, vương miện | `podiums` `horizon` `scenery` `crown` `draw` |
| `public/fame-themes.js` | Trời, đèn, sàn, đồ bày và hiệu ứng của từng sảnh | `themes` `reach` `groundPicture` |
| `public/fame-tips.js` | Mẹo ở màn tải | `fameTips` |
| `public/fame.css` | Giao diện sảnh |  |
| `public/fame.js` | Màn Sảnh Danh Vọng: đổi sảnh, xem một người, top 10, thả tim | `halls` `openTable` |
| `public/tiny-shapes.js` | Mười sáu hình nhỏ màu trắng (tim, sao, cánh hoa, dấu chân...) dùng chung cho Sảnh Danh Vọng và màn ăn mừng | `shapes` `draws` |
| `scripts/build-fame-art.mjs` | Vẽ ảnh `fame-hall.webp` cho nút ở sảnh và màn tải |  |
| `worker/fame.js` | Bảng danh vọng, tính lại theo phút, nhận tim | `fameApi` |
| `tests/fame.test.mjs` | Chấm điểm, xếp hạng, tim và hồ sơ bị khóa |  |
<!-- hết tệp -->
