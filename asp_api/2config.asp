<%
' ============================================================
' CSDL: MS Access (.accdb)
' Host somee.com / IIS: file phai nam trong thu muc CO QUYEN GHI
' (thuong la App_Data) — IIS AppPool can Create/Modify de tao .laccdb
' ============================================================

' De rong "" tren host Somee de khong bi dinh duong dan local
Const ACCDB_PATH_ABS = ""

' Duong dan tuong doi (ho tro ca khi dat o root site hoac trong asp_api)
Const ACCDB_PATH_REL = "kbn_kpi_kv8_app\App_Data\KBNN_KPI_KV8.accdb"

Const STORAGE_MODE = "access"
Const JSON_DATA_DIR = "data_json"

Dim g_LastProvider, g_AccdbResolved
g_LastProvider = ""
g_AccdbResolved = ""

Function SafeMapPath(vPath)
  On Error Resume Next
  SafeMapPath = Server.MapPath(vPath)
  If Err.Number <> 0 Then
    Err.Clear
    SafeMapPath = ""
  End If
  On Error GoTo 0
End Function

Sub AddCandidatePath(arr, ByRef idx, fullPath)
  Dim p
  p = Trim(fullPath)
  If p = "" Then Exit Sub
  If idx <= UBound(arr) Then
    arr(idx) = p
    idx = idx + 1
  End If
End Sub

Function ResolveAccdbPath()
  Dim fso, candidates(15), idx, i, pRoot, pCur, pParent
  Set fso = Server.CreateObject("Scripting.FileSystemObject")
  idx = 0

  pRoot = SafeMapPath("/")
  pCur = SafeMapPath(".")
  pParent = SafeMapPath("..")

  ' 1) Duong dan tuyet doi neu co khai bao
  If ACCDB_PATH_ABS <> "" Then
    AddCandidatePath candidates, idx, ACCDB_PATH_ABS
  End If

  ' 2) Thu muc goc site / thu muc hien tai / thu muc cha + ACCDB_PATH_REL
  If pRoot <> "" Then AddCandidatePath candidates, idx, pRoot & "\" & ACCDB_PATH_REL
  If pCur <> "" Then AddCandidatePath candidates, idx, pCur & "\" & ACCDB_PATH_REL
  If pParent <> "" Then AddCandidatePath candidates, idx, pParent & "\" & ACCDB_PATH_REL

  ' 3) Cac vi tri thuong gap tren Somee (App_Data hoac data o root hoac cung cap asp_api)
  If pRoot <> "" Then
    AddCandidatePath candidates, idx, pRoot & "\kbn_kpi_kv8_app\App_Data\KBNN_KPI_KV8.accdb"
    AddCandidatePath candidates, idx, pRoot & "\data\KBNN_KPI_KV8.accdb"
    AddCandidatePath candidates, idx, pRoot & "\asp_api\App_Data\KBNN_KPI_KV8.accdb"
  End If
  If pParent <> "" Then
    AddCandidatePath candidates, idx, pParent & "\kbn_kpi_kv8_app\App_Data\KBNN_KPI_KV8.accdb"
    AddCandidatePath candidates, idx, pParent & "\data\KBNN_KPI_KV8.accdb"
  End If

  For i = 0 To idx - 1
    If fso.FileExists(candidates(i)) Then
      ResolveAccdbPath = candidates(i)
      Exit Function
    End If
  Next

  ' Neu chua tim thay, tra ve duong dan du kien o root de de kiem tra
  If pRoot <> "" Then
    ResolveAccdbPath = pRoot & "\" & ACCDB_PATH_REL
  ElseIf pCur <> "" Then
    ResolveAccdbPath = pCur & "\" & ACCDB_PATH_REL
  Else
    ResolveAccdbPath = ACCDB_PATH_REL
  End If
End Function

