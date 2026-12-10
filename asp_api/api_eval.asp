<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<!--#include file="config.asp"-->
<!--#include file="auth.asp"-->
<%
Response.ContentType = "application/json; charset=utf-8"
Response.CodePage = 65001
Response.Charset = "utf-8"
On Error Resume Next
Call RequireLogin()

Function R(n)
  Dim v: v = Request.Form(n) & ""
  If v = "" Then v = Request.QueryString(n) & ""
  If v = "" Then v = Request(n) & ""
  R = Trim(v)
End Function

Function NzDJson(v)
  If IsNull(v) Or CStr(v & "") = "" Or Not IsNumeric(v) Then
    NzDJson = "null"
  Else
    Dim s: s = Replace(CStr(CDbl(v)), ",", ".")
    If Left(s, 1) = "." Then s = "0" & s
    If Left(s, 2) = "-." Then s = "-0." & Mid(s, 3)
    NzDJson = s
  End If
End Function

Function NumOrZero(s)
  Dim t: t = Replace(Trim(s & ""), ",", ".")
  If t = "" Or Not IsNumeric(t) Then NumOrZero = 0 Else NumOrZero = CDbl(t)
End Function

Function AuthorizeEvalEmp(cn, empId)
  If empId <= 0 Then
    AuthorizeEvalEmp = False
    Exit Function
  End If
  If Not CurrentUserIsManager() Then
    AuthorizeEvalEmp = (empId = CLng(0 & Session("EmployeeID")))
    Exit Function
  End If
  If CurrentUserIsDeptManager() Then
    Dim cmdD, rsD
    Set cmdD = Server.CreateObject("ADODB.Command")
    Set cmdD.ActiveConnection = cn
    cmdD.CommandText = "SELECT DepartmentID FROM Employees WHERE ID=?"
    cmdD.CommandType = 1
    Call AddLongParam(cmdD, empId)
    Set rsD = cmdD.Execute()
    If rsD.EOF Then
      rsD.Close
      AuthorizeEvalEmp = False
    Else
      AuthorizeEvalEmp = (CLng(0 & rsD("DepartmentID")) = CLng(0 & Session("DepartmentID")))
      rsD.Close
    End If
    Exit Function
  End If
  AuthorizeEvalEmp = True
End Function

Function SafeJsonObj(raw)
  Dim t: t = Trim(raw & "")
  If Len(t) >= 2 And Left(t, 1) = "{" And Right(t, 1) = "}" Then
    SafeJsonObj = t
  Else
    SafeJsonObj = "null"
  End If
End Function

Dim action, cn, cmd, rs, sql
action = LCase(R("action"))

Err.Clear
Set cn = GetConn()
If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""Ket noi: " & JsonEscape(Err.Description) & """}"
  Response.End
End If

