# Checklist phát hành Sổ Tay Lâm Sàng

## Chuẩn bị một commit phát hành

- [ ] Kiểm tra `git status`, diff và nhánh. Đối chiếu `APP_VERSION` của ứng dụng với `APP_VERSION` và `CACHE_NAME` của Service Worker.
- [ ] Sau lần sửa cuối của tài nguyên cache, chạy `node update-precache.js`. Chạy lại `node update-precache.js --check` và giữ manifest đã tạo trong cùng commit.
- [ ] Chạy `node blood-gas-tests.js`, `node calculation-tests.js`, `node protocol-tests.js` và `node clinical-tests.js`. Xem kết quả CI của đúng SHA nếu có.
- [ ] Đối chiếu HTML, engine, dữ liệu, manifest và icon với danh sách precache. Giữ `clinical:'unvalidated'` và dùng dữ liệu giả.
- [ ] Chạy [checklist iPhone](IPHONE-TEST-CHECKLIST.md). Ghi rõ các mục chưa thử.

## Máy chủ và nâng cấp

- [ ] Phát hành toàn bộ tài nguyên từ **một commit**, chuyển đích phục vụ trọn bộ nếu máy chủ cho phép. Giữ bản ổn định trước để quay lui.
- [ ] Xác minh URL gốc của scope và `index.html` trả cùng nội dung với MIME `text/html`. URL tài nguyên trong manifest trả 2xx trực tiếp, cùng origin, không redirect. JavaScript trả MIME JavaScript, manifest trả JSON hoặc manifest+json, ảnh trả PNG.
- [ ] So khớp SHA-256 theo manifest. Văn bản UTF‑8 được chuẩn hóa CRLF thành LF trước khi băm. Ảnh PNG được băm theo byte. Tắt sửa nội dung HTML/JS tự động trên máy chủ hoặc CDN.
- [ ] Mở hai cửa sổ bản cũ, kiểm tra bản mới chờ và không tải lại khi đang nhập. Đóng sau khi hoàn tất công việc, mở lại, xác nhận phiên bản, cache và tải lại khi ngoại tuyến.
- [ ] Kiểm tra cache thiếu: bấm **Phục hồi cache** khi online và kiểm tra kết quả trước khi tự tải lại. Xác nhận yêu thích, gần đây và tùy chọn vẫn còn.

## Khi phát hành lỗi hoặc cần quay lui

- Nếu cài mới thất bại, giữ bản đang hoạt động và kiểm tra đúng URL, MIME, redirect và hash. Khôi phục toàn bộ tài nguyên đúng cùng commit rồi thử cập nhật lại. Không xóa dữ liệu site hoặc cache toàn origin.
- Nếu máy chủ chỉ còn bản mới, bản cũ sẽ từ chối tải tài nguyên sai phiên bản. Hoàn tất công việc, đóng mọi cửa sổ ứng dụng rồi mở lại khi có mạng để kích hoạt bản mới. Nếu chưa cập nhật được, kiểm tra lại bản phát hành trên máy chủ.
- Nếu cần quay lui, đưa toàn bộ tài nguyên và Service Worker về commit ổn định trước đó bằng cơ chế triển khai của máy chủ. Kiểm tra lại MIME, hash, vòng đời cập nhật và ngoại tuyến. Dùng revert commit nếu cần chỉnh lịch sử dự án theo hướng tiến lên. Không force push hoặc dời tag đã phát hành.
- Cache kiểu cũ thiếu namespace theo scope cần được xác minh quyền sở hữu trước khi cân nhắc dọn thủ công. Ghi lại dung lượng và các bản còn được dùng.
