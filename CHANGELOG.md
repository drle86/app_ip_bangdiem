# Nhật ký thay đổi

## v1.0.1+public3 · 15/12/2026

Chỉnh tiêu đề hai bài H. pylori thành bài đồng thuận, làm rõ bệnh sinh, sắp xếp tiếp cận theo triệu chứng cơ năng và thực thể, đưa chẩn đoán phân biệt sau chẩn đoán. Gộp bảng liều nhi khoa còn 5 hàng theo thuốc, giữ nguyên số liều và các cột cân nặng gốc. Dùng thuật ngữ điều trị sau thất bại và diệt trừ. Giữ clinical:'unvalidated'.

Hồi quy 894 PASS, 0 FAIL. WebKit xác nhận thứ tự mục lục, bảng liều và mở cả hai bài ngoại tuyến ở 320, 375, 390, 414 và 430 px. SHA-256 precache đạt. Bản chỉnh sửa cục bộ, chưa phát hành.

## v1.0.1+public2 · 15/12/2026

Bổ sung phác đồ H. pylori trẻ em theo ESPGHAN/NASPGHAN 2024 và người lớn theo VNAGE 2022. Hai bài có mục lục, bảng lựa chọn điều trị và bảng liều riêng. Giữ nguyên 24 phác đồ cũ đã kiểm thử, hai bài mới giữ clinical:'unvalidated' và software:'pending'. Không ngoại suy cận liều ngoài bảng gốc.

Hồi quy 894 PASS, 0 FAIL. WebKit kiểm tra mục lục, bảng liều và mở cả hai bài ngoại tuyến ở 320, 375, 390, 414 và 430 px. SHA-256 precache và đóng gói 20 tài nguyên đạt. Chờ thẩm định nội dung trước khi push hoặc deploy.

Bổ sung chỉ định xét nghiệm trẻ em theo ESPGHAN/NASPGHAN 4–9, thực hành xác nhận tiệt trừ theo khuyến cáo 14 và sửa tham chiếu tetracycline thành 23b. Thêm bối cảnh VNAGE 2022, DOI và khoảng ngừng thuốc trước kiểm tra tiệt trừ ở người lớn. Giữ nguyên các bảng liều, 26 phác đồ và build public2.

## v1.0.1+public1 · 15/12/2026

Bản bốn tab bỏ OTP, quản lý quyền và hạn offline. Giữ URL, manifest, build ID và kiểm tra cập nhật PWA. Cache lam-sang-v1-0-1-public1 với 20 tài nguyên đóng gói đã xác minh. Hồi quy 893 PASS, 0 FAIL. WebKit nâng offline3 tại cùng vùng lưu trữ và tải lại offline với đồng hồ giả lập tiến một năm. Giữ clinical:'unvalidated'. Chưa cập nhật production hoặc xóa tài nguyên Cloudflare. Xem PUBLIC-PWA-RELEASE.md.

## Chốt v1.0.1 để nghiệm thu trên Cloudflare · 10/12/2026

Gỡ mục Sanford Guide khỏi giao diện. Giữ Colistin theo Dược thư và trạng thái HSCC chưa kích hoạt. Giữ A2a 2HRZE/2RH đã được chủ dự án duyệt và cập nhật nguồn, pha truyền Amphotericin B theo phạm vi đã thống nhất. Không thay đổi trạng thái lâm sàng chung.

Hồi quy cuối 885 PASS, 0 FAIL (khí máu 44, tính toán 262, phác đồ 182, Clinical 378, kháng nhiễm khuẩn 19). WebKit 27.2 đạt ở 320, 375, 390, 414, 430 px, gồm cập nhật PWA và tải lại ngoại tuyến từ cache mới. 21 URL trên Worker hiện tại yêu cầu Access khi chưa đăng nhập. Chưa có kết quả nghiệm thu Safari/iPhone thật hoặc cơ chế offline 30 ngày.

### Cập nhật giao diện kết quả tính liều · 10/12/2026

Bố cục gọn cho lao, Colistin và Amphotericin B trong bản bốn tab. Tách viên phối hợp và ethambutol, đưa bảng liều theo hoạt chất vào chi tiết, giữ thông tin liều chính và cảnh báo ở phần mở sẵn. Giữ nguyên thuật toán, dữ liệu nguồn và quy tắc làm tròn. Phiên bản hiển thị v1.0.1, cache lam-sang-v1-0-1-ui1.

