# Cải Tiến Giao Diện Modern Military Glassmorphism Toàn Ứng Dụng

Nâng cấp toàn bộ giao diện và trải nghiệm người dùng của hệ thống **Mỗi Tuần Một Điều Luật** theo phong cách **Modern Military Glassmorphism**, kết hợp nền sáng dịu với thanh điều hướng kính mờ xanh quân đội tối, điểm nhấn vàng ánh kim, các thẻ `rounded-2xl` đổ bóng `shadow-xl` và không gian làm việc 2 cột mở rộng `1600px` tỷ lệ `45% / 55%` thoáng đãng, sắc nét.

---

## User Review & Critical Decisions

> [!IMPORTANT] Các lựa chọn thiết kế đã được xác nhận trong bước làm rõ:
> - **Tông nền tổng thể**: **Nền sáng dịu kết hợp header kính tối** — giữ không gian đọc/soạn thảo thoáng sáng, dịu mắt với bảng màu xanh ô-liu nhạt, trong khi thanh tiêu đề trên cùng dùng kính mờ xanh quân đội đậm (`backdrop-blur-xl`) và viền vàng ánh kim sắc nét.
> - **Bố cục 2 cột soạn thảo**: **Khung rộng 1600px, tỷ lệ 45% Nhập liệu và 55% Xem trước A4** — tăng không gian thở cho cả biểu mẫu cấu hình đơn vị và trang giấy A4 xem trước.
> - **Phạm vi đồng bộ**: **Toàn bộ các tab và hộp thoại** — áp dụng thống nhất trên *Soạn biên bản*, *Chuyển PDF & Tạo QR*, *Bảng tin quân sự*, *Lịch sử cục bộ*, trình đọc di động khi quét QR và hộp thoại xuất QR.

---

## 1. Overview & Core Concept

- **Mục tiêu trải nghiệm**: Nâng tầm công cụ hành chính – chính trị cấp đại đội/trung đoàn thành một không gian làm việc hiện đại, uy nghiêm nhưng vẫn nhẹ nhàng, dễ quan sát khi xử lý văn bản pháp luật và tin tức quân sự hằng ngày.
- **Đối tượng sử dụng**: Cán bộ chính trị, chỉ huy đơn vị thuộc Trung đoàn 2, Sư đoàn 3 sử dụng trên máy tính văn phòng màn hình rộng lẫn thiết bị di động khi quét mã QR.
- **Giá trị cốt lõi**: Bảo toàn nguyên vẹn toàn bộ nghiệp vụ hiện có (xuất Word thuần chuẩn thể thức, chuyển đổi PDF, mở ME-QR.com, tạo mã QR tức thì, đọc bảng tin quân sự RSS thời gian thực, lưu lịch sử cục bộ) trong một diện mạo đồng nhất, độ tương phản cao và phản hồi thao tác mượt mà.

---

## 2. User Experience & Visual Design

### Visual Identity & Theme Tokens
- **Phong cách chủ đạo**: *Modern Military Glassmorphism* — bề mặt kính mờ bán trong suốt kết hợp đường nét kỷ luật quân đội và ánh kim vàng đồng.
- **Hệ màu 60–30–10**:
  - **60% Nền không gian làm việc (Canvas)**: Nền sáng xanh xám ô-liu dịu mắt (`#EEF2EC`) điểm các vùng sáng khuếch tán nhẹ (`radial-gradient` xanh ngọc nhạt và ánh vàng ấm cực nhẹ) giúp hiệu ứng `backdrop-blur` trên các card nổi rõ chiều sâu.
  - **30% Bề mặt cấu trúc (Glass Surfaces)**:
    - *Thanh tiêu đề (Command Header)*: Xanh quân đội đậm bán trong suốt (`rgba(16, 42, 27, 0.88)`) kết hợp `backdrop-blur-xl`, đường viền đáy vàng ánh kim tinh tế và bóng đổ chiều sâu.
    - *Các thẻ nội dung (Cards & Panels)*: Trắng ngọc bán trong suốt (`bg-white/78 backdrop-blur-md`), bo góc mềm `rounded-2xl`, viền mảnh bắt sáng (`border-white/70 ring-1 ring-[#153322]/10`) và đổ bóng hiện đại (`shadow-xl shadow-[#122B1D]/8`).
  - **10% Điểm nhấn (Accents & Gradient CTAs)**:
    - *Vàng ánh kim (Gold Shimmer)*: Áp dụng cho nút hành động chính trên Header (**Tải file Word 4 tuần**), nút mở **ME-QR.com** và các điểm nhấn tiêu điểm (`from-[#D49B1A] via-[#F2CA52] to-[#C88E12]`) kèm hiệu ứng ánh lướt mượt mà khi rê chuột (`hover:-translate-y-0.5`, `duration-200`).
    - *Xanh quân đội ánh ngọc (Emerald Command Gradient)*: Áp dụng cho các nút thực thi chính trong tab như **Phân tích và tạo tài liệu**, **Tải PDF gộp cả 4 tuần**, **Làm mới tin** (`from-[#133322] via-[#1C4A31] to-[#112C1D]`).

