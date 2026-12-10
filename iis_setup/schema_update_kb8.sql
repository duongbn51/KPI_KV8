-- =====================================================================
-- KBNN KPI KV8 (KB8 SMART ACCOUNTANT) - Bo sung CSDL Access (.accdb)
-- Chay tung cau lenh mot trong Access SQL View hoac dung script update_access_kb8.vbs
-- =====================================================================

ALTER TABLE Evaluations ADD COLUMN ChungJson MEMO;
ALTER TABLE MonthlyScoreLines ADD COLUMN KetQuaLinhVuc DOUBLE;
ALTER TABLE MonthlyScoreLines ADD COLUMN ToChucTrienKhai DOUBLE;
ALTER TABLE MonthlyScoreLines ADD COLUMN NangLucDoanKet DOUBLE;

CREATE TABLE QuarterPlanDocs (
  ID COUNTER PRIMARY KEY,
  DocKey TEXT(120) NOT NULL,
  FormKind TEXT(10) NOT NULL,
  DeptCode TEXT(40),
  OwnerUser TEXT(60),
  PlanYear LONG NOT NULL,
  PlanQuarter LONG NOT NULL,
  TasksJson MEMO,
  HasDelayedTrongTam YESNO,
  HasDelayedNQ57 YESNO,
  UpdatedBy TEXT(60),
  UpdatedAt DATETIME
);

CREATE UNIQUE INDEX UX_QuarterPlanDocs_Key ON QuarterPlanDocs (DocKey);

CREATE TABLE WorkflowChecklists (
  ID COUNTER PRIMARY KEY,
  CheckKey TEXT(120) NOT NULL,
  OwnerUser TEXT(60),
  PlanYear LONG NOT NULL,
  PlanQuarter LONG NOT NULL,
  StateJson MEMO,
  UpdatedAt DATETIME
);

CREATE UNIQUE INDEX UX_WorkflowChecklists_Key ON WorkflowChecklists (CheckKey);