Hồi quy 888 PASS, 0 FAIL. WebKit đạt tại 320, 375, 390, 414 và 430 px, gồm cập nhật cache, kiểm tra chi tiết và tải lại offline. Chưa nghiệm thu iPhone thật.

### Quyền offline 30 ngày · 10/12/2026

Nhánh thử nghiệm 4 tab triển khai POST cấp giấy phép có chữ ký P-256, xác minh Access JWT và danh sách email phía Worker, đồng thời kiểm tra giấy phép trong ứng dụng. Cache mới lam-sang-v1-0-1-offline1, giữ phiên bản hiển thị v1.0.1. Không cần cơ sở dữ liệu. Xem OFFLINE-ACCESS.md để cấu hình khóa, chính sách, nghiệm thu và rollback.

Hồi quy 888 PASS, 0 FAIL (44 khí máu, 262 tính toán, 182 phác đồ, 381 Clinical, 19 kháng nhiễm khuẩn). Kiểm thử quyền 7 PASS, 0 FAIL. WebKit cục bộ đạt chuyển từ cache ui1, cấp quyền, bốn tab, mất mạng, lỗi máy chủ, thời hạn và lùi đồng hồ giả lập, thu hồi và tải lại offline. Manifest SHA-256, đóng gói 21 tài nguyên và Wrangler dry-run đạt. Chờ cấu hình khóa, kiểm tra Access/OTP thật và iPhone PWA. Production chưa đổi.

## v1.0.1-rc2 · 10/12/2026

A2a dùng 2HRZE/2RH với ba xác nhận đủ tiêu chí theo QĐ 162. Chủ dự án đã duyệt A2a sau khi tham vấn chuyên gia lao và xác nhận chữ E trong diễn giải duy trì là thừa. Chưa xác nhận văn bản đính chính của Bộ Y tế. Colistin khí dung chỉ hỗ trợ trên 2 tuổi, liều IV không đổi. Giữ Sanford/HSCC khóa và các giới hạn pha truyền amphotericin B.

Hồi quy 882 PASS, 0 FAIL (khí máu 44, tính toán 262, phác đồ 182, Clinical 378, kháng nhiễm khuẩn 16). WebKit 27.2 đạt tại 320, 375, 390, 414, 430 px và sau tải lại offline. Giữ clinical:'unvalidated'. Chưa phát hành. APP_VERSION giữ 1.0.1, hậu tố rc2 dùng cho Git.

## v1.0.1 · 10/12/2026

Ổn định bốn tab trong worktree độc lập. Đổi tên thành Sổ tay BS Nhi. Thêm công cụ lao nhạy cảm A2/B2 trong phạm vi hỗ trợ, Colistin IV/khí dung và Amphotericin B liposomal theo nhãn đã đối chiếu. Khóa các nhánh nguồn thiếu hoặc mâu thuẫn, xem ANTIMICROBIAL-SPEC.md. Chuẩn bị bundle Cloudflare Workers từ manifest, xem CLOUDFLARE-RELEASE.md. Chưa triển khai. Mục tiêu offline 30 ngày chưa kích hoạt.

Hồi quy 881 PASS, 0 FAIL (khí máu 44, tính toán 262, phác đồ 182, Clinical 378, kháng nhiễm khuẩn 15). Kiểm tra Edge tại 320, 375, 390, 414, 430 px và tải lại offline đạt. Giữ clinical:'unvalidated'.

## v0.8.13b-p1 · 09/12/2026

Phân tích khí máu dùng pH, PaCO₂ và HCO₃ nhập trực tiếp. Gỡ phép suy HCO₃ theo Henderson–Hasselbalch, phép đối chiếu và điều kiện chặn theo sai lệch. Giữ công thức bù trừ, AG, hiệu chỉnh albumin, delta ratio và oxy hóa. Total CO₂ hóa sinh tiếp tục dùng riêng cho AG. Đối chiếu khí máu nền dùng ba giá trị nhập và xác nhận của người dùng.

Bản bốn tab đạt 863 PASS, 0 FAIL (khí máu 44, tính toán 262, phác đồ 182, Clinical 375). Giữ `clinical:'unvalidated'`.

## v0.8.13b · 09/12/2026

