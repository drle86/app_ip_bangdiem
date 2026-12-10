# Quy cách phần mềm tính liều và truyền thuốc

Áp dụng cho v0.8.13b. Đây là các phép quy đổi số học từ thông số đã được xác định. Trạng thái `clinical:'unvalidated'`. Các ví dụ dưới đây là dữ liệu giả để kiểm tra thứ nguyên.

## Đầu vào và đơn vị

- Cân nặng theo kg, chiều cao theo cm, thể tích theo mL. Nồng độ là lượng thuốc trên mL.
- Bậc khối lượng tính theo g: g = 1, mg = 10⁻³, mcg (µg) = 10⁻⁶, ng = 10⁻⁹. Hệ số từ đơn vị A sang B bằng bậc A chia bậc B. Đơn vị sinh học (`unit`) chỉ dùng với đơn vị sinh học của cùng thuốc, không có hệ số sang khối lượng.
- Liều truyền theo phút nhân 60 khi đổi về giờ. Liều theo giờ có hệ số thời gian 1. Ở công cụ truyền, người dùng chọn đơn vị liều, đơn vị lượng thuốc trong nồng độ và cách nhập nồng độ cuối. Thay đổi lựa chọn xóa các số nhập phụ thuộc và vô hiệu hóa sao chép. Giá trị mặc định của lời gọi engine cũ được giữ để tương thích với kiểm thử và không được chọn sẵn trên giao diện.
- Chấp nhận dấu chấm hoặc dấu phẩy thập phân. Từ chối dấu phân nhóm, dạng mũ và chuỗi một dấu với 1–3 chữ số phần nguyên khác 0 và đúng 3 chữ số theo sau (ví dụ `1,000`). Nhập `1000` cho một nghìn, hoặc `1,0000` nếu chủ ý nhập số thập phân. `0,001` hợp lệ.
- Đầu vào âm, giá trị không hữu hạn, mẫu số bằng 0 và số lần dùng không phải số nguyên dương biểu diễn chính xác đều bị từ chối. Số 0 hợp lệ cho giá trị liều hoặc tốc độ đang truyền trong công cụ insulin để biểu diễn không truyền, khác với ô chưa nhập. Tính toán tràn số hoặc co về 0 từ đầu vào dương bị từ chối khi kết quả phải dương.

## Công thức và ca đối chiếu

| ID | Công thức và điều kiện | Ví dụ số học |
|---|---|---|
| `dose-weight`, `dose-daily` | Liều mg/lần hoặc mg/ngày = số mg/kg theo cùng khoảng thời gian × kg. Chỉ nhân hoặc chia số lần/ngày nếu nhập tần suất chia đều. Công cụ quy đổi liều ngày/lần yêu cầu tần suất vì hiển thị cả hai đại lượng. | 7,5 mg/kg/ngày × 12 kg = 90 mg/ngày. Chia 3 lần bằng 30 mg/lần. |
| `dose-bsa` | Mosteller BSA = √(kg × cm / 3600) m². Liều mg/lần = BSA chưa làm tròn × mg/m²/lần. | 18 kg và 100 cm cho BSA ≈ 0,70710678 m². Với 50 mg/m²/lần, liều ≈ 35,355339 mg/lần. |
| `drug-concentration` | Nồng độ cuối = tổng lượng thuốc ÷ thể tích cuối sau pha. | 3 g ÷ 25 mL = 0,12 g/mL. |
| `drug-volume` | Thể tích cần lấy = lượng thuốc đã chỉ định ÷ nồng độ dịch thực tế được lấy. Chọn cùng đơn vị lượng thuốc cho cả hai. | 300 ng ÷ 200 ng/mL = 1,5 mL. |
| `infusion-rate`, `infusion-dose` | Nhập nồng độ cuối trực tiếp hoặc tính từ lượng thuốc ÷ thể tích cuối. Hệ số F = tỷ lệ đơn vị lượng thuốc × hệ số thời gian. Lượng mỗi giờ = liều × kg × F. Tốc độ mL/giờ = lượng mỗi giờ ÷ nồng độ cuối. Phép ngược = tốc độ × nồng độ cuối ÷ (kg × F). | 5 mcg/kg/phút ở 2 kg, 2 mg trong thể tích cuối 10 mL: 0,6 mg/giờ, 3 mL/giờ. Tính ngược về 5 mcg/kg/phút. |
| `insulin` | Tốc độ = liều đơn vị/kg/giờ × kg ÷ nồng độ đơn vị/mL. Phép ngược nhân lại nồng độ và chia kg. Cảnh báo nguy cơ cao và kiểm tra độc lập tại cơ sở. | 0,5 đơn vị/kg/giờ, 2 kg và 1 đơn vị/mL cho 1 mL/giờ về mặt số học. |

