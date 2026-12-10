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
  Dim v: v = Request.Form(name) & ""
  If v = "" Then v = Request.QueryString(name) & ""
  If v = "" Then v = Request(name) & ""
  R = Trim(v)
End Function

Function NumL(name, defVal)
  Dim v: v = R(name)
  If v = "" Or Not IsNumeric(v) Then NumL = defVal Else NumL = CLng(v)
End Function

Function SafeJsonArray(raw)
  Dim t: t = Trim(raw & "")
  If Len(t) >= 2 And Left(t, 1) = "[" And Right(t, 1) = "]" Then
    SafeJsonArray = t
  Else
    SafeJsonArray = "[]"
  End If
End Function

Function SafeJsonObj(raw)
  Dim t: t = Trim(raw & "")
  If Len(t) >= 2 And Left(t, 1) = "{" And Right(t, 1) = "}" Then
    SafeJsonObj = t
  Else
    SafeJsonObj = "{}"
  End If
End Function

' Pure VBScript JSON object property reader (no eval, safe on IIS Server 2012 R2)
Function ReadJsonField(ByVal objJson, ByVal targetKey)
  ReadJsonField = ""
  Dim i, n, ch, keyBuf, valBuf, vStart, depth, inStr, esc
  n = Len(objJson)
  i = 2 ' skip leading {
  Do While i < n
    ' skip whitespace and commas
    Do While i < n
      ch = Mid(objJson, i, 1)
      If ch <> " " And ch <> vbTab And ch <> vbCr And ch <> vbLf And ch <> "," Then Exit Do
      i = i + 1
    Loop
    If i >= n Or Mid(objJson, i, 1) = "}" Then Exit Do
    If Mid(objJson, i, 1) <> """" Then Exit Do

    ' read key string
    i = i + 1
    keyBuf = ""
    esc = False
    Do While i <= n
      ch = Mid(objJson, i, 1)
      If esc Then
        keyBuf = keyBuf & ch
        esc = False
      ElseIf ch = "\" Then
        esc = True
      ElseIf ch = """" Then
        i = i + 1
        Exit Do
      Else
        keyBuf = keyBuf & ch
      End If
      i = i + 1
    Loop

    ' skip whitespace and colon
    Do While i <= n
      ch = Mid(objJson, i, 1)
      If ch <> " " And ch <> vbTab And ch <> vbCr And ch <> vbLf Then Exit Do
      i = i + 1
    Loop
    If i <= n And Mid(objJson, i, 1) = ":" Then i = i + 1
    Do While i <= n
      ch = Mid(objJson, i, 1)
      If ch <> " " And ch <> vbTab And ch <> vbCr And ch <> vbLf Then Exit Do
      i = i + 1
    Loop
    If i > n Then Exit Do

    ' read value
    valBuf = ""
    ch = Mid(objJson, i, 1)
    If ch = """" Then
      i = i + 1
      esc = False
      Do While i <= n
        ch = Mid(objJson, i, 1)
        If esc Then
          valBuf = valBuf & ch
          esc = False
        ElseIf ch = "\" Then
          esc = True
        ElseIf ch = """" Then
          i = i + 1
          Exit Do
        Else
          valBuf = valBuf & ch
        End If
        i = i + 1
      Loop
    ElseIf ch = "{" Or ch = "[" Then
      vStart = i
      depth = 0: inStr = False: esc = False
      Do While i <= n
        ch = Mid(objJson, i, 1)
        If inStr Then
          If esc Then esc = False ElseIf ch = "\" Then esc = True ElseIf ch = """" Then inStr = False
        Else
          If ch = """" Then inStr = True
          If ch = "{" Or ch = "[" Then depth = depth + 1
          If ch = "}" Or ch = "]" Then
            depth = depth - 1
            If depth = 0 Then
              i = i + 1
              Exit Do
            End If
          End If
        End If
        i = i + 1
      Loop
      valBuf = Mid(objJson, vStart, i - vStart)
    Else
      vStart = i
      Do While i <= n
        ch = Mid(objJson, i, 1)
        If ch = "," Or ch = "}" Or ch = " " Or ch = vbTab Or ch = vbCr Or ch = vbLf Then Exit Do
        i = i + 1
      Loop
      valBuf = Mid(objJson, vStart, i - vStart)
    End If

    If LCase(keyBuf) = LCase(targetKey) Then
      ReadJsonField = valBuf
      Exit Function
    End If
  Loop
