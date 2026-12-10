<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<%
Response.Buffer = True
Response.ContentType = "application/json; charset=utf-8"
Response.CodePage = 65001
Response.Charset = "utf-8"
Session.Timeout = 30
If UCase(Request.ServerVariables("REQUEST_METHOD")) = "GET" And LCase(Trim(Request.QueryString("action") & "")) = "directory" Then
  %>
  <!--#include file="config.asp"-->
  <%
  On Error Resume Next
  Dim dCn, dRs, dSql, dFirst
  Set dCn = GetConn()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
    Response.End
  End If
  Response.AddHeader "Cache-Control", "no-store"
  Response.Write "{""ok"":true,""departments"":["
  dSql = "SELECT Code, DeptName, SortOrder FROM Departments ORDER BY SortOrder, DeptName"
  Err.Clear
  Set dRs = dCn.Execute(dSql)
  If Err.Number = 0 Then
    dFirst = True
    Do Until dRs.EOF
      If Not dFirst Then Response.Write ","
      dFirst = False
      Response.Write "{""id"":""" & JsonEscape(dRs("Code") & "") & """,""code"":""" & JsonEscape(dRs("Code") & "") & """,""name"":""" & JsonEscape(dRs("DeptName") & "") & """,""sort"":" & CLng(0 & dRs("SortOrder")) & "}"
      dRs.MoveNext
    Loop
    dRs.Close
  End If
  Response.Write "],""officers"":["
  dSql = "SELECT U.Username, U.FullName, D.Code AS DeptCode, D.DeptName, P.Code AS PosCode, P.PosName, P.Coefficient, P.FormType, E.EmployeeCode, E.Specialty " & _
         "FROM ((Users AS U LEFT JOIN Employees AS E ON U.ID=E.UserID) " & _
         "LEFT JOIN Departments AS D ON E.DepartmentID=D.ID) " & _
         "LEFT JOIN Positions AS P ON E.PositionID=P.ID " & _
         "WHERE U.IsActive<>0 ORDER BY D.SortOrder, U.FullName"
  Err.Clear
  Set dRs = dCn.Execute(dSql)
  If Err.Number = 0 Then
    dFirst = True
    Do Until dRs.EOF
      If Not dFirst Then Response.Write ","
      dFirst = False
      Dim cStr, fStr, pCode, isAdmFlag
      cStr = "1": If Not IsNull(dRs("Coefficient")) Then cStr = Replace(CStr(dRs("Coefficient")), ",", ".")
      fStr = CStr(dRs("FormType") & ""): If fStr = "" Then fStr = "02b"
      pCode = CStr(dRs("PosCode") & ""): If pCode = "" Then pCode = "CV"
      isAdmFlag = "false": If LCase(CStr(dRs("Username") & "")) = "sysadmin" Or UCase(pCode) = "ADMIN" Then isAdmFlag = "true"
      Response.Write "{""id"":""" & JsonEscape(dRs("Username") & "") & """," & _
        """name"":""" & JsonEscape(dRs("FullName") & "") & """," & _
        """role"":""" & JsonEscape(pCode) & """," & _
        """title"":""" & JsonEscape(dRs("PosName") & "") & """," & _
        """deptCode"":""" & JsonEscape(dRs("DeptCode") & "") & """," & _
        """dept"":""" & JsonEscape(dRs("DeptName") & "") & """," & _
        """maVTVL"":""" & JsonEscape(dRs("EmployeeCode") & "") & """," & _
        """specialty"":""" & JsonEscape(dRs("Specialty") & "") & """," & _
        """coef"":" & cStr & "," & _
        """formType"":""" & JsonEscape(fStr) & """," & _
        """isAdmin"":" & isAdmFlag & "}"
      dRs.MoveNext
    Loop
    dRs.Close
  End If
  Response.Write "]}"
  If Not dCn Is Nothing Then If dCn.State = 1 Then dCn.Close
  Response.End
End If

If UCase(Request.ServerVariables("REQUEST_METHOD")) = "GET" And LCase(Trim(Request.QueryString("action") & "")) = "directory" Then
  %>
  <!--#include file="config.asp"-->
  <%
  On Error Resume Next
  Dim dCn, dRs, dSql, dFirst
  Set dCn = GetConn()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
    Response.End
  End If
  Response.AddHeader "Cache-Control", "no-store"
  Response.Write "{""ok"":true,""departments"":["
  dSql = "SELECT Code, DeptName, SortOrder FROM Departments ORDER BY SortOrder, DeptName"
  Err.Clear
  Set dRs = dCn.Execute(dSql)
  If Err.Number = 0 Then
    dFirst = True
    Do Until dRs.EOF
      If Not dFirst Then Response.Write ","
      dFirst = False
      Response.Write "{""id"":""" & JsonEscape(dRs("Code") & "") & """,""code"":""" & JsonEscape(dRs("Code") & "") & """,""name"":""" & JsonEscape(dRs("DeptName") & "") & """,""sort"":" & CLng(0 & dRs("SortOrder")) & "}"
      dRs.MoveNext
    Loop
    dRs.Close
  End If
  Response.Write "],""officers"":["
  dSql = "SELECT U.Username, U.FullName, D.Code AS DeptCode, D.DeptName, P.Code AS PosCode, P.PosName, P.Coefficient, P.FormType, E.EmployeeCode, E.Specialty " & _
         "FROM ((Users AS U LEFT JOIN Employees AS E ON U.ID=E.UserID) " & _
         "LEFT JOIN Departments AS D ON E.DepartmentID=D.ID) " & _
         "LEFT JOIN Positions AS P ON E.PositionID=P.ID " & _
         "WHERE U.IsActive<>0 ORDER BY D.SortOrder, U.FullName"
  Err.Clear
  Set dRs = dCn.Execute(dSql)
  If Err.Number = 0 Then
    dFirst = True
    Do Until dRs.EOF
      If Not dFirst Then Response.Write ","
      dFirst = False
      Dim cStr, fStr, pCode, isAdmFlag
      cStr = "1": If Not IsNull(dRs("Coefficient")) Then cStr = Replace(CStr(dRs("Coefficient")), ",", ".")
      fStr = CStr(dRs("FormType") & ""): If fStr = "" Then fStr = "02b"
      pCode = CStr(dRs("PosCode") & ""): If pCode = "" Then pCode = "CV"
      isAdmFlag = "false": If LCase(CStr(dRs("Username") & "")) = "sysadmin" Or UCase(pCode) = "ADMIN" Then isAdmFlag = "true"
      Response.Write "{""id"":""" & JsonEscape(dRs("Username") & "") & """," & _
        """name"":""" & JsonEscape(dRs("FullName") & "") & """," & _
        """role"":""" & JsonEscape(pCode) & """," & _
        """title"":""" & JsonEscape(dRs("PosName") & "") & """," & _
        """deptCode"":""" & JsonEscape(dRs("DeptCode") & "") & """," & _
        """dept"":""" & JsonEscape(dRs("DeptName") & "") & """," & _
        """maVTVL"":""" & JsonEscape(dRs("EmployeeCode") & "") & """," & _
        """specialty"":""" & JsonEscape(dRs("Specialty") & "") & """," & _
        """coef"":" & cStr & "," & _
        """formType"":""" & JsonEscape(fStr) & """," & _
        """isAdmin"":" & isAdmFlag & "}"
      dRs.MoveNext
    Loop
    dRs.Close
  End If
  Response.Write "]}"
  If Not dCn Is Nothing Then If dCn.State = 1 Then dCn.Close
  Response.End
End If

If UCase(Request.ServerVariables("REQUEST_METHOD")) <> "POST" Then
  Response.Status = "405 Method Not Allowed"
  Response.Write "{""ok"":false,""error"":""Chi chap nhan POST""}"
  Response.End
End If
%>
<!--#include file="config.asp"-->
<%
On Error Resume Next
Dim u, p, cn, cmd, rs, sql
u = Trim(Request.Form("username") & "")
p = CStr(Request.Form("password") & "")
If u = "" Or p = "" Then
  Response.Write "{""ok"":false,""error"":""Vui long nhap tai khoan va mat khau""}"
  Response.End
End If

Set cn = GetConn()
If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Response.End
End If

sql = "SELECT U.ID, U.Username, U.FullName, U.PasswordHash, E.ID AS EmpID, E.DepartmentID, E.PositionID, " & _
      "P.Code AS PosCode, P.PosName, P.Coefficient, P.FormType, D.Code AS DeptCode, D.DeptName " & _
      "FROM ((Users AS U LEFT JOIN Employees AS E ON U.ID=E.UserID) " & _
      "LEFT JOIN Positions AS P ON E.PositionID=P.ID) " & _
      "LEFT JOIN Departments AS D ON E.DepartmentID=D.ID " & _
      "WHERE U.Username=? AND U.IsActive<>0"

Set cmd = Server.CreateObject("ADODB.Command")
Set cmd.ActiveConnection = cn
cmd.CommandText = sql
cmd.CommandType = 1
Call AddStrParam(cmd, u, 50)
Set rs = cmd.Execute()

If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""Loi truy van tai khoan: " & JsonEscape(Err.Description) & """}"
ElseIf rs.EOF Then
  Response.Write "{""ok"":false,""error"":""Tai khoan khong ton tai hoac da bi khoa""}"
