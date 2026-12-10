<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<%
Response.Buffer = True
Response.ContentType = "application/json; charset=utf-8"
Response.CodePage = 65001
Response.Charset = "utf-8"
Session.Timeout = 30
If UCase(Request.ServerVariables("REQUEST_METHOD")) <> "POST" Then
  Response.Status = "405 Method Not Allowed"
  Response.Write "{""ok"":false,""error"":""Chi chap nhan POST""}"
  Response.End
End If
%>
<!--#include file="config.asp"-->
<%
On Error Resume Next
Dim u, p, cn, rs, sql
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
sql = "SELECT U.ID, U.Username, U.FullName, U.PasswordHash, E.ID AS EmpID, E.DepartmentID, E.PositionID, P.Code AS PosCode, P.PosName, P.Coefficient, P.FormType, D.Code AS DeptCode, D.DeptName " & _
      "FROM ((Users AS U LEFT JOIN Employees AS E ON U.ID=E.UserID) LEFT JOIN Positions AS P ON E.PositionID=P.ID) LEFT JOIN Departments AS D ON E.DepartmentID=D.ID " & _
      "WHERE U.Username='" & Replace(u,"'","''") & "' AND U.IsActive<>0"
Set rs = cn.Execute(sql)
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
