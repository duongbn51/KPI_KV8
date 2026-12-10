============================================================
KBNN KV8 - Schema Access 32-bit (da loai reserved word)
CHAY TUNG CAU CREATE / INSERT MOT LAN
Khong copy dong ===== hoac ----- vao SQL View
============================================================

CREATE TABLE Departments (
  ID COUNTER PRIMARY KEY,
  Code TEXT(30) NOT NULL,
  DeptName TEXT(200) NOT NULL,
  DeptType TEXT(30),
  ParentID LONG,
  SortOrder LONG,
  IsActive YESNO
);

CREATE TABLE Positions (
  ID COUNTER PRIMARY KEY,
  Code TEXT(20) NOT NULL,
  PosName TEXT(120) NOT NULL,
  Coefficient DOUBLE,
  FormType TEXT(10),
  LevelOrder LONG,
  IsLeader YESNO
);

CREATE TABLE Users (
  ID COUNTER PRIMARY KEY,
  Username TEXT(50) NOT NULL,
  PasswordHash TEXT(255) NOT NULL,
  FullName TEXT(150),
  IsActive YESNO,
  LastLogin DATETIME,
  CreatedAt DATETIME
);

CREATE TABLE Employees (
  ID COUNTER PRIMARY KEY,
  EmployeeCode TEXT(40) NOT NULL,
  FullName TEXT(150) NOT NULL,
  DepartmentID LONG,
  PositionID LONG,
  UserID LONG,
  Gender TEXT(10),
  DateOfBirth DATETIME,
  Specialty MEMO,
  IsKPIAggregator YESNO,
  IsActive YESNO,
  CreatedAt DATETIME
);

CREATE TABLE CriteriaCatalog (
  ID COUNTER PRIMARY KEY,
  Code TEXT(40) NOT NULL,
  GroupName TEXT(120),
  NhiemVu TEXT(255),
  CongViecChiTiet TEXT(255),
  SanPham TEXT(255),
  Nhom LONG,
  DiemToiDa DOUBLE,
  DiemCham DOUBLE,
  HeSoQuyDoi DOUBLE,
  Loai TEXT(20),
  DepartmentCode TEXT(30),
  IsActive YESNO
);

CREATE TABLE QuarterlyPlans (
  ID COUNTER PRIMARY KEY,
  EmployeeID LONG,
  DepartmentID LONG,
  PlanYear LONG NOT NULL,
  PlanQuarter LONG NOT NULL,
  PlanType TEXT(10),
  TaskGroup TEXT(50),
  TaskName TEXT(255),
  IsKeyTask YESNO,
  IsNQ57 YESNO,
  Deadline TEXT(80),
  PlanStatus TEXT(30),
  CreatedBy LONG,
  CreatedAt DATETIME
);

CREATE TABLE MonthlyScoreLines (
  ID COUNTER PRIMARY KEY,
  EmployeeID LONG NOT NULL,
  ScoreYear LONG NOT NULL,
  ScoreMonth LONG NOT NULL,
  CriteriaID LONG,
  NhiemVu TEXT(255),
  CongViecChiTiet TEXT(255),
  SanPhamDauRa TEXT(255),
  DiemBoTieuChi DOUBLE,
  HeSoLanhDao DOUBLE,
  DiemSauHeSo DOUBLE,
  HoanThanh YESNO,
  DiemSoLuong DOUBLE,
  TyLeSoLuong DOUBLE,
  SoLanKhongDat LONG,
  DiemChatLuong DOUBLE,
  TyLeChatLuong DOUBLE,
  SoLanCham LONG,
  DiemTienDo DOUBLE,
  TyLeTienDo DOUBLE,
  KetQuaLinhVuc DOUBLE,
  ToChucTrienKhai DOUBLE,
  NangLucDoanKet DOUBLE,
  DiemDong DOUBLE,
  GhiChu MEMO,
  CreatedAt DATETIME,
  UpdatedAt DATETIME
);

CREATE TABLE MonthlyScoreSummary (
  ID COUNTER PRIMARY KEY,
  EmployeeID LONG NOT NULL,
  ScoreYear LONG NOT NULL,
  ScoreMonth LONG NOT NULL,
  FormType TEXT(10),
  DiemTieuChiThang DOUBLE,
  SoDong LONG,
  RowStatus TEXT(30),
  SubmittedAt DATETIME,
  ApprovedBy LONG,
  ApprovedAt DATETIME
);

