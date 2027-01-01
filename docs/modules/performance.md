# Hiệu suất và tài nguyên

Vẽ 3D trên máy yếu, giữ nhịp khung hình, dựng cảnh không đứng hình, tải và giữ tài nguyên.

Đối chiếu tới commit `b3ec539`.

## Vẽ
- Tạo renderer qua `rendererFor`, `gameSurface` hoặc `sceneSurface`, không tự gọi `new WebGLRenderer`. Máy không có GPU dùng `software()`, một renderer vẽ bằng CPU trên canvas 2D.
- `software()` chỉ tính vị trí màn hình cho mọi đỉnh, còn độ sâu và màu chỉ tính cho tam giác có điểm ảnh (`place`, `sift`). Cảnh đứng yên đưa qua `setStatic` được vẽ từ gần ra xa, `turn` giữ thứ tự cũ cho hai mặt trùng nhau. Vật liệu trong suốt hoặc ảnh có lỗ thì giữ nguyên thứ tự. Màu đã tô của vật đứng yên giữ lại qua các lần `setStatic`, sửa màu đỉnh tại chỗ thì phải đặt `needsUpdate`.
- Tam giác không có ảnh và che kín vẽ bằng `plain`, còn lại bằng `triangle`. Sửa cách tính điểm ảnh thì sửa cả hai.
- Ba mức hình `speed`, `balanced`, `detail` (Thấp, Vừa, Cao) đi với 30, 60, 90 FPS (`frameRates` trong `preferences.js`). Mọi cảnh lấy trần FPS từ `highRefreshCap()`. Trong app Unity mức Cao là 60 (`paceOf`), vì 90 không chia đều màn 120 Hz. `automaticQuality` chọn theo máy và hạ từng mức khi sảnh chậm.
- `lowPower()` là mức Thấp, `constrained()` thêm cả máy giả lập GPU.
- Bóng đổ và khử răng cưa người chơi chỉnh riêng, `setPicture` ghi lên `body`. Cảnh có bóng nắng đọc `shadowLevel()` (0 đến 3) và `shadowSize()`. `rendererFor` tự áp lựa chọn răng cưa, `fineness()` nhân độ phân giải ở mức Cao. Canvas dùng lại phải so `pictureLook()`.
- Muốn biết máy đang đuối thì dùng `pacing.strained`, không so `pacing.fps` với số, vì mức Thấp vốn chạy 30.
- `frameBudget` quyết định khung nào được vẽ và khi nào hạ độ phân giải. Chỉ hạ độ phân giải cảnh, chữ và nút giữ nguyên.
- `present()` trong `frame-meter.js` đếm khung thật. Người chơi bật bảng đo trong Cài đặt.

## Không đứng hình

- `frameBudget({software,brisk})`: `spent(ms,moving,now)` nhận thời gian vẽ thật của mỗi khung và chỉ tăng nhịp khi máy theo kịp. Xem test "Without a GPU the scene moves faster".
- Dựng nặng viết thành generator rồi chạy bằng `spread()` (`steps.js`). `prepareGpu` nạp shader và ảnh từng bước.
- Việc nền chờ `whenCalm` hoặc `whenIdle`. Bấm nút thì cho nút hiện trước bằng `afterPaint`.
- Ảnh nhỏ vẽ trong worker qua `previewQueue`. Mã worker nạp không được đụng `document` lúc tải tệp, nếu không build báo lỗi.
- Đóng màn là phải dừng vòng lặp, trả geometry, material, texture và renderer.

