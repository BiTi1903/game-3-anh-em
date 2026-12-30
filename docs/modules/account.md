# Tài khoản, lưu và đồng bộ

Phiên đăng nhập, tự lưu lên máy chủ, trộn khi hai máy cùng chơi và kiểm tra gian lận.

Đối chiếu tới commit `98d22e3`.

## Luồng lưu
1. Màn nào cũng gọi `save()`. `playerCloud` trong `profile.js` ghi ngay vào `localStorage`, rồi gửi sau khoảng 0,3 giây.
2. Bản gửi có `rev` (phiên bản đang có), `data` (cả hồ sơ), `steps` (nhật ký thao tác ba đảo) và `config` (bản Con số đang dùng). Quá 24 thao tác thì chia lô. Máy đầy bộ nhớ thì `cache()` trả về sai, và chữ báo lỗi chỉ tắt khi thay đổi đã nằm trên máy hoặc trên máy chủ.
3. `worker/profiles.js` kiểm tra vàng, EXP, đồ bằng `validEconomy`, phát lại `steps` bằng `validWorld`, rồi ghi khi `rev` khớp.
4. Trả lời: 200 xong, 401 hết phiên, 409 máy khác đã lưu trước (tải bản mới và trộn bằng `save-merge.js`), 422 số không khớp (lấy bản máy chủ, giữ bản cũ để **thử lấy lại**).

## Ba điều phải giữ
- **Ba đảo được phát lại**: vườn, Pet, cá lưu theo từng thao tác qua `recordStep`. Máy chủ chạy lại bằng `farm.js` và `aquarium.js` rồi so từng chữ. Nếu trang cũ chơi theo luật cũ thì `rebaseWorld` lấy kết quả của máy chủ.
- **Các phần khác được kiểm tra theo tổng**: vàng tăng không quá EXP nhân tỉ lệ, EXP không quá trần theo thời gian, đồ mua phải trừ đúng giá. Mọi khoản tiền mới phải thêm vào `worker/economy.js`.
- **Trường mới của hồ sơ** phải có chỗ trong `save-merge.js`: `ledger` nếu dính tới tiền hay thưởng, `choices` nếu chỉ là lựa chọn. Cài đặt thì khai trong `settingFields` của `account-settings.js`.

## Khác
- Lệnh `inbox`, `mailBadge` và `readMail` ở `worker/profiles.js` chỉ dùng mã tài khoản lấy từ phiên hiện hành. Không nhận mã người đọc từ nội dung yêu cầu. Dữ liệu thư không tham gia trộn tiến độ.
- Tài khoản mới đăng nhập ở máy khác thì phiên cũ hết hạn, mỗi tài khoản một phiên. Máy cũ hiện cửa sổ `#signedOut` che cả game và chỉ có nút **Đăng nhập lại**, vì từ lúc đó `save()` không lưu gì nữa. Đừng thêm nút đóng.
- Hai tab cùng trình duyệt dùng chung phiên và bản lưu tạm, nên máy chủ không phân biệt được. `one-tab.js` giữ khóa `navigator.locks` theo mã hồ sơ: tab mở sau hiện `#otherTab` và nút **Chơi ở tab này**. Bấm thì tab đang chơi lưu xong, nhả khóa rồi tải lại. Vừa đăng nhập bằng mật khẩu thì chuyển luôn, không hỏi. Tab ngủ quá 5 giây không trả lời thì bị lấy khóa. Sau khi nhường (`moving&&expired`) không được ghi `localStorage` hay gọi `forget()`, vì chúng đã thuộc về tab mới. Trình duyệt không có Web Locks thì bỏ qua bước này.
- **Giữ đăng nhập 7 ngày** bật sẵn, cả khi vừa tạo tài khoản. Người chơi bỏ chọn thì máy nhớ lựa chọn đó ở `anh3.keepLogin.v1`.
- Mật khẩu 6 số, máy chủ chỉ giữ bản băm. Quên thì chủ game cấp mã ở trang admin.
- Thời gian trong game lấy từ `serverNow()`, không lấy `Date.now()`.
- Bếp, trận đấu và nạp tiền trả thưởng ngay trên máy chủ, trang nhận qua `battleReceipt` và `reconcile`.