### Typography & Content Discipline
- **Hệ chữ giữ nguyên độ chuẩn mực**: `Plus Jakarta Sans` cho tiêu đề rõ nét, `Public Sans` cho văn bản giao diện, `JetBrains Mono` / `tabular-nums` cho ngày tháng – số tuần – số liệu, và `Times New Roman / Noto Serif` cho mặt giấy A4.
- **Kỷ luật trình bày**: Không bọc nhãn thông tin tĩnh trong thẻ pill, dùng dấu phân cách `·` thanh thoát; không thêm chấm trạng thái trang trí hay viền trái dày; phân tách các phần bên trong cùng một thẻ bằng khoảng thở và đường kẻ mảnh thay vì lồng nhiều hộp viền chồng nhau.

### Layout & Two-Column Workspace Ergonomics
- **Khung chứa mở rộng `max-w-[1600px]`**: Tăng chiều rộng tối đa trên màn hình desktop để khai thác trọn vẹn màn hình làm việc lớn.
- **Bố cục 2 cột `45% / 55%` trên tab Soạn biên bản**:
  - *Cột trái (45%)*: Thẻ kính mờ *01. Thông tin đơn vị & Người ký* và *02. Tài liệu hướng dẫn đầu vào* với các ô nhập `rounded-xl`, tiêu điểm viền vàng/xanh rõ ràng và khu vực kéo thả trực quan.
  - *Cột phải (55%)*: Bàn xem trước A4 kính mờ rộng rãi (`lg:sticky lg:top-24`), thanh chuyển 4 tuần + nút tải nhanh PDF/Word tuần với hiệu ứng chuyển trạng thái mượt mà, ôm lấy tờ giấy A4 trắng sắc nét có bóng đổ nổi bật trên mặt kính xám xanh.
- **Đồng bộ các tab & hộp thoại khác**:
  - *Chuyển PDF & Tạo QR*: Bố cục 2 cột thoáng hơn (`45% / 55%`), các bước hướng dẫn ME-QR dùng cấu trúc phân tách tinh gọn, lưới 4 thẻ QR rõ nét với nút tải gradient/hover đồng bộ.
  - *Bảng tin quân sự*: Hai thẻ *Điểm tin tiêu điểm* kính mờ có điểm nhấn viền ánh kim tinh tế phía trên, bên dưới là 2 cột *Tin quân sự Trong nước* và *Tin quân sự Quốc tế* gọn gàng, sạch sẽ.
  - *Lịch sử cục bộ, Hộp thoại QR & Trang đọc QR di động*: Thống nhất lớp kính mờ `rounded-2xl`, `shadow-xl`, nút tải gradient và chân trang `Design By N.V.DO · No Copyright 2026` trang nhã.

### Motion & Micro-interactions
- Toàn bộ nút bấm chính sở hữu hiệu ứng chuyển sắc mượt và dải sáng lướt chéo tinh tế khi hover (`transition-all duration-200`, chỉ dùng `transform` và `opacity` để không gây giật bố cục).
- Hỗ trợ đầy đủ `prefers-reduced-motion` cho người dùng ưu tiên giảm chuyển động.

