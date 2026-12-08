# Nhật ký thay đổi

## v0.8.12f · 08/12/2026

**Mục tiêu.** Cải thiện thao tác trên iPhone và màn hình nhỏ, gồm nhập liệu, chạm, sao chép và sử dụng PWA.

**Chức năng.** Dùng Safe Area bốn cạnh và chiều cao viewport động với fallback. Tăng vùng chạm của các nút chính, giữ chữ ô nhập ít nhất 16 px, dùng chế độ bàn phím theo kiểu dữ liệu và cho phép nhập dấu âm ở trường hỗ trợ. Giữ đầu vào khi đổi viewport. Bảng rộng cuộn riêng, tiêu đề và tài liệu tham khảo xuống dòng. Bổ sung sao chép thủ công và biểu tượng cài PWA.

**File tạo.** `icon-180.png`, `icon-192.png`, `icon-512.png`.

**File sửa.** `index.html`, `config.js`, `score-engine.js`, `diagnosis-engine.js`, `clinical-tests.js`, `manifest.webmanifest`, `sw.js`, `agents.md` và `CHANGELOG.md`.

**Quyết định kỹ thuật.** Dùng VisualViewport để xử lý che khuất khi trường nhập có focus, bỏ qua thay đổi do phóng to. Nút Quay lại nội bộ giữ luồng nhiều cấp. Dùng vùng văn bản chỉ đọc khi không thể ghi clipboard và xóa vùng này khi đầu vào thay đổi. Giữ nguyên cơ chế kiểm tra giá trị, công thức, dữ liệu, khóa lưu trữ và `clinical:'unvalidated'`.

| Bộ kiểm thử | PASS/FAIL bản nền | PASS/FAIL nghiệm thu |
|---|---:|---:|
| `node blood-gas-tests.js` | 31/0 | 31/0 |
| `node calculation-tests.js` | 204/0 | 204/0 |
| `node protocol-tests.js` | 182/0 | 182/0 |
| `node clinical-tests.js` | 348/0 | 352/0 |
| **Tổng** | **765/0** | **769/0** |

**Lỗi đã khắc phục.** Bổ sung khoảng tránh mép bên khi xoay ngang, xử lý bố cục khi bàn phím che trường nhập và bỏ yêu cầu Clipboard API cho thao tác sao chép thủ công.

**Giới hạn và việc còn lại.** Microsoft Edge 158 chạy ẩn đã đạt ở các khổ 320×568, 375×667, 390×844, 414×896, 430×932 và 844×390. Mô phỏng Safe Area, bàn phím và Clipboard API trên Windows. Chưa nghiệm thu Safari, cử chỉ vuốt Back, cài PWA từ màn hình chính, bàn phím và clipboard hệ thống trên iPhone thật.

**Tiếp theo theo roadmap.** v0.8.12g, hiệu năng và PWA, khi có yêu cầu riêng.

## v0.8.12e · 08/12/2026

**Mục tiêu.** Chuẩn hóa màn hình chi tiết và quay lại đúng màn hình đã mở nội dung.

**Chức năng.** Nút Quay lại khôi phục tab, tìm kiếm, bộ lọc, sắp xếp, trạng thái nhóm và vị trí cuộn. Liên kết chẩn đoán và phác đồ quay lại theo từng cấp. Màn hình chi tiết hiển thị loại nội dung, chuyên khoa, yêu thích, trạng thái và tài liệu tham khảo. Dùng mục lục phác đồ hiện có, mở sẵn các chương để nội dung an toàn hiển thị. Mục lục nhanh ở các màn hình dài khác dùng tiêu đề thực có. Thống nhất phản hồi khi sao chép và thao tác đặt lại.

**File sửa.** `index.html`, `config.js`, `score-engine.js`, `diagnosis-engine.js`, `protocol-engine.js`, `clinical-tests.js`, `sw.js`, `agents.md` và `CHANGELOG.md`.

**Quyết định kỹ thuật.** Lưu trạng thái điều hướng và đầu vào của màn hình đang tạm rời trong bộ nhớ. Khi quay lại đúng màn hình, tính lại từ đầu vào được khôi phục. Mở độc lập hoặc tải lại bắt đầu với đầu vào mặc định. Nút Quay lại hoạt động trong ứng dụng. Giữ hành vi nút Back của trình duyệt và URL hiện có. Dùng riêng khóa yêu thích, lịch sử xem và tùy chọn hiển thị. Không lưu thông số lâm sàng lâu dài. Giữ công thức, dữ liệu chuyên môn và `clinical:'unvalidated'`.

