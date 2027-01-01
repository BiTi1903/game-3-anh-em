# Nhân vật, cấp và nhiệm vụ

Mẫu nhân vật 3D, tạo nhân vật, đăng nhập, EXP, nhiệm vụ và thứ tự mở tính năng.

Đối chiếu tới commit `9a8efa5`.

## Mẫu nhân vật
- `studio()` trong `models.js` là hộp dụng cụ của một cảnh 3D: vật liệu, khối, chữ, bộ nhớ đệm. Nó ghép các phần `model-*.js` vào `kit`, phần sau dùng được đồ của phần trước. Mọi cảnh 3D trong game đều có một `studio` và phải gọi `dispose`.
- `chef()` trong `chef.js` dựng một nhân vật, `chefSteps()` là bản chia bước để không đứng hình. Mỗi phần `chef-*.js` nhận `kit` (dụng cụ) và `who` (người đang dựng), ghi thêm vào `who` những gì phần sau cần.
- Đừng đổi thứ tự gọi trong `chefSteps`: các mảnh được ghép theo thứ tự tạo ra, đổi là lệch hình. `tests/chef-parts.test.mjs` báo nếu một phần dùng thứ chưa có.
- `stage()` trong `avatar-stage.js` vẽ nhân vật ở sảnh, trong gương và nhóm bạn, giữ lại các mẫu vừa dựng theo hạn mức bộ nhớ.
- Trang phục nằm ở [fashion.md](fashion.md).

App Unity có tóc và mặt riêng (`kit.fine`, khi có `unityPort()` hoặc `globalThis.anh3Fine`), bản web giữ tóc và mặt cũ. Thêm kiểu tóc mới thì thêm cả ở `hairLocks` lẫn `cuts` của `chef-hair.js`. Xem thử cả 26 kiểu: `node unity/tools/chef-view.mjs /tmp/chef 0 26 1`, thêm `back`, `hat`, `guest`, `body` hoặc `old` để so.

## Hồ sơ
- `profile.js` truyền bộ lọc chưa đọc và mã thông báo đã xem sang API. Chỉ gửi mã theo phiên của đúng người nhận, không trộn thư vào bản lưu.
- `mailbox` ở `profile.js` dùng phiên đăng nhập để đọc thư, số thư mới và xác nhận đã đọc. Thư nằm ngoài dữ liệu tiến độ, không ghi vào `player()`.
- `player()` tạo hoặc đọc hồ sơ. `user.hero` là 0 (nữ) hoặc 1 (nam) và không đổi được sau khi tạo.
- `resume()` trong `profile.js` lo màn đăng nhập, `playerCloud()` lo tự lưu. Phần lưu và đồng bộ xem [account.md](account.md).

## Cấp và nhiệm vụ
- EXP là `user.xp`, cấp tính bằng `levelOf`. Cộng EXP qua `gainExp`, `farmExp`, `fishExp`, `tableExp`, đừng cộng thẳng.
- `ladder` trong `journey.js` là bảng mục nào mở ở cấp nào. Chỉ người có `user.journey` mới bị khóa theo cấp, hồ sơ cũ mở hết. Dùng `isOpen(user, key)`.
- Nhiệm vụ hằng ngày ở `growth.js`, tăng bằng `advanceTasks` hoặc `lifeTask`. Thưởng các trò ở `battle-rewards.js`.
- Mục tiêu ở sảnh là `goals` trong `journey.js`, `doorOf` cho biết bấm vào thì mở màn nào, `spotOf` cho biết tới đúng chỗ nào trong màn đó (`arrive()` của `pet-farm.js`, `spot` của `fish.js`).

