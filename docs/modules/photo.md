# Chụp ảnh

Chụp một mình trong Thời trang và phòng ảnh nhóm.

Đối chiếu tới commit `a730c08`.

- `photo()` trong `photo.js` dựng nhân vật, nền theo bộ đồ (`fashion-scenes.js`), tư thế và món đang cầm (`photo-hold.js`).
- `enterBooth` trong `booth.js` là phòng ảnh nhóm: mỗi người gửi tư thế, chủ phòng bấm chụp bằng lệnh `snap` của `/api/room`, mọi máy vẽ cùng một ảnh.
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
<!-- hết tệp -->
