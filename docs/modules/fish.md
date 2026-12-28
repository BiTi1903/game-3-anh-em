# Đảo San Hô (nuôi cá)

Bể cá 3D: mua, cho ăn, lai, tiến hóa, lặn, trang trí, ngọc và sổ cá.

Đối chiếu tới commit `9a8efa5`.

## Luồng chính
- Khi bể đông trên màn hình nhỏ và tốc độ khung hình giảm, `reef.js` giãn nhịp hoạt ảnh vây cá xa. Cá được chọn hoặc đang đuổi mồi vẫn cập nhật đủ nhịp. Không thay đổi đói, thưởng hay cách tính bữa ăn.
- `openTable` trong `fish.js` dựng màn trong `#tableGames`. Màn chia thành các phần `fish-*.js` nối qua `app`, trạng thái chung nằm trong `ui`, giống màn nông trại. `hud()` (`fish-hud.js`) thanh trên, `panel(i)` (`fish-book.js`) các thẻ, `commit(op, id, args)` (`fish-taps.js`) cho mua, bán, lai, lặn, trang trí. Cho ăn và lau kính nằm ở `fish-tank.js`.
- Nút mang `data-reef="tên"`, xử lý theo thứ tự trong `fish-taps.js`. Có dòng làm việc chung rồi để dòng sau xử tiếp, nên đừng đổi thứ tự.
- `commit` gọi `fishAction` trong `world.js`, hàm này gọi `care()` của `aquarium.js`, cộng EXP và ghi nhật ký cho máy chủ phát lại.
- Cảnh mở chậm một nhịp qua `tank-view.js`, rồi `reefScene` trong `reef.js`. Cách bơi riêng từng con ở `reef-swim.js`.

## Dữ liệu và luật
- Bản lưu ở `user.aquarium`, luôn đọc qua `aquarium()`. `fish` là cá trong bể, `reserve` là cá cất, `rations` là cám, `rank` cấp bể, `dirt` độ bẩn, `pearls` ngọc.
- Mỗi con cá có `key` riêng, `id` là loài. `level(f)` tính từ số bữa, `form` là dáng tiến hóa từ 1 đến 4.
- Bốn phẩm cám no theo giờ ở `fish-food.js`. Cá đói thì ngọc giảm, không chết.
- Bảng loài ở đầu `aquarium.js`, giá và thời gian ở `reef-numbers.js`, đồ trang trí ở `reef-decor.js`.

## Dễ sai
- Lặn cần để lại một cá, nên bể phải có 2 cá. `doorNeed` báo điều này cả khi người chơi đã từng lặn.
- Bốn mục cửa hàng nằm chung hàng với nút Về và ví khi màn ngang rộng trên 760 px, hẹp hơn thì xuống hàng riêng (`islands.css`).
- Số cám và số ngọc trên đầu bể là hai nhãn riêng, `.feed` và `.pearls`. Đừng tìm theo thứ tự thẻ.
- Máy chủ phát lại bằng cùng mã, nên luật ở đây cũng không dùng giờ máy hay số ngẫu nhiên thường. Xem [account.md](account.md).
- Không đổi thứ tự loài, vùng lặn, đồ trang trí.
- `reef-data.js` là dữ liệu lưới, đọc chỉ tốn token.
- Có hai đường dựng cá: cá thường ở `reef-models.js`, cá ngũ sắc ở `reef-prism.js`.

