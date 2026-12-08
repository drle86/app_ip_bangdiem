# Roadmap thư viện Thuốc

Mục tiêu khoảng 250 mục thuốc, không giới hạn cứng. Đếm theo ID thuốc chuẩn hóa. Dạng bào chế, biệt dược, nhóm phụ và chế độ liều là thuộc tính hoặc bản ghi liên kết, không làm tăng số lượng mục thuốc. Đây là kế hoạch, các mốc sau b1 cần yêu cầu riêng.

| Mốc | Phạm vi dự kiến |
|---|---|
| v0.8.13b1 | Hạ tầng, tab Thuốc, schema, dữ liệu ứng viên, tìm kiếm và ngoại tuyến. Mục ứng viên hiển thị trạng thái đang biên soạn. |
| v0.8.13b2 | Kháng sinh, ưu tiên phạm vi rộng gồm cả kháng sinh mới. Rà nguồn và các nhóm tra cứu đặc biệt. |
| v0.8.13b3 | Thuốc chống lao, kháng nấm, kháng virus, theo thứ tự này. |
| v0.8.13b4 | Vận mạch. |
| v0.8.13b5 | An thần, giãn cơ. |
| v0.8.13b6 | Chống động kinh. |
| v0.8.13b7 | Hô hấp. |
| v0.8.13b8 | Tiêu hóa. |
| v0.8.13b9 | Giảm đau, hạ sốt. |
| v0.8.13b10 | Corticoid. |
| v0.8.13b11 | Nội tiết, chuyển hóa. |
| v0.8.13b12 | Dịch truyền, điện giải. |
| v0.8.13b13 | Kiểm toán liên nhóm, đối chiếu nguồn, hồi quy tra cứu và ngoại tuyến. Tổng hợp mục còn thiếu và trạng thái thẩm định. |

## Quyết định danh mục

- Bỏ khỏi danh mục ưu tiên Procaine penicillin G, Phenoxymethylpenicillin, Flucloxacillin, Cefalotin, Cefamandole, Cefotiam, Cefotetan, Netilmicin và Kanamycin. Quyết định ưu tiên này không phải tiêu chí xóa bản ghi đã có.
- Xếp Daptomycin vào nhóm tra cứu **Glycopeptide, Lipoglycopeptide và Lipopeptide**. Phân loại dược lý vẫn là **lipopeptide**.
- Polymyxin gồm Colistimethate sodium (IV và khí dung) và Polymyxin B. Rà riêng cơ sở IU, khối lượng CMS và khối lượng CBA, liều nạp, duy trì, hiệu chỉnh thận và lọc máu. Nếu thiếu bằng chứng nhi khoa, ghi rõ khoảng trống.
- Nhóm kháng nấm có Amphotericin B deoxycholate, liposomal, lipid complex và colloidal dispersion. Tách theo dạng bào chế và giữ chế độ liều riêng.
- Nhóm chống lao gồm Isoniazid, Rifampicin, Pyrazinamide, Ethambutol, Rifabutin, Rifapentine, Bedaquiline, Delamanid, Pretomanid, Clofazimine, Cycloserine, Ethionamide, Prothionamide, PAS và các thuốc liên quan xác định được từ thư viện. Tra cứu theo nhóm cân nặng, tuổi và phác đồ đã có nguồn. Không tự tạo phác đồ phối hợp.
- Corticoid là nhóm riêng với bộ lọc đường dùng và mục đích dùng: chống viêm, thay thế, stress, pulse.
- Một thuốc có thể xuất hiện qua nhiều nhóm tra cứu, dùng chung một ID và một bản ghi. Giữ nhóm chính để sắp thứ tự mặc định.

Mỗi mốc giữ `clinical:'unvalidated'` khi chưa kiểm định lâm sàng. Dữ liệu liều thiếu nguồn hoặc chưa qua rà soát không được hiển thị như liều chính thức hay chuyển sang công cụ tính liều. Không phát hành PDF Dược thư. Xem [đặc tả dữ liệu](DRUG-DATA-SPEC.md).

## Kiểm kê b1

Danh mục b1 có 250 bản ghi ứng viên duy nhất. Các nhóm chính kháng sinh có 94 mục. Nhóm chống lao có 15 mục chính và tham chiếu các thuốc liên quan từ nhóm khác. Bốn dạng Amphotericin B dùng chung một bản ghi hoạt chất, với ID dạng riêng.
