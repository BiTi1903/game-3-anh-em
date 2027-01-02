# Tổ Ấm

Xây nhà, bày đồ, sơn, đơn khách, Kho báu, xe, thời tiết và thăm nhà bạn.

Đối chiếu tới commit `efdd123`.

## Luồng chính
- Trong Trang trí, `visitShelf` tìm đồ cùng nhóm trên tầng đang mở. `framePiece` chiếu tám góc của món đã xoay, nghiêng và đổi cỡ vào phần màn hình còn lại sau khi mở bảng. Giữ góc rộng để nối hàng rào. Nhấn giữ để kéo giữ nguyên vị trí dưới ngón tay.
- Khi dạo chơi ở Tổng quát, `streetBox` là biên của các nhà đã nạp và cầu nối. Nút định vị gọi `locate()` để ngắm nhân vật, giữ hướng nhìn và vị trí đang đứng. Đang ngắm nhân vật (`scene.close`) thì chính nút đó đổi thành **Xem toàn khu đất**, bấm nữa thì quay lại nhân vật. Xây nhà gom mẫu vào nút chọn mẫu, thêm góc nhìn trong nút mắt.
- Giường tầng phân biệt độ cao hai đệm. Ghế dài chọn chỗ gần điểm chạm. Xe chỉ có một người lái, khách đi cùng bám theo xe đang hiển thị và xuống ở nhà hiện tại khi người lái đi qua cầu hoặc rời đi. Bập bênh và mâm xoay nhường chỗ Pet cho bạn.
- Hai bộ Kho báu Liên Hoa Lưu Ly và Đền Tinh Tú mặc định mở ở cấp nhà 11 và 13. Mỗi bộ có bảy mục tiêu, món thứ tám là quà. Chỉnh trong `nest.sets`, `nest.rare`. Dựng lại hai kệ và ảnh bìa bằng `node scripts/build-nest-art.mjs lien tinhvan set-lien set-tinhvan`.
- Tham số `picture` của `cover()` là đường dẫn ảnh tương đối đầy đủ. Mặc định `art/nest-house.webp`, Danh Vọng dùng `app/laurels.webp`.
- Tổ Ấm dùng chung `user.coins` và `user.gems` với sảnh. Sau giao dịch sửa ví trong hồ sơ rồi cập nhật `bar()`. Khi về sảnh, `syncHeader()` đọc lại số dư đã thay đổi. Kiểm thử trong `scripts/check-nest.mjs` so sánh trực tiếp hai màn với bản lưu.
- Vào từ ngoài (`enterMine`, `enterGuest`) gọi `setMode('walk','gate')`: `gateway` trong `nest-walk.js` chọn chỗ trước cổng mà còn đường vào cửa, `scene.meet()` đặt camera vào nhân vật, `scene.comeDown()` gọi ngay trước `way.done()` để camera hạ từ toàn cảnh (`swoop` trong `nest-camera.js`, chỉ phủ lên camera đang dùng). `setMode('walk')` không kèm `gate` vẫn bắt đầu trong cửa nhà. Bài thử cần đứng trong nhà thì gọi `indoors(p)`.
- Nút Tổ Ấm ở sảnh mở `cover()` của `nest-loading.js` ngay lập tức, rồi `openTable` trong `nest.js` dựng nhà phía sau.
- `nest.js` giữ trạng thái `ui` và nối 21 phần. Mỗi phần là một hàm nhận `app` và trả về những hàm phần khác cần, phần đứng sau gọi qua `app.tên()`. `tests/screen-parts.test.mjs` bắt tên thiếu hoặc sai thứ tự.
- Chế độ (`setMode` trong `nest-modes.js`): dạo chơi, trang trí, xây, sơn. `hands(canvas)` trong `nest-touch.js` nhận chạm và kéo, `done()` chốt thay đổi, `spend(price)` trừ vàng.
- `nest-scene.js` vẽ và trả lời câu hỏi về vị trí (`itemAt`, `onFloor`, `wallAt`). HTML các bảng nằm ở `nest-view.js`.
- Nút camera đổi lần lượt giữa ba góc. Tổng quát (`free`) kéo để dời, chụm để phóng, vặn hai ngón để xoay. Lúc sửa nhà luôn dùng góc này. Góc thứ ba (`back`) tự bám sau lưng theo hướng đi, người chơi chỉ thu phóng. Góc thứ nhất (`first`) đặt camera ở tầm mắt, ẩn nhân vật của mình, vuốt để nhìn quanh. Ở góc này `whole()` dựng đủ tường, mọi tầng và mái, `buildCeiling()` thêm trần dưới mái, nút tường và nút mái được ẩn, Pet đứng sát mắt không vẽ. Bước từ sân vào phòng thì `.nsEyes` gợi ý góc này cạnh nút camera trong 9 giây (`indoors()` trong `nest-modes.js`), đóng rồi thì thôi tới lần vào Tổ Ấm sau. Đang dạo chơi mà bấm nút tầng còn trống thì `setFloor` chuyển sang Xây nhà ở tầng đó. Chat trong Tổ Ấm là kênh riêng, xem [chat.md](chat.md), và chỉ dùng `data-chat`. Chỉ các nút trong `.nsDock` được đổi chế độ bằng `data-mode`. Khi dạo chơi ở góc Tổng quát và Góc thứ ba, `clearView()` ẩn đèn chùm, chậu treo nằm giữa camera và đầu nhân vật.
- `room()` trong `nest-camera.js` đo khoảng trống sau lưng nhân vật. Vướng tường, tủ cao hay cây thì camera tiến lại gần, chật quá thì nhìn từ trên xuống. Đèn treo giữa camera và nhân vật được ẩn tạm (`clearView` trong `nest-scene.js`).
- Cần gạt đi bộ nằm trong `nest-outing.js`, hiện ở cả góc thứ ba và góc thứ nhất. `walkBy` nhận hướng, `stroll` trong `nest-scene.js` đưa nhân vật đi, trượt dọc tường, tự lệch vào cửa và lên cầu thang.
- **Xây tầng trên**. Cấp nhà 3 mở T2, cấp 6 mở T3, cấp 9 mở T4 (`nest.tall.four`). Trong **Xây nhà → Phòng**, nút T bên trái chuyển vòng qua các tầng. Vẽ phòng trên diện tích sàn dưới, chỉ nhô ra tối đa một ô. Đặt cầu thang ở tầng xuất phát bằng **Trang trí → Cầu thang**. Mở **Thêm → Cách chơi** để xem hướng dẫn.
- Kệ **Cầu thang** hiện sau Kho từ khi mở T2. Bốn mẫu mới cũng có trong **Phòng khách**. `levelForFloor(f)` đọc cấp từ bảng nhà. Thẻ cầu thang và bộ lọc **Mua được** tính theo tầng xuất phát đang chọn, kể cả khi mua thêm một mẫu đã có. Trên tầng cao nhất, thẻ chỉ cách đặt ở tầng dưới. Ở kệ Phòng khách, cầu thang chỉ đứng đầu khi cấp nhà xây được T2 mà chưa có cầu nào, còn lại nằm cuối.
- `isStair(id)` nhận cả mẫu gỗ cũ trong Phòng khách và các mẫu thuộc kệ `thang`. Dùng chung hướng xoay 90°, lỗ sàn 1 × 3 ô, chừa một ô ở mỗi đầu. `stairSite` ưu tiên chỗ có sàn và lối trống ở cả hai tầng. `walkways` xét vật cản trước khi nối tầng. Sau khi thêm mẫu vào cuối bảng giá, dựng lại ảnh kệ bằng `node scripts/build-nest-art.mjs thang`.
- Vẽ phòng gọi `meetRoom`: cạnh cách phòng bên 1 ô hoặc lấn 1 ô thì tự khớp vào tường phòng đó, tường chung sáng màu cam. `meetWall` kéo đầu tường thêm 1 ô khi sắp chạm tường khác. `tileFor` trong `nest-draft.js` lấy sàn sát bên, trừ khi người chơi đã chọn mẫu (`ui.follow`).
- Công cụ **Nối** (`pull` trong `nest-draft.js`): `stretch` lấy đoạn tường thẳng giữa hai nơi, `freeWay` cho biết dời được bao xa và vì sao dừng, `pushWall` dời tường kèm cửa, tranh, giấy và sàn. Đồ nằm trên đường thu nhỏ vào kho. Chạm tường giữa hai phòng thì `openUp` bỏ đoạn đó.
- Mái: `roofCells` và `lidded` trong `nest-rules.js` quyết định ô nào có mái. Ô nằm dưới sàn, phòng kín hoặc lỗ cầu thang của tầng trên thì không có, và `buildRoof` cắt cả phần mái hiên lấn vào đó. `buildRoof` nhận danh sách phòng của mọi tầng.
- Soát nhà: `flaws()` tìm tường hở, ô thiếu sàn, phòng không có lối vào, tầng trên thiếu cầu thang. `nest-review.js` hiện từng chỗ và gọi `repair()`. Chỗ người chơi chọn để vậy lưu ở `look.fine`, phòng đơn khách chỉ nhớ trong `ui.passed`. Rời Xây nhà mà còn thiếu thì nhắc một lần.
- Thứ tự trên kệ: `listOf` trong `nest-view.js`. Bốn kệ đặc biệt, Xe cộ và Cầu thang xếp theo giá. Kệ khác chia nhóm theo `items[id].tier` (`nest-grades.js`) rồi mới tới giá, Kho để món quý lên đầu. Thêm món mới thì ghi `id` vào danh sách phẩm chất, không ghi thì suy từ giá. Phẩm chất chỉ để xếp kệ, không ảnh hưởng điểm hay giá nên không nằm trong admin.
- Trên thẻ: **Có N** là tổng số đang có, **Kho N** là số chưa đặt, tim là điểm ấm cúng món tiếp theo cộng thêm (`nextComfort` trong `nest-rules.js`, hiệu hai tổng đã làm tròn như `tally`, món trùng chỉ tính `cosy.repeat` phần trăm).
- Mở mái khi dạo chơi: `fit()` trong `nest-taps.js` căn trọn nhà rồi tới khu đất, `keepView()` nhớ góc cũ, `unfit()` trả lại khi đóng mái. `ui.before` phải xóa khi đổi chế độ, tầng hoặc camera.
- Gợi ý góc thứ nhất: `placeEyes()` trong `nest-modes.js` đặt lại vị trí mỗi lần `layout()` chạy.
- `calmer()` trong `nest-skins.js` làm dịu các bản thu nhỏ của sàn trong bảng `busy`. Bản gốc nhìn gần không đổi, máy vẽ bằng CPU dùng bản gốc.
- Đồ đặc biệt: bốn kệ **Lấp lánh**, **Cảnh ngoài trời**, **Nhạc cụ**, **Hồ bơi** (`shelfIds` trong `nest-special.js`) chia hai ngăn vàng và kim cương (`ui.coin`). `pay(q)` trừ đúng loại tiền, giá đọc qua `nest-price.js`. Nút tiền ở góc mở `purseSheet`, nói còn thiếu bao nhiêu và kiếm ở đâu.
- Chạm món đặc biệt khi dạo chơi: `castOn` đưa nhân vật lại gần rồi `scene.cast` chạy `spells[id]` của `nest-spells.js`, `nest-magic.js` vẽ.
- Sân thượng: tầng có sàn mà không có tường. `levels[].full` là số tầng xây được phòng, `levels[].floors` cộng thêm một tầng nóc từ cấp `nest.tall.deck`. Hỏi `deckOnly` để biết tầng nào chỉ lát được sân, `isDeck` để đặt tên. Công cụ **Sân thượng** (`layDeck` trong `nest-draft.js`) lát sàn, bỏ qua ô trong phòng. Lan can không lưu từng đoạn: bản vẽ chỉ có `k` (mẫu trong `rails`), `railEdges` tự tìm mép sân, chừa lối lên cầu thang và mép hồ vô cực. Nhà cũ có `k` bằng 0 nên không tự mọc lan can.
- `risen(home,level)` là số tầng đang có đồ xây. Lưới đi lại, bản đồ đèn và mái chỉ tính tới đó để máy yếu không gánh tầng trống. Nút T cũng chỉ vòng tới tầng trống đầu tiên phía trên.
- Hồ vô cực (`seamless`: `winfin`, `wsky`, `wmoon`, `wroyal`, `wneon`) kéo gần mép sân thì `brink` hút vào mép. Hồ đặt trên tầng cao phải nằm trọn trên sàn (`trouble`). Đặt, dời, cất hồ phải làm mới cả sàn (`reshapes` trong `nest-held.js`) để lan can mở hoặc đóng lại.
- Kiểu lan can lưu theo số thứ tự trong `rails` (`nest-data.js`), chỉ thêm vào cuối và vẽ thêm nhánh trong `railing` của `nest-build.js`. Mỗi mét sân là một đoạn nên giữ hình nhẹ.
- Đèn trên sân thượng bị giới hạn độ sáng riêng trong `lampPicture`, vì sân sáng màu dễ cháy trắng ban đêm. Thêm món có đèn thì xem thử nhiều món đặt cạnh nhau, giữ `halo` dưới 1,3 m.
- `weave` chỉ thấy một mặt, trừ kính. Mặt nào biến mất thì đổi tham số `back`.
- Bơi: `acts` của `wpool`, `wslide`, `wlagoon`, `winfin`, `wsky` có `do:'basin'`. Hình mặt nước, đá, chỗ xuống và đường nhảy nằm ở `nest-basins.js`, mẫu 3D ở `nest-pools.js`. Đổi mẫu thì phải đổi cả hai. `dive` xuống nước, `swim` lái theo cần gạt hoặc điểm chạm (`scene.swimTo`), `scene.leap()` chạy cú nhảy của hồ đó, `floats` đẩy phao ra xa. Tốc độ ở nhóm `nest.pool`. Phao và đèn sen đứng trên mặt nước nhờ `nest-tops.js`.
- Tuyết không nằm trên nước: `openWater` trong `nest-paint.js` bỏ tuyết ở mặt phẳng màu xanh nước, và ở mọi chỗ vẽ bằng chất liệu `'wet'` của `nest-kit.js` khi nước có màu khác (tím, hồng). Vẽ nước mới thì xem thử cả mùa đông. Màu tuyết có hõm xanh và gờ sáng (`airWhite`). Trời tuyết rất sáng, nên để gần trắng thì sân, tường và mây dính thành một màu.
- Bản đồ đèn chỉ chứa ánh sáng trong phòng. Vật liệu `air:'roof'` nhân với `airOpen()` để đèn của tầng dưới không hắt lên ngói, và có thêm chút ánh trăng. Thêm vật liệu nằm trên mái thì cũng dùng `'roof'`.
- Ánh sáng ban ngày trong phòng: `dayPicture` trong `nest-build.js` ghi vào alpha mỗi chỗ nhận bao nhiêu trời qua cửa, cửa sổ và vách kính (1 là ngoài trời). `lamps.day`, `lamps.room` trong `nest-paint.js` dùng nó để góc trong tối hơn chỗ gần cửa. Chỉ dựng lại khi đổi tường, dời đồ thì không. Khi ở góc Nhân vật, `lamps.indoors` giảm phần tối. Nhà bên ghép bản đồ này trong `joined` như bản đồ đèn.
- `lamps.mood` do `nest-sky.js` đặt: x là độ gắt của nắng (`calmWhite` hạ màu trắng theo nó), y là độ xám của trời (thêm lại chút tương phản và màu trước tone mapping). Đổi `power`, `fill` của một kiểu trời trong `kinds` thì xem lại cả nhà trắng lẫn bãi cỏ.
- Bóng chân đồ nằm trong alpha của `lampPicture`. Ngoài sàn, `grounded` trong `nest-paint.js` cũng làm tối phần chân của đồ và tường theo bóng đó. Tường được hỏi qua `screens()` để vẽ nhanh, `lamped()` chỉ làm mềm mép sáng ở nơi có tường chắn.
- `stuff` thêm vân gỗ và lớp sợi vải theo độ nhám ghi trong `surf` (`wood` 0,58, `cloth` 1), chỉ ở mức hình có `MeshStandardMaterial`. Màu trắng bị giữ dưới mức cháy bởi `calmWhite`. Kính (`pane`) đậm dần khi nhìn xiên.
- Quầng sáng của món theo mùa ngoài sân rộng hơn nửa mét: phải để `depthTest` và cách tường nhà 0,75 m, không thì sáng xuyên vào phòng.
- Máy không có GPU: `gardenShade` trong `nest-build.js` vẽ bóng mềm dưới đồ, mỗi tầng một lưới và một lưới cho sân, dựng lại trong `light()`. Tầng nào ẩn thì `showPatches` ẩn bóng của tầng đó.
- Máy không có GPU: `nest-veil.js` tô tối ban đêm thẳng lên khung vẽ sau mỗi khung hình (`air.shade`), chừa sáng quanh đèn đang bật. Đừng đổi thành một lớp canvas chồng lên trên, cách đó làm mất 30 đến 45% số khung hình. Mưa, tuyết, sương là lớp DOM, cắt bỏ phần phòng bằng `clip-path`. Đổi đèn hoặc phòng thì gọi `air.stir()`, nếu không quầng sáng đứng yên.
- Ảnh chụp trên máy không có GPU: `still(scale)` vẽ lại ở cỡ lớn hơn rồi `air.print` thêm đêm và thời tiết. Thêm hiệu ứng vào màn hình thì thêm cả ở `print`, nếu không ảnh khác màn hình.
- Vân có `userData.fine` (ngói mái) được bộ vẽ CPU đổi sang bản thu nhỏ khi ở xa để hết lấm tấm. Lưới đặt đồ có nét xanh đậm trên tuyết và nền nhạt, nét trắng trên cỏ (`inkGrid`).
- Thẻ của món màu quá nhạt có viền mờ nhờ lớp `faint`, danh sách nằm trong `nest-view.js`. Thêm món trắng thì thêm vào đó.
- Lên cấp mà đất rộng ra thì `newLand` trong `nest-sheets.js` tô sáng phần đất mới 6 giây.
- Trong nước không có bóng dưới chân: `now.dry` chỉ đúng lúc đi trên bờ, `nest-scene.js` đọc để ẩn `actor.disc`.
- `openSpot` trong `nest-hands.js` nhớ điểm đã xét. Bỏ phần nhớ này thì máy tự bày sân có hồ lớn chạy rất lâu. `hopeless` bỏ qua chỗ chắc chắn vướng trước khi gọi `settle`: `settle` mà dời món xa hơn `slip` thì phải tăng `slip`. Hàng rào và cầu thang luôn được thử.
- Hàng rào (`rows` trong `nest-rows.js`) nối cột vào cột, thẳng, vuông góc hay chéo đều được. Kéo tới gần thì `settle()` gọi `join()`, xoay thì `hinge()` giữ cột chung, nút **Nối thêm đoạn** gọi `extend()` đặt tiếp ở đầu hàng.
- Món khác thả xuống thì `settle()` hút theo tường, mép món bên cạnh, rồi tới tâm hoặc mép của món gần đó. Thứ đã hút ghi vào `marks`, `scene.lines()` vẽ thành vạch và vòng tròn hồng lúc đang kéo. Phím mũi tên dùng `exact`, không hút.
- Đặt đồ lên đồ: `tops` trong `nest-tops.js` ghi từng mặt phẳng (độ cao, bề rộng) đo trên mẫu 3D. `keepOn` giữ món nằm gọn trong mặt, `holds` không cho món quá to lên ghế. Đồ mới tìm bàn trước, chỉ lên ghế, giường khi không có bàn (`openTop`). Ghế đang để đồ thì không ngồi được (`laden`). Sửa mẫu 3D thì chạy `tests/nest-tops.test.mjs` để đo lại.
- Treo tường: món có trong `hangs` vừa đứng vừa treo được. Kéo lên tường (`aimAt` trong `nest-touch.js`) hoặc bấm **Treo tường**, **Đặt xuống**. Món đang treo có `hung`, `kindAt(it)` trả về 'w'. Muốn biết món đang ở đâu thì hỏi `kindAt`, không đọc thẳng `items[id].kind`. Mẫu 3D bỏ chân khi treo.
- Cửa và cửa sổ: `doorTrouble` không cho hai loại thay nhau tại chỗ và không cho gắn vào chỗ đang treo đồ. `covered` không cho đồ treo che cửa, trừ rèm và dây trang trí (`isDrape`). Nhà cũ đang che thì giữ nguyên, chỉ xét khi đặt mới.
- Bản vẽ có thêm `stored` cho màu, cỡ, góc, hướng và trạng thái đèn từng món trong kho. `own` vẫn quyết định số lượng. `decode` loại mẫu thừa. Khi đặt thành công lấy bản vừa cất trước. Độ cao tính lại theo mặt đỡ. Đồ trên bàn theo bàn khi kéo và vào kho riêng khi cất.
- Sau khi mua, chọn Thêm rồi Chỉnh mẫu để chỉnh màu hoặc trở về mẫu gốc. Chỉ đồ trang trí đứng độc lập mới có nút đổi cỡ và độ nghiêng. Đồ có tương tác giữ tỉ lệ theo nhân vật.
- Đặt, lái và đỗ xe tại tầng trệt. Xe cũ trên tầng cao vẫn cất được. `company` ưu tiên người cùng tầng, xe đang đi cùng và vị trí gần người xem. Dữ liệu ghế không phụ thuộc hạn mức hiển thị. Nếu hai máy cùng giành ghế lái, `share` trả xe tạm về chỗ đỗ và chuyển người đến sau sang ghế máy chủ chỉ định.
- Dùng đồ khi dạo chơi: `useOf(id)` trong `nest-use.js` cho biết món đó để lái, chơi, chạm, nằm, ngồi, lên tầng, bật đèn hay phát nhạc. `offerOf` viết chữ lên nút cạnh nhân vật, `nearestOf` chọn món người chơi đang hướng tới. Nút và ngón tay chạm món đều đi qua `useAt`. Gần cầu thì nút qua cầu đứng trước ghế, đèn và các việc trong `nest-chores.js` (`isQuiet`).
- Ngồi vào nhạc cụ: `nest-recital.js` mở danh sách bài rồi mở màn nốt rơi. Có Thong thả (nốt chờ), Đúng nhịp (chấm sao), Nghe đàn và Đàn tự do. `nest-music.js` gom nốt thành ô chạm bốn làn và chấm điểm, số ở nhóm **Tổ Ấm · Đánh đàn** (`nest.tune`). `sound-keys.js` phát từng phím, `scene.concert` đưa camera lại gần. Lần đầu đạt 3 sao ở Đúng nhịp mỗi bài được thưởng vàng và EXP (`tunePay`), mã bài đã thưởng lưu ở `nest.tunes`, chỉ tăng. Kỷ lục lưu trên máy (`chibi-tunes:`), không vào bản lưu. Bạn cùng nhà nghe được bài: `nest-ensemble.js` gom nốt mỗi 0,35 giây, `sendNotes` gửi khi có người thấy mình, `nest-live.js` chỉ chuyển nốt hợp lệ (`validTune`) của người đang ngồi ở nhạc cụ tới người trong cùng nhà. Máy nghe phát lại bằng đúng bộ tiếng đó, chậm khoảng nửa giây, xa hoặc khác tầng thì nhỏ hơn. Nhà bên cạnh không nghe.
- Bộ trống (`drums`, bộ tiếng `kit`) chỉ gõ tự do: `freeOnly` trong `nest-music.js`. Ngồi vào là mở thẳng màn gõ, không có danh sách bài. `nest-drums.js` xếp chín món theo khung và tìm món dưới ngón tay, gõ gần giữa thì to hơn. Mỗi món một phím MIDI và một bản thu riêng, thêm món thì thêm cả ở `KIT` của `scripts/sound/keys.py`. Chập khép làm chập mở im (`shuts` trong `sound-keys.js`).
- Việc trong nhà (đọc sách, nấu, chải đầu, tưới cây) là một hàng trong `nest-chores.js`, đồ cầm tay ở `nest-props.js`. `every` là nhịp ngắn nhất giữa hai lần kêu, mỗi lần chờ thêm ngẫu nhiên tới gấp đôi, `at` là chỗ đứng hoặc ngồi, `sits` là có chỗ ngồi. Gạt cần đi thì tự thôi việc đang làm.
- Ngồi và nằm: `restFit(id, chỗ, cỡ)` trong `nest-fit.js` bắn tia vào mẫu 3D để tìm mặt đệm, mép, lưng tựa, tay vịn và gối, nên món mới tự khớp. `repose` trong `nest-body.js` uốn người theo đó, `tuckIn` đắp chăn màu của giường và nâng chăn theo quần áo, `rock` cho ghế bập bênh lắc cùng người ngồi.
- Dùng món đồ: `station` trong `nest-work.js` chọn chỗ đứng, hướng và độ cao mặt bàn. Mặt cao thì `stepOf` cho bục kê chân, món thấp thì quỳ, có ghế trống ở bàn thì ngồi. `gestures` ghi điểm tay chạm, `reach` tính vai và khuỷu. `openings` trong `nest-open.js` ghi cửa và ngăn kéo nào mở. Trong `nest-chores.js`, `hold` là cầm chính món đó lên, `top` là độ cao tay làm khi khác mặt trên của mẫu.
- `easer(actor).step(tên việc, …)` đưa người từ tư thế cũ sang tư thế mới, gọi cuối cùng trong mỗi khung, sau khi đã đặt tư thế.
- Nút bóng đèn trong `.nsBack` gọi `lights()` của `nest-use.js`: còn một đèn sáng thì tắt hết, không thì bật hết, không nhớ đèn nào từng tắt riêng. Khi mọi đèn đã tắt (`isDark` trong `nest-dusk.js`), tháp, cửa sổ, cổng, đèn lối đi, đèn viền đảo cũng tắt: `dimmed` đổi vật liệu sang `dimSolid`, `dimLeaf`, `yardGlow` trả về rỗng, `flood` ghi vào kênh đỏ của bản đồ ban ngày để tháp hết được rọi. Nhà bên cũng theo luật này. Phần dựng mới có đèn (`glow`) thì phải nằm trong danh sách của `dusk()` ở `nest-scene.js`. Chỉ hiện ở nhà mình. Nút tầng khi thăm bạn chỉ đếm những tầng đã xây (`floorsOf` trong `nest-modes.js`).
- Lên cấp nhà: `bar()` gọi `watchRise()` của `nest-rise.js` sau mỗi lần đổi điểm, vàng hoặc chế độ. Đủ cả hai thì bảng tên nhà ngả vàng. Đang dạo chơi và rảnh tay thì sao bay quanh nhà rồi mở bảng `rise`, mỗi cấp một lần cho tới khi mở lại game. Đang trang trí, xây hay sơn thì chỉ có dòng chữ. Nâng xong `grown()` chạy màn ăn mừng của `fanfare.js`, rồi lợp mái và xoay quanh nhà dưới pháo hoa 3D (`fete()` trong `nest-scene.js`, `jubilee.js`), trả lại góc nhìn cũ và mở bảng `fresh`. Máy không có card đồ họa giữ góc nhìn, không lợp mái. Khách đang ở đó thấy pháo hoa qua `friendGrown()`. Bảng `fresh`: `freshSheet` liệt kê những gì cấp đó mở, `ways` dẫn tới từng chỗ và `mark` gắn chữ Mới. Bảng nâng cấp có nút xem lại.
- Chữ **Mới** (`.nsNew`) theo `nest-new.js`: `level` của món bằng cấp nhà và chưa mua. Không lưu gì thêm. Cấp 1 không có chữ này. Đồ, tường, sàn, mái, cửa, đất, mẫu nhà trọn bộ có chữ riêng, bộ Kho báu hết chữ khi có món đầu tiên. Kệ và dụng cụ còn đồ mới có chấm vàng `.nsDotNew`, chấm đỏ dành cho món Kho báu mua được. Bộ lọc **Mới mở** và bảng **Cấp vừa mở** cũng bỏ những gì đã mua.
- `nest-note.js` để lại cấp và giá nâng trên máy khi nhà đủ điểm. Sảnh so với số vàng để hiện dấu ↑ ở nút Tổ Ấm mà không phải tải luật Tổ Ấm.
- Cho riêng từng khách dùng đồ: `nest.allow` (24 người), nút hiện trong **Ai được dùng đồ** khi khách đang ở nhà, thắng cả mức Chỉ mình tôi.
- Ai được dùng đồ: chủ nhà chọn trong **Thêm → Ai được dùng đồ**, lưu ở `share` (`friends` mặc định, `all`, `none`). `lockOf` trong `nest-share.js` là luật chung cho hai phía. Bạn bè là người có trong `user.friends` của chủ nhà, tức 24 người chủ nhà ghé nhà, ghé vườn gần nhất. API `garden:'home'` trả `locked` cho đúng người hỏi. Khi chủ nhà đang ở Tổ Ấm, `NestStreet` báo `locked` lúc khách tới và ngay khi chủ nhà đổi, `lockTo` cho khách thôi dùng. Cầu thang luôn đi được, xe khách mang từ nhà khác vẫn lái tiếp.
- Đơn khách: `takeJob` mở phòng nháp, `judge` chấm, `deliver` trả thưởng. Bản nháp giữ ở `user.nestDrafts`.
- Góc bốn mùa: mỗi ngày vài món theo mùa nằm trong sân. `yardThings` của `nest-season.js` bày ra, đi tới gần thì `found(i)` trong `nest-yard.js` gọi `pickUp`, trả thưởng và góc của mùa đó lớn dần 4 bậc. Nhà bạn bên cạnh cũng hiện góc của họ.
- Thấy nhau: `nest-meet.js` mở WebSocket `/api/live/nest`, báo nhà đang đứng, các nhà bên cạnh (tối đa bốn) và tư thế (`scene.pose()`), khoảng 8 lần một giây khi có người nhìn. `NestStreet` trong `worker/nest-live.js` chỉ gửi cho người ở cùng nhà hoặc nhà bên. `nest-company.js` dựng nhân vật và nối các bước cho mượt. Lúc xây hay trang trí, người khác vẫn thấy mình đứng ở chỗ cũ. Phòng đơn khách là chỗ riêng.
- Sau khi D1 ghi bản sửa nhà thành công, Worker gọi nội bộ `/changed` trên `nest-street`. Chỉ gửi mã công khai đến người đang thấy nhà. Khách đọc lại qua `garden:home`, kể cả khi nối lại, bỏ phản hồi cũ và đợi qua cầu xong mới thay bản vẽ. Nhà bên dùng toàn bộ bản khách được xem làm khóa, vì điểm không đổi khi dời đồ. Không gửi bản nháp đang kéo.
- Khởi động xe và còi là thông báo một lần theo tư thế người lái được chấp nhận. Máy nhận tự chọn âm theo loại xe. Mỗi xe có kèn riêng `h.<mã xe>` (`hornOf`), lấy từ bản thu còi thật, phẩm càng cao còi càng dày và vang, không có giai điệu. Ngựa, trâu, xe cảnh sát giữ tiếng cũ. Không phát lại khi nối lại, không gửi ngược cho người bấm, không gửi vào phòng đơn khách.
- Bạn bè: nút trong `.nsBack` lúc dạo chơi gọi `findFriends` của `nest-visits.js`. `garden:'homes'` kèm `all` trả cả bạn chưa có nhà (`level` 0), online và lần cuối vào, chỉ hỏi khi mở bảng hoặc tìm tên. Không có `all` thì chỉ trả bạn có nhà, dùng cho cầu sang nhà bên cạnh.
- Ba nhà đứng đầu tuần trước đeo cúp trên bảng tên: khách nhận `medal` trong `hearts`, chủ nhà hỏi `garden:medal` một lần mỗi lượt chơi. Ghé nhà từ bảng này (`ctx.tour`) không thêm vào bạn bè.
- Nhà đẹp: khách thả tim bằng nút `.nsVisitor` (`love`), nút cúp trong `.nsBack` mở bảng tuần này và tuần trước. Ba lệnh cạnh `garden:home`: `hearts` hỏi số tim, `heart` thả tim, `beauty` lấy bảng. Mỗi nhà một tim một người một tuần, tuần đổi lúc 0 giờ thứ Hai giờ Việt Nam. Bằng tim thì nhà đạt số đó trước đứng trên. Người thả tim phải có nhà. Nhà bị khóa không lên bảng. Tim ở bảng `nest_hearts`, giữ tám tuần, không có thưởng, khác với điểm ấm cúng và tim của Sảnh Danh Vọng. Mọi đường sang nhà khác phải gọi `app.askHearts()` sau khi đổi `ui.ctx`.
- Tele trong Bạn bè hỏi `garden:street` qua API sảnh khi mở danh sách và cập nhật lúc còn mở. Chỉ `garden:tele` mới trả nhà, tầng và tọa độ. Khi đổi nhà, hỏi lại sau khi tải đồ, rồi tìm ô trống bằng `walkways.beside`. Điểm đến có thể là nhà mình, nhà bạn hoặc nhà thứ ba.
- Ở nhà mình, đang Trang trí, Xây nhà hay Sơn sửa (kể cả đang cầm một món) thì nút quay lại về Dạo chơi trong một lần bấm. Đang Dạo chơi thì một lần bấm là ra sảnh. Thứ che màn hình (bảng, chụp ảnh, hướng dẫn, chọn bài đàn) đóng trước.
- Lưới có `twice()` (thú ngân hà) mang mảng vật liệu, nên khi dọn cảnh phải duyệt `[o.material].flat()`. Lỗi trong `stop()` từng làm nút quay lại đứng ở lần bấm đầu.
- Rời nhà bạn bằng nút quay lại hoặc Về nhà mình đi qua `goBack()` trong `nest-visits.js`: hiệu ứng ở chỗ đứng (`follow` bám theo người và xe), màn trời `cover({soft})`, `goHome()`, rồi hiệu ứng ở cửa nhà. `ui.homing` chặn chạm và lần bấm quay lại tiếp theo. Phòng đơn khách vẫn về thẳng.
- Hiệu ứng Tele dùng chung một bộ vẽ canvas cho xem thử và khi đến nơi. Mây trắng miễn phí. Giá nằm ở `nest.tele`. `portals` lưu mã đã mua, `portal` lưu mã đang dùng. `validNest` kiểm tra quyền sở hữu và tính vàng, `nestGems` tính kim cương. Gửi tư thế mới trước hiệu ứng. Máy chủ lấy quyền từ bản lưu và chỉ báo cho người cùng nhà.
- Hàng xóm: bảng Bạn bè (nút **Thăm nhà**) có **Mời kế bên**. Hai chủ nhà đồng ý thì có cầu, tối đa `links.max` nhà. Lệnh `links`, `link-ask`, `link-yes`, `link-no`, `link-end` nằm trong `worker/nest-links.js`, số ở `nest.links`. Hai người cùng mời nhau là đồng ý. Bị từ chối hoặc bị hủy thì chờ `wait` giờ mới mời lại người đó, người chủ động hủy mời lại được ngay.
- Bốn chỗ quanh nhà: 0 phải, 1 trái, 2 sau, 3 trước, đầu kia của cầu luôn là `slot^1`. `placeLink` chọn chỗ, chỉ đổi chỗ nhà khác khi không còn cách nào. Tọa độ do `layout` trong `nest-street.js` tính, hai cầu 2 và 3 nằm chéo nên mọi phép tính qua cầu dùng `ax,az,bx,bz,ux,uz`, không dùng riêng trục x.
- Nhà chưa từng nối ai (`near` là null) đứng trong dãy tự xếp như cũ với những nhà cũng chưa nối. Đã từng nối thì chỉ có hàng xóm đã đồng ý, hủy xong chỗ đó để trống. Dấu này là dòng `slot` NULL trong `nest_links`, đừng dọn.
- Mỗi lần đổi liên kết giữ một lượt trong `nest_link_turns`, hai người bấm cùng lúc thì một bên làm lại từ đầu. Đừng ghi `nest_links` ngoài đường này.
- Người ở nhà bên nhận tin qua `/linked` của `nest-street`, người ngoài Tổ Ấm nhận như lời mời phòng với mã `HANGXM`. Ai đang trên cầu thì đi hết cầu rồi cảnh mới dựng lại (`around` trong `nest-linking.js`).
- Vật bay ngoài trời tránh nhà phía sau và phía trước theo `deep`, `fore` của từng nhà (`foreOf` trong `nest-flyway.js`). Thêm vật bay mới thì khóa nhớ đường bay phải có hai số này. Đi tới mép sau một nhà thì dừng ngay đầu cầu, vì đi thêm là bị tường che.
- Trong **Thêm → Cầu nối nhà**, chủ nhà chọn `bridge` cho nửa cầu của mình. `crossing` ghép hai mẫu và `planks` tính độ cao, bề rộng theo cùng một đường nối. Cầu vồng và đại lộ luôn ngang. Máy chủ gửi kiểu cầu cùng bản vẽ cho khách.
- Xe của ai chỉ dùng ở nhà người đó. `borrowed()` trong `nest-visits.js` nhận ra khách đang lái xe của chủ nhà: nút cầu ghi **Xe ở lại đây**, `giveBack` của `nest-outing.js` cho hạ xuống, trả xe về chỗ cũ rồi khách đi bộ qua cầu. Chỉ xe của chính người chơi (`origin` bằng '') được qua cầu.
- Mỗi xe chỉ có một chiếc trên mọi máy. Món trong nhà và xe người khác đang lái được ghép bằng loại và chỗ đậu cũ (`fixtureOf` trong `nest-company.js`), lệch chỗ là thành hai chiếc. Vì vậy máy khách không tự đoán chỗ xe đậu: chủ nhà gửi `parked` lúc xuống xe hoặc trả xe về chỗ cũ, bản lưu mới (`changed`) tới sau vài giây. Nếu vẫn lệch, xe chủ nhà đang lái kéo món cùng loại gần nhất về cho khớp. Khi chủ nhà lái qua nhà khác, `away` báo chỗ đậu ở nhà đang trống: khách không thấy, không lái được, máy chủ cũng từ chối. Nhà bên cạnh ẩn xe đang chạy qua `lane.miss`. Số sao đi theo tư thế ở vị trí thứ bảy của `it`. Pet nghỉ hay đi theo gửi bằng `pets`.
- Xuống xe: `off()` trong `nest-outing.js` gọi `parked` của `nest-yard.js`. Món đã đổi chỗ thì `parked` lưu chỗ mới rồi trả `true`, và hai nút `.nsWhere` hiện 20 giây (`asked`). **Về chỗ cũ** gọi `returned`, đặt lại theo `old.was` và lưu lần nữa. Khách (`ctx.kind` là `guest`) không được hỏi, `settle` trả món về ngay và không lưu gì. `cut()` và lần dùng món khác xóa câu hỏi.
- Đang lái có thể chạm cầu hoặc dùng nút sang nhà. `playground.cross` dẫn xe theo đường tới cầu, `walkOn` dời xe và người sang hệ tọa độ mới. Xe khách đi cùng người lái, không ghi vào bản vẽ. Khi xuống xe ở nhà khác, xe trở về chỗ cũ. Chỉ ghép lại với món gốc khi về đúng nhà.
- Xe bay qua lại giữa các nhà đang thấy. Khoảng ra xa là `flight` trong `nest-data.js`: `near` cho xe bay thường, `far` cho xe có `far:1` trong `rides`. Ở trên nhà bên, `scene.overHome` cho nút **Ghé nhà này**, `flyTo` trong `nest-visits.js` chuyển sang nhà đó khi xe vẫn đang bay. Xe của chủ nhà vẫn chỉ đáp ở nhà họ.
- Xe du hành hạ xuống tầm đàn thú khi rời đảo (`cruise`) và bay cạnh thú qua `join` của `nest-play.js`, `scene.sail` chọn đàn. Kéo cần lái là rời đàn. Đoạn cuối khi đáp đi thẳng vào chỗ (`glide`), vì máy ít khung hình làm tàu lượn vòng mãi.
- Thêm giới hạn bay xa hơn thì kiểm tra `afar` trong `worker/nest-live.js`, tư thế vượt số đó bị máy chủ bỏ.
- Siêu xe trong `nest-supers.js`: thân dựng từ một dãy mặt cắt, cửa là khối riêng có `lid`. `trip.open` (0 đến 1) mở cửa khi lên xe, `settle` khép lại sau khi xuống. Lửa ống xả chỉ hiện khi xe chạy, và tắt khi `trip.gait` về 0. Xe có cửa mở ghi `doors:1` trong `rides`.
- Cột tùy chọn cuối của món trong `nest-data.js` nhận `g<số>` là giá kim cương. Giá, cấp và tốc độ vẫn sửa trong admin, mục Con số.
- Đang lái mà gần cầu thì nút qua cầu màu vàng, nút xuống xe chuyển màu nhạt (`.riding` trong `nest.css`).
- Hướng dẫn: `nest-guide.js` có hai phần, `home` gồm năm chặng và `job` cho đơn đầu tiên. Nó hỏi `doing()` trong `nest-lessons.js` xem người chơi đang làm gì, `goTo` mở đúng chỗ, `pointAt` chọn chỗ cho bàn tay chỉ. Mỗi bước có một hình cùng `id` trong `nest-guide-art.js`. Cách chơi cho xem lại cả bài hoặc từng chặng.
- Mẫu nhà trọn bộ (`nest-manors.js`): nút trong Xây nhà ở công cụ Phòng và Mái, hoặc **Thêm → Mẫu nhà trọn bộ**, mở `showManor` của `nest-grand.js`. **Xem thử** dựng nhà lên đảo mà không ghi vào bản lưu, dùng thanh `.nsShoot`. **Mua** cần chạm hai lần. **Dựng** cất đồ cũ vào kho, lưu nhà cũ vào ô Bản thiết kế còn trống, hoàn tác được.

