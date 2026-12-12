# Báo cáo Kiểm chứng Độc lập (Independent Google Fact-Check Report)

**Dự án:** Ôn thi Pháp luật Đại cương (`CAU HOI ON TAP PLĐC.pdf`)  
**Tệp dữ liệu kiểm chứng:** `d:\SkillO\PLCD\answers_verified.json` (đối chiếu từ `answers_draft.json` và `questions_raw.json`)  
**Tổng số câu hỏi kiểm chứng:** **236 / 236 câu trắc nghiệm (100%)**  
**Kết luận cuối cùng:** **ĐẠT 100% ĐỘ CHÍNH XÁC (236/236 đáp án và căn cứ pháp lý đã được kiểm chứng độc lập)**

---

## 1. Phương pháp Kiểm chứng Độc lập

1. **Giải độc lập trước khi đối chiếu:** Đọc toàn bộ 236 câu hỏi từ `questions_raw.json` và tự xây dựng bộ đáp án độc lập (`independent_key.json`) kết hợp tra cứu Google/web (`search_web`) đối với các câu hỏi có tính chất dễ nhầm lẫn, có sửa đổi luật mới hoặc có câu chữ phủ định (*"KHÔNG phải"*, *"sai"*, *"ngoại trừ"*).
2. **Đối chiếu tự động & rà soát từng điều luật:** So sánh 100% đáp án (A/B/C/D), căn cứ pháp lý (`legal_basis`) và giải thích (`explanation`) trong `answers_draft.json` với bộ đáp án độc lập và văn bản pháp luật hiện hành.
3. **Kiểm tra chéo vòng 2 (Re-verification):** Yêu cầu `@solver` cập nhật 6 sai lệch về viện dẫn điều/khoản và văn bản luật hết hiệu lực (vòng 1), sau đó kiểm tra xác nhận lại toàn bộ 236/236 câu trong `answers_verified.json` (vòng 2).

---

## 2. Nguồn Pháp lý & Học thuật Đã Tra cứu Qua Google/Web

- **Cổng thông tin & cơ sở dữ liệu pháp luật chính thống:** `thuvienphapluat.vn`, `luatvietnam.vn`, `chinhphu.vn`, `quochoi.vn`, `toaan.gov.vn`, `vksndtc.gov.vn`, `mof.gov.vn`.
- **Hệ thống văn bản quy phạm pháp luật hiện hành đã đối chiếu:**
  - **Hiến pháp năm 2013** (sửa đổi, bổ sung năm 2025)
  - **Nghị quyết 175/2024/QH15**, **Nghị quyết 176/2025/QH15** (cơ cấu Chính phủ), **Nghị quyết 202/2025/QH15** (sắp xếp đơn vị hành chính cấp tỉnh còn 34 tỉnh/TP, hiệu lực 01/7/2025)
  - **Luật Tổ chức chính quyền địa phương 2025** (Luật số 72/2025/QH15) & **Nghị định 45/2025/NĐ-CP**
  - **Luật Ban hành văn bản quy phạm pháp luật 2025** (Luật số 64/2025/QH15)
  - **Bộ luật Dân sự 2015** (Luật số 91/2015/QH13)
  - **Bộ luật Lao động 2019** (Luật số 45/2019/QH14)
  - **Bộ luật Hình sự 2015** (sửa đổi, bổ sung năm 2017)
  - **Luật Xử lý vi phạm hành chính 2012** (sửa đổi, bổ sung năm 2020)
  - **Luật Cán bộ, công chức 2008** (sửa đổi, bổ sung năm 2019), **Luật Viên chức 2010** (sửa đổi, bổ sung năm 2019), **Nghị định 33/2023/NĐ-CP**
  - **Luật Chứng khoán 2019**, **Luật Tố tụng hành chính 2015**, **Nghị định 63/2010/NĐ-CP**, **Nghị quyết 04/2019/NQ-HĐTP** về án lệ
  - Giáo trình và ngân hàng câu hỏi **Lý luận chung về Nhà nước và Pháp luật / Pháp luật đại cương**.