## Dễ sai
- Nhiệm vụ nâng súng tính theo súng của nhân vật đang dùng. Súng đó tối đa thì thay bằng một trận Đấu súng, trận phải gửi `duel:1` trong `lobby-match.js`.
- Mục tiêu Bom Hoa đọc `user.blooms`, không đọc `rounds` vì Đấu súng cũng tăng `rounds`.
- Cấp 15 có số riêng (`fifteen`), `later` tính từ cấp 16. Thêm nguồn EXP mới thì thêm vào `listSources` trong `journey.js`.
- Hộp quà lên cấp (`showDoors` trong `lobby-progress.js`) cho mỗi tính năng một nút riêng, mục dùng được ngay đứng trước. Sảnh Danh Vọng mở cùng lúc với `ranks`, mọi lối vào hỏi `featureOf('fame')`.
- EXP mỗi lần lưu có trần (`cheat` trong `battle-rewards.js`). Thưởng lớn hơn trần làm máy chủ từ chối bản lưu.
- Đổi mẫu nhân vật ảnh hưởng ảnh nhỏ quần áo, chân dung và worker, nên phải chạy lại script vẽ ảnh.

- Màn tạo nhân vật: thanh mục mờ ở mép còn cuộn (`moreLeft`, `moreRight`). Ô màu da xếp 7 ô một hàng ở khung hẹp, 8 ô khi quá thấp, xem 360×780, 320×568 và 568×320 khi sửa.

