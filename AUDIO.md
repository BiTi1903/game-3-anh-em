# Âm thanh Đảo Bí Ẩn

## Nguồn

41 mẫu trích từ các bộ âm thanh [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) do tác giả đăng trên OpenGameArt. Game phát tệp cục bộ, không gọi trang của tác giả.

| Tác giả | Bộ âm thanh | Mẫu gốc |
|---|---|---|
| Kenney | [Interface Sounds](https://opengameart.org/content/interface-sounds) | drop_002, glass_002, scroll_003, pluck_001, error_004, confirmation_001 |
| Kenney | [50 RPG Sound Effects](https://opengameart.org/content/50-rpg-sound-effects) | bookFlip2, bookOpen, cloth1, cloth3, handleCoins, beltHandle1, chop, knifeSlice2, footstep03, metalClick, metalLatch, metalPot3, bookPlace2, doorOpen_2 |
| rubberduck | [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) | plop_01, plop_02, dishes_02, glass_04, glass_01, bell_01, gong_02, splash_01, wooden_01, hit_02, shot_01, explosion, paper_04 |
| rubberduck | [100 CC0 SFX 2](https://opengameart.org/content/100-cc0-sfx-2) | sfx100v2_loop_water_01, sfx100v2_air_02, sfx100v2_footstep_wet_01, sfx100v2_loop_water_03, sfx100v2_stones_01 |
| rubberduck | [80 CC0 Creature SFX 2](https://opengameart.org/content/80-cc0-creture-sfx-2) | monster_10, slime_03 |
| AntumDeluge | [Kitten Mew](https://opengameart.org/content/kitten-mew) | kitten_mew-1.wav |

## Bản thu động vật

11 đoạn trích từ Wikimedia Commons. Mỗi bản đã được cắt, lọc dải âm, làm mềm hai đầu, cân mức, chuyển mono và nén. Game thay đổi nhẹ tốc độ phát theo cấp và cử chỉ. Các bản chỉnh sửa trong nhóm này được chia sẻ theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Giấy phép gốc của từng nguồn được ghi bên dưới. Việc ghi nguồn không hàm ý tác giả bảo trợ game.

| Bản thu | Tác giả và nguồn | Giấy phép gốc |
|---|---|---|
| [Lionroar.wav](https://commons.wikimedia.org/wiki/File:Lionroar.wav) | Jonathan Growcott, Alex Lobora, Andrew Markham, Charlotte E. Searle, Johan Wahlström, Matthew Wijers, Benno I. Simmons · [bài nghiên cứu](https://doi.org/10.1002/ece3.72474) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [439280 schots angry-tiger.wav](https://commons.wikimedia.org/wiki/File:439280_schots_angry-tiger.wav) | schots | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Purring cat.oga](https://commons.wikimedia.org/wiki/File:Purring_cat.oga) | Mysid | Phạm vi công cộng |
| [Lautäußerung Kaninchen.flac](https://commons.wikimedia.org/wiki/File:Laut%C3%A4u%C3%9Ferung_Kaninchen.flac) | Fiver, der Hellseher | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Red Fox W1CDR0001529 BD12](https://commons.wikimedia.org/wiki/File:Red_Fox_%28Vulpes_vulpes%29_%28W1CDR0001529_BD12%29.ogg) | Aubrey John Williams · © The British Library Board | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Red Deer W1CDR0001424 BD3](https://commons.wikimedia.org/wiki/File:Red_Deer_%28Cervus_elaphus%29_%28W1CDR0001424_BD3%29.ogg) | Lawrence Shove · © The British Library Board | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Wiehern.ogg](https://commons.wikimedia.org/wiki/File:Wiehern.ogg) | Hü | Phạm vi công cộng |
| [Screaming Hawk.wav](https://commons.wikimedia.org/wiki/File:Screaming_Hawk.wav) | PsychoBird | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| [Indian Peafowl.ogg](https://commons.wikimedia.org/wiki/File:Indian_Peafowl.ogg) | Gypsypkd | Phạm vi công cộng |
| [Humpback whale moo.ogg](https://commons.wikimedia.org/wiki/File:Humpback_whale_moo.ogg) | National Park Service, Glacier Bay | Phạm vi công cộng |
| [Killer whale simple.ogg](https://commons.wikimedia.org/wiki/File:Killer_whale_simple.ogg) | National Park Service, Glacier Bay | Phạm vi công cộng |

## Phối âm và bảo trì

9 tiếng nút được tổng hợp riêng từ các âm trầm ngắn và nhiễu lọc. Các nút cùng nhóm dùng chung mẫu và cao độ.

Các mẫu được cắt khoảng lặng, cân mức theo năng lượng, làm mềm đầu và đuôi, ghép cách nhau 100 ms rồi nén MP3 mono 24 kHz, 80 kbps. Khi thay bộ âm, cập nhật đường dẫn theo 10 ký tự đầu của SHA-256 và cặp thời điểm bắt đầu, thời lượng (giây) trong `public/clips.js`. Bộ âm nằm trong nhóm tải cơ bản. Nếu đang tải hoặc giải mã thất bại, game vẫn tổng hợp tiếng bằng Web Audio.

- `public/foley.js` ghép tiếng vật liệu vào thao tác. `public/effects.js` tạo nốt, tiếng động và tín hiệu kết quả.
- `public/pet-voices.js` dùng bản thu đơn cho tiếng gọi tự nhiên. Pet kỳ ảo được phối thêm âm tổng hợp, ví dụ cá heo hồng dùng bản thu cá voi sát thủ. Giọng thay đổi theo cấp và mốc trong `public/pet-traits.js`. Các hiệu ứng của Pet dùng thanh Tiếng pet, kể cả khi tua lại tiến hóa.
- `public/island-score.js` phát giai điệu theo khu vực. Khi Pet lên tiếng, nhạc dịu xuống. Mê cung và đấu súng dùng bản nhạc riêng trong `public/score.js`.
- Chạy `node --test tests/sound.test.mjs` để kiểm tra chỉ mục, mốc tiến hóa và âm thanh dự phòng. Sau khi dựng web, chạy `node scripts/check-sound.mjs` để kiểm tra tín hiệu Web Audio trong Chromium.
