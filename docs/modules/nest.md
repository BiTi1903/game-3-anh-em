# Tổ Ấm

Xây nhà, bày đồ, sơn, đơn khách, Kho báu, xe, thời tiết và thăm nhà bạn.

Đối chiếu tới commit `3d27d57`.

## Luồng chính
- Nút Tổ Ấm ở sảnh mở `cover()` của `nest-loading.js` ngay lập tức, rồi `openTable` trong `nest.js` dựng nhà phía sau.
- `nest.js` giữ trạng thái và chế độ (`setMode`): dạo chơi, trang trí, xây, sơn. `hands(canvas)` nhận chạm và kéo, `done()` chốt thay đổi, `spend(price)` trừ vàng.
- `nest-scene.js` vẽ và trả lời câu hỏi về vị trí (`itemAt`, `onFloor`, `wallAt`). HTML các bảng nằm ở `nest-view.js`.
- Đơn khách: `takeJob` mở phòng nháp, `judge` chấm, `deliver` trả thưởng. Bản nháp giữ ở `user.nestDrafts`.

## Dữ liệu và luật
- Bản lưu ở `user.nest`, đọc qua `nestState()`. `plan` là bản vẽ đã `encode()`, `own` số món đã mua, `skins` mẫu tường sàn, `shine` độ bóng, `jobs` số sao từng đơn, `look` kiểu tường, camera (`free` hoặc `back`), Pet đi theo, `guide` phần hướng dẫn đã học.
- Mã món, mẫu và số thứ tự đơn nằm trong bản lưu. Không đổi tên, không đổi thứ tự, đơn mới chỉ thêm ở cuối.
- Máy chủ kiểm tra bằng `validNest()` và trả về số vàng phải trừ. Món cuối của một bộ Kho báu là quà. Đơn khách quý mở theo hạng ở `nest-vip.js`.
- Cỡ đất từng cấp ở `nest-data.js`, rộng thêm theo nhóm **Đất của đảo nhà** (`nest.land`). Đất luôn chẵn ô quanh giữa đảo.
- Trời, giờ, mùa tính từ giờ chung trong `nest-weather.js`, nên bạn bè thấy cùng bầu trời. Người chơi không chỉnh được trời.

## Dễ sai
- Thêm trường vào `user.nest` phải sửa cả `nestState`, danh sách `keys` và `validNest`, nếu không máy chủ từ chối bản lưu (422).
- Đổi mẫu đồ hoặc hàng trong bảng thì chạy `node scripts/build-nest-art.mjs` để vẽ lại ảnh cửa hàng.
- Việc dựng nhà phải chia nhỏ bằng `sips()` để màn tải không đứng.
- Nhà bên cạnh (`nest-street.js`) theo cùng nút xem mái, tường, tầng và dùng chung bản đồ đèn (`joined`). Đổi cách xem hay ánh sáng thì xem cả nhà bên cạnh và lúc đang thăm.
- Người và Pet dùng chất liệu khác đồ trong nhà, độ sáng của họ do `brighten()` trong `nest-scene.js` đặt.

