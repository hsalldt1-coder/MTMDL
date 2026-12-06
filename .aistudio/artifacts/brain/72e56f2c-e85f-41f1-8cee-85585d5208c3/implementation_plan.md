# Nâng Cấp Giao Diện Quân Đội, Chuyển Đổi Word → PDF & Tab Tạo QR (ME-QR.com)

Mở rộng ứng dụng **Mỗi Tuần Một Điều Luật** với không gian chuyển đổi văn bản Word sang PDF chuẩn A4, tab chuyên biệt kết nối **ME-QR.com** (kèm bộ tạo QR tích hợp sẵn) và nâng cấp giao diện mang phong thái chỉ huy – văn thư chính quy của **Trung đoàn 2, Sư đoàn 3 Sao Vàng**, trong khi giữ nguyên 100% file Word (`.docx`) thuần túy không nhúng mã QR.

---

## User Review & Critical Decisions

> [!IMPORTANT] Các lựa chọn đã thống nhất sau bước làm rõ yêu cầu:

- **Văn bản Word (`.docx`) thuần 100%**: Loại bỏ hoàn toàn phần nhúng mã QR trong file Word xuất ra và trong bản xem trước A4, đảm bảo văn bản nộp và lưu trữ đúng tuyệt đối quy chuẩn văn thư quân đội.
- **Tab Tạo QR & Kết nối ME-QR.com**: Do trang `me-qr.com` áp dụng chính sách bảo mật `X-Frame-Options: SAMEORIGIN` (chặn nhúng iframe từ website ngoài), tab mới cung cấp quy trình 1 chạm **mở ME-QR.com sang tab trình duyệt mới** (trỏ thẳng vào mục tạo QR từ PDF) **kèm bộ tạo mã QR tích hợp sẵn** ngay trong tab (kết hợp cả liên kết đọc di động và văn bản thuần Offline).
- **Chuyển đổi sang PDF linh hoạt**: Hỗ trợ cả hai nguồn — (1) xuất trực tiếp biên bản đang soạn ra file PDF, và (2) tải lên bất kỳ file Word (`.docx`) nào đã chỉnh sửa để chuyển đổi sang PDF A4 sắc nét.
- **Định dạng xuất PDF cho 4 tuần**: Cho phép tải **PDF riêng từng tuần (Tuần 1 đến Tuần 4)** hoặc **1 file PDF gộp chung cả 4 tuần** để đưa lên `me-qr.com` tạo mã QR nhanh chóng.

---

## 1. Overview & Core Concept

- **Bài toán giải quyết**: Để tạo mã QR cho tài liệu trên `me-qr.com`, người dùng cần định dạng PDF nhẹ, rõ nét, không vỡ bố cục bảng quốc hiệu khi đưa lên điện thoại. Thay vì phải cài thêm phần mềm chuyển đổi bên ngoài, ứng dụng tích hợp sẵn bộ kết xuất PDF chuẩn A4 và trình chuyển đổi `.docx` → `.pdf` ngay cạnh luồng mở `me-qr.com`.
- **Đối tượng sử dụng**: Chính trị viên, Chính trị viên phó và cán bộ văn thư tại các Đại đội, Tiểu đoàn thuộc Trung đoàn 2, Sư đoàn 3.
- **Giá trị cốt lõi**: Một quy trình khép kín từ nạp ảnh hướng dẫn → xuất file Word chuẩn → xuất/đổi sang PDF dung lượng nhẹ → tạo mã QR qua ME-QR.com hoặc tạo QR Offline tại chỗ.

---

## 2. User Experience & Visual Design

### Luồng thao tác người dùng

1. **Tab `Soạn biên bản` (Giữ tinh gọn & nâng cấp thẩm mỹ)**:
   - Cột trái gồm 2 khối rõ ràng: **01. Thông tin đơn vị & Người ký** và **02. Tài liệu hướng dẫn đầu vào** (nút *"Phân tích và tạo tài liệu"*).
   - Cột phải hiển thị **Bản xem trước A4 thuần Word** (không có QR bên trong) với thanh chuyển Tuần 1–4, xem cả 4 tuần, nút tải nhanh PDF tuần đang xem hoặc tải Word riêng từng tuần.