## Kiểm thử
`node --test tests/progress.test.mjs tests/resilience.test.mjs tests/account-settings.test.mjs tests/clock.test.mjs`. Hai máy cùng tài khoản: xem `scripts/check-devices.mjs`. Hai tab: `npm run test:ui:tabs` sau khi build. Đừng thêm bài vào `check-release-ui.mjs`, `test-core.mjs` giữ đúng 12 bài ở đó và Chibi release sẽ dừng nếu lệch.

## Tệp

<!-- tệp -->
| Tệp | Việc | Xuất ra |
| --- | --- | --- |
| `functions/api/profile.js` | Bản Cloudflare Pages cũ của `/api/profile` |  |
| `public/account-settings.js` | Cài đặt đi theo tài khoản | `settingFields` `openSave` `packSave` `formerSettings` `noticeMark` |
| `public/activity.js` | Ghi từng thao tác đảo vào `_steps` và gửi theo lô | `recordStep` `drawFor` `batchSize` `progressSender` |
| `public/clock.js` | Giờ máy chủ cho mọi đồng hồ trong game | `serverNow` `followServer` `resetClock` `gameDate` `actionTime` |
| `public/known-friends.js` | Bạn đã ghé thăm | `bindFriends` `knownFriends` `rememberFriend` |
| `public/one-tab.js` | Mỗi trình duyệt chỉ một tab chơi một tài khoản, hỏi rồi chuyển tab | `beforeLeaving` `claimTab` |
| `public/recovery.js` | Đặt lại mật khẩu bằng mã | `openRecovery` |
| `public/remember.js` | Nhớ phiên đăng nhập bằng khóa của trình duyệt | `remembered` `forget` `remember` `recalled` |
| `public/save-merge.js` | Trộn ba phía khi hai máy cùng lưu | `mergePartial` `mergeProgress` `rescueCopies` |
| `worker/access.js` | Phiên đăng nhập, mật khẩu, mã đặt lại, giới hạn thử | `hashText` `siteKey` `mac` `issueSession` `renewSession` `sessionId` `allowAttempt` `resetLife` `newResetCode` `resetHash` `passwordDigest` `passwordMatches` |
| `worker/economy.js` | Kiểm tra vàng, EXP, đồ mua, nhà, Vườn Hộ Vệ | `xpAllowance` `validDay` `validEconomy` |
| `worker/names.js` | Tên hiển thị lấy từ bản lưu | `cleanName` `shownName` `nameSql` `nameOf` `namePattern` |
| `worker/profiles.js` | `/api/profile`: tạo, đăng nhập, lưu theo `rev`, chép dự phòng | `handleProfile` |
| `worker/world.js` | Phát lại `steps` của ba đảo và so với bản gửi lên | `validWorld` `rebaseWorld` `sameJournal` `resumeWorld` `checkpointWorld` |
| `scripts/check-devices.mjs` | Trình duyệt: hai máy cùng một tài khoản |  |
| `scripts/check-tabs.mjs` | Trình duyệt: hai tab cùng một tài khoản |  |
| `tests/account-settings.test.mjs` | Cài đặt theo tài khoản |  |
| `tests/firestore.test.mjs` | Kho lưu đời trước |  |
| `tests/fixtures/previous-storage.mjs` | Bộ nối kho lưu đời trước, chỉ cho test |  |
| `tests/password-reset.test.mjs` | Đặt lại mật khẩu |  |
| `tests/progress.test.mjs` ~400 | Lưu, trộn, phát lại |  |
| `tests/resilience.test.mjs` ~800 | Mất mạng, gửi lại, không trả thưởng hai lần |  |
| `tests/save-retry.test.mjs` | lưu lại khi máy đầy bộ nhớ hoặc mất mạng |  |
<!-- hết tệp -->

## Quyền riêng tư
Trang `public/privacy.html` có thể đọc trước khi đăng nhập. `profile.js` mở trang trong hộp thoại để giữ nguyên phiên và biểu mẫu. Địa chỉ sau khi xuất bản là https://biti1903.github.io/game-3-anh-em/privacy.html#xoa cho hướng dẫn yêu cầu xóa qua email. Cần rà soát nội dung khi thay đổi thời gian lưu, dịch vụ hoặc bật mua hàng.
