# THƯ VIỆN PROMPT TRA CỨU CURRENT PRACTICE GUIDELINES IN PRIMARY CARE 2020

## Bám sát sách Jacob A. David (McGraw Hill) cho cán bộ y tế tuyến cơ sở

| | |
|---|---|
| **Nguồn duy nhất** | `5638630-Current practice guidelines in primary care 2020 Jacob A David-git.ir.md` (39 chương, 3 sections: Screening – Prevention – Management) |
| **Đối tượng** | Cán bộ trạm y tế xã/phường, y tế thôn bản, BS tuyến huyện cần tra cứu nhanh |
| **Cách dùng** | Chép nguyên văn 1 prompt GL.x, thay phần trong [...] rồi gửi cho ChatGPT/Gemini/Claude kèm câu "chỉ dùng sách 2020" |
| **Mã số** | GL.1–GL.70 (GL = Guideline), nối tiếp YT.1–YT.128 hiện có, không trùng mã |

**Rule chung khi seed vào app (tự động gắn ở ĐẦU mỗi prompt GL trong DB):**

> "NGUYÊN TẮC BẮT BUỘC: chỉ trả lời dựa trên cuốn Current Practice Guidelines in Primary Care 2020 (Jacob A. David, McGraw Hill). Nếu nội dung hỏi không có trong sách, hãy nói rõ 'sách 2020 không đề cập' và gợi ý nguồn đối chiếu (phác đồ Bộ Y tế hiện hành), không được bịa đặt."

*Lưu ý: do app chưa có RAG, rule này chỉ định hướng AI trả lời theo sách ở mức chính xác vừa phải (AI dùng kiến thức nền tương tự sách), không đảm bảo trích dẫn nguyên văn từng trang. Khi có RAG, các prompt này sẽ thành câu truy vấn trực tiếp vào tài liệu.*

**Câu khung bám sách (đã nhúng trong mọi prompt dưới đây):**

> "Trả lời CHỈ theo Current Practice Guidelines in Primary Care 2020. Nêu rõ Section + Chương + Đối tượng (Population) + Khuyến cáo (Recommendation) + Tổ chức và năm (USPSTF/AAFP/ACC/AHA/ADA/CDC...) + ngưỡng số. Nếu sách không đề cập, nói rõ 'sách không đề cập' thay vì bịa. Trả lời tiếng Việt, giữ nguyên tên thuốc/xét nghiệm/chỉ số tiếng Anh."

**5 quy tắc an toàn (đọc trước khi dùng):**

1. Sách 2020 viết cho Mỹ, đã cũ ở vài mảng (ĐTĐ, lipid, THA, vaccine). Mọi kết quả phải đối chiếu phác đồ Bộ Y tế Việt Nam hiện hành.
2. AI không chẩn đoán, không kê đơn, không thay bác sĩ quyết định chuyển tuyến.
3. Không dán họ tên, địa chỉ, SĐT, CCCD người bệnh vào AI; mã hóa trước (THA001, ĐTĐ002...).
4. Mọi tờ rơi, tờ dặn dò về bệnh/thuốc/sơ cứu phải qua y sĩ/bác sĩ duyệt trước khi in.
5. Dữ liệu sức khỏe là dữ liệu nhạy cảm (Nghị định 13/2023/NĐ-CP).

## NHÓM 14. SÀNG LỌC NGƯỜI LỚN (SCREENING)

*Nguồn chắt lọc: Section 1, chương 2 (Tim mạch), 3 (Da–Vú–Cơ xương), 4 (Nội tiết), 5 (Tiêu hóa), 6 (Tiết niệu–Sinh dục), 8 (Hô hấp), 9 (Thận).*

**GL.1. Sàng lọc tăng huyết áp người lớn.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Cardiovascular Disorders, cho tôi khuyến cáo sàng lọc tăng huyết áp người lớn: đối tượng tuổi nào, đo bao lâu một lần, ngưỡng chẩn đoán, cần làm gì khi phát hiện cao. Trình bày dạng bảng Đối tượng - Tần suất - Ngưỡng - Việc tiếp theo, kèm tổ chức và năm ban hành." *Dùng khi: lập lịch đo huyết áp định kỳ cho dân, giải thích vì sao phải đo dù thấy khỏe.*

**GL.2. Sàng lọc đái tháo đường type 2 và tiền đái tháo đường.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Endocrine (Diabetes Mellitus Type 2 and Prediabetes), ai cần sàng lọc ĐTĐ: tuổi, BMI (kể cả người châu Á), yếu tố nguy cơ, xét nghiệm nào (FPG/HbA1c/OGTT/FINDRISC), bao lâu lặp lại. Bệnh nhân của tôi: [tuổi, BMI, tiền sử GDM/tăng huyết áp/mỡ máu]. Kết luận có thuộc diện sàng lọc không và bước tiếp theo là gì." *Dùng khi: chọn ai cần thử đường huyết trong đợt khám sàng lọc.*

**GL.3. Sàng lọc rối loạn lipid máu.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Cholesterol and Lipid Disorders (ACC/AHA 2013, ESC 2016): độ tuổi bắt đầu sàng lọc nam/nữ, xét nghiệm lipid nào, tần suất, ngưỡng cần can thiệp. Trình bày bảng theo nhóm tuổi và yếu tố nguy cơ tim mạch." *Dùng khi: trả lời dân hỏi bao lâu xét nghiệm mỡ máu một lần.*

**GL.4. Sàng lọc phình động mạch chủ bụng, rung nhĩ, hẹp động mạch cảnh, bệnh động mạch ngoại biên.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Cardiovascular: tóm tắt 4 bảng sàng lọc AAA, rung nhĩ, hẹp động mạch cảnh không triệu chứng, bệnh động mạch ngoại biên. Mỗi bệnh 4 dòng: ai cần sàng lọc - bằng gì (siêu âm/điện tâm đồ/ABI) - khi nào - ai KHÔNG cần. Kèm tổ chức/năm (USPSTF 2018...)." *Dùng khi: khám người cao tuổi hút thuốc, đau chân khi đi bộ.*

