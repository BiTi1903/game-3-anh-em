# Âm thanh Đảo Bí Ẩn

Tiếng trong game cắt từ bản thu thật rồi chỉnh cao độ, độ dài và ghép lớp. Nhạc ở sảnh là bản nhạc riêng của game, hòa âm trong `scripts/sound/song.py`. Nhạc mê cung và bắn súng viết bằng Web Audio trong `public/score.js`.

## Trong game

| Tệp | Việc |
| --- | --- |
| `public/sound.js` | Phát tiếng. Màn hình gọi `tone('tên')`. Bấm nút nào không có tiếng riêng thì tự phát tiếng nút chung, nên nút mới không cần gắn gì. Muốn một nút im lặng, thêm `data-quiet`. Màn đăng nhập tự bật âm thanh trước, sảnh nhận tiếp bộ phát đó. |
| `public/sound-cues.js` | Bảng tên tiếng: dùng bản thu nào, to nhỏ, trễ bao lâu, cao thấp. |
| `public/sound-bank.js` | Tải gói âm khi cần, giải mã, bỏ bớt bản lâu không dùng. |
| `public/sound-scene.js` | Âm nền của từng nơi: bản nhạc ở sảnh, chim trong vườn, dế ban đêm, mưa, giông, bão, tuyết, lửa, dưới nước. |
| `public/sound-chance.js` | Bốc thăm như chia bài: hết lượt mới xáo lại, không trúng bản vừa phát. |
| `public/sound-list.js` | Danh sách tự sinh, không sửa tay. |
| `public/art/sound/*.bin` | Các gói âm, mỗi pet một gói. Mở game chỉ tải gói `ui` và đoạn nhạc đang phát ở sảnh, gói quà tải sau đó. |

Tên có dấu chấm (`g.hit`, `t.piano`, `o.car`) hoặc `fx:tên` gọi thẳng một bản thu. `tests/sound.test.mjs` báo lỗi nếu màn hình gọi tên không có.

Tiếng nền đi theo trang: Vườn Hộ Vệ đọc `data-world`, Tổ Ấm đọc `data-sky` của `.nest` (`sang`, `chieu`, `toi`, `mua`, `giong`, `bao` là bão tuyết, `tuyet`) và `data-season`. Mùa đông ít chim, không có dế. Thời tiết chỉ nghe ở trong Tổ Ấm: bước ra sảnh là tắt trong khoảng nửa giây, kể cả tiếng sấm đang vang.

Không có tiếng nào lặp đều:

- **Tiếng nền** gồm một lớp đều rất nhỏ và các tiếng lẻ. Lớp đều cắt thành từng khúc 8 đến 15 giây, bắt đầu ở chỗ bất kỳ, gối lên nhau, tai trái và tai phải khác nhau. Tiếng lẻ như chim, cu gáy, dế, ếch, cú, gió, giọt mưa chọn ngẫu nhiên bản thu, lúc kêu, số lần, xa gần và trái phải. Lâu lâu cả nơi im một lúc. Sửa ở bảng `places` trong `sound-scene.js`.
- **Tiếng bấm và tương tác** có nhiều bản thu thì không phát lại bản vừa rồi, mỗi lần cao thấp và to nhỏ lệch một chút.
- **Hộp nhạc Tổ Ấm** có bảy bài: "Ah vous dirai-je, maman" hai nửa, "Frère Jacques", "Ode to Joy" và "Für Elise" của Beethoven, bài ru của Brahms, đều đã hết bản quyền từ lâu, và một câu riêng của game.
- **Nhạc cụ tự đánh ở Tổ Ấm** có chín bộ tiếng `keys-*.bin`, chỉ tải khi ngồi vào đàn. `public/sound-keys.js` phát từng phím, phím không có bản thu thì chỉnh cao thấp từ phím gần nhất. Bạn cùng nhà nghe được: máy bạn nhận từng nốt chứ không nhận âm thanh, nên cũng tải bộ tiếng của nhạc cụ đó. 23 bài trong `public/nest-songs.js` đều là giai điệu đã hết bản quyền. Bộ trống (`keys-kit.bin`) lấy từ cùng kho VCSL (CC0): trống, tom, chập và chũm mỗi món một bản thu, trống lớn của dàn nhạc được cắt ngắn và thêm tiếng dùi để thành trống đạp.
- **Nhạc mê cung và bắn súng** bốc câu nhạc mới sau mỗi ô nhịp, đổi bè trầm sau mỗi bốn ô nhịp.