End Function

Sub ScanTasksFlags(ByVal jsonText, ByRef hasTT, ByRef hasNQ57)
  hasTT = False
  hasNQ57 = False
  Dim i, n, ch, inStr, esc, depth, objStart, objJson
  Dim isTT, isNQ, td, isDel
  n = Len(jsonText)
  inStr = False: esc = False: depth = 0: objStart = 0
  For i = 1 To n
    ch = Mid(jsonText, i, 1)
    If inStr Then
      If esc Then
        esc = False
      ElseIf ch = "\" Then
        esc = True
      ElseIf ch = """" Then
        inStr = False
      End If
    Else
      If ch = """" Then
        inStr = True
      ElseIf ch = "{" Then
        If depth = 0 Then objStart = i
        depth = depth + 1
      ElseIf ch = "}" Then
        If depth > 0 Then
          depth = depth - 1
          If depth = 0 And objStart > 0 Then
            objJson = Mid(jsonText, objStart, i - objStart + 1)
            isTT = (LCase(ReadJsonField(objJson, "isTrongTam")) = "true") Or (LCase(ReadJsonField(objJson, "nhom")) = "trong_tam")
            isNQ = (LCase(ReadJsonField(objJson, "isNQ57")) = "true") Or (LCase(ReadJsonField(objJson, "nhom")) = "nq57")
            td = LCase(ReadJsonField(objJson, "tienDo"))
            isDel = (td = "cham" Or td = "chua_ht")
            If isDel And isTT Then hasTT = True
            If isDel And isNQ Then hasNQ57 = True
            objStart = 0
          End If
        End If
      End If
    End If
  Next
End Sub

Function AuthorizeOwnerView(cn, ownerUid)
  Dim curUid: curUid = LCase(CStr(Session("UserName") & ""))
  If LCase(ownerUid) = curUid Then
    AuthorizeOwnerView = True
    Exit Function
  End If
  If Not CurrentUserIsManager() Then
    AuthorizeOwnerView = False
    Exit Function
  End If
  If CurrentUserIsTopLeader() Then
    AuthorizeOwnerView = True
    Exit Function
  End If
  ' TP / PTP: chi xem M03 cua nhan su cung phong
  Dim cmdO, rsO
  Set cmdO = Server.CreateObject("ADODB.Command")
  Set cmdO.ActiveConnection = cn
  cmdO.CommandText = "SELECT D.Code AS DeptCode FROM (Users U LEFT JOIN Employees E ON E.UserID=U.ID) LEFT JOIN Departments D ON E.DepartmentID=D.ID WHERE U.Username=?"
  cmdO.CommandType = 1
  Call AddStrParam(cmdO, ownerUid, 50)
  Set rsO = cmdO.Execute()
  If rsO.EOF Then
    rsO.Close
    AuthorizeOwnerView = False
  Else
    AuthorizeOwnerView = (UCase(CStr(rsO("DeptCode") & "")) = UCase(CStr(Session("DeptCode") & "")))
    rsO.Close
  End If
End Function

Dim action, cn, cmd, rs
action = LCase(R("action"))

Err.Clear
Set cn = GetConn()
If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""Ket noi: " & JsonEscape(Err.Description) & """}"
  Response.End
End If

Dim curUser, curDept
curUser = LCase(CStr(Session("UserName") & ""))
curDept = UCase(CStr(Session("DeptCode") & ""))