CREATE TABLE Evaluations (
  ID COUNTER PRIMARY KEY,
  EmployeeID LONG NOT NULL,
  EvalYear LONG NOT NULL,
  EvalQuarter LONG NOT NULL,
  DiemPhamChat DOUBLE,
  DiemNangLucCM DOUBLE,
  DiemDoiMoi DOUBLE,
  DiemTieuChiChung DOUBLE,
  DiemTB3Thang DOUBLE,
  DiemKetQuaNV DOUBLE,
  TongDiem DOUBLE,
  TuDeXuat TEXT(30),
  XepLoaiCuoi TEXT(30),
  UuDiem MEMO,
  HanChe MEMO,
  YKienLanhDao MEMO,
  IsKeyTaskOnTime YESNO,
  IsNQ57OnTime YESNO,
  RowStatus TEXT(30),
  SubmittedAt DATETIME,
  ApprovedBy LONG,
  ApprovedAt DATETIME
);

CREATE TABLE QuarterlyUnitSummary (
  ID COUNTER PRIMARY KEY,
  DepartmentID LONG,
  SumYear LONG NOT NULL,
  SumQuarter LONG NOT NULL,
  EmployeeID LONG,
  DiemThang1 DOUBLE,
  DiemThang2 DOUBLE,
  DiemThang3 DOUBLE,
  DiemTBQuy DOUBLE,
  DiemThang70 DOUBLE,
  DiemTieuChiChung DOUBLE,
  TongDiemQuy DOUBLE,
  XepLoai TEXT(30),
  GhiChu MEMO,
  RowStatus TEXT(30)
);

CREATE TABLE ScoreSnapshots (
  ID COUNTER PRIMARY KEY,
  EmployeeID LONG,
  SnapYear LONG,
  SnapQuarter LONG,
  SnapshotData MEMO,
  SnapshotNote TEXT(255),
  CreatedAt DATETIME,
  CreatedBy LONG
);

CREATE TABLE AuditLog (
  ID COUNTER PRIMARY KEY,
  TableName TEXT(50),
  RecordID LONG,
  ActionName TEXT(20),
  OldValue MEMO,
  NewValue MEMO,
  UserID LONG,
  CreatedAt DATETIME
);

============================================================
INSERT - chay tung cau
============================================================

INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader)
VALUES ('GD', 'Giam doc KBNN KV', 1.5, '02a', 1, True);

INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader)
VALUES ('PGD', 'Pho Giam doc KBNN KV', 1.3, '02a', 2, True);

INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader)
VALUES ('TP', 'Truong phong / Truong PGD', 1.2, '02a', 3, True);

INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader)
VALUES ('PTP', 'Pho Truong phong / Pho PGD', 1.1, '02a', 4, True);

INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader)
VALUES ('GDV', 'Giao dich vien / Chuyen vien', 1.0, '02b', 5, False);

INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader)
VALUES ('CV', 'Chuyen vien', 1.0, '02b', 5, False);

INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader)
VALUES ('NLD', 'Nguoi lao dong', 1.0, '02c', 6, False);

INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive)
VALUES ('BGD', 'Ban Giam doc', 'BanGiamDoc', 1, True);

INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive)
VALUES ('PKTNN', 'Phong Ke toan Nha nuoc', 'Phong', 2, True);

INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive)
VALUES ('PKSC', 'Phong Kiem soat chi', 'Phong', 3, True);

INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive)
VALUES ('PTC', 'Phong To chuc - Hanh chinh', 'Phong', 4, True);

INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive)
VALUES ('PHTGDCNTT', 'Phong Ho tro Giao dich va CNTT', 'Phong', 5, True);

INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive)
VALUES ('PGD01', 'Phong Giao dich 01', 'PGD', 10, True);

INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive)
VALUES ('PGD02', 'Phong Giao dich 02', 'PGD', 11, True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('admin', '123456', 'Pham Van Giam doc', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('truongphong', '123456', 'Nguyen Thi Truong phong', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('phophong', '123456', 'Tran Van Pho phong', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('gdv', '123456', 'Le Thi Giao dich vien', True);