**GL.5. Sàng lọc ung thư đại trực tràng.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Gastrointestinal (Colorectal Cancer): độ tuổi bắt đầu/dừng sàng lọc người nguy cơ trung bình, các phương pháp (FOBT/FIT/nội soi đại tràng), khoảng cách mỗi phương pháp, người nguy cơ cao khác gì. Bệnh nhân: [tuổi, tiền sử gia đình polyp/ung thư]. Cho lịch sàng lọc cụ thể." *Dùng khi: tư vấn người trên 45–50 tuổi đi nội soi hay test phân.*

**GL.6. Sàng lọc ung thư vú và đột biến BRCA1/2.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Breast Cancer và Breast Cancer-BRCA: tuổi nào chụp nhũ ảnh, bao lâu một lần, tuổi 40–49 và trên 75 xử trí khác gì, ai cần đánh giá nguy cơ BRCA, dạy tự nhận biết vú từ tuổi nào. Trình bày bảng theo nhóm tuổi, kèm nguồn USPSTF 2016/NCCN 2018." *Dùng khi: lập danh sách mời chị em đi khám vú, trả lời lo lắng về ung thư vú gia đình.*

**GL.7. Sàng lọc ung thư cổ tử cung, tuyến tiền liệt, phổi.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Genitourinary và Pulmonary: tóm tắt 3 bảng sàng lọc ung thư cổ tử cung (Pap/HPV, tuổi bắt đầu/dừng, khoảng cách), ung thư tuyến tiền liệt (PSA, ai nên/không nên bàn luận), ung thư phổi (tuổi + gói-năm thuốc lá, LDCT). Mỗi bảng 5 cột: Đối tượng - Test - Tần suất - Dừng khi nào - Ghi chú." *Dùng khi: vận động khám phụ khoa định kỳ, tư vấn nam giới về PSA, người hút thuốc lâu năm.*

**GL.8. Sàng lọc loãng xương, thiếu vitamin D, ung thư da/miệng.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Skin/Breast/MSK: ai cần đo mật độ xương (tuổi, giới, yếu tố nguy cơ), ai cần xét nghiệm vitamin D, ai cần khám da phát hiện melanoma và khám miệng phát hiện ung thư miệng. Người cần tư vấn: [tuổi, giới, mãn kinh/chấn thương/gói thuốc]." *Dùng khi: khám người cao tuổi đau xương, người làm nắng nhiều lo ung thư da.*

**GL.9. Sàng lọc bệnh thận mạn, tuyến giáp, viêm gan B/C và ung thư gan.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Renal, Endocrine, Gastrointestinal: ai cần sàng lọc CKD (eGFR/protein niệu), rối loạn tuyến giáp, ung thư tuyến giáp, viêm gan B/C, ung thư biểu mô tế bào gan (ai siêu âm/AFP định kỳ). Trình bày dạng checklist 1 trang cho buổi khám sàng lọc người lớn." *Dùng khi: khám sàng lọc gói bệnh mạn tính ở trạm.*

**GL.10. Lịch sàng lọc định kỳ người lớn theo tuổi và giới.** "Theo Current Practice Guidelines in Primary Care 2020 toàn bộ Section 1 Screening, lập lịch sàng lọc 1 năm cho người [nam/nữ, tuổi, hút thuốc/không, bệnh nền]: liệt kê từng sàng lọc cần làm năm nay (huyết áp, đường, lipid, ung thư, loãng xương, mắt...), tần suất, xét nghiệm gì. Dạng bảng kiểm để dán sổ theo dõi." *Dùng khi: đầu năm lập kế hoạch khám sức khỏe định kỳ cho dân.*

## NHÓM 15. DỰ PHÒNG, VACCINE VÀ PHÒNG BIẾN CỐ (PREVENTION)

*Nguồn chắt lọc: Section 2, chương 14 (Tim mạch), 15 (Da–Vú–Cơ xương), 16 (Nội tiết), 17–18 (Ung thư), 19 (Truyền nhiễm, tiêm chủng, cúm), 20 (Thận), 21–24 (Trẻ em, sơ sinh, người già, thai phụ).*

**GL.11. Dự phòng bệnh tim mạch xơ vữa: aspirin, statin, ăn uống.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương ASCVD (Aspirin, Statin, Dietary Therapy): ai nên/không nên dùng aspirin dự phòng tiên phát, ai cần statin theo nhóm nguy cơ, chế độ ăn nào được khuyến cáo, cần kiểm soát thêm yếu tố nào (huyết áp, thuốc lá, ĐTĐ). Bệnh nhân: [tuổi, giới, lipid, huyết áp, hút thuốc, ĐTĐ]. Trả lời 3 phần: dùng thuốc - ăn uống - theo dõi." *Dùng khi: tư vấn người mỡ máu cao, người hỏi có nên uống aspirin mỗi ngày không.*

**GL.12. Dự phòng đột quỵ và huyết khối tĩnh mạch.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Stroke và VTE: yếu tố nguy cơ đột quỵ cần kiểm soát, rung nhĩ khi nào cần chống đông (thang điểm nào), dự phòng VTE cho bệnh nhân nội khoa và ngoại khoa khác nhau thế nào. Ca cụ thể: [tuổi, rung nhĩ/sau mổ/nằm lâu]. Nêu việc tuyến xã làm được và việc phải chuyển tuyến." *Dùng khi: quản lý người rung nhĩ, người sau mổ nằm lâu, tư vấn dấu hiệu đột quỵ.*

**GL.13. Dự phòng đái tháo đường type 2, béo phì, dùng hormone mãn kinh.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Endocrine: chương trình phòng ĐTĐ type 2 cho người tiền ĐTĐ (giảm cân, vận động, metformin khi nào), phòng béo phì người lớn, và khuyến cáo KHÔNG dùng hormone thay thế để phòng bệnh mạn tính. Người cần tư vấn: [tuổi, BMI, HbA1c/FPG, mãn kinh]." *Dùng khi: tư vấn người tiền tiểu đường, phụ nữ mãn kinh hỏi uống hormone có khỏe không.*

