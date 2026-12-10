KB8 SMART ACCOUNTANT - GOI IIS + MICROSOFT ACCESS

Doc huong dan cai dat: README_IIS_ACCESS.md
Checklist: IIS_SETUP_CHECKLIST.txt
CSDL Access di kem: App_data\KBNN_KPI_KV8.accdb
API: asp_api\

Cau hinh duong dan CSDL truoc khi chay:
asp_api\config.asp -> ACCDB_PATH_ABS = "C:\\KBN8Data\\KBNN_KPI_KV8.accdb"

Chi mo ung dung qua IIS (http/https). Khong mo index.html bang file://.
May chu can IIS Classic ASP va Microsoft ACE OLEDB 32-bit.

Tai khoan mau: xem asp_api\seed_users.sql. Doi mat khau truoc khi su dung that.

Ghi chu: Goi nay chua duoc kiem thu tren IIS/ACE thuc te cua may chu don vi. Can test ping, dang nhap va luu thu tren ban sao CSDL truoc khi dua vao van hanh.