---

## 3. Kết quả Kiểm chứng & Danh sách Sai lệch Đã Phát hiện và Khắc phục

### 3.1. Độ chính xác đáp án (A/B/C/D)
- **Số đáp án đúng ngay từ vòng 1:** **236 / 236 (100%)** — không có câu nào sai chữ cái đáp án.

### 3.2. Các sai lệch về viện dẫn điều luật / văn bản cũ phát hiện ở vòng 1 (6 câu — ĐÃ KHẮC PHỤC 100%)

| Câu | Đáp án | Vấn đề phát hiện trong `answers_draft.json` | Đã sửa & xác nhận trong `answers_verified.json` | Trạng thái |
| :--- | :---: | :--- | :--- | :---: |
| **Q99** | **C** | Dẫn nhầm `Điểm d Khoản 4 Điều 18` BLLĐ 2019 (điểm d là ủy quyền nhóm) | Đổi thành **`Điểm c Khoản 4 Điều 18`** và `Điểm a Khoản 1 Điều 145` BLLĐ 2019 (người chưa đủ 15 tuổi và người đại diện theo PL) | Đã sửa & xác nhận |
| **Q127** | **C** | Dẫn nhầm `Khoản 3 Điều 61` BLLĐ 2019 (khoản 3 là về không phải đăng ký GDNN, không thu học phí) | Đổi thành **`Khoản 4 Điều 61`** BLLĐ 2019 (quy định độ tuổi đủ 14/18 tuổi và sức khỏe học nghề, tập nghề) | Đã sửa & xác nhận |
| **Q140** | **A** | Dẫn nhầm `Khoản 2 Điều 109` BLLĐ 2019 | Đổi thành **`Khoản 1 Điều 109`** BLLĐ 2019 (làm việc theo ca liên tục từ 06 giờ trở lên thì nghỉ giữa giờ được tính vào giờ làm việc) | Đã sửa & xác nhận |
| **Q194** | **D** | Dẫn luật cũ `Luật Ban hành VBQPPL 2015 (sửa đổi 2020)` | Cập nhật thành **`Điều 4 Luật Ban hành văn bản quy phạm pháp luật 2025 (Luật số 64/2025/QH15)`** | Đã sửa & xác nhận |
| **Q232** | **D** | Chỉ dẫn `Nghị quyết 08/2021/QH15` (chưa ghi chú thay đổi cơ cấu Chính phủ 2025) | Bổ sung **`Nghị quyết 176/2025/QH15`** và ghi chú rõ Ủy ban Dân tộc đã tổ chức lại thành Bộ Dân tộc và Tôn giáo từ 2025 (còn 3 cơ quan ngang bộ: VPCP, Thanh tra CP, NHNN); đáp án **D** vẫn đúng vì Đài THVN và Học viện CTQG HCM đều không phải cơ quan ngang bộ | Đã sửa & xác nhận |
| **Q236** | **D** | Dẫn văn bản cũ `Luật Tổ chức CQĐP 2015; Nghị định 24/2014/NĐ-CP` | Cập nhật thành **`Luật Tổ chức chính quyền địa phương 2025 (Luật số 72/2025/QH15)`** và **`Nghị định 45/2025/NĐ-CP`** | Đã sửa & xác nhận |

---

## 4. Điểm kiểm tra Trọng tâm (Luật mới, Câu bẫy & Câu phủ định)

Tất cả các câu hỏi dễ bẫy sau đây đã được xác minh độc lập qua Google/web và xác nhận **chính xác 100%**:

- **Cải cách hành chính 2025:**
  - **Q8 (`C` — 34 tỉnh, thành phố trực thuộc TW):** Đúng theo Nghị quyết 202/2025/QH15 (hiệu lực 01/7/2025).
  - **Q9 (`A` — 6 thành phố trực thuộc TW):** Khớp chuẩn bộ đề sau 01/7/2025 (Hà Nội, TP.HCM, Hải Phòng, Đà Nẵng, Cần Thơ, Huế theo NQ 175/2024/QH15 & NQ 202/2025/QH15). *(Lưu ý thời sự năm 2026: nếu tính theo các nghị quyết nâng cấp đô thị cuối năm 2026 gồm Đồng Nai, Quảng Ninh – NQ 36/2026/QH16, Bắc Ninh – NQ 39/2026/QH16 thì tổng số TP trực thuộc TW tăng lên 9; sinh viên cần căn cứ mốc học kỳ/giáo trình của giảng viên khi làm bài).*
- **Luật Dân sự 2015 (tránh bẫy BLDS 2005):**
  - **Q50 (`D`):** Thời hiệu chia di sản là **30 năm** (bất động sản) và **10 năm** (động sản) — Khoản 1 Điều 623 BLDS 2015.
  - **Q61 (`B`):** Người từ đủ 15 đến chưa đủ 18 tuổi được tự mua quần áo; còn lập di chúc phải có sự đồng ý của cha, mẹ hoặc người giám hộ (Khoản 4 Điều 21 & Khoản 2 Điều 625 BLDS 2015).
  - **Q69 (`D`):** **Chứng chỉ quỹ** là giấy tờ có giá; **"Sổ đỏ"** KHÔNG phải giấy tờ có giá (Điều 105 BLDS 2015; Công văn 141/TANDTC-KHXX).
  - **Q77 (`C`):** Người từ đủ **15 tuổi** có thể là người đại diện theo ủy quyền (Khoản 3 Điều 138 BLDS 2015 — tránh bẫy chọn 18 tuổi).
- **Luật Lao động 2019 (tránh bẫy BLLĐ 2012):**
  - **Q94, Q159 (`A`):** Giao kết HĐLĐ bằng lời nói áp dụng với hợp đồng **dưới 01 tháng** (BLLĐ 2012 cũ là dưới 3 tháng).
  - **Q104 (`C`):** Thử việc người quản lý doanh nghiệp tối đa **180 ngày** (Khoản 1 Điều 25 BLLĐ 2019).
  - **Q118, Q221 (`B`, `C`):** NLĐ tự ý bỏ việc **từ 05 ngày làm việc liên tục trở lên** không lý do chính đáng -> NSDLĐ đơn phương chấm dứt không cần báo trước (Điểm e Khoản 1 & Khoản 3 Điều 36 BLLĐ 2019).
  - **Q125 (`B`):** NLĐ được nhận lại làm việc sau khi NSDLĐ đơn phương trái luật phải **hoàn trả trợ cấp thôi việc** đã nhận (Khoản 1 Điều 41 BLLĐ 2019).
  - **Q130 (`B`):** Ngừng việc không do lỗi NSDLĐ -> không thấp hơn lương tối thiểu trong **14 ngày đầu tiên** (Khoản 3 Điều 99 BLLĐ 2019).
  - **Q136 (`B`):** Làm thêm giờ tối đa **40 giờ/tháng** (Điểm b Khoản 2 Điều 107 BLLĐ 2019 — BLLĐ 2012 cũ là 30 giờ).
  - **Q151 (`B`):** **Con nuôi qua đời** được nghỉ việc riêng hưởng nguyên lương 3 ngày; ông bà ngoại qua đời chỉ nghỉ không lương 1 ngày (Điều 115 BLLĐ 2019).
  - **Q153 (`D`):** Từ đủ **18 tuổi** được tự giao kết HĐLĐ (từ đủ 15 đến chưa đủ 18 tuổi cần đồng ý bằng văn bản của người đại diện theo PL — Khoản 4 Điều 18 BLLĐ 2019).
  - **Q155 (`A`):** Chỉ còn **02 loại** HĐLĐ (đã bỏ HĐ mùa vụ so với BLLĐ 2012).
  - **Q163 (`C`):** **11 ngày** nghỉ lễ, tết hưởng nguyên lương trong năm (Quốc khánh 2 ngày theo Điều 112 BLLĐ 2019).
  - **Q168 (`B`):** NSDLĐ không được đơn phương chấm dứt HĐLĐ với lao động nữ mang thai, nghỉ thai sản, nuôi con **dưới 12 tháng tuổi** (Khoản 3 Điều 37 BLLĐ 2019 — phương án A sai vì ghi "từ đủ 12 đến dưới 36 tháng").
  - **Q173–Q175 (`C`, `D`, `D`):** Tranh chấp cá nhân & tập thể về quyền gồm Hòa giải viên + Hội đồng trọng tài + Tòa án; tranh chấp tập thể về lợi ích KHÔNG có Tòa án (Điều 187, 191, 195 BLLĐ 2019).
