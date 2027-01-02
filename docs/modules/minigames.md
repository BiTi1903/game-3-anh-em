# Trò chơi nhỏ

Đấu súng, Bom Hoa, Mê cung, Caro, Tiến lên, Bida và Tìm màu.

Đối chiếu tới commit `9a8efa5`.

| Trò | Màn hình | Luật | Mở từ |
| --- | --- | --- | --- |
| Đấu súng | `play.js`, vẽ ở `arcade.js` | trong `play.js`, số ở `arena-config.js` | `loadArena` |
| Bom Hoa | `bloom.js` | `bloom-rules.js` | `loadBloom` |
| Mê cung | `maze.js` | `garden.js` | `openMaze` |
| Caro | `duels.js` | `caro.js`, `worker/ranked.js` | `loadDuels` |
| Tiến lên | `card-table.js` | `tien-len.js`, `worker/card-room.js` | `openSide` |
| Bida | `pool.js` | `pool-physics.js`, `worker/pool-room.js` | `openSide` |
| Tìm màu | `color-game.js` | cùng tệp | `playPuzzle` |

## Dữ liệu và luật
- Thưởng ở `battle-rewards.js`, thời gian mỗi lượt ở `turn-clock.js`.
- Bản đồ gọi theo số, số đã bỏ không dùng lại (`arenaNames`, `bloomMaps`).
- Bom Hoa và Mê cung tạo từ hạt giống hoặc mã phòng, nên mọi máy phải ra cùng một sân.
- Bida chạy vật lý 120 Hz và máy chủ tính lại cú đánh bằng cùng mã.

## Dễ sai
- Đồng hồ lượt ở `turn-clock.js` ghi riêng con số khi có lớp `cardClock` (Tiến lên), nơi khác ghi kèm chữ giây.
- Rời ván trên một máy ở Tiến lên và Bida phải hỏi trước. Lúc đang hỏi thì đồng hồ và lượt của máy đứng lại, ở lại thì cộng bù giờ.
- Kết quả Đấu súng và Bom Hoa vẽ ở `lobby-match.js` (`standings`, `ending`). `ui.afterSave` là việc làm sau khi lưu xong: về sảnh hoặc chơi lại.
- `garden.js` có `stepBack` để camera Mê cung lùi khi sát tường, đo bằng cùng tia với lúc sơn tường (`trace`).
- Lớp phủ Tìm màu chỉ đục khi chưa có lớp `ended`, để người chơi thấy ô khác màu sau khi hết giờ.
- `garden.js` là mê cung, không phải nông trại.
- Đổi luật Tiến lên hay bida là đổi cả máy chủ, vì `worker/` nhập cùng tệp.
- Trận chơi một mình và trận nhiều người đi qua cùng vòng lặp, thử cả hai.

## Kiểm thử
`node --test tests/combat.test.mjs tests/arcade.test.mjs tests/bloom.test.mjs tests/garden.test.mjs tests/side-games.test.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/arcade-art.js` ~300 | Hình nhân vật, súng, trời của trận | `ink` `oval` `skyline` `fighterIcon` `finishes` `blasterIcon` `flashSprite` `energySprite` |
| `public/arcade.js` | Vẽ trận đấu súng kiểu pixel | `arcadeCamera` `preparePixel` `createArcade` |
| `public/arena-config.js` | Bản đồ, súng, máu; mã bản đồ không dùng lại | `arenaNames` `arenaMaps` `bloomMapIds` `mazeLevels` `mapOpen` `arena` `guns` `gunStats` `unit` `coverHeight` `themes` `seas` |
| `public/bloom-items.js` | Tên, hình vật phẩm và trang cách chơi | `pickups` `effects` `guide` |
| `public/bloom-rules.js` | Luật Bom Hoa, bản đồ, vật phẩm | `bloom` `bloomMaps` `newSeed` `CRATE` `bonus` `bloomWorld` `blast` `bloomTick` |
| `public/bloom-scenery.js` | Cảnh quanh sân Bom Hoa | `tone` `paintLand` `boardEdge` |
| `public/bloom.js` ~400 | Bom Hoa: màn hình và vòng lặp | `guide` `newSeed` `mapMenu` `drawPreviews` `bloomGame` |
| `public/card-table.js` | Tiến lên: màn hình | `openTable` |
| `public/caro.js` | Luật thắng Caro | `side` `winningLine` |
| `public/color-game.js` | Tìm màu | `colorRound` `bootColor` |
| `public/garden.js` | Tạo mê cung từ mã phòng; tên cũ, không phải nông trại | `sizes` `raceGarden` `mazeRecord` `garden` `timeCode` `maze` `vanishMs` `cleanPaint` `runner` |
| `public/maze-actions.js` | Sơn đánh dấu và hiện đường | `mazeActions` |
| `public/maze-scenery.js` | Tường cây, lối đi, trời | `hedgeTexture` `pathTexture` `lampTexture` `panels` `skyDome` |
| `public/maze.css` | Mê cung |  |
| `public/maze.js` ~600 | Mê cung 3D | `gardens` `previewGardens` `startMaze` |
| `public/play.js` ~600 | Đấu súng: luật trận, máy, điều khiển, vòng lặp | `arenaNames` `gunStats` `preparePixel` `maxHealth` `miniMap` `boost` `relativeMove` `localInput` `advanceShot` `chargedShot` `gameFrame` `receiveFrame` `damageDirection` `resetInput` và 3 tên khác |
| `public/pool-physics.js` | Vật lý bida, dùng chung với máy chủ | `R` `W` `H` `step` `rack` `live` `placeCue` `expireShot` `aimContact` `strike` `physics` |
| `public/pool.js` ~300 | Bida: màn hình | `rack` `physics` `strike` `openTable` |
| `public/tables.css` | Bàn chơi trong `#tableGames` |  |
| `public/tien-len.js` | Luật Tiến lên | `combination` `beats` `deal` `validPlay` `suggest` `playCards` `expireTurn` |
| `tests/arcade.test.mjs` | Hình và tầm bắn |  |
| `tests/bloom.test.mjs` | Bom Hoa |  |
| `tests/combat.test.mjs` | Trận đấu súng |  |
| `tests/garden.test.mjs` | Mê cung |  |
| `tests/side-games.test.mjs` | Tiến lên, bida |  |
<!-- hết tệp -->
