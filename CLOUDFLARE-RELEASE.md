# Chuẩn bị Cloudflare Workers cho v1.0.1

Chưa triển khai. Cấu hình Wrangler giữ tên `so-tay-bs-nhi`, `workers.dev` và tắt URL preview. Không khai báo tên miền bổ sung. Chạy `node update-precache.js --check` và `node build-worker-assets.cjs` để dựng `dist/` từ danh sách precache đã kiểm SHA-256. Worker phục vụ `/` từ `/index.html` không redirect, giữ `/index.html` tải trực tiếp để Service Worker xác minh cả hai. Không phục vụ test, tài liệu hoặc `private/`.

Cấu hình Cloudflare Access quản lý bên ngoài Wrangler và phải tiếp tục áp dụng **All traffic** trên đúng máy chủ, với chính sách email OTP đã thiết lập. Worker không tự cấp quyền dựa vào cookie hoặc header do client gửi. Trước và sau bản triển khai đã được duyệt, kiểm tra bằng hồ sơ trình duyệt sạch rằng `/`, `index.html`, `config.js`, `antimicrobial-tools.js`, manifest và `sw.js` đều đòi Access. Kiểm tra tài khoản cho phép và không cho phép. Xem lại Preview và Version URLs, không bật đường dẫn khác. Nếu có tài nguyên trả 200 cho phiên chưa xác thực, dừng nghiệm thu và khôi phục bản trước. [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Access trên workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

## Mục tiêu offline 30 ngày

Bản production hiện hành vẫn theo mô tả bên dưới. Nhánh thử nghiệm mới có cơ chế ký và xác minh giấy phép. Xem [OFFLINE-ACCESS.md](OFFLINE-ACCESS.md) để cấu hình và nghiệm thu trước khi phát hành.

Hiện tại service worker chỉ xác minh và lưu tài nguyên, không cấp hạn 30 ngày. Phiên Access một tháng kiểm soát truy cập trực tuyến; cache có thể tồn tại sau khi phiên kết thúc. Điều kiện để mở nghiệm thu mục tiêu 30 ngày là cấp bản cấp quyền có chữ ký từ máy chủ sau khi xác minh phiên Access phía máy chủ. Bản cấp quyền cần ràng buộc origin, lần xác thực hợp lệ gần nhất, thời hạn, phiên bản phát hành và danh tính tối thiểu; giữ khóa ký trong secret, khóa xác minh trong ứng dụng. Hết hạn hoặc thiếu bản cấp quyền phải yêu cầu trở lại online. Cần kiểm thử đổi thiết bị, đổi ngày giờ, xóa storage, cập nhật service worker, thu hồi quyền và cho phép đăng nhập lại. Không gửi dữ liệu bệnh nhân lên dịch vụ cấp quyền.

Khi offline, thiết bị không thể biết quyết định thu hồi mới và trình duyệt không có đồng hồ chống can thiệp bền vững. Phát hiện thời gian lùi dựa vào mốc gần nhất chỉ giảm rủi ro, dữ liệu trình duyệt vẫn có thể bị xóa hoặc chỉnh sửa. Cache và chữ ký không ngăn tuyệt đối việc đọc hoặc sao chép tài nguyên đã tải. Mục tiêu 30 ngày chưa được kích hoạt trong cấu hình này.