**Mục tiêu.** Chuẩn hóa phép quy đổi cho tám công cụ tính liều và truyền thuốc nhi khoa, giảm lỗi đơn vị và giữ quy trình kiểm tra độc lập.

**Chức năng.** Tính mg/kg/lần và mg/kg/ngày, chia đều khi có số lần dùng, đối chiếu riêng giới hạn mỗi lần và mỗi ngày. Giữ Mosteller với BSA chưa làm tròn. Tách thể tích cần lấy khỏi thể tích cuối sau pha. Hai công cụ bơm nhận nồng độ cuối trực tiếp hoặc lượng thuốc và thể tích cuối, hỗ trợ g, mg, mcg (µg), ng và đơn vị sinh học tách biệt, có bước tính ngược. Insulin giữ đơn vị/kg/giờ và đơn vị/mL, hiển thị cảnh báo thuốc nguy cơ cao và yêu cầu kiểm tra độc lập.

**Lỗi đã khắc phục và quyết định kỹ thuật.** Xóa số phụ thuộc khi đổi đơn vị hoặc phương thức, vô hiệu hóa kết quả sao chép khi đầu vào đổi mà chưa hợp lệ, và chặn chuỗi có dấu phân cách mơ hồ. Giữ kết quả khi vượt giới hạn, cảnh báo riêng từng loại. Không lưu số liệu tính thuốc khi rời chi tiết. Định dạng tối đa 8 chữ số có nghĩa, ghi sai số khi làm tròn đáng kể, giữ giá trị chưa làm tròn trong engine. Giữ nguyên ID, dữ liệu yêu thích và lịch sử, engine khí máu và khóa `renal-dose`.

| Bộ kiểm thử | v0.8.13a PASS/FAIL | v0.8.13b PASS/FAIL |
|---|---:|---:|
| Khí máu | 41/0 | 41/0 |
| Tính toán | 204/0 | 262/0 |
| Phác đồ | 182/0 | 182/0 |
| Clinical | 373/0 | 375/0 |
| **Tổng** | **800/0** | **860/0** |

**Giao diện.** Edge kiểm tra ở 320, 375, 390, 414 và 430 px. Mở đủ tám công cụ, kiểm tra tràn ngang, mở bước tính, cảnh báo, sao chép, đặt lại, xóa giá trị khi đổi đơn vị hoặc kiểu nồng độ và quay lại biểu mẫu trống.

**File.** Tạo `MEDICATION-CALC-SPEC.md`. Sửa `agents.md`, `CHANGELOG.md`, `calculation-engine.js`, `calculation-tests.js`, `clinical-tests.js`, `config.js`, `data-tinhlieu.js`, `index.html`, `sw.js`.

**Giới hạn và bước tiếp theo.** Giữ `clinical:'unvalidated'`. Chưa kiểm định lâm sàng hay nghiệm thu Safari/iPhone thật. Cần thẩm định quy ước số, giới hạn và đối chiếu thiết bị bơm tại cơ sở. [MEDICATION-CALC-SPEC.md](MEDICATION-CALC-SPEC.md) ghi nguồn và ca đối chiếu. Chờ yêu cầu riêng cho v0.8.13c. Chưa phát hành lên GitHub Pages.

## v0.8.13a · 09/12/2026

**Mục tiêu.** Tái thiết kế công cụ phân tích khí máu động mạch nhi khoa thành các phần độc lập, có nguồn dữ liệu và độ tin cậy rõ ràng.

**Thay đổi.** Chia năm nhóm nhập liệu, giữ nút ±, hiển thị kết quả dạng thẻ và giải thích công thức theo yêu cầu. Phân biệt Actual HCO₃, total CO₂, bicarbonate suy tính và nguồn chưa rõ. Đối chiếu giả thuyết với mức bù ở pH trong khoảng. Khí máu nền dùng cho đối chiếu có điều kiện. Kiểm tra tính nhất quán kiềm toan và tham chiếu AG riêng để các phép tính độc lập vẫn chạy khi đủ dữ liệu. Giữ ID, yêu thích, lịch sử và `clinical:'unvalidated'`.