**GL.14. Dự phòng ung thư: đại trực tràng, vú, cổ tử cung, tuyến tiền liệt.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương 17–18: biện pháp dự phòng từng ung thư (aspirin/NSAID, tamoxifen/raloxifene, vaccine HPV, thay đổi lối sống), ai được cân nhắc dùng thuốc dự phòng, ai không. Trình bày bảng 4 ung thư x 3 cột: Ai nguy cơ cao - Dự phòng dùng được - Việc tuyến xã làm được (vận động sàng lọc, tiêm HPV, bỏ thuốc)." *Dùng khi: truyền thông phòng ung thư, tư vấn gia đình có người ung thư.*

**GL.15. Tiêm chủng người lớn và phòng cúm.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Immunizations và Influenza (Vaccination + Chemoprophylaxis): lịch vaccine người lớn hay dùng ở tuyến cơ sở (cúm, uốn ván-bạch hầu-ho gà, phế cầu, zona), ai cần hóa dự phòng cúm bằng oseltamivir, liều và thời điểm. Đối tượng: [tuổi, thai/người già/bệnh mạn tính]. Ghi rõ phần nào phải đối chiếu lịch tiêm chủng Việt Nam hiện hành." *Dùng khi: mùa cúm, lập đợt tiêm người già, tư vấn thai phụ về vaccine.*

**GL.16. Phòng nhiễm trùng bệnh viện: catheter, C. difficile, viêm nội tâm mạc.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Catheter-Related Bloodstream Infections, Colitis C. difficile, Endocarditis Prevention: khi nào cần dự phòng kháng sinh trước thủ thuật nha khoa/phẫu thuật (bệnh tim nào), cách phòng nhiễm trùng catheter và lây lan C. difficile tại cơ sở. Tình huống: [bệnh tim/thủ thuật/dùng kháng sinh kéo dài]." *Dùng khi: bệnh nhân van tim hỏi nhổ răng có cần uống kháng sinh không, phòng lây tiêu chảy ở trạm.*

**GL.17. Phòng té ngã và gãy cổ xương đùi người cao tuổi.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Falls in the Elderly và Osteoporotic Hip Fractures: đánh giá nguy cơ té ngã (thuốc, thị lực, thăng bằng, nhà cửa), bài tập và sửa nhà nào hiệu quả, ai cần đo loãng xương và bổ sung canxi/vitamin D, khi nào chuyển khám chuyên khoa. Cụ thể cho cụ [tuổi, đã ngã lần nào, thuốc đang dùng]." *Dùng khi: thăm hộ gia đình có cụ già, sinh hoạt CLB người cao tuổi.*

**GL.18. Dự phòng biến cố thai sản: mổ lấy thai, GBS, dị tật ống thần kinh, tiền sản giật, băng huyết.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Special Population Pregnant Women: acid folic phòng dị tật ống thần kinh (liều, thời điểm), sàng lọc và dự phòng GBS, aspirin liều thấp phòng tiền sản giật cho ai, dự phòng băng huyết sau sinh và huyết khối khi mang thai. Thai phụ: [tuổi thai, tiền sử tiền sản giật/sinh non]." *Dùng khi: quản lý thai, lớp tiền sản, chuẩn bị đỡ đẻ an toàn.*

**GL.19. Dự phòng cho trẻ: SIDS, sâu răng, tai nạn xe, STI, hen.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Children/Adolescents và Newborns: 5 việc dự phòng cho trẻ [tuổi]: tư thế ngủ phòng đột tử sơ sinh, fluor/sâu răng, ghế an toàn xe máy/ô tô, phòng hen và viêm tai giữa, giáo dục phòng STI cho vị thành niên. Trình bày dạng tờ dặn 1 trang cho phụ huynh." *Dùng khi: thăm trẻ sơ sinh, tư vấn phụ huynh, y tế trường học.*

**GL.20. Checklist dự phòng cả năm cho hộ gia đình.** "Theo Current Practice Guidelines in Primary Care 2020 toàn bộ Section 2 Prevention, lập checklist dự phòng 12 tháng cho hộ [số người, tuổi, thai/trẻ nhỏ/người già/bệnh mạn tính]: vaccine, sàng lọc, bỏ thuốc, ăn uống, vận động, phòng té ngã và tai nạn. Dạng bảng 4 cột Tháng - Việc - Ai làm - Ghi chú." *Dùng khi: thăm hộ gia đình, lập kế hoạch y tế thôn bản.*

## NHÓM 16. QUẢN LÝ BỆNH NGƯỜI LỚN (MANAGEMENT)

*Nguồn chắt lọc: Section 3, chương 26 (Tim mạch), 28 (Tai–Mũi–Họng, mắt), 29 (Da–Cơ xương), 30 (Nội tiết), 31 (Tiêu hóa), 32 (Tiết niệu), 33 (Huyết học), 35 (Thần kinh), 37 (Hô hấp), 38 (Thận). AI chỉ tra cứu, không chỉnh liều hay đổi thuốc.*

**GL.21. Tăng huyết áp: chẩn đoán, mục tiêu, bậc thang điều trị.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Hypertension (JNC 8 2014, ESH/ESC 2013, ACCF/AHA): ngưỡng chẩn đoán, mục tiêu huyết áp theo tuổi và bệnh kèm (ĐTĐ/CKD), nhóm thuốc khởi đầu và phối hợp, xét nghiệm theo dõi, khi nào chuyển tuyến. Bệnh nhân: [tuổi, HA trung bình, bệnh kèm, thuốc đang dùng]. Trình bày 5 phần: Chẩn đoán - Mục tiêu - Thuốc - Theo dõi - Chuyển tuyến." *Dùng khi: quản lý sổ THA, giải thích mục tiêu điều trị, chuẩn bị chuyển tuyến.*