## Tải tài nguyên
- Vào game khi mạng chậm: trang đăng nhập tải ngầm các gói của sảnh (`fetchAhead` trong `profile.js`, danh sách do build ghi vào `data-lobby`). Chỉ tải về, chưa chạy gì. Máy bật tiết kiệm dữ liệu thì không tải trước.
- `main.js` cho thanh tải nhích dần giữa hai mốc và báo mạng chậm sau 9 giây. `picturesShown` (`lobby-pictures.js`) giữ màn tải tới khi đủ ảnh sảnh, tối đa 6 giây. Mã của đảo và bể cá tải sau (`warmNext`), tiếng lớn và vải tải ở mức ưu tiên thấp.
- `gameSurface` chỉ bật `alpha` theo yêu cầu của Danh Vọng. Nền tĩnh do trình duyệt ghép, nhân vật và bục vẫn vẽ bằng WebGL hoặc CPU.
- Màn đăng nhập và sảnh có gói riêng (`scripts/pack-pages.mjs`), còn lại tải khi mở bằng `import()`.
- Build dựng sẵn mẫu Pet và đảo vào `art/model/`, trang tải qua `loadModel`, thiếu thì tự dựng.
- `sw.js` giữ tệp theo mã băm trong `asset-list.json`. Thêm ảnh mới không cần khai. Tài khoản và tiến độ không bao giờ được giữ ở đây.

## Đo
`node scripts/measure-map.mjs` đo thời gian mở màn trên dữ liệu cục bộ. Máy ảo vẽ bằng CPU nên số FPS không thay cho điện thoại thật.

Đo ngày 26/12/2026 trên bản build: bốn màn sảnh, nông trại, đảo Pet, nuôi cá không gán lại `innerHTML` khi đứng yên. Mở rồi đóng mỗi đảo bốn lần thì bộ nhớ JavaScript và số phần tử không tăng dần.

