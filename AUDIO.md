# Âm thanh Đảo Bí Ẩn

## Nguồn

56 mẫu trích từ các bộ âm thanh [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) do tác giả đăng trên OpenGameArt. Game phát tệp cục bộ, không gọi trang của tác giả.

| Tác giả | Bộ âm thanh | Mẫu gốc |
|---|---|---|
| Kenney | [Interface Sounds](https://opengameart.org/content/interface-sounds) | click_003, tick_002, select_006, select_002, click_005, toggle_002, back_002, open_001, close_003, drop_002, glass_002, scroll_003, pluck_001, error_004, confirmation_001 |
| Kenney | [50 RPG Sound Effects](https://opengameart.org/content/50-rpg-sound-effects) | bookFlip2, bookOpen, cloth1, cloth3, handleCoins, beltHandle1, chop, knifeSlice2, footstep03, metalClick, metalLatch, metalPot3, bookPlace2, doorOpen_2 |
| rubberduck | [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) | plop_01, plop_02, dishes_02, glass_04, glass_01, bell_01, gong_02, splash_01, wooden_01, hit_02, shot_01, explosion, spring_03, paper_04 |
| rubberduck | [100 CC0 SFX 2](https://opengameart.org/content/100-cc0-sfx-2) | sfx100v2_loop_water_01, sfx100v2_air_02, sfx100v2_footstep_wet_01, sfx100v2_loop_water_03, sfx100v2_stones_01 |
| rubberduck | [80 CC0 Creature SFX 2](https://opengameart.org/content/80-cc0-creture-sfx-2) | roar_04, roar_06, monster_10, breath_02, slime_03, bug_07, alien_09 |
| AntumDeluge | [Kitten Mew](https://opengameart.org/content/kitten-mew) | kitten_mew-1.wav |

## Phối âm và bảo trì

Các mẫu được cắt khoảng lặng, cân mức theo năng lượng, làm mềm đầu và đuôi, ghép cách nhau 100 ms rồi nén MP3 mono 24 kHz, 80 kbps. Khi thay bộ âm, cập nhật đường dẫn theo 10 ký tự đầu của SHA-256 và cặp thời điểm bắt đầu, thời lượng (giây) trong `public/clips.js`. Bộ âm nằm trong nhóm tải cơ bản. Nếu đang tải hoặc giải mã thất bại, game vẫn tổng hợp tiếng bằng Web Audio.

- `public/foley.js` ghép tiếng vật liệu vào thao tác. `public/effects.js` tạo nốt, tiếng động và tín hiệu kết quả.
- `public/pet-voices.js` phối tiếng gọi tổng hợp theo loài với các mẫu trên. Giọng thay đổi theo cấp và mốc trong `public/pet-traits.js`. Các hiệu ứng của Pet dùng thanh Tiếng pet, kể cả khi tua lại tiến hóa.
- `public/island-score.js` phát giai điệu theo khu vực. Khi Pet lên tiếng, nhạc dịu xuống. Mê cung và đấu súng dùng bản nhạc riêng trong `public/score.js`.
- Chạy `node --test tests/sound.test.mjs` để kiểm tra chỉ mục, mốc tiến hóa và âm thanh dự phòng. Sau khi dựng web, chạy `node scripts/check-sound.mjs` để kiểm tra tín hiệu Web Audio trong Chromium.