If action = "get" Then
  Dim empId, yr, qq
  empId = CLng(0 & R("employeeId"))
  If Not CurrentUserIsManager() Then empId = CLng(0 & Session("EmployeeID"))
  yr = CLng(0 & R("year"))
  qq = CLng(0 & R("quarter"))
  If Not AuthorizeEvalEmp(cn, empId) Then
    cn.Close
    Call JsonForbidden("Khong co quyen xem Mau 01 nhan su phong khac")
  End If

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "SELECT * FROM Evaluations WHERE EmployeeID=? AND EvalYear=? AND EvalQuarter=?"
  cmd.CommandType = 1
  Call AddLongParam(cmd, empId)
  Call AddLongParam(cmd, yr)
  Call AddLongParam(cmd, qq)
  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
    cn.Close: Response.End
  End If

  If rs.EOF Then
    Response.Write "{""ok"":true,""row"":null}"
  Else
    Dim chungOut: chungOut = "null"
    On Error Resume Next
    Dim cVal: cVal = rs("ChungJson") & ""
    If Err.Number = 0 Then chungOut = SafeJsonObj(cVal)
    Err.Clear
    Dim updAt: updAt = ""
    If Not IsNull(rs("SubmittedAt")) Then updAt = CStr(rs("SubmittedAt"))
    On Error GoTo 0

    Response.Write "{""ok"":true,""row"":{"
    Response.Write """id"":" & rs("ID") & ","
    Response.Write """employeeId"":" & rs("EmployeeID") & ","
    Response.Write """year"":" & rs("EvalYear") & ","
    Response.Write """quarter"":" & rs("EvalQuarter") & ","
    Response.Write """chung"":" & chungOut & ","
    Response.Write """diemTieuChiChung"":" & NzDJson(rs("DiemTieuChiChung")) & ","
    Response.Write """diemTB3Thang"":" & NzDJson(rs("DiemTB3Thang")) & ","
    Response.Write """diemKetQuaNV"":" & NzDJson(rs("DiemKetQuaNV")) & ","
    Response.Write """tongDiem"":" & NzDJson(rs("TongDiem")) & ","
    Response.Write """xepLoai"":""" & JsonEscape(rs("XepLoaiCuoi") & "") & ""","
    Response.Write """uuDiem"":""" & JsonEscape(rs("UuDiem") & "") & ""","
    Response.Write """hanChe"":""" & JsonEscape(rs("HanChe") & "") & ""","
    Response.Write """yKienLanhDao"":""" & JsonEscape(rs("YKienLanhDao") & "") & ""","
    Response.Write """status"":""" & JsonEscape(rs("RowStatus") & "") & ""","
    Response.Write """updatedAt"":""" & JsonEscape(updAt) & """"
    Response.Write "}}"
  End If
  rs.Close

ElseIf action = "save" Then
  empId = CLng(0 & R("employeeId"))
  If Not CurrentUserIsManager() Then empId = CLng(0 & Session("EmployeeID"))
  yr = CLng(0 & R("year"))
  qq = CLng(0 & R("quarter"))
  If empId <= 0 Or yr <= 0 Or qq <= 0 Then
    Response.Write "{""ok"":false,""error"":""Thieu employeeId/year/quarter""}"
    cn.Close: Response.End
  End If
  If Not AuthorizeEvalEmp(cn, empId) Then
    cn.Close
    Call JsonForbidden("Khong co quyen luu Mau 01 nhan su phong khac")
  End If

  Dim dChung, dTB, dNV, tong, xl, uu, han, yk, st, chungRaw
  dChung = NumOrZero(R("diemTieuChiChung"))
  dTB = NumOrZero(R("diemTB3Thang"))
  dNV = NumOrZero(R("diemKetQuaNV"))
  tong = NumOrZero(R("tongDiem"))
  xl = R("xepLoai")
  uu = R("uuDiem")
  han = R("hanChe")
  yk = R("yKienLanhDao")
  st = R("status"): If st = "" Then st = "draft"
  chungRaw = SafeJsonObj(R("chungJson"))
  If chungRaw = "null" Then chungRaw = "{}"

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "SELECT ID FROM Evaluations WHERE EmployeeID=? AND EvalYear=? AND EvalQuarter=?"
  cmd.CommandType = 1
  Call AddLongParam(cmd, empId)
  Call AddLongParam(cmd, yr)
  Call AddLongParam(cmd, qq)
  Set rs = cmd.Execute()
  Dim hasRow: hasRow = Not rs.EOF
  rs.Close

  Err.Clear
  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandType = 1
  If Not hasRow Then
    cmd.CommandText = "INSERT INTO Evaluations (EmployeeID, EvalYear, EvalQuarter, ChungJson, DiemTieuChiChung, DiemTB3Thang, DiemKetQuaNV, TongDiem, XepLoaiCuoi, UuDiem, HanChe, YKienLanhDao, RowStatus, SubmittedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,Now())"
    Call AddLongParam(cmd, empId)
    Call AddLongParam(cmd, yr)
    Call AddLongParam(cmd, qq)
    Call AddMemoParam(cmd, chungRaw)
    Call AddDblParam(cmd, dChung)
    Call AddDblParam(cmd, dTB)
    Call AddDblParam(cmd, dNV)
    Call AddDblParam(cmd, tong)
    Call AddStrParam(cmd, xl, 64)
    Call AddMemoParam(cmd, uu)
    Call AddMemoParam(cmd, han)
    Call AddMemoParam(cmd, yk)
    Call AddStrParam(cmd, st, 30)
  Else
    cmd.CommandText = "UPDATE Evaluations SET ChungJson=?, DiemTieuChiChung=?, DiemTB3Thang=?, DiemKetQuaNV=?, TongDiem=?, XepLoaiCuoi=?, UuDiem=?, HanChe=?, YKienLanhDao=?, RowStatus=?, SubmittedAt=Now() WHERE EmployeeID=? AND EvalYear=? AND EvalQuarter=?"
    Call AddMemoParam(cmd, chungRaw)
    Call AddDblParam(cmd, dChung)
    Call AddDblParam(cmd, dTB)
    Call AddDblParam(cmd, dNV)
    Call AddDblParam(cmd, tong)
    Call AddStrParam(cmd, xl, 64)
    Call AddMemoParam(cmd, uu)
    Call AddMemoParam(cmd, han)
    Call AddMemoParam(cmd, yk)
    Call AddStrParam(cmd, st, 30)
    Call AddLongParam(cmd, empId)
    Call AddLongParam(cmd, yr)
    Call AddLongParam(cmd, qq)
  End If
  cmd.Execute()

  ' Fallback neu DB Access chua chay script bo sung cot ChungJson
  If Err.Number <> 0 Then
    Err.Clear
    Set cmd = Server.CreateObject("ADODB.Command")
    Set cmd.ActiveConnection = cn
    cmd.CommandType = 1
    If Not hasRow Then
      cmd.CommandText = "INSERT INTO Evaluations (EmployeeID, EvalYear, EvalQuarter, DiemTieuChiChung, DiemTB3Thang, DiemKetQuaNV, TongDiem, XepLoaiCuoi, UuDiem, HanChe, YKienLanhDao, RowStatus, SubmittedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,Now())"
      Call AddLongParam(cmd, empId)
      Call AddLongParam(cmd, yr)
      Call AddLongParam(cmd, qq)
      Call AddDblParam(cmd, dChung)
      Call AddDblParam(cmd, dTB)
      Call AddDblParam(cmd, dNV)
      Call AddDblParam(cmd, tong)
      Call AddStrParam(cmd, xl, 64)
      Call AddMemoParam(cmd, uu)
      Call AddMemoParam(cmd, han)
      Call AddMemoParam(cmd, yk)
      Call AddStrParam(cmd, st, 30)
    Else
      cmd.CommandText = "UPDATE Evaluations SET DiemTieuChiChung=?, DiemTB3Thang=?, DiemKetQuaNV=?, TongDiem=?, XepLoaiCuoi=?, UuDiem=?, HanChe=?, YKienLanhDao=?, RowStatus=? WHERE EmployeeID=? AND EvalYear=? AND EvalQuarter=?"
      Call AddDblParam(cmd, dChung)
      Call AddDblParam(cmd, dTB)
      Call AddDblParam(cmd, dNV)
      Call AddDblParam(cmd, tong)
      Call AddStrParam(cmd, xl, 64)
      Call AddMemoParam(cmd, uu)
      Call AddMemoParam(cmd, han)
      Call AddMemoParam(cmd, yk)
      Call AddStrParam(cmd, st, 30)
      Call AddLongParam(cmd, empId)
      Call AddLongParam(cmd, yr)
      Call AddLongParam(cmd, qq)
    End If
    cmd.Execute()
  End If

  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true,""message"":""Da luu Mau 01""}"
  End If

ElseIf action = "list" Then
  If Not CurrentUserIsManager() Then
    cn.Close
    Call JsonForbidden("Khong co quyen xem danh sach danh gia")
  End If
  yr = CLng(0 & R("year"))
  qq = CLng(0 & R("quarter"))

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandType = 1
  sql = "SELECT E.*, Emp.FullName, Emp.EmployeeCode, U.Username FROM (Evaluations E LEFT JOIN Employees Emp ON E.EmployeeID=Emp.ID) LEFT JOIN Users U ON Emp.UserID=U.ID WHERE 1=1"
  If yr > 0 Then
    sql = sql & " AND E.EvalYear=?"
    Call AddLongParam(cmd, yr)
  End If
  If qq > 0 Then
    sql = sql & " AND E.EvalQuarter=?"
    Call AddLongParam(cmd, qq)
  End If
  If CurrentUserIsDeptManager() Then
    sql = sql & " AND Emp.DepartmentID=?"
    Call AddLongParam(cmd, CLng(0 & Session("DepartmentID")))
  End If
  cmd.CommandText = sql

  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
    cn.Close: Response.End
  End If

  Response.Write "{""ok"":true,""rows"":["
  Dim first, unRow, updRow
  first = True
  Do Until rs.EOF
    If Not first Then Response.Write ","
    first = False
    unRow = CStr(rs("Username") & "")
    If unRow = "" Then unRow = CStr(rs("EmployeeCode") & "")
    updRow = "": If Not IsNull(rs("SubmittedAt")) Then updRow = CStr(rs("SubmittedAt"))
    Response.Write "{"
    Response.Write """employeeId"":" & rs("EmployeeID") & ","
    Response.Write """username"":""" & JsonEscape(unRow) & ""","
    Response.Write """name"":""" & JsonEscape(rs("FullName") & "") & ""","
    Response.Write """diemTieuChiChung"":" & NzDJson(rs("DiemTieuChiChung")) & ","
    Response.Write """diemTB3Thang"":" & NzDJson(rs("DiemTB3Thang")) & ","
    Response.Write """diemKetQuaNV"":" & NzDJson(rs("DiemKetQuaNV")) & ","
    Response.Write """tongDiem"":" & NzDJson(rs("TongDiem")) & ","
    Response.Write """xepLoai"":""" & JsonEscape(rs("XepLoaiCuoi") & "") & ""","
    Response.Write """status"":""" & JsonEscape(rs("RowStatus") & "") & ""","
    Response.Write """updatedAt"":""" & JsonEscape(updRow) & """"
    Response.Write "}"
    rs.MoveNext
  Loop
  Response.Write "]}"
  rs.Close
Else
  Response.Write "{""ok"":false,""error"":""action=get|save|list""}"
End If

If Not cn Is Nothing Then If cn.State = 1 Then cn.Close
%>
