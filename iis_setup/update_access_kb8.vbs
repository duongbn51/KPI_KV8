' =====================================================================
' KBNN KPI KV8 - Script tu dong cap nhat file KBNN_KPI_KV8.accdb
' Cach chay tren Windows / Windows Server (32-bit ACE OLEDB):
'   C:\Windows\SysWOW64\cscript.exe update_access_kb8.vbs
' Hoac chi dinh duong dan file Access cu the:
'   C:\Windows\SysWOW64\cscript.exe update_access_kb8.vbs "D:\DuongDan\KBNN_KPI_KV8.accdb"
' =====================================================================
Option Explicit

Dim fso, dbPath, defaultPath, cfgPath, cn, cs, backupPath
Set fso = CreateObject("Scripting.FileSystemObject")

defaultPath = "C:\inetpub\wwwroot\kbn_kpi_kv8_app\App_data\KBNN_KPI_KV8.accdb"
If WScript.Arguments.Count >= 1 Then
  dbPath = Trim(WScript.Arguments(0))
Else
  ' Tu dong do thu muc App_data cung cap thu muc web
  Dim parentDir
  parentDir = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
  If fso.FileExists(parentDir & "\App_data\KBNN_KPI_KV8.accdb") Then
    dbPath = parentDir & "\App_data\KBNN_KPI_KV8.accdb"
  ElseIf fso.FileExists(parentDir & "\data\KBNN_KPI_KV8.accdb") Then
    dbPath = parentDir & "\data\KBNN_KPI_KV8.accdb"
  Else
    dbPath = defaultPath
  End If
End If

If Not fso.FileExists(dbPath) Then
  WScript.Echo "[LOI] Khong tim thay file Access tai: " & dbPath
  WScript.Echo "Hay truyen duong dan file .accdb lam tham so khi chay script."
  WScript.Quit 1
End If

' Sao luu an toan truoc khi sua cau truc bang
Dim stamp
stamp = Year(Now) & Right("0" & Month(Now), 2) & Right("0" & Day(Now), 2) & "_" & Right("0" & Hour(Now), 2) & Right("0" & Minute(Now), 2)
backupPath = fso.GetParentFolderName(dbPath) & "\KBNN_KPI_KV8_before_upgrade_" & stamp & ".accdb"
fso.CopyFile dbPath, backupPath, True
WScript.Echo "[OK] Da sao luu CSDL goc tai: " & backupPath

Set cn = CreateObject("ADODB.Connection")
cs = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=" & dbPath & ";Persist Security Info=False;"
On Error Resume Next
cn.Open cs
If Err.Number <> 0 Then
  WScript.Echo "[LOI] Khong mo duoc Access bang Microsoft.ACE.OLEDB.12.0: " & Err.Description
  WScript.Echo "Luu y: Neu dang dung Windows 64-bit, hay chay bang C:\Windows\SysWOW64\cscript.exe"
  WScript.Quit 1
End If
On Error GoTo 0

Function TableExists(conn, tblName)
  Dim rsTest
  On Error Resume Next
  Err.Clear
  Set rsTest = conn.Execute("SELECT TOP 1 * FROM [" & tblName & "]")
  If Err.Number = 0 Then
    TableExists = True
    rsTest.Close
  Else
    TableExists = False
  End If
  Err.Clear
  On Error GoTo 0
End Function

Function ColumnExists(conn, tblName, colName)
  Dim rsTest
  On Error Resume Next
  Err.Clear
  Set rsTest = conn.Execute("SELECT TOP 1 [" & colName & "] FROM [" & tblName & "]")
  If Err.Number = 0 Then
    ColumnExists = True
    rsTest.Close
  Else
    ColumnExists = False
  End If
  Err.Clear
  On Error GoTo 0
End Function

' 1. Bo sung cot Evaluations.ChungJson & MonthlyScoreLines (02a)
If ColumnExists(cn, "Evaluations", "ChungJson") Then
  WScript.Echo "[BO QUA] Cot Evaluations.ChungJson da ton tai."
Else
  cn.Execute "ALTER TABLE Evaluations ADD COLUMN ChungJson MEMO"
  WScript.Echo "[OK] Da them cot Evaluations.ChungJson."
End If

Dim col02a
For Each col02a In Array("KetQuaLinhVuc", "ToChucTrienKhai", "NangLucDoanKet")
  If ColumnExists(cn, "MonthlyScoreLines", col02a) Then
    WScript.Echo "[BO QUA] Cot MonthlyScoreLines." & col02a & " da ton tai."
  Else
    cn.Execute "ALTER TABLE MonthlyScoreLines ADD COLUMN " & col02a & " DOUBLE"
    WScript.Echo "[OK] Da them cot MonthlyScoreLines." & col02a & "."
  End If
Next

' 2. Tao bang QuarterPlanDocs
If TableExists(cn, "QuarterPlanDocs") Then
  WScript.Echo "[BO QUA] Bang QuarterPlanDocs da ton tai."
Else
  cn.Execute "CREATE TABLE QuarterPlanDocs (" & _
    "ID COUNTER PRIMARY KEY, " & _
    "DocKey TEXT(120) NOT NULL, " & _
    "FormKind TEXT(10) NOT NULL, " & _
    "DeptCode TEXT(40), " & _
    "OwnerUser TEXT(60), " & _
    "PlanYear LONG NOT NULL, " & _
    "PlanQuarter LONG NOT NULL, " & _
    "TasksJson MEMO, " & _
    "HasDelayedTrongTam YESNO, " & _
    "HasDelayedNQ57 YESNO, " & _
    "UpdatedBy TEXT(60), " & _
    "UpdatedAt DATETIME)"
  On Error Resume Next
  cn.Execute "CREATE UNIQUE INDEX UX_QuarterPlanDocs_Key ON QuarterPlanDocs (DocKey)"
  On Error GoTo 0
  WScript.Echo "[OK] Da tao bang QuarterPlanDocs."
