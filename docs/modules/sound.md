# Âm thanh

Tiếng nút, tương tác, giọng Pet, tiếng nền và nhạc.

Đối chiếu tới commit `5503d6e`.

Cách làm, công thức và nguồn bản thu nằm ở [AUDIO.md](../../AUDIO.md). Đọc tệp đó trước khi đổi tiếng.

- Màn hình gọi `tone('tên')`. Tên khai trong `sound-cues.js`. Nút không có tiếng riêng tự phát tiếng chung, nút cần im thì thêm `data-quiet`.
- Tiếng nền chọn theo trang trong `sound-scene.js`: Vườn Hộ Vệ đọc `data-world`, Tổ Ấm đọc `data-sky` và `data-season`.
- Không tiếng nào được lặp đều. Bảng `places` ghi mỗi nơi có nền nào và những tiếng nào ghé qua: chờ bao lâu, kêu mấy lần, to nhỏ. Mọi lựa chọn đi qua `deck()` để không trúng bản vừa phát. Đừng thêm tiếng nền chạy vòng cố định.
- Sảnh không có tiếng nền, chỉ có nhạc riêng tám đoạn do `scripts/sound/song.py` soạn, thứ tự bốc thăm, thỉnh thoảng nghỉ. Thời tiết Tổ Ấm phải tắt khi rời Tổ Ấm, kể cả khi trời đang chuyển.
- Trong Tổ Ấm trời đổi thì tiếng nền chuyển dần khoảng 10 giây. Đổi nơi thì tắt trong khoảng nửa giây.
- `vary` trong `sound-cues.js` là độ lệch cao độ mỗi lần phát. Tiếng có giai điệu (`tunes`, `t.*`) phải lệch rất ít, nếu không sẽ nghe sai nốt.
- `sound-list.js` và `public/art/sound/*.bin` là sản phẩm của `scripts/sound/pack.py`, không sửa tay, không mở đọc. Riêng `keys-*.bin` và `sound-keys-list.js` do `scripts/sound/keys.py` làm, chỉ tải khi người chơi ngồi vào nhạc cụ ở Tổ Ấm.
- Người chơi chỉnh riêng Hiệu ứng, Tiếng Pet, Nhạc nền.

## Kiểm thử
`node --test tests/sound.test.mjs`. Sau `npm run build:github` thì `node scripts/check-sound.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/score.js` | Nhạc viết bằng Web Audio và bộ trộn | `nightScore` `mixer` |
| `public/sound-bank.js` | Tải và giải mã gói âm | `known` `takesOf` `packOf` `openPack` `firstSound` `soundBank` |
| `public/sound-chance.js` | Bốc thăm không trùng lần trước, chọn số ngẫu nhiên trong khoảng | `between` `deck` |
| `public/sound-cues.js` | Bảng tên tiếng | `cue` |
| `public/sound-keys-list.js` | Tự sinh: phím nào có bản thu, theo từng nhạc cụ | `recorded` |
| `public/sound-keys.js` | Nhạc cụ đánh từng phím: tải bản thu, chỉnh cao thấp, vang trong phòng | `instruments` `nearest` `keyboard` |
| `public/sound-list.js` | Tự sinh, không sửa tay | `packs` `airs` `song` |
| `public/sound-scene.js` | Tiếng nền theo nơi | `places` `sceneOf` `packsFor` `sceneAir` |
| `public/sound.js` | `soundscape` và `tone`: phát tiếng, tiếng nút chung | `soundscape` |
| `scripts/sound/air.py` | Tiếng nền đều, không có tiếng nào nổi lên |  |
| `scripts/sound/cars.py` | Tiếng khởi động của siêu xe Tổ Ấm, tính ra từ thứ tự nổ của từng loại máy, không dùng bản thu |  |
| `scripts/sound/fetch.py` | Tải bản thu gốc |  |
| `scripts/sound/fx.py` | Nút, vườn, bếp, trò nhỏ |  |
| `scripts/sound/guard.py` | Vườn Hộ Vệ |  |
| `scripts/sound/horns.py` | Kèn riêng của từng xe Tổ Ấm, cắt ghép từ bản thu còi thật CC0, phẩm càng cao còi càng dày |  |
| `scripts/sound/keys.py` | Tám bộ tiếng nhạc cụ từ kho VCSL |  |
| `scripts/sound/more.py` | Bản thu thêm cho tiếng hay nghe, sấm, rồng gầm, cá voi |  |
| `scripts/sound/pack.py` | Đóng gói và ghi `sound-list.js` |  |
| `scripts/sound/pets.py` | Giọng 42 Pet |  |
| `scripts/sound/sfx.py` | Hàm cắt và chỉnh âm |  |
| `scripts/sound/song.py` | Soạn nhạc sảnh tám đoạn từ mẫu nhạc cụ CC0 |  |
| `scripts/sound/tune.py` | Nhạc cụ Tổ Ấm |  |
| `scripts/sound/wild.py` | Từng tiếng lẻ của mỗi nơi: chim, dế, ếch, cú, gió, giọt mưa |  |
| `scripts/check-sound.mjs` | Trình duyệt: đo từng tiếng |  |
| `tests/sound.test.mjs` | Mọi tên tiếng đều có bản thu |  |
<!-- hết tệp -->
