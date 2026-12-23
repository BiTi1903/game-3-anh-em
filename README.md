# Đảo Bí Ẩn

**Nhật ký dự án** — “Map và pet” là tên gọi chung của ba hòn đảo: Đảo Mây (nông trại), Đảo Pet và Đảo San Hô (bể cá). Khi nhận yêu cầu về “map và pet” hoặc “pet”, kiểm tra cả ba khu vực. Xem [nhật ký nâng cấp](REVIEW-MAP-PET.md).

[Chơi Đảo Bí Ẩn](https://biti1903.github.io/dao-bi-an/) · [Tải Đảo Bí Ẩn 3.5.0](https://biti1903.github.io/dao-bi-an/dao-bi-an-3.5.0.apk) · [Xem ảnh chia sẻ](https://biti1903.github.io/game-3-anh-em/art/3-anh-em.jpg) · [Pixel ngoại tuyến](https://biti1903.github.io/game-3-anh-em/anh-3.apk)

**Đảo Bí Ẩn 3.5.0** yêu cầu Android 8 trở lên, Internet và Android System WebView mới. Bản này cài riêng với các bản trước do dùng mã gói và khóa ký mới. Giữ ứng dụng cũ nếu muốn tiếp tục chơi bằng dữ liệu lưu riêng trên máy. Đăng nhập bằng tài khoản cũ để tiếp tục chơi online. Hai ứng dụng lưu dữ liệu ngoại tuyến riêng. Trên iOS, mở link game mới bằng Safari rồi chọn Chia sẻ → Thêm vào màn hình chính.

[Báo cáo hiệu suất, giao diện và cơ chế Map và Pet](REVIEW-MAP-PET.md)

## Quản trị web và Android online

Mở [Quản trị Đảo Bí Ẩn](https://chibi-blast-dao-may.lebaothien19032003.workers.dev/admin/) trong trình duyệt riêng của bạn. Trang quản trị nằm trên tên miền Worker. Mật khẩu chơi game không cấp quyền quản trị.

1. Bấm **Sao chép** để lấy mã thiết bị công khai gồm 64 ký tự. Mỗi hồ sơ trình duyệt có một khóa riêng lưu trên máy. Tránh tab ẩn danh.
2. Chủ kho **BiTi1903** mở [Actions → Admin devices](https://github.com/BiTi1903/game-3-anh-em/actions/workflows/admin.yml), chọn **Run workflow** trên nhánh **main**. Chọn **approve**, dán mã vào ô **device**, rồi chạy. Chỉ duyệt thiết bị bạn kiểm soát. Mỗi thiết bị được duyệt có đầy đủ quyền quản trị trong game.
3. Khi bước **Update the approved device** thành công, trở lại đúng trình duyệt và bấm **Kiểm tra quyền**. Nếu thiết bị đã được duyệt mà vẫn bị từ chối, kiểm tra đồng hồ hệ thống và hồ sơ trình duyệt.
4. Lưu mã công khai để thu hồi quyền. Khi mất máy hoặc xóa dữ liệu trình duyệt, dùng **revoke** với mã cũ trong cùng workflow. Mục **Thiết bị** trên một máy đã duyệt cũng liệt kê mã. Duyệt lại từ đầu nếu trình duyệt tạo khóa mới.

**Con số** chứa khoảng 1.950 số của game: thời gian, giá, điểm, mốc mở khóa, phần thưởng, tỉ lệ và sức mạnh. Gõ tên vào ô tìm (có hoặc không dấu) hoặc chọn một đảo. Thời gian nhập bằng giây, phút, giờ hoặc ngày. Bấm **Gốc** dưới một số để trả về số gốc, hoặc dùng **Đổi cả cột một lần** để nhân cả một cột. Người đang mở game nhận số mới sau lần lưu kế tiếp, không cần phát hành bản mới. Máy chủ kiểm tra theo đúng các số này.

**Tổng quan**, **Con số**, **Lời chào**, **Mục chơi** và **Quần áo** cùng dùng một bản nháp. Bấm **Xuất bản** để áp dụng. Chữ, giá quần áo và mục đóng có hiệu lực từ lần mở game online tiếp theo. Có thể thay đổi đăng ký, lời chào, nút đăng nhập và đăng ký, thông báo sảnh, màu sảnh, tên trên menu, lối vào 12 mục và giá vàng của trang phục cùng phụ kiện tay bếp. Nhãn menu không đổi tên trong mọi màn hình con. Tạm đóng một mục sẽ khóa lối vào trên giao diện mới, các trận đang chạy vẫn tiếp tục. Thông báo hiện một lần trên mỗi trình duyệt khi vào sảnh thông thường, ưu tiên hướng dẫn và lời mời trước. Cấu hình không thay đổi bản chơi cục bộ, mã nguồn, mô hình 3D hoặc tệp APK.

Trước khi xuất bản, kiểm tra từng thay đổi trong hộp xác nhận, gồm giá cũ và giá mới. Trong **Quần áo**, bật **Chỉ giá đã đổi** để rà lại giá riêng và bấm mũi tên cạnh một món để dùng giá gốc. Nếu có thiết bị khác vừa xuất bản, trang quản trị ghép các mục đã sửa với bản mới nhất, hỏi lại khi sửa trùng mục và giữ kết quả ở dạng nháp. Bấm **Xuất bản** lần nữa sau khi kiểm tra. Bản nháp chỉ ở trong trang đang mở.

**Người chơi** cho phép tìm tên hiển thị có hoặc không dấu, hoặc nhập đầy đủ tên đăng nhập. Lọc **Đã khóa** để tìm tài khoản cần mở lại. Số **Tổng hồ sơ** tính tất cả hồ sơ đã lưu, kể cả tài khoản đã khóa. Có thể đổi tên hiển thị, điều chỉnh vàng, kim cương, XP, nhiệm vụ và tài nguyên map và pet đã khởi tạo, tặng đồ phù hợp hoặc khóa tài khoản. Khóa chặn đăng nhập và phiên lưu online, không buộc mọi phòng đang chạy ngắt kết nối ngay. Khi tặng đồ, tìm theo tên hoặc nhóm, chọn tối đa 30 món chưa có và bấm × để bỏ một món khỏi danh sách. Nên yêu cầu người chơi lưu và thoát trước. **Lưu hồ sơ** cần lý do, xác nhận và có hiệu lực ngay. Nếu có bản lưu mới hơn, mở lại hồ sơ rồi kiểm tra trước khi sửa. Không nhập thông tin nhạy cảm vào lý do.

**Lịch sử** ghi nhận thay đổi kèm thời gian và mã rút gọn của thiết bị. Có thể lọc cấu hình, thay đổi hồ sơ hoặc mở **Lịch sử** từ một hồ sơ để chỉ xem người đó. Chọn bản cấu hình trước để tạo bản nháp và xuất bản lại. Khôi phục cấu hình không đảo ngược giao dịch hay thay đổi hồ sơ người chơi. Không cấp cho máy AI khóa thiết bị, mã khôi phục, token hoặc mật khẩu. GitHub có quyền phát hành mã nên chỉ cho người tin cậy sửa nhánh chính và workflow.

## Kết nối Cloudflare với GitHub một lần

Trang [Đảo Bí Ẩn](https://biti1903.github.io/dao-bi-an/) nằm trong thư mục `dao-bi-an/` của kho `BiTi1903/BiTi1903.github.io`. Trang này tải trực tiếp `launch.js` từ bản phát hành của game. Mỗi lần chạy `build:github`, giao diện và các đường dẫn CSS, JavaScript cùng phiên bản được đóng gói lại tự động. Đồng bộ `dist/github/dao-bi-an/` sang kho website khi thay đổi trang khởi động, bộ nhớ đệm hoặc bản cài Android. Giữ nguyên đường dẫn tài nguyên `/game-3-anh-em/` cho ứng dụng Android.

Trang chính và ứng dụng Android dùng GitHub Pages. Các API game và trang quản trị dùng Cloudflare Workers. D1 lưu tài khoản, tiến độ, quán, phòng chơi và điểm. Các lần đẩy mã sau vẫn dùng đúng D1 đó. Thu tiền ở bàn và cộng thưởng vào hồ sơ diễn ra trong cùng giao dịch. Nếu mất phản hồi, game có thể gửi lại cùng mã thao tác.

1. Mở [Workers & Pages](https://dash.cloudflare.com/) bằng tài khoản sở hữu tên miền workers.dev ghi trong [production.json](production.json). Giữ gói Free. Sao chép **Account ID** bên phải. Giữ nguyên Worker và D1 hiện tại khi đổi tài khoản AI.
2. Mở [API Tokens](https://dash.cloudflare.com/profile/api-tokens) → **Create Token**. Đặt tên `Chibi GitHub`. Chọn **Start from scratch → Start with an Account policy**. Tại **Include** chỉ chọn **Default account** của game. Bỏ dòng Exclude trống. Tìm và chọn hai quyền ghi **Workers Scripts** và **D1** (Edit hoặc Write). IP của GitHub Actions thay đổi. Tránh giới hạn token theo IP máy cá nhân. Xem lại rồi tạo token.
3. Mở [GitHub → Settings → Secrets and variables → Actions](https://github.com/BiTi1903/game-3-anh-em/settings/secrets/actions) → **New repository secret** hai lần. Đặt `CLOUDFLARE_ACCOUNT_ID` bằng Account ID và `CLOUDFLARE_API_TOKEN` bằng token vừa tạo. Giữ token ngoài mã nguồn, ảnh chụp và chat. Khi token bị thu hồi hoặc hết hạn, cập nhật secret tương ứng.
4. Vào [Chibi release](https://github.com/BiTi1903/game-3-anh-em/actions/workflows/release.yml) → **Run workflow → main → Run workflow** nếu đã thêm secrets sau lần push đầu. Đợi cả **check**, **backend**, **pages** xanh. [Settings → Pages](https://github.com/BiTi1903/game-3-anh-em/settings/pages) vẫn dùng **Deploy from a branch → gh-pages → / (root)**.
5. Mở game từ link ở đầu trang, tạo tài khoản mới, tạo phòng bếp, thoát rồi đăng nhập lại. Kiểm tra mã phòng và thử mở lại bếp. Người chơi cập nhật APK trực tuyến bằng cách đóng và mở lại ứng dụng.

### Đổi công cụ AI

Cấp quyền GitHub cho đúng kho và bắt đầu từ `main` mới nhất. Dùng Node.js 24, chạy `npm ci --ignore-scripts`, `npm run dev` rồi `npm run verify`. Máy thử dùng SQLite riêng trong `chibi-dev-d1.sqlite`. Chỉ cần push lên `main` hoặc hợp nhất pull request vào `main`. GitHub giữ quyền triển khai. Không cần đăng nhập Cloudflare trong từng AI.

Chỉ cho người tin cậy sửa workflow và ghi vào `main`. Có thể [yêu cầu duyệt pull request](https://github.com/BiTi1903/game-3-anh-em/settings/rules) trước khi gộp. Người thay đổi được quy trình phát hành có thể sử dụng các quyền của token.

## Chơi

* **Cài đặt → Chất lượng hình ảnh** có ba lựa chọn. **Tự động** dùng mức Thấp khi trình duyệt báo tối đa 4 luồng xử lý, tối đa 4 GB RAM, đang tiết kiệm dữ liệu hoặc phải dựng cảnh bằng CPU. Nếu sảnh bị chậm liên tục, game cũng hạ mức cho phiên đó. Chọn **Cao** để xem bề mặt vải và hiệu ứng đầy đủ hoặc **Thấp** để giảm chi tiết và độ phân giải. Cài đặt của mỗi thiết bị được lưu riêng.
* **Cài đặt → Tài nguyên trên máy** cho tải sẵn hình và model 3D, xem dung lượng, kiểm tra tệp lỗi và xóa. Bản cập nhật chỉ tải tệp đã đổi. Xóa tài nguyên không ảnh hưởng tài khoản hay tiến độ. Danh sách tệp do `scripts/pack-assets.mjs` ghi lúc build, thêm ảnh mới không cần khai báo.
* Trong **Thời trang**, chạm trái tim để đánh dấu món đồ hoặc set, rồi chọn bộ lọc **Yêu thích**. Bấm **So sánh** để xem lại bộ đang mặc. Trong **Nhiệm vụ**, chạm tiến độ để mở đúng trò.
* Ở sảnh, chọn **Tạo phòng**, mời bạn rồi chọn **Bắt đầu** để chọn trò. **Chơi ngay** mở danh sách trò theo nhóm. Khi chủ phòng tạo một phòng Caro hoặc bếp còn chỗ, người trong sảnh chung có thể bấm vào phòng đó.
* **Bom Hoa** có 6 bản đồ: Đảo Dừa, Hồ Băng, Rừng Trúc, Suối Kẹo, Núi Lửa và Vũ Trụ Tím, kích thước từ 15 × 13 đến 21 × 17. Mỗi lần mở sẽ tạo bố cục ngẫu nhiên. **Đảo vị trí** đổi bố cục, mọi người cùng chơi trên sân chủ phòng thấy trong ảnh xem trước. **Cách chơi** giải thích 10 vật phẩm và chướng ngại vật. Chọn bản đồ để đấu với 3 máy. Muốn chơi với bạn, tạo phòng ở sảnh, mời bạn rồi chủ phòng chọn bản đồ. Kéo bên trái hoặc nhấn WASD để di chuyển. Chạm nút bom hoặc nhấn Space. Tia nổ phá khóm hoa, kích hoạt bom khác và dừng ở tường. Mỗi người có 2 tim. Hết 150 giây, ai còn nhiều tim nhất thắng. Bằng điểm thì hòa. Trò này không tính hạng súng.
* Trong **Bạn bè**, chọn **Xin vào** rồi chờ chủ phòng chấp nhận. Có thể mời lại cùng người sau 5 giây.
* Trong **Chat** của phòng, bấm mic và cấp quyền để nói chuyện. Người cùng phòng cần bật thoại để nghe nhau. Có thể tắt mic để chỉ nghe hoặc bấm × để rời. Trên Android, dùng bản 3.5.0 và cho phép dùng mic khi đang sử dụng ứng dụng. Bản 3.2 không có quyền thu âm.
* Vào bếp, chạm **Góc 1** để chuyển sang góc nhìn thứ ba. Chạm biểu tượng mặt cười để tạo dáng. Trong **Thêm** có mã mời, trong **Xếp quán** có **+ Kệ trống**. Bấm **?** để xem gợi ý theo món đang cầm hoặc trở về lối đi. Nút máy ảnh lưu hình bếp không kèm giao diện. Trong **Xếp quán**, mũi tên chỉ mặt trước của thiết bị.
* **Người mới mở dần tính năng theo cấp nhân vật**, không theo ngày. Bắt đầu với Đảo Mây, Thời trang và Bom Hoa, rồi mỗi cấp mở một hoặc hai mục cho tới cấp 16. Dòng mục tiêu ở sảnh cho biết việc nên làm và mục sắp mở. Người chơi có hồ sơ từ trước giữ mọi tính năng. Bảng cấp nằm ở `ladder` trong `public/journey.js`.
* **EXP** đến từ thu hoạch, cho Pet và cá ăn, giao hàng, nhiệm vụ, mục tiêu và mọi trò chơi. Bấm tên nhân vật → **Cách nhận EXP và lên cấp** để xem từng nguồn. Mức EXP nằm trong `public/experience.js`.
* **Đảo Mây** có hướng dẫn lần đầu. Bấm **?** để xem lại. Trứng Bé Mochi miễn phí, ấp 48 giây rồi bấm **Đón pet**. Trong lúc chờ, chạm chậu trống rồi chọn giống để gieo. Chạm lại khi cây chín. Kéo ngang qua các chậu để gieo hoặc hái cùng lúc. Chạm chậu đang lớn để tưới riêng hoặc vuốt ngang từ một cây đang lớn để tưới hàng đó. Có 15 giống cây và 5 tầng. Mỗi tầng bắt đầu với 3 chậu. Vườn tính bằng **điểm vườn**. Mỗi giống cây trả một số điểm cố định cho mỗi chậu đã hái, từ 1 điểm (cà rốt) đến 90 điểm (quả phượng), dù người chơi đang có bao nhiêu điểm. Giúp một người bạn được 20 điểm, tối đa 10 bạn mỗi ngày. Bản lưu cũ được đổi sang thang điểm này một lần, thứ đã mở vẫn giữ. Mọi con số đều chỉnh được trong trang admin. Vườn lên cấp 2, 3, 4 khi đạt 10, 500, 7.500 điểm. Chạm tên tầng để dùng sao mở từng hàng, lần lượt lên 6, 9 và 12 chậu mỗi tầng, tối đa 60 chậu. Lần mở rộng đầu của tầng 1 đến 5 cần 10, 45, 400, 2.400 và 9.000 điểm vườn. Nút số hàng cạnh tên tầng chuyển giữa các hàng. Đổi kiểu chậu miễn phí, mỗi lần nâng cấp giảm 10% thời gian trồng cho lần gieo sau. Đạt 10, 80, 1.400 và 7.500 điểm vườn để mở từng tầng tiếp theo. **Tăng tốc** rút ngắn một việc bạn chọn, tối đa 10 lượt mỗi ngày. Kéo xuống để thấy tầng cao hơn, kéo lên để về tầng thấp hơn. Có thể bấm mũi tên để chọn tầng. Chạm số tầng để nhảy thẳng tới tầng muốn xem. Chạm tên tầng để xem đặc quyền. Chạm tầng khóa để xem điều kiện còn thiếu.
* **Thu nhanh** cần ít nhất 6 chậu chín có thể hái vào kho. Nếu thiếu chỗ, Thu nhanh ưu tiên những chậu có ít sản lượng hơn để hái trọn nhiều chậu nhất. Hái lẻ và vuốt hàng cũng giữ nguyên chậu nếu kho thiếu chỗ cho cả phần thưởng. Chạm **Xưởng** để mở kho. Kéo xuống để xem tầng cao hơn, kéo lên để về tầng thấp hơn.
* **Khay giống** hiện ngay tại bảng dụng cụ khi chạm chậu trống, vườn không bị che. Giống vừa chọn được giữ lại, chạm chậu trống khác để gieo tiếp, bấm **Xong** để cất. Giống có nhãn **Đơn cần** là món đơn đang mở còn thiếu.
* **Làm một chạm**: **Tưới hết** trong vườn, **Xay hết** trong Xưởng, **Nhận tất cả** trong Nhiệm vụ, **Cho cả đảo ăn** và **Giao việc** trên từng đảo Pet. Mỗi nút chỉ lặp lại đúng thao tác lẻ, cùng giá và cùng phần thưởng. Nông sản đang giữ cho đơn đã ghim không bị dùng.
* **Toàn màn hình** có ở vườn, bản đồ Đảo Pet và từng đảo. Bấm biểu tượng bốn góc để thu gọn giao diện, bấm lại để trở về. Trình duyệt hỗ trợ sẽ ẩn cả thanh địa chỉ.
* **Ghé thăm** ở sảnh cho phép xem vườn, Đảo Pet và bể cá của bạn. Trong các bản đồ, nút xanh mở chat sảnh. Khi có phòng, nút vàng mở riêng chat phòng.
* **Đồi Hoa Đào** giảm 20% thời gian trồng, **Rừng Lá Thu** thêm 1 phần ăn cho mỗi 30 phút cây lớn, **Suối Băng** thêm 1 sao nếu pet đã tưới, **Vườn Trăng** cho 2 nông sản khi kho đủ chỗ. Từ 80 điểm vườn, dùng sao nâng từng tầng một lần để thêm 1 phần ăn cho mỗi 30 phút cây lớn. Các thưởng phần ăn khi hái đều tính theo thời gian cây lớn, phần lẻ được cộng dồn. Khi mở Vườn Trăng, chạm tên tầng để gọi mưa làm chín cả vườn mỗi ngày một lần.
* **Xưởng** mở sau lần hái đầu tiên, cho phép xay nông sản lấy phần ăn ngay hoặc dùng 13 công thức nấu món. Cây ngắn ngày cần xay vài cây mới được 1 phần, ví dụ 3 cà rốt. Kho thức ăn chứa 100 phần, mỗi cấp kho thêm 25. Khi kho không đủ chỗ thì chưa xay hay đổi món được, và phần thưởng vượt mức không được giữ. Đạt 45 điểm vườn để mở máy ép. Ép 2 dâu rồi trộn với cà rốt lấy 5 phần ăn và 1 mật dâu. Lò chứa 3 món, có thể nâng lên 6. **Giao hàng** mở ở 3 điểm vườn và có 12 loại đơn luân phiên. Đơn thường thưởng thêm 6 vàng và khách ghé vườn đổi đơn mỗi 10 phút. Dùng sao từ đơn hàng và **Nhiệm vụ** để nâng kho, nâng lò và ấp trứng. Có 11 thành tựu và 4 nhiệm vụ hằng ngày làm mới lúc 0 giờ Việt Nam.
* **Giao hàng → Tàu mây** mở bốn tuyến khi đạt 10, 80, 1.400 và 7.500 điểm vườn. Chọn một tuyến, làm hai công đoạn theo thứ tự rồi bấm **Gửi hàng**. Mỗi công đoạn chỉ trừ nguyên liệu khi bắt đầu. Hàng vẫn chờ ở bến nếu bạn thoát giữa chừng. Ngoài vàng, XP và sao, tàu mang về ngọc cá. Từ tuyến thứ hai có thêm hạt hiếm.
* **Đảo Pet** có 32 loài trên 4 đảo 3D. Đồi Cỏ May mở sẵn. Các đảo sau mở khi có cư dân đầu tiên. Chạm đảo khóa để xem trứng. Chọn Pet trong danh sách rồi chạm bãi cỏ để gọi bé đến. Chạm vào Pet trên đảo không đổi lựa chọn. Chạm lại hình trong danh sách hoặc bấm × để đóng bảng. Chụm hai ngón hoặc cuộn chuột để thu phóng. Khi phóng to, kéo để di chuyển khung nhìn. Nút **3D** mở điều khiển thu phóng và chụp ảnh. Bấm số × để đặt lại. Trong **Xây đảo**, chọn loại công trình rồi chạm sơ đồ để chọn nơi xây, hoặc chọn ô ven bờ. Chạm ô có công trình để dời miễn phí hoặc nâng cấp. Pet rảnh có thể chơi đuổi bắt, nghỉ ở nhà và ghé thác nước. Chạm **Đảo cấp 1** khi đã có hai cư dân để nâng đảo. Đảo cấp 2 đến 5 tích lần lượt 1 đến 4 sao mỗi nửa giờ trong tối đa 6 giờ. Cấp 4 giảm 20% thời gian mỗi ca mới. Cấp 5 có thêm quà riêng. Tất cả đều phải ấp trứng, kể cả pet từng được mở ở phiên bản cũ. Nông sản, chậu cây, thức ăn, sao, kho và các món đang nấu được giữ lại. Xem điều kiện của từng trứng trong **Ấp trứng**. Chỉ trứng Huyền thoại và Thần thoại cần hai Pet bố mẹ đủ cấp, ấp xong vẫn giữ cả hai. Chọn **Đi cùng** để pet xuất hiện ở sảnh.
* **Chăm Pet** bằng nông sản vừa hái. Mỗi loài ăn một hoặc hai loại. Thỏ tuyết ăn cà rốt, Bé Mochi ăn cà rốt hoặc bí vàng. Chạm **Ăn** để dùng một nông sản, **Gieo** để tìm chậu hoặc trồng thêm. Pet chưa tới cấp 10 ăn lúc nào cũng được. Pet cấp 10 no 8, 12, 18 hoặc 24 giờ tùy nông sản, món no lâu cho nhiều thân thiết hơn. Phần ăn từ Xưởng vẫn dùng được cho cá và nâng bậc.
* **Hoạt động** cho phép giao việc hoặc chơi cùng bé. Có thể giao việc cho nhiều Pet trên cùng đảo. Mỗi bé nhận một việc, dùng một nông sản và có đồng hồ riêng. Ví dụ, Bé Mochi gom hạt trong khi Thỏ tuyết nhổ cà rốt. Chọn bé có đồng hồ vàng rồi bấm **Nhận quà**. Các bé khác tiếp tục làm việc. Khi đang làm việc hoặc thám hiểm, Pet phải nhận quà trước khi ăn hay chơi.
* **Sổ Pet** chỉ hiển thị Pet đã đón. Chọn ảnh hoặc tên Pet trong bảng chăm sóc để mở hồ sơ và xem thử ngoại hình, kỹ năng từng cấp. Pet cấp 3 tăng hiệu quả tưới, cấp 4 gieo đồng loạt, cấp 5 kiếm thêm hạt hiếm khi làm việc trên đảo, cấp 7 lấy thêm thức ăn, cấp 8 giúp nấu nhanh và cấp 10 tự gieo lại. Mở hồ sơ trợ thủ cấp 10 để bật hoặc tắt **Tự gieo**.
* Mỗi pet cấp 10 có thể **Thức tỉnh** một lần với 25 sao, 2 thanh long và 1 hướng dương. Pet thức tỉnh có hào quang đôi và cho thêm 2 phần ăn cho mỗi 30 phút cây lớn khi chăm vườn. Thử **Vuốt ve** hoặc **Chơi đùa** để nghe tiếng riêng của từng loài. Trong **Cài đặt → Âm thanh**, có thể chỉnh **Tiếng pet**, **Hiệu ứng** và **Nhạc nền** riêng.
* **Nhà pet** gồm Đồi Cỏ May, Đầm Vỏ Ốc, Nhà Lá Thu và Đài Sao. Chọn một pet phù hợp và dùng một nông sản để bắt đầu một lượt. Cấp pet khi bắt đầu quyết định thời gian và quà. **Thám hiểm** có ba tuyến mở ở cấp 2, 6 và 9. Quay lại nhận thưởng khi đồng hồ kết thúc. Các mốc thời gian dùng đồng hồ thiết bị, kể cả khi đóng game. Pet đang bận sẽ tạm giao việc chăm vườn cho Pet khác. Ấp thêm trứng vẫn giữ lựa chọn của bạn. Thám hiểm mang về hạt hiếm. Tuyến Biển mây còn giúp tăng cơ hội nở Pet ánh kim khi ghép đôi.
* Trong **Hồ sơ**, vuốt dọc để âu yếm, kéo ngang để xoay. Tắm, chải lông và chơi bóng tăng thân thiết. Mỗi 50 điểm cho thêm 1 phần ăn khi làm việc. Mỗi ca nhận tối đa 8, 10, 15 hoặc 24 phần ăn tùy đảo. Chọn **Xây đảo** để dùng ngọc xây nhà, thác, hang hoặc đèn. Ba cấp đảo đầu lần lượt có 4, 8 và 12 vị trí. Chạm công trình đã xây và chọn ô trống để di chuyển miễn phí.
* Khi chơi trực tuyến, vào **Ghé thăm** ở sảnh để nhận quà và thăm bạn trong danh sách gần đây. Mỗi ngày có thể tưới giúp hoặc tặng 2 phần ăn cho mỗi bạn. Nước tưới giảm 25% thời gian còn lại của một chậu hoặc dùng cho lần gieo sau. Hộp quà giữ thư hôm nay và hôm qua theo giờ Việt Nam.
* **Cửa hàng → Set** có 46 bộ cho mỗi nhân vật. Mỗi bộ có nền theo chủ đề, gồm 14 nền đặc trưng. Sáu bộ Hào Quang phát sáng toàn thân khi mặc đồng bộ áo, quần hoặc váy, giày, phụ kiện lưng và đội đầu. Có thể đổi tóc và mặt riêng. Màu tóc, áo, quần, váy, giày và viền đi cùng từng món. Các bộ trùng kiểu đã bỏ được gỡ khỏi tủ đồ mà không hoàn vàng. Mua cả bộ sẽ mặc 6 món và chỉ trừ vàng cho các món còn thiếu. Có thể mua lẻ và phối lại từng món trong **Thời trang**. **Xem mẫu nam** hoặc **Xem mẫu nữ** cho phép thử trên mẫu khác giới. Khi trở lại, nhân vật của bạn giữ nguyên bộ đang phối. Chỉ mua, lưu và mặc đồ dành cho nhân vật của mình.

* Đăng ký bằng tên tài khoản và mật khẩu 6 chữ số. Tài khoản máy chủ cũ không được nhập lại. Không chia sẻ mật khẩu hoặc mã cá nhân.
* Nhân vật nam và nữ có chung tỉ lệ cơ bản. Kích thước tăng theo cấp nhân vật. Các lựa chọn vóc dáng cũ trong hồ sơ và bộ yêu thích được đưa về mặc định. Vào **Cửa hàng** để thử và mua đồ hiệu ứng bằng vàng.
* Khi vào phòng, chat mặc định gửi trong phòng. Chọn Sảnh để nhắn cho mọi người. Chạm hình gà bên cạnh ô nhập để gửi sticker. Bốn biểu cảm cơ bản có sẵn. Mỗi sticker động vật mới có mốc mở riêng, dùng chung cho chat và **Ảnh nhóm**. Lời mời có nút **Vào phòng** và **Bỏ qua**.
* Đấu súng Pixel có 4 bản đồ: Đảo Bí Ẩn, Vườn Đào, Băng Trôi và Đêm Sao. Đạn nảy một lần khi chạm tường hoặc biên. Chạm để bắn 2 sát thương, giữ tối đa 2 giây rồi thả để bắn đạn nổ tới 6 sát thương. Dùng WASD hoặc kéo ở ⅓ màn hình bên trái để đi. Vuốt ngang, dọc bên phải để ngắm ở góc nhìn thứ nhất. Trên PC, rê chuột để ngắm, Esc thả chuột. Chạm nút đỏ, nhấp trái hoặc nhấn cách để bắn. Súng tự nạp khi hết đạn. Trên PC, nhấn R để nạp sớm hoặc Shift để tăng tốc. Cảnh báo đỏ chỉ hướng bị bắn. Đua mê cung có đấm (F), tàng hình 5 giây (Q) và sơn chữ (G).
* **Bếp** có **Làm tự do** và **Mở quán**. Tạo phòng hoặc vào lại mã bắt đầu bằng B. Một quán online có tối đa bốn người, tự lưu độc lập với sảnh đấu. Mã bếp ngoại tuyến chỉ dùng được trên máy. Ai biết mã bếp đều có thể vào và thay đổi bố trí.
* Kéo để nhìn hoặc dùng các phím mũi tên. Chạm vào chỗ muốn đặt, nhấn E để dùng tâm ngắm. Chọn nguyên liệu, chạm để rót hết hoặc giữ Rót để đong. Chạm vết đổ để lau. Đổi vị trí nguyên liệu trên kệ hoặc xếp quán trên lưới 9×8. Đổi góc nhìn bằng **Góc 1 / Góc 3**.
* Khi phục vụ, món sai kiểu hoặc kích cỡ nhận tối đa 4 sao. Món thiếu nguyên liệu, pizza sống hoặc cháy nhận tối đa 2 sao và không có tiền thưởng.
* Mở đơn hoặc **Sổ món**, chọn **Chuẩn bị** để ghim công thức và chọn đúng loại ly hoặc đế bánh. Khi cầm món, chạm kệ để xem riêng nguyên liệu trên kệ đó hoặc bấm **Nguyên liệu** để xem tất cả. Bánh pizza chín ở mức 75–125%. Đơn thiếu nguyên liệu, pizza sống hoặc cháy không được trả vàng hay tính chuỗi. Có thể đặt món lên bàn để tự rót và trang trí. Bếp có sẵn trà đã ủ, bột đã ủ và cốt bánh đã nướng. Chọn **Dụng cụ** để khuấy, đóng nắp, nướng, cắt hoặc lưu món. Trong quán, xem đơn trên đầu khách, mang món tới gần bàn và chạm vào khách. Khách ăn xong mới để lại đánh giá và vàng nếu đạt yêu cầu.
* Trong **Thời trang → Set**, thử bộ hoàn chỉnh hoặc mở **Bộ đã lưu**. Bấm **Mua Set** để xem đúng bộ trong Cửa hàng. Phần đã sở hữu được trừ khỏi giá. Khi sở hữu đủ, có thể mặc ngay trong Thời trang.
* Chọn **Chụp riêng** hoặc **Ảnh nhóm** để cầm ly, bánh kem hoặc pizza đã làm, đổi dáng và bật hoặc tắt tên trên ảnh. Trong Chụp riêng, kéo để xoay góc máy 3D, dùng thanh thu phóng và bấm **Giữ dáng** nếu cần. Chọn **Chụp ảnh** rồi tải PNG 1800 × 2250 hoặc chụp lại.
* **Tiến lên miền Nam** có chế độ chơi với ba máy và bàn PvP riêng cho 2–4 người. Gửi mã bàn 6 ký tự cho bạn. Chủ bàn chia bài. Hết 30 giây, máy tự bỏ lượt hoặc đánh lá nhỏ nhất khi mở vòng. Rời bàn sẽ kết thúc ván. Không có cược.
* **Bida** có hai cách chơi. Chọn bàn 8 hoặc 6 lỗ, bấm **Tạo bàn PvP** rồi chạm mã 6 ký tự để sao chép. Bạn của bạn nhập mã rồi bấm **Vào bàn**. Khi hết ván, cả hai có thể chọn chơi lại. Chọn **Hai người chung máy** để thay phiên trên một thiết bị. Kéo lùi rồi thả để đánh. Đưa hết bi của nhóm mình vào lỗ trước khi đánh bi số 8.
* **Đảo San Hô** mở trực tiếp từ sảnh. Xoay ngang điện thoại để ngắm bể rộng hơn, chụm hoặc mở hai ngón để thu phóng. Bể cá giữ góc nhìn cố định. Chạm vào cá để chọn riêng, chạm lần nữa để bỏ chọn. Bật **Cho ăn** rồi chạm nước để thả từng viên, chỉ trừ phần ăn khi cá bắt kịp. Khi đang cho ăn, chọn một trong bốn món: **Cám viên** no 8 giờ (1 cám), **Rau vườn** no 12 giờ (2 phần ăn), **Bánh tảo** no 18 giờ (5 phần ăn), **Tiệc biển** no 24 giờ (10 phần ăn). Món no lâu giúp cá lớn và thân thiết nhanh hơn. **Cửa hàng** có cá cảnh, đồ trang trí, nâng bể và **Bán cá**. Cá mua về được thả từ trên mặt nước xuống. Giá bán tăng theo cấp, bậc tiến hóa và ánh kim, cao nhất khoảng nửa giá mua cộng thưởng. Bể luôn giữ lại ít nhất một cá. Vuốt qua vùng đục ngay trên bể để lau. Bấm **⛶** để ẩn các nút. Bữa đầu của cá mới chơi tạo một vệt hướng dẫn. Sau đó cứ 3 phần cá ăn mới tích 1 đơn vị bẩn. Bể chứa được 5, 10, 15 hoặc 20 đơn vị tùy cấp. Lau hết các vệt mới tính một lần cho nhiệm vụ. Trong **Đàn cá**, bạn có thể chuyển tối đa 20 cá sang bể phụ và giữ nguyên cấp, hoa văn và bậc tiến hóa. Nuôi nhiều cá cùng loài, ghép hai con từ cấp 2 và lặn tìm vỏ ốc. Có 30 loài, 4 cấp bể, tối đa 20 cá. Dùng ngọc mua cá, nâng bể, trang trí và xây Đảo Pet. Chạm **Cám** để mua 5 phần bằng 10 ngọc hoặc nhận thưởng nhiệm vụ. Bể hồi 1 viên sau mỗi 20 phút, tối đa 5, 10, 15 hoặc 20 phần theo cấp bể. Cám mua và nhận thưởng được giữ riêng. Rau, bánh và tiệc dùng phần ăn từ Đảo Mây và cho thêm 2 ngọc. Cá ăn lại được sau một phần tư thời gian no, riêng cá cấp 1 sau 5 phút. Từ bữa thứ hai, giữ sức khỏe từ 70%, vui từ 50% và đợi đói ít nhất 20% để kiếm thêm 2 ngọc. Cá hòa đồng còn được thêm 1 ngọc khi có bạn cùng loài trong bể.
* **Ngọc tích lũy** nằm trong **Cám**. Cá tạo ngọc suốt thời gian no, từ 8 đến 24 giờ tùy món, khi bể sạch từ 70%. Cá cấp 1 phổ biến tạo 3 ngọc/giờ. Cá càng cao cấp, quý hiếm, tiến hóa hoặc có ánh kim càng tạo nhiều, tối đa 21 ngọc/giờ mỗi con. Vỏ trai giữ tối đa 720, 1.200, 2.400, 4.000 hoặc 6.000 ngọc chờ nhận theo cấp bể. Khi ngọc tích được từ 90% sức chứa, bể nhắc nhận ngọc. Hết thời gian no, cá yếu dần. Sảnh ưu tiên hiện thời gian còn lại của con sắp đói lả nhất, kể cả khi có trứng nở. Thêm 42 giờ nữa, cá đói lả nhưng không mất. Cho ăn một bữa là cá khỏe lại. Bể phụ và chuyến lặn tạm dừng cả thu nhập và thời gian đói.
* **Thư viện cá → Lai tạo** ưu tiên cặp đủ cấp có độ thân thiết cao nhất cho loài đang xem. Cá con có thể thừa hưởng hoa văn hoặc sinh hoa văn mới. Lần lặn đầu ở mỗi vùng mở một cảnh trong **Trang trí**. Cho cá ăn tại vùng ưa thích để thêm 1 điểm thân thiết mỗi bữa. Khảo sát đủ số lượt ở Rừng tảo, Rạn tím, Vực ánh trăng và Đền sao để nhận ngọc, lượt tưới và hạt hiếm trong **Lặn biển**. Lượt tưới tự dùng khi gieo và giảm 25% thời gian trồng.
* Chơi Caro trên cùng máy hoặc qua mạng. Chạm một lần để chọn, chạm lại chính ô đó để đánh. Với luật **Chặn 2 đầu**, một hàng từ 5 quân bị đối thủ chặn cả hai phía không được tính thắng. Mép bàn không tính là quân chặn.

## Phòng thời gian thực

Bếp gửi chuyển động và thông báo thay đổi qua WebSocket. Khi kênh này gián đoạn, máy chuyển sang đồng bộ HTTP. Thao tác với món, chỗ ngồi, thanh toán và lưu tiến độ vẫn do máy chủ xác thực qua HTTP.

Bom Hoa dùng chung kết nối ArenaLive và đường dự phòng HTTP của đấu súng. Chủ phòng mô phỏng trận, mỗi người gửi thao tác. Khi mất WebSocket, mức dùng Workers và D1 có thể tăng. RoomVoice là Durable Object riêng, kiểm tra tư cách thành viên phòng và chuyển tiếp âm thanh mono 16 kHz qua WebSocket bảo mật. Máy chủ không lưu bản ghi âm. Mỗi người đang nói gửi khoảng 16 KB/giây trước chi phí giao thức. Lưu lượng tăng theo số người nghe. Đây không phải cuộc gọi mã hóa đầu cuối. Theo dõi giới hạn Workers, Durable Objects và D1 trong Cloudflare khi tăng số phòng.

## Chạy web và máy chủ

Trên máy riêng, có thể chọn **Nhớ đăng nhập · 7 ngày**. Mỗi lần vào game, máy chủ kiểm tra phiên và tải bản lưu mới. Mở **Tài khoản → Đăng xuất** để xóa phiên đã nhớ. Game không lưu mật khẩu 6 số.

Mở http://localhost:3000 để tạo tài khoản thử hoặc chọn chơi trên máy. Bản web sử dụng bộ nhớ cục bộ riêng khi mở `/?may=1`.

Dùng hai tài khoản khác nhau để thử chơi chung. Cơ sở dữ liệu SQLite của máy thử nằm ngoài Git. **Xếp hạng** có hai phần: **BXH Game** và **BXH Đảo**. Trong **BXH Game**, **Tổng PvP** cộng điểm từ Bida, Caro, Bom Hoa, Đấu súng Pixel và Đua mê cung trực tuyến. Thắng được 3 điểm, hòa 1 điểm, thua 0 điểm. Bằng điểm xét số trận thắng. Chơi chung máy không tính vào bảng này. Tìm màu và Mê cung (Ải) xếp theo số ải rồi thời gian. Vườn Hộ Vệ xếp theo số đợt trụ được ở Vườn vô tận rồi thời gian. **BXH Đảo** xếp Đảo Mây theo điểm vườn rồi số đơn đã giao, Đảo Pet theo số Pet rồi tổng cấp, Đảo San Hô theo số loài cá đã gặp rồi cấp bể. Mỗi bảng hiển thị hạng cá nhân và nút **Xem thêm** để tải tiếp 20 người. Tài khoản, vàng và XP dùng cho nhóm bạn. Số dư và kết quả một số trò vẫn phụ thuộc dữ liệu từ thiết bị.

## Vận hành trên gói Free

Khi đấu súng, các máy trao đổi chuyển động qua WebSocket của [Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/) trên gói Free. Mỗi phòng dùng một đối tượng tạm thời. Khi có máy mất kết nối, các máy còn lại tự quay về API phòng. Điểm cuối trận và bản lưu vẫn nằm trong D1. Kiểm tra cả hạn mức Durable Objects khi theo dõi số trận.

[Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) giới hạn 100.000 yêu cầu mỗi ngày. [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) có hạn mức 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày. Giao dịch, chỉ mục và đồng bộ nhiều người đều tiêu tốn hạn mức. Khi đạt giới hạn, chơi online có thể tạm ngừng. Theo dõi Usage trong Cloudflare, đặc biệt khi chơi đấu súng liên tục.

- `npm run verify` ở máy và trên GitHub Actions giới hạn 50 mục. Gồm 40 bài logic (`npm test`), 6 bài giao diện Chromium (`npm run test:ui`), ESLint, dựng web, dựng GitHub Pages và đóng gói thử Worker.
- Khi thêm bài vào nhóm phát hành, thay một bài cùng nhóm để giữ giới hạn. Bộ mở rộng vẫn có thể chạy riêng bằng `npm run test:all` hoặc `npm run test:ui:all`. Hai lệnh này không thuộc quy trình phát hành.
- Đặt `CHROME_BIN` khi trình duyệt nằm ở đường dẫn khác. Bài kiểm tra dùng bản Pages cục bộ ở cả chiều ngang và dọc. Thử D1 trên máy bằng `npx wrangler dev --local`. Không có bước tự nâng cấp trả phí.
- `wrangler.json` và `production.json` phải khớp. Workflow kiểm tra dấu nhận diện D1 ở `gh-pages/chibi-storage.json` và chạy các migration chưa áp dụng trong `drizzle/`. Không sửa migration đã chạy.
- Thiếu secret, sai D1, không truy cập được Worker hoặc sai phiên bản API sẽ chặn phát hành web. Sửa nguyên nhân rồi chạy lại workflow. Không tự tạo kho khác.
- Bản đang chạy chỉ dùng Cloudflare cho dữ liệu trực tuyến. Tên Worker và D1 vẫn giữ nguyên khi đổi địa chỉ GitHub Pages. Quy trình phát hành dừng nếu mất tệp nhận diện D1.

## Android

Dùng JDK 17 trở lên, Android SDK Platform 35, Build Tools 35.0.0. Đặt `ANDROID_HOME`, `ANH3_KEYSTORE` (đường dẫn tuyệt đối đến PKCS12, alias anh3) và `ANH3_STORE_PASS` ở môi trường build riêng. Không lưu chúng trong kho. Lệnh sau tạo APK ngoại tuyến, đóng gói trực tiếp thư mục game và không yêu cầu quyền Internet.

```sh
ANH3_HOST=appassets.androidplatform.net APK_OUT="$PWD/android/build/local.apk" bash android/build.sh
```

Bản 3.5.0 dùng gói `vn.biti1903.daobian`. Giữ khóa ký của gói này để cập nhật các phiên bản sau. Trình build kiểm tra chữ ký, mã gói, phiên bản, quyền mic và đường dẫn trước khi ghi `public/dao-bi-an-3.5.0.apk`. Mở game và mời bạn đều dùng `https://biti1903.github.io/dao-bi-an/`.

```sh
ANH3_VARIANT=island ANH3_HOST=biti1903.github.io ANH3_PATH=/dao-bi-an/ bash android/build.sh
```

Bản 3.4.0 đã cài vẫn mở đường dẫn nội bộ cũ. WebView dùng tính năng chia sẻ của trình duyệt hoặc sao chép link công khai để tránh trình chia sẻ cũ tự ghép lại địa chỉ. Bản 3.5.0 mở bảng chia sẻ Android. Các gói cũ `vn.game3anhem.mic` và `vn.game3anhem.game` chỉ cập nhật trực tiếp bằng khóa riêng tương ứng. Kho giữ các tệp `anh-3.apk`, `3 Anh Em.apk`, 3.4.0 và 3.5.0 đã xác minh. Các tệp 3.3, 3.3.1, 3.3.2 đã xóa khỏi kho ngày 23/12/2026, ứng dụng đã cài không bị ảnh hưởng.

## GitHub

Nhánh chính là `main`. Để tự push sau mỗi commit đã qua kiểm tra trên bản clone của mình, chạy `npm run autopush` một lần trong clone đó. Hook chỉ áp dụng cho nhánh chính của kho này và dừng khi có lỗi. Để tắt, chạy `git config --local --unset core.hooksPath`. Nếu đã cài hook riêng, kết hợp thủ công để giữ cấu hình cũ.

## Đồ họa và tài liệu

Mô hình 3D của nhân vật, pet và trang phục, bối cảnh pixel và âm thanh được tạo trong mã nguồn. Hình nền đảo nổi, các nhà pet, biểu tượng, nông sản và họa tiết vải được tạo bằng công cụ vẽ AI, đóng gói dạng WebP trong `public/art`. Giữ giấy phép Three.js và phông chữ tại `public/three-LICENSE.txt` và `public/art/*LICENSE.txt`. Ý tưởng lưu trọn bộ và phối thử được tham khảo từ [Fashion Templates](https://www.guildwars2.com/en/news/coming-soon-fashion-templates/). [Tiny Battle](https://kenney-assets.itch.io/tiny-battle) là tài liệu tham khảo về pixel art. Không dùng sprite hoặc mã nguồn của hai trò chơi này.

Các công thức mô phỏng trong game được điều chỉnh từ [thực đơn Gong cha](https://www.gong-cha.com/usa/us-en), [Pizza 4P’s](https://pizza4ps.com/vn/menu/), [Good Food](https://www.bbcgoodfood.com/recipes/bubble-tea), [Ooni](https://ooni.com/blogs/recipes/margherita-pizza) và [Hungry Huy](https://www.hungryhuy.com/taro-milk-tea/). Lượng nước, thể tích topping và độ nướng được đơn giản hóa cho trò chơi.

## Tham khảo thiết kế

Các dự án công khai sau cung cấp ví dụ về cơ chế chơi và cách tổ chức mã. Đây là dự án của cộng đồng. Chưa xác minh được mã nguồn chính thức của các trò thương mại được nhắc đến. Bản cập nhật dùng mô hình, tranh và mã riêng của Đảo Bí Ẩn.

* [Đảo Rồng](https://github.com/Dragon9468/Mod-Dao-Rong) mô tả các giai đoạn tiến hóa và [điều kiện mở đảo](https://github.com/Dragon9468/Mod-Dao-Rong/blob/main/js/islands_data.js). [Dragon City](https://github.com/escalopa/dragon-city/blob/main/scripts/ui/breeding_panel.gd) minh họa cách chọn bố mẹ, theo dõi trứng và [quản lý nơi ở](https://github.com/escalopa/dragon-city/blob/main/scripts/ui/habitat_panel.gd).
* [Khu vườn trên mây](https://github.com/thienminhkl/kvtm-game/blob/main/src/lib/game/store.ts) minh họa cách chia tầng vườn, lưu trạng thái cây và [hướng dẫn lần đầu](https://github.com/thienminhkl/kvtm-game/blob/main/src/components/game/Tutorial.tsx). [Farming](https://github.com/Qwekem482/Farming/tree/main/Assets/Scripts) có ví dụ về dây chuyền sản xuất và [đơn hàng](https://github.com/Qwekem482/Farming/blob/main/Assets/Scripts/Order/OrderSystem.cs) kiểu Hay Day.
* [Live Portrait Maker](https://github.com/zephyo/Live-Portrait-Maker/blob/master/Scripts/DressManager.cs) và [MakeHuman](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/plugins/3_libraries_clothes_chooser.py) minh họa cách quản lý lớp trang phục và vùng bị che khi thay đồ.


### Hành trình qua ba khu

* Ở **Đảo Mây**, vào **Xưởng** để làm bánh mì và mứt dâu. Cất hai món rồi vào **Giao hàng** để đổi lấy sao và ngọc. Món trong kho cũng có thể đổi thành phần ăn. Từ tầng ba, xem mục tiêu của tầng trong **Hành trình**.
* Ở **Đảo Pet**, thu mảnh sau khi Pet làm việc. Dùng 5 mảnh hoặc 1 cổ vật để mở Ánh kim. Trong **Xây đảo**, chọn công trình rồi cất và đặt lại khi cần, giữ nguyên cấp đã mua.
* Dùng ngọc kiếm được từ **Đảo San Hô** để xây công trình. Khi khảo sát xong một vùng biển, nhận thưởng để mang lượt tưới và hạt giống về vườn.

### Thư viện và nâng cấp

* Trong **Đảo San Hô → Thư viện**, chạm hình để xem tên, độ hiếm, môi trường, giá và cặp bố mẹ nếu có. Chọn số cá để mở đúng cá thể trong **Đàn cá**. Cấp tăng theo bữa ăn. Các bậc Vây lụa, Vảy ngọc và Vương miện cần cấp 2, 4 và 6, cùng 6, 18 và 36 điểm thân thiết. Ba bậc này tăng ngọc khi ăn và giảm thời gian lặn. Bậc cuối **Thức tỉnh** cần cấp 6 và 65 thân thiết. Kỹ năng từng loài, chi phí ngọc và vỏ ốc hiện trong sổ cá. Trong **Trang trí**, chọn một trong ba hàng, rồi chạm vào bể để đặt. Mỗi vật có thể nâng đến cấp 3.
* Mở **Đảo Pet → Sổ Pet** để xem ngoại hình, điều kiện ấp, món khoái khẩu và kỹ năng. Ba bậc đầu gồm Đồng hành, Hộ vệ và Huyền thoại cần Pet rảnh ở cấp 3, 7 và 10, với 10, 20 và 30 điểm thân thiết. Từ Huyền thoại cần thức tỉnh. Bậc **Thần thoại** cần 75 điểm thân thiết, 60 sao, 80 phần ăn và thử thách riêng. Mở **Sổ Pet → Nâng bậc** để xem tiến độ. Rồng sương giúp gieo nhanh, Thiên Vân mang thêm hạt hiếm, Hỏa Ngọc kiếm thêm sao và Hải Long mang ngọc về bể cá.
* Trong **Đảo San Hô → Đàn cá**, mở thẻ Pet để đổi trợ thủ chung với vườn. Pet đang bận sẽ trở lại sau khi bạn nhận quà. Từ bậc Đồng hành, trợ thủ tăng 1 điểm thân thiết mỗi bữa và tặng thưởng riêng cho loài cá phù hợp. Bậc Thần thoại cho thêm quà khi hái giống cây Pet thích.
* Mở **Cây trồng** để xem và nâng riêng từng giống bằng nông sản và sao. Mỗi bậc giảm thêm 8% thời gian từ vụ gieo tiếp theo. Bậc Trĩu quả cho thêm thức ăn, Bội thu cho thêm nông sản nếu kho còn chỗ.
* Mở **Xưởng → Công trình** để tìm tầng mây, chậu, kho, lò bánh, máy ép và đảo. Máy ép cấp 3 cho 2 nước cốt trong 25 giây. Trong **Xây đảo**, chạm vào ô đã xây để nâng cấp bằng ngọc cá hoặc dời công trình. Nhà riêng chỉ thưởng cho chủ nhà, các công trình khác hỗ trợ mọi Pet làm việc trên đảo đó.

### Tạo lại mô hình bằng Blender

Bản này dùng Blender 5.3.1. Mở [cảnh đảo dấu hỏi](art-source/loading-island.blend) để sửa trực tiếp. Game chỉ tải ảnh WebP trong `public/art`. Nếu dựng lại bằng mã, chạy lệnh đầu tiên từ thư mục gốc. Có thể đặt biến `BLEND_OUT` để lưu thêm tệp cảnh mới.

```sh
blender -b --factory-startup -P scripts/loading_island.py
blender -b --factory-startup -P scripts/sculpt.py
blender -b --factory-startup -P scripts/reef.py
blender -b --factory-startup -P scripts/archipelago.py
blender -b --factory-startup -P scripts/planters.py
```

Lệnh thứ ba dựng ảnh WebP của bốn đảo, năm tầng vườn và 15 nông sản trong `public/art`. Có thể chạy riêng với `python scripts/archipelago.py` và `bpy==5.3.1`.

Lệnh thứ tư dựng chậu gốm theo tầng. Mỗi tệp `planters-N.webp` có bốn cột hoa văn và bốn hàng cấp độ. Để xuất riêng tầng đầu, dùng `TERRACE=0 python scripts/planters.py` với `bpy==5.3.1`. Sau khi đổi mô hình cá, chạy `node scripts/fish-atlas.mjs` để cập nhật ảnh thư viện. Có thể đặt `CHROME_BIN` tới tệp thực thi Chromium.

Mười lăm Pet ngũ sắc nằm trong `public/pet-prism.js` và `public/pet-titans.js` (rồng, phượng băng, khủng long), chín cá ngũ sắc nằm trong `public/reef-prism.js`, ánh sáng chung nằm trong `public/pet-aura.js`. Chạy `node scripts/portrait-atlas.mjs` sau khi đổi hình hoặc thứ tự Pet để cập nhật ảnh thu nhỏ 7 × 7. Luôn giữ ID của những loài đã phát hành.

Nếu đã cài mô-đun Python `bpy==5.3.1`, có thể dùng `python scripts/sculpt.py` và `python scripts/reef.py`. Hai lệnh xuất lần lượt `public/sculpt-data.js` và `public/reef-data.js`. Các chi tiết tóc, trang phục, Pet, rồng và cây được định nghĩa trong `scripts/sky_studio.py`. Các mẫu mới có hai mức chi tiết. Trình duyệt chỉ giải mã các mẫu đang dùng và gắn xương chuyển động khi vào bể. Mã xuất lưới dùng chung với nhân vật nằm trong `scripts/blender_mesh.py`.
