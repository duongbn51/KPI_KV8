<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<!--#include file="config.asp"-->
<!--#include file="auth.asp"-->
<%
Response.ContentType = "application/json; charset=utf-8"
Response.CodePage = 65001
Response.Charset = "utf-8"
On Error Resume Next
Call RequireLogin()

Function R(name)
  Dim v
  v = Request.Form(name) & ""
  If v = "" Then v = Request.QueryString(name) & ""
  If v = "" Then v = Request(name) & ""
  R = Trim(v)
End Function

Function Num(name, defaultVal)
  Dim v: v = R(name)
  v = Replace(v, ",", ".")
  If v = "" Or Not IsNumeric(v) Then Num = defaultVal Else Num = CDbl(v)
End Function

Function NumL(name, defaultVal)
  Dim v: v = R(name)
  If v = "" Or Not IsNumeric(v) Then NumL = defaultVal Else NumL = CLng(v)
End Function

Function SqlNum(val)
  Dim s
  s = Replace(CStr(CDbl(val)), ",", ".")
  If Left(s, 1) = "." Then s = "0" & s
  If Left(s, 2) = "-." Then s = "-0." & Mid(s, 3)
  SqlNum = s
End Function

Function SafeCol(rsObj, colName, defVal)
  Err.Clear
  Dim v
  v = rsObj(colName)
  If Err.Number <> 0 Or IsNull(v) Or CStr(v & "") = "" Then
    Err.Clear
    SafeCol = defVal
  Else
    SafeCol = v
  End If
End Function

Function ClampRatio(val)
  Dim x: x = CDbl(val)
  If x > 1 Then x = x / 100
  If x < 0 Then x = 0
  If x > 1 Then x = 1
  ClampRatio = x
End Function

Function AuthorizeEmployeeAccess(cn, targetEmpId)
  If targetEmpId <= 0 Then
    AuthorizeEmployeeAccess = True
    Exit Function
  End If
  If Not CurrentUserIsManager() Then
    AuthorizeEmployeeAccess = (targetEmpId = CLng(0 & Session("EmployeeID")))
    Exit Function
  End If
  If CurrentUserIsDeptManager() Then
    Dim cmdD, rsD
    Set cmdD = Server.CreateObject("ADODB.Command")
    Set cmdD.ActiveConnection = cn
    cmdD.CommandText = "SELECT DepartmentID FROM Employees WHERE ID=?"
    cmdD.CommandType = 1
    Call AddLongParam(cmdD, targetEmpId)
    Set rsD = cmdD.Execute()
    If rsD.EOF Then
      rsD.Close
      AuthorizeEmployeeAccess = False
    Else
      AuthorizeEmployeeAccess = (CLng(0 & rsD("DepartmentID")) = CLng(0 & Session("DepartmentID")))
      rsD.Close
    End If
    Exit Function
  End If
  AuthorizeEmployeeAccess = True
End Function

Dim action, cn, rs, cmd, sql
action = LCase(R("action"))
If action = "" Then action = "list"

Err.Clear
Set cn = GetConn()
If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""Ket noi: " & JsonEscape(Err.Description) & """}"
  Response.End
End If