Function BuildConnCandidates()
  Dim p, a(9), mode
  p = ResolveAccdbPath()
  g_AccdbResolved = p
  mode = "Mode=Share Deny None;"
  a(0) = "Provider=Microsoft.ACE.OLEDB.16.0;Data Source=" & p & ";Persist Security Info=False;" & mode
  a(1) = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=" & p & ";Persist Security Info=False;" & mode
  a(2) = "Provider=Microsoft.ACE.OLEDB.15.0;Data Source=" & p & ";Persist Security Info=False;" & mode
  a(3) = "Provider=Microsoft.ACE.OLEDB.16.0;Data Source=" & p & ";Jet OLEDB:Database Locking Mode=1;"
  a(4) = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=" & p & ";Jet OLEDB:Database Locking Mode=1;"
  a(5) = "Driver={Microsoft Access Driver (*.mdb, *.accdb)};Dbq=" & p & ";Uid=Admin;Pwd=;"
  a(6) = "Provider=Microsoft.ACE.OLEDB.12.0;Data Source=" & p & ";"
  a(7) = ""
  a(8) = ""
  a(9) = ""
  BuildConnCandidates = a
End Function

Function GetConn()
  Dim cn, arr, i, errMsg
  Set cn = Server.CreateObject("ADODB.Connection")
  cn.ConnectionTimeout = 15
  cn.CommandTimeout = 60
  arr = BuildConnCandidates()
  errMsg = ""
  On Error Resume Next
  For i = 0 To UBound(arr)
    If arr(i) <> "" Then
      Err.Clear
      cn.Open arr(i)
      If Err.Number = 0 Then
        g_LastProvider = Left(arr(i), 100)
        Set GetConn = cn
        Exit Function
      End If
      errMsg = errMsg & "[" & (i + 1) & "] " & Err.Description & " | "
      On Error Resume Next
      cn.Close
      Err.Clear
      Set cn = Server.CreateObject("ADODB.Connection")
      cn.ConnectionTimeout = 15
    End If
  Next
  On Error GoTo 0
  Err.Raise 5000, "GetConn", "Khong mo Access. Path=" & g_AccdbResolved & " | " & errMsg
End Function

Function UseJsonStore()
  UseJsonStore = (LCase(STORAGE_MODE) = "json")
End Function

Function JsonDataPath()
  Dim fso, folder, base
  Set fso = Server.CreateObject("Scripting.FileSystemObject")
  base = SafeMapPath("/")
  If base = "" Then base = SafeMapPath(".")
  folder = base & "\" & JSON_DATA_DIR
  If Not fso.FolderExists(folder) Then
    On Error Resume Next
    fso.CreateFolder folder
    On Error GoTo 0
  End If
  JsonDataPath = folder
End Function

Function JsonScoresFile()
  JsonScoresFile = JsonDataPath() & "\scores.json"
End Function

Function ReadTextFile(path)
  Dim fso, f, s
  Set fso = Server.CreateObject("Scripting.FileSystemObject")
  If Not fso.FileExists(path) Then
    ReadTextFile = "[]"
    Exit Function
  End If
  Set f = fso.OpenTextFile(path, 1, False, -1)
  If f.AtEndOfStream Then s = "[]" Else s = f.ReadAll
  f.Close
  If Trim(s) = "" Then s = "[]"
  ReadTextFile = s
End Function

Sub WriteTextFile(path, content)
  Dim fso, f
  Set fso = Server.CreateObject("Scripting.FileSystemObject")
  Set f = fso.CreateTextFile(path, True, True)
  f.Write content
  f.Close
End Sub

Function JsonEscape(s)
  If IsNull(s) Then
    JsonEscape = ""
    Exit Function
  End If
  Dim t
  t = CStr(s)
  t = Replace(t, "\", "\\")
  t = Replace(t, """", "\""")
  t = Replace(t, vbCrLf, "\n")
  t = Replace(t, vbCr, "\n")
  t = Replace(t, vbLf, "\n")
  JsonEscape = t
End Function
%>