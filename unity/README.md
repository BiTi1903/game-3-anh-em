# Đảo Bí Ẩn bằng Unity

Unity vẽ 3D, giao diện web của game nằm trong suốt lên trên. Cách làm và lý do ở [THIET-KE.md](THIET-KE.md).

| Bước | Lệnh hoặc tệp |
| --- | --- |
| Lấy mọi kiểu vẽ của game | `node unity/tools/collect-shaders.mjs programs.json` |
| Dịch sang shader Unity | `node unity/tools/translate.mjs programs.json unity/Assets/Resources/Looks` (cần `glslang-tools`, `spirv-cross`), nhận nhiều tệp `.json` một lúc |
| Ghi một phiên chơi để Unity vẽ lại | `node unity/tools/record.mjs unity/Record` |
| Build | Workflow **Unity app**, hàm `Build.Android` |

- `public/unity-view.js`: trang game nói gì với Unity.
- `Assets/Game/Parts.cs`: đọc mẫu, ảnh, vị trí. `Painter.cs`: vật liệu, đèn, bóng đổ, thứ tự vẽ. `Play.cs`: màn hình và lóa sáng.
- `Assets/Plugins/Android/GameActivity.java`: WebView, quyền micro, nút trở về, lưu ảnh.

Các thư mục `Looks`, `Record`, `Made` tự sinh, không lưu trong kho. Workflow cần hai secret `UNITY_EMAIL`, `UNITY_PASSWORD`.