**GL.22. Đái tháo đường type 2: mục tiêu HbA1c, bậc thang thuốc, biến chứng.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Diabetes Mellitus Type 2 (ADA 2019): tiêu chuẩn chẩn đoán, mục tiêu HbA1c chung và cá thể hóa (trẻ/già/bệnh kèm), bậc thang metformin rồi phối hợp gì, sàng lọc biến chứng mắt-thận-thần kinh-bàn chân bao lâu một lần. Bệnh nhân: [tuổi, HbA1c, eGFR, bệnh tim]. Nêu việc trạm làm được và dấu hiệu phải chuyển ngay." *Dùng khi: quản lý sổ ĐTĐ, tư vấn ăn uống và theo dõi biến chứng.*

**GL.23. Rối loạn lipid, bệnh mạch vành, suy tim, rung nhĩ.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Hyperlipidemia, Coronary Artery Disease, Heart Failure, Atrial Fibrillation: mục tiêu LDL theo nhóm nguy cơ, thuốc chính từng bệnh, dấu hiệu nặng (đau ngực, khó thở, phù, mạch không đều), thuốc và xét nghiệm nào tuyến xã KHÔNG tự chỉnh. Ca: [tuổi, lipid/ECG/siêu âm nếu có, triệu chứng]. Kết thúc bằng checklist chuyển tuyến." *Dùng khi: người đau ngực, khó thở, mệt, mạch loạn đến trạm.*

**GL.24. Hen và COPD ổn định, đợt cấp, ho mạn tính.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Asthma Stable/Exacerbations, COPD Stable/Exacerbations, Chronic Cough (GOLD/GINA 2018): phân biệt hen với COPD, bậc điều trị hít, xử trí đợt cấp (thuốc giãn phế quản, corticoid, oxy, kháng sinh khi nào), nguyên nhân ho mạn và hướng xử trí. Bệnh nhân: [tuổi, hút thuốc, FEV1/peak flow nếu có, số đợt cấp/năm]." *Dùng khi: quản lý hen/COPD, người ho kéo dài trên 8 tuần.*

**GL.25. Viêm phổi cộng đồng, tràn dịch màng phổi, nốt phổi, xẹp phổi.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Pneumonia, Pleural Effusion, Pulmonary Nodules, Pneumothorax: khi nào nghi viêm phổi cộng đồng và thang điểm nặng (CURB-65), kháng sinh khởi đầu theo sách (ghi rõ phải đối chiếu phác đồ BYT), tràn dịch mới và nốt phổi khi nào chuyển chụp CT/chuyên khoa. Ca: [tuổi, sốt, SpO2, nhịp thở, X-quang]." *Dùng khi: mùa viêm phổi, người sốt kèm khó thở đau ngực.*

**GL.26. Bệnh thận mạn và tổn thương thận cấp.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Kidney Disease Chronic và Kidney Injury Acute: phân giai đoạn CKD theo eGFR và albumin niệu, mục tiêu HA/đường ở bệnh nhân CKD, thuốc cần tránh/giảm liều, dấu hiệu tổn thương thận cấp cần chuyển ngay. Bệnh nhân: [tuổi, creatinin/eGFR, protein niệu, thuốc đang dùng]." *Dùng khi: người ĐTĐ/THA lâu năm, người phù, tiểu ít, dùng NSAID.*

**GL.27. Bệnh tiêu hóa: khó tiêu, H. pylori, IBS/IBD, viêm gan B/C, sỏi mật.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Gastrointestinal: trào ngược/khó tiêu khi nào nội soi, phác đồ tiệt trừ H. pylori theo sách (đối chiếu phác đồ BYT), phân biệt IBS với IBD (Crohn/viêm loét đại tràng), theo dõi viêm gan B/C mạn (HBV DNA, men gan, siêu âm HCC), sỏi mật khi nào mổ. Ca: [triệu chứng, tuổi, men gan/siêu âm]." *Dùng khi: đau thượng vị, ợ chua, đau bụng mạn, men gan cao.*

**GL.28. Đau lưng, gout, thoái hóa khớp, viêm khớp dạng thấp, loãng xương.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Back Pain, Gout, Osteoarthritis, Rheumatoid Arthritis, Osteoporosis: dấu hiệu báo động đau lưng phải chụp/chuyển, xử trí cơn gout cấp và hạ acid uric lâu dài, thuốc giảm đau và vật lý trị liệu thoái hóa khớp, khi nào nghi viêm khớp dạng thấp/lupus cần chuyển sớm, ai cần thuốc chống loãng xương. Ca: [tuổi, vị trí đau, acid uric/X-quang]." *Dùng khi: người đau lưng, sưng khớp, đau gối mạn.*

**GL.29. Tai–Mũi–Họng và mắt: viêm họng/xoang/tai, chóng mặt, đau đầu, đục thủy tinh thể.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Head/Eye/Ear/Nose/Throat: viêm họng khi nào test liên cầu/kháng sinh, viêm xoang cấp do vi khuẩn khi nào kháng sinh, viêm tai ngoài/giữa và đặt ống thông khí, nghiệm pháp và điều trị BPPV, dự phòng migraine, đục thủy tinh thể khi nào mổ. Ca: [triệu chứng, sốt, ngày bệnh, soi tai/họng]." *Dùng khi: khám ho sốt, đau tai, chóng mặt xoay, đau đầu tái diễn.*

**GL.30. Thiếu máu, thiếu sắt/B12/folate, huyết khối, truyền máu.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Hematologic: phân biệt thiếu máu thiếu sắt/thalassemia/bệnh mạn/B12-folate theo MCV/ferritin, liều sắt đường uống và theo dõi, khi nào nghi DVT/PE và thang điểm Wells, chỉ định truyền hồng cầu/tiểu cầu theo sách. Ca: [Hb, MCV, ferritin, sưng chân/đau ngực]. Ghi rõ phần truyền máu chỉ tuyến trên quyết định." *Dùng khi: xanh xao, mệt, phụ nữ rong kinh, sưng 1 chân.*

