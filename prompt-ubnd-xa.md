# CÂU LỆNH AI CHO CÔNG CHỨC PHỤ TRÁCH Y TẾ CẤP XÃ

## Dùng tại UBND xã: thẩm định hồ sơ, tham mưu chính sách, quản lý nhà nước

  ----------------------------------- -----------------------------------
  **Nguồn**                             task.txt (10 nhóm việc của công
                                        chức phụ trách y tế cấp xã, đã
                                        đối chiếu bản mô tả vị trí việc làm)

  **Đối tượng**                         Công chức UBND xã/phường phụ trách
                                        y tế, kiêm bảo trợ xã hội, người
                                        cao tuổi, trẻ em, BHYT, an toàn
                                        thực phẩm, phòng chống dịch

  **Cách dùng**                       Tìm prompt theo việc cần làm, chép
                                        nguyên văn, thay phần trong [...]
                                        rồi gửi cho AI. Làm theo từng
                                        bước, xác nhận xong mới sang bước
                                        tiếp theo
  ----------------------------------- -----------------------------------

**Quy ước trong thư viện này:**

- Mỗi prompt có mã số riêng (UB.1, UB.2...) để tiện trao đổi khi tập huấn.
- Phần trong [...] là chỗ điền thông tin thật của đơn vị mình (tên xã, loại chế độ, số liệu đã ẩn danh).
- Mỗi prompt ghi rõ công cụ nên dùng: NotebookLM (lập thư viện văn bản), ChatGPT (đọc, phân tích, soạn thảo), Excel (theo dõi, đối chiếu số liệu).

**5 quy tắc an toàn (đọc trước khi dùng):**

1.  AI hỗ trợ lập bảng kiểm, đối chiếu và soạn dự thảo. Việc thẩm định, xác nhận đối tượng đủ điều kiện hưởng chế độ và quyết định cuối cùng thuộc trách nhiệm của người, cơ quan có thẩm quyền.
2.  Không dán họ tên, địa chỉ, số CCCD, số tài khoản ngân hàng, tình trạng khuyết tật, hồ sơ trẻ em của người thật vào AI công cộng; luyện trước bằng biểu mẫu trống và dữ liệu giả định.
3.  Mọi căn cứ pháp lý AI nêu ra phải kiểm tra lại tình trạng hiệu lực. Nội dung chưa đủ cơ sở phải ghi CẦN XÁC MINH, không được tự kết luận.
4.  Hồ sơ thật chỉ xử lý trên hệ thống được phép, theo đúng trách nhiệm và quyền truy cập.
5.  Kết luận chuyên môn (mức độ khuyết tật, kiểm tra ATTP, đánh giá dịch tễ) do Hội đồng và cơ quan chuyên môn quyết định; AI không thay thế.

**Cách làm chung cho mọi nhóm việc:**

XÁC ĐỊNH ĐÚNG NHIỆM VỤ → CHUẨN BỊ NGUỒN → GIAO AI XỬ LÝ → KIỂM TRA → HOÀN THIỆN SẢN PHẨM.

#### NHÓM 1. Trợ giúp xã hội, hưu trí xã hội và mai táng phí

**UB.1. Bảng kiểm hồ sơ trợ cấp xã hội và hưu trí xã hội.** Tôi là công chức phụ trách lĩnh vực y tế và trợ giúp xã hội tại UBND xã [tên xã]. Tôi cần xây dựng bảng kiểm phục vụ việc tiếp nhận, thẩm định hồ sơ [ghi rõ loại chế độ hoặc thủ tục]. Tôi cung cấp: 1. Các văn bản quy định điều kiện, trình tự, thành phần hồ sơ và thẩm quyền giải quyết [dán văn bản]. 2. Mẫu đơn, biểu mẫu và hướng dẫn thủ tục đã được công bố. 3. Quy định chức năng, nhiệm vụ và bảng phân công công việc hiện hành. 4. Mẫu tờ trình, quyết định hoặc văn bản tham mưu được phép sử dụng. Hãy hỗ trợ tôi theo các bước: B1. Đọc tài liệu, liệt kê đầy đủ văn bản đã đọc và xác định nội dung nào cần kiểm tra tình trạng hiệu lực. B2. Tổng hợp điều kiện áp dụng, thành phần hồ sơ, trình tự, thời hạn giải quyết và thẩm quyền. Mỗi nội dung phải có căn cứ cụ thể. B3. Lập bảng kiểm gồm: STT, nội dung cần kiểm tra, điều kiện hoặc yêu cầu, giấy tờ làm căn cứ, điều khoản quy định, kết quả kiểm tra và nội dung cần xác minh. B4. Kiểm tra bảng với một tình huống giả định không sử dụng dữ liệu cá nhân thật. Chỉ rõ trường hợp nào chưa đủ căn cứ kết luận. B5. Sau khi tôi xác nhận bảng kiểm, xây dựng danh mục hồ sơ cần bổ sung và khung tờ trình theo mẫu. B6. Chỉ soạn dự thảo văn bản sau khi tôi đã xác nhận kết quả thẩm định và thông tin được phép sử dụng. Yêu cầu: Không tự tạo căn cứ pháp lý hoặc điều kiện hưởng chế độ. Không tự xác định một cá nhân đủ điều kiện khi chưa có kết quả thẩm định. Không tự thay đổi mức trợ cấp, thời hạn, thông tin hồ sơ. Phân biệt rõ dữ liệu giả định với hồ sơ thật. Nội dung chưa đủ cơ sở phải ghi CẦN XÁC MINH. Thực hiện từng bước, chờ tôi xác nhận rồi mới chuyển sang bước tiếp theo. *Dùng khi: bắt đầu tiếp nhận một loại thủ tục mới (trợ cấp hằng tháng, hưu trí xã hội, mai táng phí), cần bảng kiểm để thẩm định thống nhất.* *Công cụ: NotebookLM, ChatGPT.*