- Hoàn tác một lần dời đã trả thì số ô vào `ui.moveCredit` cho lần dời tới, không hoàn vàng. Mất khi đóng Tổ Ấm.
- Đổi một món trong mẫu nhà đã bán: thêm hàng vào `renewals` của `nest-manors.js` (món cũ, món mới, món phải dời). Người mua trước được tặng món mới một lần khi vào Tổ Ấm (`renewHomes` của `nest-renewal.js`), ghi vào `renewed` trong bản lưu. Món cũ còn ở đúng chỗ bản vẽ và chỗ mới trống thì đổi luôn, cả trong Bản thiết kế, không thì món mới nằm trong Kho. `validNest` chỉ cho mỗi nhà một lần, và không cho bản lưu bỏ `renewed`. Không xóa hàng cũ trong `renewals`. Muốn thêm đồ nhỏ vào nhà trọn bộ thì khai trong một nhóm mới như `later`: nhóm đó vừa được bày trong bản vẽ mới, vừa thành hàng `<mã nhà>-song` trong `renewals` (`home`, `gives`) để người mua trước nhận vào Kho. Không thêm vào `later` đã phát hành, vì người đã nhận sẽ không nhận lần nữa. Đồ mới của ba nhà khởi đầu miễn phí cho người đang ở, xem `validNest`.
- Dời cả nhà: nút cạnh **Mẫu nhà trọn bộ** trong Xây nhà, hoặc **Thêm → Dời cả nhà**, mở dụng cụ `move`. Mũi tên theo hướng màn hình, kéo nhà cũng được. `ui.shift` giữ nhà đang xem thử, `ui.home` chưa đổi cho tới khi trả vàng. Mọi lối ra gọi `putBack()`. `houseOf` tìm phần thuộc về nhà (tường, sàn, mọi tầng, đồ trong nhà, đồ treo tường), `shiftHouse` dời đi và trả về món ngoài sân bị vướng để cất vào kho. Hoàn tác đưa nhà về chỗ cũ, không trả lại vàng.

