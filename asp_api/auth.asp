<%
Sub JsonUnauthorized(msg)
  Response.Status = "401 Unauthorized"
  Response.ContentType = "application/json; charset=utf-8"
  Response.Write "{""ok"":false,""error"":""" & JsonEscape(msg) & """}"
  Response.End
End Sub

Sub JsonForbidden(msg)
  Response.Status = "403 Forbidden"
  Response.ContentType = "application/json; charset=utf-8"
  Response.Write "{""ok"":false,""error"":""" & JsonEscape(msg) & """}"
  Response.End
End Sub

Sub RequireLogin()
  If Len(CStr(Session("UserID") & "")) = 0 Then
    Call JsonUnauthorized("Phien dang nhap het han. Vui long dang nhap lai.")
  End If
End Sub

Sub RequireAdmin()
  Call RequireLogin()
  If LCase(CStr(Session("UserName") & "")) <> "sysadmin" Then
    Call JsonForbidden("Khong co quyen quan tri he thong")
  End If
End Sub

Function CurrentUserIsManager()
  Dim r: r = UCase(CStr(Session("PositionCode") & ""))
  CurrentUserIsManager = (r = "GD" Or r = "PGD" Or r = "TP" Or r = "PTP" Or LCase(CStr(Session("UserName") & "")) = "sysadmin")
End Function

Function CurrentUserIsTopLeader()
  Dim r: r = UCase(CStr(Session("PositionCode") & ""))
  CurrentUserIsTopLeader = (r = "GD" Or r = "PGD" Or LCase(CStr(Session("UserName") & "")) = "sysadmin")
End Function

Function CurrentUserIsDeptManager()
  Dim r: r = UCase(CStr(Session("PositionCode") & ""))
  CurrentUserIsDeptManager = (r = "TP" Or r = "PTP") And Not CurrentUserIsTopLeader()
End Function
%>