2. **Tab `Chuyển PDF & Tạo QR` (Tab mới cạnh `Soạn biên bản`)**:
   - **Khu vực 1 — Xuất & Chuyển đổi sang PDF chuẩn bị cho ME-QR**:
     - *Từ biên bản đang soạn*: Các nút tải ngay **PDF gộp cả 4 tuần** hoặc tải riêng từng file **PDF Tuần 1, Tuần 2, Tuần 3, Tuần 4** (dung lượng nhẹ, chữ vector sắc nét để upload lên ME-QR tức thì).
     - *Chuyển đổi file Word (`.docx`) bất kỳ sang PDF*: Vùng kéo thả tệp `.docx` từ máy tính, đọc toàn bộ cấu trúc đoạn văn/bảng biểu/căn lề và xuất ra file `.pdf` A4 chuẩn tiếng Việt.
   - **Khu vực 2 — Kết nối ME-QR.com & Tạo QR tích hợp sẵn**:
     - *Thẻ hướng dẫn quy trình ME-QR.com*: Tóm tắt 3 bước thao tác + nút **"Mở ME-QR.com (Tab mới)"** để tải PDF vừa xuất lên tạo QR và tải ảnh về.
     - *Bộ tạo QR tích hợp sẵn (Hoạt động ngay tại chỗ)*: Chuyển đổi linh hoạt giữa chế độ **Liên kết mở đọc & tải Word** (4 mã cho Tuần 1–4) và **Văn bản thuần Offline** (tự động tách Phần 1/2, 2/2 với điều luật dài), cho phép tải từng ảnh PNG hoặc **tờ A4 tổng hợp mã QR** in dán bảng tin.
3. **Tab `Lịch sử cục bộ`**: Quản lý các bộ biên bản đã lưu trên trình duyệt.

### Bản sắc thị giác chuẩn quân đội chính quy

- **Định hướng thẩm mỹ**: Phong cách Sở chỉ huy – Văn phòng Chính trị **Trung đoàn 2, Sư đoàn 3 Sao Vàng**: nghiêm trang, vững chãi, kỷ luật, loại bỏ hoàn toàn các chi tiết trang trí thừa.
- **Bảng màu 60-30-10 nâng cấp**:
  - *60% Nền trung tính*: Trắng ngà văn thư (`#F4F6F2`) và trắng tinh khiết (`#FFFFFF`) cho tờ văn bản A4 và vùng nhập liệu.
  - *30% Cấu trúc & Khung chỉ huy*: Thanh đầu trang xanh quân phục đậm (`#153322`) với đường viền vàng sao mảnh (`#C89216`), bề mặt phụ xanh xám nhạt (`#E8EDE8`), đường kẻ mảnh `1px` (`#CDD7CE`).
  - *10% Điểm nhấn hành động*: Xanh lá quân đội (`#1E4D33`) cho nút hành động chính, vàng đồng (`#B57F0C`) cho biểu trưng Sao Vàng và chỉ mục bước.
- **Phông chữ & Thanh điều hướng**:
  - Giữ cặp phông Việt hóa sắc nét `Plus Jakarta Sans` (tiêu đề), `Public Sans` (nội dung) và `JetBrains Mono` (`tabular-nums` cho số liệu, ngày tháng).
  - Thanh đầu trang 1 hàng 3 vùng cân đối: Biểu trưng Sao Vàng & Tên ứng dụng — 3 tab điều hướng (`Soạn biên bản`, `Chuyển PDF & Tạo QR`, `Lịch sử cục bộ`) — Nút chính (`Tải file Word 4 tuần`).
  - Chân trang giữ nguyên dòng ghi nhận: **Design By N.V.DO — No Copyright 2026**.

---

## 3. Key Product Decisions & Trade-Offs