**UB.2. Dự thảo tờ trình và quyết định hưởng trợ cấp sau thẩm định.** Tôi là công chức phụ trách lĩnh vực y tế và trợ giúp xã hội tại UBND xã [tên xã]. Tôi đã có kết quả thẩm định hồ sơ [ghi rõ loại chế độ: trợ cấp xã hội hằng tháng / hưu trí xã hội / mai táng phí] do người có trách nhiệm xác nhận, và cần soạn dự thảo tờ trình, quyết định [hưởng / điều chỉnh / thôi hưởng]. Tôi cung cấp: 1. Mẫu tờ trình, quyết định được phép sử dụng [dán văn bản]. 2. Kết quả thẩm định đã xác nhận và danh mục giấy tờ làm căn cứ (đã ẩn thông tin định danh cá nhân). Hãy: B1. Đối chiếu kết quả thẩm định với mẫu, liệt kê các mục còn thiếu thông tin và ghi CẦN XÁC MINH. B2. Soạn khung dự thảo đúng thể thức hành chính, giữ nguyên mọi con số, mức hưởng, thời hạn trong tài liệu tôi cung cấp, tuyệt đối không tự sửa. B3. Liệt kê từng điểm chưa khớp (căn cứ, nơi nhận, chữ ký) để tôi soát trước khi trình ký. Thực hiện từng bước, chờ tôi xác nhận rồi mới chuyển sang bước tiếp theo. *Dùng khi: đã có kết quả thẩm định được xác nhận, cần soạn dự thảo tờ trình, quyết định trình lãnh đạo.* *Công cụ: ChatGPT.*

**UB.3. Bảng theo dõi đối tượng bảo trợ xã hội và tiến độ chi trả.** Tôi là công chức phụ trách lĩnh vực y tế và trợ giúp xã hội tại UBND xã [tên xã]. Tôi cần thiết kế bảng theo dõi đối tượng bảo trợ xã hội và tiến độ chi trả trên Excel. Hãy: B1. Đề xuất các trường dữ liệu cần theo dõi theo quy trình chính thức (mã đối tượng, nhóm chính sách, tình trạng hồ sơ, kỳ chi trả...), lưu ý không đưa số định danh, số tài khoản ngân hàng vào nội dung gửi AI kiểm tra. B2. Thiết kế biểu mẫu tổng hợp kèm công thức đối chiếu (phát hiện trùng lặp, trường còn thiếu, thay đổi giữa các kỳ). B3. Từ bảng dữ liệu tổng hợp đã được xác nhận và ẩn danh mà tôi cung cấp [dán bảng số liệu đã mã hóa], hãy tổng hợp số lượng đối tượng theo nhóm chính sách, tình trạng xử lý và tiến độ chi trả, chỉ rõ dòng nào bất thường để tôi đối chiếu lại sổ gốc. Không tự ý sửa số liệu. *Dùng khi: hằng tháng, hằng quý cần đối chiếu danh sách đối tượng và tiến độ chi trả trợ giúp xã hội.* *Công cụ: ChatGPT, Excel.*

#### NHÓM 2. Người khuyết tật, người cao tuổi và trẻ em

