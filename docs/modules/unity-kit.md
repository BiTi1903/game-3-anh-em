# Mô hình Unity gốc

Mô hình 3D đóng sẵn trong app Unity thành mesh, thay cho tam giác dựng bằng JavaScript rồi gửi sang. Bản web không dùng. Cảnh đầu tiên là sảnh.

Đối chiếu tới commit `c305b9c`.

## Luồng chính

- `python3 scripts/kit/lobby.py [tên mô hình]` dựng hình, nướng ánh sáng và ghi `unity/Assets/Resources/Kit/<tên>.kit`. Cần numpy, bpy 5.3, meshoptimizer, scikit-image. `SAMPLES` chỉnh độ mịn, 64 đến 96 là đủ cho bản phát hành. Mất khoảng ba phút cho cả sảnh, nên chạy từng nhóm mô hình song song.
- `unity/Assets/Editor/KitImport.cs` đổi tệp `.kit` thành `KitModel`: một `Mesh` có sẵn các mức chi tiết. `unity/Assets/Game/KitMesh.cs` nạp, chọn mức theo khoảng cách và vẽ. `Kit.shader` cùng `KitCore.hlsl` là vật liệu, trời và biển.
- Trang web chỉ gửi tên và vị trí: `kit('lobby-plaza')` của `unity-view.js` trả về một `Object3D` đặt vào cảnh như mọi vật khác. `kit('sky')` và `kit('sea')` là trời và biển, không có tệp. `renderer.mood` là giờ trong ngày: nắng, màu trời, sương, sao. Không có `mood` thì mô hình gốc không hiện.
- `lobby-world.js` dựng sảnh. Trong app, `avatar-stage.js` vẽ vào `#lobbyWorld` phủ cả sảnh, còn khung nhân vật cũ vẫn cho biết nhân vật đứng đâu và nhận chạm.
- Xem nhanh không cần Unity: `node unity/tools/kit-view.mjs /tmp/kit [tên mô hình]`, dùng đúng `KitCore.hlsl`.

## Thêm một mô hình

1. Viết hàm dựng bằng `shapes.py`, thêm vào bảng mô hình kèm các mức chi tiết (xa từ bao nhiêu, giữ bao nhiêu tam giác).
2. Nướng, xem bằng `kit-view.mjs`, rồi gọi `kit(tên)` trong cảnh.

## Thú có xương

- Khi đường bay dừng hoặc thẳng đứng, giữ đủ ba trục của khớp. Kiểm tra giao thức 24/25 và trường hợp đàn rời màn hình trong `tests/unity-view.test.mjs`.

- `python3 scripts/kit/herd.py [stag unicorn fox lion]` và `python3 scripts/kit/sea.py [dolphin whale ray]` và `python3 scripts/kit/dragon.py` nặn thú, ghi `unity/Assets/Resources/Kit/<tên>.beast`. Mỗi con mất chưa tới một giây, cần numpy, scipy, scikit-image, meshoptimizer, không cần Blender.
- Một tệp `.beast` có đỉnh 32 byte, ba mức chi tiết, xương và một vòng chạy hoặc đập cánh. `BeastImport.cs` đổi thành `BeastModel`. `Beast.cs` tính xương của mọi con trong khung hình vào một ảnh số rồi vẽ các con giống nhau trong một lượt. Ánh sáng ở `Beast.shader` và `BeastCore.hlsl`, không nướng trước, trừ chỗ khuất trong nếp.
- Trang web nói mỗi khung hình: tên, vị trí, nhịp chạy, hiện bao nhiêu phần, ngày hay đêm. Xem `pack()` trong `public/native-beasts.js`. `run` dùng vòng chạy trong tệp. `swim` là thú uốn theo đường bay: số khớp xương sống trong `spines` và các chi phải khớp với `b.spine(...)` và các `b.joint(...)` theo sau trong `sea.py`, `dragon.py`.
- Con đang hiện hoặc đang tan dùng lượt vẽ riêng, tan thành bụi sao chứ không trong suốt, nên không bao giờ thấy ruột.
- Xem nhanh không cần Unity: `node unity/tools/beast-view.mjs /tmp/thu stag dolphin [--run] [--step=2] [--view=1,-.6]`. Ảnh trong Unity: bước `dan-thu` của `look.mjs`.

## Chỗ dễ sai

- Một con thú có tối đa 31 xương và 65535 đỉnh. Đổi cách xếp tệp `.beast` thì sửa cả `BeastImport.cs`, `beast-view.mjs` và tăng số bản ở `ScriptedImporter`.
- Thú phải có mặt trong `Painter.Near`, không thì bóng chân đồ của ngôi nhà phía sau đè lên thú.

- Mặt tiện tròn phải chạy sao cho bên ngoài nằm bên phải, không thì nướng ra màu đen.
- Trong cảnh có mô hình gốc không được thêm đèn thật, vì mỗi số lượng đèn là một chương trình vẽ khác cho nhân vật. Đèn có `kit=true` chỉ để đổ bóng và không tính vào số đèn.
- Bóng của nhân vật chỉ rơi lên mô hình có `receiveShadow`.
- Đổi cách xếp dữ liệu trong `bake.py` thì sửa cả `KitImport.cs` và `kit-view.mjs`, rồi tăng số bản ở `ScriptedImporter`.
- Ảnh ba đảo trong sảnh được ẩn bằng `visibility`, không phải `display`, vì khung của ảnh cho biết đảo 3D nằm ở đâu.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `public/lobby-world.js` | Sảnh 3D của app Unity: máy quay, chỗ đứng của mô hình, ba đảo bay theo ba nút | `away` `dusk` `depthOf` `scaleOf` `lens` `spotAt` `setting` `lobbyWorld` |
| `scripts/kit/bake.py` | Nướng ánh sáng vào từng đỉnh bằng Blender, giảm tam giác theo khoảng cách, ghi tệp `.kit` |  |
| `scripts/kit/beast.py` ~500 | Bộ nặn thú: thân liền khối, lọn lông, mắt, vây, xương, dáng chạy, ghi tệp `.beast` |  |
| `scripts/kit/dragon.py` | Rồng vàng: vảy xếp lớp, bờm lửa, hàm mở được, bốn chân, ngọc |  |
| `scripts/kit/herd.py` ~500 | Hươu sao, kỳ lân, cáo ba đuôi, sư tử và dáng phi của chúng |  |
| `scripts/kit/lobby.py` ~600 | Các mô hình của sảnh: quảng trường, vịnh hải đăng, ba đảo, mây, thuyền, khinh khí cầu |  |
| `scripts/kit/sea.py` | Cá heo hồng, cá voi ngân hà, cá đuối bay quanh Tổ Ấm |  |
| `scripts/kit/shapes.py` ~300 | Bộ dựng hình: khối bo cạnh, tiện tròn, ống, lá, cỏ, hoa, và các loại bề mặt |  |
<!-- hết tệp -->