ElseIf CStr(rs("PasswordHash") & "") <> p Then
  Response.Write "{""ok"":false,""error"":""Sai tai khoan hoac mat khau""}"
Else
  Session("UserID") = CStr(rs("ID"))
  Session("UserName") = CStr(rs("Username"))
  Session("FullName") = CStr(rs("FullName") & "")
  Session("EmployeeID") = ""
  Session("DepartmentID") = ""
  If Not IsNull(rs("EmpID")) Then Session("EmployeeID") = CStr(rs("EmpID"))
  If Not IsNull(rs("DepartmentID")) Then Session("DepartmentID") = CStr(rs("DepartmentID"))
  Session("PositionCode") = CStr(rs("PosCode") & "")
  Session("DeptCode") = UCase(CStr(rs("DeptCode") & ""))

  Dim empId, coef, formType
  empId = "null": If Not IsNull(rs("EmpID")) Then empId = CStr(rs("EmpID"))
  coef = "1": If Not IsNull(rs("Coefficient")) Then coef = Replace(CStr(rs("Coefficient")), ",", ".")
  formType = CStr(rs("FormType") & ""): If formType = "" Then formType = "02b"
  Response.AddHeader "Cache-Control", "no-store"
  Response.Write "{""ok"":true,""user"":{" & _
    """id"":" & rs("ID") & "," & _
    """username"":""" & JsonEscape(rs("Username")) & """," & _
    """fullName"":""" & JsonEscape(rs("FullName")) & """," & _
    """employeeId"":" & empId & "," & _
    """positionCode"":""" & JsonEscape(rs("PosCode") & "") & """," & _
    """positionName"":""" & JsonEscape(rs("PosName") & "") & """," & _
    """coefficient"":" & coef & "," & _
    """formType"":""" & JsonEscape(formType) & """," & _
    """departmentCode"":""" & JsonEscape(rs("DeptCode") & "") & """," & _
    """departmentName"":""" & JsonEscape(rs("DeptName") & "") & """}}"
End If
If Not rs Is Nothing Then If rs.State = 1 Then rs.Close
If Not cn Is Nothing Then If cn.State = 1 Then cn.Close
%>