**UB.4. Chuẩn bị họp Hội đồng xác định mức độ khuyết tật.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã], được phân công tham mưu hoạt động của Hội đồng xác định mức độ khuyết tật. Tôi cung cấp các quy định, mẫu biểu công khai về trình tự xác định mức độ khuyết tật và giới thiệu giám định y khoa [dán văn bản]. Hãy: B1. Lập danh mục những việc cần chuẩn bị trước, trong và sau cuộc họp Hội đồng, kèm căn cứ và thời hạn từng việc. B2. Xây dựng bảng theo dõi tiến độ xử lý từng hồ sơ (mã hồ sơ, bước hiện tại, giấy tờ còn thiếu, hạn phải xong). B3. Soạn khung biên bản họp, giấy giới thiệu giám định y khoa và các mẫu văn bản phục vụ cuộc họp theo đúng mẫu tôi cung cấp. Lưu ý: không tự xác định mức độ khuyết tật của bất kỳ cá nhân nào, không thay thế kết luận của Hội đồng và cơ quan chuyên môn. Nội dung chưa đủ căn cứ phải ghi CẦN XÁC MINH. *Dùng khi: chuẩn bị kỳ họp Hội đồng xác định mức độ khuyết tật, cần checklist và biểu mẫu đầy đủ.* *Công cụ: ChatGPT, NotebookLM.*

**UB.5. Kế hoạch mừng thọ, chúc thọ người cao tuổi.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã]. Tôi cần tham mưu tổ chức hoạt động mừng thọ, chúc thọ người cao tuổi năm [năm]. Tôi cung cấp văn bản chỉ đạo, kế hoạch cấp trên và biểu mẫu được phép sử dụng [dán văn bản]. Hãy: B1. Xác định nhiệm vụ, mốc thời gian, đơn vị phối hợp và sản phẩm phải hoàn thành. B2. Soạn dự thảo kế hoạch triển khai, bảng tiến độ và danh mục tài liệu cần chuẩn bị. B3. Khi tôi cung cấp số liệu tổng hợp đã được kiểm tra [dán bảng số liệu], hãy hỗ trợ lập báo cáo kết quả thực hiện. *Dùng khi: đầu năm hoặc trước đợt mừng thọ, chúc thọ người cao tuổi của xã.* *Công cụ: ChatGPT, Excel.*

**UB.6. Kế hoạch Tháng hành động vì trẻ em và Tết Trung thu.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã]. Tôi cần tham mưu tổ chức [Tháng hành động vì trẻ em / Tết Trung thu / chương trình chăm sóc, bảo vệ trẻ em]. Tôi cung cấp văn bản chỉ đạo, kế hoạch cấp trên và biểu mẫu được phép sử dụng [dán văn bản]. Hãy: B1. Xác định nhiệm vụ, mốc thời gian, đơn vị phối hợp và sản phẩm phải hoàn thành. B2. Soạn dự thảo kế hoạch triển khai, bảng tiến độ và danh mục tài liệu cần chuẩn bị. B3. Khi tôi cung cấp số liệu tổng hợp đã được kiểm tra [dán bảng số liệu], hãy hỗ trợ lập báo cáo kết quả. Lưu ý: với hồ sơ liên quan đến trẻ em, đặc biệt trẻ em cần bảo vệ, phải tuân thủ nghiêm yêu cầu bảo mật thông tin; không đưa thông tin định danh trẻ em vào nội dung làm việc với AI. *Dùng khi: trước Tháng hành động vì trẻ em, Tết Trung thu hoặc chương trình bảo vệ trẻ em.* *Công cụ: ChatGPT, Excel.*

#### NHÓM 3. Phòng chống tệ nạn xã hội

**UB.7. Kế hoạch tuyên truyền và phối hợp phòng chống tệ nạn xã hội.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã], được phân công tham mưu phòng, chống [ma túy / mại dâm / mua bán người]. Tôi cung cấp các văn bản công khai về trách nhiệm của chính quyền cấp xã và cơ chế phối hợp liên ngành [dán văn bản]. Hãy: B1. Chuyển nội dung chỉ đạo thành bảng nhiệm vụ cần triển khai (việc, căn cứ, thời hạn, đơn vị phối hợp). B2. Soạn dự thảo kế hoạch tuyên truyền, kế hoạch phối hợp hoặc văn bản triển khai theo đúng mẫu. Lưu ý: không đưa hồ sơ vụ việc, thông tin người bị hại hoặc dữ liệu cá nhân nhạy cảm vào nội dung làm việc với AI. *Dùng khi: đầu năm hoặc khi có chỉ đạo mới về phòng chống tệ nạn xã hội cần triển khai.* *Công cụ: ChatGPT, NotebookLM.*

