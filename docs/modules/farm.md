# Đảo Mây (nông trại)

Vườn, Xưởng, Giao hàng, Tàu mây, nhiệm vụ vườn và ghé thăm bạn.

Đối chiếu tới commit `9a6ddc6`.

## Luồng chính
- Sảnh gọi `openFarm` trong `pet-farm.js` (qua `visitFarm` của `lobby-isles.js`). Màn này dựng cả Đảo Mây lẫn Đảo Pet trong `#modal.farmView`, gồm năm thẻ Vườn, Xưởng, Giao hàng, Đảo Pet, Nhiệm vụ. `openVisits` là lối vào riêng khi chỉ ghé thăm.
- `openFarm` chỉ mở, đóng và nối các phần. `ui` là những gì đang hiện (thẻ, đảo, Pet đang chọn, `ui.f` là bản lưu vườn), khai báo một chỗ. `app` là thứ các phần cho nhau dùng.
- Mỗi tệp `farm-*.js` là một phần dạng `farmGarden(app)`: lấy từ `app` ở dòng đầu những gì phần **trước** nó đã đưa ra, gọi phần sau bằng `app.tên()` lúc chạy, rồi trả về những hàm phần khác cần. Thứ tự các phần nằm trong `pet-farm.js`. `tests/screen-parts.test.mjs` báo khi nối sai.
- Nút mang `data-farm="tên"`. `farm-taps.js` nghe mọi nút, xử lý việc chung, rồi chuyển cho `seedTaps`, `gardenTaps`, `workshopTaps`... Nút không ai nhận thì đi vào `execute(op, n)` trong `farm-actions.js`, chỗ đổi bản lưu. `runBatch` cho các nút làm một chạm.
- `render()` (`farm-pages.js`) vẽ lại cả thẻ, `tick()` (`farm-clock.js`) chỉ cập nhật đồng hồ, `refreshPlots()` (`farm-garden.js`) chỉ sửa chậu.
- Mọi thay đổi dữ liệu đi qua `tend(user, id, action, index, crop)` trong `farm.js`. `tend` gọi `applyStep` (`farm-step.js`), nơi tìm thao tác theo tên trong bốn nhóm `farm-step-garden.js`, `farm-step-store.js`, `farm-step-pets.js`, `farm-step-isles.js`. Mỗi thao tác kiểm tra trước, trả `false` khi không được làm. `id` là mã Pet làm việc đó, `0` là người chơi tự làm. Chạm chậu tưới một cây. Vuốt ngang dùng `sweep`, chỉ nhận các chậu cùng hàng. Các thao tác hàng loạt còn lại dùng `millAll`, `claimAll`, `feedPets`, `workIsland`. Sau đó gán lại `ui.f=user.farm`.

- App Unity có vườn 3D. `mountGarden` trong `farm-garden.js` chỉ nạp `garden-world.js` khi `unityPort()` có thật, bản web giữ vườn vẽ tay. Cảnh 3D nằm sau các nút: `measure()` đọc chỗ của từng `.cloudRow` và từng nút chậu rồi đặt đảo, chậu đúng vào đó, nên nút, chữ, chạm và vuốt vẫn là của bản cũ. `updatePlots` gọi `world.sync()` để đổi cây và phát hiệu ứng. Lớp `world3d` trên `#modal` ẩn phần vẽ tay. Cảnh hỏng thì `closed()` gỡ lớp này và vườn vẽ tay hiện lại.

