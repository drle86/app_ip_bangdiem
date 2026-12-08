# Đặc tả dữ liệu thư viện Thuốc

## Mô hình

- **Thuốc** có `id` duy nhất và ổn định, `inn`, `nameVi`, `aliases`, `brands`, `primaryGroupId`, `secondaryGroupIds`, `pharmacologicalClass`, `formulations`, `regimens`, `reviewStatus` và `clinical:'unvalidated'`. Kiểm tra trùng ID và trùng danh tính chuẩn hóa. Nhóm dùng tham chiếu ID, không sao chép thuốc. Tên chưa đối chiếu được để trống.
- **Dạng bào chế** có ID ổn định trong thuốc, tên dạng, thành phần và các đường dùng có nguồn. Chế độ liều tham chiếu dạng cụ thể nếu thuốc có nhiều dạng với chế độ khác nhau.
- **Chế độ liều** có ID, chỉ định, dạng bào chế, đường dùng, phạm vi tuổi, điều kiện cân nặng nếu có, giai đoạn nạp/duy trì nếu có, giới hạn tối thiểu/tối đa, khoảng cách dùng, thời gian truyền nếu có, giới hạn mỗi lần và mỗi ngày, hiệu chỉnh đặc biệt, nguồn, phạm vi phê duyệt, tình trạng off-label, giới hạn bằng chứng và trạng thái rà soát.
- **Tuổi/cân nặng** lưu cận dưới và cận trên, đơn vị, và tính bao hàm của mỗi cận. Giữ ngữ cảnh tuổi theo nguồn. Từ chối khoảng đảo ngược và đơn vị không hợp lệ. Khi nguồn chưa nêu cận, lưu thiếu rõ ràng, không mặc định “mọi tuổi”.
- **Đại lượng** lưu giá trị, đơn vị và cơ sở riêng (mỗi lần, mỗi ngày hoặc theo thời gian truyền, có hoặc không chuẩn hóa theo kg/m²). Giới hạn mỗi lần và mỗi ngày là hai trường riêng. Thuốc phối hợp ghi đại lượng theo thành phần có ID cụ thể hoặc tổng lượng phối hợp theo nguồn. Không suy ra đại lượng còn thiếu.
- **Nguồn và phạm vi** ghi cơ quan/tác giả, tiêu đề, năm, phiên bản hoặc ngày sửa đổi, định vị chương/trang/bảng/mục và URL hoặc mã tài liệu. Từng chế độ liều ghi chỉ định, tuổi, quốc gia hoặc khu vực và tình trạng phê duyệt cho phạm vi đó. Tình trạng off-label phân biệt có, không và chưa xác định. Khuyến cáo chuyên ngành cần lưu rõ phạm vi khuyến cáo, tách khỏi phê duyệt lưu hành. Ghi giới hạn bằng chứng và đặc điểm quần thể nghiên cứu.
- **Rà soát** lưu trạng thái và căn cứ rà soát từng chế độ. Ở b1, danh mục ứng viên có mảng chế độ liều rỗng, giao diện ghi “Đang biên soạn”. Trường chưa biết không tự điền bằng 0, giá trị người lớn hoặc dữ liệu AI. Dữ liệu chưa duyệt không chuyển sang công cụ tính liều. Hạ tầng b1 không kích hoạt chuyển liều.

## Phân biệt theo nhóm

