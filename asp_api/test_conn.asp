<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<!--#include file="config.asp"-->
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Test MS Access &amp; KB8 Schema</title>
<style>
  body{font-family:Segoe UI,Arial,sans-serif;padding:24px;background:#f8fafc;color:#0f172a}
  .ok{background:#f0fdf4;border:1px solid #166534;color:#166534;padding:12px 14px;border-radius:8px;margin:8px 0}
  .err{background:#fef2f2;border:1px solid #991b1b;color:#991b1b;padding:12px 14px;border-radius:8px;margin:8px 0}
  .warn{background:#fffbeb;border:1px solid #b45309;color:#92400e;padding:12px 14px;border-radius:8px;margin:8px 0}
  code{background:#e2e8f0;padding:2px 6px;border-radius:4px}
</style>
</head>
<body>
<h2>Kiểm tra kết nối MS Access &amp; Bảng dữ liệu KB8</h2>
<%
On Error Resume Next
Dim cn, p, fso, folder, testFile, rs, tf
p = ACCDB_PATH_ABS
Set fso = Server.CreateObject("Scripting.FileSystemObject")
If fso.FileExists(p) Then
  Response.Write "<div class='ok'>File .accdb <b>tồn tại</b>.</div>"
  folder = fso.GetParentFolderName(p)
  testFile = folder & "\_write_test_" & Replace(CStr(Timer), ".", "") & ".txt"
  Err.Clear
  Set tf = fso.CreateTextFile(testFile, True)
  If Err.Number <> 0 Then
    Response.Write "<div class='err'><b>KHÔNG ghi được thư mục chứa Access:</b> " & Server.HTMLEncode(Err.Description) & "</div>"
  Else
    tf.WriteLine "ok": tf.Close: fso.DeleteFile testFile
    Response.Write "<div class='ok'>Thư mục chứa Access <b>có quyền ghi</b>.</div>"
  End If
Else
  Response.Write "<div class='err'>Không tìm thấy file .accdb theo đường dẫn trong <code>config.asp</code>.</div>"
End If

Err.Clear
Set cn = GetConn()
If Err.Number <> 0 Then
  Response.Write "<div class='err'><b>Mở Access lỗi:</b> " & Server.HTMLEncode(Err.Description) & "</div>"
Else
  Response.Write "<div class='ok'><b>Kết nối thành công:</b> " & Server.HTMLEncode(g_LastProvider) & "</div>"

  Dim tbl, tbls
  tbls = Array("MonthlyScoreLines", "Evaluations", "QuarterPlanDocs", "WorkflowChecklists")
  For Each tbl In tbls
    Err.Clear
    Set rs = cn.Execute("SELECT TOP 1 * FROM [" & tbl & "]")
    If Err.Number <> 0 Then
      Response.Write "<div class='warn'>Bảng <code>" & tbl & "</code>: chưa có hoặc lỗi (" & Server.HTMLEncode(Err.Description) & ") — hãy chạy <code>iis_setup\update_access_kb8.vbs</code>.</div>"
    Else
      Response.Write "<div class='ok'>Bảng <code>" & tbl & "</code>: sẵn sàng.</div>"
      rs.Close
    End If
  Next

  Err.Clear
  Set rs = cn.Execute("SELECT TOP 1 ChungJson FROM Evaluations")
  If Err.Number <> 0 Then
    Response.Write "<div class='warn'>Cột <code>Evaluations.ChungJson</code> chưa có — hãy chạy <code>iis_setup\update_access_kb8.vbs</code>.</div>"
  Else
    Response.Write "<div class='ok'>Cột <code>Evaluations.ChungJson</code>: sẵn sàng.</div>"
    rs.Close
  End If
  cn.Close
End If
%>
</body>
</html>