Bản nhạc sảnh gồm 8 đoạn, mỗi đoạn 8 nhịp ở tốc độ 72, dài 26,7 giây. Các đoạn cùng giọng Đô trưởng và cùng kiểu mở đầu nên nối theo thứ tự nào cũng khớp. Thứ tự bốc thăm, hết 8 đoạn mới xáo lại. Sau 4 đến 7 đoạn nhạc nghỉ 10 đến 26 giây. Vào trò chơi rồi quay ra thì nhạc chơi đoạn kế tiếp. Muốn sửa giai điệu hay hợp âm, sửa các dòng nốt trong `song.py` rồi đóng gói lại.

Trong **Cài đặt → Âm thanh**: thanh **Hiệu ứng** chỉnh nút và tương tác, **Tiếng pet** chỉnh pet, **Nhạc nền** chỉnh nhạc và tiếng nền của từng nơi.

## Làm lại hoặc thêm tiếng

Công thức nằm trong `scripts/sound/`: `pets.py` (42 pet), `fx.py` (nút, vườn, bếp, trò nhỏ), `guard.py` (Vườn Hộ Vệ), `tune.py` (nhạc cụ, đồ ngoài trời), `more.py` (bản thu thêm cho tiếng hay nghe), `air.py` (lớp nền đều), `wild.py` (tiếng lẻ của từng nơi), `song.py` (nhạc sảnh). Chạy trong một thư mục trống:

```
pip install numpy scipy librosa soundfile
python <kho>/scripts/sound/fetch.py
python <kho>/scripts/sound/pack.py <kho>/public/art/sound <kho>/public/sound-list.js
```

Cần `ffmpeg` có `rubberband` và `libmp3lame`. Chạy lại ra đúng các tệp cũ nếu công thức không đổi.

Tám bộ tiếng nhạc cụ làm riêng: tải kho VCSL về rồi chạy `python3 scripts/sound/keys.py <thư mục VCSL> public/art/sound public/sound-keys-list.js`.

Kiểm tra: `node --test tests/sound.test.mjs`. Sau `npm run build:github`, `node scripts/check-sound.mjs` đo mọi tiếng trong Chromium (không câm, không vỡ, vang ngay khi bấm) rồi thử trong game.

## Nguồn

Còi của từng xe Tổ Ấm (`h.<mã xe>`) do `scripts/sound/horns.py` cắt ghép từ bản thu còi thật CC0 của FSD50K, ghi trong `scripts/sound/sources.json`. Chỉ còi bóp, klaxon, còi thổi và còi máy cày là tính ra. Không có hợp âm hay giai điệu. Siêu phẩm là còi lớn nhiều kèn, có tiếng vang ngoài trời. Xe mới phải thêm còi ở đây, `tests/sound.test.mjs` báo nếu thiếu, trùng hoặc sai phẩm. Dựng lại riêng hai gói: thêm `horn call` sau lệnh `scripts/sound/pack.py`.

Tiếng khởi động của sáu siêu xe (`o.hyper`, `o.limo`, `o.wyrm`, `o.nova`) do `scripts/sound/cars.py` tính ra, không dùng bản thu nào.

Chỉ dùng bản thu CC0 hoặc thuộc phạm vi công cộng. Tên, tác giả và địa chỉ từng bản nằm ở `scripts/sound/sources.json`.

- [FSD50K](https://huggingface.co/datasets/Fhrozen/FSD50k), chỉ lấy các bản ghi CC0 của Freesound.
- [VCSL](https://github.com/sgossner/VCSL) của Versilian Studios, CC0: các bộ tiếng nhạc cụ `keys-*`.
- [National Park Service, Yellowstone](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm): nai, cáo, đại bàng, sếu, chim lặn, bò rừng.
- [NOAA Fisheries](https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals): cá voi lưng gù, cá heo đốm, hải cẩu.
- [Indian Peafowl](https://commons.wikimedia.org/wiki/File:Indian_Peafowl.ogg) của Gypsypkd trên Wikimedia Commons.

Các bản âm thanh cũ còn trong lịch sử [4532710](https://github.com/BiTi1903/game-3-anh-em/blob/4532710/AUDIO.md) và [fae0515](https://github.com/BiTi1903/game-3-anh-em/blob/fae0515/AUDIO.md).
