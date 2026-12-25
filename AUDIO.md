# Âm thanh Đảo Bí Ẩn

Tiếng trong game cắt từ bản thu thật rồi chỉnh cao độ, độ dài và ghép lớp. Nhạc nền vẫn viết bằng Web Audio trong `public/score.js`.

## Trong game

| Tệp | Việc |
| --- | --- |
| `public/sound.js` | Phát tiếng. Màn hình gọi `tone('tên')`. Bấm nút nào không có tiếng riêng thì tự phát tiếng nút chung, nên nút mới không cần gắn gì. Muốn một nút im lặng, thêm `data-quiet`. Màn đăng nhập tự bật âm thanh trước, sảnh nhận tiếp bộ phát đó. |
| `public/sound-cues.js` | Bảng tên tiếng: dùng bản thu nào, to nhỏ, trễ bao lâu, cao thấp. |
| `public/sound-bank.js` | Tải gói âm khi cần, giải mã, bỏ bớt bản lâu không dùng. |
| `public/sound-scene.js` | Tiếng nền nhẹ của từng nơi: sóng ở sảnh, chim trong vườn, dế ban đêm, mưa, bão, tuyết, lửa, dưới nước. |
| `public/sound-list.js` | Danh sách tự sinh, không sửa tay. |
| `public/art/sound/*.bin` | Các gói âm, mỗi pet một gói. Mở game chỉ tải gói `ui` và tiếng nền của sảnh. |

Tên có dấu chấm (`g.hit`, `t.piano`, `o.car`) hoặc `fx:tên` gọi thẳng một bản thu. `tests/sound.test.mjs` báo lỗi nếu màn hình gọi tên không có.

Tiếng nền đi theo trang: Vườn Hộ Vệ đọc `data-world`, Tổ Ấm đọc `data-sky` của `.nest` (`sang`, `chieu`, `toi`, `mua`, `bao`, `tuyet`).

Trong **Cài đặt → Âm thanh**: thanh **Hiệu ứng** chỉnh nút và tương tác, **Tiếng pet** chỉnh pet, **Nhạc nền** chỉnh nhạc và tiếng nền của từng nơi.

## Làm lại hoặc thêm tiếng

Công thức nằm trong `scripts/sound/`: `pets.py` (42 pet), `fx.py` (nút, vườn, bếp, trò nhỏ), `guard.py` (Vườn Hộ Vệ), `tune.py` (nhạc cụ, đồ ngoài trời), `air.py` (tiếng nền). Chạy trong một thư mục trống:

```
pip install numpy scipy librosa soundfile
python <kho>/scripts/sound/fetch.py
python <kho>/scripts/sound/pack.py <kho>/public/art/sound <kho>/public/sound-list.js
```

Cần `ffmpeg` có `rubberband` và `libmp3lame`. Chạy lại ra đúng các tệp cũ nếu công thức không đổi.

Kiểm tra: `node --test tests/sound.test.mjs`. Sau `npm run build:github`, `node scripts/check-sound.mjs` đo mọi tiếng trong Chromium (không câm, không vỡ, vang ngay khi bấm) rồi thử trong game.

## Nguồn

Chỉ dùng bản thu CC0 hoặc thuộc phạm vi công cộng. Tên, tác giả và địa chỉ từng bản nằm ở `scripts/sound/sources.json`.

- [FSD50K](https://huggingface.co/datasets/Fhrozen/FSD50k), chỉ lấy các bản ghi CC0 của Freesound.
- [National Park Service, Yellowstone](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm): nai, cáo, đại bàng, sếu, chim lặn, bò rừng.
- [NOAA Fisheries](https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals): cá voi lưng gù, cá heo đốm, hải cẩu.
- [Indian Peafowl](https://commons.wikimedia.org/wiki/File:Indian_Peafowl.ogg) của Gypsypkd trên Wikimedia Commons.

Các bản âm thanh cũ còn trong lịch sử [4532710](https://github.com/BiTi1903/game-3-anh-em/blob/4532710/AUDIO.md) và [fae0515](https://github.com/BiTi1903/game-3-anh-em/blob/fae0515/AUDIO.md).
