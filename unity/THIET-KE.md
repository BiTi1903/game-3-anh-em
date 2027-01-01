# Bản Unity thật: thiết kế

Chủ game (30/12/2026): làm như các game 3D lớn, app không có trang web bên trong, giao diện và luật giống hệt bản cũ. Làm Tổ Ấm trước, rồi tới sảnh. Chỉ gửi một file cài khi xong trọn Tổ Ấm.

## Vì sao dùng chung luật với bản web
Viết lại Tổ Ấm bằng C# là viết lại khoảng 170 tệp, và từ đó mỗi lần sửa game phải sửa hai nơi. Các game lớn thường viết luật bằng Lua hoặc JavaScript rồi nhúng máy chạy vào Unity. App làm y vậy: `main.js` là toàn bộ luật của bản web gói thành một tệp, không sửa dòng nào cho riêng app.

## Các phần
1. **Luật chơi** chạy trong V8 trên luồng riêng (`Page.cs`, `Script.cs`).
2. **Trang của app** (`unity/page`) thay cho trình duyệt: cây thẻ, CSS, xếp chỗ, chuyển động, ngón tay. Viết đúng phần mà game dùng, đo từng thẻ của hơn 150 màn chụp từ Chrome, lệch dưới 0,6 điểm.
3. **Bút vẽ** trên luồng thứ hai: Skia và HarfBuzz tô chữ, nút, hình vào các ô 256 điểm. Chỉ ô có thay đổi mới tô lại, và nhiều ô được tô cùng lúc trên vài nhân.
4. **Unity** ở luồng chính: vẽ nhà 3D theo tin của `public/unity-view.js`, rồi ghép 3D và các ô theo đúng thứ tự trước sau của trang. Màn hình đứng yên thì không vẽ lại. Khi mở nhà lớn (khoảng 80 MB tin), luật chơi dừng chờ phần vẽ như trong trình duyệt, để màn tải chỉ đóng khi nhà đã vẽ xong (`Tell` trong `App.cs`).
5. **Loa**: `sound.js` đứng vào chỗ của Web Audio, `Band.cs` trộn tiếng trong luồng âm thanh của Unity.

## Giao diện do Unity dựng
Chủ game (01/01/2027): bỏ giao diện trang web trong app, chuyển hẳn sang giao diện gốc của Unity. Luật chơi, dữ liệu và bản web giữ nguyên.

- `Assets/Ui/Ui.cs` giữ một tấm UI Toolkit lớn bằng màn hình. `App.cs` đặt tấm đó đúng lớp của thẻ `<canvas id="unitySheet">` trong trang, trên cảnh 3D và dưới cửa sổ của trang. Ngón tay chạm phải nút của Unity thì Unity nhận, chạm chỗ trống thì đi tiếp vào trang.
- Hai cách làm một màn hình. **Dựng riêng**: Loading, Sảnh, Đăng nhập, Tạo nhân vật, Thời trang có bố cục viết trong C#, trang chỉ gửi dữ liệu. **Dựng theo trang**: Tổ Ấm có hơn 40 bảng nên `unity/page/mirror.js` đọc chỗ đứng và vai trò của từng phần (nền, chữ, ký hiệu, ảnh, danh sách), `Mirror.cs` dựng lại bằng vật liệu trong `Skin.cs`. Thêm nút hay bảng mới ở bản web thì app tự có.
- Nút thật của trang vẫn nằm đúng chỗ nhưng trong suốt, vì hướng dẫn và luật chơi cần chúng. Bấm nút Unity là bấm nút thật. Khi có cửa sổ hay hướng dẫn của trang nằm trên, `cover(true)` trả ngón tay lại cho trang.
- Màu chữ trong `Mirror.cs` chọn theo nền mới, chỉ giữ ý của màu cũ (chữ thường, chữ mờ, xanh, đỏ, vàng). Nền và nút không lấy màu từ CSS.
- Danh sách dài chỉ dựng phần gần mắt. Phần không đổi được giữ lại, nên chọn một thẻ không dựng lại cả kệ.
- Chụp nhanh các màn này: commit có `[look ui]`, khoảng 10 phút, các bước `ui-*` trong `look.mjs`.