## Kiểm thử
`node --test tests/player.test.mjs tests/growth.test.mjs tests/journey.test.mjs tests/sculpt.test.mjs tests/chef-parts.test.mjs tests/detail.test.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/avatar-detail.js` | Mức chi tiết của đầu, tay chân | `avatarDetail` |
| `public/avatar-stage.js` ~700 | `stage`: vẽ nhân vật ở sảnh, gương, nhóm bạn; giữ sẵn mẫu đã dựng | `withoutPet` `closeRoom` `fittingRoom` `stage` |
| `public/battle-rewards.js` | EXP và vàng của mọi trò, trần chống gian lận | `bloomXp` `arenaXp` `mazePay` `colorPay` `kitchenPay` `battleReward` `mazeReward` `colorReward` `cheat` `payRate` `goldPerExp` |
| `public/chef-clothes.js` | Áo, váy, vòng cổ, vòng tay, ba lô và cánh | `chefClothes` `chefJewellery` `chefBack` |
| `public/chef-costumes.js` | Đồ hóa trang, đồ đùa và Pet đứng cạnh | `chefCostume` `chefPet` |
| `public/chef-eyes.js` | Mắt, lông mày, má và kính | `chefGaze` `chefEye` `chefBrow` |
| `public/chef-face.js` | Mũi, miệng, kính đùa | `chefFace` |
| `public/chef-hair.js` | Tóc của nhân vật trong app Unity: 26 kiểu và 6 mái, mỗi lọn là một ống cong chạy trên đầu, tô sẵn bóng vào đỉnh. Dưới mũ tóc tự ép sát đầu. | `onHead` `fineHair` |
| `public/chef-hats.js` | Vương miện và mũ | `chefHat` |
| `public/chef-head.js` | Đầu, tóc hai bên, tai và bông tai | `chefHead` `chefSide` `chefEar` `chefCurls` |
| `public/chef-limbs.js` | Chân, tất, giày, tay áo, găng | `chefLimbs` |
| `public/chef-look.js` | Đọc tóc, da, áo, phụ kiện từ `look` và dựng khung người | `chefLook` |
| `public/chef-poses.js` | Dáng đứng, hiệu ứng quanh dáng, súng, chớp mắt và vung tay | `chefEffects` `chefGun` `chefMotion` |
| `public/chef-rig.js` | Bộ đồ đội Đấu súng, thân có khớp và bản nhẹ nhìn từ xa | `chefTeamKit` `chefRide` |
| `public/chef-visage.js` | Khuôn mặt trong app Unity: một khối đầu liền, mắt, lông mày, má và miệng vẽ lên da. | `skinAt` `plainEyes` `fineHead` `fineFace` |
| `public/chef.js` | `chef`: gọi từng phần theo thứ tự cố định để dựng một nhân vật | `chefs` |
| `public/creator.js` | Màn tạo nhân vật | `createPlayer` |
| `public/experience.js` | EXP từng nguồn và cấp | `expFor` `levelOf` `levelProgress` `exp` `gainExp` `tableExp` `farmExp` `fishExp` |
| `public/figure.js` | Da liền khớp tay chân | `legSkin` `armSkin` |
| `public/growth.js` | Nhiệm vụ hằng ngày và mốc Chibi | `missions` `missionOrder` `steps` `rank` `milestones` `resetDaily` `advanceTasks` `lifeTask` `progress` |
| `public/hands.js` | Bàn tay góc nhìn thứ nhất trong mê cung | `hands` |
| `public/journey.css` | Dòng mục tiêu, khóa và bảng cấp |  |
| `public/journey.js` | Mục nào mở ở cấp nào, mục tiêu, quà lên cấp | `ladder` `featureNames` `doorNotes` `paced` `openLevel` `isOpen` `lockText` `steps` `opensBetween` `goals` `openGoals` `pinGoal` `settleGoals` `levelGifts` và 12 tên khác |
| `public/locomotion.js` | Bước chân theo quãng đường đi | `gait` |
| `public/mission-panel.js` | Bảng Nhiệm vụ | `missionTarget` `kitchenWish` `missionPanel` |
| `public/model-colors.js` | Màu dùng chung, `group`, `V` | `pi` `wood` `teaColors` `group` `V` |
| `public/model-pets.js` | Khoác lông cho Pet và ghép thành ít lần vẽ | `modelPets` |
| `public/model-props.js` | Chậu cây, chai, cốc, đá quý, ngôi sao | `modelProps` |
| `public/model-shapes.js` | Khối cơ bản và vật liệu: hộp, trụ, cầu, vòng, lưới nặn | `modelShapes` |
| `public/model-surfaces.js` | Vải, nhãn chữ, icon và bóng đổ vẽ bằng canvas | `modelSurfaces` |
| `public/models.js` | `studio`: vật liệu, khối cơ bản và `chef` dựng nhân vật; các cảnh khác cũng dùng | `pi` `wood` `oat` `honey` `ivory` `brass` `red` `espresso` `navy` `green` `peach` `teaColors` `group` `studio` |
| `public/player.js` | Hồ sơ mới, bộ đồ đầu, đọc hồ sơ cũ | `evolution` `genders` `choices` `initialLook` `player` |
| `public/profile.js` ~600 | Đăng nhập, đăng ký, tự lưu, đồng bộ, lấy lại bản lưu | `dismissOutside` `loadStyles` `firstVisit` `roomHeaders` `mailbox` `profileKey` `offline` `resume` `playerCloud` |
| `public/rounded.js` | Hộp bo góc của Three.js | `RoundedBoxGeometry` |
| `public/sculpt-data.js` | Lưới tự sinh từ Blender, không đọc, không sửa tay | `shapes` |
| `public/sculpt.js` | Đọc lưới nặn sẵn | `sculpted` |
| `public/shop-numbers.js` | Vàng, kim cương lúc đầu và giá súng | `purse` `guns` |
| `public/skin.js` | Ống thịt liền mạch theo đường tâm | `skinSurface` `taper` |
| `public/stage-aura.js` | Đốm sáng quanh nhân vật ở sảnh và gương thời trang, trong gương có vòng sao dưới chân | `stageAura` |
| `scripts/blender_mesh.py` | Hàm chung để xuất lưới từ Blender |  |
| `scripts/sculpt.py` | Blender: lưới nhân vật |  |
| `tests/chef-parts.test.mjs` | Các phần dựng nhân vật chỉ lấy thứ đã có |  |
| `tests/growth.test.mjs` | Nhiệm vụ và cấp |  |
| `tests/journey.test.mjs` | Mở tính năng theo cấp |  |
| `tests/player.test.mjs` | Hồ sơ mới và hồ sơ cũ |  |
| `tests/scene.test.mjs` | Dáng, mặt, tai và kệ bếp cũ |  |
| `tests/sculpt.test.mjs` | Lưới nặn |  |
<!-- hết tệp -->