## Kiểm thử
`node --test tests/nest*.test.mjs`. Giao diện: `npm run build:github && npm run test:ui:nest`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/nest-acts.js` | Chữ, tiếng và tác dụng của từng món | `soundOf` `startOf` `hornOf` `demoOf` `effectsOf` |
| `public/nest-build.js` ~500 | Dựng tường, sàn, mái, đảo | `freeGroup` `tallRule` `buildWalls` `buildFloor` `forgetRoofs` `buildRoof` `buildIsland` `lampPicture` `roomsOf` `groundAt` |
| `public/nest-data.js` ~500 | Bảng đồ đạc, tường, sàn, mái, cấp nhà, đơn khách thường. Mã nằm trong bản lưu | `nestPay` `cats` `styles` `shopStyles` `kinds` `items` `walls` `floors` `roofs` `roofColors` `openings` `grounds` `skins` `tints` và 11 tên khác |
| `public/nest-guide.js` | Hướng dẫn từng bước bắt buộc | `chapters` `chapterNames` `guideHTML` `keepStop` `stopOf` `guide` |
| `public/nest-hands.js` | Chỗ đặt hợp lệ, hút vào tường, kéo xây và phá | `step` `headOf` `ridersOf` `spotOf` `carry` `settle` `hang` `onCeiling` `trouble` `openSpot` `openTop` `openWall` `span` `canCarry` và 12 tên khác |
| `public/nest-kit.js` | Bộ khối để tạo đồ, một món thành một lưới | `shade` `kit` |
| `public/nest-ladder.js` | Thứ tự mở món Kho báu, dùng chung với máy chủ | `reached` `placeOf` `isPrize` `ladder` `ladders` `mayBuy` `openNow` `fairLadder` |
| `public/nest-loading.js` | Màn tải từ sảnh vào nhà, chia nhỏ việc dựng | `painted` `sips` `cover` |
| `public/nest-models.js` ~400 | Mẫu đồ trong nhà | `models` `model` `hasWood` `forget` |
| `public/nest-motion.js` | Phần chuyển động và phát sáng của đồ | `pose` `glare` `bodyOf` `stir` `eachMesh` `boundsOf` |
| `public/nest-neighbours.js` | Ai ở cạnh ai | `rowOf` `besides` `neighbourhood` |
| `public/nest-orders.js` | Yêu cầu của khách, chấm sao, bản nháp phòng đơn | `levelOf` `limitOf` `lent` `jobRoom` `wishes` `indoor` `inRoom` `judge` `isVip` `openJobs` `jobReady` `newJobs` `jobOfDay` `payOf` và 5 tên khác |
| `public/nest-outdoor.js` ~300 | Mẫu xe và đồ ngoài sân | `outdoor` |
| `public/nest-outing.js` | Nút thao tác khi dạo chơi | `outingHTML` `outings` |
| `public/nest-paint.js` | Chất liệu, đèn, giờ trong ngày | `lamps` `outside` `dress` `paints` `bright` `person` `hours` `surroundings` |
| `public/nest-patterns.js` | Họa tiết hiếm | `N` `tone` `petals` `starAt` `tall` `gloss` `rare` `night` |
| `public/nest-pay.js` | Vàng và EXP Tổ Ấm trả | `nestPay` |
| `public/nest-play.js` | Lái xe, ngồi, nằm, chơi nhạc cụ | `rides` `acts` `canRide` `verbOf` `playground` |
| `public/nest-rules.js` | Luật nhà: `nestState`, `encode`/`decode` bản vẽ, phòng, điểm ấm cúng, `validNest` cho máy chủ | `storey` `cell` `edge` `lotOf` `inLot` `emptyHome` `addItem` `setWall` `setTile` `encode` `decode` `draft` `between` `roomsOf` và 18 tên khác |
| `public/nest-scene.js` ~500 | Cảnh 3D ngôi nhà: camera, chạm, nhân vật, Pet | `nestScene` |
| `public/nest-sculpt.js` | Tải tượng thú nặn bằng Blender | `clay` `loadClay` |
| `public/nest-skins.js` | Giấy tường, sàn, đất thường | `skinCanvas` `tallPaper` `texture` `skinMaterial` `forgetSkins` |
| `public/nest-sky.js` | Ánh sáng trời, mưa, tuyết | `airOf` `heavens` `roofPicture` `leafy` |
| `public/nest-street.js` | Cầu và đảo nhà bạn hai bên | `crossing` `planks` `mapBox` `joined` `street` |
| `public/nest-treasure.js` | Mười bộ Kho báu và mục tiêu | `goals` `sets` `setIds` |
| `public/nest-view.js` ~300 | HTML của bảng đồ, cửa hàng, đơn, trời và mùa | `icon` `money` `gold` `purse` `starRow` `petFace` `across` `shelves` `buildCells` `thumb` `skinCells` `tabsOf` `listOf` `tabRow` và 30 tên khác |
| `public/nest-vip.js` | Khách quý: hạng, đơn khó, cách mở | `everyday` `ranks` `reach` `ruleNames` `vipJobs` `starsOf` `rankOpen` `ordersOf` `orderOpen` `vipAllowed` |
| `public/nest-walk.js` | Đường đi được trong nhà và cầu thang | `walkways` |
| `public/nest-weather.js` | Giờ, mùa, tỉ lệ thời tiết theo giờ chung | `hourNames` `skyNames` `seasonNames` `climate` `openSky` `seasonAt` `weatherAt` `hourAt` `airNow` `nextSky` `partOf` `airWords` |
| `public/nest-wonders.js` | Mẫu món Kho báu | `wonders` |
| `public/nest.css` ~400 | Giao diện Tổ Ấm |  |
| `public/nest.js` ~1000 | Màn hình Tổ Ấm: `openTable`, các chế độ, kéo đặt đồ, sơn, đơn khách, thăm nhà | `openTable` |
| `scripts/build-nest-art.mjs` | Vẽ lại ảnh đồ, giấy tường, nhà mẫu sau khi đổi mẫu |  |
| `scripts/nest_sculpt.py` | Blender: nặn tượng thú |  |
| `scripts/check-nest.mjs` ~400 | Trình duyệt: xây, bày, đơn, hướng dẫn, thăm nhà |  |
| `tests/nest-builder.mjs` | Máy tự bày phòng, cho các bài test dùng |  |
| `tests/nest-guide.test.mjs` | Hướng dẫn |  |
| `tests/nest-orders.test.mjs` | Đơn khách |  |
| `tests/nest-play.test.mjs` | Xe và đồ chơi ngoài sân |  |
| `tests/nest-street.test.mjs` | Cầu sang nhà bạn |  |
| `tests/nest-weather.test.mjs` | Giờ, mùa, thời tiết |  |
| `tests/nest.test.mjs` | Luật nhà, giá, kiểm tra phía máy chủ |  |
<!-- hết tệp -->
