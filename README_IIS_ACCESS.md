# KB8 SMART ACCOUNTANT – Gói triển khai IIS + Microsoft Access

Gói này giữ kiến trúc **IIS + Classic ASP + ADO/OLE DB + Access (.accdb)** để tương thích máy chủ Windows Server 2012 R2 64-bit. Không cần cài Access trên máy trạm; chỉ máy chủ IIS cần ACE OLEDB 32-bit.

## 1. Cấu trúc gói
- `index.html`, `css/`, `js/`, `assets/`: giao diện và nghiệp vụ trình duyệt.
- `asp_api/`: API Classic ASP kết nối Access.
- `App_data/KBNN_KPI_KV8.accdb`: CSDL Access gốc đi kèm.
- `schema_access_full.sql`: cấu trúc CSDL tham khảo nếu phải tạo mới.
- `asp_api/seed_users.sql`: dữ liệu tài khoản mẫu; chỉ chạy nếu chưa có tài khoản.

## 2. Chuẩn bị máy chủ Windows Server 2012 R2 64-bit
1. Cài IIS và bật các thành phần: **Web Server**, **Common HTTP Features**, **Application Development → ASP**, **ISAPI Extensions**, **ISAPI Filters**.
2. Cài Microsoft Access Database Engine 2016 **32-bit** (ACE OLEDB 12.0). Không cài đồng thời Office/Access 64-bit nếu bộ cài ACE 32-bit bị xung đột.
3. Giải nén toàn bộ thư mục ứng dụng vào `C:\inetpub\wwwroot\KB8_SMART_ACCOUNTANT`.
4. Tạo thư mục dữ liệu `C:\KBN8Data`; copy `App_data\KBNN_KPI_KV8.accdb` vào đó.
5. Mở `asp_api\config.asp`, xác nhận dòng `ACCDB_PATH_ABS` đúng đường dẫn file `.accdb`.
6. Trong IIS Manager → Application Pools → tạo pool `KB8_AccessPool`:
   - .NET CLR Version: **No Managed Code**
   - Managed Pipeline: Integrated
   - Enable 32-Bit Applications: **True**
   - Identity: ApplicationPoolIdentity
7. Tạo Application trong Default Web Site trỏ tới thư mục ứng dụng và gán pool `KB8_AccessPool`.
8. Cấp quyền **Modify** cho `IIS AppPool\KB8_AccessPool` trên `C:\KBN8Data` (bao gồm quyền tạo file lock `.laccdb`). Cấp Read/Execute trên thư mục website; không cấp Modify cho toàn bộ website.
9. Trong IIS → ASP → Enable Parent Paths: False; Script Error Messages: Send errors to browser = False.
10. Khởi động lại Application Pool.

## 3. Kiểm tra kết nối
Mở trên máy chủ:
`http://localhost/KB8_SMART_ACCOUNTANT/asp_api/ping.asp`

Kết quả mong đợi: `{"ok":true,"store":"access"...}`.
Nếu lỗi: kiểm tra ACE OLEDB 32-bit, `Enable 32-Bit Applications=True`, đường dẫn CSDL và quyền Modify thư mục dữ liệu.

Sau đó mở:
`http://localhost/KB8_SMART_ACCOUNTANT/`

## 4. Tài khoản mẫu
Tài khoản mẫu nằm trong `asp_api/seed_users.sql`. Nếu bảng Users chưa có các tài khoản, mở bản sao CSDL bằng Microsoft Access và chạy từng câu INSERT cần thiết trong SQL View. Không chạy lại các câu INSERT nếu tài khoản đã tồn tại vì có thể bị trùng.

Tài khoản mẫu được khai báo trong tệp SQL:
- `sysadmin` / `admin@kv8`
- `admin` / `123456`
- `truongphong` / `123456`
- `phophong` / `123456`
- `gdv` / `123456`
- `gdv2` / `123456`

**Đổi tất cả mật khẩu mẫu trước khi đưa vào sử dụng thật.** Mật khẩu hiện được đối chiếu theo trường `PasswordHash` của CSDL Access gốc để tương thích dữ liệu cũ; đây chưa phải cơ chế băm mật khẩu hiện đại. Chỉ triển khai trong mạng nội bộ được kiểm soát và không công khai website ra Internet.

## 5. Lưu ý vận hành quan trọng
- Chỉ mở ứng dụng qua URL IIS `http(s)://...`; không double-click `index.html` và không dùng `file://`.
- Trên IIS, đăng nhập gọi API server; khi API Access lỗi, ứng dụng không tự chuyển sang đăng nhập cục bộ.
- API yêu cầu phiên đăng nhập; API quản trị và sao lưu chỉ cho `sysadmin`. Người dùng thông thường chỉ được đọc/ghi điểm và đánh giá của hồ sơ gắn với tài khoản; vai trò lãnh đạo có quyền tổng hợp theo logic hiện có.
- Đây là kiến trúc Access cho quy mô nhỏ/nội bộ. Access là file database, có giới hạn đồng thời và rủi ro khóa file; cần kiểm thử số người dùng đồng thời trước khi áp dụng toàn khu vực.
- Không đặt file `.accdb` trong thư mục web có thể tải xuống. Đường dẫn mặc định `C:\KBN8Data` nằm ngoài webroot.
- Sao lưu CSDL định kỳ khi không có phiên ghi dữ liệu; giữ ít nhất một bản sao ngoài máy chủ. Thử phục hồi trước khi vận hành thật.
- Chưa thực hiện kiểm thử trực tiếp trên IIS/ACE của máy chủ đơn vị trong môi trường đóng gói này. Cần chạy bước ping và kiểm thử nghiệp vụ với bản sao dữ liệu trước khi nhập dữ liệu thật.