## Dữ liệu và luật
- Luật chỉ đọc nằm trong `farm-rules-*.js`, chia theo vườn, kho, Pet, đảo, ấp, ngày. Nơi khác vẫn nhập từ `farm.js`. Các tệp luật không được nhập vòng nhau, `tests/farm-steps.test.mjs` canh chỗ này.
- Bản lưu ở `user.farm`, luôn đọc qua `gardenState()` (`farm-save.js`). Thêm trường mới thì phải thêm ở đó, nếu không trường sẽ mất ở lần lưu sau.
- `farm.harvests` là **điểm vườn**, không phải số lần hái. Mốc mở nằm ở `gates` trong `farm-catalog.js`.
- Ngày tính theo giờ Việt Nam (`farmDay`). Mỗi tầng có 3 chậu một hàng, mở tối đa 4 hàng. Mã chậu đi qua `potKey`, `tierOf`, `rowOf`, đừng tự tính.
- Sao, hạt hiếm, phần ăn nằm trong `user.farm`. Ngọc nằm trong `user.aquarium`. Vàng và EXP nằm ở `user`.

## Dễ sai
- Cảnh trí trên đảo (`garden-isles.js`): `g.vase` không nhận x, z, phải bọc trong `g.place(x,0,z,…)`, nếu không hình nằm giữa đảo, đúng chỗ chậu giữa. Có bài test canh ba chỗ chậu. Mặt cỏ và mép cỏ phải cùng số đoạn quanh đảo.
- Tàu mây cần cả cấp nhân vật và điểm vườn. Hỏi `cargoLock` trong `farm-status.js`, hàm này trả về lý do để hiện cho người chơi.
- Mùa của Đảo Mây lấy từ `seasonAt` trong `nest-weather.js`, cùng mùa với Tổ Ấm. Nông sản được thưởng theo mùa nằm trong `climate()` ở `farm-rules-day.js`. Đừng tính mùa theo tháng.
- Nút dụng cụ vườn chưa dùng được thì gọi `hold(nút, lý do)` thay vì `disabled`, để chạm vào vẫn báo lý do. `farmTaps` đọc `data-lock` và dừng ở đó.
- Có hai điều kiện cho một tính năng: cấp nhân vật (`journey.js`) và điểm vườn hay Pet, cá (`door-needs.js`). Báo mở phải hỏi `doorNeed`, đừng chỉ xem cấp.
- Tin ở `#toast.compact` (lên cấp, xong mục tiêu) đang hiện thì `.farmNotice` của lần hái không hiện, để mỗi lúc chỉ có một dòng.
- Máy chủ phát lại đúng từng thao tác bằng chính các tệp luật này. Luật mới phải cho cùng kết quả với cùng giờ và cùng thứ tự. Không dùng `Math.random()` hay `Date.now()` trong luật, dùng `drawFor(user)` và tham số `now`.
- Không đổi thứ tự cây, công thức, đơn hàng, loài Pet: bản lưu giữ số thứ tự.
- Thao tác `feed`, `feedOne`, `snack`, `treat` đã bỏ, chỉ còn để phát lại nhật ký của máy cũ.
- Thêm trạng thái màn hình mới thì khai báo trong `ui` ở `pet-farm.js`. Biến chỉ một phần dùng thì để ngay trong phần đó.
- Món đang giữ cho đơn đã ghim không được dùng khi xay hết hoặc cho cả đảo ăn (tham số `keep`).

- Vườn 3D: đổi chiều cao, lề hàng hay chỗ nút chậu trong `farm.css` thì đảo tự đi theo, nhưng phải xem lại hình cả dọc và ngang. Thêm cách tô mới trong `garden-light.js` thì cảnh `garden` và `lowGarden` của `unity/tools/collect-shaders.mjs` phải vẽ tới, nếu không app Unity không có chất liệu đó. Thêm cây mới thì thêm hình trong `garden-plants.js`, số thứ tự theo `crops`.

