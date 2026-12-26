# Nhân vật, cấp và nhiệm vụ

Mẫu nhân vật 3D, tạo nhân vật, đăng nhập, EXP, nhiệm vụ và thứ tự mở tính năng.

Đối chiếu tới commit `a730c08`.

## Mẫu nhân vật
- `studio()` trong `models.js` là hộp dụng cụ: vật liệu, khối, chữ, bộ nhớ đệm. `chef()` dựng một nhân vật, `chefSteps()` là bản chia bước để không đứng hình. Mọi cảnh 3D trong game đều có một `studio`.
- `stage()` trong `avatar-stage.js` vẽ nhân vật ở sảnh, trong gương và nhóm bạn, giữ lại các mẫu vừa dựng theo hạn mức bộ nhớ.
- Trang phục nằm ở [fashion.md](fashion.md).

## Hồ sơ
- `mailbox` ở `profile.js` dùng phiên đăng nhập để đọc thư, số thư mới và xác nhận đã đọc. Thư nằm ngoài dữ liệu tiến độ, không ghi vào `player()`.
- `player()` tạo hoặc đọc hồ sơ. `user.hero` là 0 (nữ) hoặc 1 (nam) và không đổi được sau khi tạo.
- `resume()` trong `profile.js` lo màn đăng nhập, `playerCloud()` lo tự lưu. Phần lưu và đồng bộ xem [account.md](account.md).

## Cấp và nhiệm vụ
- EXP là `user.xp`, cấp tính bằng `levelOf`. Cộng EXP qua `gainExp`, `farmExp`, `fishExp`, `tableExp`, đừng cộng thẳng.
- `ladder` trong `journey.js` là bảng mục nào mở ở cấp nào. Chỉ người có `user.journey` mới bị khóa theo cấp, hồ sơ cũ mở hết. Dùng `isOpen(user, key)`.
- Nhiệm vụ hằng ngày ở `growth.js`, tăng bằng `advanceTasks` hoặc `lifeTask`. Thưởng các trò ở `battle-rewards.js`.
- Mục tiêu ở sảnh là `goals` trong `journey.js`, `doorOf` cho biết bấm vào thì mở màn nào, `spotOf` cho biết tới đúng chỗ nào trong màn đó (`arrive()` của `pet-farm.js`, `spot` của `fish.js`).

## Dễ sai
- EXP mỗi lần lưu có trần (`cheat` trong `battle-rewards.js`). Thưởng lớn hơn trần làm máy chủ từ chối bản lưu.
- Đổi mẫu nhân vật ảnh hưởng ảnh nhỏ quần áo, chân dung và worker, nên phải chạy lại script vẽ ảnh.

## Kiểm thử
`node --test tests/player.test.mjs tests/growth.test.mjs tests/journey.test.mjs tests/sculpt.test.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/avatar-detail.js` | Mức chi tiết của đầu, tay chân | `avatarDetail` |
| `public/avatar-stage.js` ~600 | `stage`: vẽ nhân vật ở sảnh, gương, nhóm bạn; giữ sẵn mẫu đã dựng | `withoutPet` `closeRoom` `fittingRoom` `stage` |
| `public/battle-rewards.js` | EXP và vàng của mọi trò, trần chống gian lận | `bloomXp` `arenaXp` `mazePay` `colorPay` `kitchenPay` `battleReward` `mazeReward` `colorReward` `cheat` `payRate` `goldPerExp` |
| `public/creator.js` | Màn tạo nhân vật | `createPlayer` |
| `public/experience.js` | EXP từng nguồn và cấp | `expFor` `levelOf` `levelProgress` `exp` `gainExp` `tableExp` `farmExp` `fishExp` |
| `public/figure.js` | Da liền khớp tay chân | `legSkin` `armSkin` |
| `public/growth.js` | Nhiệm vụ hằng ngày và mốc Chibi | `missions` `missionOrder` `steps` `rank` `milestones` `resetDaily` `advanceTasks` `lifeTask` `progress` |
| `public/hands.js` | Bàn tay góc nhìn thứ nhất trong mê cung | `hands` |
| `public/journey.css` | Dòng mục tiêu, khóa và bảng cấp |  |
| `public/journey.js` | Mục nào mở ở cấp nào, mục tiêu, quà lên cấp | `ladder` `featureNames` `doorNotes` `paced` `openLevel` `isOpen` `lockText` `opensBetween` `goals` `openGoals` `settleGoals` `levelGifts` `waitingGifts` `claimGifts` và 10 tên khác |
| `public/locomotion.js` | Bước chân theo quãng đường đi | `gait` |
| `public/mission-panel.js` | Bảng Nhiệm vụ | `missionTarget` `missionPanel` |
| `public/models.js` ~900 | `studio`: vật liệu, khối cơ bản và `chef` dựng nhân vật; các cảnh khác cũng dùng | `pi` `wood` `teaColors` `group` `studio` |
| `public/player.js` | Hồ sơ mới, bộ đồ đầu, đọc hồ sơ cũ | `evolution` `genders` `choices` `initialLook` `player` |
| `public/profile.js` ~500 | Đăng nhập, đăng ký, tự lưu, đồng bộ, lấy lại bản lưu | `dismissOutside` `loadStyles` `firstVisit` `roomHeaders` `mailbox` `profileKey` `offline` `resume` `playerCloud` |
| `public/rounded.js` | Hộp bo góc của Three.js | `RoundedBoxGeometry` |
| `public/sculpt-data.js` | Lưới tự sinh từ Blender, không đọc, không sửa tay | `shapes` |
| `public/sculpt.js` | Đọc lưới nặn sẵn | `sculpted` |
| `public/shop-numbers.js` | Vàng, kim cương lúc đầu và giá súng | `purse` `guns` |
| `public/skin.js` | Ống thịt liền mạch theo đường tâm | `skinSurface` `taper` |
| `scripts/blender_mesh.py` | Hàm chung để xuất lưới từ Blender |  |
| `scripts/sculpt.py` | Blender: lưới nhân vật |  |
| `tests/growth.test.mjs` | Nhiệm vụ và cấp |  |
| `tests/journey.test.mjs` | Mở tính năng theo cấp |  |
| `tests/player.test.mjs` | Hồ sơ mới và hồ sơ cũ |  |
| `tests/scene.test.mjs` | Dáng, mặt, tai và kệ bếp cũ |  |
| `tests/sculpt.test.mjs` | Lưới nặn |  |
<!-- hết tệp -->
