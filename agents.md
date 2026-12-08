
# DỰ ÁN SỔ TAY LÂM SÀNG - APP IP
## Thông tin dự án
- Ứng dụng PWA hỗ trợ tra cứu lâm sàng nhi khoa.
- Thư mục: D:\du_an\app_ip_bangdiem
- Phiên bản hiện tại: v0.8.13b1.
- Kiểm tra config.js và sw.js để xác nhận phiên bản thực tế.
- Công nghệ: HTML, CSS, JavaScript thuần, Service Worker, Node.js.
- Tối ưu sử dụng trên iPhone và hoạt động ngoại tuyến.
- Giao diện và báo cáo bằng tiếng Việt.
## Cấu trúc chức năng
- Tab Bảng điểm.
- Tab Chẩn đoán.
- Tab Phác đồ.
- Tab Tính toán.
- Tab Thuốc: 250 mục ứng viên đang biên soạn.
- Tab Tính toán có 37 công cụ hoạt động và 1 mục đang phát triển theo roadmap; xác minh bằng mã nguồn thực tế.
## Quy tắc làm việc
1. Đọc AGENTS.md và CHANGELOG.md trước mỗi nhiệm vụ. Đọc mã nguồn thực tế trước khi sửa.
2. Không giả định file, hàm hoặc biến đã tồn tại.
3. Chỉ sửa các file liên quan đến nhiệm vụ.
4. Bảo toàn các chức năng đang hoạt động.
5. Được phép tạo và sửa file trực tiếp trong thư mục dự án.
6. Không xóa file hoặc ghi đè ngoài phạm vi nhiệm vụ.
7. Không thêm thư viện phụ thuộc nếu không cần thiết.
8. Không thêm dòng trống thừa.
9. Không yêu cầu người dùng sao chép code thủ công nếu có thể tự ghi file.
10. Không tự triển khai lên môi trường công khai.
11. Chỉ chuyển sang phiên bản tiếp theo khi có yêu cầu riêng và theo roadmap.
12. Không đọc hoặc ghi dữ liệu bệnh nhân.
## Quy trình Git
- `master` là nhánh ổn định, chỉ chứa phiên bản đã nghiệm thu.
- Phát triển mỗi phiên bản trên một nhánh feature riêng từ `master`, ví dụ `feature/v0.8.12d`.
- Chạy `git status --short --branch` trước khi sửa. Xem diff hiện có và bảo toàn mọi thay đổi của người dùng.
- Chạy đầy đủ các bộ kiểm thử ở mục Lệnh kiểm thử trước và sau khi nâng cấp. Ghi kết quả thực tế vào `CHANGELOG.md`.
- Trước khi commit, kiểm tra `git status`, `git diff` và `git diff --cached` để xác nhận đúng phạm vi.
- Không tự merge vào `master`. Chỉ push lên GitHub khi người dùng cho phép. Không force push.
- Không xóa hoặc viết lại lịch sử commit, không xóa tag và không tự công khai repository.
## An toàn lâm sàng
- Không biến công thức tính toán thành chỉ định điều trị.
- Kiểm chứng công thức và đơn vị bằng nguồn chuyên môn.
- Giữ clinical:'unvalidated' khi chưa kiểm định lâm sàng.
- Không coi kiểm thử phần mềm là kiểm định lâm sàng.
- Không tự sửa công thức chuyên môn trong các nhiệm vụ tối ưu giao diện.
- Không bịa tài liệu tham khảo hoặc kết quả kiểm thử.
## Quy trình mỗi phiên bản
1. Đọc AGENTS.md và mã nguồn liên quan.
2. Xác định phiên bản hiện tại.
3. Kiểm tra git status và bảo toàn thay đổi hiện có. Dùng nhánh feature riêng khi phát triển phiên bản.
4. Chạy bộ kiểm thử trước khi sửa.
5. Xác định phạm vi thay đổi.
6. Sửa mã nguồn trực tiếp.
7. Bổ sung kiểm thử phù hợp.
8. Chạy lại toàn bộ bộ kiểm thử.
9. Kiểm tra lỗi cú pháp và tích hợp giao diện.
10. Đồng bộ APP_VERSION và CACHE_NAME. Chạy node update-precache.js sau khi đổi tài nguyên cache và xác nhận bằng node update-precache.js --check.
11. Kiểm tra tài nguyên PWA và khả năng hoạt động ngoại tuyến.
12. Báo cáo file đã sửa, PASS/FAIL thực tế, lỗi còn tồn tại.
13. Cập nhật CHANGELOG.md sau mỗi phiên bản. Ghi ngày, mục tiêu, chức năng, file tạo hoặc sửa, quyết định kỹ thuật, PASS/FAIL thực tế từng bộ, lỗi đã khắc phục, giới hạn, việc còn lại và phiên bản tiếp theo theo roadmap.
## Lệnh kiểm thử
node blood-gas-tests.js
node calculation-tests.js
node protocol-tests.js
node clinical-tests.js
## Quy tắc kiểm thử
- Thêm test trước phần TỔNG KẾT.
- Không xóa test cũ để làm cho bộ test PASS.
- Không ghi số PASS/FAIL nếu chưa chạy thực tế.
- Nếu gặp lỗi, tìm nguyên nhân và sửa trong phạm vi nhiệm vụ.
- Phân biệt kiểm thử engine, giao diện và kiểm định lâm sàng.
## ROADMAP v0.8.12
- v0.8.12a: Tìm kiếm toàn bộ thư viện.
- v0.8.12b: Bộ lọc và sắp xếp kết quả.
- v0.8.12c: Yêu thích và xem gần đây.
- v0.8.12d: Giao diện danh sách và phân nhóm.
- v0.8.12e: Giao diện chi tiết và điều hướng.
- v0.8.12f: Tối ưu iPhone.
- v0.8.12g: Hiệu năng và PWA.
- v0.8.12h: Kiểm thử hồi quy và đóng phiên bản.
## Phạm vi đã triển khai trong v0.8.12c
- Danh sách yêu thích toàn ứng dụng.
- Thêm hoặc bỏ yêu thích trực tiếp từ kết quả tìm kiếm.
- Lịch sử 20 nội dung mở gần nhất.
- Loại bỏ lịch sử trùng lặp.
- Xóa lịch sử xem gần đây sau khi xác nhận. Dữ liệu yêu thích được giữ lại.
- Truy cập nhanh nội dung thường dùng.
- Chỉ lưu project, ID nội dung và thời điểm truy cập.
- Không lưu dữ liệu bệnh nhân hoặc thông số tính toán.
- Giữ nguyên công thức và nội dung chuyên môn.
## Phạm vi đã triển khai trong v0.8.12d
- Kiểm toán và nghiệm thu phần mềm v0.8.12d đạt 758 PASS, 0 FAIL. Chưa nghiệm thu Safari trên iPhone thật. Giữ clinical:'unvalidated'.
- Commit 07e8903 có thông điệp bản nền v0.8.12c và tag v0.8.12c trỏ tới commit này, trong khi mã tại commit đã có chức năng v0.8.12d. Giữ nguyên commit và tag lịch sử.
- Phân nhóm bốn tab, hiển thị số mục và trạng thái đang phát triển.
- Lưu trạng thái mở nhóm theo tab và chế độ danh sách thường hoặc gọn.
- Tự mở nhóm khi tìm hoặc lọc, giữ nguyên trạng thái đã lưu.
## Phạm vi đã triển khai trong v0.8.12e
- Chuẩn hóa màn hình chi tiết và phục hồi màn hình nguồn qua nút Quay lại.
- Giữ đầu vào tạm trong bộ nhớ để quay lại đúng màn hình và tính lại kết quả. Không lưu thông số lâm sàng lâu dài.
- Nghiệm thu phần mềm 765 PASS, 0 FAIL. Giữ clinical:'unvalidated'. Chưa nghiệm thu Safari trên iPhone thật.
## Phạm vi đã triển khai trong v0.8.12f
- Tối ưu Safe Area, viewport, vùng chạm, chế độ bàn phím, bảng rộng và sao chép thủ công.
- Thêm biểu tượng cho manifest và màn hình chính. Giữ điều hướng nhiều cấp và clinical:'unvalidated'.
- Nghiệm thu phần mềm 769 PASS, 0 FAIL. Chưa nghiệm thu trên Safari hoặc iPhone thật.
## Phạm vi đã triển khai trong v0.8.12g
- Dùng chỉ mục tìm kiếm trong bộ nhớ, giữ nguyên xếp hạng và dữ liệu chuyên môn.
- Xác minh tài nguyên theo bản phát hành và scope, phục hồi cache theo thao tác chủ động.
- Nghiệm thu phần mềm 775 PASS, 0 FAIL. Giữ clinical:'unvalidated'. Chưa nghiệm thu trên Safari hoặc iPhone thật.
## Phạm vi đã triển khai trong v0.8.12h
- Kiểm toán thư viện, giao diện và vòng đời Service Worker. Nghiệm thu phần mềm 782 PASS, 0 FAIL.
- Chạy CI chỉ đọc và dùng RELEASE-CHECKLIST.md, IPHONE-TEST-CHECKLIST.md để nghiệm thu phát hành.
- Giữ clinical:'unvalidated'. Chưa nghiệm thu Safari/PWA trên iPhone thật.
## Phạm vi đã triển khai trong v0.8.12i
- Thu gọn thông báo PWA khi cache tốt và ưu tiên hiển thị kết quả tìm toàn thư viện trên iPhone.
- Nghiệm thu phần mềm 785 PASS, 0 FAIL. Giữ clinical:'unvalidated'.
- Các sửa lỗi iPhone v0.8.12i, gồm nút ±, được giữ trong bản nền đã kiểm thử.
## Phạm vi đã triển khai trong v0.8.13a
- Tách các phần phân tích khí máu và bổ sung nhóm đầu vào, thẻ kết quả.
- Đọc BLOOD-GAS-SPEC.md trước khi thay đổi engine khí máu.
- Giữ clinical:'unvalidated'. Chờ thẩm định chuyên môn và nghiệm thu trên iPhone thật.
- Dừng ở v0.8.13a. Chưa phê duyệt phát hành engine mới ra GitHub Pages.