End If

' 3. Tao bang WorkflowChecklists
If TableExists(cn, "WorkflowChecklists") Then
  WScript.Echo "[BO QUA] Bang WorkflowChecklists da ton tai."
Else
  cn.Execute "CREATE TABLE WorkflowChecklists (" & _
    "ID COUNTER PRIMARY KEY, " & _
    "CheckKey TEXT(120) NOT NULL, " & _
    "OwnerUser TEXT(60), " & _
    "PlanYear LONG NOT NULL, " & _
    "PlanQuarter LONG NOT NULL, " & _
    "StateJson MEMO, " & _
    "UpdatedAt DATETIME)"
  On Error Resume Next
  cn.Execute "CREATE UNIQUE INDEX UX_WorkflowChecklists_Key ON WorkflowChecklists (CheckKey)"
  On Error GoTo 0
  WScript.Echo "[OK] Da tao bang WorkflowChecklists."
End If

' 4. Khoi tao mau ke hoach don vi (Mau 01) cho Quy hien tai neu bang dang trong
Dim rsCnt, nowYr, nowQ, endMo
Set rsCnt = cn.Execute("SELECT COUNT(*) AS C FROM QuarterPlanDocs")
If CLng(rsCnt("C")) = 0 Then
  nowYr = Year(Now)
  nowQ = Int((Month(Now) - 1) / 3) + 1
  endMo = Right("0" & CStr(nowQ * 3), 2)

  Dim tasksCNTT, tasksKT
  tasksCNTT = "[{""id"":""t_cntt_1"",""nhiemVu"":""Trien khai ha tang ung dung chuyen doi so va an toan thong tin tai KBNN KV VIII theo NQ 57-NQ/TW"",""nhom"":""nq57"",""hanHoanThanh"":""20/" & endMo & "/" & nowYr & """,""isNQ57"":true,""isTrongTam"":true,""tienDo"":""dung_han"",""sanPham"":""Bao cao ket qua van hanh he thong CNTT"",""giaiTrinh"":"""",""ghiChu"":""Nhiem vu trong tam NQ 57""}," & _
              "{""id"":""t_cntt_2"",""nhiemVu"":""Ho tro giao dich DVC truc tuyen va van hanh on dinh he thong TABMIS"",""nhom"":""thuong_xuyen"",""hanHoanThanh"":""25/" & endMo & "/" & nowYr & """,""isNQ57"":false,""isTrongTam"":false,""tienDo"":""dung_han"",""sanPham"":""Nhat ky ho tro DVC"",""giaiTrinh"":"""",""ghiChu"":""""}]"

  tasksKT = "[{""id"":""t_kt_1"",""nhiemVu"":""Tong hop quyet toan ngan sach nha nuoc quy va kiem soat so lieu khoa so"",""nhom"":""trong_tam"",""hanHoanThanh"":""20/" & endMo & "/" & nowYr & """,""isNQ57"":false,""isTrongTam"":true,""tienDo"":""dung_han"",""sanPham"":""Bao cao quyet toan NSNN quy"",""giaiTrinh"":"""",""ghiChu"":""Nhiem vu trong tam""}]"

  Dim cmdSeed
  Set cmdSeed = CreateObject("ADODB.Command")
  Set cmdSeed.ActiveConnection = cn
  cmdSeed.CommandType = 1
  cmdSeed.CommandText = "INSERT INTO QuarterPlanDocs (DocKey, FormKind, DeptCode, OwnerUser, PlanYear, PlanQuarter, TasksJson, HasDelayedTrongTam, HasDelayedNQ57, UpdatedBy, UpdatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,Now())"
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 120, "M01_PHTGDCNTT_" & nowYr & "_Q" & nowQ)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 10, "M01")
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 40, "PHTGDCNTT")
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 60, "PHTGDCNTT")
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 3, 1, , CLng(nowYr))
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 3, 1, , CLng(nowQ))
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 203, 1, Len(tasksCNTT), tasksCNTT)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 11, 1, , False)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 11, 1, , False)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 60, "sysadmin")
  cmdSeed.Execute()

  Set cmdSeed = CreateObject("ADODB.Command")
  Set cmdSeed.ActiveConnection = cn
  cmdSeed.CommandType = 1
  cmdSeed.CommandText = "INSERT INTO QuarterPlanDocs (DocKey, FormKind, DeptCode, OwnerUser, PlanYear, PlanQuarter, TasksJson, HasDelayedTrongTam, HasDelayedNQ57, UpdatedBy, UpdatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,Now())"
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 120, "M01_PKTNN_" & nowYr & "_Q" & nowQ)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 10, "M01")
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 40, "PKTNN")
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 60, "PKTNN")
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 3, 1, , CLng(nowYr))
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 3, 1, , CLng(nowQ))
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 203, 1, Len(tasksKT), tasksKT)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 11, 1, , False)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 11, 1, , False)
  cmdSeed.Parameters.Append cmdSeed.CreateParameter("", 202, 1, 60, "sysadmin")
  cmdSeed.Execute()

  WScript.Echo "[OK] Da khoi tao ke hoach don vi mau (M01) cho Quy " & nowQ & "/" & nowYr & "."
End If
rsCnt.Close

cn.Close
WScript.Echo "HOAN TAT CAP NHAT CSDL ACCESS CHO KB8 SMART ACCOUNTANT!"