## Kiểm thử
`node --test tests/screen-parts.test.mjs tests/reef-life.test.mjs tests/reef-swim.test.mjs tests/detail.test.mjs tests/island-paths.test.mjs`. Giao diện: `npm run build:github && npm run test:ui:islands`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/aquarium.js` ~500 | Luật bể cá: `aquarium` đọc bản lưu, `care` chạy thao tác; bảng loài, lặn, ngọc, đói no. Máy chủ dùng chung | `neededRank` `needShells` `species` `furniture` `dives` `tankLimits` `fishLimit` `nextRoom` `filtration` `pollution` `glassPatches` `mealCount` `schoolMeal` `nextTank` và 40 tên khác |
| `public/fish-book.js` | Cuốn sổ mở trên bể: các thẻ, đường quay lại và số đổi khi sổ đang mở (`panel`, `back`, `tickBook`) | `fishBook` |
| `public/fish-breed.js` | Trang Lai tạo và Lặn biển | `fishBreed` |
| `public/fish-food.js` | Bốn phẩm cám, kho cám và nạp lại theo giờ | `dishes` `bag` `fishTasks` `foodRule` `rationCapacity` `refillMs` `loadFood` `foodStock` `stockOf` `bagIdle` `startBag` `spendMeal` `addFood` `foodProgress` và 6 tên khác |
| `public/fish-frame.js` | Khung HTML của màn bể cá trước khi có số | `lagoon` |
| `public/fish-guide.js` | Sổ cá, trang loài, ảnh mẫu | `portrait` `illustrations` `specimenStudio` `byRarity` `mystery` `discovered` `indexPage` `speciesPage` `progression` |
| `public/fish-hud.js` | Phần nổi trên mặt nước: độ sạch, con sò, nút thức ăn, dòng gợi ý, mục nào đã mở | `fishHud` |
| `public/fish-pantry.js` | Kho cám, nhiệm vụ cá và trang hướng dẫn | `fishPantry` |
| `public/fish-powers.js` | Sức mạnh của cá khi tiến hóa cuối | `fishPower` `activePower` |
| `public/fish-school.js` | Trang Đàn cá: dải cá, con đang chọn, bể phụ | `fishSchool` |
| `public/fish-shop.js` | Cửa hàng cá, đồ trang trí, nâng bể, bán cá và nâng đồ | `fishShop` |
| `public/fish-status.js` | Câu hỏi về bản lưu: cá nào rảnh, còn cám không, thẻ nào còn khóa | `fishStatus` |
| `public/fish-tank.js` | Bể sống dưới trang: lau kính, phóng to, chạm nước và chạm cá | `fishTank` |
| `public/fish-taps.js` | Mọi nút `data-reef`; thao tác đổi bản lưu đi qua `commit` | `fishTaps` |
| `public/fish-words.js` | Nút nhỏ, tên cá, cách viết thời gian và bảng chú thích dùng chung cho các trang bể cá | `btn` `closeBook` `tool` `row` `names` `tabIcons` `duration` `left` `byFish` `soon` `longTime` `feedType` `dishName` `dishMark` và 13 tên khác |
| `public/fish.js` | Màn Đảo San Hô: `openTable` mở, nối các phần và đóng. `ui` là những gì đang hiện | `warmSchool` `openTable` |
| `public/lagoon.css` ~600 | Toàn bộ giao diện bể cá |  |
| `public/reef-care.js` | Lau vết bẩn trên kính | `reefGlass` |
| `public/reef-data.js` | Lưới tự sinh từ Blender, không đọc, không sửa tay | `reefData` |
| `public/reef-decor.js` | Đồ trang trí bể và giá | `ornaments` `polishCost` `salvage` `decorPoint` `decorate` |
| `public/reef-models.js` ~600 | Mẫu cá thường và rạn san hô | `flat` `forgetShapes` `swimmer` `schoolModels` `reef` |
| `public/reef-numbers.js` | Giá, thời gian, thưởng của đảo | `tankPlan` `sale` `evolve` `breeding` `diving` |
| `public/reef-prism.js` ~400 | Mẫu cá ngũ sắc | `prismBuild` `clay` `prismShape` `reefTime` `prismLook` |
| `public/reef-spells.js` | Hiệu ứng của cá ngũ sắc | `reefSpells` |
| `public/reef-swim.js` | Cách từng con bơi: thói quen, chặng, tốc độ | `CRUISE` `habits` `nextLeg` `wish` |
| `public/reef-water.js` | Nước, khúc xạ và nền xa | `water` |
| `public/reef.js` ~600 | Cảnh 3D bể cá: `reefScene`, ánh sáng, chạm, camera | `reefScene` |
| `public/school-cache.js` | Giữ hình đàn cá đã dựng để dùng lại | `schoolKey` `preparedSchool` `warmSchool` |
| `public/sea-giants.js` | Cá heo, cá mập, cá voi | `giants` `giantBody` `giantParts` |
| `public/tank-view.js` | Mở cảnh 3D sau khi giao diện đã hiện | `tankView` |
| `public/world.js` | `fishAction` và `changeSeason`: cửa vào chung cho máy người chơi và máy chủ phát lại | `fishAction` `changeSeason` |
| `scripts/fish-atlas.mjs` | Vẽ lại ảnh cá |  |
| `scripts/reef.py` | Blender: lưới cá và rạn |  |
| `tests/reef-life.test.mjs` | Đói no, ngọc, kính bẩn; chạy khi phát hành |  |
| `tests/reef-swim.test.mjs` | Cách bơi |  |
<!-- hết tệp -->