If action = "list" Then
  Dim empIdStr, yStr, mStr, uname, empId
  empIdStr = R("employeeId")
  yStr = R("year")
  mStr = R("month")
  uname = R("username")
  If uname = "" Then uname = R("employeeCode")

  If Not CurrentUserIsManager() Then
    empIdStr = CStr(Session("EmployeeID") & "")
    uname = CStr(Session("UserName") & "")
    If empIdStr = "" Or empIdStr = "0" Then
      Response.Write "{""ok"":false,""error"":""Tai khoan chua duoc gan ho so nhan vien trong Access""}"
      cn.Close: Response.End
    End If
  End If

  empId = 0
  If empIdStr <> "" And IsNumeric(empIdStr) Then empId = CLng(empIdStr)
  If empId = 0 And uname <> "" Then
    Set cmd = Server.CreateObject("ADODB.Command")
    Set cmd.ActiveConnection = cn
    cmd.CommandText = "SELECT ID FROM Employees WHERE EmployeeCode=?"
    cmd.CommandType = 1
    Call AddStrParam(cmd, uname, 40)
    Set rs = cmd.Execute()
    If Not rs.EOF Then empId = CLng(rs("ID"))
    rs.Close
  End If

  If empId > 0 Then
    If Not AuthorizeEmployeeAccess(cn, empId) Then
      cn.Close
      Call JsonForbidden("Khong co quyen xem diem nhan su phong khac")
    End If
  End If

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandType = 1
  sql = "SELECT M.*, E.EmployeeCode, U.Username FROM (MonthlyScoreLines M LEFT JOIN Employees E ON M.EmployeeID=E.ID) LEFT JOIN Users U ON E.UserID=U.ID WHERE 1=1"
  If empId > 0 Then
    sql = sql & " AND M.EmployeeID=?"
    Call AddLongParam(cmd, empId)
  End If
  If yStr <> "" And IsNumeric(yStr) Then
    sql = sql & " AND M.ScoreYear=?"
    Call AddLongParam(cmd, CLng(yStr))
  End If
  If mStr <> "" And IsNumeric(mStr) Then
    sql = sql & " AND M.ScoreMonth=?"
    Call AddLongParam(cmd, CLng(mStr))
  End If
  If CurrentUserIsDeptManager() Then
    sql = sql & " AND M.EmployeeID IN (SELECT ID FROM Employees WHERE DepartmentID=?)"
    Call AddLongParam(cmd, CLng(0 & Session("DepartmentID")))
  End If
  sql = sql & " ORDER BY M.ScoreYear DESC, M.ScoreMonth DESC, M.ID DESC"
  cmd.CommandText = sql

  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""List: " & JsonEscape(Err.Description) & """}"
    cn.Close: Response.End
  End If

  Response.Write "{""ok"":true,""store"":""access"",""rows"":["
  Dim first, dVal, hsVal, dongV, unameRow, htRow, errRow, delRow, lvRow, tcRow, dkRow
  first = True
  Do Until rs.EOF
    If Not first Then Response.Write ","
    first = False
    dVal = 0: If Not IsNull(rs("DiemBoTieuChi")) Then dVal = rs("DiemBoTieuChi")
    hsVal = 1: If Not IsNull(rs("HeSoLanhDao")) Then hsVal = rs("HeSoLanhDao")
    dongV = 0: If Not IsNull(rs("DiemDong")) Then dongV = rs("DiemDong")
    unameRow = CStr(rs("Username") & "")
    If unameRow = "" Then unameRow = CStr(rs("EmployeeCode") & "")
    htRow = "true"
    If CStr(rs("HoanThanh") & "") = "False" Or CStr(rs("HoanThanh") & "") = "0" Then htRow = "false"
    errRow = 0: If Not IsNull(rs("SoLanKhongDat")) Then errRow = CLng(rs("SoLanKhongDat"))
    delRow = 0: If Not IsNull(rs("SoLanCham")) Then delRow = CLng(rs("SoLanCham"))
    lvRow = ClampRatio(SafeCol(rs, "KetQuaLinhVuc", 1))
    tcRow = ClampRatio(SafeCol(rs, "ToChucTrienKhai", 1))
    dkRow = ClampRatio(SafeCol(rs, "NangLucDoanKet", 1))

    Response.Write "{"
    Response.Write """id"":" & rs("ID") & ","
    Response.Write """employeeId"":" & rs("EmployeeID") & ","
    Response.Write """username"":""" & JsonEscape(unameRow) & ""","
    Response.Write """year"":" & rs("ScoreYear") & ","
    Response.Write """month"":" & rs("ScoreMonth") & ","
    Response.Write """nhiemVu"":""" & JsonEscape(rs("NhiemVu") & "") & ""","
    Response.Write """congViec"":""" & JsonEscape(rs("CongViecChiTiet") & "") & ""","
    Response.Write """sanPham"":""" & JsonEscape(rs("SanPhamDauRa") & "") & ""","
    Response.Write """diemGoc"":" & SqlNum(dVal) & ","
    Response.Write """heSoLanhDao"":" & SqlNum(hsVal) & ","
    Response.Write """diemDong"":" & SqlNum(dongV) & ","
    Response.Write """hoanThanh"":" & htRow & ","
    Response.Write """errors"":" & errRow & ","
    Response.Write """delays"":" & delRow & ","
    Response.Write """ketQuaLV"":" & SqlNum(lvRow) & ","
    Response.Write """toChuc"":" & SqlNum(tcRow) & ","
    Response.Write """doanKet"":" & SqlNum(dkRow) & ","
    Response.Write """ghiChu"":""" & JsonEscape(rs("GhiChu") & "") & """"
    Response.Write "}"
    rs.MoveNext
  Loop
  Response.Write "]}"
  rs.Close

