/**
 * KB8 SMART ACCOUNTANT — Quy trình NĐ 335 / QĐ 1253, Kế hoạch & Kết quả Quý (Mẫu 01/03 & 02/04),
 * Trung tâm Biểu mẫu A4 & Bảng xếp hạng / Kiểm soát Trần 20% Xuất sắc.
 */
(function () {
  'use strict';

  function h(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const GROUP_LABEL = {
    trong_tam: 'Nhiệm vụ trọng tâm',
    nq57: 'Nghị quyết 57-NQ/TW',
    thuong_xuyen: 'Nhiệm vụ thường xuyên',
    dot_xuat: 'Nhiệm vụ đột xuất',
  };

  const PROGRESS_LABEL = {
    dung_han: 'Hoàn thành đúng hạn',
    som: 'Hoàn thành vượt tiến độ',
    cham: 'Chậm tiến độ',
    chua_ht: 'Chưa hoàn thành',
  };

  const CHECKLIST_ITEMS = [
    {
      id: 'chk_plan',
      step: 'Bước 1',
      deadline: 'Ngày đầu tiên của Quý',
      title: 'Lập và trình duyệt Kế hoạch công tác Quý (Mẫu 01 đơn vị / Mẫu 03 cá nhân)',
      desc: 'Trích xuất nhiệm vụ phòng vào kế hoạch cá nhân, gắn cờ Nhiệm vụ trọng tâm & NQ 57-NQ/TW.',
      tab: 'quarter-plan',
    },
    {
      id: 'chk_monthly',
      step: 'Bước 2',
      deadline: 'Ngày làm việc cuối cùng mỗi tháng',
      title: 'Tự chấm điểm kết quả thực hiện nhiệm vụ hàng tháng (Mẫu 02a / 02b)',
      desc: 'Ghi nhận số lượng, lỗi chất lượng (-25%/lần), chậm tiến độ (-25%/lần) và lưu đầy đủ 3 tháng trong quý.',
      tab: 'monthly',
    },
    {
      id: 'chk_qres',
      step: 'Bước 3',
      deadline: 'Chậm nhất ngày 21 tháng cuối quý',
      title: 'Báo cáo Kết quả thực hiện Kế hoạch Quý (Mẫu 02 đơn vị / Mẫu 04 cá nhân)',
      desc: 'Cập nhật tiến độ từng nhiệm vụ, số văn bản sản phẩm đầu ra và giải trình nếu có chậm muộn.',
      tab: 'quarter-res',
    },
    {
      id: 'chk_m01',
      step: 'Bước 4',
      deadline: 'Từ ngày 21 đến 22 tháng cuối quý',
      title: 'Tự chấm Phiếu Mẫu 01 (100đ), họp Lãnh đạo – Cấp ủy phòng và gửi duyệt',
      desc: 'Chấm 30 điểm Tiêu chí chung + 70 điểm kết quả nhiệm vụ, rà soát điều kiện NQ 57 & gửi cấp trên.',
      tab: 'eval',
    },
    {
      id: 'chk_cap20',
      step: 'Bước 5',
      deadline: 'Trước ngày 28 tháng cuối quý',
      title: 'Tổng hợp đơn vị, kiểm soát Trần 20% Xuất sắc (NĐ 335) & Ban hành xếp loại',
      desc: 'Phòng / TCHC / Giám đốc rà soát bảng xếp hạng, đảm bảo tỷ lệ Xuất sắc không vượt quá 20%.',
      tab: 'mau03',
    },
  ];

  window.KB8Workflow = {
    planMode: 'M03', // 'M03' (cá nhân) | 'M01' (đơn vị)
    planTasks: [],
    checklistState: {},
    quarterFlags: {},

    canEditUnitPlan(app) {
      if (!app || !app.user) return false;
      const lv = app.permLevel();
      return lv === 'ADMIN' || lv === 'REGION_LD' || lv === 'DEPT_LD' || app.user.role === 'PTP';
    },

    toast(msg, isErr) {
      const id = 'kb8Toast';
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement('div');
        el.id = id;
        el.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:12000;padding:11px 16px;border-radius:10px;font-size:12.5px;font-weight:700;box-shadow:0 12px 32px rgba(12,35,64,.22);transition:opacity .2s,transform .2s;max-width:420px;';
        document.body.appendChild(el);
      }
      el.style.background = isErr ? '#991b1b' : '#0c2340';
      el.style.color = '#ffffff';
      el.style.border = isErr ? '1px solid #fecaca' : '1px solid #e6a72e';
      el.textContent = msg;
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(6px)';
      }, 3200);
    },

    async loadChecklist(app) {
      const key = `kb8_chk_${app.user?.id || 'u'}_${app.year}_Q${app.quarter}`;
      let state = {};
      try {
        if (window.ServerAPI && ServerAPI.enabled) {
          state = await ServerAPI.getChecklist(app.year, app.quarter);
        } else {
          state = JSON.parse(localStorage.getItem(key) || '{}');
        }
      } catch {
        try { state = JSON.parse(localStorage.getItem(key) || '{}'); } catch { state = {}; }
      }
      this.checklistState = state || {};
      return this.checklistState;
    },

    async toggleCheck(app, itemId, checked) {
      this.checklistState[itemId] = !!checked;
      const key = `kb8_chk_${app.user?.id || 'u'}_${app.year}_Q${app.quarter}`;
      try { localStorage.setItem(key, JSON.stringify(this.checklistState)); } catch {}
      try {
        if (window.ServerAPI && ServerAPI.enabled) {
          await ServerAPI.saveChecklist(app.year, app.quarter, this.checklistState);
        }
      } catch (e) {
        console.warn('saveChecklist', e);
      }
      this.renderWorkflow(app);
    },

    async renderWorkflow(app) {
      const host = document.getElementById('workflowBody');
      if (!host) return;
      await this.loadChecklist(app);
      const doneCount = CHECKLIST_ITEMS.filter(x => this.checklistState[x.id]).length;
      const pct = Math.round((doneCount / CHECKLIST_ITEMS.length) * 100);

      host.innerHTML = `
        <div class="kb-wf-hero">
          <div>
            <div class="kb-wf-kicker">Nghị định 335/2025/NĐ-CP · Quyết định 1253/QĐ-BTC · Công văn 4250/KBNN-TCCB</div>
            <h3 class="kb-wf-title">Quy trình đánh giá KPI 5 bước — Quý ${app.quarter}/${app.year}</h3>
            <p class="kb-wf-sub">Theo dõi mốc thời gian nộp biểu mẫu, điều kiện xếp loại theo Nghị quyết 57-NQ/TW và kiểm soát trần 20% Hoàn thành xuất sắc nhiệm vụ.</p>
          </div>
          <div class="kb-wf-progress">
            <div class="kb-wf-prog-num tabular-nums">${doneCount}/${CHECKLIST_ITEMS.length} bước (${pct}%)</div>
            <div class="kb-wf-prog-bar"><span style="width:${pct}%"></span></div>
          </div>
        </div>

        <div class="kb-step-grid">
          ${CHECKLIST_ITEMS.map((item, idx) => `
            <div class="kb-step-card ${this.checklistState[item.id] ? 'is-done' : ''}">
              <div class="kb-step-top">
                <span class="kb-step-num">${item.step}</span>
                <span class="kb-step-time">${h(item.deadline)}</span>
              </div>
              <div class="kb-step-title">${idx + 1}. ${h(item.title)}</div>
              <p class="kb-step-desc">${h(item.desc)}</p>
              <div class="kb-step-actions">
                <button type="button" class="btn btn-sm btn-primary" onclick="App.switchTab('${item.tab}')">Mở chức năng →</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="grid-2" style="margin-top:16px">
          <div class="panel">
            <div class="panel-hd">
              <h3>Bảng điều kiện xếp loại Quý &amp; Cơ chế kiểm soát (NĐ 335 / CV 1513)</h3>
              <p>Áp dụng cho công chức, lãnh đạo phòng và toàn đơn vị KBNN KV VIII</p>
            </div>
            <div class="panel-bd">
              <div class="table-wrap">
                <table class="data">
                  <thead>
                    <tr>
                      <th>Mức xếp loại</th>
                      <th>Ngưỡng điểm &amp; Điều kiện bắt buộc</th>
                      <th>Khống chế / Chế tài</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Hoàn thành xuất sắc</strong></td>
                      <td>Tổng điểm Quý &ge; <b>90,0</b>; toàn bộ <b>Nhiệm vụ trọng tâm</b> &amp; nhiệm vụ <b>NQ 57-NQ/TW</b> không chậm muộn.</td>
                      <td class="tabular-nums">Trần <b>&le; 20%</b> số CBCC đơn vị (nổi trội &le; 25%).</td>
                    </tr>
                    <tr>
                      <td><strong>Hoàn thành tốt</strong></td>
                      <td>Tổng điểm Quý từ <b>70,0 đến &lt; 90,0</b> và không chậm muộn Nhiệm vụ trọng tâm, NQ 57-NQ/TW.</td>
                      <td>Họp kiểm điểm nếu có nhiệm vụ thường xuyên chậm.</td>
                    </tr>
                    <tr>
                      <td><strong>Hoàn thành nhiệm vụ</strong></td>
                      <td>Tổng điểm Quý từ <b>50,0 đến &lt; 70,0</b> (hoặc có nhiệm vụ trọng tâm/NQ 57 chậm có lý do khách quan).</td>
                      <td>Tổ chức họp kiểm điểm, rút kinh nghiệm nghiêm khắc.</td>
                    </tr>
                    <tr>
                      <td><strong>Không hoàn thành</strong></td>
                      <td>Tổng điểm &lt; <b>50,0</b> hoặc vi phạm kỷ luật / chậm nhiệm vụ trọng tâm, NQ 57 không khắc phục.</td>
                      <td><b>02 quý liên tiếp KHTNV</b>: xem xét điều chuyển công tác khác.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div style="margin-top:12px;font-size:12px;color:var(--muted);line-height:1.6">
                <b>Quy tắc xếp loại Năm từ 4 Quý (NĐ 335):</b>
                Xuất sắc năm = &ge; 02 quý Xuất sắc và không có quý nào KHTNV ·
                Tốt năm = &le; 02 quý HTNV hoặc &le; 01 quý KHTNV ·
                Không hoàn thành năm = &ge; 02 quý bị xếp loại KHTNV.
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-hd">
              <h3>Danh mục kiểm tra hành động Quý ${app.quarter}/${app.year}</h3>
              <p>Trạng thái đánh dấu được lưu tự động theo tài khoản đang đăng nhập</p>
            </div>
            <div class="panel-bd">
              <div class="kb-checklist">
                ${CHECKLIST_ITEMS.map(item => `
                  <label class="kb-chk-row ${this.checklistState[item.id] ? 'is-checked' : ''}">
                    <input type="checkbox" ${this.checklistState[item.id] ? 'checked' : ''}
                      onchange="KB8Workflow.toggleCheck(App, '${item.id}', this.checked)">
                    <div class="kb-chk-body">
                      <div class="kb-chk-title">${h(item.step)} · ${h(item.title)}</div>
                      <div class="kb-chk-meta">${h(item.deadline)}</div>
                    </div>
                    <button type="button" class="btn btn-sm" onclick="event.preventDefault();App.switchTab('${item.tab}')">Đi tới</button>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    },

    async loadPlanTasks(app, kind) {
      const formKind = kind || this.planMode || 'M03';
      const deptCode = app.user?.deptCode || 'PHTGDCNTT';
      const localKey = `kb8_plan_${formKind}_${formKind === 'M01' ? deptCode : app.user?.id}_${app.year}_Q${app.quarter}`;
      let doc = null;
      try {
        if (window.ServerAPI && ServerAPI.enabled) {
          doc = await ServerAPI.getPlan({
            formKind,
            deptCode,
            ownerId: app.user?.id || '',
            year: app.year,
            quarter: app.quarter,
          });
        }
      } catch (e) {
        console.warn('getPlan', e);
      }
      if (doc && Array.isArray(doc.tasks)) {
        this.planTasks = doc.tasks.map(t => ({ ...t }));
        try { localStorage.setItem(localKey, JSON.stringify(this.planTasks)); } catch {}
      } else {
        try {
          const cached = JSON.parse(localStorage.getItem(localKey) || 'null');
          this.planTasks = Array.isArray(cached) ? cached : [];
        } catch {
          this.planTasks = [];
        }
      }
      return this.planTasks;
    },

    async savePlanTasks(app, silent) {
      const formKind = this.planMode || 'M03';
      const deptCode = app.user?.deptCode || 'PHTGDCNTT';
      const localKey = `kb8_plan_${formKind}_${formKind === 'M01' ? deptCode : app.user?.id}_${app.year}_Q${app.quarter}`;
      try { localStorage.setItem(localKey, JSON.stringify(this.planTasks)); } catch {}
      if (window.ServerAPI && ServerAPI.enabled) {
        try {
          const res = await ServerAPI.savePlan({
            formKind,
            deptCode,
            year: app.year,
            quarter: app.quarter,
            tasksJson: JSON.stringify(this.planTasks),
          });
          if (!silent) this.toast(res.message || 'Đã lưu kế hoạch lên máy chủ.');
        } catch (e) {
          if (!silent) this.toast(e.message || 'Không lưu được lên máy chủ', true);
        }
      } else if (!silent) {
        this.toast('Đã lưu bản nháp kế hoạch cục bộ.');
      }
    },

    async switchPlanMode(app, mode, activeTab) {
      this.planMode = mode === 'M01' ? 'M01' : 'M03';
      await this.loadPlanTasks(app, this.planMode);
      if (activeTab === 'quarter-res') this.renderQuarterResults(app);
      else this.renderQuarterPlan(app);
    },

    addPlanTask(app, fromTab) {
      const endMonth = app.quarter * 3;
      this.planTasks.push({
        id: 't_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        nhiemVu: '',
        nhom: 'thuong_xuyen',
        hanHoanThanh: `25/${String(endMonth).padStart(2, '0')}/${app.year}`,
        isNQ57: false,
        isTrongTam: false,
        tienDo: 'dung_han',
        sanPham: '',
        giaiTrinh: '',
        ghiChu: '',
      });
      if (fromTab === 'quarter-res') this.renderQuarterResults(app);
      else this.renderQuarterPlan(app);
    },

    removePlanTask(app, idx, fromTab) {
      this.planTasks.splice(idx, 1);
      if (fromTab === 'quarter-res') this.renderQuarterResults(app);
      else this.renderQuarterPlan(app);
    },

    updateTaskField(idx, field, value, fromTab, app) {
      const t = this.planTasks[idx];
      if (!t) return;
      t[field] = value;
      if (field === 'nhom') {
        t.isTrongTam = value === 'trong_tam' || t.isTrongTam;
        t.isNQ57 = value === 'nq57' || t.isNQ57;
        if (fromTab === 'quarter-plan') this.renderQuarterPlan(app);
      }
      if (field === 'tienDo' || field === 'isTrongTam' || field === 'isNQ57') {
        if (fromTab === 'quarter-res') this.renderQuarterResults(app);
      }
    },

    async extractFromUnitM01(app) {
      const deptCode = app.user?.deptCode || 'PHTGDCNTT';
      let tasks = [];
      try {
        if (window.ServerAPI && ServerAPI.enabled) {
          tasks = await ServerAPI.extractM01({ deptCode, year: app.year, quarter: app.quarter });
        }
      } catch (e) {
        console.warn('extractM01', e);
      }
      if (!tasks.length) {
        this.toast('Chưa có nhiệm vụ Kế hoạch đơn vị (Mẫu 01) cho phòng ' + deptCode + ' trong Quý ' + app.quarter + '.', true);
        return;
      }
      const existingNames = new Set(this.planTasks.map(x => (x.nhiemVu || '').trim().toLowerCase()));
      let added = 0;
      for (const src of tasks) {
        const key = (src.nhiemVu || '').trim().toLowerCase();
        if (key && !existingNames.has(key)) {
          this.planTasks.push({
            ...src,
            id: 'ext_' + Date.now() + '_' + added,
            tienDo: src.tienDo || 'dung_han',
          });
          existingNames.add(key);
          added++;
        }
      }
      this.renderQuarterPlan(app);
      this.toast(added ? `Đã trích xuất ${added} nhiệm vụ từ Mẫu 01 của phòng.` : 'Tất cả nhiệm vụ từ Mẫu 01 đã có trong bảng.');
    },

    async renderQuarterPlan(app, reload) {
      const host = document.getElementById('quarterPlanBody');
      if (!host) return;
      const canUnit = this.canEditUnitPlan(app);
      if (!canUnit && this.planMode === 'M01') this.planMode = 'M03';
      if (reload || !this._planLoadedKey || this._planLoadedKey !== `${this.planMode}_${app.user?.id}_${app.year}_Q${app.quarter}`) {
        await this.loadPlanTasks(app, this.planMode);
        this._planLoadedKey = `${this.planMode}_${app.user?.id}_${app.year}_Q${app.quarter}`;
      }

      const formLabel = this.planMode === 'M01' ? 'Mẫu số 01 · Kế hoạch Quý Đơn vị' : 'Mẫu số 03 · Kế hoạch Quý Cá nhân';
      const nq57Count = this.planTasks.filter(t => t.isNQ57).length;
      const ttCount = this.planTasks.filter(t => t.isTrongTam).length;

      host.innerHTML = `
        <div class="toolbar">
          <div class="kb-seg">
            <button type="button" class="kb-seg-btn ${this.planMode === 'M03' ? 'is-active' : ''}" onclick="KB8Workflow.switchPlanMode(App, 'M03', 'quarter-plan')">Mẫu 03 (Cá nhân)</button>
            ${canUnit ? `<button type="button" class="kb-seg-btn ${this.planMode === 'M01' ? 'is-active' : ''}" onclick="KB8Workflow.switchPlanMode(App, 'M01', 'quarter-plan')">Mẫu 01 (Đơn vị)</button>` : ''}
          </div>
          <span class="kb-meta-inline tabular-nums">${h(formLabel)} · ${this.planTasks.length} nhiệm vụ · Trọng tâm: ${ttCount} · NQ 57: ${nq57Count}</span>
          <span class="spacer"></span>
          ${this.planMode === 'M03' ? `<button type="button" class="btn btn-sm" onclick="KB8Workflow.extractFromUnitM01(App)">📋 Trích xuất từ Mẫu 01 phòng</button>` : ''}
          <button type="button" class="btn btn-sm" onclick="KB8Workflow.addPlanTask(App, 'quarter-plan')">＋ Thêm nhiệm vụ</button>
          <button type="button" class="btn btn-sm btn-primary" onclick="KB8Workflow.savePlanTasks(App)">💾 Lưu Kế hoạch</button>
          <button type="button" class="btn btn-sm" onclick="KB8Workflow.openFormPrint(App, '${this.planMode}')">🖨️ In ${this.planMode === 'M01' ? 'Mẫu 01' : 'Mẫu 03'}</button>
          <button type="button" class="btn btn-sm btn-success" onclick="KB8Workflow.exportPlanExcel(App, '${this.planMode}')">📊 Xuất Excel</button>
        </div>

        <div class="panel">
          <div class="panel-hd">
            <h3>${h(formLabel)} — Quý ${app.quarter}/${app.year}</h3>
            <p>Hạn lập và trình duyệt: Ngày đầu tiên của Quý · Cờ Trọng tâm và NQ 57-NQ/TW liên kết trực tiếp điều kiện xếp loại cuối quý</p>
          </div>
          <div class="panel-bd">
            <div class="table-wrap">
              <table class="data">
                <thead>
                  <tr>
                    <th style="width:48px" class="text-center">STT</th>
                    <th>Nội dung nhiệm vụ công tác</th>
                    <th style="width:190px">Phân nhóm nhiệm vụ</th>
                    <th style="width:140px">Thời hạn hoàn thành</th>
                    <th style="width:84px" class="text-center">NQ 57</th>
                    <th style="width:94px" class="text-center">Trọng tâm</th>
                    <th style="width:74px" class="text-center">Xóa</th>
                  </tr>
                </thead>
                <tbody>
                  ${this.planTasks.length ? this.planTasks.map((t, i) => `
                    <tr>
                      <td class="text-center tabular-nums">${i + 1}</td>
                      <td>
                        <textarea rows="2" class="form-control" style="min-height:46px;font-size:12px"
                          onchange="KB8Workflow.updateTaskField(${i}, 'nhiemVu', this.value, 'quarter-plan', App)"
                          placeholder="Nhập nhiệm vụ công tác trọng tâm / thường xuyên...">${h(t.nhiemVu)}</textarea>
                      </td>
                      <td>
                        <select class="form-control" style="font-size:12px"
                          onchange="KB8Workflow.updateTaskField(${i}, 'nhom', this.value, 'quarter-plan', App)">
                          ${Object.entries(GROUP_LABEL).map(([k, lbl]) => `<option value="${k}" ${t.nhom === k ? 'selected' : ''}>${lbl}</option>`).join('')}
                        </select>
                      </td>
                      <td>
                        <input type="text" class="form-control tabular-nums" style="font-size:12px"
                          value="${h(t.hanHoanThanh)}"
                          onchange="KB8Workflow.updateTaskField(${i}, 'hanHoanThanh', this.value, 'quarter-plan', App)">
                      </td>
                      <td class="text-center">
                        <input type="checkbox" ${t.isNQ57 ? 'checked' : ''}
                          onchange="KB8Workflow.updateTaskField(${i}, 'isNQ57', this.checked, 'quarter-plan', App)">
                      </td>
                      <td class="text-center">
                        <input type="checkbox" ${t.isTrongTam ? 'checked' : ''}
                          onchange="KB8Workflow.updateTaskField(${i}, 'isTrongTam', this.checked, 'quarter-plan', App)">
                      </td>
                      <td class="text-center">
                        <button type="button" class="btn btn-sm btn-danger" onclick="KB8Workflow.removePlanTask(App, ${i}, 'quarter-plan')">✕</button>
                      </td>
                    </tr>
                  `).join('') : `
                    <tr>
                      <td colspan="7" class="text-center muted" style="padding:28px">
                        Chưa có nhiệm vụ nào trong ${this.planMode === 'M01' ? 'Mẫu 01 (Đơn vị)' : 'Mẫu 03 (Cá nhân)'} cho Quý ${app.quarter}/${app.year}.
                        ${this.planMode === 'M03' ? 'Hãy bấm <b>Trích xuất từ Mẫu 01 phòng</b> hoặc <b>Thêm nhiệm vụ</b> để bắt đầu.' : 'Hãy bấm <b>Thêm nhiệm vụ</b> để thiết lập kế hoạch phòng.'}
                      </td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    async renderQuarterResults(app, reload) {
      const host = document.getElementById('quarterResultsBody');
      if (!host) return;
      const canUnit = this.canEditUnitPlan(app);
      if (!canUnit && this.planMode === 'M01') this.planMode = 'M03';
      if (reload || !this._planLoadedKey || this._planLoadedKey !== `${this.planMode}_${app.user?.id}_${app.year}_Q${app.quarter}`) {
        await this.loadPlanTasks(app, this.planMode);
        this._planLoadedKey = `${this.planMode}_${app.user?.id}_${app.year}_Q${app.quarter}`;
      }

      const resCode = this.planMode === 'M01' ? 'M02' : 'M04';
      const resLabel = this.planMode === 'M01' ? 'Mẫu số 02 · Báo cáo Kết quả Quý Đơn vị' : 'Mẫu số 04 · Báo cáo Kết quả Quý Cá nhân';
      const delayedCritical = this.planTasks.filter(t => (t.isTrongTam || t.isNQ57) && (t.tienDo === 'cham' || t.tienDo === 'chua_ht'));
      const doneOnTime = this.planTasks.filter(t => t.tienDo === 'dung_han' || t.tienDo === 'som').length;

      host.innerHTML = `
        <div class="toolbar">
          <div class="kb-seg">
            <button type="button" class="kb-seg-btn ${this.planMode === 'M03' ? 'is-active' : ''}" onclick="KB8Workflow.switchPlanMode(App, 'M03', 'quarter-res')">Mẫu 04 (Cá nhân)</button>
            ${canUnit ? `<button type="button" class="kb-seg-btn ${this.planMode === 'M01' ? 'is-active' : ''}" onclick="KB8Workflow.switchPlanMode(App, 'M01', 'quarter-res')">Mẫu 02 (Đơn vị)</button>` : ''}
          </div>
          <span class="kb-meta-inline tabular-nums">${h(resLabel)} · Hoàn thành đúng/vượt hạn: ${doneOnTime}/${this.planTasks.length}</span>
          <span class="spacer"></span>
          <button type="button" class="btn btn-sm btn-primary" onclick="KB8Workflow.savePlanTasks(App)">💾 Lưu Kết quả Quý</button>
          <button type="button" class="btn btn-sm" onclick="KB8Workflow.openFormPrint(App, '${resCode}')">🖨️ In ${resCode === 'M02' ? 'Mẫu 02' : 'Mẫu 04'}</button>
          <button type="button" class="btn btn-sm btn-success" onclick="KB8Workflow.exportPlanExcel(App, '${resCode}')">📊 Xuất Excel</button>
        </div>

        ${delayedCritical.length ? `
          <div class="alert alert-warn" style="margin-bottom:14px">
            <b>Cảnh báo xếp loại theo NĐ 335 / CV 1513:</b> Có <b>${delayedCritical.length}</b> nhiệm vụ Trọng tâm hoặc NQ 57-NQ/TW đang ở trạng thái <em>Chậm tiến độ / Chưa hoàn thành</em>. Theo quy định, cá nhân/đơn vị sẽ không đủ điều kiện xếp loại Hoàn thành xuất sắc hoặc Hoàn thành tốt nếu chậm nhiệm vụ trọng tâm/NQ 57.
          </div>
        ` : ''}

        <div class="panel">
          <div class="panel-hd">
            <h3>${h(resLabel)} — Quý ${app.quarter}/${app.year}</h3>
            <p>Nộp chậm nhất ngày 21 tháng cuối quý · Dữ liệu nhiệm vụ đồng bộ từ Kế hoạch Quý (${this.planMode === 'M01' ? 'Mẫu 01' : 'Mẫu 03'})</p>
          </div>
          <div class="panel-bd">
            <div class="table-wrap">
              <table class="data">
                <thead>
                  <tr>
                    <th style="width:46px" class="text-center">STT</th>
                    <th style="min-width:240px">Nhiệm vụ đã đăng ký</th>
                    <th style="width:110px">Thời hạn</th>
                    <th style="width:175px">Tiến độ thực hiện</th>
                    <th style="min-width:190px">Sản phẩm cụ thể (Số VB, ngày ký)</th>
                    <th style="min-width:170px">Giải trình nếu chậm</th>
                    <th style="min-width:130px">Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  ${this.planTasks.length ? this.planTasks.map((t, i) => `
                    <tr>
                      <td class="text-center tabular-nums">${i + 1}</td>
                      <td>
                        <div style="font-weight:600;color:#123457">${h(t.nhiemVu || '(Chưa nhập tên nhiệm vụ)')}</div>
                        <div style="font-size:11px;color:var(--muted);margin-top:3px">
                          ${h(GROUP_LABEL[t.nhom] || 'Thường xuyên')}${t.isTrongTam ? ' · Trọng tâm' : ''}${t.isNQ57 ? ' · NQ 57' : ''}
                        </div>
                      </td>
                      <td class="tabular-nums">${h(t.hanHoanThanh)}</td>
                      <td>
                        <select class="form-control" style="font-size:12px"
                          onchange="KB8Workflow.updateTaskField(${i}, 'tienDo', this.value, 'quarter-res', App)">
                          ${Object.entries(PROGRESS_LABEL).map(([k, lbl]) => `<option value="${k}" ${t.tienDo === k ? 'selected' : ''}>${lbl}</option>`).join('')}
                        </select>
                      </td>
                      <td>
                        <textarea rows="2" class="form-control" style="min-height:46px;font-size:12px"
                          onchange="KB8Workflow.updateTaskField(${i}, 'sanPham', this.value, 'quarter-res', App)"
                          placeholder="VD: Báo cáo số 123/BC-KB8 ngày...">${h(t.sanPham)}</textarea>
                      </td>
                      <td>
                        <textarea rows="2" class="form-control" style="min-height:46px;font-size:12px"
                          onchange="KB8Workflow.updateTaskField(${i}, 'giaiTrinh', this.value, 'quarter-res', App)"
                          placeholder="Nguyên nhân khách quan/chủ quan nếu chậm">${h(t.giaiTrinh)}</textarea>
                      </td>
                      <td>
                        <input type="text" class="form-control" style="font-size:12px"
                          value="${h(t.ghiChu)}"
                          onchange="KB8Workflow.updateTaskField(${i}, 'ghiChu', this.value, 'quarter-res', App)">
                      </td>
                    </tr>
                  `).join('') : `
                    <tr>
                      <td colspan="7" class="text-center muted" style="padding:28px">
                        Chưa có nhiệm vụ trong Kế hoạch Quý. Hãy lập <button type="button" class="btn btn-sm btn-primary" onclick="App.switchTab('quarter-plan')">Kế hoạch Quý (${this.planMode === 'M01' ? 'Mẫu 01' : 'Mẫu 03'})</button> trước để báo cáo kết quả.
                      </td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    openFormPrint(app, formCode) {
      const u = app.user || {};
      const isPlan = formCode === 'M01' || formCode === 'M03';
      const isUnit = formCode === 'M01' || formCode === 'M02';
      const numStr = formCode.replace('M', '');
      const title = isPlan
        ? (isUnit ? 'KẾ HOẠCH CÔNG TÁC QUÝ CỦA ĐƠN VỊ' : 'KẾ HOẠCH CÔNG TÁC QUÝ CỦA CÁ NHÂN')
        : (isUnit ? 'BÁO CÁO KẾT QUẢ THỰC HIỆN KẾ HOẠCH QUÝ CỦA ĐƠN VỊ' : 'BÁO CÁO KẾT QUẢ THỰC HIỆN KẾ HOẠCH QUÝ CỦA CÁ NHÂN');

      const headerBlock = (window.KB8Excel && KB8Excel.officialHeaderHtml)
        ? KB8Excel.officialHeaderHtml({
            formCode: `Mẫu số ${numStr}`,
            unitName: u.dept || 'ĐƠN VỊ',
            title,
            subtitle: `Quý ${app.quarter} năm ${app.year}`,
          })
        : `<div class="hdr">
            <div><b>KHO BẠC NHÀ NƯỚC KHU VỰC VIII</b><br><b>${h((u.dept || 'ĐƠN VỊ').toUpperCase())}</b></div>
            <div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b>Độc lập - Tự do - Hạnh phúc</b></div>
          </div>
          <h1>Mẫu số ${numStr} — ${h(title)}</h1>
          <div class="sub">Quý ${app.quarter} năm ${app.year}</div>`;

      const rowsHtml = this.planTasks.map((t, i) => {
        const flags = [t.isTrongTam ? 'Trọng tâm' : '', t.isNQ57 ? 'NQ 57' : ''].filter(Boolean).join(', ');
        if (isPlan) {
          return `<tr>
            <td style="text-align:center">${i + 1}</td>
            <td>${h(t.nhiemVu)}</td>
            <td>${h(GROUP_LABEL[t.nhom] || '')}${flags ? ' (' + h(flags) + ')' : ''}</td>
            <td style="text-align:center">${h(t.hanHoanThanh)}</td>
            <td>${h(t.ghiChu)}</td>
          </tr>`;
        }
        return `<tr>
          <td style="text-align:center">${i + 1}</td>
          <td>${h(t.nhiemVu)}</td>
          <td style="text-align:center">${h(t.hanHoanThanh)}</td>
          <td>${h(PROGRESS_LABEL[t.tienDo] || '')}</td>
          <td>${h(t.sanPham)}</td>
          <td>${h(t.giaiTrinh || t.ghiChu)}</td>
        </tr>`;
      }).join('') || `<tr><td colspan="${isPlan ? 5 : 6}" style="text-align:center">Chưa có dữ liệu</td></tr>`;

      const theadHtml = isPlan
        ? '<tr><th style="width:40px">STT</th><th>Nội dung nhiệm vụ</th><th style="width:150px">Phân nhóm / Trọng tâm</th><th style="width:100px">Thời hạn</th><th style="width:120px">Ghi chú</th></tr>'
        : '<tr><th style="width:40px">STT</th><th>Nhiệm vụ đã đăng ký</th><th style="width:90px">Thời hạn</th><th style="width:120px">Tiến độ</th><th style="width:160px">Sản phẩm cụ thể</th><th style="width:130px">Giải trình / Ghi chú</th></tr>';

      const w = window.open('', '_blank', 'width=980,height=780');
      if (!w) {
        this.toast('Trình duyệt đang chặn cửa sổ in, vui lòng cho phép popup.', true);
        return;
      }
      w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Mẫu ${numStr} - ${h(title)}</title>
        <style>
          @page{size:A4 portrait;margin:14mm}
          body{font-family:"Times New Roman",Times,serif;font-size:12pt;color:#000;line-height:1.45}
          .hdr{display:flex;justify-content:space-between;text-align:center;margin-bottom:16px}
          h1{text-align:center;font-size:13pt;text-transform:uppercase;margin:10px 0 4px}
          .sub{text-align:center;font-style:italic;margin-bottom:14px}
          .meta{margin-bottom:12px}
          table:not(.doc-tieu-ngu){width:100%;border-collapse:collapse;font-size:10.5pt}
          table:not(.doc-tieu-ngu) th,table:not(.doc-tieu-ngu) td{border:1px solid #000;padding:5px 6px;vertical-align:top}
          table:not(.doc-tieu-ngu) th{background:#f1f5f9;text-align:center}
          .sign{display:flex;justify-content:space-between;margin-top:28px;text-align:center}
          .no-print{margin-bottom:12px}
          @media print{.no-print{display:none}}
        </style></head><body>
        <div class="no-print"><button onclick="print()" style="padding:7px 14px;cursor:pointer">🖨️ In / Lưu PDF</button></div>
        ${headerBlock}
        <div class="meta">
          ${isUnit ? `Đơn vị: <b>${h(u.dept || '')}</b>` : `Họ và tên: <b>${h(u.name || '')}</b> · Chức vụ: <b>${h(u.title || '')}</b> · Đơn vị: <b>${h(u.dept || '')}</b>`}
        </div>
        <table><thead>${theadHtml}</thead><tbody>${rowsHtml}</tbody></table>
        <div class="sign">
          <div><b>${isUnit ? 'NGƯỜI LẬP BIỂU' : 'CÔNG CHỨC LẬP BIỂU'}</b><br><i>(Ký, ghi rõ họ tên)</i><br><br><br><b>${h(u.name || '')}</b></div>
          <div><b>${isUnit ? 'LÃNH ĐẠO PHÊ DUYỆT' : 'TRƯỞNG PHÒNG / CẤP DUYỆT'}</b><br><i>(Ký, ghi rõ họ tên)</i></div>
        </div>
      </body></html>`);
      w.document.close();
    },

    async exportPlanExcel(app, formCode) {
      const isPlan = formCode === 'M01' || formCode === 'M03';
      const isUnit = formCode === 'M01' || formCode === 'M02';
      const numStr = formCode.replace('M', '');
      const u = app.user || {};
      const headers = isPlan
        ? ['STT', 'Nhiệm vụ', 'Phân nhóm', 'Thời hạn', 'NQ 57', 'Trọng tâm', 'Ghi chú']
        : ['STT', 'Nhiệm vụ', 'Thời hạn', 'Tiến độ', 'Sản phẩm cụ thể', 'Giải trình', 'Ghi chú'];

      if (window.KB8Excel && typeof window.JSZip === 'function') {
        const rows = [];
        const merges = [];
        rows.push({ cells: [{ v: `Mẫu số ${numStr}`, s: 21 }, null, null, null, null, null, null], ht: 18 });
        merges.push('A1:G1');
        rows.push({ cells: [{ v: 'KHO BẠC NHÀ NƯỚC KHU VỰC VIII', s: 10 }, null, null, { v: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', s: 11 }, null, null, null], ht: 20 });
        merges.push('A2:C2', 'D2:G2');
        rows.push({ cells: [{ v: (u.dept || 'ĐƠN VỊ').toUpperCase(), s: 11 }, null, null, { v: 'Độc lập - Tự do - Hạnh phúc', s: 11 }, null, null, null], ht: 20 });
        merges.push('A3:C3', 'D3:G3');
        rows.push({ cells: [], ht: 8 });
        const title = isPlan
          ? (isUnit ? 'KẾ HOẠCH CÔNG TÁC QUÝ CỦA ĐƠN VỊ' : 'KẾ HOẠCH CÔNG TÁC QUÝ CỦA CÁ NHÂN')
          : (isUnit ? 'BÁO CÁO KẾT QUẢ THỰC HIỆN KẾ HOẠCH QUÝ CỦA ĐƠN VỊ' : 'BÁO CÁO KẾT QUẢ THỰC HIỆN KẾ HOẠCH QUÝ CỦA CÁ NHÂN');
        rows.push({ cells: [{ v: title, s: 8 }], ht: 24 });
        merges.push('A5:G5');
        rows.push({ cells: [{ v: `Quý ${app.quarter} năm ${app.year}`, s: 9 }], ht: 18 });
        merges.push('A6:G6');
        rows.push({ cells: [{ v: isUnit ? `Đơn vị: ${u.dept || ''}` : `Họ và tên: ${u.name || ''} · Chức vụ: ${u.title || ''} · Đơn vị: ${u.dept || ''}`, s: 16 }], ht: 20 });
        merges.push('A7:G7');
        rows.push({ cells: headers.map(lbl => ({ v: lbl, s: 7 })), ht: 24 });
        this.planTasks.forEach((t, i) => {
          const vals = isPlan
            ? [i + 1, t.nhiemVu, GROUP_LABEL[t.nhom] || '', t.hanHoanThanh, t.isNQ57 ? 'Có' : '', t.isTrongTam ? 'Có' : '', t.ghiChu]
            : [i + 1, t.nhiemVu, t.hanHoanThanh, PROGRESS_LABEL[t.tienDo] || '', t.sanPham, t.giaiTrinh, t.ghiChu];
          rows.push({
            ht: 24,
            cells: vals.map((v, cIdx) => ({ v, s: cIdx === 0 || (isPlan && (cIdx === 3 || cIdx === 4 || cIdx === 5)) || (!isPlan && cIdx === 2) ? 2 : 1 })),
          });
        });
        const blob = await KB8Excel.buildXlsxBlob({
          sheetName: `${formCode}_Q${app.quarter}_${app.year}`,
          orientation: 'landscape',
          colWidths: isPlan ? [7, 44, 22, 15, 10, 12, 22] : [7, 38, 14, 22, 26, 24, 18],
          merges,
          rows,
        });
        KB8Excel.triggerDownload(blob, `KB8_${formCode}_Q${app.quarter}_${app.year}.xlsx`);
        return;
      }

      const xmlEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const cell = v => `<Cell><Data ss:Type="${typeof v === 'number' ? 'Number' : 'String'}">${xmlEsc(v)}</Data></Cell>`;
      const rows = [
        `<Row>${cell(`KBNN KHU VỰC VIII - ${formCode} QUÝ ${app.quarter}/${app.year}`)}</Row>`,
        `<Row>${headers.map(cell).join('')}</Row>`,
      ];
      this.planTasks.forEach((t, i) => {
        const vals = isPlan
          ? [i + 1, t.nhiemVu, GROUP_LABEL[t.nhom] || '', t.hanHoanThanh, t.isNQ57 ? 'Có' : '', t.isTrongTam ? 'Có' : '', t.ghiChu]
          : [i + 1, t.nhiemVu, t.hanHoanThanh, PROGRESS_LABEL[t.tienDo] || '', t.sanPham, t.giaiTrinh, t.ghiChu];
        rows.push(`<Row>${vals.map(cell).join('')}</Row>`);
      });
      const xml = `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>
        <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
          <Worksheet ss:Name="${formCode}_Q${app.quarter}_${app.year}"><Table>${rows.join('')}</Table></Worksheet>
        </Workbook>`;
      const blob = new Blob(['\ufeff' + xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `KB8_${formCode}_Q${app.quarter}_${app.year}.xls`;
      a.click();
    },

    async fetchQuarterFlags(app) {
      try {
        if (window.ServerAPI && ServerAPI.enabled) {
          this.quarterFlags = await ServerAPI.listQuarterFlags(app.year, app.quarter);
          return this.quarterFlags;
        }
      } catch (e) {
        console.warn('fetchQuarterFlags', e);
      }
      return {};
    },
  };
})();
