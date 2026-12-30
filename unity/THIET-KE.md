# Bản Unity thật: thiết kế

Chủ game (30/12/2026): làm lại từ đầu theo code cũ, gồm đăng nhập, thời trang, Tổ Ấm. Ba đảo làm sau. Phần trò chơi không đưa vào. Chỉ gửi một file cài khi xong hết.

## Ba lớp
1. **Trang game** (WebView trong suốt, nằm trên): code hiện có giữ luật chơi, giao diện, tài khoản, lưu. Trình duyệt thường không đổi gì.
2. **Đường nối** `public/unity-view.js`: đứng vào chỗ của `T.WebGLRenderer` khi trang có `window.anh3Unity`. Gửi cảnh một lần, sau đó chỉ gửi phần thay đổi (7 đến 9 KB mỗi khung ở sảnh, thời trang, Tổ Ấm).
3. **Unity**: đọc tin, giữ mẫu và vật liệu, vẽ dưới trang.

## Kiểu vẽ
Game vá shader của three.js ở nhiều chỗ (`dress`, `person`, thú bay, trời). Không viết tay lại: mở game, lấy GLSL cuối cùng của từng chương trình, dịch bằng `glslangValidator` rồi `spirv-cross` sang HLSL, bọc thành shader Unity. Lấy được khoảng 120 chương trình ở thời trang, Tổ Ấm ba mẫu nhà, năm sân khấu tiệc và mức đồ họa Thấp, dịch được hết. `gl_PointSize` đổi thành ô vuông.

Phải nhớ khi viết:
- GLSL đổi sang `#version 460`, tránh tên `average` và `sample`.
- `spirv-cross` nhân `mul(v, M)`, nên Unity phải đặt ma trận chuyển vị.
- Unity không đặt được uniform kiểu struct (`directionalLights[]`) và `float3x3`: tách thành mảng phẳng.
- Giữ hệ tọa độ của three.js trong Unity, đưa thẳng ma trận nhìn và chiếu vào. Chỉ đảo chiều tam giác và sửa `y`, `z` ở cuối vertex shader khi máy không vẽ bằng OpenGL.
- Dự án dùng màu Linear. Shader của game tự đổi sang sRGB, nên khung hình là UNorm và chỉ đổi lại khi chép lên màn hình.
- Hai nửa của một shader phải nối nhau bằng `layout(location=)` do `translate.mjs` đặt. Không có nó, màu, mùa và ánh sáng lẫn vào nhau mà không báo lỗi.
- Kiểu tự sáng không phụ thuộc đèn, nên tên của nó không kèm số đèn (`programOf`).
- Đường vẽ của Unity là `Pipe.cs`, nhỏ và riêng, không dùng URP.
- Cảnh nào muốn Unity vẽ phải xin bằng `unity:true`: nhân vật ở sảnh, gương thời trang, Tổ Ấm. Phần còn lại vẫn là WebGL của trang.
- Nền của trang sau nhân vật được chép thành một ảnh gửi sang Unity (`unity-page.js`). Ánh sáng môi trường nung bằng WebGL rồi gửi sang.
- Vật vẽ hàng loạt (`InstancedMesh`) đọc vị trí từ ảnh số thực, 256 ô một hàng (`Shape.Wide`, `ACROSS` trong `translate.mjs`, `Shade.shader`). Không dùng `StructuredBuffer`: card Mali không cho vertex shader đọc, Unity sẽ tô hồng vật đó. Máy ảo cho đọc nên không lộ lỗi.
- Trên điện thoại Unity đọc ảnh ở độ chính xác thấp trừ khi khai báo `Texture2D_float`. Ảnh chứa vị trí, xương, bóng đổ khai báo bằng `DEEP`. `Build.Phone` đọc lại shader GLES lúc dựng để kiểm hai điều này.
- Khóa nhận ra chương trình phải tính được cả lúc dịch lẫn lúc chạy, vì app có thể cũ hơn trang game. Thiếu shader thì dùng kiểu gần nhất.

## Đẹp hơn bản web ở đâu
Nét hơn trang khoảng 1,6 lần số điểm ảnh, khử răng cưa 4 lần, lóa sáng quanh đèn.

## Kiểm tra
App vẽ bằng OpenGL ES 3.1: máy ảo chạy được, và ảnh lúc build cũng vẽ bằng OpenGL nên kiểm được đúng thứ người chơi thấy. Unity chặn Vulkan trên máy ảo và một số chip, nên không dùng. Ngoài máy ảo, ghi lại tin nhắn của một phiên chơi thật rồi cho Unity phát lại và chụp ảnh lúc build. So ảnh đó với ảnh của trình duyệt.
