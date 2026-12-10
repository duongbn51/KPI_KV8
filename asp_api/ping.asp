<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<!--#include file="config.asp"-->
<%
Response.ContentType = "application/json; charset=utf-8"
Response.CodePage = 65001
Response.Charset = "utf-8"
On Error Resume Next
Dim cn: Set cn = GetConn()
If Err.Number <> 0 Then
  Response.Write "{""ok"":false,""error"":""Khong ket noi duoc CSDL Access. Kiem tra cau hinh IIS.""}"
Else
  Response.Write "{""ok"":true,""store"":""access"",""message"":""Ket noi Access thanh cong""}"
  cn.Close
End If
%>