**Kiểm thử.** Bản nền v0.8.12i đạt 789 PASS, 0 FAIL. Bản v0.8.13a đạt 800 PASS, 0 FAIL (khí máu 41, tính toán 204, phác đồ 182, clinical 373). Giữ 31 ca khí máu cũ. Ca OI ngoài chỉ định hiển thị chỉ tìm giá trị số để phân biệt với nội dung giải thích công thức. Edge kiểm thử nhóm, thẻ, cảnh báo, dấu âm và luồng sao chép, đặt lại, quay lại ở viewport 320, 375, 390 và 430 px.

**Giới hạn.** Chưa nghiệm thu Safari hoặc iPhone thật, chưa kiểm định lâm sàng. [BLOOD-GAS-SPEC.md](BLOOD-GAS-SPEC.md) ghi rõ nguồn, quy ước phần mềm và những điểm cần thẩm định.

**File sửa.** `blood-gas-engine.js`, `blood-gas-tests.js`, `clinical-tests.js`, `config.js`, `data-tinhlieu.js`, `index.html`, `sw.js`, `agents.md`, `CHANGELOG.md`. Tạo `BLOOD-GAS-SPEC.md`.

## v0.8.12i · 08/12/2026

**Mục tiêu.** Giảm phần giao diện chiếm chỗ sau nghiệm thu bản h trên iPhone.

**Thay đổi.** Ẩn banner khi cache đầy đủ, dùng chỉ báo nhỏ khi ngoại tuyến và chuyển Kiểm tra cache vào menu ba chấm. Giữ thông báo phiên bản chờ, lỗi và phục hồi cache. Tìm toàn thư viện mặc định thu gọn bộ lọc, hiển thị số bộ lọc, có nút xóa từ khóa và ưu tiên kết quả khi bàn phím mở. Nhấn Search đóng bàn phím và giữ kết quả. Quay lại từ chi tiết khôi phục từ khóa, bộ lọc, sắp xếp, vị trí cuộn và trạng thái thu gọn.

**File sửa.** `index.html`, `config.js`, `sw.js`, `clinical-tests.js`, `agents.md` và `CHANGELOG.md`.

**Quyết định kỹ thuật.** Giữ thuật toán tìm kiếm và dữ liệu chuyên môn. Thanh công cụ phụ được ẩn trong chế độ tìm toàn thư viện. Giữ cơ chế xác minh SHA-256, cài đặt, kích hoạt và phục hồi Service Worker. Đồng bộ phiên bản và tạo lại manifest precache. Giữ `clinical:'unvalidated'`.

| Bộ kiểm thử | Bản h PASS/FAIL | Bản i PASS/FAIL |
|---|---:|---:|
| `node blood-gas-tests.js` | 31/0 | 31/0 |
| `node calculation-tests.js` | 204/0 | 204/0 |
| `node protocol-tests.js` | 182/0 | 182/0 |
| `node clinical-tests.js` | 365/0 | 368/0 |
| **Tổng** | **782/0** | **785/0** |

**Giới hạn.** Chưa nghiệm thu bản i bằng bàn phím Safari trên iPhone thật. Chỉ cập nhật môi trường chạy thử sau khi CI của nhánh này đạt. Giữ URL GitHub Pages hiện tại.

**Bổ sung đang kiểm thử cục bộ.** Thêm nút ± cho Base Excess và Áp lực nội sọ, giữ bàn phím thập phân, bảo toàn độ lớn khi đổi dấu và chuẩn hóa dấu âm Unicode ở đầu giá trị. Trường rỗng vẫn rỗng và quy tắc kiểm tra số âm giữ nguyên.

**Kiểm thử bổ sung.** 31/0 khí máu, 204/0 tính toán, 182/0 phác đồ, 372/0 clinical. Tổng 789 PASS, 0 FAIL. Edge kiểm tra vùng chạm 44×44 px, tính lại, sao chép mô phỏng, đặt lại và khôi phục giá trị. Chưa thử bằng bàn phím Safari trên iPhone thật.

## v0.8.12h · 08/12/2026

**Mục tiêu.** Kiểm thử hồi quy phần mềm v0.8.12, xử lý lỗi cache đã xác minh và chuẩn bị tài liệu nghiệm thu.

**Kiểm kê.** 16 bảng điểm (14 hoạt động, 2 đang phát triển), 24 chẩn đoán, 24 phác đồ và 38 mục tính toán (37 hoạt động, 1 đang phát triển). Tổng 102 mục, 16 nhãn chuyên khoa gồm Khác, 48 liên kết có hướng giữa Chẩn đoán và Phác đồ và 19 mục precache. Mỗi tab có ID duy nhất. Toàn bộ 102 mục có metadata chất lượng và `clinical:'unvalidated'`. Có tài liệu tham khảo ở 98 mục. Bốn mục tính toán cần thẩm định tài liệu riêng là `dose-bsa`, `dose-weight`, `fluid-rate` và `renal-dose`.