If action = "get_plan" Then
  Dim formKind, deptCode, ownerId, yr, qq, docKey
  formKind = UCase(R("formKind")): If formKind <> "M01" Then formKind = "M03"
  deptCode = UCase(R("deptCode")): If deptCode = "" Then deptCode = curDept
  If deptCode = "" Then deptCode = "PHTGDCNTT"
  ownerId = LCase(R("ownerId")): If ownerId = "" Then ownerId = curUser
  yr = NumL("year", Year(Now))
  qq = NumL("quarter", 1)

  If formKind = "M03" Then
    If Not AuthorizeOwnerView(cn, ownerId) Then
      cn.Close
      Call JsonForbidden("Khong co quyen xem ke hoach ca nhan phong khac")
    End If
    docKey = "M03_" & ownerId & "_" & yr & "_Q" & qq
  Else
    docKey = "M01_" & deptCode & "_" & yr & "_Q" & qq
  End If

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "SELECT * FROM QuarterPlanDocs WHERE DocKey=?"
  cmd.CommandType = 1
  Call AddStrParam(cmd, docKey, 120)
  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""Thieu bang QuarterPlanDocs. Hay chay script cap nhat Access. (" & JsonEscape(Err.Description) & ")""}"
    cn.Close: Response.End
  End If

  If rs.EOF Then
    Response.Write "{""ok"":true,""doc"":null}"
  Else
    Dim tJson, bTT, bNQ
    tJson = SafeJsonArray(rs("TasksJson") & "")
    bTT = "false": If CStr(rs("HasDelayedTrongTam") & "") = "True" Or CStr(rs("HasDelayedTrongTam") & "") = "-1" Then bTT = "true"
    bNQ = "false": If CStr(rs("HasDelayedNQ57") & "") = "True" Or CStr(rs("HasDelayedNQ57") & "") = "-1" Then bNQ = "true"
    Response.Write "{""ok"":true,""doc"":{"
    Response.Write """docKey"":""" & JsonEscape(rs("DocKey") & "") & ""","
    Response.Write """formKind"":""" & JsonEscape(rs("FormKind") & "") & ""","
    Response.Write """deptCode"":""" & JsonEscape(rs("DeptCode") & "") & ""","
    Response.Write """ownerId"":""" & JsonEscape(rs("OwnerUser") & "") & ""","
    Response.Write """year"":" & rs("PlanYear") & ","
    Response.Write """quarter"":" & rs("PlanQuarter") & ","
    Response.Write """tasks"":" & tJson & ","
    Response.Write """hasDelayedTrongTam"":" & bTT & ","
    Response.Write """hasDelayedNQ57"":" & bNQ & ","
    Response.Write """updatedBy"":""" & JsonEscape(rs("UpdatedBy") & "") & ""","
    Response.Write """updatedAt"":""" & JsonEscape(rs("UpdatedAt") & "") & """"
    Response.Write "}}"
  End If
  rs.Close

ElseIf action = "save_plan" Then
  formKind = UCase(R("formKind")): If formKind <> "M01" Then formKind = "M03"
  deptCode = UCase(R("deptCode")): If deptCode = "" Then deptCode = curDept
  If deptCode = "" Then deptCode = "PHTGDCNTT"
  yr = NumL("year", Year(Now))
  qq = NumL("quarter", 1)

  If formKind = "M01" Then
    If Not CurrentUserIsManager() Then
      cn.Close
      Call JsonForbidden("Chi lanh dao moi duoc luu Ke hoach don vi (Mau 01)")
    End If
    If CurrentUserIsDeptManager() And curDept <> "" And deptCode <> curDept Then
      cn.Close
      Call JsonForbidden("Chi duoc luu Ke hoach don vi (Mau 01) cua phong minh")
    End If
    ownerId = deptCode
    docKey = "M01_" & deptCode & "_" & yr & "_Q" & qq
  Else
    ownerId = curUser
    docKey = "M03_" & ownerId & "_" & yr & "_Q" & qq
  End If

  Dim tasksRaw
  tasksRaw = Trim(R("tasksJson"))
  If tasksRaw = "" Then tasksRaw = "[]"
  If Left(tasksRaw, 1) <> "[" Or Right(tasksRaw, 1) <> "]" Then
    Response.Status = "400 Bad Request"
    Response.Write "{""ok"":false,""error"":""tasksJson khong hop le""}"
    cn.Close: Response.End
  End If

  Dim hasTT, hasNQ57
  Call ScanTasksFlags(tasksRaw, hasTT, hasNQ57)

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "SELECT ID FROM QuarterPlanDocs WHERE DocKey=?"
  cmd.CommandType = 1
  Call AddStrParam(cmd, docKey, 120)
  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""Thieu bang QuarterPlanDocs. Hay chay script cap nhat Access. (" & JsonEscape(Err.Description) & ")""}"
    cn.Close: Response.End
  End If
  Dim existsPlan: existsPlan = Not rs.EOF
  rs.Close

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandType = 1
  If Not existsPlan Then
    cmd.CommandText = "INSERT INTO QuarterPlanDocs (DocKey, FormKind, DeptCode, OwnerUser, PlanYear, PlanQuarter, TasksJson, HasDelayedTrongTam, HasDelayedNQ57, UpdatedBy, UpdatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,Now())"
    Call AddStrParam(cmd, docKey, 120)
    Call AddStrParam(cmd, formKind, 10)
    Call AddStrParam(cmd, deptCode, 40)
    Call AddStrParam(cmd, ownerId, 60)
    Call AddLongParam(cmd, yr)
    Call AddLongParam(cmd, qq)
    Call AddMemoParam(cmd, tasksRaw)
    Call AddBoolParam(cmd, hasTT)
    Call AddBoolParam(cmd, hasNQ57)
    Call AddStrParam(cmd, curUser, 60)
  Else
    cmd.CommandText = "UPDATE QuarterPlanDocs SET FormKind=?, DeptCode=?, OwnerUser=?, PlanYear=?, PlanQuarter=?, TasksJson=?, HasDelayedTrongTam=?, HasDelayedNQ57=?, UpdatedBy=?, UpdatedAt=Now() WHERE DocKey=?"
    Call AddStrParam(cmd, formKind, 10)
    Call AddStrParam(cmd, deptCode, 40)
    Call AddStrParam(cmd, ownerId, 60)
    Call AddLongParam(cmd, yr)
    Call AddLongParam(cmd, qq)
    Call AddMemoParam(cmd, tasksRaw)
    Call AddBoolParam(cmd, hasTT)
    Call AddBoolParam(cmd, hasNQ57)
    Call AddStrParam(cmd, curUser, 60)
    Call AddStrParam(cmd, docKey, 120)
  End If
  Err.Clear
  cmd.Execute()

  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true,""message"":""Da luu Ke hoach & Ket qua Quy"",""hasDelayedTrongTam"":" & LCase(CStr(hasTT)) & ",""hasDelayedNQ57"":" & LCase(CStr(hasNQ57)) & "}"
  End If

ElseIf action = "extract_m01" Then
  deptCode = UCase(R("deptCode")): If deptCode = "" Then deptCode = curDept
  If deptCode = "" Then deptCode = "PHTGDCNTT"
  yr = NumL("year", Year(Now))
  qq = NumL("quarter", 1)
  docKey = "M01_" & deptCode & "_" & yr & "_Q" & qq

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "SELECT TasksJson FROM QuarterPlanDocs WHERE DocKey=?"
  cmd.CommandType = 1
  Call AddStrParam(cmd, docKey, 120)
  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":true,""tasks"":[]}"
  ElseIf rs.EOF Then
    Response.Write "{""ok"":true,""tasks"":[]}"
    rs.Close
  Else
    Response.Write "{""ok"":true,""tasks"":" & SafeJsonArray(rs("TasksJson") & "") & "}"
    rs.Close
  End If

ElseIf action = "list_quarter_flags" Then
  yr = NumL("year", Year(Now))
  qq = NumL("quarter", 1)

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandType = 1
  Dim sqlF
  sqlF = "SELECT OwnerUser, DeptCode, HasDelayedTrongTam, HasDelayedNQ57 FROM QuarterPlanDocs WHERE FormKind='M03' AND PlanYear=? AND PlanQuarter=?"
  Call AddLongParam(cmd, yr)
  Call AddLongParam(cmd, qq)
  If Not CurrentUserIsManager() Then
    sqlF = sqlF & " AND OwnerUser=?"
    Call AddStrParam(cmd, curUser, 60)
  ElseIf CurrentUserIsDeptManager() And curDept <> "" Then
    sqlF = sqlF & " AND DeptCode=?"
    Call AddStrParam(cmd, curDept, 40)
  End If
  cmd.CommandText = sqlF

  Err.Clear
  Set rs = cmd.Execute()
  Response.Write "{""ok"":true,""flags"":{"
  If Err.Number = 0 Then
    Dim firstF: firstF = True
    Do Until rs.EOF
      If Not firstF Then Response.Write ","
      firstF = False
      Dim fTT, fNQ
      fTT = "false": If CStr(rs("HasDelayedTrongTam") & "") = "True" Or CStr(rs("HasDelayedTrongTam") & "") = "-1" Then fTT = "true"
      fNQ = "false": If CStr(rs("HasDelayedNQ57") & "") = "True" Or CStr(rs("HasDelayedNQ57") & "") = "-1" Then fNQ = "true"
      Response.Write """" & JsonEscape(rs("OwnerUser") & "") & """:{""hasDelayedTrongTam"":" & fTT & ",""hasDelayedNQ57"":" & fNQ & "}"
      rs.MoveNext
    Loop
    rs.Close
  End If
  Response.Write "}}"