| Nhóm | Quy tắc mô hình và tra cứu |
|---|---|
| Polymyxin | Colistimethate sodium (CMS) có bản ghi đường IV và khí dung riêng khi đủ nguồn. Polymyxin B là thuốc riêng. Đại lượng phải xác định IU của CMS, mg CMS hay mg hoạt tính colistin base (CBA). Không hoán đổi đơn vị hoặc áp dụng hệ số chung giữa hai thuốc. Schema tách nạp/duy trì, điều kiện chức năng thận, phương thức lọc máu và thời điểm so với lọc nếu có. Không ngoại suy dữ liệu người lớn sang trẻ em khi thiếu bằng chứng. |
| Amphotericin B | Gắn từng chế độ với deoxycholate, liposomal, lipid complex hoặc colloidal dispersion. Không thay thế theo mg với mg, không gộp chế độ khi tìm kiếm theo hoạt chất chung. |
| Chống lao | Chỉ mục theo tuổi, nhóm cân nặng và ID phác đồ có nguồn. Liên kết phác đồ đã xác minh và phiên bản nguồn, không tự ghép thuốc để tạo phác đồ. |
| Corticoid | Lọc đường dùng và mục đích: chống viêm, thay thế, stress hoặc pulse. Mỗi bản ghi giữ đúng chỉ định và đường dùng. |
| Daptomycin | Nhóm giao diện là Glycopeptide, Lipoglycopeptide và Lipopeptide. Phân loại dược lý là lipopeptide. |

## Chính sách nguồn

1. Dược thư Quốc gia Việt Nam lần 3 (2022) là nguồn chính. Bản lần 2 tái bản 2018 dùng đối chiếu, ghi rõ phiên bản khi dẫn. Không công khai PDF.
2. Trung Tâm Thuốc là nguồn thứ cấp. Kiểm tra đối chiếu tài liệu gốc trước khi dùng. Không mặc định nội dung trang là nguyên văn Dược thư 2022. [Danh mục hoạt chất](https://trungtamthuoc.com/hoat-chat)
3. Chấp nhận nguồn chính thức từ Cục Quản lý Dược, FDA, EMA, tờ hướng dẫn sử dụng chính thức của hãng và WHO, cũng như hướng dẫn từ IDSA, ESCMID, SCCM, AHA, AAP, ILAE, AES, GINA, ESPGHAN, NASPGHAN và hiệp hội uy tín khác. Không loại ứng viên chỉ vì chưa có khuyến cáo tại Việt Nam. Khi nguồn khác nhau, lưu phạm vi từng nguồn, không trộn các con số thành chế độ mới.
4. Các tài liệu sau minh họa yêu cầu tách đơn vị CMS, dạng amphotericin và phạm vi nhi khoa của nguồn chống lao. Không nhập trị số liều vào b1. [EMA về polymyxin](https://www.ema.europa.eu/fi/news/european-medicines-agency-completes-review-polymyxin-based-medicines) · [FDA về nhãn AmBisome](https://www.accessdata.fda.gov/drugsatfda_docs/appletter/2020/050740Orig1s031ltr.pdf) · [WHO về lao ở trẻ em và vị thành niên](https://www.who.int/publications/i/item/9789240046832)

## Điều kiện nghiệm thu b1

Kiểm tra ID và danh tính trùng, quan hệ đa nhóm, tìm tên Việt/INN/biệt dược/alias không dấu, nguồn bắt buộc, đơn vị, cơ sở liều và cận tuổi. Kiểm tra an toàn với bản ghi thiếu dữ liệu, chế độ chưa xác minh và chống chuyển dữ liệu sang công cụ tính liều. Kiểm tra năm tab, tìm kiếm toàn thư viện, yêu thích, lịch sử, iPhone và precache. Chạy bốn bộ hồi quy hiện có và `drug-tests.js` khi hạ tầng được triển khai.

## Triển khai danh mục b1

`data-thuoc.js` giữ dữ liệu ứng viên, `drug-engine.js` cung cấp kiểm tra và phép chiếu cho ứng dụng. Bản ghi chi tiết hiển thị danh tính, nhóm, dạng bào chế khi có và trạng thái đang biên soạn. Giao diện không dựng chế độ liều ngay cả khi bản ghi bị thêm trường ngoài phạm vi. Các quy tắc tra cứu theo nhóm cân nặng, tuổi, phác đồ và mục đích dùng corticoid được chuẩn bị cho mốc có dữ liệu đã rà soát.

Tên Việt hóa, biệt dược và từ đồng nghĩa hiện có ở một số mục. Danh mục ứng viên không xác nhận tình trạng lưu hành hoặc chỉ định nhi khoa của từng sản phẩm.
