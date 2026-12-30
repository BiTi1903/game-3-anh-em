# Bản thử Unity của Tổ Ấm

Một nhà cấp 9 lấy thẳng từ game, dựng lại bằng Unity 6.3 LTS để so độ đẹp và độ mượt trên điện thoại. Chỉ để ngắm: chưa có nhân vật, bạn bè, trang trí hay tài khoản.

- `node unity/tools/export.mjs` (chạy ở gốc kho) mở game, dựng nhà mẫu và ghi `unity/Assets/Home`. Thư mục này không lưu trong kho.
- Mở thư mục `unity` bằng Unity, chọn menu **Đảo Bí Ẩn → Dựng cảnh**, rồi bấm Play.
- Workflow **Unity trial** làm cả hai bước trên và build APK. Cần ba secret `UNITY_LICENSE`, `UNITY_EMAIL`, `UNITY_PASSWORD`. Chưa có thì workflow chỉ đọc lỗi trong mã.

`Assets/Editor/Trial.cs` dựng cảnh và build. `Assets/Scripts/Show.cs` giữ ngày đêm, mức hình và số khung hình. `Assets/Scripts/Orbit.cs` là camera. App dùng mã `vn.biti1903.daobian.unity` nên cài song song được với game.