| Bộ kiểm thử | PASS/FAIL bản nền | PASS/FAIL nghiệm thu |
|---|---:|---:|
| `node blood-gas-tests.js` | 31/0 | 31/0 |
| `node calculation-tests.js` | 204/0 | 204/0 |
| `node protocol-tests.js` | 182/0 | 182/0 |
| `node clinical-tests.js` | 341/0 | 348/0 |
| **Tổng** | **758/0** | **765/0** |

**Lỗi đã khắc phục.** Mở kết quả toàn thư viện hoặc liên kết liên tab đã từng xóa trạng thái nguồn. Quay lại từ liên kết trước đây về thẳng danh sách. Thống nhất trạng thái nút sao chép sau khi đầu vào thay đổi hoặc trình duyệt không hỗ trợ clipboard.

**Giới hạn.** Chưa tích hợp nút Back của trình duyệt vào lịch sử điều hướng nội bộ. Edge chạy ẩn đã kiểm tra luồng điều hướng, khôi phục và đặt lại đầu vào, tải lại ngoại tuyến và mô phỏng Clipboard API. Kiểm tra tràn ngang màn hình Tính toán ở 320, 390 và 430 px. Cần nghiệm thu trên Safari/iPhone thật, gồm thao tác cảm ứng, bàn phím, cuộn tới mục lục, clipboard hệ thống và cập nhật PWA.

**Tiếp theo theo roadmap.** v0.8.12f, tối ưu iPhone, khi có yêu cầu riêng.

## v0.8.12d · 08/12/2026

**Mục tiêu.** Thống nhất danh sách phân nhóm và bổ sung chế độ hiển thị gọn trên bốn tab.

**Chức năng.** Hiển thị số mục theo nhóm, đánh dấu nội dung đang phát triển, mở hoặc thu gọn từng nhóm và toàn bộ nhóm. Lưu riêng trạng thái từng tab và lưu chế độ thường hoặc gọn. Nhóm có kết quả tự mở khi tìm kiếm hoặc lọc, sau đó khôi phục trạng thái đã lưu.

**File sửa.** `index.html`, `config.js`, `sw.js`, `clinical-tests.js`, `CHANGELOG.md` và `agents.md`.

**Quyết định kỹ thuật.** Dùng chuyên khoa hợp lệ đầu tiên để phân nhóm Bảng điểm, Chẩn đoán và Phác đồ. Giữ các chuyên khoa còn lại cho bộ lọc. Tính toán giữ tám nhóm chức năng và nhóm Đang phát triển trong `CALC_GROUPS`. Ưu tiên nhóm Khác cho mục chưa phân loại. Lưu tùy chọn danh sách bằng khóa riêng, chỉ lưu mật độ và ID nhóm. Trạng thái khi tìm hoặc lọc chỉ nằm trong bộ nhớ. Giữ nguyên dữ liệu yêu thích, lịch sử, công thức và `clinical:'unvalidated'`.

| Bộ kiểm thử | PASS/FAIL bản nền | PASS/FAIL nghiệm thu |
|---|---:|---:|
| `node blood-gas-tests.js` | 31/0 | 31/0 |
| `node calculation-tests.js` | 204/0 | 204/0 |
| `node protocol-tests.js` | 182/0 | 182/0 |
| `node clinical-tests.js` | 335/0 | 341/0 |
| **Tổng** | **752/0** | **758/0** |

**Đối chiếu lịch sử Git.** Commit 07e8903 có thông điệp bản nền v0.8.12c và tag v0.8.12c trỏ tới commit này, trong khi mã tại commit đã có chức năng v0.8.12d. Giữ nguyên commit và tag lịch sử.

**Kiểm toán chốt phiên bản.** Chạy lại bốn bộ kiểm thử và xác nhận 758 PASS, 0 FAIL. Chưa nghiệm thu Safari trên iPhone thật. Giữ clinical:'unvalidated'.

**Lỗi và giới hạn.** Không có lỗi kiểm thử từ bản nền. Khi trình duyệt chặn lưu trữ, tùy chọn chỉ có hiệu lực trong phiên. Cần nghiệm thu bố cục, thao tác cảm ứng và PWA ngoại tuyến trên Safari và iPhone thật.

**Tiếp theo theo roadmap.** v0.8.12e, giao diện chi tiết và điều hướng. Chỉ triển khai khi có yêu cầu riêng.

## v0.8.12c · 08/12/2026

