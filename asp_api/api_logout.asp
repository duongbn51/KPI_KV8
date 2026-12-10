<%@LANGUAGE="VBSCRIPT" CODEPAGE="65001"%>
<%
Session.Abandon
Response.ContentType = "application/json; charset=utf-8"
Response.Write "{""ok"":true}"
%>
