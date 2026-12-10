============================================================
Chay TUNG cau trong Access SQL View (sau khi da co Departments, Positions)
============================================================

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('sysadmin', 'admin@kv8', 'Quan tri he thong', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('admin', '123456', 'Pham Van Giam doc', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('truongphong', '123456', 'Nguyen Thi Truong phong', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('phophong', '123456', 'Tran Van Pho phong', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('gdv', '123456', 'Le Thi Giao dich vien', True);

INSERT INTO Users (Username, PasswordHash, FullName, IsActive)
VALUES ('gdv2', '123456', 'Hoang Van Chuyen vien', True);

----- Employees: sua DepartmentID / PositionID cho dung ID thuc te trong Access -----
----- Vi du: Position GD=1, PGD=2, TP=3, PTP=4, GDV=5, CV=6 -----
----- Department BGD=1, PHTGDCNTT=5 (kiem tra bang Departments) -----

INSERT INTO Employees (EmployeeCode, FullName, DepartmentID, PositionID, UserID, Specialty, IsKPIAggregator, IsActive)
SELECT 'SYSADMIN', 'Quan tri he thong', D.ID, P.ID, U.ID, 'Quan tri NSD', False, True
FROM Users U, Positions P, Departments D
WHERE U.Username='sysadmin' AND P.Code='GDV' AND D.Code='BGD';

INSERT INTO Employees (EmployeeCode, FullName, DepartmentID, PositionID, UserID, Specialty, IsKPIAggregator, IsActive)
SELECT 'ADMIN-GD', 'Pham Van Giam doc', D.ID, P.ID, U.ID, 'Dieu hanh chung', False, True
FROM Users U, Positions P, Departments D
WHERE U.Username='admin' AND P.Code='GD' AND D.Code='BGD';

INSERT INTO Employees (EmployeeCode, FullName, DepartmentID, PositionID, UserID, Specialty, IsKPIAggregator, IsActive)
SELECT 'TP-HTGD', 'Nguyen Thi Truong phong', D.ID, P.ID, U.ID, 'Quan ly CNTT', True, True
FROM Users U, Positions P, Departments D
WHERE U.Username='truongphong' AND P.Code='TP' AND D.Code='PHTGDCNTT';

INSERT INTO Employees (EmployeeCode, FullName, DepartmentID, PositionID, UserID, Specialty, IsKPIAggregator, IsActive)
SELECT 'PTP-HTGD', 'Tran Van Pho phong', D.ID, P.ID, U.ID, 'Ha tang', False, True
FROM Users U, Positions P, Departments D
WHERE U.Username='phophong' AND P.Code='PTP' AND D.Code='PHTGDCNTT';

INSERT INTO Employees (EmployeeCode, FullName, DepartmentID, PositionID, UserID, Specialty, IsKPIAggregator, IsActive)
SELECT 'GDV1', 'Le Thi Giao dich vien', D.ID, P.ID, U.ID, 'Bao tri thiet bi', False, True
FROM Users U, Positions P, Departments D
WHERE U.Username='gdv' AND P.Code='GDV' AND D.Code='PHTGDCNTT';

INSERT INTO Employees (EmployeeCode, FullName, DepartmentID, PositionID, UserID, Specialty, IsKPIAggregator, IsActive)
SELECT 'GDV2', 'Hoang Van Chuyen vien', D.ID, P.ID, U.ID, 'Giam sat he thong', False, True
FROM Users U, Positions P, Departments D
WHERE U.Username='gdv2' AND P.Code='CV' AND D.Code='PHTGDCNTT';
