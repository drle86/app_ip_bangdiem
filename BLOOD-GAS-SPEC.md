# Đặc tả công cụ phân tích khí máu v0.8.13a

ID ứng dụng `blood-gas-interpretation`. Trạng thái `clinical:'unvalidated'`. Chỉ hỗ trợ diễn giải khí máu động mạch ở người từ 28 ngày đến dưới 18 tuổi. Ngoài phạm vi, ứng dụng ghi rõ giới hạn và dừng phân tích. Đây là đặc tả phần mềm để rà soát, không phải hướng dẫn điều trị.

## Dữ liệu và độ tin cậy

- PaCO₂ và PaO₂ tính theo mmHg. Bicarbonate, total CO₂, BE và điện giải tính theo mmol/L. Albumin tính theo g/L. FiO₂ và SpO₂ nhập theo phần trăm. Áp lực đường thở trung bình tính theo cmH₂O.
- Actual HCO₃ từ máy khí máu nằm ở trường riêng. Total CO₂ hóa sinh là phép đo độc lập, có thể nhập đồng thời và cần đối chiếu loại mẫu, thời điểm, phương pháp. Standard HCO₃ không được hỗ trợ trong bản này. Nguồn chưa xác định, total CO₂ dùng cho kiềm toan và HCO₃ suy từ pH/PaCO₂ chỉ sinh giả thuyết có điều kiện. Chọn nguồn suy tính không ghi đè giá trị đã nhập.
- Với Actual HCO₃, tính pH theo `6,1 + log10(HCO₃ / (0,03 × PaCO₂))` và đối chiếu với pH nhập. Mốc sai lệch tuyệt đối 0,05 là quy ước kiểm tra phần mềm kế thừa, cần thẩm định theo máy và labo. Khi vượt mốc, hiện cả dữ liệu nhập và giá trị tính, dừng kết luận kiềm toan. AG từ bộ hóa sinh và oxy hóa vẫn có thể tính riêng. Với HCO₃ suy tính, đảo công thức trên. Phép suy tính này không kiểm tra được tính nhất quán độc lập.
- pH dưới 7,35 là toan máu, trên 7,45 là kiềm máu. Trong khoảng này, engine so các giả thuyết có thành phần PaCO₂/HCO₃ bất thường với mô hình bù. Một giả thuyết phù hợp được ghi là giả thuyết. Nhiều hoặc không có giả thuyết phù hợp thì chưa xác định duy nhất.
- Không làm tròn trước khi so sánh. Hiển thị các giá trị tính với tối đa ba chữ số thập phân, kể cả chênh lệch so với biên gần nhất; một độ lệch rất nhỏ có thể hiển thị 0 dù phân loại đã dùng số chưa làm tròn.

## Bù trừ

| Giả thuyết | Công thức dùng trong phần mềm |
|---|---|
| Toan chuyển hóa | PaCO₂ dự kiến = 1,5 × HCO₃ + 8 ± 2 mmHg |
| Kiềm chuyển hóa | PaCO₂ dự kiến = 40 + (0,6 đến 0,75) × (HCO₃ − 24) mmHg. Biên trên tối đa 55 mmHg. Nếu biên dưới vượt 55, báo ngoài phạm vi công thức. |
| Toan hô hấp cấp / mạn | HCO₃ tăng 1–2 / 3–4 mmol/L mỗi 10 mmHg PaCO₂ tăng từ mốc 40 |
| Kiềm hô hấp cấp / mạn | HCO₃ giảm 1–2 / 4–5 mmol/L mỗi 10 mmHg PaCO₂ giảm từ mốc 40 |

Mốc HCO₃ của công thức hô hấp là 24 mmol/L. Công thức là khoảng hướng dẫn cho rối loạn đơn giản. Hai mô hình hô hấp được hiển thị, lựa chọn cấp hoặc mạn nhập từ lâm sàng chỉ giới hạn mô hình dùng để đối chiếu. Khớp khoảng bù không loại trừ phối hợp. pH bất thường tự nó không xác định mức bù.