**GL.31. Đột quỵ, động kinh, đau mạn tính, Parkinson run tay.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Neurologic: cửa sổ giờ vàng đột quỵ thiếu máu cục bộ và việc trạm phải làm ngay (FAST, đường thở, đường huyết, chuyển ngay, KHÔNG tự dùng tiêu sợi huyết), phân biệt co giật do sốt/động kinh, bậc thang đau mạn tính và đau thần kinh, run vô căn khi nào chuyển. Ca: [giờ khởi phát, liệt/đờm dãi, co giật]." *Dùng khi: ca yếu liệt đột ngột, co giật, đau mạn tính đến trạm.*

**GL.32. Checklist chuyển tuyến bệnh người lớn.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 Management, từ thông tin ca này [tuổi, bệnh, sinh hiệu, triệu chứng, thuốc đã dùng], hãy: 1) liệt kê dấu hiệu nặng theo sách, 2) phân loại xử trí tại trạm/chuyển huyện/chuyển tỉnh/cấp cứu, 3) viết phiếu tóm tắt chuyển tuyến (tiền sử, thuốc, xét nghiệm, lý do chuyển). Ngắn gọn 1 trang." *Dùng khi: mọi ca nặng cần chuyển, viết giấy chuyển tuyến đầy đủ.*

## NHÓM 17. SỨC KHỎE TÂM THẦN, HÀNH VI VÀ NGHIỆN CHẤT

*Nguồn chắt lọc: Section 1 chương 1, Section 3 chương 25 (Behavioral Health), Section 1 chương 10/12/13 (trẻ em, người già, thai phụ). AI không chẩn đoán bệnh tâm thần; ca nặng, có ý định tự tử phải chuyển ngay.*

**GL.33. Sàng lọc rượu, trầm cảm, ma túy, thuốc lá.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 và 3 chương Alcohol, Depression, Illicit Drug Use, Tobacco (USPSTF 2016–2018): bộ câu hỏi sàng lọc nào (AUDIT/CAGE, PHQ-2/PHQ-9, hỏi ma túy/thuốc lá), ngưỡng dương tính, tần suất sàng lọc, bước tiếp theo khi dương tính. Đối tượng: [tuổi, thai/không, triệu chứng]. Trình bày bảng 4 chất/hành vi." *Dùng khi: khám sức khỏe định kỳ, khám thai, khám vị thành niên.*

**GL.34. Trầm cảm, lo âu, PTSD, rối loạn ăn uống.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Depression, Anxiety, PTSD, Eating Disorders: tiêu chuẩn nghĩ đến bệnh, thang điểm theo dõi (PHQ-9, GAD-7), điều trị tâm lý và thuốc khởi đầu theo sách (ghi rõ tuyến xã không tự kê thuốc chống trầm cảm), lịch tái khám, dấu hiệu phải chuyển ngay. Ca: [tuổi, triệu chứng, thời gian, ý nghĩ tự tử có/không]." *Dùng khi: người buồn chán kéo dài, lo âu, mất ngủ, sụt cân.*

**GL.35. Cai thuốc lá, cai rượu, rối loạn opioid.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Tobacco Abuse Smoking Cessation, Alcohol Use Disorders, Opioid Use Disorder: mô hình 5A cai thuốc lá, thuốc hỗ trợ cai (NRT/varenicline/bupropion) theo sách, cai rượu khi nào cần nhập viện (thang CIWA), điều trị opioid bằng buprenorphine/methadone/naltrexone ở tuyến nào. Người cần cai: [tuổi, số bao-năm/chén/ngày, lần cai trước]." *Dùng khi: tư vấn bỏ thuốc/rượu, người dùng opioid đến trạm.*

**GL.36. ADHD, tự kỷ, dùng chất khi mang thai.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương ADHD, Autism Spectrum Disorders và Pregnancy Substance Abuse (M-CHAT-R/F ở phụ lục): dấu hiệu sớm ADHD/tự kỷ theo tuổi, thang M-CHAT-R/F dùng thế nào, khi nào chuyển nhi/phục hồi chức năng, phụ nữ mang thai dùng rượu/thuốc lá/ma túy cần tư vấn và chuyển gì. Trẻ/thai phụ: [tuổi/tuổi thai, biểu hiện]." *Dùng khi: phụ huynh lo con chậm nói, tăng động; thai phụ hút thuốc/uống rượu.*

**GL.37. Nguy cơ tự tử và bạo lực gia đình.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1/3 chương Suicide Risk và Family Violence/Intimate Partner Violence (USPSTF 2018): câu hỏi sàng lọc tự tử và bạo lực bạn tình, đánh giá nguy cơ cao (kế hoạch, phương tiện, từng tự tử/bị đánh), việc phải làm ngay trong 24 giờ, số và địa chỉ chuyển (ghi chỗ điền của địa phương). Tình huống: [tuổi, giới, câu trả lời sàng lọc]. Trả lời ngắn, ưu tiên an toàn." *Dùng khi: nghi người bị bạo hành, người nói chán sống.*

**GL.38. Tờ dặn và theo dõi sức khỏe tâm thần tại trạm.** "Theo Current Practice Guidelines in Primary Care 2020 chương Behavioral Health, viết tờ dặn 1 trang cho gia đình người [trầm cảm/lo âu/đang cai rượu/thuốc]: uống thuốc và tái khám thế nào, nhà cần làm gì (lắng nghe, không để một mình, cất thuốc/vật sắc nhọn), dấu hiệu nào đưa đi cấp cứu ngay, lịch hẹn lại. Câu ngắn, dễ đọc." *Dùng khi: phát sau buổi tư vấn tâm thần, dán góc tư vấn của trạm.*

## NHÓM 18. BỆNH TRUYỀN NHIỄM, HIV, LAO, VIÊM GAN, STI

*Nguồn chắt lọc: Section 1 chương 7, Section 2 chương 19, Section 3 chương 34 (Infectious Diseases). Phác đồ kháng sinh/kháng virus phải đối chiếu phác đồ BYT hiện hành.*