**Mục tiêu.** Truy cập nhanh nội dung yêu thích và nội dung vừa mở trong cả bốn tab.

**Chức năng.** Thêm danh sách Yêu thích toàn thư viện và nút thêm hoặc bỏ yêu thích ngay trong kết quả tìm kiếm. Xem gần đây giữ tối đa 20 mục. Mở lại đưa mục lên đầu, mục đã mất được bỏ qua khi hiển thị và xóa lịch sử cần xác nhận.

**File tạo hoặc sửa.** Tạo `CHANGELOG.md`. Sửa `index.html`, `config.js`, `sw.js`, `clinical-tests.js` và `agents.md`.

**Quyết định kỹ thuật.** Giữ khóa và định dạng lưu yêu thích cũ. Lịch sử dùng khóa lưu riêng, nhận diện theo cặp project và ID, chỉ lưu project, ID và thời điểm mở. Việc lọc, tìm kiếm hoặc cuộn danh sách không ghi lịch sử. Đồng bộ `APP_VERSION` và `CACHE_NAME` với v0.8.12c, giữ nguyên bốn tab và `clinical:'unvalidated'`.

| Bộ kiểm thử | PASS | FAIL |
|---|---:|---:|
| `node blood-gas-tests.js` | 31 | 0 |
| `node calculation-tests.js` | 204 | 0 |
| `node protocol-tests.js` | 182 | 0 |
| `node clinical-tests.js` | 335 | 0 |
| **Tổng nghiệm thu** | **752** | **0** |

**Lỗi đã khắc phục.** Bổ sung xác nhận trước khi xóa lịch sử. Bỏ qua phần tử sai kiểu trong dữ liệu yêu thích và dùng phép kiểm tra thuộc tính tương thích với Safari cũ hơn.

**Giới hạn và việc còn lại.** Khi trình duyệt chặn lưu trữ, trạng thái chỉ có hiệu lực trong phiên. Cần kiểm tra trên iPhone việc chạm nút sao, hộp thoại xác nhận, giữ yêu thích khi nâng cấp và mở nội dung ngoại tuyến sau khi Service Worker mới kích hoạt.

**Tiếp theo theo roadmap.** v0.8.12d, giao diện danh sách và phân nhóm. Chỉ triển khai khi có yêu cầu riêng.

## v0.8.12b · 08/12/2026

Ngày trên là ngày xác minh bản nền và ghi nhận vào nhật ký.

**Mục tiêu.** Bổ sung bộ lọc và sắp xếp cho tìm kiếm toàn thư viện.

**Chức năng.** Lọc theo tab, chuyên khoa hoặc yêu thích. Sắp xếp theo độ phù hợp, tên A–Z hoặc ưu tiên yêu thích. Có thao tác đặt lại bộ lọc.

**File theo mã nguồn bản nền đã đối chiếu.** `index.html` chứa giao diện bộ lọc, `config.js` chứa logic lọc, sắp xếp và phiên bản, `sw.js` chứa tên cache, `clinical-tests.js` chứa các ca kiểm thử bộ lọc. Danh sách này ghi các file có dấu vết của v0.8.12b trong bản nền đã đọc. Lịch sử tạo hoặc sửa file của đợt phát triển gốc chưa được xác minh.

**Quyết định kỹ thuật.** Tái sử dụng dữ liệu của bốn tab. Lọc và sắp xếp trên kết quả hiện có, giữ mảng kết quả gốc và phân biệt yêu thích theo project và ID.

| Bộ kiểm thử | PASS | FAIL |
|---|---:|---:|
| `node blood-gas-tests.js` | 31 | 0 |
| `node calculation-tests.js` | 204 | 0 |
| `node protocol-tests.js` | 182 | 0 |
| `node clinical-tests.js` | 329 | 0 |
| **Tổng bản nền** | **746** | **0** |

**Lỗi đã khắc phục.** Đợt xác minh bản nền không ghi nhận lỗi kiểm thử và không sửa mã v0.8.12b. Lịch sử sửa lỗi của đợt phát triển gốc chưa được xác minh.

**Giới hạn và việc còn lại tại thời điểm xác minh.** Chưa kiểm tra ngoại tuyến trên iPhone thật. Nút sao trong kết quả toàn thư viện chỉ biểu thị trạng thái, chưa hỗ trợ thao tác trực tiếp. Danh sách truy cập nhanh và lịch sử thuộc phạm vi v0.8.12c.

**Tiếp theo theo roadmap.** v0.8.12c, Yêu thích và Xem gần đây.
