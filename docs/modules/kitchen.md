# Bếp

Quán bếp 3D: lấy nguyên liệu, làm món, phục vụ khách, xếp quán, bếp chung và đồ tay.

Đối chiếu tới commit `53c292e`.

## Luồng chính
- `bootKitchen` trong `kitchen.js` giữ trạng thái và giao diện, `restaurant()` trong `restaurant.js` là cảnh 3D. `tap(p)` xử lý chạm, `send(cmd)` gửi lệnh, `sync()` hỏi máy chủ.
- `operate(s, seat, c, now)` trong `pantry.js` là luật chung. Chơi một mình chạy ngay trên máy, bếp chung chạy trong `worker/pantry.js`.
- Tính tiền: `applyDish` cộng thưởng, trên máy chủ nằm cùng giao dịch với phòng.
- Thanh trên chỉ có Về sảnh, Chat, Sổ món, Gợi ý và Thêm. Chụp ảnh, động tác và góc nhìn nằm trong Thêm.

## Dữ liệu và luật
- `stepParts` trong `pantry.js` ghi nguyên liệu của từng bước cho 12 món gợi ý, nhờ đó thẻ món tự sang bước kế. Thêm món thì thêm cả hàng này.
- Món đang làm được đóng gói bằng `pack`, `unpack` (`cafe-net.js`) và `packProp` (`dish-reward.js`).
- Nguyên liệu mở theo nhiệm vụ và trận thắng, bảng `rewards` trong `recipes.js`.
- Đồ tay (găng, móng, vòng) ở `hand-fashion.js`, mua bằng vàng hoặc mốc nhiệm vụ, giá sửa được ở admin mục Quần áo.

## Dễ sai
- Góc nhìn thứ nhất trong `kitchen-camera.js` lùi lại tới 1,4 m khi mặt sát tường hoặc bếp.
- Gửi lại cùng một lệnh không được tính tiền hai lần.
- Bếp chung tối đa 4 người, hai người cùng lấy một món thì máy chủ quyết định.
- `tests/shop.test.mjs` và `tests/touch.test.mjs` kiểm tra quán đời đầu trong `tests/fixtures/legacy`, không phải bếp hiện tại.

## Kiểm thử
`node --test tests/kitchen.test.mjs tests/kitchen-style.test.mjs tests/island3d.test.mjs tests/room.test.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/cafe-net.js` | Đóng gói món để gửi qua mạng | `standing` `stations` `speed` `advance` `pack` `unpack` |
| `public/dish-reward.js` | Đóng gói món, trả thưởng khi phục vụ | `dishName` `packProp` `unpackProp` `photoBook` `applyDish` |
| `public/food-art.js` | Vẽ món 2D | `inks` `straws` `thumb` `renderFood` `cupFillings` |
| `public/hand-fashion.js` | Găng, móng, vòng tay: danh mục và giá | `handTabs` `setHandPrices` `handCatalog` `handAccess` `handIndices` `wornHands` `purchaseHand` `equipHands` |
| `public/hand-room.js` | Màn chọn đồ tay | `handRoom` |
| `public/kitchen-actions.js` | Tư thế nhảy, cười, khóc | `kitchenActions` `actionDuration` `performGesture` |
| `public/kitchen-camera.js` | Camera thứ nhất và thứ ba | `kitchenCamera` |
| `public/kitchen-geometry.js` | Gộp khối cho đồ bếp | `Batch` `surface` `cached` `leaf` `berry` `emblem` `pi` `tau` `ivory` `gold` `mint` `mix` |
| `public/kitchen-hands.js` | Tay và dụng cụ | `hand` `animateHand` `utensil` |
| `public/kitchen-link.js` | Giữ chỗ và WebSocket của bếp | `reservation` `kitchenLink` |
| `public/kitchen-preview.js` | Ảnh nhỏ món và kệ | `preview` `kitchenPicture` `paintStock` `paintMeal` |
| `public/kitchen.css` | Giao diện bếp, cả tệp trên một dòng |  |
| `public/kitchen.js` ~500 | Bếp: `bootKitchen`, khách, đơn, bảng công thức, đồng bộ | `bootKitchen` |
| `public/meal-model.js` | Mẫu món 3D | `mealModel` |
| `public/pantry-art.js` ~600 | Mẫu nguyên liệu, đồ uống, kệ | `hand` `animateHand` `utensil` `liquid` `tint` `radius` `height` `spoutOf` `rackSilhouette` `shelfRows` `rackModel` `displayRack` `worktop` `food` |
| `public/pantry.js` | Luật bếp dùng chung: hàng, khách, bố trí, lệnh | `stock` `rackKeys` `rackStock` `ingredient` `vessels` `drinks` `specials` `stepParts` `counters` `furniture` `pitch` `center` `defaultLayout` `surface` và 8 tên khác |
| `public/recipes.js` | Nguyên liệu và công thức mở theo nhiệm vụ | `rewards` `foods` `bases` `pizzaTops` `teaTops` `rewardFor` `earned` `matchReward` `fresh` `active` `copyDish` `put` `sprinkle` `change` và 4 tên khác |
| `public/restaurant-furniture.js` | Dựng phòng và kệ | `roomArt` `buildFurniture` |
| `public/restaurant.js` ~500 | Cảnh 3D trong bếp, đi lại, chạm kệ | `restaurant` `tint` `preview` `paintStock` `paintMeal` |
| `worker/kitchen-live.js` | Chuyển tiếp di chuyển trong bếp | `openKitchenStream` `notifyExit` `relay` |
| `worker/pantry.js` | Bếp nhiều người trên máy chủ, tính tiền trong giao dịch | `kitchenRoom` |
| `tests/island3d.test.mjs` | Bếp chung, đăng nhập, món gợi ý |  |
| `tests/kitchen-style.test.mjs` | Mẫu món và tay |  |
| `tests/kitchen.test.mjs` | Món và công thức |  |
| `tests/shop.test.mjs` | Quán đời đầu |  |
| `tests/touch.test.mjs` | Thao tác quán đời đầu |  |
<!-- hết tệp -->