## Giữ cho mượt
- Một cú chạm đổi `:active` của mọi thẻ cha. `style.js` nhớ mỗi luật CSS nhìn vào đâu (`spots`), nên chỉ tính lại phần tử mà một luật có thể nói khác đi. Thêm loại bộ chọn mới thì phải khai báo ở đó, nếu không kiểu dáng sẽ cũ.
- Không dùng `OnDemandRendering` và không đổi `targetFrameRate` giữa chừng: Unity trên Android đứng lại mỗi lần đổi. Màn hình không có gì mới thì chép lại hình cũ.
- `Rhythm.cs` cho trang các mốc thời gian đều như màn hình. Trên màn 120 Hz, câu trả lời của trang luôn được dùng ở hình thứ hai sau câu hỏi, nên chuyển động đều.
- Luật chơi không chờ bút vẽ: canvas làm tranh cho cảnh 3D đi bằng `lend`, còn `getImageData` thì phải chờ. Unity nghe tin dài từng phần, cảnh 3D giữ hình cũ tới khi nghe xong (`mid` trong `Painter.cs`).
- Canvas vẽ lại ở mọi hình (Tele) phải đặt `canvas.live=true` trước `getContext`. Nó do card đồ họa vẽ trên một ngữ cảnh OpenGL riêng, chung ảnh với Unity (`Chip.cs`), và hiện thẳng lên màn hình như một cảnh 3D (loại 5 trong `Glass.Spot`). Bộ xử lý mất gấp nhiều lần cho cùng một hình. App đóng giữa chừng hai lần khi vừa dùng cách này thì lần sau tự bỏ (`chip.tried`).
- Hình trượt đều không ngừng (`animation` chỉ có `translate`, `linear`, `infinite`) trên canvas `live` do Unity tự đẩy (`drift` trong `move.js`, `Spot.At` trong `Glass.cs`), nên không đứng lại khi luật chơi đang bận.
- `Shape.Patch` chỉ đổ lại lưới khi danh sách của góc đổi. Danh sách của từng bản sao (`InstancedBufferAttribute`) đi bằng ảnh số. Vật chưa hiện mà sắp cần thì báo trước bằng `renderer.ahead`, và màn chờ mở khi `renderer.behind` gần 0.
- Mọi kiểu vẽ được vẽ thử một lần sau màn mở đầu (`Warm`), để máy không dịch shader giữa lúc chơi.

`public/unity-view.js` đứng vào chỗ của `T.WebGLRenderer` khi có `anh3Unity`. Nó gửi cảnh một lần, sau đó chỉ gửi phần thay đổi.

Phiên đăng nhập nằm trong thư mục riêng của app (`unity/page/remember.js`), không lưu mật khẩu.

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
- Cảnh nào muốn Unity vẽ phải xin bằng `unity:true`: nhân vật ở sảnh, phòng tạo nhân vật, gương thời trang, Tổ Ấm, ba đảo, Sảnh Danh Vọng, chụp ảnh. Cảnh khác trong app vẽ bằng bộ xử lý nên chậm và thô.
- Hình phản chiếu trên đồ bóng tính bằng bộ xử lý (`shine` trong `unity-view.js`), lệch dưới 2% so với three.js.
- Bảng ghép ảnh `BatchedMesh` của đồ đạc gửi thành từng đoạn (`runs`), vị trí nằm trong ảnh số thực.
- Vật vẽ hàng loạt (`InstancedMesh`) đọc vị trí từ ảnh số thực, 256 ô một hàng (`Shape.Wide`, `ACROSS` trong `translate.mjs`, `Shade.shader`). Không dùng `StructuredBuffer`: card Mali không cho vertex shader đọc, Unity sẽ tô hồng vật đó. Máy ảo cho đọc nên không lộ lỗi.
- Trên điện thoại Unity đọc ảnh ở độ chính xác thấp trừ khi khai báo `Texture2D_float`. Ảnh chứa vị trí, xương, bóng đổ khai báo bằng `DEEP`. `Build.Phone` đọc lại shader GLES lúc dựng để kiểm hai điều này.
- Thiếu shader cho một vật thì dùng kiểu gần nhất và ghi vào nhật ký (`Painter.missing`).

