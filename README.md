# Sổ Tay Lâm Sàng

PWA tra cứu nhi khoa với bốn tab Bảng điểm, Chẩn đoán, Phác đồ và Tính toán. Có tìm kiếm toàn thư viện, yêu thích, xem gần đây và chế độ ngoại tuyến. Nội dung ở trạng thái `clinical:'unvalidated'` và không thay thế đánh giá của nhân viên y tế.

## Chạy cục bộ

Dùng Node.js 24 LTS để kiểm thử. Ứng dụng tĩnh không cần bước cài thư viện. Nếu máy có Python 3, có thể chạy `python -m http.server 8000 --bind 127.0.0.1` từ thư mục dự án rồi mở `http://127.0.0.1:8000/`. Service Worker cần HTTPS hoặc địa chỉ loopback. Dùng máy chủ trả đúng MIME cho JavaScript, HTML, manifest và PNG.

```sh
node blood-gas-tests.js
node calculation-tests.js
node protocol-tests.js
node clinical-tests.js
node update-precache.js --check
```

## Cấu trúc

- `index.html` và `config.js` quản lý giao diện, tìm kiếm, điều hướng và tùy chọn.
- `data-*.js` và `protocol-catalog.js` chứa thư viện. Các file `*-engine.js` hiển thị hoặc xử lý dữ liệu chuyên môn.
- `sw.js`, `manifest.webmanifest` và PNG là tài nguyên PWA. `update-precache.js` tạo manifest toàn vẹn để phát hành.
- [CHANGELOG.md](CHANGELOG.md) ghi kết quả kiểm thử. [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) và [IPHONE-TEST-CHECKLIST.md](IPHONE-TEST-CHECKLIST.md) dùng để nghiệm thu phát hành.

Yêu thích, lịch sử gồm ID và tùy chọn hiển thị dùng bộ nhớ cục bộ. Đầu vào lâm sàng chỉ tồn tại tạm trong phiên điều hướng. Dùng dữ liệu giả khi thử nghiệm và không đưa thông tin bệnh nhân vào repo, log hoặc ảnh chụp.