**GL.39. HIV: sàng lọc, ARV người lớn, trẻ em, dự phòng nhiễm trùng cơ hội.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1/2/3 chương HIV (USPSTF 2016, CDC 2015): ai cần xét nghiệm HIV và bao lâu một lần, nguyên tắc ARV người lớn và trẻ em theo sách (khi bắt đầu, theo dõi tải lượng/CD4), dự phòng nhiễm trùng cơ hội bằng cotrimoxazole cho ai. Ca: [tuổi, thai/không, xét nghiệm đã có]. Nêu việc trạm làm được (tư vấn, chuyển OPC) và việc tuyến trên quyết định." *Dùng khi: tư vấn xét nghiệm HIV, quản lý người nhiễm HIV tại xã.*

**GL.40. Lao: lao phổi, lao tiềm ẩn, lao ngoài phổi, lao đa kháng.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Tuberculosis (Diagnosis, Latent, Extrapulmonary, MDR-TB): khi nào nghi lao (ho trên 2 tuần, sụt cân, sốt chiều), xét nghiệm nào (đờm AFB/Xpert, TST/IGRA, X-quang), phác đồ lao tiềm ẩn theo sách, dấu hiệu lao ngoài phổi và lao đa kháng cần chuyển ngay. Ca: [tuổi, ho bao lâu, tiếp xúc lao, HIV]." *Dùng khi: người ho kéo dài, tiếp xúc F0 lao, xét nghiệm lao tiềm ẩn.*

**GL.41. Viêm gan B/C: sàng lọc, theo dõi, điều trị đặc hiệu.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1/3 chương Hepatitis B/C (USPSTF, AASLD, CDC): ai cần xét nghiệm HBsAg/anti-HCV, thai phụ xét nghiệm khi nào, theo dõi viêm gan B mạn (men gan, HBV DNA, siêu âm HCC), viêm gan C khi nào chuyển điều trị thuốc kháng virus trực tiếp. Ca: [tuổi, HBsAg/anti-HCV, men gan, thai/không]." *Dùng khi: trả kết quả viêm gan, quản lý thai phụ viêm gan B.*

**GL.42. Bệnh lây qua đường tình dục: lậu, chlamydia, giang mai, HSV, trichomonas.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1/3 chương Gonorrhea/Chlamydia, Syphilis, HSV Genital, Trichomonas, STD (CDC 2015): ai cần sàng lọc (tuổi, thai, nguy cơ), triệu chứng điển hình từng bệnh, xét nghiệm nào, phác đồ theo sách (ghi rõ đối chiếu phác đồ BYT), tư vấn bạn tình và tái khám. Ca: [tuổi, giới, thai/không, triệu chứng]." *Dùng khi: khám phụ khoa/nam khoa, thai phụ xét nghiệm STI.*

**GL.43. Nhiễm trùng hô hấp: cảm lạnh, cúm, viêm phế quản, viêm phổi, viêm màng não.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Common Cold, Influenza, Bronchitis, Pneumonia, Meningitis: phân biệt cảm/cúm/COVID theo triệu chứng (lưu ý sách 2020 chưa có COVID đầy đủ), cúm ai cần oseltamivir trong 48 giờ, viêm phế quản cấp khi nào KHÔNG cần kháng sinh, dấu hiệu viêm màng não do vi khuẩn phải chuyển cấp cứu. Ca: [tuổi, sốt, ho, cứng gáy, SpO2]." *Dùng khi: mùa cúm, trẻ sốt ho, người sốt cao đau đầu cứng gáy.*

**GL.44. Nhiễm trùng tiểu, da mô mềm, C. difficile, bàn chân đái tháo đường.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương UTI, Asymptomatic Bacteriuria, Skin/Soft Tissue Infections, C. difficile, Diabetic Foot Infections: UTI không biến chứng và có biến chứng khác nhau thế nào, bacteriuria không triệu chứng khi nào điều trị (thai phụ), viêm mô tế bào khi nào chuyển, tiêu chảy sau kháng sinh nghĩ C. difficile, bàn chân ĐTĐ nhiễm trùng phân độ và chuyển khi nào. Ca: [tuổi, tiểu buốt/sốt/vết thương chân]." *Dùng khi: tiểu buốt tiểu rắt, vết thương sưng nóng đỏ, tiêu chảy sau kháng sinh.*

**GL.45. Sốt ở trẻ dưới 5 tuổi và giảm bạch cầu có sốt.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Identifying Risk of Serious Illness in Children Under 5 và Neutropenia Febrile: đánh giá trẻ sốt theo đèn giao thông (xanh-vàng-đỏ) thế nào, dấu hiệu nặng phải chuyển ngay, giảm bạch cầu có sốt ở người ung thư cần kháng sinh trong bao lâu. Trẻ/bệnh nhân: [tuổi, nhiệt độ, tri giác, ăn uống, ban, bạch cầu]." *Dùng khi: trẻ sốt đến trạm, người ung thư đang hóa trị bị sốt.*

## NHÓM 19. MẸ, TRẺ EM, VỊ THÀNH NIÊN VÀ SƠ SINH

*Nguồn chắt lọc: Section 1 chương 10–11, 13; Section 2 chương 21–22, 24; Section 3 chương 36 (Prenatal/Obstetric), phụ lục Immunization Schedule, M-CHAT-R/F.*

**GL.46. Khám thai thường quy và sàng lọc thai kỳ.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Pregnant Women và Section 3 chương Routine Prenatal Care: lịch khám thai (số lần, mỗi lần làm gì), sàng lọc thiếu máu, bacteriuria, chlamydia/lậu, viêm gan B/C, HIV, giang mai, GBS, bất thường nhiễm sắc thể thai (khi nào siêu âm/xét nghiệm), Rh. Thai phụ: [tuổi thai, tiền sử]. Xuất bảng checklist theo quý thai kỳ." *Dùng khi: lập sổ quản lý thai, hẹn khám thai.*

