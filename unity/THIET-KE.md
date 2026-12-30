# Bản Unity thật: thiết kế

Chủ game (30/12/2026): làm lại từ đầu theo code cũ, gồm đăng nhập, thời trang, Tổ Ấm. Ba đảo làm sau. Phần trò chơi không đưa vào. Chỉ gửi một file cài khi xong hết.

## Ba lớp
1. **Trang game** (WebView trong suốt, nằm trên): code hiện có giữ luật chơi, giao diện, tài khoản, lưu. Trình duyệt thường không đổi gì.
2. **Đường nối** `public/unity-view.js`: đứng vào chỗ của `T.WebGLRenderer` khi trang có `window.anh3Unity`. Gửi cảnh một lần, sau đó chỉ gửi phần thay đổi (7 đến 9 KB mỗi khung ở sảnh, thời trang, Tổ Ấm).
3. **Unity**: đọc tin, giữ mẫu và vật liệu, vẽ dưới trang.

## Kiểu vẽ
Game vá shader của three.js ở nhiều chỗ (`dress`, `person`, thú bay, trời). Không viết tay lại: mở game, lấy GLSL cuối cùng của từng chương trình, dịch bằng `glslangValidator` rồi `spirv-cross` sang HLSL, bọc thành shader Unity. Đã thử 97 chương trình của thời trang và Tổ Ấm: 82 dịch được ngay, 15 còn lại dùng `gl_PointSize`, phải đổi điểm thành ô vuông.

Phải nhớ khi viết:
- GLSL đổi sang `#version 460`, tránh tên `average` và `sample`.
- `spirv-cross` nhân `mul(v, M)`, nên Unity phải đặt ma trận chuyển vị.
- Unity không đặt được uniform kiểu struct (`directionalLights[]`) và `float3x3`: tách thành mảng phẳng.
- Giữ hệ tọa độ của three.js trong Unity, đưa thẳng ma trận nhìn và chiếu vào. Chỉ đảo chiều tam giác và sửa `y`, `z` ở cuối vertex shader cho Vulkan.
- Dự án dùng màu Gamma vì shader của game đã tự đổi sang sRGB.
- Khóa nhận ra chương trình phải tính được cả lúc dịch lẫn lúc chạy, vì app có thể cũ hơn trang game. Thiếu shader thì dùng kiểu gần nhất.

## Đẹp hơn bản web ở đâu
Độ nét đủ màn hình, khử răng cưa 4 lần, bóng đổ 4096, lóa sáng quanh đèn, phản chiếu theo trời.

## Kiểm tra
Máy ảo trên GitHub không có Vulkan, nên ghi lại tin nhắn của một phiên chơi thật rồi cho Unity phát lại và chụp ảnh lúc build. So ảnh đó với ảnh của trình duyệt.
