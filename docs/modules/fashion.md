# Thời trang

Tủ đồ, gương thử, cửa hàng quần áo, bộ sưu tập và cách dựng từng bộ trên nhân vật.

Đối chiếu tới commit `01119bd`.

## Luồng chính
- `openEditor` ở `lobby-panels.js` mở `dressing()` trong `doll.js`. `tiles()` vẽ ô đồ, `tryLook()` thử, `chooseOption()` chọn màu, `showSet()` mua cả bộ. Mua luôn hỏi lại qua `purchase.js`.
- Ảnh nhỏ lấy từ tấm ảnh ghép (`wardrobe-thumbs.js`), món chưa có ảnh thì worker vẽ (`preview-queue.js`).
- Khi dựng nhân vật, `chef` trong `chef.js` gọi `adorn` (`finery.js`), rồi lần lượt `runway`, `couture`, `voyage`, `gala` hoặc `festival`. Số thứ tự món quyết định tệp nào dựng.

- Nền của bộ xịn là cảnh 3D. `showScenery` đặt ảnh `art/runway-*.webp` rồi gọi `hallBehind`. `avatar-stage.js` và `photo.js` báo chỗ đứng qua `hallFrame`, nhờ vậy bệ nằm đúng dưới chân và cảnh xoay nhẹ theo nhân vật. Máy vẽ bằng CPU, trình duyệt không có OffscreenCanvas và lúc cảnh chưa tải xong thì thấy ảnh chụp của chính cảnh đó.

## Dữ liệu và luật
- `user.look` là mảng số, mỗi vị trí là một ô đồ. Danh sách ô là `options` trong `closet.js`, vị trí bằng thứ tự cộng 7. Ví dụ 21 áo, 23 quần và váy, 24 giày, 28 cánh, 32 Pet, 43 vương miện, 51 dáng tiến hóa của Pet.
- Đồ đã mua ở `user.purchases`, dạng `"ô:món"`. Giá lấy từ `priceOf`, chủ game sửa ở mục **Quần áo** trong admin chứ không phải Con số.
- `lookFor(hero, look)` làm sạch bộ đồ. `fits` cho biết món hợp nam hay nữ. `cleanLook` cắt giá trị ngoài danh mục.

## Dễ sai
- Lớp váy chồng nhau (`gala.js`, `festival.js`) cần cách nhau đủ xa ở cả gấu và hông. Hai lớp cùng bán kính thì lớp trong lòi ra thành mảng răng cưa khi xoay người.
- Với bộ dựng bằng CPU, `pump` nhường sau mỗi lượt khoảng 5 ms. Cảnh sảnh chuẩn bị phòng thử và bộ đồ đang mặc trong thời gian rảnh. Một bước dựng hình đơn lẻ có thể vượt ngân sách.
- Tủ được dựng sẵn khi người chơi đứng yên ở sảnh. Bấm vào sớm hơn thì `advance` trong `avatar-stage.js` đưa bộ đồ đầu tiên lên card đồ họa mỗi khung một phần (`partsOf`, `uploadPart`). Đừng gộp lại thành một lần vẽ, sẽ khựng.
- Danh mục chỉ thêm ở cuối. Món bỏ đi thì giữ chỗ trống và khai trong `retiredKey`.
- Bộ mới thêm vào `atelier.js` (cả tên, màu, giá theo cặp nữ nam) rồi viết phần dựng, sau đó chạy `node scripts/wardrobe-atlas.mjs`.
- Máy chủ dùng chung `closet.js` để tính tiền trong `worker/economy.js`, nên tệp này không được đụng tới trang.
- Ba dấu trong ô đồ không được lẫn nhau: viền vàng (`.set`) là món đang thử, nhãn **Đang mặc** (`.worn`, theo `user.look`) là món đã lưu, hình móc áo là món đã có. Tạo dáng dùng nhãn **Đang dùng**.
- Ô chưa có ảnh hiện bóng áo (`#swatch10.garments`) hoặc hình tròn. Vẽ xong phải thêm lớp `painted` cho canvas để bỏ bóng.
- Đồ bơi (`swimwear.js`) luôn che kín thân vì nhân vật dáng trẻ con: nữ áo liền kèm váy bơi, nam áo bơi kèm quần bơi. Dép của set (`sandals` trong `tailoring.js`) để trần bàn chân và bỏ tất.
- Từng món phải mặc lẻ được, và ghép được với đồ của bộ khác.
- Nền 3D vẽ ở worker riêng (`hall-worker.js`), đừng vẽ trên luồng trang vì đổi món sẽ chậm. Chỉ một worker cho cả game, màn khác che thì nghỉ, khoảng 20 giây sau thì trả bộ nhớ.
- `hall-view.js` vẽ hoa văn trên bệ, vân đá, phản chiếu và tăng tương phản chi tiết gần. `hall-looks.js` vẽ vòng thiên văn một lần khi tạo bầu trời. Sau ba đợt 45 khung hình ít phải đợi GPU, worker tăng dần độ phân giải trong giới hạn từng máy.
- Sửa khối hoặc ánh sáng: `scripts/kit/halls.py` (chạy trong `scripts/kit` với Python có `bpy`), xong chạy `node scripts/hall-stills.mjs <tên>`. Sửa trời, sương, hoa bay thì chỉ cần `hall-looks.js` rồi chụp lại ảnh.
- Cảnh 3D không có gì sau lưng người xem, nên nhân vật xoay cả vòng thì cảnh chỉ xoay nhẹ qua lại.