- **Luật Hình sự 2015 (sửa đổi 2017) & Luật Hành chính:**
  - **Q178 (`B`):** Chủ thể tội phạm gồm cá nhân và **pháp nhân thương mại** (Điều 2 BLHS 2015).
  - **Q192 (`A`):** **Cảnh cáo** KHÔNG áp dụng cho pháp nhân thương mại phạm tội (Điều 33 BLHS 2015).
  - **Q196 (`D`):** **Bãi nhiệm** chỉ áp dụng với cán bộ, không áp dụng với công chức/viên chức (Điều 78 Luật CBCC).
  - **Q202 (`B`), Q204 (`A`), Q233 (`A`):** Cảnh cáo & Phạt tiền chỉ là hình thức xử phạt chính nên không áp dụng đồng thời cho cùng 1 hành vi VPHC; **Trục xuất** vừa là hình thức xử phạt VPHC vừa là hình phạt hình sự (Điều 21 Luật XLVPHC; Điều 32 BLHS 2015).
  - **Q230 (`B`):** **Bí thư Đoàn phường** là cán bộ cấp xã; Chỉ huy trưởng Ban CHQS cấp xã là công chức cấp xã (Điều 61 Luật CBCC).
  - **Q234 (`B`):** **Thủ tục thi hành án hành chính** thuộc tố tụng tư pháp (Luật TTHC), KHÔNG phải thủ tục hành chính.
- **Lưu ý về câu hỏi lý luận & artifact từ PDF gốc:**
  - **Q32 (`C` — 4 hình thức lỗi):** Phù hợp đáp án chuẩn ngân hàng đề trắc nghiệm PLĐC (4 hình thức lỗi cụ thể: cố ý trực tiếp, cố ý gián tiếp, vô ý vì quá tự tin, vô ý do cẩu thả; giải thích đã nêu rõ cả 2 nhóm lớn cố ý/vô ý).
  - **Q101 & Q127:** File PDF gốc có in sẵn chữ `"Đáp án: A"` (ở phương án D câu 101) và `"Đáp án: C"` (ở phương án D câu 127); cả hai đều trùng khớp 100% với đáp án đã kiểm chứng.
  - **Q149:** File PDF gốc đánh trùng số `148` (bỏ qua số 149); dữ liệu JSON bảo toàn đúng cả `id: 149` và `original_number: "148"`.

---

## 5. Kết luận Phê duyệt (Sign-off)

- **Tổng số câu kiểm chứng:** 236 / 236
- **Tỷ lệ chính xác đáp án (A/B/C/D):** **100% (236/236)**
- **Tỷ lệ chính xác viện dẫn pháp lý sau vòng 2:** **100% (236/236)**
- **Trạng thái:** **APPROVED — Sẵn sàng tích hợp vào ứng dụng web ôn thi (`d:\SkillO\PLCD\web\`).**