- Tiệc: **Thêm → Tiệc Tổ Ấm** mở `party()` của `nest-party.js`. Chủ nhà mở thì `NestStreet` giữ giờ tan theo nhà trong `parties` và lưu vào `ctx.storage`, nên chủ nhà ra ngoài tiệc vẫn chạy và quay lại được báo còn bao lâu, báo cho người trong nhà và nhà bên, `permit` cho mọi khách dùng đồ tới khi tan. Máy nối lại tự gửi số giây còn lại (`tellParty`). Pháo hoa bấm tay đi qua `works`, pháo tự bắn không gửi gì: mỗi máy tính cùng một đợt từ giờ máy chủ (`volleyNow`). Tiệc không có thưởng và không ghi vào bản lưu.
- Gói tiệc (`nest-galas.js`): Tiệc Nhà miễn phí, năm gói mua một lần, lưu trong `nest.galas`, gói mở gần nhất là `nest.gala`. `validNest` và `nestGems` tính tiền. Máy chủ chỉ nhận gói đã mua: gói vừa mua mà bản lưu chưa tới thì tiệc bắt đầu là `home`, khi `profiles.js` báo `/changed` kèm `X-Nest-Galas` thì đổi sang gói đó (`who.want`).
- Sân khấu (`nest-stage.js`) nổi trước cổng, lệch phải `ring.x` mét vì nhà hàng xóm phía trước đứng bên trái (`slant` trong `nest-street.js`), `gala()` trong `nest-scene.js` dựng và dỡ theo danh sách `stages()` của `nest-party.js` gửi bốn lần mỗi giây, cả của nhà bên. Khi có sân khấu, `home.gala={kind,z}` làm `walkways`, `groundAt` và giới hạn camera mở rộng ra trước, nên không được lưu nó. Mặt đất nằm ở `standAt` và `blocked`, sửa hình bục thì sửa cả hai. Sàn, màn hình và đèn rọi mỗi thứ một lượt vẽ bằng shader. Máy không có GPU dùng lưới màu đổi theo nhịp.
- Khuấy động: `cheer` của mọi người, `cue` chỉ của chủ nhà, `works` của ai cũng được. Máy chủ cộng `heat`, đủ 100 thì gửi `show` và mọi máy bắn cùng một màn. Số lần mỗi người là `fest.heat`, máy chủ nhà gửi kèm trong `need`. Mất mạng thì máy tự cộng (`alone`). Kiểu pháo là số thứ tự trong `shells`, hình ở `blooms` của `nest-magic.js`, chỉ thêm vào cuối.
- Lời mời dự tiệc là tin `invite` trong chat sảnh với mã `festCode`, gửi qua API `garden:'party'`. Người nhận ở đâu trong game cũng thấy, `joinParty` trong `lobby-invites.js` đưa tới bằng Tele. Đang mở sẵn Tổ Ấm thì sự kiện `nestparty` để `nest-party.js` tự đi.
- Nhảy: `hero.dance` là số điệu, `dance()` của `nest-dance.js` uốn khớp theo `beatNow()`. `poseOf` gửi khớp như lúc dùng đồ nên máy khác không cần biết điệu nào. Bước đi, ngồi hay dùng đồ thì thôi nhảy. Có người ngồi vào đàn thì nhạc tiệc im.

### Sân và cảnh quanh đảo
- Cảnh tự nhiên chỉ để ngắm: không vào `home.items`, không chặn đường đi, không chiếm đất. `nest-ways.js` đọc nhà rồi tìm đường từ cầu gỗ tới cửa, né đồ và tường. `nest-meadow.js` vẽ lối đi, cỏ, hoa. `nest-rim.js` trồng cây, rào, cổng trong viền 1,5 m không xây được. Rào có từ cấp 2, cổng từ cấp 3, vòm hoa cấp 6, cột đá cấp 9, đèn dọc lối cấp 10, đèn quanh đất cấp 11, chậu hoa cấp 12. Kiểu dáng theo mái qua `themeOf`. Những mốc này chỉ đổi hình nên để trong code.
- Lối ra cổng có ba cách trong **Xây nhà → Lối đi**. Tự nối: `home.path` là `null`, `yardWays()` tìm đường, `home.way` (khóa `p`) là kiểu mặt đường, 0 là đổi theo cấp nhà. Tự vẽ: `home.path` là Map ô nửa mét, lưu ở khóa `q` theo từng đoạn `[hàng, ô đầu, số ô, kiểu]`. Không lối: `home.path` rỗng. Mọi nơi cần biết lối đi (cỏ, đèn, mẫu sân vườn) gọi `yardPath()`, đừng gọi thẳng `yardWays()`.
- Ngón tay vẽ tới đâu `scene.lay()` chỉ dựng lại lối đi, nhấc tay mới `refresh('path')` để cỏ và đèn theo. Lối đi vẽ tay vẫn hiện khi ẩn cảnh tự nhiên. Lên cấp thì `stretchPath()` kéo phần chạm cổng cũ tới cổng mới.
- Kiểu lối đi trong `paths` lưu theo thứ tự, kiểu mới thêm ở cuối, rồi chạy `node scripts/build-nest-art.mjs paths` để vẽ lại ảnh mẫu. Giá mỗi ô và mốc cấp nhà sửa ở admin, nhóm Kiểu lối đi. Mốc chỉ khóa nút chọn, lối đã vẽ không mất.
- Lối đi tính vàng theo ô 1 x 1 m, bằng bốn ô nửa mét. `state.lanes` ghi số ô đã mua của từng kiểu, chỉ tăng, nên xóa rồi lát chỗ khác không tốn thêm. `lanesOf()` cộng cả ô tặng của kiểu theo cấp nhà (`lanesGiven`). Bản vẽ thiếu ô thì nằm trong `ui.trial` với khóa `lane`, chưa lưu, tới khi bấm **Lát**. `app.untry()` gỡ nó. `validNest` tính tiền lại từ `lanes`: nhà chưa có khóa này được giữ mọi ô đã vẽ, lên cấp được thêm đoạn tới cổng mới.
- Một kiểu lối đi gồm mặt đường (`pathSkins`), viền sát mép (`edge`) và đồ nhỏ trên cỏ (`trim`), hoặc từng miếng rời (`steps`). Viền và đồ nhỏ dựng trong `nest-lanes.js`, có giới hạn số món cho máy yếu. Kiểu màu nhạt hạ sáng bằng `pathTone` để không cháy trắng lúc trưa.
- `home.bare` (khóa `b` trong bản lưu) ẩn cảnh tự nhiên, khách cũng thấy như chủ nhà chọn.
- Dưới và quanh đảo chỉ có vũ trụ, ngày cũng như đêm, không còn núi, ruộng, sông (biti yêu cầu). Ban ngày nửa trên là trời xanh, nửa dưới là không gian xanh tím nhạt với biển mây hồng ở chân trời. `nest-starway.js` là sông sao uốn dưới đảo. Hành tinh trong `orbits` của `nest-cosmos.js`, hình vẽ sẵn bằng `node scripts/nest-space.mjs worlds`.
- Máy không có GPU dùng hai bức tranh vẽ sẵn từ chính cảnh đó (`nest-panorama.js`, `art/nest-night.webp`, `art/nest-day.webp`). Cung hoàng đạo không nằm trong tranh mà đứng thật trong cảnh (`plainSigns`). Sửa cosmos, whirl hay starway thì chạy lại `node scripts/nest-space.mjs sky`. Lớp nền này nằm trong hình giữ lại của `render.js` (`backdrop()`), nên khung nhìn đứng yên không tốn thêm. Đổi món nào trong đó phải gọi lại `backdrop()`.
- Tâm nhìn được ra ngoài mép đất `around` mét (`nest-camera.js`) để xem trọn hai đảo vườn trước cổng.
- `nest-terraces.js` thêm hai khoảnh vườn ngoài mép trước, trái và phải cầu gỗ, theo `themeOf()` của mái: nhà gỗ, nhà quê Việt, biệt thự kính, cổ tích, pha lê, hoàng gia, ngân hà, Long Cung, Phượng Hoàng. Bên trái có từ cấp 2, bên phải từ cấp 4. Cây, hồ ẩn cùng cảnh tự nhiên, còn đất luôn có.
- `nest-fronts.js` coi hai khoảnh đó là đất: đi ra qua khoảng hở của rào (`footing`, dùng trong `nest-walk.js`), đặt đồ được (`frontSeat`, `fits`), trừ xe và cầu thang. Đồ ở đó lưu theo tọa độ của đảo với số tầng -1 (trái), -2 (phải), nên lên cấp thì đi theo đảo. `home.level` cần có để `encode()` biết. Đặt đồ trúng cây hồ (`solids`, phải khớp hình vẽ trong `nest-terraces.js`) thì vườn đó tự dọn, lưu ở khóa `e` của bản nhà, bật lại trong **Thêm → Sân vườn**. Bản đồ đèn chỉ dài ra trước khi có đồ ở đó.
- Mặt nước lăn tăn và ngọn cây đu đưa do `ripple` và `sway` trong `nest-paint.js`, mạnh theo gió, đứng yên khi máy bật giảm chuyển động.
- `yardGlow` đưa đèn của cảnh tự nhiên và cửa sổ phòng đang sáng vào bản đồ đèn dưới dạng `gardenlamp` có `n` âm.
- Mẫu sân vườn (`nest-gardens.js`, bảng `nest.gardens` trong admin) là đồ thật, mua vào kho rồi đặt ở chỗ trống.