**Lỗi đã xử lý.** Cổng xác minh cache chạy trước khi phục vụ HTML để tránh khởi động thiếu engine. Service Worker băm lại thân phản hồi trước khi phục vụ tài nguyên, dù header hash vẫn khớp. Cài đặt và phục hồi từ chối redirect, MIME sai và byte sai bản phát hành. Phục hồi phân biệt máy chủ đã đổi bản, lỗi mạng và lỗi lưu trữ, giữ cache đang dùng và dữ liệu cá nhân hóa.

**Quyết định kỹ thuật.** Xác minh đầy đủ khi mở trang và xác minh tài nguyên theo nhu cầu. Chi phí tăng ở thời điểm tải, không quét cache liên tục. Giữ nguyên phạm vi cache và vòng đời chờ, không sửa công thức hoặc nội dung y khoa. Cache kiểu cũ thiếu scope được giữ lại. Văn bản dùng UTF-8 chuẩn hóa CRLF/LF khi băm, PNG dùng byte gốc.

**File tạo hoặc sửa.** Tạo `.github/workflows/ci.yml`, `README.md`, `RELEASE-CHECKLIST.md` và `IPHONE-TEST-CHECKLIST.md`. Sửa `index.html`, `config.js`, `sw.js`, `clinical-tests.js`, `agents.md` và `CHANGELOG.md`.

| Bộ kiểm thử | Bản nền g PASS/FAIL | Bản h PASS/FAIL |
|---|---:|---:|
| `node blood-gas-tests.js` | 31/0 | 31/0 |
| `node calculation-tests.js` | 204/0 | 204/0 |
| `node protocol-tests.js` | 182/0 | 182/0 |
| `node clinical-tests.js` | 358/0 | 365/0 |
| **Tổng** | **775/0** | **782/0** |

**Kiểm thử trình duyệt.** Edge 158 trên Windows mở đủ 102 mục và chạy các luồng hồi quy giao diện. Kiểm tra nâng cấp g → h với hai cửa sổ, cài đặt sai MIME, redirect và trộn phiên bản, cache thiếu engine, thân phản hồi bị đổi, phục hồi khi máy chủ không còn bản cũ, mất toàn bộ cache và tải lại ngoại tuyến. Lỗi ghi do quota được mô phỏng trong Node.js.

**Giới hạn và việc còn lại.** Chưa nghiệm thu WebKit, Safari và PWA trên iPhone thật. Cần kiểm tra URL, MIME và hash trên máy chủ phát hành thực tế; kiểm tra iOS dọn cache, cập nhật trên mạng yếu và clipboard hệ thống. Kiểm thử phần mềm không cấp trạng thái kiểm định lâm sàng.

**Tiếp theo theo roadmap.** Nghiệm thu trên thiết bị thật và quyết định đóng dòng v0.8.12 sau kiểm toán. Chờ yêu cầu riêng cho v0.8.13.

## v0.8.12g · 08/12/2026

**Mục tiêu.** Rút ngắn tìm kiếm, kiểm tra cache ngoại tuyến và phục hồi tài nguyên an toàn khi bộ đệm bị thiếu.

**Chức năng.** Dùng chỉ mục chuỗi đã chuẩn hóa trong bộ nhớ và tái sử dụng bộ so sánh tiếng Việt. Giữ nguyên thứ tự tìm kiếm, bộ lọc, xếp hạng, yêu thích và phân nhóm. Hiển thị trạng thái xác minh cache, ngoại tuyến, phiên bản chờ và lỗi. Cho phép kiểm tra lại hoặc phục hồi chủ động, kể cả khi thiếu tài nguyên trang chính. Hiển thị ước tính dung lượng toàn origin nếu trình duyệt hỗ trợ.

**File tạo.** `update-precache.js`.

**File sửa.** `config.js`, `index.html`, `sw.js`, `clinical-tests.js`, `agents.md` và `CHANGELOG.md`.