## Đẹp hơn bản web ở đâu
Nét hơn trang khoảng 1,6 lần số điểm ảnh, khử răng cưa 4 lần, lóa sáng quanh đèn.

Riêng Tổ Ấm có một lớp hình phủ lên khung hình đã vẽ xong (`Rich.cs`, `Rich.shader`), bản web không có:
- Bóng ở chỗ đồ chạm sàn, góc nhà, dưới mái, và màu của đồ hắt sang chỗ bên cạnh.
- Sàn, bàn, đồ bóng nằm ngang soi hình căn phòng. Độ bóng lấy từ `surf` của từng góc hoặc `roughness` của vật liệu.
- Đèn tỏa rộng, sao bốn cánh trên thứ vừa nhỏ vừa sáng, màu phim. Ban đêm mạnh hơn ban ngày, theo `renderer.dusk` do `nest-sky.js` đặt.

Trang xin lớp này theo từng khung hình bằng `rich`: mức Cao là 2 (đủ), Vừa là 1 (chỉ đèn, sao, màu), Thấp là 0. Muốn cho cảnh khác thì thêm `rich:true` vào `gameSurface()`. Mức 2 vẽ các vật đặc thêm một lần ở nửa độ phân giải (`Painter.Near`, lượt thứ hai của `Shade.shader`) để biết mọi thứ ở xa bao nhiêu, vì OpenGL ES không đọc lại được độ sâu của hình đã khử răng cưa. Vật dùng `ShaderMaterial` và vật trong suốt không có trong lượt đó, nên mặt nước chưa soi hình. Đã thử tia nắng xuyên không khí rồi bỏ, vì phủ một lớp đục lên phòng.

`renderer.near` là độ mạnh của soi bóng và bóng chân đồ: 1 trong phòng, mờ dần từ 28 m, bằng 0 từ 40 m thì bỏ hẳn lượt vẽ thêm. Máy đuối thì `frameBudget({layers})` gọi `renderer.ease(n)` bỏ từng nấc (`steps` trong `unity-view.js`) trước khi hạ số khung hình. Soi bóng mất thì mờ dần, chỉ trở lại một lần, lần sau mất hẳn tới khi vào lại nhà (`steadyMirrors` trong `frame-budget.js`). Sàn phủ tuyết không soi bóng (`Snow` trong `Painter.cs`). `look.mjs` khóa `ease` để ảnh lúc build luôn đủ hiệu ứng.

Model Tổ Ấm trong app do cùng bộ dựng `nest-kit.js` làm ra nhưng ở mức cao hơn: `grade()` trong `nest-fine.js` cho 2 ở mức Cao, 1,5 ở mức Vừa và khu vườn, 0,75 ở mức Thấp. Trình duyệt luôn là 1. Trên mức 1, `kit()` bo tròn cạnh hộp, thêm đường may cho nệm, lá cho `crown`, và nướng bóng khe vào màu đỉnh (`openness`), nên khung hình không tốn thêm phép tính ánh sáng. Món có trong `lux` của `nest-lux.js` thì dùng mẫu dựng lại. Mẫu mới không cần shader mới.

## Mô hình gốc của Unity
Tam giác dựng bằng JavaScript rồi gửi sang được thay dần bằng mesh đóng sẵn trong app, ánh sáng nướng trước, có nhiều mức chi tiết. Trang chỉ gửi tên và vị trí. Sảnh là cảnh đầu tiên. Xem `docs/modules/unity-kit.md`.

## Kiểm tra
App vẽ bằng OpenGL ES 3.1: máy ảo chạy được, và ảnh lúc build cũng vẽ bằng OpenGL nên kiểm được đúng thứ người chơi thấy. Unity chặn Vulkan trên máy ảo và một số chip, nên không dùng. Lúc build, Unity mở chính app đó, tự chơi theo `look.mjs` và chụp ảnh để so với trình duyệt.

Thư viện trong app đều xếp theo trang nhớ 16 KB như Google Play yêu cầu.
