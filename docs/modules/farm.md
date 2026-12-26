# Đảo Mây (nông trại)

Vườn, Xưởng, Giao hàng, Tàu mây, nhiệm vụ vườn và ghé thăm bạn.

Đối chiếu tới commit `a730c08`.

## Luồng chính
- Sảnh gọi `openFarm` trong `pet-farm.js` (qua `visitFarm` của `island.js`). Màn này dựng cả Đảo Mây lẫn Đảo Pet trong `#modal.farmView`, gồm năm thẻ Vườn, Xưởng, Giao hàng, Đảo Pet, Nhiệm vụ. `openVisits` là lối vào riêng khi chỉ ghé thăm.
- Nút trong màn mang `data-farm="tên"`. `interact(op)` xử lý bấm và mở bảng, `execute(op, n)` là chỗ thực sự đổi dữ liệu, `runBatch` cho các nút làm một chạm. `render()` vẽ lại cả thẻ, `tick()` chỉ cập nhật đồng hồ, `refreshPlots()` chỉ vẽ lại chậu.
- Mọi thay đổi dữ liệu đi qua `tend(user, id, action, index, crop)` trong `farm.js`. `id` là mã Pet làm việc đó, `0` là người chơi tự làm. Kéo hàng dùng `sweep`, làm hết dùng `waterAll`, `millAll`, `claimAll`, `feedPets`, `workIsland`.

## Dữ liệu và luật
- Bản lưu ở `user.farm`, luôn đọc qua `gardenState()`. Thêm trường mới thì phải thêm ở đó, nếu không trường sẽ mất ở lần lưu sau.
- `farm.harvests` là **điểm vườn**, không phải số lần hái. Mốc mở nằm ở `gates` trong `farm-catalog.js`.
- Ngày tính theo giờ Việt Nam (`farmDay`). Mỗi tầng có 3 chậu một hàng, mở tối đa 4 hàng. Mã chậu đi qua `potKey`, `tierOf`, `rowOf`, đừng tự tính.
- Sao, hạt hiếm, phần ăn nằm trong `user.farm`. Ngọc nằm trong `user.aquarium`. Vàng và EXP nằm ở `user`.

## Dễ sai
- Máy chủ phát lại đúng từng thao tác bằng chính `farm.js`. Luật mới phải cho cùng kết quả với cùng giờ và cùng thứ tự. Không dùng `Math.random()` hay `Date.now()` trong luật, dùng `drawFor(user)` và tham số `now`.
- Không đổi thứ tự cây, công thức, đơn hàng, loài Pet: bản lưu giữ số thứ tự.
- Thao tác `feed`, `feedOne`, `snack`, `treat` đã bỏ, chỉ còn để phát lại nhật ký của máy cũ.
- Món đang giữ cho đơn đã ghim không được dùng khi xay hết hoặc cho cả đảo ăn (tham số `keep`).