Khí máu nền chỉ dùng nếu người dùng xác nhận nền ổn định, đủ dữ liệu và nhất quán theo Henderson–Hasselbalch. Engine hiện chênh lệch pH, PaCO₂ và HCO₃. So sánh thay đổi HCO₃ với độ dốc hô hấp cấp 1–2 mmol/L mỗi 10 mmHg là phép ngoại suy mô tả từ quy tắc Merck, chưa được thẩm định từ mốc nền cá thể. Không xác nhận cấp trên nền mạn từ một mẫu hoặc khi kết quả nằm giữa hai mô hình.

## AG, oxy hóa và thông số khác

- AG không kali = Na − Cl − HCO₃. Ưu tiên total CO₂ hóa sinh khi có, với điều kiện bộ xét nghiệm và tham chiếu phù hợp. AG hiệu chỉnh = AG + 0,25 × (40 − albumin g/L). Giữ tham chiếu AG trung tâm khác giới hạn trên.
- Delta ratio = (AG hiệu chỉnh − AG trung tâm labo) / (24 − HCO₃). Chỉ tính khi AG hiệu chỉnh tăng, tử số và mẫu số dương và có nguồn phù hợp để so sánh. Khi chưa xác nhận dữ liệu cùng bộ, chỉ hiện tỷ số tham khảo và không phân loại. Khi đã xác nhận, các mốc phần mềm kế thừa <1 và >2 chỉ gợi ý khả năng có thêm thành phần. Lỗi tham chiếu không chặn oxy hóa.
- P/F = PaO₂ / FiO₂, S/F = SpO₂ / FiO₂, với FiO₂ là phân số. OI = FiO₂ (%) × áp lực đường thở trung bình / PaO₂. OSI dùng SpO₂ (%) thay PaO₂. OI/OSI yêu cầu thở máy xâm nhập. S/F và OSI chỉ hiển thị khi SpO₂ từ 88 đến 97%. Không tự chẩn đoán hay phân độ PARDS.
- BE, lactate và điện giải hiển thị theo dữ liệu đã nhập. Đối chiếu tuổi và labo, không áp đặt ngưỡng chung. Giá trị 0 và thiếu được phân biệt. Thay đổi đầu vào xóa thao tác sao chép cũ trước khi tính lại.

## Đối chiếu nguồn

- Quy trình nhi khoa, ví dụ phối hợp và AG/delta. [Paediatric acid-base disorders](https://pubmed.ncbi.nlm.nih.gov/24381489/)
- Mô hình bù trừ và giới hạn định hướng 55 mmHg. [Merck Manual](https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders)
- Kiểm tra nhất quán và trình tự đọc mẫu động mạch. [American Thoracic Society](https://site.thoracic.org/assemblies/cc/clinical-education/interpretation-of-abgs)
- Actual HCO₃ trên khí máu và total CO₂ hóa sinh. [AnnalsATS](https://academic.oup.com/annalsats/article/19/7/1226/8417934)
- Phạm vi dùng chỉ số oxy hóa và SpO₂. [PALICC-2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9848214/)

## Các ca tham chiếu trong bộ kiểm thử

| Nhóm | Ca kiểm tra |
|---|---|
| Nguyên phát | Bốn rối loạn, hai phối hợp cùng chiều, pH trong khoảng với một hoặc nhiều giả thuyết |
| Bù và diễn biến | Winter trong/ngoài khoảng, sát biên, mốc 55, cấp/mạn, có và thiếu nền tin cậy |
| Nguồn | Actual, total CO₂, HCO₃ suy tính, nguồn chưa rõ, sai lệch pH và phân tích độc lập |
| AG | Albumin g/L, thiếu albumin, tham chiếu labo, mẫu chưa xác nhận, mẫu số delta không dương |
| Oxy hóa và giá trị nhập | P/F, S/F, OI, OSI, hỗ trợ hô hấp, SpO₂ cao, FiO₂ sai đơn vị, BE âm/dương/0/trống, loại mẫu/tuổi ngoài phạm vi |

Giữ 31 ca khí máu cũ. Ca OI khi không thở máy xâm nhập chỉ tìm **kết quả số** để không nhầm với câu giải thích công thức trong báo cáo mới. Các mục cần thẩm định gồm ngưỡng sai lệch theo thiết bị, ngoại suy từ khí máu nền, mốc delta theo labo và nhóm tuổi, cũng như bộ ca thực hành nhi khoa do chuyên gia đánh giá.
