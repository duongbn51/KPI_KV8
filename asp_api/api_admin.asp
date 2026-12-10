<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<!--#include file="config.asp"-->
<!--#include file="auth.asp"-->
<%
Response.ContentType = "application/json; charset=utf-8"
Response.CodePage = 65001
Response.Charset = "utf-8"
On Error Resume Next
Call RequireAdmin()

Function R(name)
  Dim v
  v = Request.Form(name) & ""
  If v = "" Then v = Request.QueryString(name) & ""
  If v = "" Then v = Request(name) & ""
  R = Trim(v)
End Function

Function Q(s)
  Q = Replace(s & "", "'", "''")
End Function

Dim action, cn, rs, sql, first
action = LCase(R("action"))
Set cn = GetConn()
If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""Ket noi: " & JsonEscape(Err.Description) & """}"
  Response.End
End If

If action = "list_departments" Then
  sql = "SELECT ID, Code, DeptName, SortOrder, IsActive FROM Departments ORDER BY SortOrder, DeptName"
  Err.Clear
  Set rs = cn.Execute(sql)
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
    cn.Close : Response.End
  End If
  Response.Write "{""ok"":true,""rows"":["
  first = True
  Do Until rs.EOF
    If Not first Then Response.Write ","
    first = False
    Response.Write "{"
    Response.Write """id"":""" & JsonEscape(rs("Code") & "") & ""","
    Response.Write """code"":""" & JsonEscape(rs("Code") & "") & ""","
    Response.Write """name"":""" & JsonEscape(rs("DeptName") & "") & ""","
    Response.Write """sort"":" & CLng(0 & rs("SortOrder"))
    Response.Write "}"
    rs.MoveNext
  Loop
  Response.Write "]}"
  rs.Close

ElseIf action = "save_department" Then
  Dim dCode, dName, dSort, dOld
  dCode = UCase(R("code"))
  dName = R("name")
  dSort = CLng(0 & R("sort"))
  dOld = UCase(R("oldCode"))
  If dCode = "" Or dName = "" Then
    Response.Write "{""ok"":false,""error"":""Thieu ma hoac ten phong""}"
    cn.Close : Response.End
  End If
  Err.Clear
  If dOld <> "" And dOld <> dCode Then
    cn.Execute "UPDATE Departments SET Code='" & Q(dCode) & "', DeptName='" & Q(dName) & "', SortOrder=" & dSort & " WHERE Code='" & Q(dOld) & "'"
  Else
    Set rs = cn.Execute("SELECT ID FROM Departments WHERE Code='" & Q(dCode) & "'")
    If rs.EOF Then
      cn.Execute "INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive) VALUES ('" & Q(dCode) & "','" & Q(dName) & "','Phong'," & dSort & ",True)"
    Else
      cn.Execute "UPDATE Departments SET DeptName='" & Q(dName) & "', SortOrder=" & dSort & ", IsActive=True WHERE Code='" & Q(dCode) & "'"
    End If
    rs.Close
  End If
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true,""message"":""Da luu phong ban vao Access"",""code"":""" & JsonEscape(dCode) & """}"
  End If

ElseIf action = "delete_department" Then
  dCode = UCase(R("code"))
  Set rs = cn.Execute("SELECT COUNT(*) AS C FROM Employees E INNER JOIN Departments D ON E.DepartmentID=D.ID WHERE D.Code='" & Q(dCode) & "'")
  If Not rs.EOF Then
    If CLng(0 & rs("C")) > 0 Then
      Response.Write "{""ok"":false,""error"":""Con nhan vien thuoc phong nay""}"
      rs.Close : cn.Close : Response.End
    End If
  End If
  rs.Close
  Err.Clear
  cn.Execute "DELETE FROM Departments WHERE Code='" & Q(dCode) & "'"
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true}"
  End If

