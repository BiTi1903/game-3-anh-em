# Âm thanh

Tiếng nút, tương tác, giọng Pet, tiếng nền và nhạc.

Đối chiếu tới commit `a730c08`.

Cách làm, công thức và nguồn bản thu nằm ở [AUDIO.md](../../AUDIO.md). Đọc tệp đó trước khi đổi tiếng.

- Màn hình gọi `tone('tên')`. Tên khai trong `sound-cues.js`. Nút không có tiếng riêng tự phát tiếng chung, nút cần im thì thêm `data-quiet`.
- Tiếng nền chọn theo trang trong `sound-scene.js`: Vườn Hộ Vệ đọc `data-world`, Tổ Ấm đọc `data-sky`.
- Sảnh không có tiếng nền, chỉ có nhạc riêng bốn đoạn do `scripts/sound/song.py` soạn. Thời tiết Tổ Ấm phải tắt khi rời Tổ Ấm.
- `sound-list.js` và `public/art/sound/*.bin` là sản phẩm của `scripts/sound/pack.py`, không sửa tay, không mở đọc.
- Người chơi chỉnh riêng Hiệu ứng, Tiếng pet, Nhạc nền.

## Kiểm thử
`node --test tests/sound.test.mjs`. Sau `npm run build:github` thì `node scripts/check-sound.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/score.js` | Nhạc viết bằng Web Audio và bộ trộn | `nightScore` `mixer` |
| `public/sound-bank.js` | Tải và giải mã gói âm | `known` `takesOf` `packOf` `openPack` `firstSound` `soundBank` |
| `public/sound-cues.js` | Bảng tên tiếng | `cue` |
| `public/sound-list.js` | Tự sinh, không sửa tay | `packs` `airs` `song` |
| `public/sound-scene.js` | Tiếng nền theo nơi | `sceneOf` `packsFor` `sceneAir` |
| `public/sound.js` | `soundscape` và `tone`: phát tiếng, tiếng nút chung | `soundscape` |
| `scripts/sound/air.py` | Tiếng nền |  |
| `scripts/sound/fetch.py` | Tải bản thu gốc |  |
| `scripts/sound/fx.py` | Nút, vườn, bếp, trò nhỏ |  |
| `scripts/sound/guard.py` | Vườn Hộ Vệ |  |
| `scripts/sound/pack.py` | Đóng gói và ghi `sound-list.js` |  |
| `scripts/sound/pets.py` | Giọng 42 Pet |  |
| `scripts/sound/sfx.py` | Hàm cắt và chỉnh âm |  |
| `scripts/sound/song.py` | soạn nhạc sảnh bốn đoạn từ mẫu nhạc cụ CC0 |  |
| `scripts/sound/tune.py` | Nhạc cụ Tổ Ấm |  |
| `scripts/check-sound.mjs` | Trình duyệt: đo từng tiếng |  |
| `tests/sound.test.mjs` | Mọi tên tiếng đều có bản thu |  |
<!-- hết tệp -->