---

## 3. Key Product Decisions & Trade-Offs

- **Kính mờ trên nền sáng dịu thay vì nền tối toàn phần**:
  - *Lựa chọn*: Giữ nền tổng thể sáng ô-liu dịu kết hợp Header kính tối và các thẻ trắng kính mờ.
  - *Lý do*: Văn bản biên bản A4, bảng tin quân sự và các trường nhập liệu dài đạt độ tương phản đọc cao nhất vào ban ngày/văn phòng, đồng thời phần Header tối và các nút Gradient vàng–xanh vẫn thể hiện trọn vẹn khí chất quân đội hiện đại.
  - *Phương án khác đã cân nhắc*: Giao diện tối toàn phần dễ gây chói khi chuyển mắt liên tục sang tờ giấy A4 trắng sáng ở cột phải.

- **Ưu tiên khoảng thở bên trong thẻ kính thay vì lồng card chồng card**:
  - *Lựa chọn*: Mỗi khối chức năng là một thẻ kính mờ `rounded-2xl` `shadow-xl` duy nhất; các nhóm thông tin nhỏ bên trong tách nhau bằng đường kẻ mảnh và khoảng đệm rộng.
  - *Lý do*: Giúp giao diện kính mờ trong trẻo, sang trọng và tránh cảm giác rối mắt do quá nhiều lớp viền chồng chéo.

- **Bảo toàn 100% tính thuần khiết của bản xem trước & file xuất**:
  - *Lựa chọn*: Tờ giấy A4 xem trước giữ nguyên nền trắng `#FFFFFF`, phông `Times New Roman`, chữ đen chuẩn thể thức văn bản hành chính quân sự; không áp dụng hiệu ứng kính mờ lên nội dung văn bản in.
  - *Lý do*: Đảm bảo người dùng đối chiếu chính xác tuyệt đối với file `.docx` và `.pdf` xuất ra.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Global Visual Layer (Atmospheric Olive-Sage Canvas + Glass & Shimmer CSS) │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ Command Glass Header (Sticky Dark Military Blur + Gold Accent + 3 Zones)  │
│  [Emblem + Title] ─── [4 Single-Line Tabs] ─── [Gold Shimmer Word CTA]    │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      ▼
         ┌────────────────────────────┼────────────────────────────┐
         ▼                            ▼                            ▼
┌─────────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│ Workspace (1600px)  │    │ PDF & QR Tab (1600) │    │ News & History Tabs │
│  45% Input Column   │    │  45% PDF / .docx    │    │  Spotlight + Lists  │
│  55% A4 Glass Desk  │    │  55% ME-QR + 4 QRs  │    │  Glass Ledger Rows  │
└─────────────────────┘    └─────────────────────┘    └─────────────────────┘
         │                            │
         └──────────────┬─────────────┘
                        ▼
      ┌──────────────────────────────────┐
      │ Modals & Mobile QR Reader View   │
      │  Glass Backdrop + Pure A4 Sheet  │
      └──────────────────────────────────┘
```

- **Kiến trúc CSS tập trung**: Định nghĩa các lớp tiện ích tái sử dụng tại lớp stylesheet toàn cục (`military-glass-header`, `military-glass-card`, `btn-gold-shimmer`, `btn-military-gradient`) để đảm bảo tính nhất quán trên tất cả các màn hình, nút bấm, độ bo góc và hiệu ứng ánh kim khi hover.
- **Ánh xạ tương tác**: Toàn bộ state hiện có (cấu hình đơn vị, tải tệp, phân tích tài liệu, chọn tuần A4, xuất Word/PDF, chuyển đổi `.docx → .pdf`, mở ME-QR.com, tạo mã QR tức thì, lọc/làm mới bảng tin quân sự, mở/xóa lịch sử cục bộ) giữ nguyên luồng dữ liệu và handler hoạt động đầy đủ; nâng cấp toàn bộ lớp vỏ giao diện và phản hồi thị giác đồng nhất.