ElseIf action = "list_officers" Then
  sql = "SELECT U.ID AS UserID, U.Username, U.FullName, U.IsActive, " & _
        "E.ID AS EmpID, E.EmployeeCode, E.Specialty, E.IsKPIAggregator, " & _
        "D.Code AS DeptCode, D.DeptName, P.Code AS PosCode, P.PosName, P.Coefficient, P.FormType " & _
        "FROM ((Users U LEFT JOIN Employees E ON E.UserID=U.ID) " & _
        "LEFT JOIN Departments D ON E.DepartmentID=D.ID) " & _
        "LEFT JOIN Positions P ON E.PositionID=P.ID " & _
        "ORDER BY D.SortOrder, U.FullName"
  Err.Clear
  Set rs = cn.Execute(sql)
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
    cn.Close : Response.End
  End If
  Response.Write "{""ok"":true,""rows"":["
  first = True
  Do Until rs.EOF
    If Not first Then Response.Write ","
    first = False
    Dim roleX, isAdm
    roleX = rs("PosCode") & ""
    If roleX = "" Then roleX = "CV"
    isAdm = "false"
    If LCase(rs("Username") & "") = "sysadmin" Or roleX = "ADMIN" Then isAdm = "true"
    Response.Write "{"
    Response.Write """id"":""" & JsonEscape(rs("Username") & "") & ""","
    Response.Write """name"":""" & JsonEscape(rs("FullName") & "") & ""","
    Response.Write """role"":""" & JsonEscape(roleX) & ""","
    Response.Write """title"":""" & JsonEscape(rs("PosName") & "") & ""","
    Response.Write """deptCode"":""" & JsonEscape(rs("DeptCode") & "") & ""","
    Response.Write """dept"":""" & JsonEscape(rs("DeptName") & "") & ""","
    Response.Write """specialty"":""" & JsonEscape(rs("Specialty") & "") & ""","
    Response.Write """isAdmin"":" & isAdm & ","
    Response.Write """isAggregator"":" & LCase(CStr(rs("IsKPIAggregator") & "") = "True" Or CStr(rs("IsKPIAggregator") & "") = "-1") & ","
    Response.Write """employeeId"":" & CLng(0 & rs("EmpID"))
    Response.Write "}"
    rs.MoveNext
  Loop
  Response.Write "]}"
  rs.Close

