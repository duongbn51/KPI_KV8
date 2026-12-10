<%
' KB8 SMART ACCOUNTANT - Access configuration (IIS + Classic ASP)
' Dat duong dan file .accdb trong thu muc App_Data (hoac thu muc ngoai webroot) co quyen Modify cho App Pool.
Const ACCDB_PATH_ABS = "C:\inetpub\wwwroot\kbn_kpi_kv8_app\App_data\KBNN_KPI_KV8.accdb"
Const STORAGE_MODE = "access"

Dim g_AccdbResolved, g_LastProvider
g_AccdbResolved = ACCDB_PATH_ABS
g_LastProvider = ""

Function JsonEscape(v)
  Dim s
  If IsNull(v) Then s = "" Else s = CStr(v & "")
  s = Replace(s, "\", "\\")
  s = Replace(s, Chr(34), "\" & Chr(34))
  s = Replace(s, vbCrLf, "\n")
  s = Replace(s, vbCr, "\n")
  s = Replace(s, vbLf, "\n")
  s = Replace(s, vbTab, "\t")
  JsonEscape = s
End Function

Function GetConn()
  Dim cn, cs, errText
  Set cn = Server.CreateObject("ADODB.Connection")
  cn.ConnectionTimeout = 15
  cn.CommandTimeout = 60
  cs = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=" & ACCDB_PATH_ABS & ";Persist Security Info=False;"
  On Error Resume Next
  cn.Open cs
  If Err.Number <> 0 Then
    errText = Err.Description
    Err.Clear
    Set cn = Nothing
    On Error GoTo 0
    Err.Raise 5000, "GetConn", "Khong mo duoc Access. Kiem tra ACE OLEDB 32-bit, duong dan va quyen IIS. Chi tiet: " & errText
  Else
    g_LastProvider = "Microsoft.ACE.OLEDB.12.0"
    Set GetConn = cn
  End If
  On Error GoTo 0
End Function

Sub AddStrParam(cmd, val, maxLen)
  Dim s, sz
  s = CStr(val & "")
  If maxLen > 0 And Len(s) > maxLen Then s = Left(s, maxLen)
  sz = Len(s)
  If sz < 1 Then sz = 1
  cmd.Parameters.Append cmd.CreateParameter("", 202, 1, sz, s)
End Sub

Sub AddMemoParam(cmd, val)
  Dim s, sz
  s = CStr(val & "")
  sz = Len(s)
  If sz < 1 Then sz = 1
  cmd.Parameters.Append cmd.CreateParameter("", 203, 1, sz, s)
End Sub

Sub AddLongParam(cmd, val)
  cmd.Parameters.Append cmd.CreateParameter("", 3, 1, , CLng(val))
End Sub

Sub AddDblParam(cmd, val)
  cmd.Parameters.Append cmd.CreateParameter("", 5, 1, , CDbl(val))
End Sub

Sub AddBoolParam(cmd, val)
  cmd.Parameters.Append cmd.CreateParameter("", 11, 1, , CBool(val))
End Sub
%>