- **Mở `me-qr.com` ở tab mới kết hợp bộ tạo QR tích hợp sẵn thay vì ép khung iframe bị chặn**:
  - *Lý do*: Máy chủ `me-qr.com` trả về header `X-Frame-Options: SAMEORIGIN`, khiến mọi trình duyệt chặn hiển thị bên trong iframe trên tên miền khác. Mở qua liên kết tab mới an toàn (`rel="noopener noreferrer"`) giúp người dùng thao tác trực tiếp đầy đủ tính năng upload PDF của ME-QR, đồng thời bộ tạo QR tích hợp sẵn bên dưới bảo đảm luôn có ảnh QR dùng ngay kể cả khi mất mạng.
- **Kết xuất PDF vector trực tiếp phía trình duyệt (hỗ trợ đầy đủ dấu tiếng Việt)**:
  - *Lý do*: Thay vì chụp ảnh màn hình DOM dễ nặng hàng chục MB (vượt giới hạn dung lượng upload miễn phí của ME-QR) và bị mờ khi phóng to, ứng dụng dựng PDF vector chuẩn A4 bằng thư viện tạo PDF nhúng phông chữ hỗ trợ tiếng Việt đầy đủ. File PDF xuất ra nhẹ (chỉ vài chục KB), chữ nét căng khi phóng to trên điện thoại và tải lên ME-QR trong chưa đầy 1 giây.

---

## 4. Technical Architecture & Data Strategy

### Sơ đồ kiến trúc xử lý Word → PDF & QR

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                     TRÌNH DUYỆT (React + TypeScript)                     │
│                                                                          │
│  [1. Dữ liệu soạn thảo 4 Tuần] ──┬──▶ Xuất Word (.docx) thuần (0% QR)   │
│                                  │                                       │
│                                  ├──▶ Bộ kết xuất PDF vector A4          │
│                                  │      ├─ Từng tuần (Tuần 1..4 .pdf)   │
│                                  │      └─ Gộp 4 tuần (4 trang .pdf)     │
│                                  │                                       │
│  [2. Tải lên file .docx bất kỳ] ─┴──▶ Phân tích cấu trúc XML trong .docx │
│                                       (bảng quốc hiệu, đoạn, in đậm/nghiêng)
│                                       └──▶ Chuyển sang file .pdf chuẩn A4│
│                                                                          │
│  [3. Tab Chuyển PDF & Tạo QR]                                            │
│       ├─ Cổng mở ME-QR.com (Tab mới) để upload PDF vừa xuất              │
│       └─ Bộ tạo QR sẵn tại chỗ (Phương án 1 Link & Phương án 2 Offline)  │
└──────────────────────────────────────────────────────────────────────────┘
```

### Xử lý chuyển đổi `.docx` sang `.pdf`

- **Đối với biên bản đang soạn**: Dùng chung dữ liệu chuẩn hóa (`UnitProfile` + `GuidanceDocument`) để dựng PDF vector A4 với đúng bố cục 2 cột Quốc hiệu/Đơn vị, ngày tháng nghiêng bên phải, tiêu đề, các dòng *Căn cứ*, *Thời gian*, *Nội dung* và khối chữ ký người tổng hợp — đảm bảo đồng nhất tuyệt đối với file `.docx`.
- **Đối với file `.docx` tải lên từ máy tính**: Đọc cấu trúc OpenXML bên trong file `.docx` (bằng thư viện giải nén ZIP + phân tích các phần tử bảng `w:tbl`, đoạn văn `w:p`, định dạng `bold`/`italic`/`underline`, căn lề `center`/`right`/`both`/`left`, thụt đầu dòng và ngắt trang) để tái tạo thành file `.pdf` A4 giữ nguyên cấu trúc bảng biểu và văn bản tiếng Việt.
- **Lưu trữ & Bảo mật**: Mọi thao tác chuyển đổi Word sang PDF và tạo QR diễn ra 100% cục bộ trên trình duyệt của người dùng, không gửi tài liệu nội bộ ra máy chủ ngoài khi chuyển đổi định dạng.
