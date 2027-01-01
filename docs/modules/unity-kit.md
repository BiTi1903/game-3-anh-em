# Mô hình Unity gốc

Mô hình 3D đóng sẵn trong app Unity thành mesh, thay cho tam giác dựng bằng JavaScript rồi gửi sang. Bản web không dùng. Cảnh đầu tiên là sảnh.

Đối chiếu tới commit `479ec33`.

## Luồng chính

- `python3 scripts/kit/lobby.py [tên mô hình]` dựng hình, nướng ánh sáng và ghi `unity/Assets/Resources/Kit/<tên>.kit`. Cần numpy, bpy 5.3, meshoptimizer, scikit-image. `SAMPLES` chỉnh độ mịn, 64 đến 96 là đủ cho bản phát hành. Mất khoảng ba phút cho cả sảnh, nên chạy từng nhóm mô hình song song.
- `unity/Assets/Editor/KitImport.cs` đổi tệp `.kit` thành `KitModel`: một `Mesh` có sẵn các mức chi tiết. `unity/Assets/Game/KitMesh.cs` nạp, chọn mức theo khoảng cách và vẽ. `Kit.shader` cùng `KitCore.hlsl` là vật liệu, trời và biển.
- Trang web chỉ gửi tên và vị trí: `kit('lobby-plaza')` của `unity-view.js` trả về một `Object3D` đặt vào cảnh như mọi vật khác. `kit('sky')` và `kit('sea')` là trời và biển, không có tệp. `renderer.mood` là giờ trong ngày: nắng, màu trời, sương, sao. Không có `mood` thì mô hình gốc không hiện.
- `lobby-world.js` dựng sảnh. Trong app, `avatar-stage.js` vẽ vào `#lobbyWorld` phủ cả sảnh, còn khung nhân vật cũ vẫn cho biết nhân vật đứng đâu và nhận chạm.
- Xem nhanh không cần Unity: `node unity/tools/kit-view.mjs /tmp/kit [tên mô hình]`, dùng đúng `KitCore.hlsl`.

## Thêm một mô hình

1. Viết hàm dựng bằng `shapes.py`, thêm vào bảng mô hình kèm các mức chi tiết (xa từ bao nhiêu, giữ bao nhiêu tam giác).
2. Nướng, xem bằng `kit-view.mjs`, rồi gọi `kit(tên)` trong cảnh.

## Chỗ dễ sai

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
| `scripts/kit/lobby.py` ~600 | Các mô hình của sảnh: quảng trường, vịnh hải đăng, ba đảo, mây, thuyền, khinh khí cầu |  |
| `scripts/kit/shapes.py` ~300 | Bộ dựng hình: khối bo cạnh, tiện tròn, ống, lá, cỏ, hoa, và các loại bề mặt |  |
<!-- hết tệp -->