ElseIf action = "clear_month" Then
  Dim cEmpId, cYr, cMo, cUname
  cEmpId = NumL("employeeId", 0)
  cYr = NumL("year", 0)
  cMo = NumL("month", 0)
  cUname = R("username")
  If cUname = "" Then cUname = R("employeeCode")
  If Not CurrentUserIsManager() Then
    cEmpId = CLng(0 & Session("EmployeeID"))
  ElseIf cEmpId = 0 And cUname <> "" Then
    Set cmd = Server.CreateObject("ADODB.Command")
    Set cmd.ActiveConnection = cn
    cmd.CommandText = "SELECT ID FROM Employees WHERE EmployeeCode=?"
    cmd.CommandType = 1
    Call AddStrParam(cmd, cUname, 40)
    Set rs = cmd.Execute()
    If Not rs.EOF Then cEmpId = CLng(rs("ID"))
    rs.Close
  End If
  If cEmpId <= 0 Or cYr <= 0 Or cMo <= 0 Then
    Response.Write "{""ok"":false,""error"":""Thieu employeeId/year/month""}"
    cn.Close: Response.End
  End If
  If Not AuthorizeEmployeeAccess(cn, cEmpId) Then
    cn.Close
    Call JsonForbidden("Khong co quyen xoa diem nhan su phong khac")
  End If

  Err.Clear
  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "DELETE FROM MonthlyScoreLines WHERE EmployeeID=? AND ScoreYear=? AND ScoreMonth=?"
  cmd.CommandType = 1
  Call AddLongParam(cmd, cEmpId)
  Call AddLongParam(cmd, cYr)
  Call AddLongParam(cmd, cMo)
  cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""clear_month: " & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true,""message"":""Da lam moi du lieu thang truoc khi luu""}"
  End If