## Phạm vi đã triển khai trong v0.8.13b
- Đọc MEDICATION-CALC-SPEC.md trước khi sửa tám công cụ tính liều, nồng độ, thể tích và truyền thuốc.
- Đã nghiệm thu phần mềm 860 PASS, 0 FAIL. Giữ clinical:'unvalidated'. Chờ kiểm toán chuyên môn và nghiệm thu trên Safari/iPhone thật.
- Giữ nguyên engine khí máu và trạng thái khóa renal-dose. Không lưu đầu vào tính thuốc khi điều hướng.
- Chờ yêu cầu riêng cho v0.8.13c. Không phát hành lên GitHub Pages khi thay đổi chuyên môn chưa được kiểm toán.

## Phạm vi đã triển khai trong v0.8.13b1
- Đọc DRUG-DATA-SPEC.md và DRUG-ROADMAP.md trước khi thay đổi danh mục Thuốc. Chạy thêm `node drug-tests.js` cùng bốn bộ hồi quy.
- Chỉ tích hợp hạ tầng và danh mục ứng viên. Không nhập liều chưa xác minh, không chuyển liều sang công cụ tính. Giữ clinical:'unvalidated'.
- Nghiệm thu phần mềm 881 PASS, 0 FAIL. Chưa nghiệm thu Safari/iPhone thật. Dừng ở b1 để kiểm toán trước khi tiến hành b2.