## Dữ liệu và luật
- `moved` là tổng số ô nhà đã dời từ trước tới nay, chỉ tăng. `validNest` thu phần tăng thêm nhân giá mỗi ô (`nest.moving`). Trang bản cũ không gửi số này thì `worker/profiles.js` giữ số đã lưu.
- Mẫu nhà đã mua nằm ở `manors`. Một lần mua cho luôn mọi mẫu tường, sàn, cửa, mái vào `skins` và đồ đạc vào `own`. Giá và cấp mở ở nhóm `nest.manors`, máy chủ thu bằng `validNest` hoặc `nestGems`. Mẫu có cờ `manor` bán lẻ theo cấp nhà. Tường, sàn và mái của bộ mua một lần, cửa tính từng cái. Kính mới ngoài bộ tính theo mảng.
- Xây → Tường cho chọn kính hai mặt. Mỗi mét kính đồng mẫu ở hai phía chỉ dùng một mảng. Sơn kính thay cả hai mặt, cửa giữ nguyên. Vách cũ một mặt được hiển thị xuyên từ hai hướng.
- Hàng nhóm đồ (`tabsOf` trong `nest-view.js`) không lặp tên. Kệ `viet` và `le` gồm đồ riêng của kệ và mọi món cùng phong cách. Các phong cách khác nằm ở cuối bảng **Tất cả**.
- Bản lưu ở `user.nest`, đọc qua `nestState()`. `plan` là bản vẽ đã `encode()`, `own` số món đã mua, `skins` mẫu tường sàn, `shine` độ bóng, `jobs` số sao từng đơn, `look` kiểu tường, camera (`free`, `back` hoặc `first`), Pet đi theo, `rows` là đã nắn hàng rào cũ (`mend()` chạy một lần cho mỗi nhà, lúc vào nhà mình), `guide` phần hướng dẫn đã học, `finds` ngày và số món từng mùa đã nhặt.
- Cửa và cửa sổ có giá thì tính từng cái: `counts` giữ số đã mua theo mã mẫu (`{"o8":2}`), `leftOf` cho biết còn gắn được mấy cái, `gainSkin` cộng thêm một. Nhà có từ trước khi tính từng cái được giữ mọi cửa đang gắn (`countsOf`). Bản vẽ dùng nhiều hơn số đã mua thì `decode` thay bằng mẫu miễn phí cùng loại. Bản lưu từ máy còn chạy bản cũ thiếu `counts` thì `worker/profiles.js` giữ số cũ.
- Gạch lát (`f…`) và giấy dán tường (`w…`) có giá thì mua theo ô, một mảng tường có hai mặt là hai ô. `counts` giữ tổng số ô đã mua, `unitOf` tính giá một ô bằng giá mẫu chia cho số ô ở nhóm **Gạch và giấy dán tường tính theo ô** (`nest.squares`). Mẫu nằm trong `skins` mà không có số trong `counts` (mua từ trước, quà của khách, đi kèm mẫu nhà trọn bộ) thì dùng không giới hạn, xem `endless`. Mái và đất mua một lần cho cả nhà.
- Đang xem thử thì mẫu đã nằm trong `ui.home`, nên `app.short(key)` cho biết còn thiếu bao nhiêu ô, `buySkin` mua đúng số đó. Tô bằng ngón tay khi còn đủ ô thì dán luôn, thiếu thì chuyển sang xem thử.
- Xây thêm mà hết ô thì `trimToStock` đổi phần mới sang mẫu thường, `stock()` trong `nest-keep.js` báo cho người chơi. Phòng và nền mới vẽ thì đổi cả, tường dời chỗ thì chỉ đổi phần thiếu.
- Món cơ bản có `free` trong bảng `nest.items` (cột **Miễn phí** trong admin): đặt bao nhiêu cũng được, không trừ tiền, máy chủ không tính giá.
- Cột 8 trong `plan.i` gộp hai trạng thái: 1 là đang tắt, 2 là đang treo tường.
- Mã món, mẫu và số thứ tự đơn nằm trong bản lưu. Không đổi tên, không đổi thứ tự, đơn mới chỉ thêm ở cuối.
- Đất số 8 trước đây là Cát trăng, nay là Đồng hoa sao, nên nhà đã mua tự có đất mới. Đất và gạch mới thêm ở cuối bảng, rồi chạy `node scripts/build-nest-art.mjs skins` để vẽ lại ảnh nhỏ. Nắng ban ngày làm màu nhạt đi nhiều, nên chọn màu đậm hơn ý muốn và xem lại trong cảnh 3D.
- Máy chủ kiểm tra bằng `validNest()` và trả về số vàng phải trừ. Món cuối của một bộ Kho báu là quà. Đơn khách quý mở theo hạng ở `nest-vip.js`.
- Giá kim cương ở nhóm **Đồ mua bằng kim cương** (`nest.gems`), giá vàng của hai kệ nằm chung nhóm **Đồ trang trí** (`nest.items`). Máy chủ trừ kim cương trong `worker/economy.js`. Nâng sao trả bằng vàng, kể cả món mua bằng kim cương.
- Một hàng trong `plan.i` có 10 cột, cột cuối là độ nghiêng và bỏ trống khi bằng 0. Bản lưu cũ thiếu cột này vẫn đọc được.
- Nhà đang thăm gửi kèm `shine` để khách thấy sao của chủ nhà, nhà bên cũng vậy.
- Nâng sao: `model(id,màu,nét,treo,sao)` dựng luôn vẻ ngoài mới vào khối của món đồ nên không thêm lượt vẽ. `polish()` đổi chất liệu trong `kit`, `trim()` thêm bệ theo loại đồ (sàn, tường, trần, thảm, bàn), xe do `livery()` trong `nest-livery.js` đính ngay trên thân: `k.skin()` dò bề mặt rồi `k.on()` gắn nẹp, đá quý, huy hiệu vào đúng khối, nên đồ trên cửa mở theo cửa và đá trên bánh quay theo bánh. Không thêm gì dưới gầm vì biti chê vòng sáng xấu. Xe ngồi lên trên (`saddled` trong `nest-models.js`) thì không đính ở mặt trên. Hàng rào, cầu thang và món treo tường chỉ đổi chất liệu. Nút **Nâng sao** mở bảng `shine` với hai hình từ `scene.portrait()`, trả vàng ở `shineNow`. Giá ở nhóm `nest.shine`.
- Cỡ đất từng cấp ở `nest-data.js`, rộng thêm theo nhóm **Đất của đảo nhà** (`nest.land`). Đất luôn chẵn ô quanh giữa đảo.
- Khi dạo chơi, `walkingLook()` sao chép trang phục và bỏ Pet gắn sẵn ở ô 32. `equippedPet()` trả về đúng một Pet nếu ô 32 chứa mã đã ấp. Nếu không, người chơi đi một mình và không có nút gọi Pet. Máy chủ cũng dùng quy tắc này cho khách. Tắt Pet ở Tổ Ấm không thay đổi trang phục ngoài sảnh.
- Pet đứng chếch sau lưng, giữ khoảng cách khi dừng. `steerCompanion()` chọn đường thẳng khi trống, dùng lối đi trong nhà khi vướng vật, chờ hết cầu thang mới tìm đường khác. Khách thấy Pet chính theo bản lưu khi kết nối, gồm cả mức trưởng thành và tinh thông. Máy dùng CPU ở mức thấp ẩn Pet của khách.
- Viền đảo, bến gỗ và đèn bến ghép chung trong `buildIsland()`. Cây, bụi hoa, hàng rào, đèn và hộp thư giữ mã vật phẩm cũ trong `nest-models.js`.
- Trời, giờ, mùa tính từ giờ chung trong `nest-weather.js`, nên bạn bè thấy cùng bầu trời. Đổi giữa dạo chơi, trang trí, xây, sơn giữ nguyên giờ và thời tiết. Chỉ bài học và phòng đơn khách có ánh sáng riêng.
- Nét riêng từng mùa nằm trong bảng ở `nest-sky.js`: xuân cánh hoa và bướm, hạ nắng gắt và đom đóm nhiều, thu lá rơi và đèn trời, đông tuyết và băng lấp lánh. Cực quang có cả bốn mùa. Mặt trời, trăng ở `nest-orbs.js`, nơi nối cả phần trời. Vị trí theo giờ trong cảnh 3D, độc lập với camera. Cầu vồng phía đối diện mặt trời chỉ có đầu đợt nắng sau mưa ban ngày, trừ mùa đông.
- Thời tiết chuyển dần trong `turn` giây (nhóm **Tổ Ấm · Ngày đêm, mùa và thời tiết**), mùa chuyển lâu gấp năm. Trong lúc chuyển, `airNow()` trả thêm `from`, `to`, `fading`, còn `airMix()` trộn hai bầu trời: mây kéo tới trước rồi mới mưa, mưa tạnh rồi mây mới tan. Tên thời tiết và tiếng nền đổi khi đã thấy được, khoảng 42% quãng chuyển.
- Mây (`nest-clouds.js`) sống vài phút rồi tan, đám mới lấy kiểu của mùa lúc đó: xuân mây bông nhỏ ửng hồng, hạ mây tháp cao, thu mây vảy ánh vàng, đông mây thấp trải dài. Ảnh mây giữ riêng ánh nắng, ánh trời và viền sáng ở ba kênh màu, màu thật tính lúc vẽ.
- Cực quang (`nest-aurora.js`) có quanh năm, độ mạnh ở `aurora` trong bảng mùa của `nest-sky.js`, màu ở `hues`. Mỗi khung hình vẽ bản đồ nếp gấp rồi dò tia vào một ảnh bằng một phần ba màn hình (máy yếu một phần tư), sau đó phóng lên vòm trời. Dưới đường chân trời là ảnh phản chiếu. Trời nắng ban ngày dùng cùng các dải đó với màu ngọc trai. `glow` là màu cực quang hắt lên mái và cỏ. Nếp gấp chỉ vẽ lại 30 lần mỗi giây, ảnh dò tia vẽ lại khi có nếp mới hoặc camera đổi. Khi đất của một nhà lấp kín màn hình (`grounded()`) thì không vẽ gì.
- `nest-whirl.js` có chỗ đứng trong cảnh ở độ sâu 21, nên trượt theo khi đi. Qua cầu thì `moved()` giữ nguyên chỗ rồi đưa về từ từ. `nest-signs.js` đặt mười hai cung ở chỗ cố định quanh các đảo (`places(spread(lots))`), sáu cung thấp dưới mặt đảo, sáu cung cao ở vòng ngoài, thêm nhà bên thì vòng giãn ra. Lần lượt từng cung sáng rõ hơn. Chạm vào cung hoặc **Thêm → Ngắm chòm sao** thì `signTour` đưa camera tới, dùng chung `watch()` và thanh Góc cũ với lời mời ngắm. Trời nhiều mây (`grey` từ 0,45) thì không ngắm được. Hình người, vật vẽ bằng `node scripts/nest-signs.mjs`, sao và nét nối lấy từ `nest-zodiac.js`. `nest-falls.js` đặt thác ở viền 1,5 ô không xây được, chừa bến phía trước và chỗ nối cầu gần phía trước hai bên.
- Phòng đơn khách và lúc thử đèn không có cực quang, cung hoàng đạo và ngân hà xoay. Máy không có WebGL chỉ có sao, trăng, mặt trời và pha lê dưới đảo.
- Vũ trụ (`nest-cosmos.js`) lấy tinh vân vẽ sẵn trong `art/nest-cosmos.webp`, chép vào sáu mặt khối lập phương, mỗi khung hình một mặt. Đổi tinh vân thì sửa `scripts/nest-nebula.mjs`, chạy `node scripts/nest-space.mjs cosmos` (khoảng ba phút) rồi `sky`. Mỗi mặt có viền 16 điểm để không lộ đường nối. Nó đi theo mắt nhìn, nằm cả phía dưới đảo vì camera thường nhìn xuống.
- Rồng và cá voi (`nest-beasts.js`) chỉ bay ngoài trời, mọi người thấy chung một con. `nest-flyway.js` vạch đường bay theo dãy nhà, vòng sau các đảo và cách mép đất vài mét, không phụ thuộc camera. Vị trí đầu rồng tính từ `serverNow()` và `flightAt()`, nên ai vào giữa chừng thấy đoạn còn lại. Hai nhà cạnh nhau cùng có người thì cùng lấy một nhà làm mốc (`timedBy()`, mã nhỏ nhất). Qua cầu thì `air.moved()` dời đường bay theo. Ra ngoài khung hình thì không vẽ. Tiếng `nest:dragon`, `nest:whale` gọi trong `skied()`, một lần khi đang tới và một lần khi ngang nhà. Thử nhanh bằng `ui.scene.fly('dragon')` hoặc `fly('whale')`.
- Ngoại cảnh xa dùng chung giờ máy chủ và nhà làm mốc. Ban ngày có mây ánh ngọc, khinh khí cầu. Ban đêm có tinh vân, sứa co bóp, tinh thể và cá voi. Cá đuối và đàn chim thiên thần bay qua cả ngày lẫn đêm. Đã bỏ các đảo trang trí. **Thêm → Chụp ảnh → Ngắm trời** tạm chuyển sang góc thấp có mái nhà, **Góc cũ** hoặc **Xong** trả lại camera. Cá đuối và sứa nằm ngoài khung hình thì không vẽ (`within` trong `nest-marvels.js`). Bài test cần thấy đủ mọi con thì truyền `sees`.
- Dải thú trong `nest-river.js` chạy theo `trailAt(serverNow())`, mặc định hiện 60 giây rồi nghỉ 5 phút (admin `nest.weather.trail`, `nest.weather.rest`). Đổi hướng và độ uốn theo đợt. Giảm trung bình 20% bằng cách luân phiên bỏ một trong mỗi năm con. Ban ngày là lụa cầu vồng, ban đêm là dòng sao. Giữ độ sáng trong sương, mây và mưa. Chỉ mờ dần ở hai đầu đợt và ẩn khi xem thử ánh sáng hoặc làm đơn khách. Độc lập với lịch rồng và cá voi. WebGL dùng InstancedMesh, máy không có WebGL dùng mẫu đơn giản chung hình học.
- Thú ngân hà không được lộ khung hay chớp giật, giữ các điều sau. Thân là một khối kín từ `flesh()`, không ghép mảnh chồng nhau. Lúc hiện ra và mờ đi thì dùng cặp vật liệu `ghostly()`: vẽ độ sâu trước rồi mới tô màu, nên không thấy bên trong. Vị trí lấy qua `steady(clock)` chứ không đọc thẳng giờ máy chủ, vì giờ được chỉnh lại sẽ làm thú nhảy. Nhà bên hiện thêm hoặc lên cấp thì đường bay chuyển dần bằng `between()`. Đốm sao trên da tự to và nhạt ra khi ở xa (`starsIn()`). Bản gần và bản xa đổi nhau ở hai khoảng cách khác nhau. Hình và chương trình vẽ được dựng sau màn tải (`ready()`).
- Quầng sáng và lông của thú trên dải có hai mức như thân: gần dùng `aura`, `hair`, ngoài 46 m dùng `farAura`, `farHair` ít điểm hơn (`nest-herd.js`). Mỗi con chỉ vào một mức.
- Mỗi đợt ngoại cảnh đi một phía: `courseOf(n)` trong `nest-weather.js` chia sáu đợt thành hai lần sau nhà, hai lần trước nhà, mỗi đầu phố một lần, kèm độ xa, độ cao và độ uốn. Độ uốn chỉ được đẩy ra xa đất. Rồng, cá voi, dải thú và đàn chim thiên thần dùng chung qua `flyway({course})`. Cá đuối, sứa, tinh thể và khinh khí cầu dùng `seatOf()`, vài phút mờ đi rồi hiện ở chỗ khác. Cổng không gian (`nest-rift.js`) luôn đứng một chỗ sau dãy nhà theo `places.gate`, cả khi có khách tới hay đổi giờ. Mọi thứ tính từ giờ chung nên bạn bè thấy giống nhau.
- Đàn cá heo hồng (`nest-dolphins.js`) nhảy sóng một vòng quanh dãy nhà mỗi 35 giây, đường đi là `flights.dolphins`, chỉ vẽ con nằm trong khung hình. Cứ chín vòng mới có một lần mời ngắm (`every`). Máy không có card đồ họa chỉ vẽ đúng vòng có lời mời, để lúc khác không phải vẽ lại khung hình.
- Đàn chim thiên thần (`nest-angels.js`) bay một vòng 52 giây, cứ chín vòng mời ngắm một lần (`every`). Một mẫu cho cả đàn, dựng bằng code: `position` là chim nằm phẳng sải cánh, `root` là chỗ cắm lông (dọc cánh, cao, trước, phần nào kéo), `quill` là toạ độ trên lông. Card đồ họa gập cánh theo `beat()` trong `moves`, đổi nhịp vỗ thì sửa ở đó để vệt sáng đầu cánh (`lightV`) khớp theo. Chỉ con đầu đàn có cánh thứ hai (`beast.z`). Phần sáng vẽ riêng, nhân sẵn alpha để không mất trên trời sáng. Máy không có WebGL không vẽ đàn này.
- Chỉ cá voi và cá heo có dáng đồ chơi (mắt to, miệng cười, má hồng, màu sáng), bật bằng `CHEEK` trong `skinF`. Chủ game đã chọn giữ hươu, kỳ lân, cáo, sư tử và cá đuối theo mẫu cũ, nên đổi phần dùng chung trong `nest-nebula.js` phải nằm trong `#ifdef CHEEK`. Bụng nhạt là `BELLY`, lụa mờ ở gốc vây là `LATE`.
- Camera ngắm thú lấy hướng đứng từ `aside()` trong `nest-flyway.js` (trung bình một đoạn dài), không lấy thẳng hướng vuông góc tại một điểm, vì chỗ đường bay cong camera sẽ bị quăng. Đường bay phía sau nhà được làm mềm bằng `eased()` khi có nhà nằm sâu hơn các nhà khác. Sau `air.tick()` phải gọi `rig.after()`, nếu không camera chậm hơn thú một khung hình và hình bị rung.
- Cá heo chỉ trong suốt lúc hiện và mất. Trời nhiều mây, tuyết, hoàng hôn vẫn vẽ đặc. Sứa, cá đuối, chim thiên thần ở sát camera thì tự nhường chỗ (`near` trong `nest-marvels.js`).
- Lời mời ngắm (`nest-gaze.js`) hỏi `scene.rare`, camera đi bằng `watch()` trong `nest-camera.js`: góc của người chơi giữ nguyên bên dưới nên hết đợt là về đúng chỗ cũ. Không hiện khi đang lái, sửa nhà, mở bảng, chụp ảnh hay học. Lời mời chờ khi dòng thông báo `#toast` còn hiện. Có nhà nằm sau đầu rồng hoặc cá voi thì `behind` trong `nest-beasts.js` hạ camera xuống.
- Món biết bay (`fly` trong `rides`) không xuyên nhà: `mayFly()` chỉ cho qua khi cao hơn `host.tall()`, là đỉnh thật của mái, cây và nhà bên. Dưới mái (`d.under`) thì lướt thấp ra bằng cửa rồi mới bay lên, và chỉ hạ xuống chỗ không có mái.