Hai giới hạn tùy chọn (mg/lần, mg/ngày) do người dùng nhập từ nguồn đã xác minh. So sánh với từng kết quả riêng bằng số chưa làm tròn. Vượt giới hạn tạo cảnh báo, giữ nguyên kết quả. Thiếu giới hạn hoặc thiếu đại lượng đối chiếu hiển thị chưa kiểm tra liều tối đa. Không dùng đối chiếu này để xác nhận điều trị an toàn. Các phép tính dùng số dấu phẩy động JavaScript nên cần đối chiếu giá trị rất sát giới hạn.

Ứng dụng dùng tối đa 8 chữ số có nghĩa để hiển thị và sao chép. Kết quả có số 0 trước dấu thập phân, không thêm số 0 ở cuối. Nếu chênh lệch do làm tròn lớn hơn nhiễu dấu phẩy động (2 × Number.EPSILON theo tỷ lệ giá trị), ghi dấu xấp xỉ và sai số tuyệt đối giữa giá trị hiển thị và số của engine. Không làm tròn theo độ chia bơm hay dùng số hiển thị để tính bước tiếp theo.

## Phạm vi và giới hạn

- Giữ nguyên ID để bảo toàn yêu thích và lịch sử. Tám công cụ tính thuốc không chụp đầu vào khi điều hướng, không lưu đầu vào hoặc kết quả vào bộ nhớ trình duyệt, URL hoặc log. Sao chép là thao tác chủ động. Đặt lại hoặc quay lại chi tiết từ mục liên quan hiển thị biểu mẫu trống.
- Thể tích dung môi có thể khác thể tích cuối. Phần mềm không xác định dung môi, độ tương thích, độ chiếm chỗ, nồng độ pha chuẩn, liều điều trị, giới hạn theo thuốc hoặc tốc độ chỉnh liều. `renal-dose` vẫn khóa.
- Thẩm định chuyên môn cần đối chiếu quy ước nhập số, phân cách, chữ số có nghĩa, kiểm tra độc lập và độ chia của thiết bị tại cơ sở. Safari và iPhone thật chưa nghiệm thu.
- Kiểm thử trong `calculation-tests.js` và `clinical-tests.js` kiểm tra các giá trị kỳ vọng độc lập, ma trận khối lượng/thời gian, biên giới hạn, lỗi số học và luồng nhập liệu, sao chép, đặt lại.

## Tài liệu tham khảo

- [OpenStax, Dosage Calculations](https://openstax.org/books/pharmacology/pages/2-4-dosage-calculations)
- [AAP, Optimizing Pediatric Patient Safety in the Emergency Care Setting](https://publications.aap.org/pediatrics/article-abstract/150/5/e2022059674/189658)
- [ASHP–PPAG, Guidelines for Providing Pediatric Pharmacy Services](https://pmc.ncbi.nlm.nih.gov/articles/PMC6027974/)
- [ASHP, Standardize 4 Safety](https://www.ashp.org/pharmacy-practice/standardize-4-safety-initiative) và [chính sách về chuẩn hóa nồng độ](https://www.ashp.org/pharmacy-practice/policy-positions-database/2023/2319)
- [NCPDP, Recommendations for Standardizing Dosing in Metric Units](https://academic.oup.com/ajhp/article/78/7/578/6153722) và [bản hướng dẫn NCPDP về nhãn thuốc uống dạng lỏng](https://www.ncpdp.org/NCPDP/media/pdf/WhitePaper/DosingDesignations-OralLiquid-MedicationLabels_2.pdf?ext=.pdf#page=22) về số 0 đầu và cuối. Quy tắc trình bày được áp dụng trong giao diện tính toán này.
- [Mosteller, Simplified Calculation of Body-Surface Area](https://pubmed.ncbi.nlm.nih.gov/3657876/) và [NCBI Bookshelf, công thức BSA](https://www.ncbi.nlm.nih.gov/sites/books/NBK559005/)