**GL.47. Đái tháo đường thai kỳ, tăng huyết áp mạn và tiền sản giật.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1/3 chương Gestational Diabetes, Chronic Hypertension in Pregnancy, Preeclampsia: ai cần test ĐTĐ thai kỳ (khi nào, ngưỡng nào), mục tiêu đường huyết thai kỳ, HA bao nhiêu là tiền sản giật (kèm protein niệu/triệu chứng), aspirin dự phòng cho ai, khi nào chuyển tuyến trên. Thai phụ: [tuổi thai, HA, protein niệu, đường huyết]." *Dùng khi: thai phụ HA cao, phù, đường cao, đau đầu nhìn mờ.*

**GL.48. Thiếu máu, nhiễm trùng và bệnh tuyến giáp khi mang thai.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Anemia, Bacteriuria, GBS, Hepatitis, Thyroid Disease in Pregnancy: ngưỡng thiếu máu thai kỳ và bổ sung sắt, bacteriuria không triệu chứng khi nào điều trị, dự phòng GBS khi chuyển dạ, viêm gan B/HIV/giang mai cần làm gì để không lây cho con, suy/giáp cường giáp theo dõi TSH thế nào. Thai phụ: [tuổi thai, Hb, HBsAg/HIV/TSH]." *Dùng khi: trả kết quả xét nghiệm thai, tư vấn thai phụ viêm gan/HIV.*

**GL.49. Tránh thai, tránh thai khẩn cấp, phá thai, chửa ngoài tử cung.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Contraception, Emergency Contraception, Abortion, Ectopic Pregnancy: bảng các biện pháp tránh thai (hiệu quả, chống chỉ định, quên thuốc xử trí sao), tránh thai khẩn cấp trong 72–120 giờ loại nào, dấu hiệu chửa ngoài tử cung phải chuyển cấp cứu. Người cần tư vấn: [tuổi, con, bệnh nền, ngày quan hệ/kinh cuối]." *Dùng khi: tư vấn kế hoạch hóa gia đình, trễ kinh đau bụng ra máu.*

**GL.50. Chuyển dạ: sinh non, vỡ ối non, thử thách sinh đường âm sau mổ, băng huyết sau sinh.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Preterm Labor, Premature Rupture of Membranes, TOLAC, Postpartum Hemorrhage: dấu hiệu chuyển dạ sinh non và thuốc giảm co (tocolysis) + corticoid ở tuyến nào, vỡ ối non xử trí theo tuổi thai, ai được thử sinh thường sau mổ cũ, dự phòng và xử trí băng huyết sau sinh (oxytocin, xoa tử cung, chuyển khi nào). Ca: [tuổi thai, cơn co/ối/mất máu]." *Dùng khi: thai phụ đau bụng ra nước/máu, chuẩn bị đỡ đẻ và chuyển tuyến.*

**GL.51. Sơ sinh: sàng lọc, tim bẩm sinh, khớp háng, thính lực, PKU, suy giáp.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Newborns/Infants: sàng lọc sơ sinh lấy máu gót chân khi nào, đo SpO2 phát hiện tim bẩm sinh nặng thế nào, khám loạn sản khớp háng, đo thính lực, TSH/PKU bất thường chuyển đâu. Trẻ: [ngày tuổi, cân nặng, SpO2, bú/ngủ/phân]. Nêu việc trạm làm được và lịch hẹn lại." *Dùng khi: thăm trẻ sơ sinh tại nhà, tiêm BCG/viêm gan B sơ sinh.*

**GL.52. Trẻ nhỏ: tăng trưởng, thiếu máu, hen, viêm tai giữa, béo phì.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1/2 chương Children: biểu đồ tăng trưởng đánh giá suy dinh dưỡng/thừa cân thế nào, thiếu máu thiếu sắt ở trẻ (ngưỡng Hb, bổ sung sắt), hen trẻ em và viêm tai giữa cấp khi nào kháng sinh, béo phì và ĐTĐ type 2 ở trẻ khi nào xét nghiệm. Trẻ: [tuổi, cân/nặng, Hb, khò khè/sốt]." *Dùng khi: cân đo trẻ, trẻ xanh xao, khò khè, sốt đau tai.*

**GL.53. Vị thành niên: trầm cảm, tự tử, chất gây nghiện, STI, THA, lipid.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Children/Adolescents (Depression, Suicide Risk, Illicit Drug, Tobacco, STI, Hypertension, Cholesterol): tuổi nào sàng lọc trầm cảm/tự tử/chất gây nghiện/STI, ngưỡng THA và lipid trẻ em (bảng theo tuổi/chiều cao), khi nào chuyển nhi/tâm lý. Trẻ: [tuổi, HA, BMI, hành vi]. Trả lời 2 phần: sàng lọc - tư vấn gia đình." *Dùng khi: khám học đường, y tế trường học, phụ huynh lo con nghiện game/thuốc.*

**GL.54. Tiêm chủng trẻ em và lịch bắt kịp.** "Theo Current Practice Guidelines in Primary Care 2020, phụ lục Immunization Schedule (CDC) và Section 2 chương Immunizations Infants/Children: lịch vaccine cơ bản cho trẻ [tuổi, đã tiêm mũi nào, bỏ mũi nào], khoảng cách tối thiểu và lịch bắt kịp (catch-up), chống chỉ định thật và chống chỉ định giả (sốt nhẹ/sổ mũi có hoãn không). Ghi rõ phải đối chiếu lịch TCMR Việt Nam hiện hành." *Dùng khi: rà soát trẻ bỏ mũi, tiêm vét, phụ huynh hỏi con ốm có tiêm được không.*

**GL.55. Dấu hiệu nguy hiểm mẹ và bé phải chuyển ngay.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1/3 chương thai sản và nhi, từ thông tin [thai phụ/trẻ, tuổi/tuổi thai, triệu chứng, sinh hiệu], hãy: 1) liệt kê dấu hiệu nguy hiểm theo sách, 2) phân loại theo dõi tại trạm/chuyển huyện/cấp cứu, 3) viết hướng dẫn sơ cứu và vận chuyển an toàn. Ngắn gọn 1 trang." *Dùng khi: trực trạm, thăm hộ có mẹ/bé ốm, viết giấy chuyển tuyến.*