## Kiểm thử
`node --test tests/render-budget.test.mjs tests/mobile-render.test.mjs tests/steps.test.mjs tests/preview-queue.test.mjs tests/model-pack.test.mjs`. Tải tài nguyên: `npm run build:github && npm run test:ui:assets`.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/after-paint.js` | Cho nút hiện trước rồi mới dựng nặng | `afterPaint` |
| `public/asset-list.js` | Danh sách tệp game do build ghi | `assetList` `modelFile` |
| `public/asset-panel.js` | Bảng Tài nguyên trên máy | `offerAssets` `assetSettings` `bindAssets` |
| `public/asset-release.js` | Mã bản phát hành do build ghi | `revision` |
| `public/asset-store.js` | Tải sẵn tài nguyên về máy | `assetPlan` `watchAssets` `openAssets` `assetStatus` `knowsWifi` `hurryAssets` `pauseAssets` `keepAssets` `skipAssets` `setAssets` `repairAssets` `clearAssets` `resumeAssets` |
| `public/assets.css` | Bảng tải tài nguyên |  |
| `public/calm.js` | Chờ lúc rảnh mới làm việc nền | `interacting` `arrive` `stumble` `calm` `whenCalm` |
| `public/frame-budget.js` | Giữ nhịp khung hình và hạ độ phân giải khi chậm | `frameBudget` `steadyMirrors` |
| `public/frame-meter.js` | Đếm khung thật, bật trong Cài đặt | `enableMeter` `timed` `present` |
| `public/mesh-batch.js` | Gộp lưới cùng chất liệu | `meshBatch` |
| `public/mesh-lod.js` | Bỏ mặt thừa khi ở xa | `raw` `compactSurface` |
| `public/model-pack.js` | Dạng nén của mẫu dựng sẵn | `collect` `transfers` `assemble` `encode` `decode` |
| `public/model-store.js` | Tải mẫu dựng sẵn, thiếu thì dựng tại máy | `loadModel` `readyModel` |
| `public/picture.js` | Giải mã ảnh ngoài luồng chính | `picture` |
| `public/preview-queue.js` | Hàng đợi ảnh nhỏ gửi worker | `warmPreviews` `offscreen` `previewQueue` |
| `public/preview-worker.js` | Web Worker vẽ ảnh nhỏ |  |
| `public/render-idle.js` | Hoãn một việc tới lúc trình duyệt rảnh | `whenIdle` `idleSlot` |
| `public/render.js` ~500 | Tạo renderer, chọn GPU hay CPU, độ phân giải, máy yếu | `lowPower` `shadowLevel` `shadowSize` `fineness` `ownPace` `pictureLook` `resolutionScale` `gameSurface` `followPose` `constrained` `highRefreshCap` `softwareDriver` `preferCPU` `rendererFor` và 1 tên khác |
| `public/scene-surface.js` | Canvas WebGL dùng lại giữa đảo và bể cá | `habitatBudget` `sceneSurface` `frameGate` |
| `public/steps.js` | Chia việc dựng cảnh ra nhiều khung | `finish` `paced` `spread` `prepareGpu` |
| `public/sw.js` | Service worker giữ tệp game, không giữ dữ liệu tài khoản |  |
| `public/unity-dress.js` | Gửi nội dung Thời trang cho app Unity và bấm hộ nút thật của `doll.js` | `nativeDress` |
| `public/unity-gate.js` | Gửi nội dung màn đăng nhập, tạo nhân vật cho app Unity và bấm hộ nút thật | `nativeGate` |
| `public/unity-lobby.js` | Gửi nội dung sảnh cho màn sảnh của app Unity và bấm hộ nút thật | `nativeLobby` |
| `public/unity-mirror.js` | Theo dõi một phần của trang, gửi phần đổi cho `Mirror.cs`, chuyển nút, thanh cuộn, thanh trượt về trang | `mirrorOf` |
| `public/unity-nest.js` | Các phần của trang Tổ Ấm mà Unity dựng và lúc nào trả ngón tay cho trang | `nativeNest` |
| `public/unity-ui.js` | Nối trang với các màn hình do Unity tự dựng (`unity/Assets/Ui`): gửi dữ liệu, nhận nút bấm, đặt tấm giao diện đúng lớp | `native` `screen` `rows` `laySheet` `lendSheet` `held` `whenFree` `holdSheet` `cover` `putAt` `snap` `sign` |
| `public/unity-view.js` ~500 | Trong app Unity, thay chỗ của WebGL: gửi cảnh một lần rồi chỉ gửi phần thay đổi. Xem `unity/THIET-KE.md` | `parts` `language` `Message` `sceneWords` `words` `programOf` `countLights` `unityRenderer` `unityPort` `kit` `printer` `shine` |
| `public/unity-window.js` | Cửa sổ trên cùng ở Sảnh, Thời trang, Tổ Ấm do Unity dựng, trừ cửa sổ có cảnh 3D hoặc phim | `nativeWindows` |
| `scripts/pack-assets.mjs` | Ghi `asset-list.json` |  |
| `scripts/pack-models.mjs` | Dựng sẵn mẫu lúc build |  |
| `scripts/check-assets.mjs` | Trình duyệt: tải lần đầu và cập nhật |  |
| `tests/assets.test.mjs` | Service worker và tải lại |  |
| `tests/calm.test.mjs` | Việc nền biết nhường |  |
| `tests/camera.test.mjs` | Camera, độ phân giải, bước chân |  |
| `tests/detail.test.mjs` | Mức đồ họa và bể cá |  |
| `tests/mobile-render.test.mjs` | Gộp lưới, vải nén, ít mặt |  |
| `tests/model-pack.test.mjs` | Mẫu dựng sẵn |  |
| `tests/preview-queue.test.mjs` | Hàng đợi ảnh nhỏ |  |
| `tests/render-budget.test.mjs` ~300 | Nhịp khung và renderer CPU |  |
| `tests/scene-upgrades.test.mjs` | Hạ độ phân giải, bộ đồ, gợi ý |  |
| `tests/steps.test.mjs` | Chia việc dựng |  |
| `tests/streaming.test.mjs` | Chọn nhanh, đàn cá, thử đồ |  |
| `tests/unity-view.test.mjs` | Tin nhắn gửi sang Unity: đủ phần, không gửi lại, quên đồ đã bỏ |  |
<!-- hết tệp -->
