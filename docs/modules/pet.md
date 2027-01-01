# Đảo Pet

42 loài Pet trên bốn đảo 3D: ấp trứng, chăm sóc, ca làm, thám hiểm, xây đảo và mọi mẫu Pet.

Đối chiếu tới commit `47747ec`.

## Luồng chính
- Giao diện là một phần của màn nông trại, cách các phần nối nhau xem [farm.md](farm.md). `farm-isles.js`: `habitatList` bản đồ bốn đảo, `zonePage` một hòn đảo, `upgradeIsland` nâng đảo. `farm-pet.js`: `showPet` hồ sơ. `farm-nursery.js`: `nursery` nhà ấp, `collection` Sổ Pet, `expedition` thám hiểm. `farm-build.js`: `construction` sơ đồ xây.
- `mountIsland` (`farm-isles.js`) gắn cảnh `habitatScene(user)` của `pet-habitat.js`. Ảnh tĩnh hiện trước (`previewIsland`), mẫu tải ngầm (`fetchIsland`), cả hai ở `island-picture.js`, rồi mới đổi sang cảnh sống. Cảnh sống gồm các phần `island-ground.js`, `island-rigs.js`, `island-touch.js`, `island-residents.js`, `island-paint.js`: mỗi phần nhận `app`, trạng thái chung nằm trong `view`. `tests/screen-parts.test.mjs` báo khi các phần nối sai.
- Chọn Pet bằng cột trái (`resident-rail.js`). Chạm Pet trên đảo không đổi lựa chọn. Vật trong trò nhỏ vẫn nhận chạm.
- Luật chăm sóc cũng là `tend()` trong `farm.js`: `meal`, `evolveFeed`, `stroke`, `brush`, `bath`, `ball`, `feast`, `work`, `gather`, `travel`, `return`, `hatch`, `breed`, `gild`, `mastery`, `awaken`.

## Mẫu Pet
- Pet chưa gặp trong Sổ khám phá là bóng đen có dấu hỏi, tên vẫn đọc được khi mở.
- Bản đồ chuẩn bị trước một số mẫu đã tải của đảo gần nhất. Khi vào đảo, ưu tiên hình tĩnh sẵn có, sau đó mới thêm khớp lúc tay đã dừng. `scripts/measure-map.mjs --cpu` theo dõi khung hình từ `island-paint.js` và `reef.js`.
- `makePet` trong `pets.js` là cửa vào duy nhất, rồi chọn nhóm mẫu: `island-pets.js`, `dragon.js`, `guardians.js`, `pet-prism.js` (ngũ sắc, cỡ lớn ở `pet-titans.js`). Mặt và lông dùng chung ở `pet-look.js`, nhịp cử động ở `pet-motion.js`.
- Dáng theo cấp nằm ở `pet-evolution.js`. Bậc dáng 10 là đã thức tỉnh.
- Đảo có 5 cấp. Mặt đất và bờ ở `pet-islands.js`, nhà ở `island-homes.js` dựng từ `island-kit.js`, cây ở `island-grove.js`, núi và thác phía sau ở `island-wilds.js`. Cấp 2 thêm `island-ranks.js`, `island-grand.js`, cấp 3 thêm đồi ở `island-realm.js`, cấp 5 có rồng ở `island-dragon.js`.
- Mọi mức đồ họa dùng chung một dáng nhà, cây và núi, mức Thấp chỉ ít mặt hơn (`lite`). Vị trí phải là hằng số cộng bội số của `rx`, không đưa `rx` vào góc, bán kính hay số ngẫu nhiên, vì bản dựng sẵn chỉ lưu hai đầu rồi nội suy.
- Đổi núi trong `island-wilds.js` thì biển (`reefs`) và khối che vật bay (`shield` trong `island-travel.js`) tự đổi theo `crags`. Đổi độ cao nhà thì sửa tay `shield`.
- Build dựng sẵn mẫu Pet và đảo bằng chính mã này (`scripts/pack-models.mjs`), nên không cần xuất tay.

