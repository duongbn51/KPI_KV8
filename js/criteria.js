/**
 * Danh mục sản phẩm / công việc theo Phụ lục tiêu chí đánh giá QĐ-BTC
 * + mẫu cho Phòng HTGD-CNTT
 * Dùng làm nguồn chọn khi chấm Mẫu 02a / 02b
 */

window.CRITERIA_CATALOG = [
  // ===== LÃNH ĐẠO KBNN KHU VỰC =====
  { id: 'LD-KV-01', group: 'Lãnh đạo KV', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Tham mưu, xây dựng Chiến lược ngành, Đề án cấp quốc gia', sanPham: 'Văn bản/Cuộc họp', nhom: 5, diemToiDa: 500, diemCham: 400, heSo: 400, loai: 'lanhdao' },
  { id: 'LD-KV-02', group: 'Lãnh đạo KV', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Tham mưu, xây dựng VBQPPL, Chiến lược phát triển, Chương trình hành động', sanPham: 'Văn bản/Cuộc họp', nhom: 4, diemToiDa: 400, diemCham: 200, heSo: 200, loai: 'lanhdao' },
  { id: 'LD-KV-03', group: 'Lãnh đạo KV', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Tham mưu, xây dựng đề án chính sách, kế hoạch nghiệp vụ chuyên ngành', sanPham: 'Văn bản/Cuộc họp', nhom: 3, diemToiDa: 300, diemCham: 100, heSo: 100, loai: 'lanhdao' },
  { id: 'LD-KV-04', group: 'Lãnh đạo KV', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Tham gia nhiệm vụ theo phân công, ủy quyền của Lãnh đạo KBNN', sanPham: 'Văn bản/Cuộc họp', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'lanhdao' },

  // ===== LÃNH ĐẠO PHÒNG =====
  { id: 'LD-P-01', group: 'Lãnh đạo Phòng', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Tham mưu, xây dựng VBQPPL, Chiến lược, Chương trình hành động', sanPham: 'Văn bản/Cuộc họp', nhom: 4, diemToiDa: 400, diemCham: 200, heSo: 200, loai: 'lanhdao' },
  { id: 'LD-P-02', group: 'Lãnh đạo Phòng', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Tham mưu, xây dựng đề án chính sách, kế hoạch nghiệp vụ', sanPham: 'Văn bản/Cuộc họp', nhom: 3, diemToiDa: 300, diemCham: 100, heSo: 100, loai: 'lanhdao' },
  { id: 'LD-P-03', group: 'Lãnh đạo Phòng', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Tham gia nhiệm vụ theo phân công, ủy quyền của Lãnh đạo KV', sanPham: 'Văn bản/Cuộc họp', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'lanhdao' },
  { id: 'LD-P-04', group: 'Lãnh đạo Phòng', nhiemVu: 'Nhiệm vụ được giao trực tiếp', congViec: 'Phê duyệt văn bản nhiệm vụ được giao trực tiếp (không thuộc lãnh đạo điều hành)', sanPham: 'Văn bản', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'lanhdao' },

  // ===== XÂY DỰNG VĂN BẢN HÀNH CHÍNH (chung) =====
  { id: 'VB-01', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Tổng hợp, rà soát tài liệu, văn bản liên quan', sanPham: 'Bảng tổng hợp', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'VB-02', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Dự thảo Quyết định thành lập Ban Chỉ đạo / Tổ biên tập', sanPham: 'Dự thảo', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'VB-03', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Dự thảo Quy chế, Chương trình/Kế hoạch, Nghị quyết, Văn bản hướng dẫn', sanPham: 'Dự thảo', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'VB-04', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Tổ chức họp với các đơn vị liên quan', sanPham: 'Biên bản', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'VB-05', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Tổng hợp ý kiến các đơn vị', sanPham: 'Bảng tổng hợp', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'VB-06', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Trình Lãnh đạo phê duyệt', sanPham: 'Tờ trình', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'VB-07', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Phát hành văn bản', sanPham: 'Văn bản', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'VB-08', group: 'Xây dựng VBHC', nhiemVu: 'Xây dựng quy định, quy chế, kế hoạch, CV hướng dẫn', congViec: 'Lập hồ sơ công việc', sanPham: 'Hồ sơ', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'VB-09', group: 'Xây dựng VBHC', nhiemVu: 'Tham gia ý kiến; trả lời vướng mắc; đề xuất, kiến nghị', congViec: 'Dự thảo văn bản', sanPham: 'Dự thảo', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'VB-10', group: 'Xây dựng VBHC', nhiemVu: 'Ban hành văn bản phổ biến, quán triệt, hướng dẫn', congViec: 'Dự thảo văn bản', sanPham: 'Dự thảo', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },

  // ===== PHÒNG HTGD & CNTT (mẫu từ file Dmcv) =====
  { id: 'CNTT-01', group: 'HTGD-CNTT', nhiemVu: 'Bảo trì, bảo dưỡng phòng máy chủ, thiết bị CNTT', congViec: 'Kiểm tra số lượng, thông số kỹ thuật, chủng loại, seri thiết bị', sanPham: 'Thiết bị đạt chất lượng', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-02', group: 'HTGD-CNTT', nhiemVu: 'Bảo trì, bảo dưỡng phòng máy chủ, thiết bị CNTT', congViec: 'Lập biên bản giao nhận thiết bị', sanPham: 'Biên bản', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'CNTT-03', group: 'HTGD-CNTT', nhiemVu: 'Bảo trì, bảo dưỡng phòng máy chủ, thiết bị CNTT', congViec: 'Cài đặt các Ứng dụng KBNN', sanPham: 'Máy', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-04', group: 'HTGD-CNTT', nhiemVu: 'Sửa chữa thiết bị tin học hư hỏng', congViec: 'Tiếp nhận, kiểm tra lỗi chi tiết', sanPham: 'Biên bản', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-05', group: 'HTGD-CNTT', nhiemVu: 'Sửa chữa thiết bị tin học hư hỏng', congViec: 'Sửa chữa nội bộ: lỗi phần mềm, cài lại HĐH, ứng dụng, thiết bị mạng', sanPham: 'Thiết bị hoạt động ổn định', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-06', group: 'HTGD-CNTT', nhiemVu: 'Quản trị vận hành hệ thống CNTT', congViec: 'Giám sát, kiểm tra kết quả vận hành / log định kỳ', sanPham: 'Biên bản/Báo cáo', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-07', group: 'HTGD-CNTT', nhiemVu: 'Quản trị vận hành hệ thống CNTT', congViec: 'Phân tích kết quả giám sát, đề xuất phương án xử lý', sanPham: 'Biên bản/Báo cáo', nhom: 3, diemToiDa: 300, diemCham: 100, heSo: 100, loai: 'chuyenmon' },
  { id: 'CNTT-08', group: 'HTGD-CNTT', nhiemVu: 'Quản trị vận hành hệ thống CNTT', congViec: 'Tạo mới, điều chỉnh, thu hồi tài khoản; phân quyền', sanPham: 'Yêu cầu', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'CNTT-09', group: 'HTGD-CNTT', nhiemVu: 'Quản trị vận hành hệ thống CNTT', congViec: 'Backup/restore dữ liệu định kỳ, kiểm tra toàn vẹn', sanPham: 'Biên bản/Báo cáo', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-10', group: 'HTGD-CNTT', nhiemVu: 'Hỗ trợ người sử dụng (mức 1)', congViec: 'Tiếp nhận yêu cầu hỗ trợ theo ITSM', sanPham: 'Yêu cầu', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'CNTT-11', group: 'HTGD-CNTT', nhiemVu: 'Hỗ trợ người sử dụng (mức 1)', congViec: 'Phân loại, phân tích, kiểm tra sơ bộ nguyên nhân', sanPham: 'Yêu cầu', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-12', group: 'HTGD-CNTT', nhiemVu: 'Hỗ trợ người sử dụng (mức 1)', congViec: 'Thực hiện hỗ trợ mức 1 (lỗi đã có quy trình)', sanPham: 'Yêu cầu', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-13', group: 'HTGD-CNTT', nhiemVu: 'Tiếp nhận, triển khai ứng dụng KBNN', congViec: 'Tiếp nhận, cài đặt chương trình ứng dụng, tổ chức vận hành', sanPham: 'Biên bản', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-14', group: 'HTGD-CNTT', nhiemVu: 'Tiếp nhận, triển khai ứng dụng KBNN', congViec: 'Tập huấn, hướng dẫn người sử dụng', sanPham: 'Hội nghị/Tài liệu', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'CNTT-15', group: 'HTGD-CNTT', nhiemVu: 'An toàn thông tin', congViec: 'Theo dõi giám sát, ngăn chặn và khắc phục nguy cơ mất ATTT', sanPham: 'Biên bản', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },

  // ===== BÁO CÁO / CÔNG VIỆC CHUNG =====
  { id: 'BC-01', group: 'Báo cáo', nhiemVu: 'Báo cáo định kỳ tháng/quý/năm', congViec: 'Định kỳ theo dõi và tổng hợp kết quả báo cáo', sanPham: 'Văn bản', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'BC-02', group: 'Báo cáo', nhiemVu: 'Báo cáo định kỳ tháng/quý/năm', congViec: 'Dự thảo Báo cáo', sanPham: 'Dự thảo', nhom: 2, diemToiDa: 200, diemCham: 50, heSo: 50, loai: 'chuyenmon' },
  { id: 'BC-03', group: 'Báo cáo', nhiemVu: 'Báo cáo định kỳ tháng/quý/năm', congViec: 'Trình Lãnh đạo phê duyệt', sanPham: 'Tờ trình', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'BC-04', group: 'Báo cáo', nhiemVu: 'Báo cáo định kỳ tháng/quý/năm', congViec: 'Phát hành văn bản hoặc gửi email', sanPham: 'Văn bản/Email', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' },
  { id: 'BC-05', group: 'Báo cáo', nhiemVu: 'Báo cáo định kỳ tháng/quý/năm', congViec: 'Lập hồ sơ công việc', sanPham: 'Hồ sơ', nhom: 1, diemToiDa: 100, diemCham: 10, heSo: 10, loai: 'chuyenmon' }
];

/** Hệ số lãnh đạo theo chức vụ (Mẫu 02a) */
window.LEADERSHIP_COEF = {
  GD: 1.5,   // Giám đốc KV
  PGD: 1.3,  // Phó Giám đốc KV
  TP: 1.2,   // Trưởng phòng / Trưởng PGD
  PTP: 1.1,  // Phó Trưởng phòng / Phó PGD
  GDV: 1.0   // Giao dịch viên / Chuyên viên (Mẫu 02b – không nhân)
};