## NHÓM 20. NGƯỜI CAO TUỔI, ĐA BỆNH VÀ CHĂM SÓC GIẢM NHẸ

*Nguồn chắt lọc: Section 1 chương 12, Section 2 chương 23, Section 3 chương 27 (Care of the Older Adult), phụ lục Functional Assessment, Geriatric Depression Scale, 10-year cardiac/stroke risk.*

**GL.56. Sàng lọc sa sút trí tuệ, trầm cảm, té ngã, loãng xương, mắt.** "Theo Current Practice Guidelines in Primary Care 2020, Section 1 chương Older Adults: sàng lọc sa sút trí tuệ bằng công cụ nào, thang trầm cảm người già GDS hỏi gì, đánh giá nguy cơ té ngã và loãng xương (ai đo DXA), sàng lọc khiếm thị/glaucoma/đục thủy tinh thể khi nào. Cụ: [tuổi, quên/lẫn, ngã, đau xương, nhìn mờ]. Xuất bảng 5 sàng lọc." *Dùng khi: khám sức khỏe người cao tuổi, gia đình kêu cụ lẫn.*

**GL.57. Đa thuốc và đánh giá chức năng người già.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Care of the Older Adult và phụ lục Functional Assessment: rà soát đơn thuốc của cụ [tuổi, bệnh, danh sách thuốc đã mã hóa]: thuốc nào nguy cơ cao ở người già (ngã, lú lẫn, hạ HA/đường), tương tác cần hỏi bác sĩ, đánh giá ADL/IADL (ăn, tắm, đi lại, uống thuốc), đề xuất đơn giản hóa và lịch tái khám. Không tự ý bỏ thuốc, chỉ đề xuất để bác sĩ duyệt." *Dùng khi: cụ uống 5–10 loại thuốc, con cháu lo uống nhầm.*

**GL.58. Lái xe an toàn và phòng tai nạn người già.** "Theo Current Practice Guidelines in Primary Care 2020, Section 2 chương Driving Risk và Falls: dấu hiệu nào nên hạn chế/ngừng lái xe (mắt, phản xạ, sa sút, thuốc), cách nói chuyện với cụ và gia đình, sửa nhà phòng ngã (tay vịn, chống trơn, ánh sáng, giường/toilet). Hoàn cảnh: [tuổi, bệnh, còn lái xe máy/không, nhà mấy tầng]." *Dùng khi: gia đình lo cụ đi xe không an toàn, cụ mới ngã trong nhà.*

**GL.59. Lú lẫn cấp sau mổ, dinh dưỡng và ống ăn trong sa sút nặng.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Delirium Postoperative và Dementia Feeding Tubes: phân biệt lú lẫn cấp với sa sút mạn, nguyên nhân hay gặp (nhiễm trùng, thuốc, mất nước), khi nào đặt/không đặt ống ăn cho sa sút giai đoạn cuối theo sách, tư vấn gia đình về ăn uống thoải mái và chăm sóc tại nhà. Ca: [tuổi, sau mổ/sốt/bỏ ăn, sa sút]." *Dùng khi: cụ lú lẫn đột ngột, gia đình hỏi có nên đặt ống ăn không.*

**GL.60. Chăm sóc giảm nhẹ người bệnh nặng giai đoạn cuối.** "Theo Current Practice Guidelines in Primary Care 2020, Section 3 chương Palliative Care of Dying Adults: nguyên tắc giảm đau và khó thở giai đoạn cuối theo bậc thang, chăm sóc miệng/da/táo bón, hỗ trợ tâm lý gia đình, khi nào chuyển tuyến trên và khi nào chăm sóc tại nhà. Người bệnh: [tuổi, bệnh, đau/khó thở, ăn uống]. Viết kế hoạch chăm sóc 1 tuần cho gia đình." *Dùng khi: chăm sóc người ung thư/K giai đoạn cuối tại nhà.*

---

## PHỤ LỤC. ĐỐI CHIẾU NHANH SÁCH → NHÓM PROMPT

| Section trong sách | Chương chính | Nhóm prompt |
|---|---|---|
| Section 1 Screening | Tim mạch, vú, nội tiết, tiêu hóa, tiết niệu, hô hấp, thận | Nhóm 14 (GL.1–GL.10) |
| Section 2 Prevention | ASCVD, đột quỵ, VTE, ung thư, vaccine/cúm, té ngã, thai sản | Nhóm 15 (GL.11–GL.20) |
| Section 3 Management người lớn | THA, ĐTĐ, tim, hen/COPD, thận, tiêu hóa, cơ xương, TMH, máu, thần kinh, hô hấp | Nhóm 16 (GL.21–GL.32) |
| Behavioral Health (cả 3 sections) | Rượu, trầm cảm, lo âu, ma túy, thuốc lá, opioid, tự tử | Nhóm 17 (GL.33–GL.38) |
| Infectious (cả 3 sections) | HIV, lao, viêm gan, STI, cúm, NKH, UTI, da | Nhóm 18 (GL.39–GL.45) |
| Mẹ–Trẻ (cả 3 sections) | Khám thai, GDM, tiền sản giật, tránh thai, sinh non, sơ sinh, nhi, tiêm chủng | Nhóm 19 (GL.46–GL.55) |
| Người cao tuổi (cả 3 sections) | Sa sút, té ngã, loãng xương, đa thuốc, giảm nhẹ | Nhóm 20 (GL.56–GL.60) |
| Phụ lục sách | Nguy cơ tim/mạch 10 năm, HA trẻ em, BMI, GDS, lịch tiêm, M-CHAT | Rải trong GL.10, GL.36, GL.53–GL.57 |

*Gợi ý triển khai vào app: giữ nguyên 13 nhóm YT cũ, thêm 7 nhóm mới (slug: sang-loc-nguoi-lon, du-phong-vaccine, quan-ly-benh-nguoi-lon, tam-than-nghien-chat, truyen-nhiem-hiv-lao, me-tre-so-sinh, nguoi-cao-tuoi). Seed mã GL.1–GL.60 nối tiếp sau YT.128.*