**Quyết định kỹ thuật.** Định danh cache theo scope, phiên bản và SHA-256 của manifest. Xác minh tất cả tài nguyên trước khi ghi bản cài. Không ép kích hoạt. Khi kiểm tra, đối chiếu cache với manifest qua MessageChannel có timeout. Phục hồi chỉ tải tài nguyên thiếu hoặc lỗi của đúng bản hoạt động rồi xác minh hash trước khi ghi. Không tự tải lại. Dọn cache cũ theo namespace và scope, giữ cache v0.8.12f kiểu cũ vì tên không ghi scope. Nguồn phiên bản trên máy chủ cần phát hành theo bộ cùng commit. Triển khai lệch bộ sẽ bị từ chối khi cài hoặc phục hồi. Không thay đổi dữ liệu y khoa, thuật toán chuyên môn hoặc `clinical:'unvalidated'`.

### Hiệu năng

Microsoft Edge 158 chạy ẩn trên Windows, Intel Core i5-1245U, viewport 390×844 và máy chủ loopback. Tắt HTTP cache khi đo. Thời gian khởi động là thời gian tới DOMContentLoaded sau khi danh sách đã dựng, năm lần mới và năm lần qua Service Worker mỗi bản, bỏ một lượt làm nóng. Các thao tác lấy trung vị 30 mẫu bằng performance.now(), bỏ sáu mẫu làm nóng. Lọc và sắp xếp đo theo lô 40 lần rồi chia trung bình mỗi lần. Đo mở chi tiết Kawasaki riêng, phần quay lại nằm ngoài khoảng đo.

| Phép đo | v0.8.12f | v0.8.12g |
|---|---:|---:|
| Khởi động tải mới | 241,7 ms | 236,1 ms |
| Khởi động qua Service Worker | 122,2 ms | 104,5 ms |
| Tìm Bảng điểm | 0,50 ms | 0,35 ms |
| Tìm Chẩn đoán | 0,45 ms | 0,20 ms |
| Tìm Phác đồ | 1,30 ms | 1,05 ms |
| Tìm Tính toán | 1,40 ms | 0,80 ms |
| Tìm toàn thư viện | 3,25 ms | 0,90 ms |
| Lọc và sắp xếp | 0,270 ms | 0,046 ms |
| Mở chi tiết | 9,55 ms | 9,00 ms |
| Cache bản đang hoạt động | 19 mục, 2.095.985 byte | 19 mục, 2.105.517 byte |

Thời gian thao tác đo phần JavaScript và dựng DOM đồng bộ, chưa gồm vẽ màn hình. Dung lượng là tổng thân phản hồi chưa nén, gồm hai đường vào trang chính. Phép đo không đại diện cho thiết bị iPhone, mạng ngoài máy hoặc dung lượng vật lý do trình duyệt quản lý.

### Kiểm thử

| Bộ kiểm thử | PASS/FAIL bản nền | PASS/FAIL nghiệm thu |
|---|---:|---:|
| `node blood-gas-tests.js` | 31/0 | 31/0 |
| `node calculation-tests.js` | 204/0 | 204/0 |
| `node protocol-tests.js` | 182/0 | 182/0 |
| `node clinical-tests.js` | 352/0 | 358/0 |
| **Tổng** | **769/0** | **775/0** |

**Lỗi đã khắc phục.** Trạng thái ngoại tuyến dựa vào controller có thể báo sẵn sàng khi cache thiếu. Vòng đời cũ dọn cache theo tên chung của origin. Kiểm tra Edge đạt khi nâng cấp từ f với hai cửa sổ, cài g thất bại do thiếu tài nguyên, chờ kích hoạt, tải lại ngoại tuyến, phục hồi sau khi mạng trở lại và giữ tùy chọn, yêu thích, lịch sử. Không tải lại cửa sổ đang nhập liệu.

**Giới hạn và việc còn lại.** Chưa nghiệm thu trên Safari hoặc iPhone thật. Cần thử PWA đã cài, nâng cấp trên máy chủ thực tế, lỗi mạng chập chờn, chính sách iOS dọn dung lượng và hiển thị trạng thái cache. Sau khi xác minh quyền sở hữu và phạm vi cache kiểu cũ, có thể lập quy trình dọn riêng cho môi trường triển khai.

**Tiếp theo theo roadmap.** v0.8.12h, kiểm thử hồi quy và đóng phiên bản, khi có yêu cầu riêng.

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