- Cá voi đi theo bảng `pod`: mẹ, hai con nhỏ, một con lớn. Màu `veil` và `halo` trong mẫu là dấu cho shader vẽ dải sáng và vòng bụi sao, không phải màu thật. Đổi `v`, `c` trong `flights` thì xem lại `.28` trong `flightAt` và khoảng ngẫu nhiên trong `passAt`, hai lượt bay không được chồng nhau.
- Số món, thưởng và số món để lớn một bậc ở nhóm **Tổ Ấm · Góc bốn mùa** (`nest.finds`).

## Dễ sai
- Sảnh rảnh 5 giây thì `warmNext` trong `lobby-isles.js` gọi `warmHome` (`nest-warm.js`) cho người đã có nhà, trừ khi bật tiết kiệm dữ liệu hoặc mạng 2G. Thêm tệp cần ngay lúc vào nhà thì thêm vào danh sách ở đó.
- Không có GPU thì cảnh vẽ mỗi 50 ms, và mỗi 33 ms khi đang đi, xoay hoặc kéo camera. Máy vẽ chậm thì chờ dài dần, nhiều nhất 90 ms (`slow`) (`brisk` trong `frame-budget.js`, `onTheMove` trong `nest-scene.js`). Máy vẽ một khung lâu quá 55 ms thì nhịp giãn dần theo thời gian vẽ, gần 80 ms mới về 90 ms và nghỉ 10 giây. Một khung dài đơn lẻ (dựng mái, vào góc ngắm) chỉ được tính tới 1,3 lần nhịp chậm nên không làm máy phải nghỉ. **Ngắm trời** cũng chạy nhịp 50 ms (`skyward`).
- Camera phải dừng hẳn thì bộ vẽ CPU mới giữ được ảnh nền: lệch một phần tỉ mét là cả nhà bị vẽ lại, góc Tổng quát nặng gấp bốn. Giá trị nào trong `nest-camera.js` đi dần tới đích mỗi khung thì dùng `toward()`, không viết `a+=(b-a)*k`.
- Mỗi lần cầm hay đặt đồ đều qua `light()`, nên `lampPicture` giữ quầng sáng từng đèn (`poolOf`), `yardWays` giữ vài kết quả gần nhất và trả lại đúng mảng cũ khi sân không đổi. `meadowOf` liệt kê mọi thứ mà cỏ hoa, lối đi phụ thuộc: thêm thứ mới vào `buildMeadow` thì thêm vào đó, nếu không sân sẽ không dựng lại. Đảo cũng vậy với `soilOf` trong `nest-scene.js`. Đừng sửa mảng mà `yardWays` trả về.
- `rebuilding()` trong `nest-scene.js` dựng nhà theo từng bước. Lúc vào nhà `prepare()` nghỉ giữa các bước, các lúc khác `rebuild()` làm liền một mạch. Trong lúc nghỉ, thứ gì cần dựng lại thì ghi vào `stale` như thường và được làm ở lượt sau. Bên trong hàm chỉ đọc `todo`, không đọc `stale`.
- `programs()` trong `nest-scene.js` nạp shader lúc còn màn tải, mỗi lần vài cái, rồi chờ card đồ họa xong bằng `chipIdle()`. Hỏi trình duyệt về shader trước lúc đó làm đứng cả trang.
- Máy vẽ bằng CPU: `draw()` dựng từng đoạn 14 ms và bỏ dở khung hình khi có cú chạm đang chờ (`tapWaits`, tham số `halt` của `render()`), tối đa hai lần liền. Từ lúc chạm nút tới lúc nút trả lời thì không bắt đầu khung mới (`heldTill`).
- Đóng nhà: `stop()` phải gỡ mọi listener và gọi `dimAll()` của `nest-motion.js`. Ảnh ánh đèn dùng chung cho mọi nhà còn giữ listener của renderer cũ thì cả nhà cũ không được dọn.
- Camera ngắm thú: `rig.after` chạy trong `air.drift()`, sau khi thú đã dời chỗ. Đổi thứ tự thì hình giật.
- Mái, trần chỉ dựng lại khi `planOf()` trong `nest-scene.js` đổi, tường khi `wallsNow()` đổi, đổi góc nhìn thì ẩn hiện. Thêm thứ gì mới làm đổi hình tường, mái, trần (loại đồ, trường mới của bản vẽ) thì phải thêm vào hai hàm đó. `cuts`, `attic`, `lands`, `aside` giữ tường, mái, đảo, đồ của bản vẽ trước cho hoàn tác và đường về nhà. `recolour()` đổi màu mái mà không dựng lại, chỉ khi mái không dùng `tint` ngoài lớp ngói. Lúc rảnh `readyRoofs()` dựng sẵn mái, tường cao và lối đi lại. `tapped` nhường một khung cho trang hiện nút trước khi vẽ 3D. `answer()` được gọi ở mọi lần bấm nút, và cho khung tiếp theo vẽ ngay, không chờ nhịp. `frameWhole()` khi nhà chưa dựng xong thì đợi khung sau mới lùi máy.
- Mẫu lối đi trong `nest-path-art.js` có thể trùng tên mẫu trong nhà (`planks`, `clouds`, `galaxy`, `petalfall`). `own()` trong `nest-skins.js` tách hai loại theo chữ `p` đầu mã, đừng gộp chung vào `patterns`.
- Tên tầng trên nút T lấy từ `streetFloor` trong `nest-modes.js`: tầng chỉ có ở nhà bên thì gọi theo nhà bên. Đừng gọi thẳng `floorName` với tầng của cả dãy.
- Số của phần đánh đàn (`tune`) khai báo ở `nest-pay.js` để sảnh đọc được mà không nạp bài hát. `nest-music.js` chỉ xuất lại.
- Người khác trong nhà tự suy ra bục, chăn, đồ cầm và cửa tủ từ món đang dùng (`busyWith` trong `nest-company.js`), không gửi thêm số nào. Đổi cách dùng đồ của mình thì sửa cả chỗ đó.
- Tay nhân vật chỉ dài khoảng 0,2 mét. Điểm chạm ở quá xa thì tay chỉ duỗi về phía đó, nên cho người đứng gần lại hoặc cúi xuống.
- `nest-fit.js` nạp mẫu 3D nên không được dùng trong `worker/`. Máy chủ chỉ đọc `nest-seats.js`.
- Sương trong `nest-sky.js` có hai mức. `indoors` chỉ đúng khi camera theo nhân vật và người chơi đứng trong phòng. Góc nhìn toàn cảnh luôn dùng mức ngoài trời.
- Trường `it` của phiên trực tuyến có thể thêm phần tử thứ sáu là chỉ số chỗ tính từ 0. Máy chủ xét cùng nhà, tầng, mã món và vị trí ban đầu. Khi hai người chọn cùng chỗ, trả về chỉ số còn trống hoặc -1. Người dùng bản cũ chiếm chỗ 0. Chỗ chỉ tồn tại theo tư thế hiện tại, không ghi vào bản lưu.
- Chỗ ngồi và hướng từng mẫu trong `nest-seats.js` dùng tọa độ cục bộ. Đổi hình học xe hoặc đồ chơi cần chỉnh đồng thời mốc tựa, độ cao và `driverFit` ở `nest-play.js`. Mọi máy dùng cùng kích thước và khớp ghế vào phần đang chuyển động. Chỉ người lái được đổi chỗ đậu.
- Tele nhìn thẳng từ trên xuống. `scene.above()` (phần `high` trong `nest-camera.js`) đưa camera lên ngay trên đầu nhân vật ở cả ba góc nhìn, phủ lên góc đang dùng rồi tự trả lại khi hiệu ứng xong hoặc khi người chơi bước đi. Máy bật giảm chuyển động thì không đổi góc.
- Mọi hình của Tele nằm ngang quanh nhân vật và rơi xuống từ trên cao, đừng vẽ hình dựng đứng đối diện màn hình. `space()` trong `nest-portals-kit.js` đổi vị trí thật (`x`, `z`, độ cao `h`) ra màn hình: `level(h)` đặt một hình phẳng nằm ngang, `post()` dựng vật đứng ngả ra ngoài, `at()` cho một điểm, `drop()` là độ cao còn lại khi rơi. Nhờ vậy người đứng xem từ góc nghiêng vẫn thấy hình nằm đúng mặt đất. Vòng dưới đất lấy độ rộng và độ dẹt (`tilt`, 1 là nhìn thẳng từ trên) từ một vòng tròn thật chiếu qua `scene.screen`. `nest.tele` có thêm Trụ Ánh Sáng, Mưa Hoa Đào, Băng Tinh, Thánh Trận và Cực Quang. Giữ các mã cũ.
- Chỗ ngồi và hướng từng mẫu trong `nest-seats.js` dùng tọa độ cục bộ. Đổi hình học cần chỉnh đồng thời mốc tựa, độ cao và `driverFit` ở `nest-play.js`. Mọi máy dùng cùng kích thước và khớp ghế vào phần đang chuyển động. Chỉ người lái được đổi chỗ đậu.
- Một chuyến Tele trong `nest-visits.js`: `ready` đưa camera về nhân vật và cho lơ lửng, `ascend` hút lên theo `leave` rồi mở `warp()`, nhà mới dựng sau luồng sáng, `arrive` thả người xuống đúng `land` của hiệu ứng, `settle` dọn khi xong hoặc bị hủy. Luồng sáng trong `nest-warp.js` rơi thẳng đứng từ trên xuống, không tỏa tia và không xoắn, vì nhìn như bị chéo. Đừng dùng `cover()` ở đây, màn tải có hình nhà chỉ dành cho Ghé chơi và lúc vào từ sảnh. `scene.lift` chạy theo đồng hồ trình duyệt, `scene.aloft` cho hiệu ứng biết người đang ở đâu để chừa khoảng hở. Bạn cùng nhà rơi xuống qua `crowd.drop`.
- Bảng Tele là một danh sách chung, mọi mẫu cùng một kiểu thẻ, xếp theo `rank` rồi theo giá, đắt nhất ở dưới cùng. Màu tên (`gradeName`) cho biết phẩm chất, không thêm tiêu đề hay nền riêng.
- Tele thần thoại có thêm `myth:true` và phải đắt hơn Siêu phẩm. Mỗi hiệu ứng lớn cần `long`, `leave`, `land`, hình ở `acts` hoặc `mythActs`, `rank` trong `nest-data.js`, màu luồng sáng trong `nest-warp.js` và tiếng `tele:<mã>`. Hình ghép từ nhiều mảnh chồng nhau thì làm mờ bằng `faded`, nếu không sẽ hiện sọc.
- Tele siêu phẩm (`grand:true` trong `portals`) vẽ ở `nest-portals-grand.js`, dài 4 đến 5 giây, tối cả màn hình với người đang Tele và chỉ tối quanh chỗ đứng với người xem. Chi tiết nhỏ vẽ sẵn một lần bằng `bake()`, `warmGrand` vẽ trước lúc còn màn chờ. Cộng sáng (`lighter`) làm đục lớp phủ, nên mọi thứ phía sau người phải vẽ trước `reveal()`, phía trước vẽ sau. Tiếng khớp thời điểm ở `tele:*` trong `sound-cues.js`. Câu báo chờ hiệu ứng xong mới hiện. `nest.tele` có thêm Trụ Ánh Sáng, Mưa Hoa Đào, Băng Tinh, Thánh Trận và Cực Quang. Giữ các mã cũ.
- `nest-rules.js` và `nest-manors.js` nạp lẫn nhau. Vì vậy bản vẽ trong `nest-manors.js` chỉ được dựng khi hỏi tới, không dựng lúc nạp tệp. Bản vẽ gọi mẫu theo tên, nên hàng mới cứ thêm ở cuối bảng.
- Đổi bản vẽ hoặc tháp thì chạy `node scripts/build-nest-art.mjs manor-<mã>` để vẽ lại ảnh ngày và đêm. Đồ thêm vào bản vẽ không tự tới tay người đã mua trước đó, trừ món khai trong `renewals`. Thêm mẫu tường, sàn thì vẽ lại `skins`, thêm cửa, mái thì vẽ lại `build`.
- Phần cử động trên mái (`k.move()` trong `nest-palaces.js`) thành `roof.userData.life`, cảnh lắc và vẽ quầng sáng như đồ sống, xem `lives()` ở `nest-scene.js`. Nhà bên cạnh giữ phần này đứng yên. Rồng, cá heo lấy từ tệp đất sét, chưa tải xong thì `userData.wait` báo dựng lại mái.
- Khung xem nhà trọn bộ dùng `frameWhole()`: lùi tới khi thấy cả khu đất lẫn đỉnh mái. `frameAll()` chỉ tính khu đất nên cắt mất đỉnh nhà cao. Phượng, rồng trên mái tải xong sau thì `refit()` căn lại, trừ khi người chơi đã tự đổi góc.
- Đang xem mái (`.nest.roofed`) thì thông báo nằm thấp, không che nhà.
- `buildRoof(home, f, rooms)` nhận phòng của mọi tầng (mảng), không phải của một tầng.
- `flaws()` không được báo gì ở ba nhà khởi đầu và các phòng đơn khách, trừ cầu thang khách để người chơi tự đặt. `tests/nest-joins.test.mjs` kiểm tra điều này. Lối đi hở giữa hai phòng trong nhà không tính là tường hở. Cửa tự gắn không bao giờ thay cửa sổ.
- Thêm lớp CSS mới thì `git grep` trước. `.nsRank` là một hạng Khách quý, `.nsGrade` là nhãn trên bìa Kho báu: từng trùng tên nên danh sách Khách quý bay chồng lên nhau.
- Yêu cầu của khách không được dựa vào màu hay cỡ đồ, vì người chơi không đổi được nữa. `tests/nest-orders.test.mjs` có máy xếp thử đạt 3 sao mọi đơn.
- `.nsWho` là ảnh đại diện trong danh sách bạn, `.nsKinds` là thanh Khách quen và Khách quý. Đừng dùng chung một lớp.
- Mọi nhà dùng chung một Durable Object tên `nest-street`. Tên, trang phục, Pet lấy từ bản lưu trên máy chủ, không lấy từ trang. Vị trí không ghi vào D1.
- Tư thế là một dãy số, thứ tự ghi ở đầu `nest-company.js`. Đổi thứ tự hay số khớp thì bản cũ và bản mới không hiểu nhau, `usable` phải bỏ qua dãy lạ.
- Dãy nhà (`rowOf`) xếp theo mã khi có từ 12 người trở xuống, nên hai người cạnh nhau luôn thấy nhau và cầu nối đúng bên. Đông hơn thì mỗi người có dãy riêng, có thể chỉ một bên thấy bên kia.
- `npm run dev` không có WebSocket nên không thấy nhau. Thử bằng `npx wrangler dev --local` với hai tài khoản.
- `locked` chỉ chặn ở trang của khách. Dùng đồ nhà bạn không ghi vào bản lưu nào nên máy chủ không từ chối tư thế. Thêm cách dùng đồ mới thì phải đi qua `locked(it)`.
- Khách qua cầu dùng bản nhà đã tải, có thể cũ tới 10 phút nếu chủ nhà không ở Tổ Ấm.
- Thêm trường vào `user.nest` phải sửa cả `nestState`, danh sách `keys` và `validNest`, nếu không máy chủ từ chối bản lưu (422).
- Đổi mẫu đồ hoặc hàng trong bảng thì chạy `node scripts/build-nest-art.mjs` để vẽ lại ảnh cửa hàng.
- Mẫu hàng rào phải dài đúng 1 mét, cột hai đầu nằm ngay ±0,5, nếu không góc và mối nối sẽ hở. Thêm loại hàng rào thì thêm mã vào `rows`.
- Việc dựng nhà phải chia nhỏ bằng `sips()` để màn tải không đứng.
- Nhà bên cạnh (`nest-street.js`) dùng chung bản đồ đèn (`joined`). Thêm một loại bản đồ sáng thì phải có ở cả nhà mình (`light`, `spread` trong `nest-scene.js`) và nhà bên (`paintMaps`), thiếu ở nhà bên thì khung hình đứng ngay khi nhà bạn hiện ra. Chỉ máy vẽ bằng WebGL chạy đoạn này, bài test giao diện tắt WebGL nên không thấy. Ở góc Tổng quát, nút T đổi tầng cho cả dãy nhà: `floorsSeen()` gộp tầng nhà đang đứng và nhà bên, nhà thấp hơn hiện tầng cao nhất của mình. `view.f` luôn là tầng có thật của nhà ở giữa, `view.street` giữ tầng đang chọn khi nhà ở giữa thấp hơn, đọc chung qua `scene.street`. Mọi nhà cắt tường theo cùng luật, không theo phòng nhân vật đang đứng (`roomSeen`). `wallSides` hỏi từng hàng tường xem camera đứng bên nào, `tallRule` ẩn tường nằm giữa camera và một phòng. Nhìn thẳng mặt nhà thì tường bên trái, bên phải và vách ngăn có câu trả lời khác nhau, nên đừng quay lại dùng một hướng chung cho cả nhà. Riêng góc sau lưng vẫn dùng hướng xoay (`facing`) vì camera di chuyển liên tục. `climb(f)` giữ nguyên camera, chỉ dời khi phòng cần xem nằm ngoài màn hình. Tầng trống của nhà mình chỉ mở Xây nhà khi nhà bên cũng không có tầng đó.
- Khi dạo chơi, nút T chỉ để xem: nhân vật đứng yên, không dời bằng `put`. Cần gạt (`scene.pulled`) hoặc nút về vị trí của mình đưa góc nhìn về tầng nhân vật, chạm vào sàn đang xem thì đi bằng cầu thang. Nút T chỉ hiện ở góc Tổng quát.
- Khi ghé chơi, nút T dùng `builtFloors` để bỏ tầng trống và mở mái. `walkways.landing` tìm điểm đứng trên cả tầng nếu phòng nằm xa cổng. Tầng kín chỗ vẫn xem được trong góc Tổng quát. Kiểm tra lại khi chủ nhà sửa trong lúc khách đang đứng trên tầng.
- Người và Pet dùng chất liệu khác đồ trong nhà. `person()` trong `nest-paint.js` cho chất liệu đó đọc bản đồ đèn, bóng nắng và ánh trời tại từng điểm, nên mỗi người sáng theo chỗ mình đứng. `surround()` đặt ánh trời theo giờ và giữ mức sáng tối thiểu ban đêm. Viền sáng của vải và lông (`outgoingLight+=` trong `pet-look.js`) cũng giảm theo, đổi chỗ đó thì chạy `tests/nest-light.test.mjs`.
- Bản đồ bóng chỉ vẽ lại khi `shade` bật. `shadeHero()` bật nó khi nhân vật đi. Bóng đổ mức Thấp (`shadowLevel()` là 1) chỉ có bóng tròn dưới chân, trừ lúc lái xe. Mức Tắt không vẽ bản đồ bóng.
- Khi đổi mẫu xe hay cầu, chạy `node scripts/build-nest-art.mjs xe bridges` để cập nhật ảnh từ mô hình 3D.
- Ảnh cửa hàng tìm theo thứ tự hàng trong `nest-special.js`, nên chỉ thêm món ở cuối kệ rồi chạy `node scripts/build-nest-art.mjs ngoc canh nhac ho`.
- Bài đàn trong `nest-songs.js` chỉ lấy giai điệu đã hết bản quyền, không chép bản phối của người khác. Hai tay phải dài bằng nhau, `tests/nest-music.test.mjs` báo nếu lệch.
- Ghế đàn, đàn ghi-ta và dùi gõ là đồ cầm (`nest-props.js`) nên người khác cũng thấy. Ghế cao 0,42, nhân vật ngồi thu còn 0,8 (`playFit`). Đổi một trong hai thì đổi cả hai.
- Lúc đang đánh đàn, `ui.recital` có giá trị: nút dạo chơi và tiếng nhịp của món đồ đều nghỉ. Thêm nút mới ở màn dạo chơi thì xét cả biến này.
- Đồ đạc do `nest-batch.js` vẽ gộp, không vẽ từng món. `update()` chạy trước mỗi khung hình: mẫu có từ bốn chỗ trở lên dùng `InstancedMesh`, mẫu khác chép vào một bộ đệm chung, vẽ bằng một lệnh nhiều phần. Mesh gốc vẫn nằm trong cảnh ở lớp 1 (`kept`) để ngón tay chạm trúng, camera không vẽ lớp đó. Kính cũng gộp: `panes()` xếp từ xa tới gần và ngắt lượt vẽ ở chỗ có vật trong suốt khác (nước, quầng sáng) chen giữa, nên thứ tự nhìn xuyên vẫn đúng. Chỉ món đang cầm vẽ riêng. Máy không có `WEBGL_multi_draw` thì vẽ từng món như trước.
- Vì vậy phần trong một món chỉ được đổi qua vị trí của món, ma trận của `moves` (nhớ bật `matrixWorldNeedsUpdate` như `stir`) và vật liệu do `matOf` chọn. Gắn mesh khác vào món sau khi đã hiện thì không thấy: đặt nó vào `world` như `nest-open.js`. Đổi `dress()` trong `nest-paint.js` thì giữ nhánh `USE_BATCHING`.
- `scene` và `world` đứng yên (`matrixAutoUpdate` tắt), nhà bên cạnh cũng vậy. Muốn dời thứ gì ở nhà bên thì tự gọi `updateMatrix`.
- Đèn và sao của cả nhà nằm trong danh sách `lights`, `stars` của từng món, không phải từng `Sprite`. Thêm đèn thì dùng `lightUp()`.
- Bóng nắng có hai lớp (`nest-shade.js`). Lớp đứng yên vẽ một lần rồi giữ lại, mỗi lần cần chỉ chép ra và vẽ thêm lớp cử động. Trong `nest-scene.js`: `shade=true` là đồ đứng yên đã đổi, vẽ lại cả hai lớp. `stirred=true` là chỉ có thứ cử động đổi. Thứ mới biết đi, biết bay mà không nằm trong `nest-batch.js` thì thêm vào `movers()`, nếu không bóng của nó đứng lại chỗ cũ. Đồ trong `nest-batch.js` tự chuyển lớp khi bị dời hoặc có phần cử động. Mức hình thấp chỉ vẽ lại lớp cử động khi lái xe hoặc kéo đồ.
- Bóng ở mức hình cao còn bớt một phần ánh trời (`lamps.deep` trong `nest-paint.js`), nhìn từ mắt nhân vật thì bớt ít hơn để phòng kín không tối.
- Màu cuối khung hình là `CustomToneMapping` trong `nest-paint.js`: ACES rồi thêm tương phản và độ đậm. Muốn đổi độ rực của cả Tổ Ấm thì sửa ở đó. Máy vẽ bằng CPU không dùng.
- Bản đồ đèn không biết độ cao trên tầng trên cùng, nên `lampLight()` tắt dần ánh đèn sân theo `up` và thêm đèn hắt đều cho tháp, vòm.
- Mái, sàn, tường nổi khối bằng chính ảnh vân (`bumpMap`), chỉ khi `low` tắt.
- Dời nhà không dựng lại mái: `planOf()` tính khóa theo góc nhà (`cornerOf`), `roofAt()` đẩy mái cũ theo. Mái phụ thuộc thêm thứ gì theo vị trí thì đưa vào khóa. `readyHome()` dựng trước đất và mái khi đang đọc thẻ mẫu nhà.
- Sàn và bãi cỏ có `renderOrder` 1 và 2 để vẽ sau đồ đạc, phần bị che khỏi tô màu. Thêm mặt phẳng lớn nằm dưới đồ thì làm như vậy.
- Mỗi phần chuyển động là một lượt vẽ. Món mới nên dưới 12 phần và 15.000 tam giác.
- Máy yếu dùng bộ vẽ bằng CPU (`render.js`), chỉ vẽ được lưới. Hạt, vệt sáng bằng điểm không hiện, nên thứ gì quan trọng phải có bản bằng lưới.
- Máy có card đồ họa dùng tám mẫu thú điêu khắc trong `beast-pack.js` (tùy chọn `models`, đặt ở `nest-sky.js`). Thú ở gần luôn vẽ bản đầy đủ vì chủ game muốn đẹp trước. Máy vẽ bằng CPU, app Unity cũ và trình duyệt không có `DecompressionStream` giữ mẫu cũ, nên sửa mẫu cũ không đổi hình trên máy có card đồ họa và ngược lại. Đường bay, giờ hiện và lời mời ngắm dùng chung.
- Muốn đổi mẫu thú: sửa `scripts/kit/herd.py`, `sea.py` hoặc `dragon.py`, chạy bằng Python có numpy và meshoptimizer (tệp ra ở `/tmp/kit`, đổi bằng biến `OUT`), rồi `node scripts/pack-beasts.mjs /tmp/kit`.
- Mẫu rồng (`nest-dragon.js`) có ba mức: máy có card đồ họa, máy yếu và máy vẽ bằng CPU (`dragonParts(0|1|2)`). Thuộc tính `coat` của mỗi điểm ghi tọa độ vảy, chất liệu (vảy, da, lông, sừng, sáng, ướt) và độ bay theo gió. Có card đồ họa thì uốn thân trong shader (`bent`), không thì `creature()` trong `nest-beasts.js` uốn, hai chỗ phải tính giống nhau.
- Mẫu rồng và cá voi dựng duỗi thẳng, mũi hướng +z, rồi `pose()` uốn từng đỉnh theo đường bay. Phần trước z=0 của rồng là đầu, không bị uốn.
- `scene.background` chỉ là nền dự phòng dưới lớp vũ trụ. Màu đêm sửa ở `hours.toi` và ở `nest-cosmos.js`.
- Thêm bước hướng dẫn thì thêm hình cùng `id`, giữ `id` cũ vì chỗ dừng lưu theo đó. Câu dưới 125 chữ cái, xem lại ở 320×568 và 667×375.
- Viền đất phải chừa thác, cầu hai bên, cầu gỗ và bốn góc mùa: `taken()` trong `nest-rim.js`. Đổi chỗ thác trong `nest-falls.js` thì sửa ở đó và `frontsOf()` trong `nest-fronts.js`.
- Vật cứng (rào, cổng) dùng `paint.solid`, cây lá dùng `paint.leaf` vì lá đung đưa theo gió, để lẫn thì cổng cũng lắc.