## Không khí, biển và bóng nắng
- `moods` trong `island-air.js` giữ mọi màu của từng đảo: Đồi Cỏ May buổi sáng, Đầm Vỏ Ốc nước trong, Nhà Lá Thu hoàng hôn, Đài Sao ban đêm. Đổi màu ở đó, không đặt màu riêng trong shader.
- Cảnh sống có biển động, trời động, cỏ và gió khi `alive`: máy có card đồ họa và không ở mức Thấp. Mức Thấp và máy vẽ bằng bộ xử lý dùng biển vẽ sẵn, không có cỏ động. Ba nơi quyết định phải khớp nhau: `island-ground.js`, `island-picture.js`, `cloud-map-sea.js`.
- Sóng, gió, lá, mây, thác đều chạy trong shader theo `breeze.value`, không chạm tới từng đỉnh bằng JavaScript.
- Bóng nắng là bóng thật từ một đèn, đổ lên cỏ, đất và một tấm hứng bóng (`catcher`). Tấm này phải ẩn khi vẽ sẵn mặt đất thành ảnh, nếu không ảnh có ô đen.
- Chỉ khối lớn của Pet đổ bóng (`cast` trong `island-residents.js`). Unity tính mỗi khối đổ bóng là thêm một lệnh vẽ, mà Chrome không cộng vào số đo. Bóng vẽ lại cách một hình (`view.shadeTurn` trong `island-paint.js`).
- Mép đảo do `wobble` tính, bãi cát ra vào theo `cove` trong `islandModel`. Biển tính lại đúng hai công thức đó trong shader để bọt bám bờ, nên đổi một bên phải đổi cả hai.
- App Unity lấy shader từ các cảnh khai báo trong `unity/tools/collect-shaders.mjs`. Thêm kiểu vẽ mới mà không cảnh nào ở đó dùng tới thì app vẽ sai màu. Cảnh `map` là bản đồ bốn đảo.

## Pet không được lộ khung, chớp giật
- Vỏ phải kín. Phần thân để hở như chỏm bụng, mặt, cánh màng, tinh thể thì mép phải chìm vào thân hoặc có đáy. Hai mặt cánh mỏng phải tách nhau một chút. `tests/pet-shell.test.mjs` đo phần mặt trong lộ ra.
- Mẫu tĩnh (`pet-rest.js`) giữ đủ mọi mặt và tròn bằng mẫu sống. Không gộp đỉnh để nhẹ máy: mắt và miệng vỡ thành mảnh, và Pet đổi hình khi khớp gắn vào.
- Khớp gắn vào phải bắt đầu đúng tư thế mẫu tĩnh (`wakeRig`), rồi chạy theo đồng hồ riêng `t + a.shift`. `swapRig` giữ cỡ, chỗ đứng, nhịp và phản ứng đang dở. Gọi `pet.react(kind, at)` thì `at` cũng theo đồng hồ đó.
- Đổi cỡ canvas làm canvas trắng một khung. Khi đảo đang hiện, `resize()` chỉ đặt `view.resized`, còn `island-paint.js` đổi cỡ ngay trước khi vẽ. `auraTime` cũng đặt ngay trước khi vẽ.

## Dữ liệu và luật
- Mã Pet từ 1 đến 42 là vĩnh viễn, `0` là không có. Tên lấy từ ô đồ 32 trong `closet.js` qua `pet-names.js`.
- `farm.hatched` Pet đã có, `farm.fed` điểm trưởng thành, `farm.awakened`, `farm.mastery`, `farm.homes` ca làm theo đảo, `farm.trip` chuyến đi, `farm.layout` công trình. Đảo của từng loài ở `habitats` trong `farm-numbers.js`.
- Phẩm, trứng, kỹ năng ở `pet-traits.js`. Trứng bí ẩn trả bằng vàng, nên ví và vườn phải đi cùng nhau khi trộn bản lưu (`eggsMoved`).