ElseIf action = "save" Then
  Dim eId, sy, sm, nv, cv, sp, diem, heso, dSau, dong, ghichu, htBool, errN, delN, lvVal, tcVal, dkVal
  eId = NumL("employeeId", 0)
  sy = NumL("year", 0)
  sm = NumL("month", 0)
  If Not CurrentUserIsManager() Then eId = CLng(0 & Session("EmployeeID"))
  If eId = 0 Then
    Dim un2: un2 = R("username")
    If un2 = "" Then un2 = R("employeeCode")
    If un2 <> "" Then
      Set cmd = Server.CreateObject("ADODB.Command")
      Set cmd.ActiveConnection = cn
      cmd.CommandText = "SELECT ID FROM Employees WHERE EmployeeCode=?"
      cmd.CommandType = 1
      Call AddStrParam(cmd, un2, 40)
      Set rs = cmd.Execute()
      If Not rs.EOF Then eId = CLng(rs("ID"))
      rs.Close
    End If
  End If

  If eId <= 0 Or sy <= 0 Or sm <= 0 Then
    Response.Write "{""ok"":false,""error"":""Thieu employeeId/year/month""}"
    cn.Close: Response.End
  End If
  If Not AuthorizeEmployeeAccess(cn, eId) Then
    cn.Close
    Call JsonForbidden("Khong co quyen luu diem nhan su phong khac")
  End If

  nv = R("nhiemVu"): cv = R("congViec"): sp = R("sanPham")
  diem = Num("diemGoc", 0): If diem = 0 Then diem = Num("diemBoTieuChi", 0)
  heso = Num("heSoLanhDao", 1): If heso = 0 Then heso = 1
  dSau = diem * heso
  dong = Num("diemDong", 0)
  ghichu = R("ghiChu")
  htBool = True
  If LCase(R("hoanThanh")) = "false" Or R("hoanThanh") = "0" Or LCase(R("hoanThanh")) = "no" Then htBool = False
  errN = NumL("errors", 0)
  delN = NumL("delays", 0)
  lvVal = ClampRatio(Num("ketQuaLV", 1))
  tcVal = ClampRatio(Num("toChuc", 1))
  dkVal = ClampRatio(Num("doanKet", 1))

  Err.Clear
  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandType = 1
  cmd.CommandText = "INSERT INTO MonthlyScoreLines (" & _
    "EmployeeID, ScoreYear, ScoreMonth, NhiemVu, CongViecChiTiet, SanPhamDauRa, " & _
    "DiemBoTieuChi, HeSoLanhDao, DiemSauHeSo, HoanThanh, SoLanKhongDat, SoLanCham, KetQuaLinhVuc, ToChucTrienKhai, NangLucDoanKet, DiemDong, GhiChu, CreatedAt" & _
    ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, Now())"
  Call AddLongParam(cmd, eId)
  Call AddLongParam(cmd, sy)
  Call AddLongParam(cmd, sm)
  Call AddStrParam(cmd, nv, 255)
  Call AddStrParam(cmd, cv, 255)
  Call AddStrParam(cmd, sp, 255)
  Call AddDblParam(cmd, diem)
  Call AddDblParam(cmd, heso)
  Call AddDblParam(cmd, dSau)
  Call AddBoolParam(cmd, htBool)
  Call AddLongParam(cmd, errN)
  Call AddLongParam(cmd, delN)
  Call AddDblParam(cmd, lvVal)
  Call AddDblParam(cmd, tcVal)
  Call AddDblParam(cmd, dkVal)
  Call AddDblParam(cmd, dong)
  Call AddMemoParam(cmd, ghichu)
  cmd.Execute()

  If Err.Number <> 0 Then
    Err.Clear
    Set cmd = Server.CreateObject("ADODB.Command")
    Set cmd.ActiveConnection = cn
    cmd.CommandType = 1
    cmd.CommandText = "INSERT INTO MonthlyScoreLines (" & _
      "EmployeeID, ScoreYear, ScoreMonth, NhiemVu, CongViecChiTiet, SanPhamDauRa, " & _
      "DiemBoTieuChi, HeSoLanhDao, DiemSauHeSo, HoanThanh, SoLanKhongDat, SoLanCham, DiemDong, GhiChu, CreatedAt" & _
      ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, Now())"
    Call AddLongParam(cmd, eId)
    Call AddLongParam(cmd, sy)
    Call AddLongParam(cmd, sm)
    Call AddStrParam(cmd, nv, 255)
    Call AddStrParam(cmd, cv, 255)
    Call AddStrParam(cmd, sp, 255)
    Call AddDblParam(cmd, diem)
    Call AddDblParam(cmd, heso)
    Call AddDblParam(cmd, dSau)
    Call AddBoolParam(cmd, htBool)
    Call AddLongParam(cmd, errN)
    Call AddLongParam(cmd, delN)
    Call AddDblParam(cmd, dong)
    Call AddMemoParam(cmd, ghichu)
    cmd.Execute()
  End If

  If Err.Number <> 0 Then
    Err.Clear
    Set cmd = Server.CreateObject("ADODB.Command")
    Set cmd.ActiveConnection = cn
    cmd.CommandType = 1
    cmd.CommandText = "INSERT INTO MonthlyScoreLines (" & _
      "EmployeeID, ScoreYear, ScoreMonth, NhiemVu, CongViecChiTiet, SanPhamDauRa, " & _
      "DiemBoTieuChi, HeSoLanhDao, DiemSauHeSo, HoanThanh, SoLanKhongDat, SoLanCham, DiemDong, GhiChu" & _
      ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    Call AddLongParam(cmd, eId)
    Call AddLongParam(cmd, sy)
    Call AddLongParam(cmd, sm)
    Call AddStrParam(cmd, nv, 255)
    Call AddStrParam(cmd, cv, 255)
    Call AddStrParam(cmd, sp, 255)
    Call AddDblParam(cmd, diem)
    Call AddDblParam(cmd, heso)
    Call AddDblParam(cmd, dSau)
    Call AddBoolParam(cmd, htBool)
    Call AddLongParam(cmd, errN)
    Call AddLongParam(cmd, delN)
    Call AddDblParam(cmd, dong)
    Call AddMemoParam(cmd, ghichu)
    cmd.Execute()
  End If

  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""Khong ghi duoc vao Access: " & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true,""message"":""Da luu Access"",""store"":""access"",""employeeId"":" & eId & ",""year"":" & sy & ",""month"":" & sm & "}"
  End If

Else
  Response.Write "{""ok"":false,""error"":""action=list|save|clear_month""}"
End If

If Not cn Is Nothing Then If cn.State = 1 Then cn.Close
%>