## Kiểm thử
`node --test tests/cloud-farm.test.mjs tests/cloud-journey.test.mjs tests/batch-care.test.mjs tests/ecosystem.test.mjs`. Đổi giao diện thì chạy thêm `npm run build:github && npm run test:ui:islands`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/farm-art.js` | Icon và hình từ các tấm ảnh ghép của nông trại | `farmIcon` `gleam` `aura` `art` `emblem` `outingMark` |
| `public/farm-catalog.js` | Bảng cây, công thức, tầng, mốc mở, điểm vườn, hạt hiếm. Không đổi thứ tự hàng | `gates` `gardenLevels` `helping` `seeding` `seedPrice` `rareEffort` `scoreRule` `oldScores` `gardenScore` `scoreLimit` `catalog` |
| `public/farm-controls.js` | Nút, đồng hồ đếm ngược, cách viết thời gian trong màn vườn | `time` `brief` `span` `button` `timer` `updateTimers` |
| `public/farm-numbers.js` | Giá, thời gian, thưởng của kho, lò, đơn hàng, Tàu mây, tăng tốc, nhiệm vụ vườn, Pet, công trình | `store` `oven` `press` `requests` `trade` `freight` `grow` `research` `rare` `perks` `perkMinutes` `speedups` `boosts` `foodTrades` và 12 tên khác |
| `public/farm-screen.js` | Nút toàn màn hình của bản đồ | `mapScreen` |
| `public/farm-visits.js` | Ghé thăm vườn, đảo và bể cá của bạn; tưới giúp, gửi quà | `visits` |
| `public/farm.css` ~900 | Khung chung của `#modal.farmView`: vườn, xưởng, bến hàng, đảo |  |
| `public/farm.js` ~1100 | Luật vườn và Đảo Pet: `gardenState` đọc bản lưu, `tend` chạy mọi thao tác, các hàm tính sẵn cho giao diện. Máy chủ dùng chung | `eggs` `parentsNeeded` `gates` `gardenLevels` `helping` `seeding` `seedPrice` `requests` `freight` `speedups` `foodTrades` `levels` `routes` `habitats` và 121 tên khác |
| `public/garden-guide.js` | Tên Pet đang nuôi, món cần tiếp theo, đơn đã ghim | `petName` `nextFood` `pinned` |
| `public/garden-plots.js` | Vẽ chậu cây theo giai đoạn | `cropPicture` `paintPlots` |
| `public/garden-view.js` | Vuốt gieo, tưới, hái theo hàng và cuộn giữa các tầng | `gardenGestures` |
| `public/legend.js` | Thẻ cây trồng và dòng giải thích trong trang "?" | `unseen` `cropTag` `legendRow` `legend` |
| `public/life-status.js` | Việc cần làm ở ba đảo, để sảnh báo | `lifeStatus` `watchLife` |
| `public/orchard.js` | Hình cối xay, nhà cửa ở rìa mỗi tầng | `landmark` |
| `public/pet-farm.js` ~2400 | Màn hình chung của Đảo Mây và Đảo Pet: `openFarm` dựng các thẻ Vườn, Xưởng, Giao hàng, Đảo Pet, Nhiệm vụ; `openVisits` ghé thăm từ sảnh | `openVisits` `openFarm` |
| `public/planters.js` | Kiểu chậu, mầm và quả | `potStyle` `sprout` `produce` |
| `public/play-guide.css` | Lớp hướng dẫn và bàn tay chỉ |  |
| `public/play-guide.js` | Hướng dẫn lần đầu ở vườn và bể cá, có bàn tay chỉ | `firstCrop` `reefNeeds` `reefHints` `tankStep` `lockTool` `playGuide` |
| `public/versus.js` | Khung so sánh trước và sau khi nâng cấp | `arrow` `versusRows` `versus` |
| `scripts/garden-atlas.mjs` | Vẽ lại ảnh mầm cây |  |
| `scripts/measure-map.mjs` | Đo thời gian mở bản đồ, không phải đạt hay hỏng |  |
| `scripts/planters.py` | Blender: vẽ ảnh chậu |  |
| `scripts/check-islands.mjs` ~400 | Trình duyệt: thao tác nhanh của ba đảo |  |
| `tests/batch-care.test.mjs` | Tưới hết, xay hết, nhận hết, cho cả đảo ăn |  |
| `tests/clock.test.mjs` | Giờ máy chủ và thao tác lúc đồng hồ máy sai |  |
| `tests/cloud-farm.test.mjs` | Vườn từ đầu tới cuối: bản lưu cũ, trứng, nhiệm vụ, đảo, lò |  |
| `tests/cloud-journey.test.mjs` | Giao hàng, thám hiểm, Tàu mây, công trình |  |
| `tests/ecosystem.test.mjs` | Vườn, Pet và cá dùng chung tài nguyên |  |
| `tests/first-steps.test.mjs` | Hướng dẫn lần đầu |  |
<!-- hết tệp -->