**UB.8. Báo cáo kết quả phòng chống tệ nạn xã hội.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã]. Tôi cần tổng hợp báo cáo [tháng / quý / năm] về phòng, chống tệ nạn xã hội. Tôi cung cấp số liệu, kết quả hoạt động đã được phép sử dụng [dán bảng số liệu]. Hãy: B1. Sắp xếp số liệu thành bảng gọn theo đúng biểu mẫu báo cáo. B2. Viết đoạn nhận xét (kết quả nổi bật, tồn tại, kiến nghị) theo văn phong báo cáo hành chính, giữ nguyên mọi con số. B3. Chỉ ra điểm bất thường (số nhảy vọt, tổng không khớp, thiếu dữ liệu) để tôi đối chiếu lại, không tự ý sửa số. Lưu ý: không đưa hồ sơ vụ việc hoặc thông tin định danh cá nhân vào nội dung gửi AI xử lý. *Dùng khi: cuối kỳ báo cáo phòng chống tệ nạn xã hội của xã.* *Công cụ: ChatGPT, Excel.*

#### NHÓM 4. An toàn thực phẩm, dược và thiết bị y tế

**UB.9. Kế hoạch bảo đảm an toàn thực phẩm và chuẩn bị kiểm tra liên ngành.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã]. Tôi cần tham mưu công tác bảo đảm an toàn thực phẩm [năm / đợt cao điểm]. Tôi cung cấp kế hoạch của cấp trên và các quy định công khai về an toàn thực phẩm [dán văn bản]. Hãy: B1. Lập bảng những nhiệm vụ cấp xã cần tham mưu, xác định căn cứ, thời hạn và đơn vị phối hợp. B2. Soạn dự thảo kế hoạch triển khai. B3. Lập danh mục công việc chuẩn bị cho đoàn kiểm tra hoặc hoạt động kiểm tra liên ngành (hồ sơ, lực lượng, hậu cần). Lưu ý: AI không thay thế hoạt động kiểm tra thực địa, kết luận chuyên môn hoặc xử lý vi phạm. *Dùng khi: đầu năm, dịp lễ Tết hoặc trước đợt kiểm tra an toàn thực phẩm.* *Công cụ: ChatGPT, NotebookLM.*

**UB.10. Bảng theo dõi văn bản thu hồi dược, mỹ phẩm, thiết bị y tế.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã]. Tôi cần theo dõi các văn bản về dược, mỹ phẩm và trang thiết bị y tế (thông báo thu hồi, đình chỉ lưu hành, cung ứng, quản lý). Tôi cung cấp văn bản chính thức được phép sử dụng [dán văn bản]. Hãy: B1. Trích xuất thông tin quan trọng: tên sản phẩm, số đăng ký hoặc số lô (nếu văn bản có nêu), nội dung yêu cầu, thời hạn và cơ quan ban hành. B2. Lập bảng theo dõi từng văn bản, nhiệm vụ phối hợp của cấp xã và tình trạng xử lý. Lưu ý: với thông báo thu hồi hoặc đình chỉ, tôi sẽ kiểm tra trực tiếp nguồn chính thức và phạm vi áp dụng; kết quả AI chỉ dùng để theo dõi, không làm căn cứ duy nhất. *Dùng khi: khi nhận thông báo thu hồi, đình chỉ lưu hành thuốc, mỹ phẩm, thiết bị y tế.* *Công cụ: ChatGPT, Excel.*

**UB.11. Dự thảo văn bản triển khai và báo cáo an toàn thực phẩm, dược.** Tôi là công chức phụ trách lĩnh vực y tế tại UBND xã [tên xã]. Tôi cần dự thảo [văn bản triển khai thông báo thu hồi / báo cáo kết quả công tác an toàn thực phẩm, dược]. Tôi cung cấp nội dung chỉ đạo đã được xác minh cùng biểu mẫu, số liệu tổng hợp đã được xác nhận [dán văn bản]. Hãy: B1. Tóm tắt nhiệm vụ, thời hạn và sản phẩm phải hoàn thành từ nội dung chỉ đạo. B2. Soạn dự thảo văn bản triển khai hoặc báo cáo đúng thể thức, giữ nguyên mọi con số và tên sản phẩm, không tự thêm bớt. B3. Liệt kê các điểm cần tôi kiểm tra lại với nguồn chính thức trước khi trình ký. *Dùng khi: sau khi có chỉ đạo hoặc số liệu an toàn thực phẩm, dược đã xác minh.* *Công cụ: ChatGPT.*