## Kiểm thử
`node --test tests/outfit-sets.test.mjs tests/fashion-scenes.test.mjs tests/player.test.mjs tests/streaming.test.mjs`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/atelier.js` | Tên, màu, giá của các bộ sưu tập, nối vào `closet.js`. Chỉ thêm ở cuối | `atelier` `swimStart` `offsets` `extendCatalog` |
| `public/closet.js` | Danh mục ô đồ `options`, giá, đồ nam nữ, `lookFor` làm sạch bộ đồ. Máy chủ dùng chung | `hairPaint` `skinPaint` `fabrics` `eyes` `makeup` `options` `lookLength` `outfitOrder` `fixedSlots` `retiredKey` `cleanLook` `fits` `starterChoices` `lookFor` và 6 tên khác |
| `public/collection.js` | Gợi ý phối, bộ đã lưu | `recover` `suggestions` `remix` |
| `public/couture.js` | Bộ sưu tập may đo | `couture` |
| `public/doll.js` ~600 | Tủ đồ và gương thử: `dressing`; `portrait3d` vẽ chân dung cho nơi khác | `stage` `outfitPreviews` `portrait3d` `dressing` |
| `public/fabric.js` | Đọc vải nén ETC2 | `fabricTexture` `fabricStore` |
| `public/fashion-scenes.js` | Phông nền theo bộ đang mặc | `fashionScene` `sceneImage` `showScenery` |
| `public/festival.js` ~500 | Bộ lễ hội | `festival` |
| `public/finery.js` ~500 | Cửa vào dựng trang phục: `adorn`, rồi gọi tiếp các bộ mới hơn | `adorn` |
| `public/fitting.css` | Tạo nhân vật và thử đồ |  |
| `public/gala.js` | Bộ dạ tiệc | `gala` |
| `public/garment-colors.js` | Màu tóc và áo dùng chung mọi góc nhìn | `formalColors` `hairOf` `shirtOf` |
| `public/gem-cut.js` | Viên đá quý | `brilliantCut` |
| `public/hall-looks.js` | Trời, sương, sàn soi, chuyển động, hoa bay và tia sáng của từng cảnh 3D | `skyKit` `looks` |
| `public/hall-stage.js` | Phía trang của nền 3D: một canvas và một worker đi theo gương, sảnh hoặc phòng chụp đang mở | `hallBehind` `hallFrame` `hallOn` `hallShot` |
| `public/hall-view.js` ~300 | Đọc và vẽ một cảnh 3D, không đụng tới trang | `hallFile` `hallView` |
| `public/hall-worker.js` | Web Worker vẽ nền 3D, tự giảm độ nét khi máy chậm |  |
| `public/legends.js` | Bộ huyền thoại | `legends` |
| `public/moon-fashion.js` | Bộ trăng | `moonFashion` |
| `public/outfit-sets.js` | Bộ đồ đủ món, phẩm bộ, mua cả bộ | `matchingSet` `tiers` `tierOfSet` `outfitSet` `buySet` `hasCoreLook` `wearingSet` `setCount` |
| `public/purchase.js` | Hộp hỏi lại trước khi mua | `confirmPurchase` |
| `public/refresh.css` | Tủ đồ toàn màn hình |  |
| `public/runway.js` | Bộ sưu tập và tóc từ đợt sàn diễn | `hairLocks` `runway` |
| `public/skyline.css` | Lớp màu của thanh đầu, chọn trò và tủ đồ |  |
| `public/slot-rail.js` | Cột icon chọn ô đồ | `slotArt` `slotRail` `railEdges` |
| `public/sparkle.js` | Lấp lánh của bộ đồ, gộp một lần vẽ | `sparkles` |
| `public/swimwear.js` ~500 | Tám set đồ bơi, gọi từ `voyage.js` khi số thứ tự từ `swimStart` trở lên | `swimwear` |
| `public/tailoring.js` | Cắt may: thân áo, váy, nếp gấp | `surface` `tailoring` |
| `public/unlocks.js` | Món vừa mở khóa và bảng quà | `unlocked` `newItems` `showPrizes` |
| `public/voyage.js` | Bộ sưu tập du hành, chuyển tiếp sang gala và lễ hội | `voyage` |
| `public/wardrobe-thumbs.js` | Ảnh nhỏ của món đồ từ tấm ảnh ghép | `cropThumb` `sheets` `lookup` `warmWardrobe` `paintSheet` |
| `public/wardrobe.js` | Danh sách món theo ô, món đã có, cách mặc món mới thay món cũ | `items` `selected` `access` `choose` |
| `public/wedding.js` | Đồ cưới và các bộ trang trọng | `collectionOutfit` |
| `scripts/hall-stills.mjs` | Chụp 21 cảnh 3D thành ảnh `runway-*.webp` |  |
| `scripts/kit/halls_kit.py` ~700 | Cột, mái, bậc, cây, mây, núi, pha lê và cách nướng ánh sáng rồi ghi tệp `hall-*.bin` |  |
| `scripts/kit/halls.py` ~1200 | Dựng 21 cảnh sau trang phục bằng Blender |  |
| `scripts/pack-fabrics.py` | Nén vải |  |
| `scripts/wardrobe-atlas.mjs` | Vẽ lại ảnh nhỏ sau khi đổi danh mục hay mẫu đồ |  |
| `tests/fashion-scenes.test.mjs` | Phông nền theo bộ |  |
| `tests/outfit-sets.test.mjs` | Bộ đồ, mua cả bộ |  |
<!-- hết tệp -->