## Dễ sai
- Tên món trên nút cho ăn chỉ dành cho trình đọc màn hình, nên không được ẩn hình món ở bất kỳ cỡ màn nào.
- Thêm loài mới cần: tên ở `closet.js`, `pet-traits.js`, `habitats`, mẫu, giọng ở `scripts/sound/pets.py`, ảnh `node scripts/portrait-atlas.mjs`.
- Đổi địa hình hay màu trong `island-air.js` thì chạy `node scripts/island-atlas.mjs`, nếu không ảnh bản đồ lệch với cảnh thật.
- Xem cả hai đường vẽ: có WebGL và không có WebGL.

## Kiểm thử
`node --test tests/pets.test.mjs tests/pet-care.test.mjs tests/pet-islands.test.mjs tests/companions.test.mjs`. Giao diện: `npm run build:github && npm run test:ui:islands`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/clay-looks.js` | Chất liệu đá, cỏ, đất vẽ bằng shader | `stuffs` `stuffLook` `soilLook` `catcher` `taps` `castLight` |
| `public/clay.js` | Khối mềm có màu theo đỉnh để dựng cảnh đảo | `grade` `place` `tilt` `clayLook` `clay` |
| `public/cloud-map-sea.js` | Biển động, mây trôi và bóng mây dưới bản đồ bốn đảo, một lệnh vẽ, dừng khi rời bản đồ | `mapSea` |
| `public/cloud-map.js` | Bản đồ bốn đảo và đường nối | `skyRoute` `mountMap` |
| `public/companion.js` | Lợi ích khi Pet theo giúp ở vườn, đảo, bể cá | `companionPath` `companionMeal` |
| `public/dragon.js` | Mẫu các loài rồng | `dragonModel` |
| `public/farm-build.js` | Sơ đồ xây trên Đảo Pet: đặt nhà, dời, cất và lấy lại công trình Houses and decorations on a pet island: the site map, moving and storing. | `farmBuild` |
| `public/farm-isles.js` ~300 | Bản đồ bốn đảo, một hòn đảo với cư dân, chọn Pet và nâng đảo Đảo Pet: the map of the islands, one island with its residents, and building on it. | `farmIsles` |
| `public/farm-nursery.js` | Nhà ấp, trứng bí ẩn, Sổ Pet và thám hiểm Eggs, the pet book and expeditions. | `farmNursery` |
| `public/farm-pet.js` | Hồ sơ một Pet: chăm sóc, chơi đùa, kỹ năng, ngoại hình, đổi tên, phụ kiện The page of one pet: feeding, play, skills and looks. | `farmPet` |
| `public/guardians.js` | Mẫu các loài hộ vệ, linh thú | `guardian` |
| `public/hatch-egg.js` | Hình trứng của từng loài | `hatchEgg` |
| `public/home-goal.js` | Mục tiêu dành ngọc xây nhà riêng cho Pet | `houseShare` `freeSlot` `homeGoal` `pinHome` `dropHome` |
| `public/island-air.js` | Không khí từng đảo: màu nắng, biển, trời, mây, gió và đèn; shader biển và trời dùng chung | `breeze` `moods` `wobble` `waves` `seaLook` `mapLook` `skyLook` |
| `public/island-companion.js` | Đổi phụ kiện của Pet trên đảo | `changeCharm` |
| `public/island-dragon.js` | Rồng quấn cung điện ở đảo cấp 5 | `dragonVertex` `dragonFragment` `dragonSkin` |
| `public/island-fx.js` | Hiệu ứng động của đảo | `islandEffects` |
| `public/island-games.js` | Luật trò nhỏ và tính cách Pet | `outings` `characters` `personality` `outing` |
| `public/island-grand.js` | Đảo con và khối lớn quanh đảo cấp cao | `islets` `grand` |
| `public/island-ground.js` | Mặt đảo: cây, nhà và đường đi, vẽ sẵn một lần rồi đặt sau lưng Pet | `islandGround` |
| `public/island-grove.js` | Cây tròn, cây hoa, cây vàng, cây thon và cọ của các đảo | `grove` |
| `public/island-homes.js` | Nhà của từng đảo ở cả năm cấp: cối xay thành lâu đài, nhà vỏ ốc, nhà cây thành chùa, đài thiên văn | `homes` |
| `public/island-kit.js` | Bộ phận dựng nhà: mái đầu hồi, mái nón, mái cong, vỏ ốc, ban công, cửa, đèn | `sides` `gold` `kit` |
| `public/island-map.css` | Bản đồ đảo, tổ ấp, sơ đồ xây |  |
| `public/island-meadow.js` | Cỏ, hoa, lau, sen, lá rụng trên đất trống, đung đưa theo gió, gộp thành một khối vẽ | `meadow` |
| `public/island-paint.js` | Một khung hình của đảo: dựng dần mặt đất, tạo dáng từng Pet rồi vẽ | `islandPaint` |
| `public/island-pets.js` | Các loài thêm cho bốn đảo | `fin` `islandPet` |
| `public/island-picture.js` | Ảnh tĩnh hiện trong lúc chờ đảo sống, và tải trước mẫu của đảo sắp mở | `prepareIsland` `fetchIsland` `previewIsland` |
| `public/island-ranks.js` | Trang trí đảo từ cấp 3 | `yardZ` `flourish` |
| `public/island-realm.js` | Bậc thềm, cung điện, thác; `groundAt` cho biết độ cao mặt đất | `terraces` `groundAt` `footOf` `palaceZ` `falls` `realm` |
| `public/island-residents.js` | Từng Pet trong một khung hình: đi đâu, ngủ, chơi với bạn, dáng đi và vị trí nhãn tên | `islandResidents` |
| `public/island-rigs.js` | Mẫu 3D của từng Pet: mẫu gần, mẫu xa và cách đổi mẫu không đứng hình | `habits` `answers` `islandRigs` |
| `public/island-touch.js` | Ngón tay và con lăn trên đảo: phóng to, nghiêng, kéo, chạm để gọi Pet | `islandTouch` |
| `public/island-travel.js` | Người, chim, vật bay quanh đảo và lá chắn | `airborne` `travelVertex` `travelFragment` `travelLight` `travellers` `shield` |
| `public/island-wilds.js` | Núi, vách đá, thác và mây xa sau mỗi đảo; `crags` cho biết chỗ và độ cao của núi | `crags` `wilds` |
| `public/meal-plan.js` | Chia món cho cả đảo sao cho nhiều Pet được ăn nhất | `shareMeals` |
| `public/mystery-egg.js` | Luật trứng bí ẩn: tỉ lệ, giá, quà; máy chủ dùng để tính tiền | `mystery` `oddsOf` `unmet` `rollEgg` `eggsLeft` `giftTaken` `missionsDone` `giftReady` `reachesEggs` `eggBill` `eggSpend` `eggsMoved` |
| `public/mystery-panel.js` | Giao diện mua và mở trứng bí ẩn | `mysteryCard` `mysteryGuide` `mysteryRow` `eggStage` |
| `public/mystery.css` | Trứng bí ẩn |  |
| `public/outing-scene.js` | Trò nhỏ trên đảo: bắt bướm, mò ngọc, tìm mật, nối sao | `outingScene` |
| `public/park.js` | Công trình người chơi xây trên đảo | `park` |
| `public/pet-aura.js` | Hào quang của Pet phẩm cao nhất | `five` `auraTime` `opal` `petAura` |
| `public/pet-care.js` | Bảng chăm sóc: món ăn, đói no, thân thiết, nhận ca làm | `updateClaim` `shardReward` `foodGain` `holdNote` `bondGoal` `hungerTag` `dishes` `careTab` `mealSheet` `careCard` |
| `public/pet-evolution.js` | Đổi dáng theo cấp và lúc thức tỉnh | `petGrowth` `regalia` `stardust` |
| `public/pet-gallery.js` | Ảnh chân dung Pet trong danh sách | `portraitSize` `gallery` |
| `public/pet-glossary.js` | Sổ giải thích Đảo Pet và tin nâng đảo | `spell` `glossary` `placeLegend` `wordPlaces` `islandSheet` `islandNews` |
| `public/pet-habitat.js` | Cảnh 3D một hòn đảo: trạng thái `view`, nối các phần `island-*.js`, gắn và gỡ khỏi trang | `habitatScene` |
| `public/pet-islands.js` ~400 | Dựng địa hình bốn đảo theo cấp | `wobble` `shoreArt` `islandSpan` `islandFile` `islandModel` `buildIsland` |
| `public/pet-look.js` | Mặt, lông, chất liệu dùng chung cho mọi loài | `ink` `tube` `arc` `smile` `blush` `whiskers` `gaze` `velvet` `plush` `supple` `satin` |
| `public/pet-motion.js` | Nhịp thở, nhảy, chớp mắt chung | `flick` `temper` `stretch` |
| `public/pet-names.js` | Tên loài theo mã Pet | `petNames` |
| `public/pet-prism.js` ~500 | Mẫu Pet ngũ sắc | `prismScale` `prismPet` |
| `public/pet-rest.js` | Tư thế nghỉ và mẫu dựng sẵn của Pet | `petFile` `petForms` `measure` `restTime` `rest` `restingPet` `requestPet` `petReady` `petModelOf` |
| `public/pet-titans.js` ~400 | Pet ngũ sắc cỡ lớn | `titanLooks` `titanReach` `titan` |
| `public/pet-traits.js` | Phẩm, trứng, kỹ năng, món ruột, phụ kiện, di truyền của từng loài | `traits` `petDiet` `eggs` `petGrades` `hatching` `parentsNeeded` `petGrade` `talent` `petSkill` `skillRoles` `inherited` `accessories` `bonds` `equippedCharm` |
| `public/pet-trials.js` | Thử thách tích lũy để ấp trứng hiếm | `trialProgress` |
| `public/pets.js` ~500 | Cửa vào của mọi mẫu Pet: `makePet`, cử động, khung hình, câu nói | `petGrowth` `petFrame` `petBounds` `animatePet` `petAction` `makePet` `petLine` |
| `public/resident-rail.js` | Cột chọn Pet bên trái, cập nhật mà không mất chỗ cuộn | `updateCare` `flagResident` `revealResident` `alignResidents` |
| `public/terrain-preview.js` | Vẽ ảnh đảo trong worker khi không dùng cảnh sống | `landscape` |
| `public/terrain-view.js` | Khung nhìn, góc và mức phóng của đảo; chọn ảnh nền chờ | `minIslandZoom` `minIslandPitch` `terrainPadding` `terrainWindow` `panDelta` `islandFrame` `islandShots` `islandPicture` `wideScene` |
| `scripts/archipelago.py` | Blender: ảnh bản đồ và nhà ấp |  |
| `scripts/island-atlas.mjs` | Vẽ lại ảnh đảo theo cấp, chạy sau khi đổi địa hình |  |
| `scripts/portrait-atlas.mjs` | Vẽ lại ảnh chân dung Pet |  |
| `scripts/sky_studio.py` | Blender: khối mẫu của bộ đảo mây |  |
| `tests/archipelago.test.mjs` | Đảo Pet: ánh kim, ghép đôi, dời công trình |  |
| `tests/companions.test.mjs` | Kỹ năng cuối và lợi ích của Pet theo giúp |  |
| `tests/island-life.test.mjs` | EXP và thưởng khi sống trên đảo |  |
| `tests/island-paths.test.mjs` | Ca làm, cư dân, sticker, hàng chậu |  |
| `tests/mystery-egg.test.mjs` | Trứng bí ẩn |  |
| `tests/pet-care.test.mjs` | Đói no và chăm sóc |  |
| `tests/pet-islands.test.mjs` | Địa hình và cư dân các đảo |  |
| `tests/pet-rig.test.mjs` | Khung xương Pet |  |
| `tests/pet-shell.test.mjs` | Thân Pet kín, mẫu tĩnh đủ mặt, nhịp phản ứng riêng từng con |  |
| `tests/pets.test.mjs` | Mẫu mọi loài, chạy khi phát hành |  |
<!-- hết tệp -->