ElseIf action = "save_officer" Then
  Dim uname, fulln, pass, role, title, deptCode, maVTVL, specialty
  Dim deptId, posId, userId, empId
  uname = R("id")
  fulln = R("name")
  pass = R("password")
  role = UCase(R("role"))
  title = R("title")
  deptCode = UCase(R("deptCode"))
  maVTVL = R("maVTVL")
  specialty = R("specialty")
  If uname = "" Or fulln = "" Then
    Response.Write "{""ok"":false,""error"":""Thieu id/name""}"
    cn.Close : Response.End
  End If
  If pass = "" Then
    Set rs = cn.Execute("SELECT ID FROM Users WHERE Username='" & Q(uname) & "'")
    If rs.EOF Then
      rs.Close
      Response.Write "{""ok"":false,""error"":""Can nhap mat khau khi tao tai khoan moi""}"
      cn.Close : Response.End
    End If
    rs.Close
  End If
  If role = "" Then role = "CV"
  deptId = 0
  Set rs = cn.Execute("SELECT ID FROM Departments WHERE Code='" & Q(deptCode) & "'")
  If Not rs.EOF Then deptId = CLng(rs("ID"))
  rs.Close
  If deptId = 0 And deptCode <> "" Then
    cn.Execute "INSERT INTO Departments (Code, DeptName, DeptType, SortOrder, IsActive) VALUES ('" & Q(deptCode) & "','" & Q(deptCode) & "','Phong',99,True)"
    Set rs = cn.Execute("SELECT ID FROM Departments WHERE Code='" & Q(deptCode) & "'")
    If Not rs.EOF Then deptId = CLng(rs("ID"))
    rs.Close
  End If
  posId = 0
  Set rs = cn.Execute("SELECT ID FROM Positions WHERE Code='" & Q(role) & "'")
  If Not rs.EOF Then posId = CLng(rs("ID"))
  rs.Close
  If posId = 0 Then
    Dim coef, formT, isLd
    coef = 1 : formT = "02b" : isLd = "False"
    If role = "GD" Then coef = 1.5 : formT = "02a" : isLd = "True"
    If role = "PGD" Then coef = 1.3 : formT = "02a" : isLd = "True"
    If role = "TP" Then coef = 1.2 : formT = "02a" : isLd = "True"
    If role = "PTP" Then coef = 1.1 : formT = "02a" : isLd = "True"
    cn.Execute "INSERT INTO Positions (Code, PosName, Coefficient, FormType, LevelOrder, IsLeader) VALUES ('" & Q(role) & "','" & Q(title) & "'," & Replace(CStr(coef), ",", ".") & ",'" & formT & "',1," & isLd & ")"
    Set rs = cn.Execute("SELECT ID FROM Positions WHERE Code='" & Q(role) & "'")
    If Not rs.EOF Then posId = CLng(rs("ID"))
    rs.Close
  End If
  userId = 0
  Err.Clear
  Set rs = cn.Execute("SELECT ID FROM Users WHERE Username='" & Q(uname) & "'")
  If rs.EOF Then
    cn.Execute "INSERT INTO Users (Username, PasswordHash, FullName, IsActive, CreatedAt) VALUES ('" & Q(uname) & "','" & Q(pass) & "','" & Q(fulln) & "',True,Now())"
    rs.Close
    Set rs = cn.Execute("SELECT ID FROM Users WHERE Username='" & Q(uname) & "'")
  Else
    If pass <> "" Then
      cn.Execute "UPDATE Users SET PasswordHash='" & Q(pass) & "', FullName='" & Q(fulln) & "', IsActive=True WHERE Username='" & Q(uname) & "'"
    Else
      cn.Execute "UPDATE Users SET FullName='" & Q(fulln) & "', IsActive=True WHERE Username='" & Q(uname) & "'"
    End If
  End If
  If Not rs.EOF Then userId = CLng(rs("ID"))
  rs.Close
  empId = 0
  Dim agg: agg = "False"
  If role = "TP" Or role = "PTP" Then agg = "True"
  Set rs = cn.Execute("SELECT ID FROM Employees WHERE EmployeeCode='" & Q(uname) & "' OR UserID=" & userId)
  If rs.EOF Then
    cn.Execute "INSERT INTO Employees (EmployeeCode, FullName, DepartmentID, PositionID, UserID, Specialty, IsKPIAggregator, IsActive, CreatedAt) VALUES (" & _
      "'" & Q(uname) & "','" & Q(fulln) & "'," & deptId & "," & posId & "," & userId & ",'" & Q(specialty & " " & maVTVL) & "'," & agg & ",True,Now())"
  Else
    empId = CLng(rs("ID"))
    cn.Execute "UPDATE Employees SET FullName='" & Q(fulln) & "', DepartmentID=" & deptId & ", PositionID=" & posId & _
      ", UserID=" & userId & ", Specialty='" & Q(specialty & " " & maVTVL) & "', IsKPIAggregator=" & agg & ", IsActive=True WHERE ID=" & empId
  End If
  rs.Close
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true,""message"":""Da luu NSD vao Access"",""id"":""" & JsonEscape(uname) & """}"
  End If

ElseIf action = "delete_officer" Then
  uname = R("id")
  If LCase(uname) = "sysadmin" Then
    Response.Write "{""ok"":false,""error"":""Khong xoa sysadmin""}"
    cn.Close : Response.End
  End If
  Err.Clear
  cn.Execute "UPDATE Employees SET IsActive=False WHERE EmployeeCode='" & Q(uname) & "'"
  cn.Execute "UPDATE Users SET IsActive=False WHERE Username='" & Q(uname) & "'"
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true}"
  End If
Else
  Response.Write "{""ok"":false,""error"":""action khong hop le""}"
End If
cn.Close
%>
