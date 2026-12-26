# Đảo San Hô (nuôi cá)

Bể cá 3D: mua, cho ăn, lai, tiến hóa, lặn, trang trí, ngọc và sổ cá.

Đối chiếu tới commit `a730c08`.

## Luồng chính
- `openTable` trong `fish.js` dựng màn trong `#tableGames`. `hud()` thanh trên, `panel(i)` các thẻ, `commit(op, id, args)` là chỗ duy nhất đổi dữ liệu.
- `commit` gọi `fishAction` trong `world.js`, hàm này gọi `care()` của `aquarium.js`, cộng EXP và ghi nhật ký cho máy chủ phát lại.
- Cảnh mở chậm một nhịp qua `tank-view.js`, rồi `reefScene` trong `reef.js`. Cách bơi riêng từng con ở `reef-swim.js`.

## Dữ liệu và luật
- Bản lưu ở `user.aquarium`, luôn đọc qua `aquarium()`. `fish` là cá trong bể, `reserve` là cá cất, `rations` là cám, `rank` cấp bể, `dirt` độ bẩn, `pearls` ngọc.
- Mỗi con cá có `key` riêng, `id` là loài. `level(f)` tính từ số bữa, `form` là dáng tiến hóa từ 1 đến 4.
- Bốn phẩm cám no theo giờ ở `fish-food.js`. Cá đói thì ngọc giảm, không chết.
- Bảng loài ở đầu `aquarium.js`, giá và thời gian ở `reef-numbers.js`, đồ trang trí ở `reef-decor.js`.

## Dễ sai
- Máy chủ phát lại bằng cùng mã, nên luật ở đây cũng không dùng giờ máy hay số ngẫu nhiên thường. Xem [account.md](account.md).
- Không đổi thứ tự loài, vùng lặn, đồ trang trí.
- `reef-data.js` là dữ liệu lưới, đọc chỉ tốn token.
- Có hai đường dựng cá: cá thường ở `reef-models.js`, cá ngũ sắc ở `reef-prism.js`.

## Kiểm thử
`node --test tests/reef-life.test.mjs tests/reef-swim.test.mjs tests/detail.test.mjs tests/island-paths.test.mjs`. Giao diện: `npm run build:github && npm run test:ui:islands`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/aquarium.js` ~500 | Luật bể cá: `aquarium` đọc bản lưu, `care` chạy thao tác; bảng loài, lặn, ngọc, đói no. Máy chủ dùng chung | `neededRank` `needShells` `species` `furniture` `dives` `tankLimits` `fishLimit` `nextRoom` `filtration` `pollution` `glassPatches` `mealCount` `schoolMeal` `nextTank` và 40 tên khác |
| `public/fish-food.js` | Bốn phẩm cám, kho cám và nạp lại theo giờ | `dishes` `bag` `fishTasks` `foodRule` `rationCapacity` `refillMs` `loadFood` `foodStock` `stockOf` `bagIdle` `startBag` `spendMeal` `addFood` `foodProgress` và 6 tên khác |
| `public/fish-guide.js` | Sổ cá, trang loài, ảnh mẫu | `portrait` `illustrations` `specimenStudio` `byRarity` `mystery` `discovered` `indexPage` `speciesPage` `progression` |
| `public/fish-powers.js` | Sức mạnh của cá khi tiến hóa cuối | `fishPower` `activePower` |
| `public/fish.js` ~1000 | Màn hình Đảo San Hô: `openTable`, cho ăn, cửa hàng, sổ cá, nâng bể; mọi thao tác đi qua `commit` | `warmSchool` `openTable` |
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