ElseIf action = "get_checklist" Then
  yr = NumL("year", Year(Now))
  qq = NumL("quarter", 1)
  Dim cKey: cKey = curUser & "_" & yr & "_Q" & qq

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "SELECT StateJson FROM WorkflowChecklists WHERE CheckKey=?"
  cmd.CommandType = 1
  Call AddStrParam(cmd, cKey, 120)
  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":true,""state"":{}}"
  ElseIf rs.EOF Then
    Response.Write "{""ok"":true,""state"":{}}"
    rs.Close
  Else
    Response.Write "{""ok"":true,""state"":" & SafeJsonObj(rs("StateJson") & "") & "}"
    rs.Close
  End If

ElseIf action = "save_checklist" Then
  yr = NumL("year", Year(Now))
  qq = NumL("quarter", 1)
  cKey = curUser & "_" & yr & "_Q" & qq
  Dim stRaw: stRaw = SafeJsonObj(R("stateJson"))

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandText = "SELECT ID FROM WorkflowChecklists WHERE CheckKey=?"
  cmd.CommandType = 1
  Call AddStrParam(cmd, cKey, 120)
  Err.Clear
  Set rs = cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""Thieu bang WorkflowChecklists. Hay chay script cap nhat Access. (" & JsonEscape(Err.Description) & ")""}"
    cn.Close: Response.End
  End If
  Dim existsChk: existsChk = Not rs.EOF
  rs.Close

  Set cmd = Server.CreateObject("ADODB.Command")
  Set cmd.ActiveConnection = cn
  cmd.CommandType = 1
  If Not existsChk Then
    cmd.CommandText = "INSERT INTO WorkflowChecklists (CheckKey, OwnerUser, PlanYear, PlanQuarter, StateJson, UpdatedAt) VALUES (?,?,?,?,?,Now())"
    Call AddStrParam(cmd, cKey, 120)
    Call AddStrParam(cmd, curUser, 60)
    Call AddLongParam(cmd, yr)
    Call AddLongParam(cmd, qq)
    Call AddMemoParam(cmd, stRaw)
  Else
    cmd.CommandText = "UPDATE WorkflowChecklists SET StateJson=?, UpdatedAt=Now() WHERE CheckKey=?"
    Call AddMemoParam(cmd, stRaw)
    Call AddStrParam(cmd, cKey, 120)
  End If
  Err.Clear
  cmd.Execute()
  If Err.Number <> 0 Then
    Response.Write "{""ok"":false,""error"":""" & JsonEscape(Err.Description) & """}"
  Else
    Response.Write "{""ok"":true}"
  End If

Else
  Response.Write "{""ok"":false,""error"":""action=get_plan|save_plan|extract_m01|list_quarter_flags|get_checklist|save_checklist""}"
End If

If Not cn Is Nothing Then If cn.State = 1 Then cn.Close
%>
