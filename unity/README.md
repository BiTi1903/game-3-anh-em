# Đảo Bí Ẩn bằng Unity

App không mở trang web. Luật chơi của game chạy trong máy JavaScript V8 nằm sẵn trong app, chữ và nút do Skia tô, nhà 3D do Unity vẽ. Cách làm và lý do ở [THIET-KE.md](THIET-KE.md).

| Bước | Lệnh |
| --- | --- |
| Tải thư viện có sẵn (V8, Skia, HarfBuzz, NLayer) | `node unity/tools/libs.mjs` |
| Lấy mọi kiểu vẽ 3D của game | `node unity/tools/collect-shaders.mjs programs.json` |
| Dịch sang shader Unity | `node unity/tools/translate.mjs programs.json unity/Assets/Resources/Looks` (cần `glslang-tools`, `spirv-cross`), nhận nhiều tệp `.json` một lúc |
| Gói luật chơi, hình, âm thanh vào app | `npm run build:github`, rồi `node unity/tools/pack.mjs unity/Assets/StreamingAssets/game` (cần python với `fonttools`, `brotli`) |
| Viết các bước chơi thử | `node unity/tools/look.mjs` |
| Build | Workflow **Unity app**, hàm `Build.Android` |

Sửa game web thì app chưa đổi: phải build lại app thì luật mới mới vào.

## Tệp nào làm gì
- `page/`: phần thay cho trình duyệt, viết bằng JavaScript. `node.js` cây thẻ, `select.js` và `style.js` đọc CSS, `layout.js` xếp chỗ, `paint.js` tô, `touch.js` ngón tay và cuộn, `move.js` chuyển động, `sound.js` âm thanh, `web.js` mạng và lưu.
- `Assets/Engine/`: phần C# không dính tới Unity. `Script.cs` gọi V8, `Page.cs` nối trang với máy, `Letters.cs` và `Brush.cs` tô bằng Skia, `Easel.cs` chia màn hình thành ô và chỉ tô ô đã đổi, `Chip.cs` cho card đồ họa vẽ canvas đổi liên tục, `Rhythm.cs` giữ nhịp hình, `Band.cs` trộn âm thanh, `Net.cs` mạng.
- `Assets/Game/`: phần của Unity. `App.cs` mở app và ghép hình, `Painter.cs` và `Parts.cs` vẽ 3D theo tin của `public/unity-view.js`, `Phone.cs` gọi điện thoại, `Bag.cs` đọc tệp trong app, `Mixer.cs` loa.
- `Assets/Plugins/Android/GameActivity.java`: ngón tay, bàn phím, nút trở về, chia sẻ, lưu ảnh.
- `desk/`: chạy cả trang trên máy tính không cần Unity: `desk play <game> <trang> <bước.js> <thư mục ảnh>`. Phần 3D ở đây vẽ bằng bộ xử lý nên thô. Đo tốc độ: `PAINT=8` cho bút vẽ chạy luồng riêng như app và in lần tô lâu hơn 8 ms, `HANDS=3` là số nhân tô, `FLAGS="--prof"` ghi lại V8, `CHIP=1 RECORD=/dev/null` thử `Chip.cs` bằng card đồ họa giả lập (cần `libegl1 libgles2`).

## Thử
- Commit có chữ `[look]`: Unity mở app ngay lúc build, tự chơi theo `look.mjs`, in ảnh ra nhật ký.
- `[try]`: build cho máy ảo, chơi với máy chủ thử, có ngón tay thật do `try.mjs` gửi. Không chụp ảnh lúc build. Dòng `PACE` trong nhật ký nói mỗi luồng tốn bao lâu. Card đồ họa của máy ảo chỉ là giả lập nên rất chậm, đừng lấy số khung hình ở đó làm chuẩn.
- `[try] [arm]`: như trên nhưng dựng cho chip điện thoại (arm64), máy ảo dịch lại nên chậm hơn nhiều.
- `[again]`: chơi lại bản máy ảo gần nhất.
- Không có chữ nào: đủ ảnh, tệp cài cho người chơi và mở thử tệp đó với máy chủ thật.

`Looks`, `Look`, `Made`, `StreamingAssets`, thư viện tải về đều tự sinh, không lưu trong kho. Workflow cần hai secret `UNITY_EMAIL`, `UNITY_PASSWORD`.