## Kiểm thử
`node --test tests/screen-parts.test.mjs tests/farm-steps.test.mjs tests/cloud-farm.test.mjs tests/cloud-journey.test.mjs tests/batch-care.test.mjs tests/ecosystem.test.mjs tests/garden-shapes.test.mjs`. Đổi giao diện thì chạy thêm `npm run build:github && npm run test:ui:islands`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/door-needs.js` | Tính năng đã mở theo cấp còn thiếu gì mới dùng được: điểm vườn, Pet cấp 2, cá cấp 2. Hộp quà lên cấp và chỗ dẫn tới cùng đọc | `doorPoints` `doorNeed` |
| `public/farm-actions.js` | Các thao tác đổi bản lưu (`execute`, `runBatch`) và điều người chơi thấy, nghe sau đó | `farmActions` |
| `public/farm-art.js` | Icon và hình từ các tấm ảnh ghép của nông trại | `farmIcon` `gleam` `aura` `art` `emblem` `outingMark` |
| `public/farm-catalog.js` | Bảng cây, công thức, tầng, mốc mở, điểm vườn, hạt hiếm. Không đổi thứ tự hàng | `crops` `recipes` `floors` `terraces` `gates` `gardenLevels` `helping` `seeding` `seedPrice` `rareEffort` `scoreRule` `oldScores` `gardenScore` `scoreLimit` và 1 tên khác |
| `public/farm-clock.js` | `tick()` mỗi giây: đồng hồ đếm ngược, huy hiệu, báo tin. Chỉ sửa chỗ đổi, không vẽ lại trang | `farmClock` |
| `public/farm-controls.js` | Nút, đồng hồ đếm ngược, cách viết thời gian trong màn vườn | `time` `span` `brief` `button` `hold` `timer` `updateTimers` |
| `public/farm-garden.js` | Đảo Mây: tầng, chậu, thanh công cụ, thông tin tầng và chậu, tăng tốc | `farmGarden` |
| `public/farm-goals.js` | Hành trình lên mây, cách kiếm điểm vườn, thẻ Nhiệm vụ | `farmGoals` |
| `public/farm-guide.js` | Hướng dẫn: bàn tay chỉ lần đầu, trang "?", sổ giải thích, danh mục cây và công trình | `farmGuide` |
| `public/farm-numbers.js` | Giá, thời gian, thưởng của kho, lò, đơn hàng, Tàu mây, tăng tốc, nhiệm vụ vườn, Pet, công trình | `store` `oven` `press` `requests` `trade` `freight` `grow` `research` `rare` `perks` `perkMinutes` `speedups` `boosts` `foodTrades` và 12 tên khác |
| `public/farm-pages.js` | `render()`, đổi thẻ, nút Về, nhớ chỗ đang xem khi sang bể cá | `farmPages` |
| `public/farm-rules-day.js` | Luật theo ngày: thời tiết, đơn hàng, khách ghé, danh sách nhiệm vụ | `orderGold` `orderStars` `orders` `farmDay` `tasks` `shipments` `climate` `visitor` |
| `public/farm-rules-garden.js` | Luật vườn: mốc mở, tầng và hàng chậu, thời gian lớn, hạt hiếm, phần thu hoạch vừa kho | `tabNeed` `farmAccess` `improveCost` `perkSeconds` `quickHarvestMin` `pointsLeft` `points` `pointsText` `harvestPlan` `tiers` `needsBoth` `pendingTasks` `progress` `stride` và 17 tên khác |
| `public/farm-rules-hatch.js` | Luật ấp: trứng nào ghép được, Pet hóa Ánh kim | `gilding` `canGild` `canBreed` |
| `public/farm-rules-isles.js` | Luật đảo Pet: cấp đảo, công trình, ca làm, thám hiểm và phần thưởng của chúng | `routeSeconds` `routeStars` `islandTiers` `lodging` `islandPerk` `islandSlots` `unlockedIsland` `period` `islandStatus` `lodgedCycles` `homeYield` `locationOf` `siteOpen` `furnitureCost` và 3 tên khác |
| `public/farm-rules-pets.js` | Luật Pet: cấp, bữa ăn, độ đói, kỹ năng, tinh thông, Pet đang ở đâu | `awakenCost` `abilities` `petLevel` `evolutionFoodCost` `mealGain` `petMeals` `petMeal` `petHunger` `hourMs` `petFullUntil` `petStage` `hungryPets` `petPace` `fillPet` và 10 tên khác |
| `public/farm-rules-store.js` | Luật kho: nhà kho, tủ thức ăn, cối, lò, máy ép và bứt tốc | `boostLimit` `millRate` `larder` `fitsLarder` `larderRoom` `heldFood` `storePrize` `unpackFood` `boostTargets` `boostsLeft` `capacity` `stored` `cookSeconds` `pressSeconds` và 4 tên khác |
| `public/farm-save.js` | `gardenState` đọc mọi bản lưu cũ và trả về bản đủ trường, đúng giới hạn | `mysteryBox` `helpKey` `gardenState` |
| `public/farm-screen.js` | Nút toàn màn hình của bản đồ | `mapScreen` |
| `public/farm-seeds.js` | Chọn giống: khay hạt, sổ giống, hạt hiếm, thẻ cây trồng | `farmSeeds` |
| `public/farm-shared.js` | Tên, dấu và mẩu HTML nhỏ mà mọi phần dùng chung | `comma` `heroExp` `speciesNames` `tabs` `cloudEgg` `progress` `sortedSeeds` `step` `placeStyle` `icon` `gift` `specialty` |
| `public/farm-sheets.js` | Bảng nổi, dòng báo và ảnh Pet trên bảng nhận thưởng | `farmSheets` |
| `public/farm-status.js` | Câu hỏi về bản lưu: đã mở gì, Pet nào rảnh, cấp mấy. Không vẽ, không đổi dữ liệu | `farmStatus` |
| `public/farm-step-garden.js` | Thao tác vườn: gieo, tưới, hái, chậu, hàng, hạt | `gardenSteps` |
| `public/farm-step-isles.js` | Thao tác đảo: công trình, cấp đảo, ca làm, đổi chỗ Pet | `islandSteps` |
| `public/farm-step-pets.js` | Thao tác Pet: ăn, chơi, tinh thông, thám hiểm, ghép và nở trứng | `petSteps` |
| `public/farm-step-shared.js` | Việc nhỏ mọi nhóm thao tác dùng: có Pet không, trừ nông sản, đếm việc | `owns` `record` `spend` |
| `public/farm-step-store.js` | Thao tác kho: xay, nấu, ép, đơn hàng, Tàu mây, nhận thưởng, bứt tốc | `storeSteps` |
| `public/farm-step.js` | `applyStep` chạy một thao tác: kiểm tra chung, gọi nhóm thao tác, rồi cộng điểm, EXP và ghi nhật ký | `applyStep` |
| `public/farm-taps.js` | Một chỗ nghe mọi nút `data-farm`, rồi chuyển cho phần sở hữu nút đó | `farmTaps` |
| `public/farm-visits.js` | Ghé thăm vườn, đảo và bể cá của bạn; tưới giúp, gửi quà | `visits` |
| `public/farm-workshop.js` | Kho, lò, máy ép, đơn hàng và Tàu mây | `farmWorkshop` |
| `public/farm.css` ~900 | Khung chung của `#modal.farmView`: vườn, xưởng, bến hàng, đảo |  |
| `public/farm.js` | Cửa vào của luật: xuất lại mọi hàm luật, `tend` chạy một thao tác, cùng các lệnh làm hết một lượt. Máy chủ dùng chung | `crops` `recipes` `floors` `terraces` `gates` `gardenLevels` `helping` `seeding` `seedPrice` `eggs` `parentsNeeded` `requests` `freight` `speedups` và 126 tên khác |
| `public/garden-clay.js` | Nặn khối cho vườn 3D: gom bóng, ống, lá, pha lê vào một lưới, mỗi góc mang độ lay gió, độ sáng và chất liệu | `skins` `tone` `mix` `dice` `rough` `along` `clay` `quads` |
| `public/garden-guide.js` | Tên Pet đang nuôi, món cần tiếp theo, đơn đã ghim | `petName` `nextFood` `pinned` |
| `public/garden-isles.js` | Năm đảo mây 3D và cảnh riêng từng tầng, thác, mây, đảo xa, chim, cánh hoa bay | `potAt` `ground` `hub` `sails` `isle` `cloudShape` `pillow` `farShape` `birdShape` `moteShape` |
| `public/garden-light.js` | Trời theo tầng, giờ, mùa, thời tiết và cách tô đất, mây, nước, cánh hoa, tia lửa của vườn 3D | `weave` `gardenLooks` |
| `public/garden-plants.js` | Chậu mặt cười và 15 loại cây 3D theo năm tuổi | `potShape` `cropShape` |
| `public/garden-plots.js` | Vẽ chậu cây theo giai đoạn | `cropPicture` `paintPlots` |
| `public/garden-view.js` | Vuốt gieo, tưới, hái theo hàng và cuộn giữa các tầng | `gardenGestures` |
| `public/garden-world.js` | Cảnh vườn 3D sau các nút trong app Unity: xếp đảo theo hàng nút, cuộn, hiệu ứng gieo tưới hái, nghỉ và dọn | `gardenWorld` |
| `public/legend.js` | Thẻ cây trồng và dòng giải thích trong trang "?" | `unseen` `cropTag` `legendRow` `legend` |
| `public/life-status.js` | Việc cần làm ở ba đảo, để sảnh báo | `lifeStatus` `watchLife` |
| `public/orchard.js` | Hình cối xay, nhà cửa ở rìa mỗi tầng | `landmark` |
| `public/pet-farm.js` | Màn hình chung của Đảo Mây và Đảo Pet: `openFarm` dựng các thẻ Vườn, Xưởng, Giao hàng, Đảo Pet, Nhiệm vụ; `openVisits` ghé thăm từ sảnh | `openVisits` `openFarm` |
| `public/planters.js` | Kiểu chậu, mầm và quả | `potStyle` `sprout` `produce` |
| `public/play-guide.css` | Lớp hướng dẫn và bàn tay chỉ |  |
| `public/play-guide.js` | Hướng dẫn lần đầu ở vườn và bể cá, có bàn tay chỉ | `firstCrop` `reefNeeds` `reefHints` `tankStep` `lockTool` `playGuide` |
| `public/versus.js` | Khung so sánh trước và sau khi nâng cấp | `arrow` `versusRows` `versus` |
| `scripts/garden-atlas.mjs` | Vẽ lại ảnh mầm cây |  |
| `scripts/measure-map.mjs` | Đo thời gian mở bản đồ, không phải đạt hay hỏng |  |
| `scripts/planters.py` | Blender: vẽ ảnh chậu |  |
| `scripts/check-islands.mjs` ~400 | Trình duyệt: thao tác nhanh của ba đảo |  |
| `tests/batch-care.test.mjs` | Tưới theo hàng, xay hết, nhận hết, cho cả đảo ăn |  |
| `tests/clock.test.mjs` | Giờ máy chủ và thao tác lúc đồng hồ máy sai |  |
| `tests/cloud-farm.test.mjs` | Vườn từ đầu tới cuối: bản lưu cũ, trứng, nhiệm vụ, đảo, lò |  |
| `tests/cloud-journey.test.mjs` | Giao hàng, thám hiểm, Tàu mây, công trình |  |
| `tests/ecosystem.test.mjs` | Vườn, Pet và cá dùng chung tài nguyên |  |
| `tests/farm-steps.test.mjs` | Mỗi thao tác có đúng một chủ, tên lạ bị từ chối, các tệp luật không nhập vòng nhau |  |
| `tests/first-steps.test.mjs` | Hướng dẫn lần đầu |  |
| `tests/garden-shapes.test.mjs` | Mọi chậu, cây, đảo của vườn 3D có hình lành lặn và không quá nặng |  |
| `tests/screen-parts.test.mjs` | Các phần của màn nông trại nối đúng với nhau: tên lấy từ `app` và `ui` đều có thật The parts of the farm screen hand each other functions through `app`. Lint cannot see |  |
<!-- hết tệp -->