## Kiểm thử
`node --test tests/nest*.test.mjs tests/screen-parts.test.mjs`. Giao diện: `npm run build:github && npm run test:ui:nest`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/beast-pack.js` | Tám mẫu thú điêu khắc có xương quanh Tổ Ấm: nạp `art/beast-*.bin`, chạy, bơi, chọn mức chi tiết và vẽ gộp | `kinds` `pack` |
| `public/jubilee.js` | Ăn mừng trong cảnh 3D: vòng sao trên đất, màn sáng dâng lên, pháo hoa. Dùng cho Tổ Ấm, Đảo Pet và Đảo San Hô, chỉ khi có card đồ họa | `jubileeTime` `jubilee` |
| `public/nest-acts.js` | Chữ, tiếng và tác dụng của từng món | `soundOf` `startOf` `hornOf` `effectsOf` |
| `public/nest-angels.js` | Đàn chim thiên thần bay quanh dãy nhà cả ngày lẫn đêm: mẫu chim, ánh sáng, nhịp vỗ cánh và góc ngắm | `lap` `angels` |
| `public/nest-aurora.js` | Cực quang ban đêm và dải lụa ngọc trai ban ngày, kèm ảnh nhiễu dùng chung. The northern lights of Tổ Ấm, all year round, and veils of pearl by day. They are | `mist` `grounded` `aurora` |
| `public/nest-basins.js` | Nước của năm hồ bơi: mép nước, đá, chỗ xuống, đường nhảy và cách một người bơi. Không vẽ gì | `shore` `flume` `flumeAt` `basins` `seamless` `canSwim` `leapOf` `reachOf` `keepIn` `swim` |
| `public/nest-batch.js` | Gộp đồ đạc cả nhà thành vài lượt vẽ, giữ nguyên hình | `kept` `gaps` `canPack` `furniture` |
| `public/nest-beasts.js` | Chuyến bay của rồng ban ngày, cá voi ngân hà và cá voi con ban đêm: uốn thân bằng CPU, vệt sao, camera ngắm | `beasts` |
| `public/nest-beat.js` | Nhạc tiệc tự ghép trống, bè trầm và giai điệu, mọi máy cùng một nhịp theo giờ máy chủ The music of a party: drums, a bass and a small tune of its own, made up as it | `partyBeat` |
| `public/nest-beauty.js` | Nhà đẹp: hỏi và thả tim khi thăm nhà, bảng tuần này và tuần trước | `beautySheet` `nestBeauty` |
| `public/nest-birds.js` | Chim nhỏ đậu hàng rào ban ngày, bay lên khi có người tới gần. | `birds` |
| `public/nest-body.js` | Tay với tới một điểm, tư thế ngồi và nằm, chuyển tư thế từ từ, chăn, ghế bập bênh | `joints` `reach` `repose` `rocks` `rock` `doze` `easer` `tuckIn` `breathe` |
| `public/nest-build.js` ~800 | Dựng tường, sàn, mái, đảo | `freeGroup` `wallSides` `tallRule` `buildWalls` `buildFloor` `railEdges` `recolour` `forgetRoofs` `buildRoof` `buildCeiling` `buildIsland` `islandSteps` `lampOf` `gardenShade` và 4 tên khác |
| `public/nest-camera.js` ~300 | Hai camera của Tổ Ấm: kéo, chụm, trượt, đi theo, tránh tường và nhìn thẳng từ trên xuống lúc Tele | `turn` `slope` `under` `damp` `bulky` `room` `nestCamera` |
| `public/nest-cars.js` | Dựng San Hô GT, Thủy Triều S và xe bay Cực Quang cùng huy hiệu đảo, khoang lái, bánh và quạt nâng | `tourers` |
| `public/nest-chores.js` | Việc trong nhà và ngoài sân: đọc, nấu, tưới cây, chải đầu | `chores` |
| `public/nest-clouds.js` | Mây: tan rồi tụ lại theo mùa và thời tiết, sáng tối theo mặt trời The clouds over Tổ Ấm. scripts/nest_clouds.py has baked eight of them as small | `cloudField` |
| `public/nest-companions.js` | Kiểm tra Pet đang đeo, giữ khoảng cách, tìm đường và đổi dáng chạy hoặc bay theo loài | `equippedPet` `walkingLook` `companionMotion` `companionSpot` `steerCompanion` |
| `public/nest-company.js` ~300 | Thân 3D của người chơi khác: đi, ngồi, nằm, lái xe, tên trên đầu, Pet đi theo | `poseOf` `between` `company` |
| `public/nest-cosmos.js` | Vũ trụ quanh đảo cả ngày lẫn đêm: dải ngân hà, tinh vân, thiên hà, hành tinh, sao, sao băng | `cosmos` |
| `public/nest-cosy.js` | Cụm đồ nhỏ của đời sống hằng ngày: khay trà, gối tựa, nồi cơm, dép, đồ bàn học, balô, và quạt trần quay chậm | `cosy` |
| `public/nest-cuts.js` | Cọ dựng khối cho đồ đặc biệt: đá quý nhiều mặt, vàng, cánh hoa, nước | `cuts` |
| `public/nest-dance.js` | Mười điệu nhảy ở tiệc, tính theo nhịp nhạc The dances of a party. `b` counts beats, see beatNow in nest-fest.js. Each says | `dances` `dance` |
| `public/nest-data.js` ~700 | Bảng đồ đạc, tường, sàn, mái, cấp nhà, đơn khách thường. Mã nằm trong bản lưu | `nestPay` `bridges` `portals` `cats` `styles` `shopStyles` `kinds` `isStair` `items` `walls` `glassWall` `floors` `roofs` `roofColors` và 21 tên khác |
| `public/nest-dolphins.js` | Đàn cá heo hồng ngân hà nhảy sóng quanh dãy nhà, vài con lộn vòng, kèm bụi sao và lời mời ngắm | `lap` `dolphins` |
| `public/nest-draft.js` | Ngón tay xây và sơn: phòng, tường, nền, cửa, giấy | `doorTrouble` `nestDraft` |
| `public/nest-dragon.js` | Mẫu rồng vàng bay ban ngày: đầu, hàm, chân, bờm, vây, đuôi, ngọc, vảy vẽ trong shader và cách uốn thân | `long` `dragonParts` `breeze` `dragon` |
| `public/nest-drawer.js` | Bảng làm việc: kệ đồ, công cụ xây, mẫu sơn | `nestDrawer` |
| `public/nest-drifters.js` | Cá đuối và sứa giữa trời sao trên máy có chip đồ họa | `rays` `jellies` |
| `public/nest-drums.js` | Chín mặt trống và chũm chọe trên màn gõ: chỗ đặt, phím bấm, chạm trúng món nào, cách vẽ | `pads` `padFor` `kitOn` `padAt` `drawPad` |
| `public/nest-dusk.js` | Nhà tắt hết đèn: đếm đèn, tắt phần sáng gắn liền nhà và sân, đèn rọi tháp | `lampsOf` `lightsOf` `isDark` `dimmed` `flood` |
| `public/nest-emblem.js` | Hình nhỏ của bốn mùa: hoa đào, hướng dương, lá phong, người tuyết | `emblem` |
| `public/nest-ensemble.js` | Bạn cùng nhà nghe nhau đàn: gom nốt gửi đi, phát lại nốt nhận được | `nestEnsemble` |
| `public/nest-falls.js` | Thác nước chảy quanh mép đảo, ban đêm là ánh sao. Springs well up along the rim of every island and fall into the sky: water with a | `falls` |
| `public/nest-fest.js` | Số chỉnh được của tiệc, nhịp chung, đợt pháo hoa chung và mã lời mời A party at a home of Tổ Ấm: how long it lasts, the beat everybody hears and | `fest` `festMost` `festCode` `beatNow` `volleyNow` `clockOf` |
| `public/nest-finds.js` | Luật Góc bốn mùa: số món mỗi ngày, thưởng, bậc lớn, kiểm tra phía máy chủ | `finds` `stages` `corners` `cornerIds` `findsOf` `foundToday` `stageOf` `pickUp` `validFinds` |
| `public/nest-fit.js` | Đo trên mẫu 3D: mặt đệm, lưng tựa, tay vịn, gối, để người ngồi nằm khớp món đồ | `ray` `topAt` `restFit` |
| `public/nest-flesh.js` | Dựng thân thú liền một khối từ danh sách xương tròn, không có đường nối | `bone` `nearest` `girth` `flesh` |
| `public/nest-flyway.js` | Đường đi chung của rồng, cá voi, dải thú, cá heo và đàn chim thiên thần quanh dãy nhà, tính theo giờ và nhà làm mốc | `flights` `steady` `between` `headAt` `halfTime` `foreOf` `depthAt` `aside` `flyway` `timedBy` |
| `public/nest-fronts.js` | Hai đảo vườn trước cổng là đất: vị trí, chỗ đi được, chỗ đặt được, cây hồ có sẵn chiếm đâu | `frontsOf` `frontAt` `frontSeat` `fits` `planted` `clearFront` `rooted` `deeper` `footing` `gapOf` |
| `public/nest-galas.js` | Sáu gói tiệc: giá, số phút, kiểu pháo, cách khuấy động và mặt đất của sân khấu. Máy chủ đọc cùng bảng The kinds of party a home of Tổ Ấm can give: what each costs, how long it lasts, its | `shells` `galas` `isGala` `paidGala` `cheers` `cues` `podium` `standAt` `blocked` |
| `public/nest-gardens.js` | Mười mẫu sân vườn, tìm chỗ trống trong sân và tính phần còn thiếu. | `gardens` `gardenOf` `gardenLevel` `gardenNeeds` `gardenSpot` |
| `public/nest-gaze.js` | Lời mời khi đàn thú, rồng, cá voi hoặc cá heo đi qua, bấm vào thì camera tới ngắm, có nút Góc cũ | `wordsOf` `nestGaze` |
| `public/nest-grades.js` | Phẩm chất từng món, 0 (Thường) đến 4 (Siêu phẩm), so với món cùng loại. Món không có trong danh sách thì suy từ giá và nơi bán | `gradeNames` `listed` `gradeOf` |
| `public/nest-grand.js` | Mẫu nhà trọn bộ trên trang: danh sách, trang chi tiết, xem thử, mua, dựng | `nestGrand` |
| `public/nest-guide-art.js` | Hình động minh họa cho từng bước hướng dẫn | `picture` `pictured` |
| `public/nest-guide.js` | Hướng dẫn bắt buộc: các chặng, từng bước, thẻ chữ, vùng sáng và bàn tay chỉ | `parts` `chapters` `partsOf` `chapterNames` `guideHTML` `keepStop` `stopOf` `guide` |
| `public/nest-hands.js` ~400 | Chỗ đặt hợp lệ, hút vào tường, kéo xây và phá | `step` `headOf` `ridersOf` `spotOf` `carry` `isTable` `settle` `hang` `onCeiling` `covered` `inWay` `stairFloor` `vehicleFloor` `trouble` và 21 tên khác |
| `public/nest-hearts.js` | Nhà đẹp: số tim một ngày, số nhà trong bảng, cách tính tuần | `hearts` `medals` `weekOf` `daysLeft` |
| `public/nest-held.js` | Món đang cầm: cầm, thử, xoay, đổi cỡ, mua, cất | `nestHeld` |
| `public/nest-herd.js` | Bốn loài trên dải thú: hươu, kỳ lân, cáo ba đuôi, sư tử. Hình, bờm, dáng phi và màu riêng | `names` `herd` `sizes` |
| `public/nest-instruments.js` | Mẫu tám món kệ Nhạc cụ | `instruments` |
| `public/nest-jewels.js` | Mẫu 25 món kệ Lấp lánh | `jewels` |
| `public/nest-joins.js` | Luật nối khi xây: phòng dính phòng, tường nối hết khe, sàn theo mẫu bên cạnh, dời tường, tìm và sửa chỗ xây thiếu | `meetRoom` `wallsAt` `meetWall` `floorBeside` `stretch` `freeWay` `pushWall` `openUp` `flaws` `repair` |
| `public/nest-keep.js` | Lưu, hoàn tác, điểm ấm cúng và trả tiền (`done`, `spend`, `pay`) | `nestKeep` |
| `public/nest-kit.js` | Bộ khối để tạo đồ, một món thành một lưới | `shade` `kit` |
| `public/nest-ladder.js` | Thứ tự mở món Kho báu, dùng chung với máy chủ | `reached` `placeOf` `isPrize` `ladder` `ladders` `mayBuy` `openNow` `fairLadder` |
| `public/nest-lanes.js` | Dựng lối đi người chơi vẽ: mặt đường bo góc, miếng rời, viền và đồ nhỏ hai bên. | `layPath` |
| `public/nest-lessons.js` | Nối `nest-guide.js` với màn: đang làm gì, mở chỗ nào, tay chỉ vào đâu | `nestLessons` |
| `public/nest-lift.js` | Tele hút người lên và thả xuống: tính độ cao, xoay, co giãn theo thời gian rồi đặt lên nhân vật và Pet | `liftAt` `carry` |
| `public/nest-lights.js` | Vẽ mọi quầng sáng và ánh lấp lánh trong nhà bằng hai lượt vẽ, sao và đốm vàng của món 2, 3 sao | `lightField` `adorn` |
| `public/nest-linking.js` | Phần máy khách của Hàng xóm: mời, trả lời, hủy, nghe tin từ máy chủ và dựng lại cầu | `nestLinking` |
| `public/nest-links.js` | Luật Hàng xóm: số chỉnh trong admin, tên bốn phía và cách xếp chỗ cho một liên kết mới | `links` `slotNames` `linkCode` `placeLink` |
| `public/nest-livery.js` | Đồ đính trên thân xe 2 sao và 3 sao: nẹp, đá quý, huy hiệu mũi xe, mâm | `livery` |
| `public/nest-loading.js` | Màn tải từ sảnh vào nhà, chia nhỏ việc dựng | `painted` `sips` `cover` |
| `public/nest-magic.js` | Hiệu ứng khi chạm: nắp mở, sao, cánh hoa, pháo hoa bay | `flights` `showOf` `magic` |
| `public/nest-manor-skins.js` | Giấy tường riêng của mẫu nhà trọn bộ: kính trong, pha lê, hoàng cung, đá lâu đài, sao đêm | `manorSkins` `clear` `manorTall` `manorGloss` `manorNight` |
| `public/nest-manors.js` | Bảy mẫu nhà trọn bộ: giá, cấp mở, bản vẽ kèm đồ đạc | `renewals` `laterFor` `manors` `isManor` |
| `public/nest-marvels.js` | Cá đuối, sứa, tinh thể, khinh khí cầu ở xa quanh dãy nhà, vài phút đổi chỗ. Cổng không gian thì đứng yên | `places` `seatOf` `marvels` |
| `public/nest-meadow.js` | Bụi cỏ, hoa, đá trên bãi cỏ và lối đi từ cầu gỗ tới cửa. | `yardGlow` `meadowOf` `buildPath` `buildMeadow` |
| `public/nest-meet.js` | Nối tới máy chủ: báo mình đang ở đâu, đón và tiễn người khác | `nestMeet` |
| `public/nest-models.js` ~500 | Mẫu đồ trong nhà | `models` `model` `hasWood` `forget` |
| `public/nest-modes.js` | Đổi chế độ, đổi tầng, vào nhà sau màn tải | `nestModes` |
| `public/nest-motion.js` | Phần chuyển động và phát sáng của đồ | `pose` `soft` `twinkle` `glare` `dimAll` `lightUp` `lively` `bodyOf` `stir` `eachMesh` `boundsOf` |
| `public/nest-moving.js` | Dời cả nhà trên màn hình: mũi tên, kéo nhà, xem trước, trả vàng | `nestMoving` |
| `public/nest-music.js` | Luật đánh đàn: món nào ra tiếng gì, gom nốt thành ô chạm, chấm điểm và sao | `tune` `tunePay` `voices` `canPlay` `freeOnly` `lanes` `tilesOf` `judgeTap` `percentOf` `starsFor` `parcel` `packNote` `unpackNote` `validNotes` và 2 tên khác |
| `public/nest-nebula.js` | Chất liệu chung của thú ngân hà: da trời sao, chòm sao, quầng sáng, bờm lụa và cách hiện dần không lộ bên trong | `gasBox` `gasDone` `gasF` `skinF` `ghostly` `twice` `auraF` `ribbons` `glowing` `spread` `ribbonF` `tones` `signs` |
| `public/nest-neighbours.js` | Ai ở cạnh ai | `rowOf` `besides` `neighbourhood` |
| `public/nest-new.js` | Luật chữ Mới: thứ cấp nhà hiện tại vừa mở mà chưa mua | `newItem` `newSkin` `newManor` `newSet` `newSkins` `anyManor` `anySet` |
| `public/nest-note.js` | Lời nhắn trên máy để sảnh biết nhà đủ điểm lên cấp | `leaveNote` `mayRise` |
| `public/nest-open.js` | Tủ và ngăn kéo mở ra, có đồ bên trong | `openings` `opening` `openAt` |
| `public/nest-orbs.js` | Mặt trời, trăng, sao, sao băng, cực quang | `orbs` |
| `public/nest-orders.js` | Yêu cầu của khách, chấm sao, bản nháp phòng đơn | `levelOf` `limitOf` `lent` `jobRoom` `wishes` `indoor` `inRoom` `judge` `isVip` `openJobs` `jobReady` `newJobs` `jobOfDay` `payOf` và 5 tên khác |
| `public/nest-outdoor.js` ~300 | Mẫu xe và đồ ngoài sân | `outdoor` |
| `public/nest-outing.js` | Nút thao tác khi dạo chơi | `outingHTML` `outings` |
| `public/nest-page.js` | Khung trang: thanh trên, nút góc nhìn, thanh dưới, dòng gợi ý | `modes` `views` `nestPage` |
| `public/nest-paint.js` | Chất liệu, đèn, giờ trong ngày | `lamps` `outside` `dress` `paints` `around` `surround` `person` `sunlit` `hours` `surroundings` |
| `public/nest-palaces.js` | Mái và tháp của Long Cung Đại Dương, Thiên Cung Phượng Hoàng, kể cả rồng, phượng, cá, sứa, đèn trời cử động | `palaces` `palaceTiles` `palaceShine` |
| `public/nest-panorama.js` | Cùng vũ trụ đó cho máy không có GPU: tranh ngày và đêm trên quả cầu quanh mắt, sao, hành tinh | `load` `painted` |
| `public/nest-party.js` | Tiệc: bảng mở tiệc và mời bạn, thanh Nhảy và Pháo, nghe tin tiệc từ máy chủ A party at home: the owner opens it and calls friends, and everybody there | `nestParty` |
| `public/nest-path-art.js` | Họa tiết riêng của mặt lối đi: đất, đá, gỗ, gạch bông, cánh hoa, suối, vảy rồng, pha lê, ngân hà. | `pathSkins` `pathGloss` `pathNight` `pathTone` |
| `public/nest-paths.js` | Bảng kiểu lối đi, giá mỗi ô, bề rộng nét, ô nửa mét của lối đi và cách lưu trong bản thiết kế. | `paths` `pens` `side` `spot` `spotAt` `middle` `onLand` `encodePath` `runsOf` `decodePath` `stroke` `refit` `stretchPath` `pathAt` và 4 tên khác |
| `public/nest-pathway.js` | Dụng cụ **Lối đi** trong Xây nhà: vẽ, xóa, đổi kiểu, tự nối cửa, xem trước và trả tiền theo ô. | `nestPathway` |
| `public/nest-patterns.js` ~400 | Họa tiết hiếm | `N` `tone` `petals` `starAt` `cells` `tall` `gloss` `rare` `night` |
| `public/nest-pay.js` | Vàng và EXP Tổ Ấm trả | `nestPay` `tune` |
| `public/nest-plan.js` | Cách ghi một bản thiết kế: tường, sàn, món đồ, và đếm mỗi mẫu đã dùng bao nhiêu. Tách riêng để `nest-manors.js` không vòng lại `nest-rules.js` | `cell` `edge` `int` `lotOf` `emptyHome` `addItem` `setWall` `setTile` `frontOf` `encode` `draft` `placed` `freeSkin` `usedIn` và 2 tên khác |
| `public/nest-play.js` ~600 | Lái xe, ngồi, nằm, chơi nhạc cụ | `rides` `acts` `driverFit` `grounded` `takeSeat` `canRide` `verbOf` `limbs` `fingers` `gesture` `playground` |
| `public/nest-pools.js` | Mẫu 3D của kệ **Hồ bơi**: năm hồ, bồn sục, phao, dù, quầy nước | `pools` |
| `public/nest-portals-grand.js` ~300 | Ba hiệu ứng Tele siêu phẩm (phượng hoàng, song long chầu nguyệt, cổng vũ trụ) và nơi gọi vẽ cho cả ba bộ thần thoại | `grand` `paintGrand` `warmGrand` |
| `public/nest-portals-kit.js` | Đồ nghề chung của Tele lớn: hình vẽ sẵn, đặt hình nằm ngang ở mọi độ cao, tia sáng, vòng dưới đất, màn đêm, sóng, khoảng hở cho nhân vật | `tau` `step` `chance` `bake` `glowOf` `flareOf` `star` `glow` `space` `showing` `drop` `tools` |
| `public/nest-portals-myth.js` | Ba hiệu ứng Tele thần thoại: Cửu Vĩ Thiên Hồ, Vạn Kiếm Quy Tông, Đồng Hồ Thời Không | `myths` `mythActs` |
| `public/nest-portals.js` | Vẽ hiệu ứng Tele trong cửa hàng và ở điểm đến của mình hoặc bạn cùng nhà | `nestPortals` |
| `public/nest-price.js` | Giá bằng vàng hay kim cương, thiếu bao nhiêu, cách viết giá | `kindOf` `costOf` `units` `lacks` `canPay` `byPrice` `amount` `tag` `say` `earned` `trade` |
| `public/nest-props.js` | Đồ cầm tay khi làm việc: sách, cốc, bình tưới | `propNames` `handOver` |
| `public/nest-recital.js` | Màn chọn bài, màn nốt rơi và bàn phím tự do | `nestRecital` |
| `public/nest-regal-rooms.js` | Mười một món nội thất phẩm cao nhất: đèn chùm thiên hà, giường thiên nga, sofa cánh hồng, quầy đá ngọc, vách nước, tranh biển. | `regalRooms` |
| `public/nest-regal.js` | Mười món ngoài trời phẩm cao nhất: đèn đường ngân hà, cổng song phượng, tháp đồng hồ, thuyền hoa đăng, cây pha lê, nhà kính. | `regal` |
| `public/nest-renewal.js` | Tặng người đã mua mẫu nhà trọn bộ món mới của nhà đó và đổi chỗ với món cũ | `renewPlan` `renewHomes` |
| `public/nest-review.js` | Soát nhà: dẫn camera tới từng chỗ thiếu, sửa bằng một nút, nhớ chỗ người chơi muốn để vậy | `nestReview` |
| `public/nest-rift.js` | Cổng không gian: vết rách trên trời không khung, bên trong là thiên hà, có tia sáng bị hút vào | `rift` |
| `public/nest-rim.js` | Cây, hàng rào, cổng, đèn tự lớn ở mép đất theo cấp nhà và kiểu mái. | `rimLights` `growRim` |
| `public/nest-rise.js` | Báo nhà lên cấp được, pháo hoa khi nâng và dẫn tới những gì cấp mới mở | `riseOf` `nestRise` |
| `public/nest-river.js` | Dải ngân hà chảy quanh dãy nhà, chỗ của từng con thú trên đó, ban ngày là suối mây cầu vồng | `simpleAnimal` `river` |
| `public/nest-rooms.js` | Đơn khách: nhận, giao, về nhà | `nestRooms` |
| `public/nest-rows.js` | Hàng rào nối cột vào cột, nối thêm đoạn, nắn hàng đã đặt lệch | `rows` `isRow` `postsOf` `joints` `join` `hinge` `swing` `extend` `mend` |
| `public/nest-rules.js` ~500 | Luật nhà: `nestState`, `encode`/`decode` bản vẽ, phòng, điểm ấm cúng, `validNest` cho máy chủ | `cell` `edge` `lotOf` `emptyHome` `addItem` `setWall` `setTile` `encode` `draft` `placed` `freeSkin` `usedIn` `bySquare` `counted` và 47 tên khác |
| `public/nest-scene.js` ~1300 | Cảnh 3D ngôi nhà: camera, chạm, nhân vật, Pet | `nestScene` |
| `public/nest-scenery.js` | Mẫu 34 món kệ Cảnh ngoài trời | `scenery` |
| `public/nest-sculpt.js` | Tải tượng thú nặn bằng Blender | `clay` `loadClay` |
| `public/nest-season.js` | Mẫu 3D của góc bốn mùa và các món nằm trong sân | `cornerShape` `thingShape` `forgetSeasons` `cornerSpot` `cornerLamp` `cornerMesh` `yardThings` |
| `public/nest-seats.js` | Số chỗ từng món, tìm chỗ trống và kiểm tra người đang dùng theo vị trí, tầng | `restSpots` `passengers` `capacity` `available` `vehicleAt` `occupied` |
| `public/nest-shade.js` | Bóng nắng hai lớp: đồ đứng yên giữ sẵn, người và vật cử động vẽ thêm lên trên | `shadeLayers` |
| `public/nest-share.js` | Luật ai được dùng đồ trong nhà: ba mức, bạn bè là ai, câu báo cho khách | `shares` `isShare` `shareOf` `mostAllowed` `allowed` `lockOf` `refusal` |
| `public/nest-sheets.js` | Các bảng phủ, lên cấp nhà, Kho báu, chụp ảnh | `nestSheets` |
| `public/nest-shift.js` | Luật dời cả nhà: món nào đi theo, dời được bao xa, món sân nào vướng | `houseOf` `canShift` `holdShift` `farOf` `shiftHouse` `shiftFine` |
| `public/nest-ships.js` | Mẫu 3D của năm xe và thuyền du hành vũ trụ | `ships` |
| `public/nest-signs.js` | Mười hai cung hoàng đạo đứng thật trong không gian quanh đảo, chỗ đứng, chạm trúng và camera tới xem. The twelve signs of the zodiac around the night of Tổ Ấm, six above the horizon and six | `spread` `places` `signNames` `signOn` `signTour` `chart` `signs` `plainSigns` |
| `public/nest-skins.js` | Giấy tường, sàn, đất thường | `skinCanvas` `seeThrough` `tallPaper` `texture` `calmer` `skinMaterial` `forgetSkins` |
| `public/nest-sky.js` ~400 | Ánh sáng trời, mưa, tuyết và các hạt bay riêng của từng mùa | `airOf` `airMix` `heavens` `roofPicture` `leafy` |
| `public/nest-songs.js` | 23 bài đã hết bản quyền, viết bằng tên nốt | `midi` `line` `groups` `songs` `songOf` `isSong` `score` |
| `public/nest-special.js` | Bảng món của bốn kệ đặc biệt: cỡ, giá vàng hoặc kim cương, cấp nhà. Mã nằm trong bản lưu | `special` `gates` `shelfIds` |
| `public/nest-spells.js` | Mỗi món đặc biệt làm gì khi chạm: chữ, tiếng, hiệu ứng, thời gian mở | `spells` `plays` `splashes` `cheers` `shell` `canCast` `isSpecial` `gleams` |
| `public/nest-stage.js` | Dựng năm sân khấu 3D: đảo, bục, sàn nhảy, màn hình, đèn rọi theo nhịp nhạc The stages of the parties in nest-galas.js: a podium and a round dance floor that float | `tints` `forgetStages` `stageOf` |
| `public/nest-stars.js` | Vẻ ngoài của món 2 sao (bạc băng) và 3 sao (vàng ngọc): đổi chất liệu và dựng bệ, khung | `polish` `trim` |
| `public/nest-starway.js` | Sông sao chảy uốn dưới đảo | `bed` `starway` |
| `public/nest-street.js` | Cầu và đảo nhà bạn hai bên | `crossing` `springAt` `slant` `layout` `planks` `bridge` `mapBox` `joined` `street` |
| `public/nest-supers.js` ~400 | Sáu siêu xe đắt nhất: Hắc Báo V12, Hải Vương GT, Long Xa Hoàng Đế, Kim Cương Hồng, Hỏa Long Thần Tốc, Phi Thuyền Tinh Vân | `workshop` `supers` |
| `public/nest-taps.js` | Mọi nút của Tổ Ấm theo thuộc tính data | `nestTaps` |
| `public/nest-terrace.js` | Mẫu 3D của ba hồ vô cực và năm món sân thượng, dùng cọ nước của `nest-pools.js` | `terrace` |
| `public/nest-terraces.js` | Hai khoảnh vườn nhô ra trước đảo, mỗi kiểu nhà một cặp: ao sen, vườn san hô, cây pha lê. | `terraceSpots` `growTerraces` `terraceLights` |
| `public/nest-tops.js` | Mặt để đồ của từng món (bàn, ghế, giường, tủ), giữ đồ nằm gọn trên mặt, món nào treo được lên tường | `tops` `placesOf` `heightOf` `inside` `outside` `beyond` `under` `holds` `keepOn` `laden` `hangs` `isDrape` |
| `public/nest-touch.js` | Chạm, kéo, phím trên hình ngôi nhà và việc mỗi thao tác mở ra | `nestTouch` |
| `public/nest-tower-parts.js` | Khối dùng chung khi dựng tháp: chóp, cờ, vỏ sò, ngọn lửa, diềm mái | `tau` `cornersOf` `footOf` `cut` `shard` `finial` `pennant` `cone` `lancet` `away` `middle` `scallop` `conch` `eaves` và 2 tên khác |
| `public/nest-towers.js` | Tháp, vòm và đồ trên mái của mẫu nhà trọn bộ | `cornersOf` `footOf` `hasSkyline` `skyline` `manorTiles` `manorShine` `manorEmber` |
| `public/nest-treasure.js` | Các bộ Kho báu và mục tiêu | `goals` `sets` `setIds` |
| `public/nest-treats.js` | Mẫu 3D của đợt đồ đặc biệt thứ hai: đèn, lò sưởi, vách bể cá, vòm hoa, đài nhạc nước | `treats` |
| `public/nest-trial.js` | Xem thử mẫu tường, sàn, mái, cửa trước khi mua | `nestTrial` |
| `public/nest-use.js` | Món nào dùng để làm gì, nút cạnh nhân vật, tắt đèn cả nhà | `useOf` `isQuiet` `offerOf` `nearestOf` `switchAll` `nestUse` |
| `public/nest-veil.js` | Đêm, sương, mưa và tuyết cho máy không có card đồ họa: quầng sáng quanh đèn, không rơi trong phòng, vẽ được cả vào ảnh chụp | `blocks` `around` `veil` |
| `public/nest-view.js` ~700 | HTML của bảng đồ, cửa hàng, đơn, trời và mùa | `medal` `icon` `money` `gold` `purse` `starRow` `petFace` `across` `shelves` `buildCells` `thumb` `skinCells` `tabsOf` `onShelf` và 65 tên khác |
| `public/nest-vip.js` | Khách quý: hạng, đơn khó, cách mở | `everyday` `ranks` `reach` `ruleNames` `vipJobs` `starsOf` `rankOpen` `ordersOf` `orderOpen` `vipAllowed` |
| `public/nest-visits.js` ~300 | Tìm bạn, thăm nhà, nhà bên cạnh và cây cầu | `nestVisits` |
| `public/nest-walk.js` | Đường đi được trong nhà và cầu thang | `gateYaw` `gateOf` `gateway` `walkways` |
| `public/nest-warm.js` | Tải sẵn mã và ảnh, mẫu thú của Tổ Ấm khi sảnh rảnh, không dựng cảnh | `warmHome` |
| `public/nest-warp.js` | Luồng sáng rơi thẳng đứng che lúc dựng nhà khi Tele, thay cho màn tải. Quá 9 giây mới hiện chữ và nút Quay lại | `warp` |
| `public/nest-ways.js` | Chỗ trống của sân, đường tới cửa, đèn lối đi và ánh sáng từ cửa sổ. | `themeOf` `overgrown` `yardMap` `frontDoors` `yardWays` `yardStamp` `onWay` `squaresOf` `yardPath` `squareLamps` `wayLamps` `yardLights` |
| `public/nest-weather.js` | Giờ, mùa, tỉ lệ thời tiết theo giờ chung | `hourNames` `skyNames` `seasonNames` `climate` `openSky` `chance` `seasonAt` `weatherAt` `hourAt` `trailAt` `courseOf` `passAt` `flightAt` `airNow` và 3 tên khác |
| `public/nest-whale.js` | Cá voi ngân hà và cá voi con: hình, xương sống uốn theo đường bay, vây lụa | `spine` `whales` |
| `public/nest-whirl.js` | Ngân hà xoay sâu dưới đảo, ban ngày mờ hơn | `whirl` |
| `public/nest-wonders.js` ~400 | Mẫu món Kho báu | `wonders` |
| `public/nest-work.js` | Chỗ đứng khi dùng món đồ, bục kê chân, cử động tay từng việc | `support` `stepOf` `station` `stepUnder` `gestures` `labour` `kneeling` |
| `public/nest-yard.js` | Tiếng, trời, góc mùa, khách ghé mỗi ngày, xe đậu | `nestYard` |
| `public/nest-yards.js` | Bảng Sân vườn: mua, dựng mẫu và ẩn cảnh tự nhiên. | `yardSheet` `nestYards` |
| `public/nest-zodiac.js` | Sao và nét nối thật của mười hai cung. The true stars of the twelve signs, from Aries to Pisces (star lines: d3-celestial, BSD). | `zodiac` |
| `public/nest.css` ~900 | Giao diện Tổ Ấm |  |
| `public/nest.js` | Mở và đóng Tổ Ấm: trạng thái `ui`, nối các phần, nút quay lại | `warmHome` `openTable` |
| `scripts/build-nest-art.mjs` | Vẽ lại ảnh đồ, giấy tường, nhà mẫu sau khi đổi mẫu |  |
| `scripts/kit/bake.py` | Blender: nướng ánh sáng vào mẫu cảnh, ghi tệp `.kit` |  |
| `scripts/kit/beast.py` ~500 | Dựng thân liền, lông, xương và nhịp chạy của thú, ghi tệp `.beast` |  |
| `scripts/kit/dragon.py` | Nặn rồng vàng bay quanh Tổ Ấm |  |
| `scripts/kit/herd.py` ~500 | Nặn hươu, kỳ lân, cáo, sư tử |  |
| `scripts/kit/sea.py` | Nặn cá heo, cá voi, cá đuối bay quanh Tổ Ấm |  |
| `scripts/kit/shapes.py` ~300 | Hình khối và chất liệu chung để nặn mẫu cảnh |  |
| `scripts/nest_clouds.py` | Tạo ảnh tám đám mây `public/art/nest-clouds.webp` từ khối mây 3D Bake the clouds over Tổ Ấm. |  |
| `scripts/nest_sculpt.py` | Blender: nặn tượng thú |  |
| `scripts/nest-nebula.mjs` | Vẽ tinh vân ba chiều cho sáu mặt trời của Tổ Ấm |  |
| `scripts/nest-signs.mjs` | Vẽ ảnh mười hai cung `public/art/nest-signs.webp`. Draws the twelve signs in the night sky of Tổ Ấm (public/nest-signs.js): each figure as |  |
| `scripts/nest-space.mjs` | Vẽ sẵn tinh vân, hành tinh và hai bức trời ngày, đêm cho Tổ Ấm |  |
| `scripts/nest-worlds.mjs` | Vẽ từng hành tinh: dải khí, biển, đất, hố, vành đai |  |
| `scripts/pack-beasts.mjs` | Nén tệp `.beast` thành `public/art/beast-*.bin` |  |
| `worker/nest-hearts.js` | Nhận tim, đếm tim trong tuần và xếp hạng nhà | `heartVisit` |
| `worker/nest-links.js` | Máy chủ của Hàng xóm: lời mời, liên kết, hủy, thời gian chờ và báo cho người kia | `linksAround` `settledIds` `linkVisit` |
| `worker/nest-live.js` ~300 | Máy chủ: ai đang ở nhà nào, chuyển tư thế cho người nhìn thấy | `openNest` `validPose` `NestStreet` |
| `scripts/check-nest.mjs` ~1600 | Trình duyệt: xây, bày, đơn, hướng dẫn, thăm nhà |  |
| `tests/beast-pack.test.mjs` | (mới, chưa mô tả) |  |
| `tests/nest-basins.test.mjs` | Bơi không ra khỏi nước, nhảy một lần rồi nổi lên, né phao, tốc độ chỉnh được |  |
| `tests/nest-batch.test.mjs` | Gộp lượt vẽ đồ đạc |  |
| `tests/nest-body.test.mjs` | Ngồi, nằm, với tay, bục, mở tủ, cầm đồ thật |  |
| `tests/nest-builder.mjs` | Máy tự bày phòng, cho các bài test dùng |  |
| `tests/nest-camera.test.mjs` | Camera: đất dính ngón tay, tự xoay êm, không xuyên tường |  |
| `tests/nest-deck.test.mjs` | Nhà nhiều tầng và sân thượng trên cùng. |  |
| `tests/nest-guide.test.mjs` | Hướng dẫn |  |
| `tests/nest-hearts.test.mjs` | Tuần, giới hạn tim, nhà bị khóa và thứ hạng |  |
| `tests/nest-joins.test.mjs` | Nối phòng, tường và sàn, dời tường, soát và sửa chỗ xây thiếu |  |
| `tests/nest-lift.test.mjs` | Tele hút lên, thả xuống đúng lúc, và mọi hiệu ứng lớn đều có hình |  |
| `tests/nest-light.test.mjs` | Bản đồ ánh sáng ban ngày trong phòng |  |
| `tests/nest-links.test.mjs` | Lời mời, liên kết, hủy, tối đa bốn nhà, hai người bấm cùng lúc |  |
| `tests/nest-manors.test.mjs` | Mẫu nhà trọn bộ: đi lại được, máy chủ thu đúng giá, tháp mái không xuyên nhau |  |
| `tests/nest-meet.test.mjs` ~300 | Thấy nhau trong Tổ Ấm |  |
| `tests/nest-music.test.mjs` | Bài đàn đủ nốt, ô chạm vừa tay, chấm điểm |  |
| `tests/nest-new.test.mjs` | Chữ Mới còn tới khi mua hoặc lên cấp, chấm vàng trên kệ |  |
| `tests/nest-orders.test.mjs` | Đơn khách |  |
| `tests/nest-play.test.mjs` | Xe và đồ chơi ngoài sân |  |
| `tests/nest-rows.test.mjs` | Hàng rào nối liền, xoay quanh cột, nắn hàng cũ, đồ gióng thẳng với nhau |  |
| `tests/nest-season.test.mjs` | Góc bốn mùa |  |
| `tests/nest-shelves.test.mjs` | Kệ đồ xếp theo giá và phẩm chất, số đang có và số tim trên thẻ |  |
| `tests/nest-shift.test.mjs` | Dời cả nhà: đồ đi theo, mép đất, món sân vào kho, máy chủ thu vàng |  |
| `tests/nest-signs.test.mjs` | Cung không chạm đảo, không đè nhau, chạm trúng, camera thấy trọn cung |  |
| `tests/nest-special.test.mjs` | Đồ đặc biệt: giá, mua bằng kim cương, đặt tự do, nghiêng, chạm |  |
| `tests/nest-street.test.mjs` | Cầu sang nhà bạn |  |
| `tests/nest-tops.test.mjs` | Đo mặt để đồ trên mẫu 3D, treo tường, cửa và cửa sổ không đè nhau, tính cửa từng cái, món miễn phí |  |
| `tests/nest-use.test.mjs` | Cách dùng từng món, việc trong nhà, tắt đèn cả nhà |  |
| `tests/nest-veil.test.mjs` | Vùng che của các phòng khi trời mưa, tuyết và đêm |  |
| `tests/nest-weather.test.mjs` ~400 | Giờ, mùa, thời tiết |  |
| `tests/nest-yard.test.mjs` | Lối đi tự nối và lối đi tự vẽ, mẫu sân vườn, đèn và khoảnh vườn. |  |
| `tests/nest.test.mjs` ~400 | Luật nhà, giá, kiểm tra phía máy chủ |  |
<!-- hết tệp -->
