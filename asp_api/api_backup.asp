<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<!--#include file="config.asp"-->
<!--#include file="auth.asp"-->
<%
Response.ContentType = "application/json; charset=utf-8"
Response.CodePage = 65001
Response.Charset = "utf-8"
On Error Resume Next
Call RequireAdmin()

Dim action, fso, folder, dest, stamp, cn, rs
action = LCase(Request("action") & "")
If action = "" Then action = "copy"

Set fso = Server.CreateObject("Scripting.FileSystemObject")
If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""FSO: " & JsonEscape(Err.Description) & """}"
  Response.End
End If

If action = "copy" Then
  If Not fso.FileExists(ACCDB_PATH_ABS) Then
    Response.Write "{""ok"":false,""error"":""Khong thay file CSDL Access""}"
    Response.End
  End If
  folder = fso.GetParentFolderName(ACCDB_PATH_ABS) & "\backup"
  If Not fso.FolderExists(folder) Then fso.CreateFolder(folder)
  stamp = Year(Now) & Right("0" & Month(Now), 2) & Right("0" & Day(Now), 2) & "_" & Right("0" & Hour(Now), 2) & Right("0" & Minute(Now), 2)
  dest = folder & "\KBNN_KPI_KV8_" & stamp & ".accdb"
  Err.Clear
  fso.CopyFile ACCDB_PATH_ABS, dest, True
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""Copy: " & JsonEscape(Err.Description) & " (IIS can quyen ghi thu muc backup)""}"
  Else
    Response.Write "{""ok"":true,""message"":""Da sao luu Access"",""path"":""" & JsonEscape(dest) & """}"
  End If
ElseIf action = "export_json" Then
  Set cn = GetConn()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
    Response.End
  End If
  Response.Write "{""ok"":true,""exportedAt"":""" & JsonEscape(CStr(Now)) & """,""scores"":["
  Err.Clear
  Set rs = cn.Execute("SELECT TOP 500 ID, EmployeeID, ScoreYear, ScoreMonth, NhiemVu, CongViecChiTiet, SanPhamDauRa, DiemBoTieuChi, DiemDong FROM MonthlyScoreLines ORDER BY ID DESC")
  Dim first: first = True
  If Err.Number = 0 Then
    Do Until rs.EOF
      If Not first Then Response.Write ","
      first = False
      Response.Write "{""id"":" & rs("ID") & ",""employeeId"":" & rs("EmployeeID") & ",""year"":" & rs("ScoreYear") & ",""month"":" & rs("ScoreMonth") & "}"
      rs.MoveNext
    Loop
    rs.Close
  End If
  Response.Write "]}"
  cn.Close
Else
  Response.Write "{""ok"":false,""error"":""action=copy|export_json""}"
End If
%>
