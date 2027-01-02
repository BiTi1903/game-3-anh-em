# Chụp ảnh

Chụp một mình trong Thời trang và phòng ảnh nhóm.

Đối chiếu tới commit `c1ed9b0`.

- `photo()` trong `photo.js` dựng nhân vật, nền theo bộ đồ (`fashion-scenes.js`), tư thế và món đang cầm (`photo-hold.js`).
- Với bộ có cảnh 3D, khung ngắm để trong suốt cho nền 3D đứng sau. Lúc chụp, `hallShot` vẽ lại cảnh ở 1800 x 2250. Không có thì dùng ảnh `runway-*.webp`.
- `enterBooth` trong `booth.js` là phòng ảnh nhóm: mỗi người gửi tư thế, chủ phòng bấm chụp bằng lệnh `snap` của `/api/room`, mọi máy vẽ cùng một ảnh.
- `pictureChoices` trong `picture-choices.js` là hàng hình để bấm, dùng cho cả hai phòng ảnh. Tư thế và biểu cảm lấy hình từ tờ `art/fitting-*` của tủ đồ, phòng ảnh chỉ đưa món đã có.
- Khi có người mở phòng ảnh nhóm, khách trong phòng thấy thông báo và nút vàng ở sảnh thành **Vào chụp ảnh** (`party` trong `lobby-front.js`).
- Lưu ảnh đi qua `photo-export.js`. Trên Android WebView phải dùng data URL dưới 16 triệu ký tự, trên web dùng blob.
- Tổ Ấm, Bếp và Đảo Pet cũng lưu ảnh bằng `photoLink`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/booth-art.js` | Nền, bộ lọc, sticker của ảnh nhóm | `themes` `filters` `stickerNames` `freshStyle` `stamp` `boothArt` |
| `public/booth.css` | Phòng ảnh nhóm |  |
| `public/booth.js` | Phòng ảnh nhóm | `enterBooth` |
| `public/photo-export.js` | Xuất ảnh, có đường riêng cho Android | `photoURL` `releasePhoto` `photoLink` |
| `public/photo-hold.js` | Tay cầm món trong ảnh | `hold` `portraitMotion` |
| `public/photo.js` | Chụp một mình trong Thời trang | `photo` |
| `public/picture-choices.js` | Hàng hình nhỏ để chọn tư thế, biểu cảm, phông, đạo cụ trong hai phòng ảnh | `propArt` `angleArt` `swatch` `pictureChoices` |
<!-- hết tệp -->
