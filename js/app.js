const SEED_OFFICERS = [
  { id: 'sysadmin', name: 'Quản trị hệ thống', role: 'ADMIN', title: 'Quản trị viên hệ thống KPI', dept: 'Ban Giám đốc', deptCode: 'BGD', maVTVL: '', specialty: 'Quản trị NSD, import, phân quyền', password: 'admin@kv8', isAdmin: true },
  { id: 'admin', name: 'Phạm Văn Giám đốc', role: 'GD', title: 'Giám đốc KBNN KV VIII', dept: 'Ban Giám đốc', deptCode: 'BGD', maVTVL: 'BGD-GD', specialty: 'Điều hành chung', password: '123456' },
  { id: 'pgd1', name: 'Lê Thị Phó Giám đốc', role: 'PGD', title: 'Phó Giám đốc KBNN KV VIII', dept: 'Ban Giám đốc', deptCode: 'BGD', maVTVL: 'BGD-PGD', specialty: 'Phụ trách nghiệp vụ', password: '123456' },
  { id: 'tchc_tp', name: 'Nguyễn Văn Tổ chức', role: 'TP', title: 'Trưởng phòng Tổ chức – Hành chính', dept: 'Phòng Tổ chức – Hành chính', deptCode: 'PTCHC', maVTVL: 'TCHC-TP', specialty: 'Tổng hợp đánh giá toàn đơn vị', password: '123456', isAggregator: true, isTCHC: true },
  { id: 'tchc_cv', name: 'Trần Thị Tổng hợp', role: 'CV', title: 'Chuyên viên TCHC', dept: 'Phòng Tổ chức – Hành chính', deptCode: 'PTCHC', maVTVL: 'TCHC-01', specialty: 'Tổng hợp báo cáo quý', password: '123456', isTCHC: true },
  { id: 'truongphong', name: 'Nguyễn Thị Trưởng phòng', role: 'TP', title: 'Trưởng phòng HTGD & CNTT', dept: 'Phòng HTGD & CNTT', deptCode: 'PHTGDCNTT', maVTVL: 'HTGD-CNTT-TP', specialty: 'Quản lý CNTT', password: '123456', isAggregator: true },
  { id: 'phophong', name: 'Trần Văn Phó phòng', role: 'PTP', title: 'Phó Trưởng phòng HTGD & CNTT', dept: 'Phòng HTGD & CNTT', deptCode: 'PHTGDCNTT', maVTVL: 'HTGD-CNTT-PTP', specialty: 'Hạ tầng – vận hành', password: '123456' },
  { id: 'gdv1', name: 'Lê Thị Giao dịch viên', role: 'GDV', title: 'Chuyên viên CNTT', dept: 'Phòng HTGD & CNTT', deptCode: 'PHTGDCNTT', maVTVL: 'HTGD-CNTT-01', specialty: 'Bảo trì thiết bị', password: '123456' },
  { id: 'gdv2', name: 'Hoàng Văn Chuyên viên', role: 'CV', title: 'Chuyên viên', dept: 'Phòng HTGD & CNTT', deptCode: 'PHTGDCNTT', maVTVL: 'HTGD-CNTT-02', specialty: 'Giám sát hệ thống', password: '123456' },
  { id: 'tpkt', name: 'Đỗ Văn Trưởng KT', role: 'TP', title: 'Trưởng phòng Kế toán nhà nước', dept: 'Phòng Kế toán nhà nước', deptCode: 'PKTNN', maVTVL: 'KTNN-TP', specialty: 'Quản lý kế toán', password: '123456', isAggregator: true },
  { id: 'nvkt1', name: 'Phạm Thị Kế toán', role: 'CV', title: 'Chuyên viên', dept: 'Phòng Kế toán nhà nước', deptCode: 'PKTNN', maVTVL: 'KTNN-01', specialty: 'Kế toán ngân sách', password: '123456' }
];
const COEF = { ADMIN: 1.0, GD: 1.5, PGD: 1.3, TP: 1.2, PTP: 1.1, GDV: 1.0, CV: 1.0, NLD: 1.0 };
const FORM = { ADMIN: '02b', GD: '02a', PGD: '02a', TP: '02a', PTP: '02a', GDV: '02b', CV: '02b', NLD: '02c' };

/** Kỳ mặc định = thời điểm hiện tại (máy client) */
function currentPeriod() {
  const d = new Date();
  const year = d.getFullYear();
  const month = d.getMonth() + 1; // 1–12
  const quarter = Math.ceil(month / 3); // 1–4
  return { year, month, quarter, day: d.getDate() };
}
function yearOptionsHtml(selected) {
  const y = selected || currentPeriod().year;
  const years = [y + 1, y, y - 1, y - 2].filter((v, i, a) => a.indexOf(v) === i);
  return years.map(yy => `<option value="${yy}" ${yy === y ? 'selected' : ''}>${yy}</option>`).join('');
}
const SEED_DEPARTMENTS = [
  { id: 'BGD', code: 'BGD', name: 'Ban Giám đốc', sort: 1 },
  { id: 'PTCHC', code: 'PTCHC', name: 'Phòng Tổ chức – Hành chính', sort: 2 },
  { id: 'PHTGDCNTT', code: 'PHTGDCNTT', name: 'Phòng HTGD & CNTT', sort: 3 },
  { id: 'PKTNN', code: 'PKTNN', name: 'Phòng Kế toán nhà nước', sort: 4 }
];

const App = {
  user: null, officers: [], departments: [], vtvl: [], congviec: [], rows: [],
  year: currentPeriod().year, quarter: currentPeriod().quarter, month: currentPeriod().month,
  filterPhong: '', filterVTVL: '', filterKhuVuc: 'KV8',

  async init() {
    await DB.open();
    this.officers = await DB.getAll('officers');
    if (!this.officers.length) {
      for (const o of SEED_OFFICERS) await DB.put('officers', o);
      this.officers = SEED_OFFICERS.slice();
    }
    this.vtvl = await DB.getAll('vtvl');
    if (!this.vtvl.length) {
      for (const v of (window.VTVL_SEED || [])) await DB.put('vtvl', { ...v, id: v.maVTVL });
      this.vtvl = (window.VTVL_SEED || []).map(v => ({ ...v, id: v.maVTVL }));
    }
    this.congviec = await DB.getAll('congviec');
    const seedCV = window.CONGVIEC_SEED || [];
    if (this.congviec.length < 50 && seedCV.length) {
      await DB.clear('congviec');
      for (const c of seedCV) await DB.put('congviec', { ...c, id: c.maCV || c.id });
      this.congviec = seedCV.map(c => ({ ...c, id: c.maCV || c.id }));
    }
    this.vtvl = await DB.getAll('vtvl');
    const seedV = window.VTVL_SEED || [];
    if (this.vtvl.length < 5 && seedV.length) {
      await DB.clear('vtvl');
      for (const v of seedV) await DB.put('vtvl', { ...v, id: v.maVTVL });
      this.vtvl = seedV.map(v => ({ ...v, id: v.maVTVL }));
    }
    // ensure sysadmin exists
    if (!this.officers.find(o => o.id === 'sysadmin')) {
      const sa = SEED_OFFICERS.find(o => o.id === 'sysadmin');
      if (sa) { await DB.put('officers', sa); this.officers.push(sa); }
    }
    for (const seed of SEED_OFFICERS) {
      if (!this.officers.find(o => o.id === seed.id)) {
        await DB.put('officers', seed);
        this.officers.push(seed);
      }
    }
    this.departments = await DB.getAll('departments');
    if (!this.departments.length) {
      for (const d of SEED_DEPARTMENTS) await DB.put('departments', d);
      this.departments = SEED_DEPARTMENTS.slice();
    } else {
      for (const d of SEED_DEPARTMENTS) {
        if (!this.departments.find(x => x.id === d.id || x.code === d.code)) {
          await DB.put('departments', d);
          this.departments.push(d);
        }
      }
    }
    // Khi chạy trên IIS (http/https), lấy danh sách Phòng ban & Công chức từ Access/Server trước khi hiển thị màn hình đăng nhập
    if (window.ServerAPI && ServerAPI.enabled) {
      try {
        const dir = await ServerAPI.getLoginDirectory();
        if (dir.departments && dir.departments.length) {
          this.departments = dir.departments.map(d => ({ ...d, id: d.code || d.id }));
        }
        if (dir.officers && dir.officers.length) {
          this.officers = dir.officers.map(o => {
            const localMatch = SEED_OFFICERS.find(s => s.id.toLowerCase() === String(o.id || '').toLowerCase());
            return { ...(localMatch || {}), ...o };
          });
        }
      } catch (e) {
        console.warn('getLoginDirectory fallback local:', e);
      }
    }
    this.departments.sort((a, b) => (a.sort || 0) - (b.sort || 0) || (a.name || '').localeCompare(b.name || '', 'vi'));

    this.bindLogin();
    const cvEl = document.getElementById('loginCvCount');
    if (cvEl) cvEl.textContent = String((window.CONGVIEC_SEED || this.congviec || []).length || '—');
    // On IIS, always require a fresh server-side login; never trust a browser-only saved session.
    if (window.ServerAPI && ServerAPI.enabled) sessionStorage.removeItem('kbn_user');
    const saved = (!window.ServerAPI || !ServerAPI.enabled) ? sessionStorage.getItem('kbn_user') : null;
    if (saved) { try { this.user = JSON.parse(saved); this.showApp(); } catch (e) { this.showLogin(); } }
    else this.showLogin();
  },

  showLogin() {
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('appRoot').classList.add('hidden');
    this.populateLoginDepts();
  },
  populateLoginDepts() {
    const deptSel = document.getElementById('loginDept');
    if (!deptSel) { this.populateLoginOfficers(); return; }
    const countMap = {};
    const nameMap = {};
    this.officers.forEach(o => {
      const code = String(o.deptCode || o.dept || '__OTHER__');
      countMap[code] = (countMap[code] || 0) + 1;
      if (o.dept && !nameMap[code]) nameMap[code] = o.dept;
    });
    const opts = [];
    const seen = new Set();
    (this.departments || []).forEach(d => {
      const code = String(d.code || d.id || '');
      if (!code || seen.has(code)) return;
      seen.add(code);
      const cnt = countMap[code] || 0;
      if (cnt > 0) {
        opts.push({ code, label: `${d.name || nameMap[code] || code} (${cnt})` });
      }
    });
    Object.keys(countMap).forEach(code => {
      if (!seen.has(code)) {
        seen.add(code);
        opts.push({
          code,
          label: `${code === '__OTHER__' ? 'Chưa phân phòng' : (nameMap[code] || code)} (${countMap[code]})`
        });
      }
    });
    const prevVal = deptSel.value;
    let html = opts.map(d => `<option value="${esc(d.code)}">${esc(d.label)}</option>`).join('');
    html += `<option value="__ALL__">— Tất cả phòng / đơn vị (${this.officers.length}) —</option>`;
    deptSel.innerHTML = html;

    let savedDept = '';
    try { savedDept = localStorage.getItem('kb8_last_dept') || ''; } catch (e) {}
    if (prevVal && (prevVal === '__ALL__' || opts.some(d => d.code === prevVal))) {
      deptSel.value = prevVal;
    } else if (savedDept && (savedDept === '__ALL__' || opts.some(d => d.code === savedDept))) {
      deptSel.value = savedDept;
    } else if (opts.length) {
      deptSel.value = opts[0].code;
    } else {
      deptSel.value = '__ALL__';
    }
    this.populateLoginOfficers();
  },
  populateLoginOfficers() {
    const deptSel = document.getElementById('loginDept');
    const sel = document.getElementById('loginOfficer');
    const cntEl = document.getElementById('loginOfficerCount');
    if (!sel) return;
    const deptCode = deptSel ? deptSel.value : '__ALL__';
    const list = (deptCode && deptCode !== '__ALL__')
      ? this.officers.filter(o => String(o.deptCode || o.dept || '__OTHER__') === deptCode)
      : this.officers;

    if (cntEl) cntEl.textContent = `(${list.length} tài khoản)`;
    const prevUser = sel.value;
    let savedUser = '';
    try { savedUser = localStorage.getItem('kb8_last_user') || ''; } catch (e) {}

    sel.innerHTML = list.map(o =>
      `<option value="${esc(o.id)}">${esc(o.name)} (${esc(o.id)})${o.title ? ' — ' + esc(o.title) : ''}</option>`
    ).join('');

    if (prevUser && list.some(o => o.id === prevUser)) {
      sel.value = prevUser;
    } else if (savedUser && list.some(o => o.id === savedUser)) {
      sel.value = savedUser;
    } else if (list.length) {
      sel.value = list[0].id;
    }
    this.previewOfficer();
  },
  previewOfficer() {
    const sel = document.getElementById('loginOfficer');
    const o = sel ? this.officers.find(x => x.id === sel.value) : null;
    if (!o) {
      document.getElementById('previewName').textContent = '—';
      document.getElementById('previewRole').textContent = '—';
      document.getElementById('previewDept').textContent = '';
      document.getElementById('previewTitle').textContent = '';
      return;
    }
    const coef = Number(o.coef || COEF[o.role]) || 1;
    document.getElementById('previewName').textContent = o.name;
    document.getElementById('previewRole').textContent = (o.role || 'CV') + ' · x' + coef + ' · Mẫu ' + (coef > 1 && o.role !== 'ADMIN' ? '02a' : '02b') + (o.maVTVL ? ' · VTVL: ' + o.maVTVL : '');
    document.getElementById('previewRole').className = 'badge ' + (coef > 1 ? 'badge-ld' : 'badge-cm');
    document.getElementById('previewDept').textContent = o.dept || '';
    document.getElementById('previewTitle').textContent = o.title || '';
  },
  bindLogin() {
    const deptSel = document.getElementById('loginDept');
    if (deptSel) {
      deptSel.addEventListener('change', () => this.populateLoginOfficers());
    }
    document.getElementById('loginOfficer').addEventListener('change', () => this.previewOfficer());
    document.getElementById('btnLogin').addEventListener('click', () => this.doLogin());
    document.getElementById('loginPassword').addEventListener('keydown', e => { if (e.key === 'Enter') this.doLogin(); });
  },
  async doLogin() {
    const selId = document.getElementById('loginOfficer').value;
    const pw = document.getElementById('loginPassword').value;
    const err = document.getElementById('loginError');
    err.classList.add('hidden');
    // Ưu tiên Access khi chạy trên IIS (http/https)
    if (window.ServerAPI && ServerAPI.enabled) {
      try {
        const u = await ServerAPI.login(selId, pw);
        this.user = {
          id: String(u.username || selId),
          name: u.fullName || selId,
          role: u.positionCode || 'GDV',
          title: u.positionName || '',
          dept: u.departmentName || '',
          deptCode: u.departmentCode || '',
          specialty: '',
          maVTVL: '',
          coef: Number(u.coefficient) || 1,
          formType: u.formType || '02b',
          isAdmin: (u.username === 'sysadmin'),
          employeeId: u.employeeId,
          serverMode: true
        };
        try {
          localStorage.setItem('kb8_last_dept', this.user.deptCode || '__ALL__');
          localStorage.setItem('kb8_last_user', this.user.id);
        } catch (e) {}
        sessionStorage.setItem('kbn_user', JSON.stringify(this.user));
        this.showApp();
        return;
      } catch (e) {
        console.warn('Server login failed', e);
        err.textContent = 'Không đăng nhập được CSDL Access: ' + e.message + '. Kiểm tra tài khoản, kết nối IIS và CSDL.';
        err.classList.remove('hidden');
        return;
      }
    }
    const o = this.officers.find(x => x.id === selId);
    if (!o || o.password !== pw) {
      err.textContent = err.textContent && err.textContent.indexOf('Access') === 0
        ? err.textContent
        : 'Sai mật khẩu (local: 123456 / sysadmin: admin@kv8)';
      err.classList.remove('hidden');
      return;
    }
    err.classList.add('hidden');
    this.user = {
      id: o.id, name: o.name, role: o.role, title: o.title, dept: o.dept, deptCode: o.deptCode,
      specialty: o.specialty, maVTVL: o.maVTVL || '', coef: COEF[o.role] || 1, formType: FORM[o.role] || '02b',
      isAdmin: !!o.isAdmin, isTCHC: !!o.isTCHC, isAggregator: !!o.isAggregator,
      employeeId: o.employeeId || 0,
      serverMode: !!(window.ServerAPI && ServerAPI.enabled)
    };
    try {
      localStorage.setItem('kb8_last_dept', this.user.deptCode || '__ALL__');
      localStorage.setItem('kb8_last_user', this.user.id);
    } catch (e) {}
    sessionStorage.setItem('kbn_user', JSON.stringify(this.user));
    this.showApp();
  },
  quickLogin(id) {
    const o = this.officers.find(x => x.id === id);
    const deptSel = document.getElementById('loginDept');
    if (deptSel && o) {
      const targetDept = String(o.deptCode || o.dept || '__OTHER__');
      if (Array.from(deptSel.options).some(opt => opt.value === targetDept)) {
        deptSel.value = targetDept;
      } else {
        deptSel.value = '__ALL__';
      }
      this.populateLoginOfficers();
    }
    const sel = document.getElementById('loginOfficer');
    if (!sel) return;
    sel.value = id;
    this.previewOfficer();
    document.getElementById('loginPassword').value = o?.password || (id === 'sysadmin' ? 'admin@kv8' : '123456');
  },
  toggleSidebar() {
    const shell = document.getElementById('appShell');
    if (!shell) return;
    shell.classList.toggle('sidebar-collapsed');
    const on = shell.classList.contains('sidebar-collapsed');
    try { localStorage.setItem('kbn_sidebar_collapsed', on ? '1' : '0'); } catch (e) {}
    const btn = document.getElementById('btnSidebarToggle');
    if (btn) btn.title = on ? 'Mở menu' : 'Thu gọn menu';
  },
  restoreSidebarState() {
    try {
      if (localStorage.getItem('kbn_sidebar_collapsed') === '1') {
        document.getElementById('appShell')?.classList.add('sidebar-collapsed');
      }
    } catch (e) {}
  },
  async logout() { if (window.ServerAPI && ServerAPI.enabled) await ServerAPI.logout(); sessionStorage.removeItem('kbn_user'); this.user = null; this.showLogin(); },

  showApp() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appRoot').classList.remove('hidden');
    const hu = document.getElementById('hdrUser');
    const hr = document.getElementById('hdrRole');
    if (hu) hu.textContent = this.user.name;
    if (hr) hr.textContent = this.user.formType + ' · x' + this.user.coef;
    const sn = document.getElementById('sideName');
    const sr = document.getElementById('sideRole');
    const sa = document.getElementById('sideAv');
    if (sn) sn.textContent = this.user.name;
    if (sr) {
      const lvMap = { STAFF: 'Công chức', DEPT_LD: 'LĐ phòng', TCHC: 'TCHC · Tổng hợp', REGION_LD: 'LĐ khu vực', ADMIN: 'Quản trị' };
      sr.textContent = (lvMap[this.permLevel()] || '') + ' · ' + (this.user.title || this.user.role || '');
    }
    if (sa) sa.textContent = (this.user.name || '?').split(' ').map(w => w[0]).slice(-2).join('').toUpperCase();
    const chip = document.getElementById('chipMode');
    if (chip) {
      chip.textContent = this.user.serverMode ? 'Access' : 'Local';
      chip.className = 'chip ' + (this.user.serverMode ? 'ok' : 'warn');
    }
    this.restoreSidebarState();
    const ag = document.getElementById('navAdminGroup');
    if (ag) {
      ag.style.display = this.isSysAdmin() ? '' : 'none';
      // Menu con luôn thu gọn khi đăng nhập
      ag.classList.remove('open');
    }
    this.applyNavByRole();
    this.fillProfile();
    this.populateFilters();
    this.updatePeriodChip();
    this.switchTab('dashboard');
    this.loadMonthRows();
  },
  updatePeriodChip() {
    const el = document.getElementById('chipPeriod');
    if (el) el.textContent = 'Quý ' + this.quarter + ' / ' + this.year;
  },
  fillProfile() {
    document.getElementById('pfName').value = this.user.name;
    document.getElementById('pfRole').value = this.user.title + ' (' + this.user.role + ')';
    document.getElementById('pfDept').value = this.user.dept;
    document.getElementById('pfSpecialty').value = (this.user.specialty || '') + (this.user.maVTVL ? ' | VTVL: ' + this.user.maVTVL : '');
    this.syncPeriodSelectors();
  },
  /** Gán năm / quý / tháng = kỳ đang chọn (mặc định hiện tại) lên mọi select liên quan */
  syncPeriodSelectors() {
    const y = this.year, q = this.quarter, m = this.month;
    const pfY = document.getElementById('pfYear');
    if (pfY) {
      pfY.innerHTML = yearOptionsHtml(y);
      pfY.value = String(y);
    }
    const pfQ = document.getElementById('pfQuarter');
    if (pfQ) pfQ.value = String(q);
    const pfM = document.getElementById('pfMonth');
    if (pfM) {
      // đảm bảo 12 tháng
      if (pfM.options.length < 12) {
        pfM.innerHTML = Array.from({ length: 12 }, (_, i) => {
          const mm = i + 1;
          return `<option value="${mm}">${mm}</option>`;
        }).join('');
      }
      pfM.value = String(m);
    }
    const rptY = document.getElementById('rptYear');
    if (rptY) {
      rptY.innerHTML = yearOptionsHtml(y);
      rptY.value = String(y);
    }
    const rptQ = document.getElementById('rptQuarter');
    if (rptQ) rptQ.value = String(q);
    this.updatePeriodChip();
  },
  populateFilters() {
    const phongs = window.PHONG_SEED || [];
    const fp = document.getElementById('filterPhong');
    const fv = document.getElementById('filterVTVL');
    if (fp) {
      fp.innerHTML = '<option value="">— Tất cả phòng —</option>' +
        phongs.map(p => `<option value="${p.code}" ${p.code === this.user.deptCode ? 'selected' : ''}>${p.name}</option>`).join('');
      this.filterPhong = this.user.deptCode || '';
    }
    this.refreshVTVLFilter();
  },
  refreshVTVLFilter() {
    const fv = document.getElementById('filterVTVL');
    if (!fv) return;
    let list = this.vtvl.filter(v => v.khuVuc === 'KV8' || !v.khuVuc);
    if (this.filterPhong) list = list.filter(v => v.phong === this.filterPhong);
    fv.innerHTML = '<option value="">— Tất cả VTVL —</option>' +
      list.map(v => `<option value="${v.maVTVL}" ${v.maVTVL === this.user.maVTVL ? 'selected' : ''}>${v.maVTVL} — ${v.tenVTVL}</option>`).join('');
    this.filterVTVL = this.user.maVTVL || '';
    if (this.filterVTVL) fv.value = this.filterVTVL;
  },
  onFilterPhong() {
    this.filterPhong = document.getElementById('filterPhong').value;
    this.refreshVTVLFilter();
  },
  onFilterVTVL() {
    this.filterVTVL = document.getElementById('filterVTVL').value;
  },


  applyNavByRole() {
    const lv = this.permLevel();
    // Menu phê duyệt: chỉ TP, GĐ/PGD, Admin (không PTP, không NV)
    const isLeaderNav = lv === 'DEPT_LD' || lv === 'REGION_LD' || lv === 'ADMIN';
    document.querySelectorAll('#mainNav [data-roles]').forEach(el => {
      const roles = (el.getAttribute('data-roles') || 'ALL').split(',');
      let show = roles.includes('ALL') || roles.includes(lv);
      if (roles.includes('DEPT_LD') && lv === 'TCHC') show = true;
      if (el.classList.contains('nav-leader') || el.classList.contains('nav-sec-leader')) {
        show = isLeaderNav;
      }
      el.style.display = show ? '' : 'none';
    });
  },

  /** Trạng thái duyệt quý hiện tại của user (khóa sửa tháng trong quý) */
  quarterApprovalStatus(empId) {
    const id = empId || this.user.id;
    const key = id + '_' + this.year + '_Q' + this.quarter;
    return (this.getApprovals()[key] || {}).status || 'draft';
  },
  isQuarterLocked(empId) {
    const st = this.quarterApprovalStatus(empId);
    return ['submitted', 'dept_approved', 'region_approved', 'approved'].includes(st);
  },

  switchTab(name) {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    document.querySelectorAll('.nav-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
    const titles = {
      dashboard: ['1. Bảng điều khiển', 'Tổng quan theo phạm vi quyền (cá nhân / phòng / đơn vị)'],
      workflow: ['Quy trình & Tiến độ (NĐ 335)', 'Lưu đồ 5 bước, mốc thời gian, điều kiện xếp loại và checklist quý'],
      'quarter-plan': ['Kế hoạch Quý (Mẫu 01 / Mẫu 03)', 'Đăng ký nhiệm vụ đầu quý · Trọng tâm & NQ 57-NQ/TW'],
      monthly: ['2. Chấm điểm tháng (02a/02b)', 'Công việc cá nhân · Mẫu 02a/02b · chỉ sửa khi chưa trình duyệt'],
      'quarter-res': ['Kết quả Quý (Mẫu 02 / Mẫu 04)', 'Báo cáo tiến độ, sản phẩm đầu ra và giải trình chậm muộn'],
      history: ['2. Xem lại theo tháng / quý', 'Báo cáo đã chấm · khóa sửa sau khi trình lãnh đạo'],
      eval: ['2. Phiếu Mẫu 01 (100đ)', 'Tiêu chí chung (30đ) + Điểm nhiệm vụ (70đ) · gửi duyệt theo cấp'],
      approve: ['3. Duyệt & nhận xét', 'Lãnh đạo phòng / khu vực phê duyệt phiếu cấp dưới'],
      reports: ['4. Báo cáo 02a / 02b', 'Xem & xuất theo phòng · phân quyền NSD'],
      mau03: ['4. Tổng hợp & Trần 20% (NĐ 335)', 'Bảng tổng hợp đơn vị, xếp hạng & kiểm soát trần 20% Xuất sắc'],
      catalog: ['Danh mục vị trí việc làm', 'VTVL và công việc'],
      officers: ['Nhân sự', 'Danh sách công chức'],
      admin: ['Quản trị hệ thống', 'NSD, phân quyền'],
      'admin-depts': ['Quản trị phòng ban', 'Mã & tên phòng'],
      'admin-users': ['Quản trị người sử dụng', 'Tài khoản theo phòng'],
      'admin-tools': ['Công cụ & dữ liệu', 'Sao lưu · import · xuất']
    };
    const t = titles[name] || ['KPI', ''];
    const pt = document.getElementById('pageTitle');
    const ps = document.getElementById('pageSub');
    if (pt) pt.textContent = t[0];
    if (ps) ps.textContent = t[1];
    if (name === 'workflow' && window.KB8Workflow) KB8Workflow.renderWorkflow(this);
    if (name === 'quarter-plan' && window.KB8Workflow) KB8Workflow.renderQuarterPlan(this, true);
    if (name === 'quarter-res' && window.KB8Workflow) KB8Workflow.renderQuarterResults(this, true);
    if (name === 'history') this.renderHistory();
    if (name === 'dashboard') this.renderDashboard();
    if (name === 'officers') this.renderOfficers();
    if (name === 'eval') this.renderEval();
    if (name === 'catalog') this.renderCatalog();
    if (name === 'admin' || name === 'admin-depts') this.renderAdminDepts();
    if (name === 'admin-users') this.renderAdminUsersPage();
    if (name === 'admin-tools') this.renderAdminTools();
    if (String(name).startsWith('admin')) {
      document.getElementById('navAdminGroup')?.classList.remove('open');
    }
    if (name === 'mau03') this.renderMau03();
    if (name === 'approve') this.renderApprove();
    if (name === 'reports') this.initReportTab();
  },
  isLeader() { return this.user && this.user.coef > 1 && this.user.role !== 'ADMIN'; },

  /**
   * Phân quyền (theo yêu cầu):
   * - Nhân viên / Phó phòng (PTP): chỉ xem–sửa của mình; trình Trưởng phòng
   * - Trưởng phòng (TP): xem–duyệt nhân viên + PTP cùng phòng; phiếu TP trình Giám đốc
   * - Giám đốc (GD/PGD): duyệt sau TP (hoặc phiếu TP); có thể trả lại TP
   * - TCHC / QTHT(Admin): tổng hợp toàn đơn vị
   */
  permLevel() {
    if (!this.user) return 'STAFF';
    if (this.user.isAdmin || this.user.role === 'ADMIN') return 'ADMIN'; // QTHT
    if (['GD', 'PGD'].includes(this.user.role)) return 'REGION_LD';
    if (this.user.isTCHC || this.user.deptCode === 'PTCHC') return 'TCHC';
    // Chỉ Trưởng phòng = LĐ phòng có quyền duyệt (không gồm Phó phòng)
    if (this.user.role === 'TP') return 'DEPT_LD';
    return 'STAFF'; // GDV, CV, NLD, PTP, ...
  },
  /** Trưởng phòng (không gồm Phó phòng) */
  isDeptHead() {
    return !!(this.user && (this.user.role === 'TP' || this.isSysAdmin()));
  },
  canViewOfficer(o) {
    if (!this.user || !o) return false;
    if (o.id === this.user.id) return true;
    const lv = this.permLevel();
    // QTHT + TCHC: toàn đơn vị (tổng hợp)
    if (lv === 'ADMIN' || lv === 'TCHC') return true;
    // Giám đốc: xem để phê duyệt
    if (lv === 'REGION_LD') return true;
    // Trưởng phòng: chỉ phòng mình
    if (lv === 'DEPT_LD') return o.deptCode === this.user.deptCode;
    // Nhân viên / Phó phòng: chỉ chính mình
    return false;
  },
  /** Chỉ Trưởng phòng (TP) hoặc Admin được phê duyệt cấp phòng */
  canApproveDept() {
    return this.isDeptHead();
  },
  /**
   * Phiếu trình thẳng Giám đốc (bỏ qua TP): Trưởng phòng, GĐ, PGD
   * Phó phòng & nhân viên → trình Trưởng phòng
   */
  isLeadershipSubject(o) {
    if (!o) return false;
    return ['GD', 'PGD', 'TP'].includes(o.role);
  },
  /** TP duyệt NV / PTP cùng phòng khi status=submitted */
  canDeptApproveRecord(subjectOfficer, status) {
    if (!this.canApproveDept()) return false;
    if (!subjectOfficer) return false;
    if (subjectOfficer.id === this.user.id) return false;
    if (this.isLeadershipSubject(subjectOfficer)) return false; // phiếu TP/GĐ không do TP khác duyệt
    if (this.permLevel() !== 'ADMIN' && subjectOfficer.deptCode !== this.user.deptCode) return false;
    return status === 'submitted';
  },
  /**
   * GĐ duyệt:
   * - Sau khi TP duyệt (dept_approved) đối với NV/PTP
   * - Khi TP đã gửi (submitted) đối với phiếu của TP
   * Trả lại → region_returned (về phía TP / người lập)
   */
  canRegionApproveRecord(subjectOfficer, status) {
    if (!this.canApproveRegion()) return false;
    if (!subjectOfficer) return false;
    if (subjectOfficer.id === this.user.id && this.permLevel() !== 'ADMIN') return false;
    if (this.isLeadershipSubject(subjectOfficer)) {
      return status === 'submitted' || status === 'dept_approved';
    }
    return status === 'dept_approved';
  },
  canApproveRegion() {
    const lv = this.permLevel();
    return lv === 'REGION_LD' || lv === 'ADMIN';
  },
  /** Tổng hợp toàn đơn vị: chỉ TCHC và QTHT (Admin) */
  canAggregateUnit() {
    const lv = this.permLevel();
    return lv === 'TCHC' || lv === 'ADMIN';
  },
  visibleOfficers() {
    return this.officers.filter(o => o.role !== 'ADMIN' && this.canViewOfficer(o));
  },
  /** Workflow status hierarchy */
  statusLabel(st) {
    return ({
      empty: 'Chưa chấm', draft: 'Nháp', submitted: 'Đã gửi LĐ phòng',
      dept_approved: 'LĐ phòng đã duyệt', dept_returned: 'LĐ phòng trả lại',
      region_approved: 'LĐ khu vực đã duyệt', region_returned: 'LĐ KV trả lại',
      approved: 'Đã duyệt', rejected: 'Trả lại'
    })[st] || st;
  },
  isPrintReady(st) {
    return ['dept_approved', 'region_approved', 'approved'].includes(st);
  },


  workItemsFiltered() {
    let list = this.congviec.slice();
    if (this.filterVTVL) list = list.filter(c => c.maVTVL === this.filterVTVL);
    else if (this.filterPhong) {
      const codes = this.vtvl.filter(v => v.phong === this.filterPhong).map(v => v.maVTVL);
      list = list.filter(c => codes.includes(c.maVTVL));
    }
    return list;
  },

  /** Chế độ bắt buộc: dữ liệu điểm chỉ từ MS Access qua IIS (không dùng IndexedDB làm nguồn chính) */
  mustUseAccess() {
    return !!(window.ServerAPI && ServerAPI.enabled);
  },

  mapAccessScoreRow(r) {
    return {
      id: r.id,
      employeeId: this.user.id,
      year: Number(r.year || r.ScoreYear || this.year),
      month: Number(r.month || r.ScoreMonth || this.month),
      nhiemVu: r.nhiemVu || r.NhiemVu || '',
      congViec: r.congViec || r.CongViecChiTiet || '',
      sanPham: r.sanPham || r.SanPham || '',
      diemGoc: Number(r.diemGoc != null ? r.diemGoc : (r.DiemBoTieuChi != null ? r.DiemBoTieuChi : 0)),
      diemDong: Number(r.diemDong != null ? r.diemDong : (r.DiemDong != null ? r.DiemDong : 0)),
      hoanThanh: r.hoanThanh !== false,
      errors: Number(r.errors || 0),
      delays: Number(r.delays || 0),
      ketQuaLV: r.ketQuaLV != null ? Number(r.ketQuaLV) : 1,
      toChuc: r.toChuc != null ? Number(r.toChuc) : 1,
      doanKet: r.doanKet != null ? Number(r.doanKet) : 1,
      ghiChu: r.ghiChu || r.GhiChu || '',
      maVTVL: r.maVTVL || this.user.maVTVL || '',
      fromAccess: true
    };
  },

  async loadScoresFromAccess(year, month) {
    if (!this.mustUseAccess()) throw new Error('Phải mở app bằng http:// máy chủ IIS (không file://).');
    const rows = await ServerAPI.listScores(
      this.user.employeeId || '',
      year || this.year,
      month || this.month,
      this.user.id
    );
    return (rows || []).map(r => this.mapAccessScoreRow(r));
  },

  async loadMonthRows() {
    try {
      if (this.mustUseAccess()) {
        this.rows = await this.loadScoresFromAccess(this.year, this.month);
      } else {
        // Chỉ khi mở file:// mới fallback local (không khuyến nghị triển khai)
        const all = await DB.getAll('scores');
        this.rows = all.filter(s => s.employeeId === this.user.id && s.year === this.year && s.month === this.month);
      }
    } catch (e) {
      console.warn('loadMonthRows Access', e);
      this.rows = [];
      const bar = document.getElementById('monthLockBar');
      if (bar) {
        bar.className = 'alert alert-warn';
        bar.innerHTML = '<b>Không đọc được MS Access:</b> ' + esc(e.message || e) +
          ' — Kiểm tra máy <b>chủ</b>: ACE/ODBC 32-bit, pool 32-bit, test_conn.asp. Máy trạm chỉ cần trình duyệt.';
      }
    }
    if (!this.rows.length) {
      const items = this.workItemsFiltered().slice(0, 2);
      this.rows = items.length ? items.map(c => this.blankRow(c)) : [this.blankRow(null)];
    }
    this.renderMonthTable();
    this.updateMonthKPI();
    if (typeof this.updateMonthLockUI === 'function') this.updateMonthLockUI();
  },
  blankRow(c) {
    return {
      maCV: c?.maCV || '', maVTVL: c?.maVTVL || this.user.maVTVL || '',
      nhiemVu: c?.nhiemVu || '', congViec: c?.congViec || '', sanPham: c?.sanPham || '',
      diemGoc: c?.diemCham || 50, hoanThanh: true, errors: 0, delays: 0,
      ketQuaLV: 1, toChuc: 1, doanKet: 1, ghiChu: ''
    };
  },
  fmtNum(val) {
    const n = Math.round(((Number(val) || 0) + Number.EPSILON) * 100) / 100;
    if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
    return String(n).replace('.', ',');
  },
  fmtScore(val) {
    const n = Math.round(((Number(val) || 0) + Number.EPSILON) * 100) / 100;
    if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
    return n.toFixed(2).replace('.', ',');
  },
  fmtPct(ratio, withSign = true) {
    if (ratio == null || isNaN(ratio)) return '';
    const p = Math.round(((Number(ratio) || 0) * 100 + Number.EPSILON) * 100) / 100;
    const txt = Math.abs(p - Math.round(p)) < 1e-6 ? String(Math.round(p)) : p.toFixed(2).replace('.', ',');
    return withSign ? txt + '%' : txt;
  },
  calcRow(r, coefOverride, leaderOverride) {
    const leader = leaderOverride !== undefined ? !!leaderOverride : this.isLeader();
    const coef = leader ? (Number(coefOverride || this.user?.coef) || 1) : 1;
    const diemGoc = Number(r.diemGoc) || 0;
    const diemSau = diemGoc * coef;
    const ht = r.hoanThanh !== false;
    const sl = ht ? diemSau : 0;
    const kht = ht ? 0 : diemSau;
    const tyLeSL = diemSau ? sl / diemSau : 0;
    const errN = Math.max(0, Number(r.errors) || 0);
    const delN = Math.max(0, Number(r.delays) || 0);
    // Công thức chuẩn Excel: =IF(KHT>0, 0, MAX(0, Điểm - Số lần * 25% * Điểm))
    const clRemain = !ht ? 0 : Math.max(0, diemSau - errN * 0.25 * diemSau);
    const tyLeCL = diemSau ? clRemain / diemSau : 0;
    const tdRemain = !ht ? 0 : Math.max(0, diemSau - delN * 0.25 * diemSau);
    const tyLeTD = diemSau ? tdRemain / diemSau : 0;
    const lv = r.ketQuaLV != null ? Number(r.ketQuaLV) : 1;
    const tc = r.toChuc != null ? Number(r.toChuc) : 1;
    const dk = r.doanKet != null ? Number(r.doanKet) : 1;
    const diemDong = leader
      ? (tyLeSL + tyLeCL + tyLeTD + lv + tc + dk) / 6
      : (tyLeSL + tyLeCL + tyLeTD) / 3;
    return { diemGoc, diemSau, tyLeSL, tyLeCL, tyLeTD, diemDong, clRemain, tdRemain, sl, kht, lv, tc, dk };
  },
  calcMonthSummary(rows, coefOverride, leaderOverride) {
    const list = rows || [];
    const leader = leaderOverride !== undefined ? !!leaderOverride : this.isLeader();
    const coef = leader ? (Number(coefOverride || this.user?.coef) || 1) : 1;
    let sumGoc = 0, sumBase = 0, sumHT = 0, sumKHT = 0, sumErr = 0, sumCL = 0, sumDel = 0, sumTD = 0;
    let sumLV = 0, sumTC = 0, sumDK = 0;
    list.forEach(r => {
      const c = this.calcRow(r, coef, leader);
      sumGoc += c.diemGoc;
      sumBase += c.diemSau;
      sumHT += c.sl;
      sumKHT += c.kht;
      sumErr += Math.max(0, Number(r.errors) || 0);
      sumCL += c.clRemain;
      sumDel += Math.max(0, Number(r.delays) || 0);
      sumTD += c.tdRemain;
      sumLV += c.lv;
      sumTC += c.tc;
      sumDK += c.dk;
    });
    const pctSL = sumBase ? sumHT / sumBase : 0;
    const pctCL = sumBase ? sumCL / sumBase : 0;
    const pctTD = sumBase ? sumTD / sumBase : 0;
    const n = list.length || 1;
    const avgLV = list.length ? sumLV / n : 1;
    const avgTC = list.length ? sumTC / n : 1;
    const avgDK = list.length ? sumDK / n : 1;
    const monthRatio = list.length
      ? (leader ? (pctSL + pctCL + pctTD + avgLV + avgTC + avgDK) / 6 : (pctSL + pctCL + pctTD) / 3)
      : 0;
    return { sumGoc, sumBase, sumHT, sumKHT, sumErr, sumCL, sumDel, sumTD, pctSL, pctCL, pctTD, avgLV, avgTC, avgDK, monthRatio };
  },
  applyLeaderBatchCols() {
    if (!this.isLeader()) return;
    const lv = Math.max(0, Math.min(1, (parseFloat(document.getElementById('batchLV')?.value) || 0) / 100));
    const tc = Math.max(0, Math.min(1, (parseFloat(document.getElementById('batchTC')?.value) || 0) / 100));
    const dk = Math.max(0, Math.min(1, (parseFloat(document.getElementById('batchDK')?.value) || 0) / 100));
    this.rows.forEach(r => { r.ketQuaLV = lv; r.toChuc = tc; r.doanKet = dk; });
    this.renderMonthTable();
    this.updateMonthKPI();
    if (window.KB8Workflow) KB8Workflow.toast('Đã áp dụng cột (16), (17), (18) cho toàn bộ công việc tháng ' + this.month);
  },

  calcRowDelayPriority(row) {
    const text = ((row.nhiemVu || '') + ' ' + (row.congViec || '') + ' ' + (row.sanPham || '')).toLowerCase();
    let score = 0;
    if (/tổng hợp ý kiến|lấy ý kiến|xin ý kiến|góp ý|tham gia ý kiến/.test(text)) score += 1200;
    if (/soạn thảo|soạn văn bản|dự thảo|văn bản|công văn|tờ trình|quy chế|quy trình|tham mưu/.test(text)) score += 900;
    if (/phối hợp|đơn vị liên quan|thẩm định|rà soát|đối chiếu|báo cáo|kế hoạch|tổng hợp/.test(text)) score += 450;
    if (/trọng tâm|nq\s*57|nq57|an toàn|bảo mật|thanh toán|trực|kết nối/.test(text)) score -= 900;
    return score;
  },

  pickAutoDelayReason(row) {
    const parts = [];
    const text = ((row.nhiemVu || '') + ' ' + (row.congViec || '') + ' ' + (row.sanPham || '')).toLowerCase();
    const d = Math.max(0, Number(row.delays) || 0);
    const e = Math.max(0, Number(row.errors) || 0);
    if (row.hoanThanh === false) {
      return 'Chưa hoàn thành trong tháng do chuyển tiếp tiến độ sang tháng sau / chờ ý kiến chỉ đạo.';
    }
    if (d > 0) {
      if (/tổng hợp ý kiến|lấy ý kiến|xin ý kiến|góp ý|tham gia ý kiến/.test(text)) {
        parts.push(d > 1
          ? `Chậm tiến độ (${d} lần): Chờ tổng hợp ý kiến tham gia của các đơn vị liên quan gửi bổ sung.`
          : 'Chậm tiến độ: Chờ tổng hợp ý kiến tham gia của các đơn vị liên quan.');
      } else if (/soạn|dự thảo|văn bản|công văn|tờ trình|quy chế|quy trình|tham mưu/.test(text)) {
        parts.push(d > 1
          ? `Chậm tiến độ (${d} lần): Chờ rà soát, tiếp thu và chỉnh lý dự thảo văn bản từ các đơn vị phối hợp.`
          : 'Chậm tiến độ: Chờ rà soát, xin ý kiến chỉnh lý dự thảo văn bản từ đơn vị liên quan.');
      } else if (/báo cáo|thống kê|số liệu|tổng hợp/.test(text)) {
        parts.push('Chậm tiến độ: Chờ các đơn vị liên quan cung cấp, đối chiếu số liệu tổng hợp.');
      } else if (/phối hợp|bàn giao|tiếp nhận|hợp đồng|mua sắm/.test(text)) {
        parts.push('Chậm tiến độ: Phụ thuộc tiến độ phối hợp, cung cấp hồ sơ của đơn vị liên quan.');
      } else {
        parts.push('Chậm tiến độ: Phát sinh việc đột xuất và chờ tổng hợp thông tin từ đơn vị liên quan.');
      }
    }
    if (e > 0) {
      if (/soạn|dự thảo|văn bản|công văn|tờ trình/.test(text)) {
        parts.push(`Điều chỉnh chất lượng (${e} lần): Chỉnh sửa, hoàn thiện thể thức và nội dung văn bản theo ý kiến thẩm định.`);
      } else {
        parts.push(`Điều chỉnh chất lượng (${e} lần): Rà soát, hoàn thiện lại một số chi tiết/số liệu theo yêu cầu.`);
      }
    }
    return parts.join(' ');
  },

  solveMonthToTarget(rawRows, targetRatio, coef, leader, opts) {
    const o = opts || {};
    const rows = (rawRows || []).map(r => {
      const copy = { ...r };
      if (o.resetBase) {
        copy.hoanThanh = true;
        copy.errors = 0;
        copy.delays = 0;
        copy.ketQuaLV = 1;
        copy.toChuc = 1;
        copy.doanKet = 1;
        copy.ghiChu = '';
      }
      return copy;
    });
    if (!rows.length) return { rows, ratio: 0 };

    const ratioOf = () => this.calcMonthSummary(rows, coef, leader).monthRatio;
    const priorityOf = (r) => this.calcRowDelayPriority(r);

    // Phase 1: Prioritize delays (column Tiến độ -25%/lần) strictly by tier:
    // Tier A: prio >= 400 (tổng hợp ý kiến, soạn văn bản, báo cáo, phối hợp) up to cap 2,
    // Tier B: prio >= 0 (all non-trọng-tâm tasks) up to cap 3,
    // Tier C: all tasks up to cap 4 (only if non-trọng-tâm tasks couldn't reach target)
    const delayStages = [
      { minPrio: 400, maxCap: 2 },
      { minPrio: 0, maxCap: 4 },
      { minPrio: -1e9, maxCap: 4 }
    ];
    for (const stage of delayStages) {
      if (ratioOf() <= targetRatio + 1e-6) break;
      for (let cap = 1; cap <= stage.maxCap; cap++) {
        let guard = 0;
        while (ratioOf() > targetRatio + 1e-6 && guard++ < rows.length * 2) {
          const cur = ratioOf();
          const curDiff = Math.abs(cur - targetRatio);
          let bestIdx = -1;
          let bestScore = -1e9;
          rows.forEach((r, idx) => {
            if (r.hoanThanh === false || (Number(r.diemGoc) || 0) <= 0) return;
            const prio = priorityOf(r);
            if (prio < stage.minPrio) return;
            const d = Math.max(0, Number(r.delays) || 0);
            if (d >= cap) return;
            r.delays = d + 1;
            const next = ratioOf();
            r.delays = d;
            const nextDiff = Math.abs(next - targetRatio);
            if (next < targetRatio - 0.012 && nextDiff >= curDiff) return;
            const tier = prio >= 900 ? 4 : (prio >= 400 ? 3 : (prio >= 0 ? 2 : 1));
            const overshootPenalty = next < targetRatio ? Math.abs(next - targetRatio) * 12 : 0;
            const candidateScore = tier * 1000 - Math.abs(next - targetRatio) * 500 - overshootPenalty + prio * 0.05;
            if (nextDiff < curDiff + 1e-6 && candidateScore > bestScore) {
              bestScore = candidateScore;
              bestIdx = idx;
            }
          });
          if (bestIdx < 0) break;
          rows[bestIdx].delays = (Number(rows[bestIdx].delays) || 0) + 1;
        }
      }
    }

    // Phase 2: Errors (Chất lượng -25%/lần) if still above target and enabled (still avoid trọng tâm first)
    if (o.allowErr && ratioOf() > targetRatio + 0.002) {
      const errStages = [
        { minPrio: 0, maxCap: 2 },
        { minPrio: -1e9, maxCap: 3 }
      ];
      for (const stage of errStages) {
        if (ratioOf() <= targetRatio + 1e-6) break;
        for (let cap = 1; cap <= stage.maxCap; cap++) {
          let guard = 0;
          while (ratioOf() > targetRatio + 1e-6 && guard++ < rows.length * 2) {
            const cur = ratioOf();
            const curDiff = Math.abs(cur - targetRatio);
            let bestIdx = -1;
            let bestScore = -1e9;
            rows.forEach((r, idx) => {
              if (r.hoanThanh === false || (Number(r.diemGoc) || 0) <= 0) return;
              const prio = priorityOf(r);
              if (prio < stage.minPrio) return;
              const e = Math.max(0, Number(r.errors) || 0);
              if (e >= cap) return;
              r.errors = e + 1;
              const next = ratioOf();
              r.errors = e;
              const nextDiff = Math.abs(next - targetRatio);
              if (next < targetRatio - 0.012 && nextDiff >= curDiff) return;
              const tier = prio >= 900 ? 4 : (prio >= 400 ? 3 : (prio >= 0 ? 2 : 1));
              const candidateScore = tier * 1000 - nextDiff * 500 + prio * 0.05;
              if (nextDiff < curDiff + 1e-6 && candidateScore > bestScore) {
                bestScore = candidateScore;
                bestIdx = idx;
              }
            });
            if (bestIdx < 0) break;
            rows[bestIdx].errors = (Number(rows[bestIdx].errors) || 0) + 1;
          }
        }
      }
    }

    // Phase 3: Extreme low targets (< 60%) where delays/errors aren't enough -> mark lowest-priority row KHT
    if (ratioOf() > targetRatio + 0.015) {
      let guard = 0;
      while (ratioOf() > targetRatio + 0.008 && guard++ < rows.length) {
        const curDiff = Math.abs(ratioOf() - targetRatio);
        let bestIdx = -1;
        let bestScore = -1e9;
        rows.forEach((r, idx) => {
          if (r.hoanThanh === false || (Number(r.diemGoc) || 0) <= 0) return;
          r.hoanThanh = false;
          const nextDiff = Math.abs(ratioOf() - targetRatio);
          r.hoanThanh = true;
          const prio = priorityOf(r);
          const score = prio - nextDiff * 500;
          if (nextDiff < curDiff && score > bestScore) {
            bestScore = score;
            bestIdx = idx;
          }
        });
        if (bestIdx < 0) break;
        rows[bestIdx].hoanThanh = false;
      }
    }

    // Phase 4: For 02a (Leader), fine-tune integer % of cols (16), (17), (18) to hit target smoothly
    if (leader && o.allowLeader) {
      const cols = ['ketQuaLV', 'toChuc', 'doanKet'];
      let guard = 0;
      while (Math.abs(ratioOf() - targetRatio) > 0.0001 && guard++ < rows.length * 150) {
        const cur = ratioOf();
        const curDiff = Math.abs(cur - targetRatio);
        const dir = cur > targetRatio ? -1 : 1;
        let bestMove = null;
        let bestDiff = curDiff;
        for (let i = 0; i < rows.length; i++) {
          for (let c = 0; c < cols.length; c++) {
            const col = cols[c];
            const prevPct = Math.round((rows[i][col] != null ? rows[i][col] : 1) * 100);
            const nextPct = prevPct + dir;
            if (nextPct < 50 || nextPct > 100) continue;
            rows[i][col] = nextPct / 100;
            const d = Math.abs(ratioOf() - targetRatio);
            rows[i][col] = prevPct / 100;
            if (d < bestDiff - 1e-7) {
              bestDiff = d;
              bestMove = { i, col, val: nextPct / 100 };
            }
          }
        }
        if (!bestMove) break;
        rows[bestMove.i][bestMove.col] = bestMove.val;
      }
    }

    rows.forEach(r => {
      const autoNote = this.pickAutoDelayReason(r);
      if (autoNote) r.ghiChu = autoNote;
    });
    return { rows, ratio: ratioOf() };
  },

  solveQuarterToTarget(monthBuckets, targetRatio, coef, leader, opts) {
    const activeMonths = Object.keys(monthBuckets).map(Number).filter(m => (monthBuckets[m] || []).length > 0).sort((a, b) => a - b);
    const out = {};
    if (!activeMonths.length) return { byMonth: out, quarterAvg: 0 };

    // Sequential adaptive balancing across the quarter months so cumulative average matches targetRatio
    let sumSoFar = 0;
    activeMonths.forEach((m, idx) => {
      const remaining = activeMonths.length - idx;
      const desiredTotal = targetRatio * (idx + 1);
      const localTarget = Math.max(0, Math.min(1, desiredTotal - sumSoFar));
      const res = this.solveMonthToTarget(monthBuckets[m], localTarget, coef, leader, opts);
      out[m] = res.rows;
      sumSoFar += res.ratio;
    });

    const getQAvg = () => {
      const vals = activeMonths.map(m => this.calcMonthSummary(out[m], coef, leader).monthRatio);
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    };

    // Global fine-tuning across all rows in all active months
    let guard = 0;
    while (Math.abs(getQAvg() - targetRatio) > 0.00005 && guard++ < 160) {
      const curQ = getQAvg();
      const curErr = Math.abs(curQ - targetRatio);
      const needDrop = curQ > targetRatio;
      let bestMove = null;
      let bestCost = 1e9;

      activeMonths.forEach(m => {
        const list = out[m];
        list.forEach((r, idx) => {
          if (r.hoanThanh === false || (Number(r.diemGoc) || 0) <= 0) return;
          const prio = this.calcRowDelayPriority(r);
          // Try +1 / -1 delay
          const oldD = Math.max(0, Number(r.delays) || 0);
          const nextD = needDrop ? oldD + 1 : oldD - 1;
          if (nextD >= 0 && nextD <= 4) {
            r.delays = nextD;
            const err = Math.abs(getQAvg() - targetRatio);
            r.delays = oldD;
            if (err < curErr - 1e-7) {
              // When adding delay, prefer higher prio (tổng hợp ý kiến, soạn văn bản) and avoid prio < 0 (trọng tâm)
              // When removing delay, prefer lower prio first (remove from trọng tâm before high-prio tasks)
              const prioPenalty = needDrop
                ? (prio < 0 ? 0.05 : -Math.max(0, prio) * 1e-6)
                : (prio >= 0 ? 0.01 + prio * 1e-6 : -0.02);
              const cost = err + prioPenalty;
              if (cost < bestCost) {
                bestCost = cost;
                bestMove = { m, idx, field: 'delays', val: nextD };
              }
            }
          }
          // For 02a, also allow +-1% on leader cols
          if (leader && opts.allowLeader) {
            ['ketQuaLV', 'toChuc', 'doanKet'].forEach(col => {
              const oldP = Math.round((r[col] != null ? r[col] : 1) * 100);
              const nextP = needDrop ? oldP - 1 : oldP + 1;
              if (nextP >= 50 && nextP <= 100) {
                r[col] = nextP / 100;
                const err = Math.abs(getQAvg() - targetRatio);
                r[col] = oldP / 100;
                if (err < curErr - 1e-7) {
                  const cost = err + 0.0005;
                  if (cost < bestCost) {
                    bestCost = cost;
                    bestMove = { m, idx, field: col, val: nextP / 100 };
                  }
                }
              }
            });
          }
        });
      });

      if (!bestMove) break;
      out[bestMove.m][bestMove.idx][bestMove.field] = bestMove.val;
    }

    activeMonths.forEach(m => {
      out[m].forEach(r => {
        const note = this.pickAutoDelayReason(r);
        r.ghiChu = note || (opts.resetBase ? '' : (r.ghiChu || ''));
      });
    });

    return { byMonth: out, quarterAvg: getQAvg() };
  },

  async openAutoBalanceModal() {
    if (this.isQuarterLocked && this.isQuarterLocked()) {
      alert('Quý ' + this.quarter + '/' + this.year + ' đã trình lãnh đạo — không thể tự động cân đối.');
      return;
    }
    const leader = this.isLeader();
    const coef = Number(this.user?.coef) || 1;
    const months = this.monthsOfQuarter();
    const sub = document.getElementById('abModalSub');
    if (sub) {
      sub.textContent = `Quý ${this.quarter}/${this.year} (Tháng ${months.join(', ')}) · ${leader ? 'Mẫu 02a (×' + coef + ')' : 'Mẫu 02b'}`;
    }
    const lWrap = document.getElementById('abLeaderOptWrap');
    if (lWrap) lWrap.style.display = leader ? '' : 'none';
    const box = document.getElementById('abPreviewBox');
    if (box) box.innerHTML = '<p class="muted" style="margin:0">Nhập mức điểm bình quân mong muốn (VD: <b>90</b> hoặc <b>89,85</b>) rồi bấm <b>Tính phương án cân đối</b>.</p>';
    const btn = document.getElementById('btnApplyAutoBalance');
    if (btn) btn.disabled = true;
    this._abPlan = null;
    document.getElementById('autoBalanceModal')?.classList.add('show');
  },

  async runAutoBalancePreview() {
    const box = document.getElementById('abPreviewBox');
    const btn = document.getElementById('btnApplyAutoBalance');
    if (!box) return;
    const rawTarget = String(document.getElementById('abTargetPct')?.value || '90').replace(',', '.');
    const targetPct = Math.max(10, Math.min(100, parseFloat(rawTarget) || 90));
    const targetRatio = targetPct / 100;
    const scope = document.getElementById('abScope')?.value || 'quarter';
    const resetBase = !!document.getElementById('abResetBase')?.checked;
    const fillEmpty = !!document.getElementById('abFillEmpty')?.checked;
    const allowErr = !!document.getElementById('abAllowErr')?.checked;
    const allowLeader = !!document.getElementById('abAllowLeader')?.checked;
    const leader = this.isLeader();
    const coef = Number(this.user?.coef) || 1;

    box.innerHTML = '<p class="muted" style="margin:0">Đang tổng hợp công việc các tháng trong quý và tính phương án cân đối...</p>';
    if (btn) btn.disabled = true;

    const qMonths = this.monthsOfQuarter();
    const targetMonths = scope === 'month' ? [Number(this.month)] : qMonths;
    const allYear = await this.loadYearScores(this.user, this.year);
    const curRowsValid = (this.rows || []).filter(r => (r.nhiemVu || '').trim() || (r.congViec || '').trim());

    const buckets = {};
    targetMonths.forEach(m => {
      if (Number(m) === Number(this.month) && curRowsValid.length) {
        buckets[m] = curRowsValid.map(r => ({ ...r }));
      } else {
        const saved = allYear.filter(s => Number(s.month) === m && ((s.nhiemVu || '').trim() || (s.congViec || '').trim()));
        buckets[m] = saved.map(r => ({ ...r }));
      }
    });

    const fallbackTemplate = curRowsValid.length
      ? curRowsValid
      : (Object.values(buckets).find(arr => arr.length) || []);

    if (fillEmpty) {
      targetMonths.forEach(m => {
        if (!buckets[m].length && fallbackTemplate.length) {
          buckets[m] = fallbackTemplate.map(r => ({
            ...r,
            month: m,
            hoanThanh: true,
            errors: 0,
            delays: 0,
            ketQuaLV: 1,
            toChuc: 1,
            doanKet: 1,
            ghiChu: ''
          }));
        }
      });
    }

    const totalTasks = targetMonths.reduce((a, m) => a + buckets[m].length, 0);
    if (!totalTasks) {
      box.innerHTML = '<div class="alert alert-warn">Chưa có công việc nào trong tháng/quý để cân đối. Hãy chọn công việc từ Phụ lục II hoặc Import Excel trước.</div>';
      return;
    }

    const solved = this.solveQuarterToTarget(buckets, targetRatio, coef, leader, {
      resetBase,
      allowErr,
      allowLeader
    });

    const monthStats = targetMonths
      .filter(m => solved.byMonth[m] && solved.byMonth[m].length)
      .map(m => {
        const sum = this.calcMonthSummary(solved.byMonth[m], coef, leader);
        const adjusted = solved.byMonth[m].filter(r => r.delays > 0 || r.errors > 0 || r.hoanThanh === false);
        return { month: m, rows: solved.byMonth[m], ratio: sum.monthRatio, adjusted };
      });

    const achievedAvg = monthStats.length
      ? monthStats.reduce((a, b) => a + b.ratio, 0) / monthStats.length
      : 0;
    const diffPct = (achievedAvg - targetRatio) * 100;

    const adjustedItems = [];
    monthStats.forEach(ms => {
      ms.rows.forEach((r, idx) => {
        if (r.delays > 0 || r.errors > 0 || r.hoanThanh === false) {
          adjustedItems.push({ month: ms.month, idx, row: r });
        }
      });
    });

    this._abPlan = {
      scope,
      targetRatio,
      byMonth: solved.byMonth,
      monthStats,
      adjustedItems
    };

    box.innerHTML = `
      <div class="kb-ab-cards">
        <div class="kb-ab-card">
          <small>Mục tiêu mong muốn</small>
          <strong>${this.fmtPct(targetRatio)}</strong>
        </div>
        ${monthStats.map(ms => `
          <div class="kb-ab-card">
            <small>Tháng ${ms.month}/${this.year}</small>
            <strong>${this.fmtPct(ms.ratio)}</strong>
          </div>
        `).join('')}
        <div class="kb-ab-card is-target">
          <small>${scope === 'month' ? 'Kết quả tháng' : 'Bình quân Quý ' + this.quarter}</small>
          <strong>${this.fmtPct(achievedAvg)}</strong>
          <div class="muted" style="font-size:11px;margin-top:2px">Chênh lệch: ${diffPct >= 0 ? '+' : ''}${this.fmtScore(diffPct)}%</div>
        </div>
      </div>
      <div class="alert ${Math.abs(diffPct) <= 0.35 ? 'alert-ok' : ''}" style="margin-bottom:10px">
        ${adjustedItems.length
          ? `Đã tự động điều chỉnh <b>${adjustedItems.length}</b> lượt công việc (ưu tiên mục <i>tổng hợp ý kiến, soạn văn bản</i>) và tạo lý do chậm tiến độ. Bạn có thể sửa trực tiếp ghi chú bên dưới hoặc chỉnh lại từng dòng sau khi áp dụng.`
          : 'Không cần chấm trừ điểm — giữ nguyên 100% ở các tháng.'}
      </div>
      ${adjustedItems.length ? `
        <div class="table-wrap" style="max-height:260px;overflow:auto">
          <table class="data">
            <thead><tr>
              <th>Tháng</th><th>Công việc chi tiết</th><th class="text-center">Điểm BTC</th>
              <th class="text-center">Chậm (lần)</th><th class="text-center">Lỗi CL</th>
              <th>Ghi chú / Lý do tự động (có thể sửa)</th>
            </tr></thead>
            <tbody>
              ${adjustedItems.map((it, k) => `
                <tr>
                  <td class="text-center"><b>T${it.month}</b></td>
                  <td><div style="font-weight:600">${esc(it.row.congViec || it.row.nhiemVu)}</div><div class="muted" style="font-size:11px">${esc(it.row.nhiemVu || '')}</div></td>
                  <td class="text-center tabular-nums">${this.fmtNum(it.row.diemGoc)}</td>
                  <td class="text-center tabular-nums">${it.row.delays || 0}${it.row.hoanThanh === false ? ' (KHT)' : ''}</td>
                  <td class="text-center tabular-nums">${it.row.errors || 0}</td>
                  <td><input class="form-control ab-note-inp" data-ab-idx="${k}" value="${esc(it.row.ghiChu || '')}"></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    `;

    box.querySelectorAll('.ab-note-inp').forEach(inp => {
      inp.addEventListener('input', e => {
        const it = this._abPlan?.adjustedItems?.[+e.target.dataset.abIdx];
        if (it) it.row.ghiChu = e.target.value;
      });
    });
    if (btn) btn.disabled = false;
  },

  async applyAutoBalance() {
    const plan = this._abPlan;
    if (!plan) return;
    const months = Object.keys(plan.byMonth).map(Number).filter(m => (plan.byMonth[m] || []).length > 0).sort((a, b) => a - b);
    if (!months.length) return;

    const btn = document.getElementById('btnApplyAutoBalance');
    if (btn) btn.disabled = true;

    try {
      // If active month is among balanced months, update live editor rows
      if (plan.byMonth[this.month]) {
        this.rows = plan.byMonth[this.month].map(r => ({ ...r }));
      }

      // When balancing full quarter (or multiple months), persist all balanced months to Access/DB
      const needPersistAll = plan.scope === 'quarter' || months.length > 1;
      if (needPersistAll) {
        const coef = Number(this.user?.coef) || 1;
        const leader = this.isLeader();
        for (const m of months) {
          const list = plan.byMonth[m];
          if (this.mustUseAccess()) {
            await ServerAPI.clearMonth({
              employeeId: this.user.employeeId || 0,
              username: this.user.id,
              employeeCode: this.user.id,
              year: this.year,
              month: m
            });
            for (const r of list) {
              const c = this.calcRow(r, coef, leader);
              await ServerAPI.saveScore({
                employeeId: this.user.employeeId || 0,
                username: this.user.id,
                employeeCode: this.user.id,
                year: this.year,
                month: m,
                nhiemVu: r.nhiemVu || '',
                congViec: r.congViec || '',
                sanPham: r.sanPham || '',
                diemGoc: r.diemGoc || 0,
                heSoLanhDao: coef,
                diemDong: c.diemDong || 0,
                hoanThanh: r.hoanThanh !== false,
                errors: r.errors || 0,
                delays: r.delays || 0,
                ketQuaLV: r.ketQuaLV != null ? r.ketQuaLV : 1,
                toChuc: r.toChuc != null ? r.toChuc : 1,
                doanKet: r.doanKet != null ? r.doanKet : 1,
                ghiChu: r.ghiChu || ''
              });
            }
          }
          try {
            const allLocal = await DB.getAll('scores');
            for (const old of allLocal) {
              if (old.employeeId === this.user.id && Number(old.year) === Number(this.year) && Number(old.month) === m) {
                await DB.delete('scores', old.id);
              }
            }
            for (const r of list) {
              const c = this.calcRow(r, coef, leader);
              await DB.add('scores', {
                employeeId: this.user.id, year: this.year, month: m,
                nhiemVu: r.nhiemVu || '', congViec: r.congViec || '', sanPham: r.sanPham || '',
                diemGoc: r.diemGoc || 0, diemDong: c.diemDong || 0,
                hoanThanh: r.hoanThanh !== false, errors: r.errors || 0, delays: r.delays || 0,
                ketQuaLV: r.ketQuaLV != null ? r.ketQuaLV : 1,
                toChuc: r.toChuc != null ? r.toChuc : 1,
                doanKet: r.doanKet != null ? r.doanKet : 1,
                ghiChu: r.ghiChu || '', maVTVL: r.maVTVL || this.user.maVTVL || ''
              });
            }
          } catch (e) {}
        }
      }

      document.getElementById('autoBalanceModal')?.classList.remove('show');
      this.renderMonthTable();
      this.updateMonthKPI();
      if (window.KB8Workflow) {
        KB8Workflow.toast(
          needPersistAll
            ? `Đã cân đối & lưu điểm ${months.length} tháng Quý ${this.quarter}/${this.year}. Chọn từng tháng để xem lại và chỉnh sửa nếu cần.`
            : `Đã cân đối bảng điểm tháng ${this.month}. Kiểm tra lại rồi bấm Lưu tháng.`
        );
      }
    } catch (e) {
      alert('Lỗi khi áp dụng cân đối điểm: ' + (e.message || e));
    } finally {
      if (btn) btn.disabled = false;
    }
  },
  addRowToGroup(nvIndex) {
    const nv = this.rows[nvIndex]?.nhiemVu || '';
    const insertAt = (() => {
      let idx = nvIndex + 1;
      while (idx < this.rows.length && (this.rows[idx].nhiemVu || '') === nv) idx++;
      return idx;
    })();
    const fresh = this.blankRow(null);
    fresh.nhiemVu = nv;
    this.rows.splice(insertAt, 0, fresh);
    this.renderMonthTable();
    this.updateMonthKPI();
  },

  renderMonthTable() {
    const leader = this.isLeader();
    const coef = this.user.coef || 1;
    document.getElementById('mauLabel').textContent = leader
      ? `Mẫu số 02a – Lãnh đạo (Hệ số ×${coef})`
      : 'Mẫu số 02b – Công chức không giữ chức vụ lãnh đạo';
    const docStrip = document.getElementById('monthlyDocStrip');
    if (docStrip) {
      docStrip.innerHTML = `
        <span><strong>Biểu mẫu:</strong> ${leader ? 'Mẫu số 02a (19 cột)' : 'Mẫu số 02b (15 cột)'}</span>
        <span><strong>Họ và tên:</strong> ${esc(this.user.name || '')}</span>
        <span><strong>Chức vụ:</strong> ${esc(this.user.title || '')}${leader ? ` (×${coef})` : ''}</span>
        <span><strong>Đơn vị:</strong> ${esc(this.user.dept || '')}</span>
        <span><strong>Kỳ chấm:</strong> Tháng ${this.month}/${this.year} (Quý ${this.quarter})</span>`;
    }
    const batchBar = document.getElementById('leaderColStrip');
    if (batchBar) batchBar.classList.toggle('hidden', !leader);

    const thead = document.getElementById('monthThead');
    if (leader) {
      thead.innerHTML = `<tr>
        <th rowspan="2" style="width:46px">STT</th>
        <th rowspan="2" style="min-width:170px">Nhiệm vụ</th>
        <th rowspan="2" style="min-width:210px">Công việc chi tiết</th>
        <th rowspan="2" style="min-width:130px">Sản phẩm đầu ra</th>
        <th rowspan="2" style="width:80px">Điểm Bộ<br>tiêu chí</th>
        <th rowspan="2" style="width:80px">Điểm ×<br>HS (${coef})</th>
        <th colspan="3">Chấm điểm số lượng</th>
        <th colspan="3">Chấm điểm chất lượng (trừ 25%/lần)</th>
        <th colspan="3">Chấm điểm tiến độ (trừ 25%/lần)</th>
        <th rowspan="2" style="width:72px">KQ lĩnh vực<br>%</th>
        <th rowspan="2" style="width:72px">Tổ chức<br>%</th>
        <th rowspan="2" style="width:72px">Đoàn kết<br>%</th>
        <th rowspan="2" style="min-width:110px">Ghi chú</th>
        <th rowspan="2" style="width:42px"></th>
      </tr><tr>
        <th>HT</th><th>KHT</th><th>Điểm %</th>
        <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
        <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
      </tr><tr class="kb-col-num-row">
        <th>(1)</th><th>(2)</th><th>(3)</th><th>(4)</th><th>(5)</th><th>(6)=(5)×${coef}</th>
        <th>(7)</th><th>(8)=(6)-(7)</th><th>(9)=(7)/(6)</th>
        <th>(10)</th><th>(11)</th><th>(12)=(11)/(6)</th>
        <th>(13)</th><th>(14)</th><th>(15)=(14)/(6)</th>
        <th>(16)</th><th>(17)</th><th>(18)</th><th>(19)</th><th></th>
      </tr>`;
    } else {
      thead.innerHTML = `<tr>
        <th rowspan="2" style="width:46px">STT</th>
        <th rowspan="2" style="min-width:180px">Nhiệm vụ</th>
        <th rowspan="2" style="min-width:220px">Công việc chi tiết</th>
        <th rowspan="2" style="min-width:140px">Sản phẩm đầu ra</th>
        <th rowspan="2" style="width:86px">Điểm Bộ<br>tiêu chí</th>
        <th colspan="3">Chấm điểm số lượng</th>
        <th colspan="3">Chấm điểm chất lượng (trừ 25%/lần)</th>
        <th colspan="3">Chấm điểm tiến độ (trừ 25%/lần)</th>
        <th rowspan="2" style="min-width:120px">Ghi chú</th>
        <th rowspan="2" style="width:42px"></th>
      </tr><tr>
        <th>HT</th><th>KHT</th><th>Điểm %</th>
        <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
        <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
      </tr><tr class="kb-col-num-row">
        <th>(1)</th><th>(2)</th><th>(3)</th><th>(4)</th><th>(5)</th>
        <th>(6)</th><th>(7)=(5)-(6)</th><th>(8)=(6)/(5)</th>
        <th>(9)</th><th>(10)</th><th>(11)=(10)/(5)</th>
        <th>(12)</th><th>(13)</th><th>(14)=(13)/(5)</th><th>(15)</th><th></th>
      </tr>`;
    }

    // Group rows sequentially by Nhiệm vụ
    const groups = [];
    const groupMap = new Map();
    this.rows.forEach((r, i) => {
      const nvKey = (r.nhiemVu || '').trim() || '__EMPTY_' + i;
      if (!groupMap.has(nvKey)) {
        const g = { key: nvKey, title: r.nhiemVu || '', indices: [] };
        groupMap.set(nvKey, g);
        groups.push(g);
      }
      groupMap.get(nvKey).indices.push(i);
    });

    const body = document.getElementById('monthBody');
    const colSpan = leader ? 20 : 16;
    let html = '';
    groups.forEach((g, gIdx) => {
      const groupBtc = g.indices.reduce((s, idx) => s + (Number(this.rows[idx].diemGoc) || 0), 0);
      const firstIdx = g.indices[0];
      html += `<tr class="kb-nv-group" data-g="${firstIdx}">
        <td class="text-center tabular-nums">${gIdx + 1}</td>
        <td colspan="${colSpan - 1}">
          <div class="kb-nv-group-bar">
            <div class="kb-nv-group-title">
              <span style="white-space:nowrap;font-size:11px;color:#4a6078">Nhiệm vụ ${gIdx + 1}:</span>
              <input value="${esc(g.title)}" placeholder="Nhập tên nhiệm vụ..." data-nv-group="${esc(g.key)}" data-first="${firstIdx}">
            </div>
            <span class="kb-meta-inline tabular-nums">${g.indices.length} công việc · Tổng BTC: ${this.fmtNum(groupBtc)}đ</span>
            <button type="button" class="btn btn-sm" onclick="App.addRowToGroup(${firstIdx})">＋ Việc thuộc nhóm này</button>
          </div>
        </td>
      </tr>`;

      g.indices.forEach((i, subIdx) => {
        const r = this.rows[i];
        const c = this.calcRow(r);
        html += `<tr class="kb-task-child" data-i="${i}">
          <td class="text-center muted tabular-nums">${gIdx + 1}.${subIdx + 1}</td>
          <td><input value="${esc(r.nhiemVu)}" data-f="nhiemVu" placeholder="Nhiệm vụ"></td>
          <td><input value="${esc(r.congViec)}" data-f="congViec" placeholder="Công việc chi tiết"></td>
          <td><input value="${esc(r.sanPham)}" data-f="sanPham" placeholder="Sản phẩm đầu ra"></td>
          <td><input class="num" type="number" min="0" step="0.5" value="${r.diemGoc}" data-f="diemGoc"></td>
          ${leader ? `<td class="text-right fw-bold tabular-nums">${this.fmtNum(c.diemSau)}</td>` : ''}
          <td class="text-center"><input type="checkbox" data-f="hoanThanh" ${r.hoanThanh !== false ? 'checked' : ''} title="Hoàn thành"></td>
          <td class="text-right tabular-nums">${this.fmtNum(c.kht)}</td>
          <td class="text-center tabular-nums">${this.fmtPct(c.tyLeSL)}</td>
          <td><input class="num" type="number" min="0" value="${r.errors || 0}" data-f="errors"></td>
          <td class="text-right tabular-nums">${this.fmtNum(c.clRemain)}</td>
          <td class="text-center tabular-nums">${this.fmtPct(c.tyLeCL)}</td>
          <td><input class="num" type="number" min="0" value="${r.delays || 0}" data-f="delays"></td>
          <td class="text-right tabular-nums">${this.fmtNum(c.tdRemain)}</td>
          <td class="text-center tabular-nums">${this.fmtPct(c.tyLeTD)}</td>
          ${leader ? `
            <td><input class="num" type="number" min="0" max="100" step="1" value="${Math.round((r.ketQuaLV != null ? r.ketQuaLV : 1) * 100)}" data-f="ketQuaLV" data-pct="1"></td>
            <td><input class="num" type="number" min="0" max="100" step="1" value="${Math.round((r.toChuc != null ? r.toChuc : 1) * 100)}" data-f="toChuc" data-pct="1"></td>
            <td><input class="num" type="number" min="0" max="100" step="1" value="${Math.round((r.doanKet != null ? r.doanKet : 1) * 100)}" data-f="doanKet" data-pct="1"></td>
          ` : ''}
          <td><input value="${esc(r.ghiChu || '')}" data-f="ghiChu" placeholder="Ghi chú"></td>
          <td class="text-center"><button type="button" class="btn btn-sm btn-danger" data-del="${i}" title="Xóa dòng">✕</button></td>
        </tr>`;
      });
    });

    body.innerHTML = html || `<tr><td colspan="${colSpan}" class="text-center muted" style="padding:20px">Chưa có dòng công việc. Chọn từ Phụ lục II hoặc Import Excel (.xlsx).</td></tr>`;

    body.querySelectorAll('input[data-nv-group]').forEach(inp => {
      inp.addEventListener('change', e => {
        const firstIdx = +e.target.dataset.first;
        const oldVal = (this.rows[firstIdx]?.nhiemVu || '').trim();
        const newVal = e.target.value;
        this.rows.forEach((row, idx) => {
          if (oldVal ? ((row.nhiemVu || '').trim() === oldVal) : (idx === firstIdx)) {
            row.nhiemVu = newVal;
          }
        });
        this.renderMonthTable();
        this.updateMonthKPI();
      });
    });
    body.querySelectorAll('tr[data-i] input').forEach(inp => {
      inp.addEventListener('change', e => this.onCellChange(e));
    });
    body.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.rows.splice(+btn.dataset.del, 1);
        this.renderMonthTable();
        this.updateMonthKPI();
        this.updateMonthLockUI();
      });
    });
  },
  onCellChange(e) {
    const tr = e.target.closest('tr[data-i]'); if (!tr) return;
    const i = +tr.dataset.i, f = e.target.dataset.f; if (!f) return;
    let v;
    if (e.target.type === 'checkbox') v = e.target.checked;
    else if (e.target.dataset.pct) v = Math.max(0, Math.min(1, (parseFloat(e.target.value) || 0) / 100));
    else if (e.target.type === 'number') v = parseFloat(e.target.value) || 0;
    else v = e.target.value;
    this.rows[i][f] = v;
    this.renderMonthTable();
    this.updateMonthKPI();
  },
  updateMonthKPI() {
    const leader = this.isLeader();
    const sum = this.calcMonthSummary(this.rows, this.user?.coef, leader);
    const kpi = sum.monthRatio * 100;
    document.getElementById('kpiScore').textContent = this.fmtScore(kpi);
    document.getElementById('kpiRows').textContent = this.rows.length;
    document.getElementById('kpiSL').textContent = this.fmtPct(sum.pctSL);
    document.getElementById('kpiCL').textContent = this.fmtPct(sum.pctCL);
    document.getElementById('kpiTD').textContent = this.fmtPct(sum.pctTD);
    const chungEl = document.getElementById('chungScore');
    const chung = chungEl ? (Number(chungEl.value) || 100) : 100;
    const total = chung * 0.3 + kpi * 0.7;
    const rank = total >= 90 ? 'A · Xuất sắc' : total >= 70 ? 'B · Tốt' : total >= 50 ? 'C · Hoàn thành' : 'D · Không hoàn thành';
    const kt = document.getElementById('kpiTotal');
    const kr = document.getElementById('kpiRank');
    if (kt) kt.textContent = this.fmtScore(total);
    if (kr) kr.textContent = rank + ' (chung 30% + KPI 70%)';

    const tfoot = document.getElementById('monthTfoot');
    if (tfoot) {
      if (!this.rows.length) { tfoot.innerHTML = ''; return; }
      if (leader) {
        tfoot.innerHTML = `
          <tr class="kb-sum-row">
            <td></td><td colspan="3">Tổng điểm tháng ${this.month}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumGoc)}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumBase)}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumHT)}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumKHT)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.pctSL)}</td>
            <td class="text-center tabular-nums">${sum.sumErr}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumCL)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.pctCL)}</td>
            <td class="text-center tabular-nums">${sum.sumDel}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumTD)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.pctTD)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.avgLV)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.avgTC)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.avgDK)}</td>
            <td colspan="2"></td>
          </tr>
          <tr class="kb-res-row">
            <td></td><td colspan="3">Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${this.month} = (9+12+15+16+17+18)/6</td>
            <td colspan="16" class="text-center tabular-nums">${this.fmtPct(sum.monthRatio)}</td>
          </tr>`;
      } else {
        tfoot.innerHTML = `
          <tr class="kb-sum-row">
            <td></td><td colspan="3">Tổng điểm tháng ${this.month}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumGoc)}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumHT)}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumKHT)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.pctSL)}</td>
            <td class="text-center tabular-nums">${sum.sumErr}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumCL)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.pctCL)}</td>
            <td class="text-center tabular-nums">${sum.sumDel}</td>
            <td class="text-right tabular-nums">${this.fmtNum(sum.sumTD)}</td>
            <td class="text-center tabular-nums">${this.fmtPct(sum.pctTD)}</td>
            <td colspan="2"></td>
          </tr>
          <tr class="kb-res-row">
            <td></td><td colspan="3">Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${this.month} = (8+11+14)/3</td>
            <td colspan="12" class="text-center tabular-nums">${this.fmtPct(sum.monthRatio)}</td>
          </tr>`;
      }
    }
  },
  rankLabel(total) {
    if (total >= 90) return 'A';
    if (total >= 70) return 'B';
    if (total >= 50) return 'C';
    return 'D';
  },
  getActivePl2Catalog() {
    if (Array.isArray(this._customPl2Catalog) && this._customPl2Catalog.length) return this._customPl2Catalog;
    return window.PL2_CATALOG || [];
  },
  openPl2Picker() {
    const all = this.getActivePl2Catalog();
    this._pl2SelectedIds = new Set();
    const infoEl = document.getElementById('pl2CatalogInfo');
    if (infoEl) {
      infoEl.textContent = (this._customPl2Catalog && this._customPl2Catalog.length)
        ? `Nguồn: File Excel vừa import (${all.length} công việc)`
        : `Nguồn: Phụ lục II chuẩn QĐ 1253/QĐ-BTC (${all.length} công việc)`;
    }
    const secSel = document.getElementById('pl2SectionSel');
    if (secSel) {
      const seen = new Map();
      (window.PL2_SECTIONS || []).forEach(s => seen.set(s.phan, s.deptHint || ''));
      all.forEach(c => { if (c.phan && !seen.has(c.phan)) seen.set(c.phan, c.deptHint || ''); });
      let defaultSec = '';
      const deptCode = this.user?.deptCode || '';
      if (['GD', 'PGD'].includes(this.user?.role)) {
        for (const [k, hint] of seen.entries()) { if (hint === 'BGD') { defaultSec = k; break; } }
      } else if (deptCode) {
        for (const [k, hint] of seen.entries()) { if (hint === deptCode) { defaultSec = k; break; } }
      }
      secSel.innerHTML = '<option value="">— Tất cả các Phần / Đề mục —</option>' +
        Array.from(seen.keys()).map(phan => `<option value="${esc(phan)}" ${phan === defaultSec ? 'selected' : ''}>${esc(phan)}</option>`).join('');
    }
    const q = document.getElementById('pl2Q');
    if (q) q.value = '';
    this.onPl2SectionChange();
    this.updatePl2SelectedCount();
    document.getElementById('pl2Modal').classList.add('show');
  },
  onPl2SectionChange() {
    const all = this.getActivePl2Catalog();
    const sec = document.getElementById('pl2SectionSel')?.value || '';
    const sub = sec ? all.filter(c => c.phan === sec) : all;
    const taskSel = document.getElementById('pl2TaskSel');
    if (taskSel) {
      const tasks = [];
      const seen = new Set();
      sub.forEach(c => {
        const nv = c.nhiemVu || '';
        if (nv && !seen.has(nv)) { seen.add(nv); tasks.push(nv); }
      });
      taskSel.innerHTML = '<option value="">— Tất cả Nhiệm vụ (' + tasks.length + ') —</option>' +
        tasks.map(nv => `<option value="${esc(nv)}">${esc(nv.length > 90 ? nv.slice(0, 90) + '…' : nv)}</option>`).join('');
    }
    this.filterPl2();
  },
  filterPl2() {
    const all = this.getActivePl2Catalog();
    const sec = document.getElementById('pl2SectionSel')?.value || '';
    const task = document.getElementById('pl2TaskSel')?.value || '';
    const q = (document.getElementById('pl2Q')?.value || '').trim().toLowerCase();
    let list = all;
    if (sec) list = list.filter(c => c.phan === sec);
    if (task) list = list.filter(c => (c.nhiemVu || '') === task);
    if (q) {
      list = list.filter(c =>
        (c.congViec + ' ' + c.nhiemVu + ' ' + c.sanPham + ' ' + (c.phan || '')).toLowerCase().includes(q)
      );
    }
    const truncated = list.length > 250;
    this._pl2Hits = truncated ? list.slice(0, 250) : list;
    this.renderPl2List(this._pl2Hits, list.length);
  },
  updatePl2SelectedCount() {
    const el = document.getElementById('pl2SelectedCount');
    if (el) el.textContent = `Đã chọn: ${(this._pl2SelectedIds && this._pl2SelectedIds.size) || 0} công việc`;
  },
  togglePl2Item(id, checked) {
    if (!this._pl2SelectedIds) this._pl2SelectedIds = new Set();
    if (checked) this._pl2SelectedIds.add(id);
    else this._pl2SelectedIds.delete(id);
    this.updatePl2SelectedCount();
  },
  togglePl2Group(groupKey, checked) {
    if (!this._pl2SelectedIds) this._pl2SelectedIds = new Set();
    const hits = this._pl2Hits || [];
    hits.forEach(c => {
      if ((c.nhiemVu || '') === groupKey) {
        if (checked) this._pl2SelectedIds.add(c.id);
        else this._pl2SelectedIds.delete(c.id);
      }
    });
    this.renderPl2List(hits, hits.length);
    this.updatePl2SelectedCount();
  },
  toggleAllPl2Visible(checked) {
    if (!this._pl2SelectedIds) this._pl2SelectedIds = new Set();
    const hits = this._pl2Hits || [];
    hits.forEach(c => {
      if (checked) this._pl2SelectedIds.add(c.id);
      else this._pl2SelectedIds.delete(c.id);
    });
    this.renderPl2List(hits, hits.length);
    this.updatePl2SelectedCount();
  },
  renderPl2List(hits, totalMatches) {
    const box = document.getElementById('pl2List');
    if (!box) return;
    if (!hits.length) {
      box.innerHTML = '<p class="muted" style="padding:18px;text-align:center">Không tìm thấy công việc phù hợp. Hãy đổi Đề mục hoặc từ khóa.</p>';
      return;
    }
    const sel = this._pl2SelectedIds || new Set();
    const groups = [];
    const map = new Map();
    hits.forEach(c => {
      const k = c.nhiemVu || 'Công việc chuyên môn';
      if (!map.has(k)) {
        const g = { key: k, phan: c.phan || '', muc: c.muc || '', items: [] };
        map.set(k, g);
        groups.push(g);
      }
      map.get(k).items.push(c);
    });

    const notice = (totalMatches && totalMatches > hits.length)
      ? `<div class="alert" style="margin-bottom:8px">Đang hiển thị ${hits.length}/${totalMatches} công việc. Chọn Đề mục hoặc Nhiệm vụ phía trên để thu hẹp.</div>`
      : '';

    box.innerHTML = notice + groups.map((g, gi) => {
      const allChecked = g.items.every(x => sel.has(x.id));
      return `<div class="kb-pl2-group">
        <div class="kb-pl2-group-hd">
          <label>
            <input type="checkbox" ${allChecked ? 'checked' : ''} data-grp="${gi}">
            <span>${esc(g.key)}</span>
          </label>
          <span class="kb-meta-inline tabular-nums">${g.items.length} việc${g.muc ? ' · ' + esc(g.muc) : ''}</span>
        </div>
        <div class="kb-pl2-items">
          ${g.items.map(c => `
            <label class="kb-pl2-item">
              <input type="checkbox" value="${esc(c.id)}" ${sel.has(c.id) ? 'checked' : ''}>
              <div style="flex:1;min-width:0">
                <div><b>${esc(c.congViec)}</b></div>
                <div class="kb-pl2-item-meta">SP: ${esc(c.sanPham || '—')} · Nhóm ${c.phanNhom || 1} · Điểm chấm: <b class="tabular-nums">${c.diemCham}</b>${c.phan ? ' · ' + esc(c.phan) : ''}</div>
              </div>
            </label>
          `).join('')}
        </div>
      </div>`;
    }).join('');

    box.querySelectorAll('input[data-grp]').forEach(cb => {
      cb.addEventListener('change', e => {
        const g = groups[+e.target.dataset.grp];
        if (g) this.togglePl2Group(g.key, e.target.checked);
      });
    });
    box.querySelectorAll('.kb-pl2-item input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', e => this.togglePl2Item(e.target.value, e.target.checked));
    });
  },
  applyPl2Picker() {
    const sel = this._pl2SelectedIds || new Set();
    const all = this.getActivePl2Catalog();
    const chosen = all.filter(c => sel.has(c.id));
    if (!chosen.length) {
      alert('Vui lòng chọn ít nhất 1 công việc trong Phụ lục II.');
      return;
    }
    const isEmptyPlaceholder = this.rows.length === 1 && !this.rows[0].nhiemVu && !this.rows[0].congViec;
    if (isEmptyPlaceholder) this.rows = [];
    chosen.forEach(c => {
      this.rows.push(this.blankRow({
        maCV: c.id,
        maVTVL: this.user?.maVTVL || '',
        nhiemVu: c.nhiemVu,
        congViec: c.congViec,
        sanPham: c.sanPham,
        diemCham: c.diemCham
      }));
    });
    document.getElementById('pl2Modal').classList.remove('show');
    this.renderMonthTable();
    this.updateMonthKPI();
    if (window.KB8Workflow) KB8Workflow.toast(`Đã thêm ${chosen.length} công việc từ Phụ lục II vào tháng ${this.month}.`);
  },

  openXlsxImport() {
    this._xlsxImportCtx = null;
    const inp = document.getElementById('xlsxFileInput');
    if (inp) inp.value = '';
    const prev = document.getElementById('xlsxImportPreview');
    if (prev) prev.innerHTML = '<p class="muted">Chọn tệp .xlsx để xem trước nội dung và đề mục trước khi nạp.</p>';
    const btn = document.getElementById('btnApplyXlsxImport');
    if (btn) btn.disabled = true;
    document.getElementById('xlsxImportModal')?.classList.add('show');
  },
  renderXlsxMau02Preview() {
    const ctx = this._xlsxImportCtx;
    const prev = document.getElementById('xlsxImportPreview');
    if (!ctx || ctx.kind !== 'mau02' || !prev) return;
    const sheets = ctx.allSheets || [ctx.data];
    const sheetIdx = Number(ctx.sheetIdx || 0);
    const cur = sheets[sheetIdx] || ctx.data;
    ctx.data = cur;
    prev.innerHTML = `<div class="kb-import-summary">
      <div><strong>Nhận diện: Biểu chấm điểm Mẫu ${esc(cur.formType)}</strong> (Sheet: <code>${esc(cur.sheetName)}</code>${cur.coef > 1 ? ` · Hệ số ×${cur.coef}` : ''})</div>
      ${sheets.length > 1 ? `
        <div style="margin-top:8px">
          <label style="font-size:11.5px;font-weight:700;display:block;margin-bottom:4px">File có ${sheets.length} sheet chấm điểm — Chọn sheet muốn nạp:</label>
          <select id="xlsxSheetSel" class="form-control" onchange="App.onXlsxSheetSwitch(this.value)">
            ${sheets.map((sh, i) => `<option value="${i}" ${i === sheetIdx ? 'selected' : ''}>Mẫu ${esc(sh.formType)} — ${esc(sh.sheetName)} (${sh.months.reduce((a, b) => a + b.rows.length, 0)} dòng)</option>`).join('')}
          </select>
        </div>
      ` : ''}
      <div style="margin-top:8px">Tìm thấy <b>${cur.months.length}</b> phần chấm điểm theo tháng:</div>
      ${cur.months.map((b, idx) => `
        <label class="kb-import-block">
          <span><input type="radio" name="xlsxMonthBlock" value="${idx}" ${idx === 0 ? 'checked' : ''}> <b>${esc(b.label)}</b> — ${b.rows.length} dòng công việc</span>
          <span class="kb-meta-inline">Nạp vào Tháng ${b.monthNum || this.month}/${this.year}</span>
        </label>
      `).join('')}
      <div style="margin-top:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <label style="font-size:12px"><input type="radio" name="xlsxImportTarget" value="replace" checked> Thay thế dòng hiện tại</label>
        <label style="font-size:12px"><input type="radio" name="xlsxImportTarget" value="append"> Nối thêm vào danh sách hiện tại</label>
      </div>
    </div>`;
  },
  onXlsxSheetSwitch(idx) {
    if (!this._xlsxImportCtx || this._xlsxImportCtx.kind !== 'mau02') return;
    this._xlsxImportCtx.sheetIdx = Number(idx) || 0;
    this.renderXlsxMau02Preview();
  },
  async onXlsxFileSelected(input) {
    const file = input?.files?.[0];
    const prev = document.getElementById('xlsxImportPreview');
    const btn = document.getElementById('btnApplyXlsxImport');
    if (!file || !prev) return;
    prev.innerHTML = '<p class="muted">Đang đọc cấu trúc tệp Excel (.xlsx)...</p>';
    if (btn) btn.disabled = true;
    try {
      const buf = await file.arrayBuffer();
      const sheets = await KB8Excel.parseXlsxWorkbook(buf);
      const pl2 = KB8Excel.extractPl2FromSheets(sheets);
      const mau02 = KB8Excel.extractMau02FromSheets(sheets, {
        preferForm: this.isLeader() ? '02a' : '02b',
        fileName: file.name
      });

      if (mau02 && mau02.months.length) {
        const allSheets = (mau02.sheets && mau02.sheets.length) ? mau02.sheets : [mau02];
        const initIdx = Math.max(0, allSheets.findIndex(s => s.sheetName === mau02.sheetName));
        this._xlsxImportCtx = { kind: 'mau02', fileName: file.name, data: allSheets[initIdx], allSheets, sheetIdx: initIdx };
        this.renderXlsxMau02Preview();
        if (btn) btn.disabled = false;
        return;
      }

      if (pl2 && pl2.length) {
        const sections = Array.from(new Set(pl2.map(x => x.phan)));
        this._xlsxImportCtx = { kind: 'pl2', fileName: file.name, items: pl2, sections };
        prev.innerHTML = `<div class="kb-import-summary">
          <div><strong>Nhận diện: Phụ lục II — Danh mục tiêu chí đánh giá</strong></div>
          <div style="margin-top:6px">Đọc được <b>${pl2.length}</b> công việc chi tiết thuộc <b>${sections.length}</b> đề mục / phần.</div>
          <div style="margin-top:10px">
            <label style="display:block;font-size:12px;margin-bottom:6px"><input type="radio" name="xlsxPl2Mode" value="catalog" checked> Cập nhật làm danh mục Phụ lục II đang dùng &amp; mở bộ chọn theo Đề mục</label>
            <label style="display:block;font-size:12px"><input type="radio" name="xlsxPl2Mode" value="section"> Nạp toàn bộ công việc của 1 đề mục vào Tháng ${this.month}:</label>
            <select id="xlsxPl2SecPick" class="form-control" style="margin-top:6px">
              ${sections.map(s => `<option value="${esc(s)}">${esc(s)} (${pl2.filter(x => x.phan === s).length} việc)</option>`).join('')}
            </select>
          </div>
        </div>`;
        if (btn) btn.disabled = false;
        return;
      }

      prev.innerHTML = '<div class="alert alert-warn">Không nhận diện được cấu trúc Mẫu 02a/02b hoặc Phụ lục II trong file Excel này. Vui lòng kiểm tra tên cột tiêu đề chuẩn.</div>';
      this._xlsxImportCtx = null;
    } catch (e) {
      prev.innerHTML = `<div class="alert alert-warn">Lỗi đọc file .xlsx: ${esc(e.message || String(e))}</div>`;
      this._xlsxImportCtx = null;
    }
  },
  applyXlsxImport() {
    const ctx = this._xlsxImportCtx;
    if (!ctx) return;
    if (ctx.kind === 'mau02') {
      const idx = Number(document.querySelector('input[name="xlsxMonthBlock"]:checked')?.value || 0);
      const block = ctx.data.months[idx];
      if (!block) return;
      const replaceMode = document.querySelector('input[name="xlsxImportTarget"]:checked')?.value === 'replace';
      const mapped = block.rows.map(r => ({
        maCV: '',
        maVTVL: this.user?.maVTVL || '',
        nhiemVu: r.nhiemVu || '',
        congViec: r.congViec || '',
        sanPham: r.sanPham || '',
        diemGoc: Number(r.diemGoc || r.diemCham) || 0,
        hoanThanh: r.hoanThanh !== false,
        errors: Number(r.errors) || 0,
        delays: Number(r.delays) || 0,
        ketQuaLV: r.ketQuaLV != null ? r.ketQuaLV : 1,
        toChuc: r.toChuc != null ? r.toChuc : 1,
        doanKet: r.doanKet != null ? r.doanKet : 1,
        ghiChu: r.ghiChu || ''
      }));
      const isEmptyPlaceholder = this.rows.length === 1 && !this.rows[0].nhiemVu && !this.rows[0].congViec;
      if (replaceMode || isEmptyPlaceholder) this.rows = mapped;
      else this.rows = this.rows.concat(mapped);
      document.getElementById('xlsxImportModal')?.classList.remove('show');
      this.renderMonthTable();
      this.updateMonthKPI();
      if (window.KB8Workflow) KB8Workflow.toast(`Đã import ${mapped.length} dòng từ ${block.label} (${ctx.fileName}). Bấm Lưu tháng để ghi máy chủ.`);
      return;
    }

    if (ctx.kind === 'pl2') {
      const mode = document.querySelector('input[name="xlsxPl2Mode"]:checked')?.value || 'catalog';
      this._customPl2Catalog = ctx.items;
      document.getElementById('xlsxImportModal')?.classList.remove('show');
      if (mode === 'section') {
        const sec = document.getElementById('xlsxPl2SecPick')?.value || '';
        const chosen = ctx.items.filter(x => x.phan === sec);
        const isEmptyPlaceholder = this.rows.length === 1 && !this.rows[0].nhiemVu && !this.rows[0].congViec;
        if (isEmptyPlaceholder) this.rows = [];
        chosen.forEach(c => this.rows.push(this.blankRow({
          maCV: c.id, maVTVL: this.user?.maVTVL || '',
          nhiemVu: c.nhiemVu, congViec: c.congViec, sanPham: c.sanPham, diemCham: c.diemCham
        })));
        this.renderMonthTable();
        this.updateMonthKPI();
        if (window.KB8Workflow) KB8Workflow.toast(`Đã nạp ${chosen.length} công việc từ đề mục "${sec}".`);
      } else {
        this.openPl2Picker();
        if (window.KB8Workflow) KB8Workflow.toast(`Đã cập nhật ${ctx.items.length} công việc từ ${ctx.fileName} vào bộ chọn Phụ lục II.`);
      }
    }
  },
  async clonePrevMonth() {
    let m = this.month - 1, y = this.year;
    if (m < 1) { m = 12; y -= 1; }
    let prev = [];
    try {
      if (this.mustUseAccess()) prev = await this.loadScoresFromAccess(y, m);
    } catch (e) { console.warn(e); }
    if (!prev.length) {
      try {
        const all = await DB.getAll('scores');
        prev = all.filter(s => s.employeeId === this.user.id && s.year === y && s.month === m);
      } catch (e) {}
    }
    if (!prev.length) {
      alert('Không có dữ liệu tháng ' + m + '/' + y + ' để sao chép.');
      return;
    }
    if (!confirm('Sao chép ' + prev.length + ' dòng từ tháng ' + m + '/' + y + ' sang tháng ' + this.month + '/' + this.year + '?')) return;
    this.rows = prev.map(r => ({
      maCV: r.maCV || '', maVTVL: r.maVTVL || this.user.maVTVL || '',
      nhiemVu: r.nhiemVu || '', congViec: r.congViec || '', sanPham: r.sanPham || '',
      diemGoc: r.diemGoc || 0, hoanThanh: r.hoanThanh !== false,
      errors: 0, delays: 0, ketQuaLV: r.ketQuaLV || 1, toChuc: r.toChuc || 1, doanKet: r.doanKet || 1,
      ghiChu: ''
    }));
    this.renderMonthTable();
    this.updateMonthKPI();
  },

  addRow() {
    const items = this.workItemsFiltered();
    this.rows.push(this.blankRow(items[0] || null));
    this.renderMonthTable(); this.updateMonthKPI();
  },
  openWorkPicker() {
    const items = this.workItemsFiltered();
    document.getElementById('workPickerList').innerHTML = items.length ? items.map((c, i) =>
      `<label style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid #e2e8f0;cursor:pointer;font-size:12px">
        <input type="checkbox" value="${i}">
        <span><code>${c.maVTVL}</code> <b>${esc(c.congViec)}</b><br>
        <small class="muted">${esc(c.nhiemVu)} · ${esc(c.sanPham)} · điểm ${c.diemCham}</small></span>
      </label>`
    ).join('') : '<p class="muted">Không có công việc theo bộ lọc VTVL/phòng. Hãy import danh mục hoặc bỏ lọc.</p>';
    document.getElementById('workPickerModal').classList.add('show');
  },
  applyWorkPicker() {
    const items = this.workItemsFiltered();
    document.querySelectorAll('#workPickerList input:checked').forEach(cb => {
      this.rows.push(this.blankRow(items[+cb.value]));
    });
    document.getElementById('workPickerModal').classList.remove('show');
    this.renderMonthTable(); this.updateMonthKPI();
  },

  updateMonthLockUI() {
    let bar = document.getElementById('monthLockBar');
    const host = document.querySelector('#tab-monthly .panel-bd') || document.getElementById('tab-monthly');
    if (!host) return;
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'monthLockBar';
      host.insertBefore(bar, host.firstChild);
    }
    if (this.isQuarterLocked()) {
      const st = this.mau01StatusLabel ? this.mau01StatusLabel(this.quarterApprovalStatus()) : this.quarterApprovalStatus();
      bar.className = 'alert alert-warn';
      bar.innerHTML = '<b>Đã khóa chỉnh sửa:</b> Quý ' + this.quarter + '/' + this.year +
        ' đang ở trạng thái <b>' + (this.quarterApprovalStatus()) + '</b> (đã trình / đã duyệt). Chỉ xem — không lưu sửa.';
      document.querySelectorAll('#tab-monthly button.btn-primary, #tab-monthly button.btn-success, #tab-monthly .toolbar button').forEach(b => {
        if (/Lưu|Thêm|Gửi|Cân đối|Dòng/i.test(b.textContent || '')) b.disabled = true;
      });
    } else {
      bar.className = 'alert alert-ok';
      bar.innerHTML = 'Quý ' + this.quarter + '/' + this.year +
        ': <b>có thể chỉnh sửa</b> điểm tháng. Sau khi <b>Gửi LĐ phòng</b> (Mẫu 03), các tháng trong quý sẽ bị khóa.';
      document.querySelectorAll('#tab-monthly button').forEach(b => { b.disabled = false; });
    }
  },

  useAccess() {
    return !!(window.ServerAPI && ServerAPI.enabled);
  },
  async saveMonth() {
    if (this.isQuarterLocked && this.isQuarterLocked()) {
      alert('Quý ' + this.quarter + '/' + this.year + ' đã trình lãnh đạo.\nKhông thể sửa điểm các tháng trong quý.');
      return;
    }
    if (!this.rows.length) {
      alert('Chưa có dòng điểm để lưu.');
      return;
    }

    // Bắt buộc ghi MS Access trên máy chủ — máy trạm không cần Office/Access
    if (!this.mustUseAccess()) {
      alert('Phải mở app qua http:// máy chủ IIS.\nKhông dùng file:// — CSDL chỉ nằm trên server.');
      return;
    }

    let serverOk = 0, serverErr = '';
    try {
      await ServerAPI.clearMonth({
        employeeId: this.user.employeeId || 0,
        username: this.user.id,
        employeeCode: this.user.id,
        year: this.year,
        month: this.month
      });
      for (const r of this.rows) {
        const c = this.calcRow(r);
        const result = await ServerAPI.saveScore({
          employeeId: this.user.employeeId || 0,
          username: this.user.id,
          employeeCode: this.user.id,
          year: this.year,
          month: this.month,
          nhiemVu: r.nhiemVu || '',
          congViec: r.congViec || '',
          sanPham: r.sanPham || '',
          diemGoc: r.diemGoc || 0,
          heSoLanhDao: this.user.coef || 1,
          diemDong: c.diemDong || 0,
          hoanThanh: r.hoanThanh !== false,
          errors: r.errors || 0,
          delays: r.delays || 0,
          ketQuaLV: r.ketQuaLV != null ? r.ketQuaLV : 1,
          toChuc: r.toChuc != null ? r.toChuc : 1,
          doanKet: r.doanKet != null ? r.doanKet : 1,
          ghiChu: r.ghiChu || ''
        });
        serverOk++;
        if (result && result.employeeId) {
          this.user.employeeId = result.employeeId;
          this.user.serverMode = true;
          sessionStorage.setItem('kbn_user', JSON.stringify(this.user));
        }
      }
      // Đồng bộ bản sao vào IndexedDB để Dashboard/Báo cáo cục bộ luôn khớp
      try {
        const allLocal = await DB.getAll('scores');
        for (const old of allLocal) {
          if (old.employeeId === this.user.id && old.year === this.year && old.month === this.month) {
            await DB.delete('scores', old.id);
          }
        }
        for (const r of this.rows) {
          const c = this.calcRow(r);
          await DB.add('scores', {
            employeeId: this.user.id, year: this.year, month: this.month,
            nhiemVu: r.nhiemVu || '', congViec: r.congViec || '', sanPham: r.sanPham || '',
            diemGoc: r.diemGoc || 0, diemDong: c.diemDong || 0,
            hoanThanh: r.hoanThanh !== false, errors: r.errors || 0, delays: r.delays || 0,
            ketQuaLV: r.ketQuaLV != null ? r.ketQuaLV : 1,
            toChuc: r.toChuc != null ? r.toChuc : 1,
            doanKet: r.doanKet != null ? r.doanKet : 1,
            ghiChu: r.ghiChu || '', maVTVL: r.maVTVL || this.user.maVTVL || ''
          });
        }
      } catch (e) {}
    } catch (e) {
      serverErr = (e && e.message) ? e.message : String(e);
    }

    const chip = document.getElementById('chipMode') || document.getElementById('hdrMode');
    if (serverOk === this.rows.length) {
      if (chip) { chip.textContent = 'Access'; chip.className = 'chip ok'; }
      if (window.KB8Workflow) KB8Workflow.toast('✓ Đã lưu ' + serverOk + ' dòng tháng ' + this.month + '/' + this.year);
      else alert('✓ Đã lưu ' + serverOk + ' dòng tháng ' + this.month + '/' + this.year);
      await this.loadMonthRows();
      return;
    }

    if (chip) { chip.textContent = 'Access lỗi'; chip.className = 'chip warn'; }
    let hint = serverErr || 'không xác định';
    if (/Provider cannot be found|ACE|ODBC|Microsoft Access Driver/i.test(hint)) {
      hint += '\\n\\n→ Cài Access Database Engine 32-bit trên MÁY CHỦ IIS (không phải máy trạm).';
      hint += '\\n→ Application Pool: Enable 32-Bit Applications = True.';
      hint += '\\n→ Thử: ' + location.origin + location.pathname.replace(/[^/]*$/, '') + 'asp_api/test_conn.asp';
    } else if (/ASP_NOT_JSON|DOCTYPE|HTML|không phải JSON/i.test(hint)) {
      hint += '\\n\\n→ Bật Classic ASP. Thử: ' + (location.origin + (location.pathname.replace(/[^/]*$/, '') + 'asp_api/ping.asp'));
    }
    alert('✗ Chưa ghi được MS Access (' + serverOk + '/' + this.rows.length + ').\\n' + hint +
      '\\n\\nDữ liệu KHÔNG lưu local — chỉ lưu khi Access trên server thành công.');
  },

  async renderHistory() {
    let mine = [];
    try {
      if (this.mustUseAccess()) {
        const rows = await ServerAPI.listScores(this.user.employeeId || '', this.year, '', this.user.id);
        mine = (rows || []).map(r => this.mapAccessScoreRow(r));
        // list may be only one year filter - also try without year if empty
        if (!mine.length) {
          const allY = await ServerAPI.listScores(this.user.employeeId || '', '', '', this.user.id);
          mine = (allY || []).map(r => this.mapAccessScoreRow(r));
        }
      } else {
        const all = await DB.getAll('scores');
        mine = all.filter(s => s.employeeId === this.user.id);
      }
    } catch (e) {
      console.warn(e);
      mine = [];
    }
    mine = mine.sort((a, b) => (b.year - a.year) || (b.month - a.month) || ((b.id || 0) - (a.id || 0)));
    const hNote = document.getElementById('historyLockNote') || (() => {
      const w = document.querySelector('#tab-history .panel-bd');
      if (!w) return null;
      const d = document.createElement('div'); d.id = 'historyLockNote'; w.insertBefore(d, w.firstChild); return d;
    })();
    if (hNote) {
      hNote.className = this.isQuarterLocked() ? 'alert alert-warn' : 'alert alert-ok';
      hNote.innerHTML = this.isQuarterLocked()
        ? 'Quý hiện tại <b>đã trình/duyệt</b> — chỉ xem, không sửa điểm tháng trong quý.'
        : 'Có thể mở <b>Chấm điểm tháng</b> để sửa các tháng trong quý (chưa trình duyệt).';
    }
    document.getElementById('historyBody').innerHTML = mine.length ? mine.map((s, i) => `<tr>
      <td>${i + 1}</td><td><b>${s.month}/${s.year}</b></td><td><code>${esc(s.maVTVL || '')}</code></td>
      <td>${esc(s.congViec)}</td><td>${esc(s.sanPham)}</td>
      <td class="text-center">${s.diemGoc != null ? this.fmtNum(s.diemGoc) : ''}</td>
      <td class="text-center fw-bold">${s.diemDong != null ? this.fmtPct(s.diemDong) : ''}</td>
      <td class="muted">${s.savedAt ? new Date(s.savedAt).toLocaleString('vi-VN') : ''}</td>
    </tr>`).join('') : '<tr><td colspan="8" class="text-center muted">Chưa có dữ liệu</td></tr>';
  },

  /** Điểm năm: Access (server) trước, IndexedDB sau, cộng dòng đang mở trên màn hình */
  async loadYearScores(officer, year) {
    const o = officer || this.user;
    const y = Number(year || this.year);
    let mine = [];
    if (window.ServerAPI && ServerAPI.enabled) {
      try {
        let rows = await ServerAPI.listScores('', y, '', o.id);
        if (!rows.length && o.employeeId) {
          rows = await ServerAPI.listScores(o.employeeId, y, '', o.id);
        }
        mine = (rows || []).map(r => this.mapAccessScoreRow(r));
      } catch (e) { console.warn('listScores', e); }
    }
    if (!mine.length) {
      try {
        const all = await DB.getAll('scores');
        mine = all.filter(s => s.employeeId === o.id && Number(s.year) === y);
      } catch (e) {}
    }
    if (o.id === this.user.id && Number(this.year) === y && this.rows && this.rows.length) {
      const have = new Set(mine.map(s => (s.month + '|' + (s.congViec||'') + '|' + (s.nhiemVu||''))));
      this.rows.forEach(r => {
        const k = this.month + '|' + (r.congViec||'') + '|' + (r.nhiemVu||'');
        if (!have.has(k) && (r.congViec || r.nhiemVu || r.diemGoc)) {
          mine.push({ ...r, employeeId: o.id, year: y, month: this.month });
        }
      });
    }
    return mine;
  },

  /** Báo cáo đúng cột Mẫu 02a / 02b */
  async openReport() {
    const mine = await this.loadYearScores(this.user, this.year);
    if (!mine.length) { alert('Chưa có dữ liệu đã lưu cho năm ' + this.year + '.\nHãy Lưu tháng trước, hoặc chọn đúng năm đang chấm.'); return; }
    const leader = this.isLeader();
    const coef = Number(this.user?.coef) || 1;
    const mau = leader ? '02a' : '02b';
    const byMonth = {};
    mine.forEach(s => { (byMonth[s.month] = byMonth[s.month] || []).push(s); });
    let blocks = '';
    const monthAvgs = [];
    Object.keys(byMonth).sort((a, b) => a - b).forEach((m, idx) => {
      const rows = byMonth[m];
      const letter = String.fromCharCode(65 + idx);
      const sum = this.calcMonthSummary(rows, coef, leader);
      let lastNv = null;
      let nvIdx = 0;

      const trs = rows.map(s => {
        const nvName = (s.nhiemVu || '').trim() || 'Nhiệm vụ chuyên môn';
        const showNv = nvName !== lastNv;
        if (showNv) { nvIdx++; lastNv = nvName; }
        const c = this.calcRow(s, coef, leader);
        if (leader) {
          return `<tr>
            <td style="text-align:center">${showNv ? nvIdx : ''}</td>
            <td style="font-weight:${showNv ? 'bold' : 'normal'}">${showNv ? esc(nvName) : ''}</td>
            <td>${esc(s.congViec)}</td><td>${esc(s.sanPham)}</td>
            <td style="text-align:right">${this.fmtNum(c.diemGoc)}</td>
            <td style="text-align:right">${this.fmtNum(c.diemSau)}</td>
            <td style="text-align:right">${this.fmtNum(c.sl)}</td>
            <td style="text-align:right">${this.fmtNum(c.kht)}</td>
            <td style="text-align:center">${this.fmtPct(c.tyLeSL)}</td>
            <td style="text-align:center">${s.errors || 0}</td>
            <td style="text-align:right">${this.fmtNum(c.clRemain)}</td>
            <td style="text-align:center">${this.fmtPct(c.tyLeCL)}</td>
            <td style="text-align:center">${s.delays || 0}</td>
            <td style="text-align:right">${this.fmtNum(c.tdRemain)}</td>
            <td style="text-align:center">${this.fmtPct(c.tyLeTD)}</td>
            <td style="text-align:center">${this.fmtPct(c.lv)}</td>
            <td style="text-align:center">${this.fmtPct(c.tc)}</td>
            <td style="text-align:center">${this.fmtPct(c.dk)}</td>
            <td>${esc(s.ghiChu || '')}</td>
          </tr>`;
        }
        return `<tr>
          <td style="text-align:center">${showNv ? nvIdx : ''}</td>
          <td style="font-weight:${showNv ? 'bold' : 'normal'}">${showNv ? esc(nvName) : ''}</td>
          <td>${esc(s.congViec)}</td><td>${esc(s.sanPham)}</td>
          <td style="text-align:right">${this.fmtNum(c.diemGoc)}</td>
          <td style="text-align:right">${this.fmtNum(c.sl)}</td>
          <td style="text-align:right">${this.fmtNum(c.kht)}</td>
          <td style="text-align:center">${this.fmtPct(c.tyLeSL)}</td>
          <td style="text-align:center">${s.errors || 0}</td>
          <td style="text-align:right">${this.fmtNum(c.clRemain)}</td>
          <td style="text-align:center">${this.fmtPct(c.tyLeCL)}</td>
          <td style="text-align:center">${s.delays || 0}</td>
          <td style="text-align:right">${this.fmtNum(c.tdRemain)}</td>
          <td style="text-align:center">${this.fmtPct(c.tyLeTD)}</td>
          <td>${esc(s.ghiChu || '')}</td>
        </tr>`;
      }).join('');
      const avg = sum.monthRatio;
      monthAvgs.push(avg);
      if (leader) {
        blocks += `<h3 style="font-size:11.5pt;margin:14px 0 6px">${letter}. CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ TRONG THÁNG ${m}/${this.year}</h3>
        <table>
          <thead>
            <tr>
              <th rowspan="2">STT</th><th rowspan="2">Nhiệm vụ</th><th rowspan="2">Công việc chi tiết</th>
              <th rowspan="2">Sản phẩm đầu ra</th><th rowspan="2">Điểm theo Bộ tiêu chí</th>
              <th rowspan="2">Điểm × Hệ số (${coef})</th>
              <th colspan="3">Chấm điểm số lượng</th>
              <th colspan="3">Chất lượng (trừ 25%/lần)</th>
              <th colspan="3">Tiến độ (trừ 25%/lần)</th>
              <th rowspan="2">KQ lĩnh vực %</th><th rowspan="2">Tổ chức %</th>
              <th rowspan="2">Đoàn kết %</th><th rowspan="2">Ghi chú</th>
            </tr>
            <tr>
              <th>HT</th><th>KHT</th><th>Điểm %</th>
              <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
              <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
            </tr>
            <tr>
              <th>(1)</th><th>(2)</th><th>(3)</th><th>(4)</th><th>(5)</th><th>(6)</th>
              <th>(7)</th><th>(8)=(6)-(7)</th><th>(9)=(7)/(6)</th>
              <th>(10)</th><th>(11)</th><th>(12)=(11)/(6)</th>
              <th>(13)</th><th>(14)</th><th>(15)=(14)/(6)</th>
              <th>(16)</th><th>(17)</th><th>(18)</th><th>(19)</th>
            </tr>
          </thead>
          <tbody>${trs}
            <tr style="font-weight:bold;background:#f1f5f9">
              <td></td><td colspan="3">Tổng điểm tháng ${m}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumGoc)}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumBase)}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumHT)}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumKHT)}</td>
              <td style="text-align:center">${this.fmtPct(sum.pctSL)}</td>
              <td style="text-align:center">${sum.sumErr}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumCL)}</td>
              <td style="text-align:center">${this.fmtPct(sum.pctCL)}</td>
              <td style="text-align:center">${sum.sumDel}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumTD)}</td>
              <td style="text-align:center">${this.fmtPct(sum.pctTD)}</td>
              <td style="text-align:center">${this.fmtPct(sum.avgLV)}</td>
              <td style="text-align:center">${this.fmtPct(sum.avgTC)}</td>
              <td style="text-align:center">${this.fmtPct(sum.avgDK)}</td>
              <td></td>
            </tr>
            <tr style="font-weight:bold;background:#fef9e7">
              <td></td><td colspan="3">Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${m} = (9+12+15+16+17+18)/6</td>
              <td colspan="15" style="text-align:center">${this.fmtPct(avg)}</td>
            </tr>
          </tbody>
        </table>`;
      } else {
        blocks += `<h3 style="font-size:11.5pt;margin:14px 0 6px">${letter}. CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ TRONG THÁNG ${m}/${this.year}</h3>
        <table>
          <thead>
            <tr>
              <th rowspan="2">STT</th><th rowspan="2">Nhiệm vụ</th><th rowspan="2">Công việc chi tiết</th>
              <th rowspan="2">Sản phẩm đầu ra</th><th rowspan="2">Điểm theo Bộ tiêu chí</th>
              <th colspan="3">Chấm điểm số lượng</th>
              <th colspan="3">Chất lượng (trừ 25%/lần)</th>
              <th colspan="3">Tiến độ (trừ 25%/lần)</th>
              <th rowspan="2">Ghi chú</th>
            </tr>
            <tr>
              <th>HT</th><th>KHT</th><th>Điểm %</th>
              <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
              <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
            </tr>
            <tr>
              <th>(1)</th><th>(2)</th><th>(3)</th><th>(4)</th><th>(5)</th>
              <th>(6)</th><th>(7)=(5)-(6)</th><th>(8)=(6)/(5)</th>
              <th>(9)</th><th>(10)</th><th>(11)=(10)/(5)</th>
              <th>(12)</th><th>(13)</th><th>(14)=(13)/(5)</th><th>(15)</th>
            </tr>
          </thead>
          <tbody>${trs}
            <tr style="font-weight:bold;background:#f1f5f9">
              <td></td><td colspan="3">Tổng điểm tháng ${m}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumGoc)}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumHT)}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumKHT)}</td>
              <td style="text-align:center">${this.fmtPct(sum.pctSL)}</td>
              <td style="text-align:center">${sum.sumErr}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumCL)}</td>
              <td style="text-align:center">${this.fmtPct(sum.pctCL)}</td>
              <td style="text-align:center">${sum.sumDel}</td>
              <td style="text-align:right">${this.fmtNum(sum.sumTD)}</td>
              <td style="text-align:center">${this.fmtPct(sum.pctTD)}</td>
              <td></td>
            </tr>
            <tr style="font-weight:bold;background:#fef9e7">
              <td></td><td colspan="3">Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${m} = (8+11+14)/3</td>
              <td colspan="11" style="text-align:center">${this.fmtPct(avg)}</td>
            </tr>
          </tbody>
        </table>`;
      }
    });
    const quy = monthAvgs.length ? monthAvgs.reduce((a, b) => a + b, 0) / monthAvgs.length : 0;
    const hdrHtml = (window.KB8Excel && KB8Excel.officialHeaderHtml)
      ? KB8Excel.officialHeaderHtml({
          formCode: leader ? 'Mẫu số 02a: Dành cho công chức giữ chức vụ lãnh đạo' : 'Mẫu số 02b: Dành cho công chức không giữ chức vụ lãnh đạo',
          unitName: this.user.dept || 'ĐƠN VỊ',
          title: 'BIỂU CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ',
          subtitle: `Quý ${this.quarter} năm ${this.year}`,
        })
      : `<h1>BIỂU CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ</h1>`;
    const w = window.open('', '_blank', 'width=1280,height=800');
    if (!w) { alert('Trình duyệt đang chặn cửa sổ in.'); return; }
    w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8">
      <title>Mẫu ${mau} – ${esc(this.user.name)}</title>
      <style>
        @page{size:A4 landscape;margin:10mm}
        body{font-family:"Times New Roman",Times,serif;font-size:10.5pt;margin:12px;color:#000}
        table:not(.doc-tieu-ngu){width:100%;border-collapse:collapse;font-size:8.5pt;margin:6px 0}
        table:not(.doc-tieu-ngu) th,table:not(.doc-tieu-ngu) td{border:1px solid #000;padding:3px 4px;vertical-align:middle}
        table:not(.doc-tieu-ngu) th{background:#eee;font-weight:bold;text-align:center}
        .doc-tieu-ngu td{border:none !important}
        .sign{display:flex;justify-content:space-between;margin-top:24px;text-align:center;padding:0 36px}
        .no-print{margin-bottom:10px}
        @media print{.no-print{display:none}}
      </style></head><body>
      <div class="no-print"><button onclick="print()" style="padding:8px 16px;cursor:pointer">🖨️ In / Lưu PDF</button>
        <button onclick="close()" style="padding:8px 16px;cursor:pointer;margin-left:8px">Đóng</button></div>
      ${hdrHtml}
      <p style="margin:6px 0 10px">Họ và tên: <b>${esc(this.user.name)}</b> &nbsp;&nbsp; Chức vụ: <b>${esc(this.user.title)}</b>
        ${leader ? ` &nbsp;&nbsp; Hệ số: <b>×${coef}</b>` : ''}<br>
        Đơn vị: <b>${esc(this.user.dept)}</b> &nbsp;&nbsp; Mã VTVL: <b>${esc(this.user.maVTVL || '—')}</b></p>
      ${blocks}
      <h3 style="font-size:11.5pt;margin:14px 0 6px">D. CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ TRONG QUÝ ${this.quarter}/${this.year}</h3>
      <p>Điểm tiêu chí kết quả thực hiện nhiệm vụ Quý = Trung bình cộng điểm các tháng trong Quý
        = <b>${this.fmtPct(quy)}</b></p>
      <div class="sign">
        <div><b>XÁC NHẬN CỦA LÃNH ĐẠO ĐƠN VỊ</b><br><i>(Ký, ghi rõ họ tên)</i></div>
        <div>………, ngày … tháng … năm ${this.year}<br>
          <b>CÔNG CHỨC TỰ CHẤM ĐIỂM</b><br><i>(Ký, ghi rõ họ tên)</i><br><br><br>
          <b>${esc(this.user.name)}</b></div>
      </div>
      </body></html>`);
    w.document.close();
  },

  async getScoresForYear(year) {
    const targetYear = Number(year || this.year);
    const localAll = (await DB.getAll('scores')).filter(s => Number(s.year) === targetYear);
    if (!this.mustUseAccess() || !this.user) return localAll;
    try {
      const isStaff = this.permLevel() === 'STAFF';
      const serverRows = await ServerAPI.listScores(
        isStaff ? (this.user.employeeId || '') : '',
        targetYear,
        '',
        isStaff ? this.user.id : ''
      );
      const mapped = (serverRows || []).map(r => {
        const off = this.officers.find(o =>
          (r.username && o.id.toLowerCase() === String(r.username).toLowerCase()) ||
          (o.employeeId && Number(o.employeeId) === Number(r.employeeId))
        );
        const empId = off ? off.id : (r.username || String(r.employeeId));
        return {
          id: r.id,
          employeeId: empId,
          year: Number(r.year || targetYear),
          month: Number(r.month || 1),
          nhiemVu: r.nhiemVu || '',
          congViec: r.congViec || '',
          sanPham: r.sanPham || '',
          diemGoc: Number(r.diemGoc != null ? r.diemGoc : 0),
          diemDong: Number(r.diemDong != null ? r.diemDong : 0),
          hoanThanh: r.hoanThanh !== false,
          errors: Number(r.errors || 0),
          delays: Number(r.delays || 0),
          ketQuaLV: r.ketQuaLV != null ? Number(r.ketQuaLV) : 1,
          toChuc: r.toChuc != null ? Number(r.toChuc) : 1,
          doanKet: r.doanKet != null ? Number(r.doanKet) : 1,
          ghiChu: r.ghiChu || '',
          maVTVL: (off && off.maVTVL) || '',
          fromAccess: true
        };
      });
      const serverKeys = new Set(mapped.map(s => s.employeeId + '_' + s.month));
      return [
        ...mapped,
        ...localAll.filter(s => !serverKeys.has(s.employeeId + '_' + s.month))
      ];
    } catch (e) {
      console.warn('getScoresForYear server', e);
      return localAll;
    }
  },

  async renderLeaderOverview() {
    const lv = this.permLevel();
    const box = document.getElementById('dashLeader');
    if (!box) return;
    if (lv === 'STAFF') {
      box.innerHTML = '';
      return;
    }
    const all = await this.getScoresForYear(this.year);
    let officers = this.visibleOfficers();
    if (lv === 'DEPT_LD') {
      officers = officers.filter(o => o.deptCode === this.user.deptCode);
    }
    const year = this.year, quarter = this.quarter;
    const months = this.monthsOfQuarter();
    let rows = '';
    let nPending = 0;
    officers.forEach((o, i) => {
      const st = this.quarterApprovalStatus(o.id);
      if (st === 'submitted' || st === 'dept_approved') nPending++;
      const monthBits = months.map(m => {
        const has = all.some(s => s.employeeId === o.id && s.year === year && s.month === m);
        return has ? '✓' : '·';
      }).join(' ');
      rows += `<tr>
        <td class="text-center tabular-nums">${i+1}</td>
        <td><b>${esc(o.name)}</b></td>
        <td>${esc(o.dept||'')}</td>
        <td class="text-center tabular-nums">${monthBits}</td>
        <td>${this.mau01StatusLabel ? this.mau01StatusLabel(st) : st}</td>
      </tr>`;
    });
    const scope = lv === 'DEPT_LD' ? ('Phòng: ' + (this.user.dept || this.user.deptCode || ''))
      : (lv === 'TCHC' || lv === 'REGION_LD' || lv === 'ADMIN') ? 'Toàn đơn vị / khu vực' : '';
    box.innerHTML = `
      <div class="panel" style="margin-top:14px">
        <div class="panel-hd">
          <div><h3>Tổng quan ${esc(scope)}</h3>
            <p>Quý ${quarter}/${year} · ${officers.length} người · ${nPending} phiếu đang ở trạng thái chờ duyệt</p>
          </div>
          ${(this.canApproveDept()||this.canApproveRegion()) ? '<button class="btn btn-sm btn-amber" onclick="App.switchTab(\'approve\')">Vào phê duyệt</button>' : ''}
        </div>
        <div class="panel-bd">
          <div class="table-wrap"><table class="data">
            <thead><tr><th>STT</th><th>Họ tên</th><th>Phòng</th><th>Tháng Q (có điểm)</th><th>Trạng thái quý</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="5" class="muted text-center">Chưa có dữ liệu</td></tr>'}</tbody>
          </table></div>
        </div>
      </div>`;
  },

  async renderDashboard() {
    const yearScores = await this.getScoresForYear(this.year);
    const qMonths = this.monthsOfQuarter();
    const firstName = (this.user.name || '').split(' ').slice(-1)[0] || this.user.name;

    // Per-officer weighted averages in quarter
    const officerMap = new Map();
    this.officers.forEach(o => officerMap.set(o.id, o));
    const empMonthRows = {};
    yearScores.forEach(s => {
      const k = s.employeeId + '|' + s.month;
      (empMonthRows[k] = empMonthRows[k] || []).push(s);
    });

    const officerRows = this.officers.filter(o => o.role !== 'ADMIN').map(o => {
      const oCoef = COEF[o.role] || 1;
      const oLeader = (o.formType === '02a') || (oCoef > 1 && o.role !== 'ADMIN');
      const mRatios = [];
      qMonths.forEach(m => {
        const rs = empMonthRows[o.id + '|' + m];
        if (rs && rs.length) mRatios.push(this.calcMonthSummary(rs, oCoef, oLeader).monthRatio);
      });
      const avg = mRatios.length ? mRatios.reduce((a, b) => a + b, 0) / mRatios.length : null;
      return { id: o.id, name: o.name, dept: o.dept || o.deptCode || '', avg, monthsDone: mRatios.length, totalM: 3 };
    });
    const scored = officerRows.filter(r => r.avg != null);
    const avgAll = scored.length ? scored.reduce((a, r) => a + r.avg, 0) / scored.length : 0;
    const pending = officerRows.filter(r => r.monthsDone < 3).length;
    const submitted = Object.values(this.getApprovals()).filter(a => a.status === 'submitted').length;

    // Monthly bars for whole unit (weighted per officer-month, then averaged across officers)
    const monthAvgs = {};
    for (let m = 1; m <= 12; m++) {
      const ratios = [];
      Object.keys(empMonthRows).forEach(k => {
        const parts = k.split('|');
        if (Number(parts[1]) !== m) return;
        const o = officerMap.get(parts[0]) || { role: 'CV' };
        const oCoef = COEF[o.role] || 1;
        const oLeader = (o.formType === '02a') || (oCoef > 1 && o.role !== 'ADMIN');
        ratios.push(this.calcMonthSummary(empMonthRows[k], oCoef, oLeader).monthRatio);
      });
      monthAvgs[m] = ratios.length ? ratios.reduce((x, y) => x + y, 0) / ratios.length : null;
    }

    const hero = document.getElementById('dashHero');
    if (hero) {
      const pct = Math.round(avgAll * 10000) / 100;
      hero.innerHTML = `<div class="dash-hero">
        <div style="position:relative;z-index:1;flex:1;min-width:240px">
          <span class="pill">Quý ${this.quarter} / ${this.year}</span>
          <span class="pill amber">${this.user.serverMode ? 'MS Access' : 'Chế độ local'}</span>
          <div class="hello">Xin chào, ${esc(firstName)}</div>
          <div class="desc">KBNN khu vực VIII — <b>${scored.length}/${officerRows.length}</b> công chức đã có dữ liệu chấm trong quý.
            ${pending ? pending + ' người chưa đủ 3 tháng.' : 'Tiến độ quý đang tốt.'}</div>
          <div class="actions">
            <button class="btn btn-amber" onclick="App.switchTab('monthly')">📋 Chấm điểm tháng ${this.month}</button>
            <button class="btn" style="background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.25);color:#fff" onclick="App.exportExcel()">Xuất mẫu 02a / 02b</button>
            <button class="btn" style="background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.25);color:#fff" onclick="App.switchTab('mau03')">Mẫu 03 · Duyệt</button>
          </div>
        </div>
        <div class="ring" style="--p:${Math.min(100, pct)}%">
          <div class="ring-inner"><strong>${this.fmtScore(pct)}</strong><span>Điểm BQ</span></div>
        </div>
      </div>`;
    }

    const cards = document.getElementById('dashCards');
    if (cards) {
      cards.innerHTML = `
        <div class="kpi-card score"><div class="kpi-card-label">Điểm bình quân quý</div>
          <div class="kpi-card-value">${this.fmtScore(avgAll * 100)}</div>
          <div class="kpi-card-sub">/ 100 · ${scored.length} phiếu có điểm</div></div>
        <div class="kpi-card"><div class="kpi-card-label">Đã chấm trong quý</div>
          <div class="kpi-card-value">${scored.length}<span style="font-size:14px;font-weight:600;color:#64748b"> / ${officerRows.length}</span></div>
          <div class="kpi-card-sub">${officerRows.length ? Math.round(scored.length / officerRows.length * 100) : 0}% kế hoạch</div></div>
        <div class="kpi-card rating"><div class="kpi-card-label">Phiếu chờ duyệt</div>
          <div class="kpi-card-value">${submitted}</div>
          <div class="kpi-card-sub">Trạng thái submitted · Mẫu 03</div></div>
        <div class="kpi-card ok"><div class="kpi-card-label">VTVL đang dùng</div>
          <div class="kpi-card-value">${this.vtvl.length}</div>
          <div class="kpi-card-sub">${this.congviec.length} công việc trong danh mục</div></div>`;
    }

    const bars = document.getElementById('dashBars');
    if (bars) {
      const maxH = 140;
      bars.innerHTML = [1,2,3,4,5,6,7,8,9,10,11,12].map(m => {
        const v = monthAvgs[m];
        const h = v == null ? 8 : Math.max(8, Math.round(v * maxH));
        const inQ = qMonths.includes(m);
        return `<div class="bar ${inQ ? '' : 'muted'}" style="height:${h}px" title="Tháng ${m}: ${v==null?'—':this.fmtScore(v*100)}"><span>T${m}</span></div>`;
      }).join('');
    }

    const prog = document.getElementById('dashProgress');
    if (prog) {
      const list = officerRows.slice().sort((a, b) => (b.avg || 0) - (a.avg || 0)).slice(0, 8);
      prog.innerHTML = list.length ? list.map(r => {
        const pct = r.avg == null ? 0 : Math.round(r.avg * 10000) / 100;
        const w = r.avg == null ? 0 : Math.min(100, pct);
        const ok = r.monthsDone >= 3;
        return `<div class="progress-row">
          <div class="name">${esc(r.name)}</div>
          <div class="meta">${r.avg == null ? '—' : this.fmtScore(pct)} · ${r.monthsDone}/${r.totalM}</div>
          <div class="progress-bar"><i class="${ok ? 'ok' : ''}" style="width:${w}%"></i></div>
        </div>`;
      }).join('') : '<p class="muted">Chưa có dữ liệu chấm điểm.</p>';
    }

    const rank = document.getElementById('dashRank');
    if (rank) {
      const top = scored.slice().sort((a, b) => b.avg - a.avg).slice(0, 6);
      rank.innerHTML = top.length ? top.map((r, i) => {
        const pct = r.avg * 100;
        return `<li>
          <div class="num ${i === 0 ? 'top' : ''}">${i + 1}</div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;font-size:12.5px">${esc(r.name)}</div>
            <div class="bar-mini" style="margin-top:4px"><i style="width:${Math.min(100, pct)}%"></i></div>
          </div>
          <strong style="color:#0c2340">${this.fmtScore(pct)}</strong>
        </li>`;
      }).join('') : '<li class="muted">Chưa có xếp hạng</li>';
    }

    const note = document.getElementById('dashQuickNote');
    if (note) note.innerHTML = `Quý <b>${this.quarter}/${this.year}</b> · BQ đơn vị <b>${this.fmtScore(avgAll * 100)}</b> · Chờ duyệt <b>${submitted}</b> · VTVL <b>${this.vtvl.length}</b>.`;
  },
  /** Tháng thuộc quý hiện tại */
  monthsOfQuarter() {
    const q = this.quarter;
    return [(q - 1) * 3 + 1, (q - 1) * 3 + 2, (q - 1) * 3 + 3];
  },
  /** Tỷ lệ điểm weighted theo từng tháng trong quý (0–1) */
  async monthAveragesInQuarter() {
    let mine = [];
    if (this.mustUseAccess()) {
      try {
        const serverRows = await ServerAPI.listScores(this.user.employeeId || '', this.year, '', this.user.id);
        mine = (serverRows || []).map(r => this.mapAccessScoreRow(r));
      } catch (e) {
        console.warn('monthAveragesInQuarter server', e);
      }
    }
    if (!mine.length) {
      const all = await DB.getAll('scores');
      mine = all.filter(s => s.employeeId === this.user.id && s.year === this.year);
    }
    const months = this.monthsOfQuarter();
    const coef = Number(this.user?.coef) || 1;
    const leader = this.isLeader();
    const result = {};
    months.forEach(m => {
      const rows = mine.filter(s => Number(s.month) === m);
      result[m] = rows.length ? this.calcMonthSummary(rows, coef, leader).monthRatio : null;
    });
    return result;
  },

  /** Key local Mẫu 01 */
  mau01Key(empId, year, quarter) {
    return (empId || this.user?.id) + '_M01_' + (year || this.year) + '_Q' + (quarter || this.quarter);
  },
  getMau01Store() {
    try { return JSON.parse(localStorage.getItem('kbn_mau01') || '{}'); } catch (e) { return {}; }
  },
  async loadMau01Record(empId) {
    const id = empId || this.user.id;
    const key = this.mau01Key(id, this.year, this.quarter);
    let rec = null;
    if (window.ServerAPI && ServerAPI.enabled) {
      try {
        const targetOfficer = this.officers.find(o => o.id === id);
        const empNum = (id === this.user.id ? this.user.employeeId : targetOfficer?.employeeId) || 0;
        if (empNum) {
          const row = await ServerAPI.getEval(empNum, this.year, this.quarter);
          if (row) {
            rec = {
              id: key, employeeId: id, year: this.year, quarter: this.quarter,
              chung: row.chung || null, diemChung: row.diemTieuChiChung, diemTB: row.diemTB3Thang,
              diemNV: row.diemKetQuaNV, tong: row.tongDiem, xepLoai: row.xepLoai,
              uu: row.uuDiem, han: row.hanChe, yKien: row.yKienLanhDao,
              status: row.status || 'draft', savedAt: row.updatedAt || new Date().toISOString()
            };
          }
        }
      } catch (e) { console.warn('load mau01 access', e); }
    }
    if (!rec) {
      try {
        const all = await DB.getAll('evaluations');
        rec = all.find(r => r.id === key) || null;
      } catch (e) {}
    }
    if (!rec) {
      const store = this.getMau01Store();
      rec = store[key] || null;
    }
    return rec;
  },
  async saveMau01Record(rec) {
    const key = rec.id || this.mau01Key(rec.employeeId, rec.year, rec.quarter);
    rec.id = key;
    rec.savedAt = new Date().toISOString();
    try { await DB.put('evaluations', rec); } catch (e) { console.warn(e); }
    const store = this.getMau01Store();
    store[key] = rec;
    localStorage.setItem('kbn_mau01', JSON.stringify(store));
    if (window.ServerAPI && ServerAPI.enabled) {
      try {
        const targetOfficer = this.officers.find(o => o.id === rec.employeeId);
        const empNum = (rec.employeeId === this.user.id ? this.user.employeeId : targetOfficer?.employeeId) || 0;
        await ServerAPI.saveEval({
          employeeId: empNum,
          year: rec.year, quarter: rec.quarter,
          chungJson: JSON.stringify(rec.chung || {}),
          diemTieuChiChung: rec.diemChung, diemTB3Thang: rec.diemTB,
          diemKetQuaNV: rec.diemNV, tongDiem: rec.tong, xepLoai: rec.xepLoai,
          uuDiem: rec.uu || '', hanChe: rec.han || '', yKienLanhDao: rec.yKien || '',
          status: rec.status || 'draft'
        });
      } catch (e) { console.warn('save mau01 access', e); }
    }
    return rec;
  },
  mau01StatusLabel(st) {
    return ({
      empty: 'Chưa lập', draft: 'Nháp',
      submitted: 'Đã gửi Trưởng phòng',
      dept_approved: 'TP đã duyệt · chờ Giám đốc',
      dept_returned: 'Trưởng phòng trả lại',
      region_approved: 'Giám đốc đã duyệt',
      region_returned: 'Giám đốc trả lại (về TP)',
      approved: 'Đã duyệt'
    })[st] || st || 'Nháp';
  },

  async renderEval() {
    const avgs = await this.monthAveragesInQuarter();
    const months = this.monthsOfQuarter();
    const vals = months.map(m => avgs[m]).filter(v => v != null);
    const avgQ = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    const p70 = avgQ * 70;

    // Load saved
    const saved = await this.loadMau01Record(this.user.id);
    const def = (saved && saved.chung) ? saved.chung : (this._mau01Chung || {
      i1: 5, i2: 5, ii1: 2.5, ii2: 2.5, ii3: 2.5, ii4: 2.5, iii1: 2.5, iii2: 2.5, iii3: 2.5, iii4: 2.5
    });
    this._mau01Chung = def;
    this._mau01Uu = (saved && saved.uu != null) ? saved.uu : (this._mau01Uu || '');
    this._mau01Han = (saved && saved.han != null) ? saved.han : (this._mau01Han || '');
    this._mau01YKien = (saved && saved.yKien != null) ? saved.yKien : '';
    const status = (saved && saved.status) || 'draft';
    const chung = Object.values(def).reduce((a, b) => a + (+b || 0), 0);
    const tong = p70 + chung;
    let xl = 'Hoàn thành nhiệm vụ';
    if (tong >= 90) xl = 'Hoàn thành xuất sắc nhiệm vụ';
    else if (tong >= 70) xl = 'Hoàn thành tốt nhiệm vụ';
    else if (tong < 50) xl = 'Không hoàn thành nhiệm vụ';

    const flags = window.KB8Workflow ? await KB8Workflow.fetchQuarterFlags(this) : {};
    const myFlag = flags[this.user.id] || {};
    if ((myFlag.hasDelayedTrongTam || myFlag.hasDelayedNQ57) && (xl.includes('xuất sắc') || xl.includes('tốt'))) {
      xl = 'Hoàn thành nhiệm vụ (Hạ mức do chậm Trọng tâm / NQ 57)';
    }

    const monthCells = months.map(m => {
      const v = avgs[m];
      return `<div class="kpi-card"><div class="kpi-card-label">Tháng ${m}</div>
        <div class="kpi-card-value">${v == null ? '—' : this.fmtPct(v, false)}</div>
        <div class="kpi-card-sub">${v == null ? 'chưa chấm 02a/02b' : '% NV'}</div></div>`;
    }).join('');

    const canEdit = ['draft', 'dept_returned', 'region_returned', 'empty'].includes(status) || !saved;
    const canSubmit = canEdit;
    // Không tự duyệt trên phiếu của mình — duyệt ở bảng danh sách bên dưới
    const canDept = false;
    const canRegion = false;
    const locked = ['submitted', 'dept_approved', 'region_approved', 'approved'].includes(status);
    const submitLabel = this.isLeadershipSubject(this.user)
      ? '📤 Gửi Giám đốc nhận xét'
      : '📤 Gửi LĐ phòng duyệt';

    const stClass = {
      draft: 'status-draft', submitted: 'status-submitted',
      dept_approved: 'status-approved', region_approved: 'status-approved',
      dept_returned: 'status-rejected', region_returned: 'status-rejected'
    }[status] || 'status-draft';

    document.getElementById('evalBody').innerHTML = `
      <div class="alert">Mẫu 01 = <b>điểm NV</b> (TB 3 tháng × 70) + <b>tiêu chí chung</b> (30).
        <b>Nhân viên</b> → gửi LĐ phòng → Giám đốc.
        <b>Lãnh đạo phòng</b> → gửi thẳng <b>Giám đốc KBNN KV</b> nhận xét.
        ${this.user.serverMode ? 'Đồng bộ MS Access (IIS).' : 'Local IndexedDB.'}
      </div>
      <div class="toolbar" style="margin-bottom:12px">
        <span class="chip ${stClass === 'status-approved' ? 'ok' : (stClass === 'status-rejected' ? 'warn' : '')}">
          Trạng thái: <b class="${stClass}">${this.mau01StatusLabel(status)}</b>
        </span>
        ${saved?.savedAt ? `<span class="chip">Lưu: ${new Date(saved.savedAt).toLocaleString('vi-VN')}</span>` : ''}
        <span class="spacer"></span>
        ${canEdit ? `<button class="btn btn-sm btn-primary" onclick="App.saveMau01()">💾 Lưu Mẫu 01</button>` : ''}
        ${canSubmit ? `<button class="btn btn-sm btn-amber" onclick="App.submitMau01()">${submitLabel}</button>` : ''}
        <button class="btn btn-sm" onclick="App.exportMau01()">🖨️ In / PDF</button>
        <button class="btn btn-sm btn-success" onclick="App.exportMau01Excel()">📊 Excel</button>
      </div>
      <div class="kpi-dashboard">${monthCells}
        <div class="kpi-card score"><div class="kpi-card-label">TB quý × 70</div>
          <div class="kpi-card-value" id="m01_p70">${this.fmtScore(p70)}</div>
          <div class="kpi-card-sub">Điểm NV từ 02a/02b</div></div>
        <div class="kpi-card"><div class="kpi-card-label">Tiêu chí chung</div>
          <div class="kpi-card-value" id="m01_chung">${this.fmtNum(chung)}</div>
          <div class="kpi-card-sub">/ 30 điểm</div></div>
        <div class="kpi-card rating"><div class="kpi-card-label">Tổng Mẫu 01</div>
          <div class="kpi-card-value" id="m01_tong">${this.fmtScore(tong)}</div>
          <div class="kpi-card-sub" id="m01_xl">${xl}</div></div>
      </div>
      <div class="panel" style="margin-top:12px">
        <div class="panel-hd"><div><h3>I–III. Tiêu chí chung (30 điểm)</h3><p>${locked ? 'Đã khóa — chỉ xem' : 'Nhập điểm từng tiêu chí'}</p></div></div>
        <div class="panel-bd">
          <div class="table-wrap"><table class="data" id="mau01Table">
            <thead><tr><th>STT</th><th>Nội dung</th><th>Điểm tối đa</th><th>Điểm đạt</th></tr></thead>
            <tbody>
              <tr><td>I.1</td><td>Chấp hành đường lối, chính sách</td><td>5</td>
                <td><input class="form-control num m01" data-k="i1" type="number" min="0" max="5" step="0.5" value="${def.i1}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>I.2</td><td>Phẩm chất đạo đức, lối sống</td><td>5</td>
                <td><input class="form-control num m01" data-k="i2" type="number" min="0" max="5" step="0.5" value="${def.i2}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>II.1</td><td>Năng lực chuyên môn, nghiệp vụ</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="ii1" type="number" min="0" max="2.5" step="0.5" value="${def.ii1}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>II.2</td><td>Đáp ứng nhiệm vụ thường xuyên, đột xuất</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="ii2" type="number" min="0" max="2.5" step="0.5" value="${def.ii2}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>II.3</td><td>Tinh thần trách nhiệm</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="ii3" type="number" min="0" max="2.5" step="0.5" value="${def.ii3}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>II.4</td><td>Thái độ phục vụ, phối hợp</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="ii4" type="number" min="0" max="2.5" step="0.5" value="${def.ii4}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>III.1</td><td>Sáng tạo, đột phá</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="iii1" type="number" min="0" max="2.5" step="0.5" value="${def.iii1}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>III.2</td><td>Nhiệm vụ chính trị đặc biệt</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="iii2" type="number" min="0" max="2.5" step="0.5" value="${def.iii2}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>III.3</td><td>Chịu trách nhiệm, khắc phục</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="iii3" type="number" min="0" max="2.5" step="0.5" value="${def.iii3}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
              <tr><td>III.4</td><td>Chủ động, tiên phong</td><td>2.5</td>
                <td><input class="form-control num m01" data-k="iii4" type="number" min="0" max="2.5" step="0.5" value="${def.iii4}" ${locked?'readonly':''} oninput="App.recalcMau01()"></td></tr>
            </tbody>
          </table></div>
          <div class="profile-row" style="margin-top:12px">
            <div class="form-group" style="flex:1"><label>Ưu điểm</label>
              <textarea id="m01_uu" class="form-control" rows="2" ${locked?'readonly':''}>${esc(this._mau01Uu||'')}</textarea></div>
            <div class="form-group" style="flex:1"><label>Hạn chế, khuyết điểm</label>
              <textarea id="m01_han" class="form-control" rows="2" ${locked?'readonly':''}>${esc(this._mau01Han||'')}</textarea></div>
          </div>
          <div class="form-group"><label>Ý kiến lãnh đạo (phòng / Giám đốc)</label>
            <textarea id="m01_ykien" class="form-control" rows="2" ${(canDept||canRegion)?'':'readonly'}>${esc(this._mau01YKien||'')}</textarea>
          </div>
        </div>
      </div>
      <div class="panel" style="margin-top:12px">
        <div class="panel-hd"><div><h3>Luồng phê duyệt Mẫu 01</h3>
          <p>Nhân viên → Lãnh đạo phòng → Giám đốc KBNN khu vực</p></div></div>
        <div class="panel-bd">
          <div class="progress-list">
            <div class="progress-row"><div class="name">1. Tự đánh giá &amp; lưu</div>
              <div class="meta">${status && status !== 'empty' ? '✓' : '…'}</div></div>
            <div class="progress-row"><div class="name">${this.isLeadershipSubject(this.user) ? '2. Gửi Giám đốc KV' : '2. Gửi lãnh đạo phòng'}</div>
              <div class="meta">${['submitted','dept_approved','region_approved'].includes(status)?'✓':(status.includes('returned')?'↩':'…')}</div></div>
            ${this.isLeadershipSubject(this.user) ? '' : `<div class="progress-row"><div class="name">3. Lãnh đạo phòng duyệt</div>
              <div class="meta">${['dept_approved','region_approved'].includes(status)?'✓':(status==='dept_returned'?'↩':'…')}</div></div>`}
            <div class="progress-row"><div class="name">${this.isLeadershipSubject(this.user) ? '3. Giám đốc nhận xét / duyệt' : '4. Giám đốc duyệt'}</div>
              <div class="meta">${status==='region_approved'?'✓':(status==='region_returned'?'↩':'…')}</div></div>
          </div>
        </div>
      </div>`;
    this._mau01P70 = p70;
    this._mau01Status = status;
    // Bảng theo dõi phê duyệt cho LĐ phòng / GĐ
    if (this.canApproveDept() || this.canApproveRegion() || this.canAggregateUnit()) {
      this.renderMau01ReviewList();
    }
  },

  async renderMau01ReviewList() {
    const list = await this.listMau01ForReview();
    const box = document.getElementById('evalBody');
    if (!box) return;

    // Pending for current user role
    const pending = list.filter(r => {
      const o = this.officers.find(x => x.id === r.employeeId);
      return this.canDeptApproveRecord(o, r.status) || this.canRegionApproveRecord(o, r.status);
    });

    let html = `<div class="panel" style="margin-top:14px;border:2px solid ${pending.length ? '#f59e0b' : '#e2e8f0'}">
      <div class="panel-hd" style="background:${pending.length ? '#fffbeb' : '#f8fafc'}">
        <div>
          <h3>📋 Phiếu Mẫu 01 cần xử lý / theo dõi</h3>
          <p>Quý ${this.quarter}/${this.year}
            ${pending.length ? ` · <b style="color:#b45309">${pending.length} phiếu chờ bạn duyệt</b>` : ' · Không có phiếu chờ duyệt'}
          </p>
        </div>
        <button class="btn btn-sm" onclick="App.renderEval()">↻ Làm mới</button>
      </div>
      <div class="panel-bd">
        <div class="alert" style="margin-bottom:10px">
          <b>Lãnh đạo phòng:</b> duyệt phiếu <b>nhân viên trong phòng</b> (trạng thái “Đã gửi LĐ phòng”).
          <b>Giám đốc:</b> duyệt phiếu đã qua LĐ phòng, và phiếu của <b>chính lãnh đạo phòng</b>.
        </div>
        <div class="table-wrap"><table class="data">
        <thead><tr>
          <th>STT</th><th>Họ tên</th><th>Vai trò</th><th>Phòng</th>
          <th>Tổng điểm</th><th>Xếp loại</th><th>Trạng thái</th><th>Thao tác</th>
        </tr></thead><tbody>`;

    // Show pending first, then others
    const ordered = [
      ...pending,
      ...list.filter(r => !pending.find(p => p.id === r.id || p.employeeId === r.employeeId))
    ];

    if (!ordered.length) {
      html += `<tr><td colspan="8" class="muted text-center">Chưa có phiếu Mẫu 01 trong quý này.
        Nhân viên cần <b>Lưu</b> rồi <b>Gửi LĐ phòng</b> thì phiếu mới xuất hiện tại đây.</td></tr>`;
    } else {
      ordered.forEach((r, i) => {
        const o = this.officers.find(x => x.id === r.employeeId) || {};
        const canDept = this.canDeptApproveRecord(o, r.status);
        const canReg = this.canRegionApproveRecord(o, r.status);
        const isPend = canDept || canReg;
        let act = '';
        if (canDept) {
          act += `<button class="btn btn-sm btn-success" onclick="App.approveMau01For('${r.employeeId}','dept_approved')">✅ Duyệt phòng</button>
            <button class="btn btn-sm btn-danger" onclick="App.approveMau01For('${r.employeeId}','dept_returned')">↩ Trả lại</button>`;
        }
        if (canReg) {
          act += ` <button class="btn btn-sm btn-success" onclick="App.approveMau01For('${r.employeeId}','region_approved')">✅ Duyệt GĐ</button>
            <button class="btn btn-sm btn-danger" onclick="App.approveMau01For('${r.employeeId}','region_returned')">↩ Trả lại GĐ</button>`;
        }
        if (!act) act = '<span class="muted">—</span>';
        html += `<tr style="${isPend ? 'background:#fffbeb' : ''}">
          <td class="text-center">${i + 1}</td>
          <td><b>${esc(r.employeeName || o.name || r.employeeId)}</b></td>
          <td>${esc(o.role || '')}${this.isLeadershipSubject(o) ? ' <span class="badge badge-ld">LĐ</span>' : ''}</td>
          <td>${esc(o.dept || '')}</td>
          <td class="text-center fw-bold">${r.tong != null ? this.fmtScore(r.tong) : '—'}</td>
          <td>${esc(r.xepLoai || '')}</td>
          <td><span class="badge">${this.mau01StatusLabel(r.status)}</span></td>
          <td style="white-space:nowrap">${act}</td>
        </tr>`;
      });
    }
    html += '</tbody></table></div></div></div>';
    // Đưa bảng duyệt lên đầu nội dung (sau toolbar) để LĐ thấy ngay
    const alertEl = box.querySelector('.alert');
    if (alertEl && alertEl.nextSibling) {
      alertEl.insertAdjacentHTML('afterend', html);
    } else {
      box.insertAdjacentHTML('beforeend', html);
    }
  },

  async approveMau01For(empId, status) {
    let note = '';
    if (String(status).includes('returned')) {
      note = prompt('Ý kiến / lý do trả lại:', '') || 'Yêu cầu chỉnh sửa';
    } else {
      note = prompt('Ý kiến khi duyệt:', 'Nhất trí với kết quả đánh giá') || 'Nhất trí với kết quả đánh giá';
    }
    const rec = await this.loadMau01Record(empId);
    if (!rec) { alert('Không tìm thấy phiếu Mẫu 01 của NSD này'); return; }
    rec.status = status;
    rec.yKien = note;
    await this.saveMau01Record(rec);
    alert(this.mau01StatusLabel(status) + ' — ' + (rec.employeeName || empId));
    this.renderEval();
  },

  recalcMau01() {
    const def = this.collectMau01();
    const chung = Object.values(def).reduce((a, b) => a + (+b || 0), 0);
    const p70 = this._mau01P70 || 0;
    const tong = p70 + chung;
    let xl = 'Hoàn thành nhiệm vụ';
    if (tong >= 90) xl = 'Hoàn thành xuất sắc nhiệm vụ';
    else if (tong >= 70) xl = 'Hoàn thành tốt nhiệm vụ';
    else if (tong < 50) xl = 'Không hoàn thành nhiệm vụ';
    const el = id => document.getElementById(id);
    if (el('m01_chung')) el('m01_chung').textContent = this.fmtNum(chung);
    if (el('m01_p70')) el('m01_p70').textContent = this.fmtScore(p70);
    if (el('m01_tong')) el('m01_tong').textContent = this.fmtScore(tong);
    if (el('m01_xl')) el('m01_xl').textContent = xl;
  },
  collectMau01() {
    const def = {};
    document.querySelectorAll('input.m01').forEach(inp => { def[inp.dataset.k] = parseFloat(inp.value) || 0; });
    this._mau01Chung = def;
    this._mau01Uu = (document.getElementById('m01_uu') || {}).value || '';
    this._mau01Han = (document.getElementById('m01_han') || {}).value || '';
    this._mau01YKien = (document.getElementById('m01_ykien') || {}).value || '';
    return def;
  },
  async buildMau01Payload(status) {
    const def = this.collectMau01();
    const avgs = await this.monthAveragesInQuarter();
    const months = this.monthsOfQuarter();
    const vals = months.map(m => avgs[m]).filter(v => v != null);
    const avgQ = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    const p70 = avgQ * 70;
    const chung = Object.values(def).reduce((a, b) => a + (+b || 0), 0);
    const tong = p70 + chung;
    let xl = 'Hoàn thành nhiệm vụ';
    if (tong >= 90) xl = 'Hoàn thành xuất sắc nhiệm vụ';
    else if (tong >= 70) xl = 'Hoàn thành tốt nhiệm vụ';
    else if (tong < 50) xl = 'Không hoàn thành nhiệm vụ';
    return {
      id: this.mau01Key(this.user.id, this.year, this.quarter),
      employeeId: this.user.id,
      employeeName: this.user.name,
      year: this.year, quarter: this.quarter,
      chung: def, diemChung: chung, diemTB: avgQ, diemNV: p70, tong, xepLoai: xl,
      uu: this._mau01Uu, han: this._mau01Han, yKien: this._mau01YKien,
      status: status || 'draft'
    };
  },
  async saveMau01() {
    const rec = await this.buildMau01Payload(this._mau01Status === 'submitted' ? 'submitted' : 'draft');
    if (['dept_approved','region_approved'].includes(this._mau01Status)) {
      alert('Phiếu đã duyệt — không sửa được. Liên hệ lãnh đạo nếu cần trả lại.');
      return;
    }
    await this.saveMau01Record(rec);
    alert('Đã lưu Mẫu 01 quý ' + this.quarter + '/' + this.year + (this.user.serverMode ? ' (Access nếu kết nối được)' : ''));
    this.renderEval();
  },
  async submitMau01() {
    const toGD = this.isLeadershipSubject(this.user);
    const msg = toGD
      ? 'Gửi Mẫu 01 cho Giám đốc KBNN khu vực nhận xét / phê duyệt?'
      : 'Gửi Mẫu 01 cho lãnh đạo phòng phê duyệt?';
    if (!confirm(msg)) return;
    const rec = await this.buildMau01Payload('submitted');
    await this.saveMau01Record(rec);
    alert(toGD ? 'Đã gửi Giám đốc KBNN khu vực.' : 'Đã gửi lãnh đạo phòng. Trưởng phòng sẽ thấy phiếu trong mục duyệt bên dưới khi đăng nhập.');
    this.renderEval();
  },
  async approveMau01(status) {
    let note = (document.getElementById('m01_ykien') || {}).value || '';
    if (status.includes('returned')) {
      note = prompt('Ý kiến / lý do trả lại:', note || '') || 'Yêu cầu chỉnh sửa';
    } else if (!note) {
      note = prompt('Ý kiến khi duyệt (có thể để trống):', 'Nhất trí với kết quả đánh giá') || 'Nhất trí với kết quả đánh giá';
    }
    const saved = await this.loadMau01Record(this.user.id);
    const rec = saved || await this.buildMau01Payload(status);
    rec.status = status;
    rec.yKien = note;
    this._mau01YKien = note;
    // Khi lãnh đạo duyệt phiếu của người khác — cần emp target
    // Hiện tại form mở theo user đăng nhập; mở rộng: duyệt trên danh sách
    await this.saveMau01Record(rec);
    alert(this.mau01StatusLabel(status));
    this.renderEval();
  },
  /** Danh sách Mẫu 01 theo quyền xem (cho lãnh đạo) */
  async listMau01ForReview() {
    const store = this.getMau01Store();
    let list = Object.values(store).filter(r => r.year === this.year && r.quarter === this.quarter);
    try {
      const all = await DB.getAll('evaluations');
      all.filter(r => r.year === this.year && r.quarter === this.quarter).forEach(r => {
        if (!list.find(x => x.id === r.id)) list.push(r);
      });
    } catch (e) {}
    if (this.mustUseAccess() && (this.canApproveDept() || this.canApproveRegion() || this.canAggregateUnit())) {
      try {
        const srv = await ServerAPI.listEvals(this.year, this.quarter);
        (srv || []).forEach(r => {
          const off = this.officers.find(o =>
            (r.username && o.id.toLowerCase() === String(r.username).toLowerCase()) ||
            (o.employeeId && Number(o.employeeId) === Number(r.employeeId))
          );
          const empKey = off ? off.id : (r.username || String(r.employeeId));
          const id = this.mau01Key(empKey, this.year, this.quarter);
          const idx = list.findIndex(x => x.id === id || x.employeeId === empKey);
          const mapped = {
            id,
            employeeId: empKey,
            employeeName: (off && off.name) || r.name || empKey,
            year: this.year,
            quarter: this.quarter,
            diemChung: r.diemTieuChiChung,
            diemTB: r.diemTB3Thang,
            diemNV: r.diemKetQuaNV,
            tong: r.tongDiem,
            xepLoai: r.xepLoai,
            status: r.status || 'draft',
            savedAt: r.updatedAt
          };
          if (idx >= 0) list[idx] = { ...list[idx], ...mapped };
          else list.push(mapped);
        });
      } catch (e) { console.warn('listMau01ForReview server', e); }
    }
    list = list.filter(r => {
      const o = this.officers.find(x => x.id === r.employeeId);
      return o ? this.canViewOfficer(o) : r.employeeId === this.user.id;
    });
    return list;
  },

  async exportMau01() {
    const def = this.collectMau01();
    const avgs = await this.monthAveragesInQuarter();
    const months = this.monthsOfQuarter();
    const vals = months.map(m => avgs[m]).filter(v => v != null);
    const avgQ = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    const chung = Object.values(def).reduce((a, b) => a + b, 0);
    const p70 = avgQ * 70;
    const tong = p70 + chung;
    const row = (stt, ten, max, val) =>
      `<tr><td style="text-align:center">${stt}</td><td>${ten}</td><td style="text-align:center">${max}</td><td style="text-align:center">${val}</td></tr>`;
    const hdrHtml = (window.KB8Excel && KB8Excel.officialHeaderHtml)
      ? KB8Excel.officialHeaderHtml({
          formCode: 'Mẫu số 01',
          unitName: this.user.dept || 'ĐƠN VỊ',
          title: 'PHIẾU THEO DÕI, ĐÁNH GIÁ CÔNG CHỨC',
          subtitle: `(Kỳ theo dõi, đánh giá: Quý ${this.quarter} năm ${this.year})`,
        })
      : `<h1>Mẫu số 01<br>PHIẾU THEO DÕI, ĐÁNH GIÁ CÔNG CHỨC</h1>`;
    const w = window.open('', '_blank', 'width=900,height=1000');
    if (!w) { alert('Trình duyệt đang chặn cửa sổ in.'); return; }
    w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Mẫu 01</title>
      <style>
        @page{size:A4 portrait;margin:14mm}
        body{font-family:"Times New Roman",Times,serif;font-size:12pt;margin:16px;color:#000}
        table:not(.doc-tieu-ngu){width:100%;border-collapse:collapse;margin:10px 0}
        table:not(.doc-tieu-ngu) th,table:not(.doc-tieu-ngu) td{border:1px solid #000;padding:4px 6px;vertical-align:top}
        table:not(.doc-tieu-ngu) th{background:#eee}
        .doc-tieu-ngu td{border:none !important}
        .sign{display:flex;justify-content:space-between;margin-top:28px}
        .no-print{margin-bottom:10px}
        @media print{.no-print{display:none}}
      </style></head><body>
      <div class="no-print"><button onclick="print()" style="padding:7px 14px;cursor:pointer">🖨️ In / Lưu PDF</button></div>
      ${hdrHtml}
      <p>Họ và tên: <b>${esc(this.user.name)}</b><br>
         Chức vụ, chức danh: <b>${esc(this.user.title)}</b><br>
         Đơn vị công tác: <b>${esc(this.user.dept)}</b></p>
      <p><b>I. KẾT QUẢ THEO DÕI, ĐÁNH GIÁ THEO TIÊU CHÍ CHUNG</b></p>
      <table>
        <thead><tr><th>TT</th><th>Tiêu chí chấm điểm</th><th>Điểm tối đa</th><th>Điểm do cá nhân tự chấm</th></tr></thead>
        <tbody>
          <tr><td colspan="4"><b>I. Phẩm chất chính trị, đạo đức, văn hóa & kỷ luật</b></td></tr>
          ${row('1','Phẩm chất chính trị, đạo đức, văn hóa thực thi công vụ','5', def.i1)}
          ${row('2','Ý thức kỷ luật, kỷ cương trong thực thi công vụ','5', def.i2)}
          <tr><td colspan="4"><b>II. Năng lực chuyên môn, trách nhiệm, thái độ phục vụ</b></td></tr>
          ${row('1','Năng lực chuyên môn, nghiệp vụ theo VTVL','2,5', def.ii1)}
          ${row('2','Khả năng đáp ứng nhiệm vụ thường xuyên, đột xuất','2,5', def.ii2)}
          ${row('3','Tinh thần trách nhiệm trong thực thi công vụ','2,5', def.ii3)}
          ${row('4','Thái độ phục vụ người dân, DN; phối hợp đồng nghiệp','2,5', def.ii4)}
          <tr><td colspan="4"><b>III. Đổi mới, sáng tạo, dám nghĩ dám làm</b></td></tr>
          ${row('1','Sản phẩm, giải pháp đột phá, sáng tạo','2,5', def.iii1)}
          ${row('2','Sẵn sàng nhiệm vụ chính trị đặc biệt / đột xuất','2,5', def.iii2)}
          ${row('3','Chịu trách nhiệm; khắc phục sai sót','2,5', def.iii3)}
          ${row('4','Chủ động quyết định; tiên phong nhiệm vụ mới','2,5', def.iii4)}
          <tr><td colspan="2"><b>Tổng cộng</b></td><td style="text-align:center"><b>30</b></td>
            <td style="text-align:center"><b>${this.fmtNum(chung)}</b></td></tr>
        </tbody>
      </table>
      <p><b>II. TỔNG HỢP KẾT QUẢ THEO DÕI, ĐÁNH GIÁ CÔNG CHỨC</b></p>
      <ol>
        <li>Điểm tiêu chí chung: <b>${this.fmtNum(chung)}</b></li>
        <li>Điểm tiêu chí kết quả thực hiện nhiệm vụ (TB 3 tháng × 70): <b>${this.fmtScore(p70)}</b>
          <br><small>Tháng ${months[0]}: ${avgs[months[0]]==null?'—':this.fmtPct(avgs[months[0]])};
          Tháng ${months[1]}: ${avgs[months[1]]==null?'—':this.fmtPct(avgs[months[1]])};
          Tháng ${months[2]}: ${avgs[months[2]]==null?'—':this.fmtPct(avgs[months[2]])}</small></li>
        <li>Tổng điểm theo dõi, đánh giá công chức: <b>${this.fmtScore(tong)}</b></li>
        <li>Ưu điểm: ${esc(this._mau01Uu)||'.................................................'}</li>
        <li>Hạn chế, khuyết điểm: ${esc(this._mau01Han)||'.................................................'}</li>
      </ol>
      <div class="sign">
        <div></div>
        <div style="text-align:center">………, ngày … tháng … năm ${this.year}<br>
          <b>CÔNG CHỨC TỰ ĐÁNH GIÁ</b><br>(Ký, ghi rõ họ tên)<br><br><br>
          <b>${esc(this.user.name)}</b></div>
      </div>
      <p style="margin-top:40px"><b>6. Ý kiến nhận xét của cấp có thẩm quyền theo dõi, đánh giá:</b><br>
        ${esc(this._mau01YKien) || '.................................................................................................................'}</p>
      <div class="sign">
        <div></div>
        <div style="text-align:center">………, ngày … tháng … năm ${this.year}<br>
          <b>CẤP CÓ THẨM QUYỀN THEO DÕI, ĐÁNH GIÁ</b><br>(Ký, ghi rõ họ tên)</div>
      </div>
      </body></html>`);
    w.document.close();
  },

  async exportMau01Excel() {
    const def = this.collectMau01();
    const avgs = await this.monthAveragesInQuarter();
    const months = this.monthsOfQuarter();
    const vals = months.map(m => avgs[m]).filter(v => v != null);
    const avgQ = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    const chung = Object.values(def).reduce((a, b) => a + b, 0);
    const p70 = avgQ * 70;
    const tong = p70 + chung;
    // SpreadsheetML-ish HTML with formulas for totals
    let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="UTF-8">
<style>table{border-collapse:collapse;font-family:"Times New Roman";font-size:11pt}
th,td{border:1px solid #000;padding:3px 5px} th{background:#D9E2F3;text-align:center}
.title{font-size:14pt;font-weight:bold;text-align:center}</style></head><body>
<p class="title">Mẫu số 01 — PHIẾU THEO DÕI, ĐÁNH GIÁ CÔNG CHỨC</p>
<p>Quý ${this.quarter} năm ${this.year} | ${esc(this.user.name)} | ${esc(this.user.title)} | ${esc(this.user.dept)}</p>
<table>
<tr><th>TT</th><th>Tiêu chí</th><th>Điểm tối đa</th><th>Điểm tự chấm</th></tr>
<tr><td>I.1</td><td>Phẩm chất chính trị, đạo đức, văn hóa</td><td>5</td><td>${def.i1}</td></tr>
<tr><td>I.2</td><td>Ý thức kỷ luật, kỷ cương</td><td>5</td><td>${def.i2}</td></tr>
<tr><td>II.1</td><td>Năng lực chuyên môn theo VTVL</td><td>2.5</td><td>${def.ii1}</td></tr>
<tr><td>II.2</td><td>Đáp ứng nhiệm vụ thường xuyên, đột xuất</td><td>2.5</td><td>${def.ii2}</td></tr>
<tr><td>II.3</td><td>Tinh thần trách nhiệm</td><td>2.5</td><td>${def.ii3}</td></tr>
<tr><td>II.4</td><td>Thái độ phục vụ, phối hợp</td><td>2.5</td><td>${def.ii4}</td></tr>
<tr><td>III.1</td><td>Sáng tạo, đột phá</td><td>2.5</td><td>${def.iii1}</td></tr>
<tr><td>III.2</td><td>Nhiệm vụ chính trị đặc biệt</td><td>2.5</td><td>${def.iii2}</td></tr>
<tr><td>III.3</td><td>Chịu trách nhiệm, khắc phục</td><td>2.5</td><td>${def.iii3}</td></tr>
<tr><td>III.4</td><td>Chủ động, tiên phong</td><td>2.5</td><td>${def.iii4}</td></tr>
<tr><td colspan="2"><b>Tổng tiêu chí chung</b></td><td>30</td>
  <td x:fmla="=SUM(D2:D11)"><b>${this.fmtNum(chung)}</b></td></tr>
</table>
<p>Điểm NV tháng ${months[0]}: ${avgs[months[0]]==null?'':this.fmtPct(avgs[months[0]])}</p>
<p>Điểm NV tháng ${months[1]}: ${avgs[months[1]]==null?'':this.fmtPct(avgs[months[1]])}</p>
<p>Điểm NV tháng ${months[2]}: ${avgs[months[2]]==null?'':this.fmtPct(avgs[months[2]])}</p>
<table>
<tr><th>Chỉ tiêu</th><th>Giá trị</th></tr>
<tr><td>1. Điểm tiêu chí chung</td><td>${this.fmtNum(chung)}</td></tr>
<tr><td>2. Điểm NV (TB quý × 70)</td><td>${this.fmtScore(p70)}</td></tr>
<tr><td>3. Tổng điểm Mẫu 01</td><td x:fmla="=B2+B3"><b>${this.fmtScore(tong)}</b></td></tr>
</table>
<p>Ưu điểm: ${esc(this._mau01Uu)}</p>
<p>Hạn chế: ${esc(this._mau01Han)}</p>
</body></html>`;
    const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Mau_01_${this.user.id}_Q${this.quarter}_${this.year}.xls`;
    a.click();
  },

  renderOfficers() {
    document.getElementById('officersBody').innerHTML = this.officers.map((o, i) => `<tr>
      <td>${i + 1}</td><td><code>${o.id}</code></td><td><b>${esc(o.name)}</b></td>
      <td>${o.role}</td><td><code>${esc(o.maVTVL || '')}</code></td>
      <td>${esc(o.title)}</td><td>${esc(o.dept)}</td>
      <td>${o.isAggregator ? '⭐ Đầu mối' : ''}</td>
    </tr>`).join('');
  },

  renderCatalog() {
    document.getElementById('vtvlBody').innerHTML = this.vtvl.map((v, i) => `<tr>
      <td>${i + 1}</td><td><code>${v.maVTVL}</code></td><td>${esc(v.tenVTVL)}</td>
      <td>${v.phong}</td><td>${v.khuVuc || 'KV8'}</td><td>${v.nhom || ''}</td>
    </tr>`).join('');
    document.getElementById('cvBody').innerHTML = this.congviec.map((c, i) => `<tr>
      <td>${i + 1}</td><td><code>${c.maCV}</code></td><td><code>${c.maVTVL}</code></td>
      <td>${esc(c.nhiemVu)}</td><td>${esc(c.congViec)}</td><td>${esc(c.sanPham)}</td>
      <td class="text-center">${c.diemCham}</td>
    </tr>`).join('');
  },

  /** Import CSV: maVTVL,tenVTVL,phong,khuVuc,nhom */
  async importVTVLFile(file) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) { alert('File trống hoặc không đủ dòng'); return; }
    const start = /mavtvl/i.test(lines[0]) ? 1 : 0;
    let n = 0;
    for (let i = start; i < lines.length; i++) {
      const p = parseCSVLine(lines[i]);
      if (p.length < 2) continue;
      const rec = { id: p[0], maVTVL: p[0], tenVTVL: p[1], phong: p[2] || '', khuVuc: p[3] || 'KV8', nhom: p[4] || 'ChuyenMon' };
      await DB.put('vtvl', rec); n++;
    }
    this.vtvl = await DB.getAll('vtvl');
    this.refreshVTVLFilter();
    this.renderCatalog();
    alert('Đã import ' + n + ' vị trí việc làm.');
  },

  /** Import CSV công việc: maCV,maVTVL,nhiemVu,congViec,sanPham,diemCham */
  async importCongViecFile(file) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) { alert('File trống'); return; }
    const start = /macv/i.test(lines[0]) ? 1 : 0;
    let n = 0;
    for (let i = start; i < lines.length; i++) {
      const p = parseCSVLine(lines[i]);
      if (p.length < 4) continue;
      const rec = {
        id: p[0], maCV: p[0], maVTVL: p[1], nhiemVu: p[2], congViec: p[3],
        sanPham: p[4] || '', diemCham: parseFloat(p[5]) || 50, nhom: parseInt(p[6], 10) || 2
      };
      await DB.put('congviec', rec); n++;
    }
    this.congviec = await DB.getAll('congviec');
    this.renderCatalog();
    alert('Đã import ' + n + ' công việc.');
  },

  downloadTemplateVTVL() {
    const csv = 'maVTVL,tenVTVL,phong,khuVuc,nhom\nHTGD-CNTT-01,Chuyên viên CNTT - Bảo trì,PHTGDCNTT,KV8,ChuyenMon\n';
    downloadBlob(csv, 'mau_import_VTVL.csv');
  },
  downloadTemplateCV() {
    const csv = 'maCV,maVTVL,nhiemVu,congViec,sanPham,diemCham,nhom\nCV-100,HTGD-CNTT-01,Bảo trì thiết bị,Kiểm tra thiết bị,Biên bản,50,2\n';
    downloadBlob(csv, 'mau_import_congviec.csv');
  },


  toggleAdminMenu() {
    const g = document.getElementById('navAdminGroup');
    if (!g) return;
    g.classList.toggle('open');
  },
  isSysAdmin() {
    return !!(this.user && (this.user.isAdmin || this.user.role === 'ADMIN' || this.user.id === 'sysadmin'));
  },
  deptNameByCode(code) {
    const d = this.departments.find(x => x.code === code || x.id === code);
    return d ? d.name : (code || '—');
  },
  deptOptionsHtml(selected) {
    const sel = selected || '';
    return this.departments
      .slice()
      .sort((a, b) => (a.sort || 0) - (b.sort || 0) || (a.name || '').localeCompare(b.name || '', 'vi'))
      .map(d => `<option value="${esc(d.code)}" ${d.code === sel ? 'selected' : ''}>${esc(d.code)} — ${esc(d.name)}</option>`)
      .join('');
  },
  async loadAdminFromAccess() {
    if (!(window.ServerAPI && ServerAPI.enabled)) return;
    try {
      const [deps, offs] = await Promise.all([
        ServerAPI.listDepartments().catch(() => null),
        ServerAPI.listOfficers().catch(() => null)
      ]);
      if (deps && deps.length) {
        for (const d of deps) {
          const rec = { id: d.code, code: d.code, name: d.name, sort: d.sort || 10 };
          await DB.put('departments', rec);
        }
        this.departments = await DB.getAll('departments');
      }
      if (offs && offs.length) {
        for (const o of offs) {
          const rec = {
            id: o.id, name: o.name, role: o.role || 'CV', title: o.title || o.role,
            dept: o.dept || '', deptCode: o.deptCode || '', password: o.password || '123456',
            maVTVL: o.maVTVL || '', specialty: o.specialty || '',
            isAdmin: !!o.isAdmin, isAggregator: !!o.isAggregator,
            isTCHC: (o.deptCode === 'PTCHC')
          };
          await DB.put('officers', rec);
        }
        this.officers = await DB.getAll('officers');
      }
    } catch (e) { console.warn('Load admin from Access', e); }
  },

  async renderAdminDepts() {
    if (!this.isSysAdmin()) {
      document.getElementById('adminDeptsBody').innerHTML = `<div class="alert alert-warn">Chỉ <b>sysadmin</b> được quản trị phòng ban.</div>`;
      return;
    }
    await this.loadAdminFromAccess();
    document.getElementById('adminDeptsBody').innerHTML = `
      <div class="panel">
        <div class="panel-hd">
          <div>
            <h3>🏢 Quản trị phòng ban</h3>
            <p>Thêm, sửa mã/tên hoặc xóa phòng (không xóa khi còn NSD thuộc phòng)</p>
          </div>
          <button class="btn btn-sm btn-primary" onclick="App.openDeptForm()">＋ Thêm phòng</button>
        </div>
        <div class="panel-bd">
          <div id="deptFormBox" class="hidden" style="margin-bottom:12px;padding:12px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc">
            <div class="profile-row">
              <div class="form-group"><label>Mã phòng *</label><input id="dpCode" class="form-control" placeholder="VD: PHTGDCNTT"></div>
              <div class="form-group" style="flex:2"><label>Tên phòng *</label><input id="dpName" class="form-control" placeholder="Tên đầy đủ phòng ban"></div>
              <div class="form-group" style="max-width:100px"><label>Thứ tự</label><input id="dpSort" type="number" class="form-control" value="10"></div>
            </div>
            <input type="hidden" id="dpOldId" value="">
            <div class="toolbar">
              <button class="btn btn-sm btn-primary" onclick="App.saveDepartment()">💾 Lưu phòng</button>
              <button class="btn btn-sm" onclick="document.getElementById('deptFormBox').classList.add('hidden')">Hủy</button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>STT</th><th>Mã phòng</th><th>Tên phòng</th><th>Số NSD</th><th>Thao tác</th></tr></thead>
              <tbody id="adminDeptRows"></tbody>
            </table>
          </div>
        </div>
      </div>`;
    this.renderAdminDepartments();
  },

  async renderAdminUsersPage() {
    if (!this.isSysAdmin()) {
      document.getElementById('adminUsersBody').innerHTML = `<div class="alert alert-warn">Chỉ <b>sysadmin</b> được quản trị NSD.</div>`;
      return;
    }
    await this.loadAdminFromAccess();
    document.getElementById('adminUsersBody').innerHTML = `
      <div class="panel">
        <div class="panel-hd">
          <div>
            <h3>👤 Quản trị người sử dụng</h3>
            <p>NSD theo phòng · mật khẩu ẩn · chỉ chọn phòng từ danh mục</p>
          </div>
          <button class="btn btn-sm btn-primary" onclick="App.openAddUser()">＋ Thêm NSD</button>
        </div>
        <div class="panel-bd">
          <div class="toolbar">
            <select id="adminDeptFilter" class="form-control" style="width:auto;min-width:220px" onchange="App.renderAdminUsers()">
              <option value="">— Tất cả phòng ban —</option>
              ${this.deptOptionsHtml('')}
            </select>
            <input id="adminSearch" class="form-control" style="width:auto;min-width:180px" placeholder="Tìm tên / ID..." oninput="App.renderAdminUsers()">
          </div>
          <div id="adminUserRows"></div>
          <div id="addUserForm" class="hidden" style="margin-top:14px;padding:14px;border:1px solid #cbd5e1;border-radius:12px;border-top:3px solid #854d0e;background:#fff">
            <h4 style="margin:0 0 10px;color:#0c2340">Thêm / sửa NSD</h4>
            <div class="profile-row">
              <div class="form-group"><label>ID đăng nhập *</label><input id="auId" class="form-control" placeholder="vd: nguyen_van_a"></div>
              <div class="form-group"><label>Họ tên *</label><input id="auName" class="form-control"></div>
              <div class="form-group"><label>Vai trò</label>
                <select id="auRole" class="form-control">
                  <option value="GDV">GDV — chuyên viên</option>
                  <option value="CV">CV — chuyên viên</option>
                  <option value="PTP">PTP — Phó trưởng phòng</option>
                  <option value="TP">TP — Trưởng phòng</option>
                  <option value="PGD">PGD — Phó Giám đốc</option>
                  <option value="GD">GD — Giám đốc</option>
                  <option value="ADMIN">ADMIN — Quản trị</option>
                </select>
              </div>
              <div class="form-group"><label>Mã VTVL</label><input id="auVTVL" class="form-control" list="vtvlList"></div>
              <div class="form-group" style="flex:1.4">
                <label>Phòng ban *</label>
                <select id="auDept" class="form-control">${this.deptOptionsHtml('')}</select>
                <div class="muted" style="font-size:11px;margin-top:4px">Chỉ chọn từ danh mục phòng. Sửa tên phòng ở menu <b>Phòng ban</b>.</div>
              </div>
              <div class="form-group"><label>Chức danh</label><input id="auTitle" class="form-control"></div>
              <div class="form-group"><label>Mật khẩu</label>
                <input id="auPass" type="password" class="form-control" value="123456" autocomplete="new-password">
                <label style="text-transform:none;font-weight:500;display:inline-flex;align-items:center;gap:6px;margin-top:6px;cursor:pointer">
                  <input type="checkbox" id="auPassShow" onchange="App.toggleAuPassVisible()"> Hiện mật khẩu khi nhập
                </label>
              </div>
            </div>
            <datalist id="vtvlList">${this.vtvl.map(v => `<option value="${esc(v.maVTVL)}">${esc(v.tenVTVL||'')}</option>`).join('')}</datalist>
            <div class="toolbar" style="margin-top:8px">
              <button class="btn btn-sm btn-primary" onclick="App.saveUser()">💾 Lưu NSD</button>
              <button class="btn btn-sm" onclick="document.getElementById('addUserForm').classList.add('hidden')">Hủy</button>
            </div>
          </div>
        </div>
      </div>`;
    this.renderAdminUsers();
  },

  async renderAdminTools() {
    if (!this.isSysAdmin()) {
      document.getElementById('adminToolsBody').innerHTML = `<div class="alert alert-warn">Chỉ <b>sysadmin</b>.</div>`;
      return;
    }
    document.getElementById('adminToolsBody').innerHTML = `
      <div class="panel">
        <div class="panel-hd"><div><h3>🧰 Công cụ &amp; dữ liệu</h3><p>Import danh mục · xuất điểm · nạp seed</p></div></div>
        <div class="panel-bd">
          <div class="toolbar">
            <button class="btn btn-sm" onclick="App.exportAllScoresCSV()">⬇ Xuất toàn bộ điểm (CSV)</button>
            <button class="btn btn-sm" onclick="App.resetCatalogFromSeed()">↻ Nạp lại danh mục từ seed</button>
            <button class="btn btn-sm btn-primary" onclick="App.switchTab('admin-depts')">→ Phòng ban</button>
            <button class="btn btn-sm btn-primary" onclick="App.switchTab('admin-users')">→ Người sử dụng</button>
          </div>
          <div class="alert">Dữ liệu phòng ban &amp; NSD được lưu local (IndexedDB) và đồng bộ <b>MS Access</b> khi chạy qua IIS (<code>http://</code>).</div>
        </div>
      </div>`;
  },

  async renderAdmin() { return this.renderAdminDepts(); },

  renderAdminDepartments() {
    const tb = document.getElementById('adminDeptRows');
    if (!tb) return;
    const rows = this.departments.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0) || (a.name || '').localeCompare(b.name || '', 'vi'));
    tb.innerHTML = rows.map((d, i) => {
      const n = this.officers.filter(o => (o.deptCode || '') === d.code).length;
      return `<tr>
        <td class="text-center">${i + 1}</td>
        <td><code>${esc(d.code)}</code></td>
        <td><b>${esc(d.name)}</b></td>
        <td class="text-center">${n}</td>
        <td>
          <button class="btn btn-sm" onclick="App.editDepartment('${esc(d.id || d.code)}')">Sửa</button>
          <button class="btn btn-sm btn-danger" onclick="App.deleteDepartment('${esc(d.id || d.code)}')">Xóa</button>
        </td>
      </tr>`;
    }).join('') || '<tr><td colspan="5" class="muted text-center">Chưa có phòng ban</td></tr>';
  },
  openDeptForm() {
    if (!this.isSysAdmin()) return;
    document.getElementById('deptFormBox').classList.remove('hidden');
    document.getElementById('dpOldId').value = '';
    document.getElementById('dpCode').value = '';
    document.getElementById('dpCode').readOnly = false;
    document.getElementById('dpName').value = '';
    document.getElementById('dpSort').value = '10';
  },
  editDepartment(id) {
    if (!this.isSysAdmin()) return;
    const d = this.departments.find(x => x.id === id || x.code === id);
    if (!d) return;
    document.getElementById('deptFormBox').classList.remove('hidden');
    document.getElementById('dpOldId').value = d.id || d.code;
    document.getElementById('dpCode').value = d.code;
    document.getElementById('dpCode').readOnly = false;
    document.getElementById('dpName').value = d.name || '';
    document.getElementById('dpSort').value = d.sort != null ? d.sort : 10;
    document.getElementById('deptFormBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  async saveDepartment() {
    if (!this.isSysAdmin()) return;
    const code = (document.getElementById('dpCode').value || '').trim().toUpperCase();
    const name = (document.getElementById('dpName').value || '').trim();
    const sort = parseInt(document.getElementById('dpSort').value, 10) || 10;
    const oldId = document.getElementById('dpOldId').value;
    if (!code || !name) { alert('Nhập đủ mã phòng và tên phòng'); return; }
    if (!/^[A-Z0-9_-]+$/i.test(code)) { alert('Mã phòng chỉ gồm chữ, số, _ hoặc -'); return; }

    // Đổi mã: cập nhật NSD đang gắn mã cũ
    if (oldId) {
      const old = this.departments.find(x => x.id === oldId || x.code === oldId);
      if (old && old.code !== code) {
        const clash = this.departments.find(x => x.code === code && x.id !== old.id);
        if (clash) { alert('Mã phòng đã tồn tại'); return; }
        for (const o of this.officers) {
          if (o.deptCode === old.code) {
            o.deptCode = code;
            o.dept = name;
            await DB.put('officers', o);
          }
        }
        if (old.id !== code) await DB.delete('departments', old.id);
      } else if (old) {
        // chỉ đổi tên: sync tên lên NSD
        for (const o of this.officers) {
          if (o.deptCode === code) {
            o.dept = name;
            await DB.put('officers', o);
          }
        }
        if (old.id !== code && old.id === oldId) {
          await DB.delete('departments', old.id);
        }
      }
    } else if (this.departments.find(x => x.code === code)) {
      alert('Mã phòng đã tồn tại'); return;
    }

    const rec = { id: code, code, name, sort };
    await DB.put('departments', rec);
    this.departments = await DB.getAll('departments');
    this.departments.sort((a, b) => (a.sort || 0) - (b.sort || 0) || (a.name || '').localeCompare(b.name || '', 'vi'));
    this.officers = await DB.getAll('officers');
    // Đồng bộ MS Access khi chạy http://
    if (window.ServerAPI && ServerAPI.enabled) {
      try {
        await ServerAPI.saveDepartment({ code, name, sort, oldCode: oldId || '' });
      } catch (e) {
        console.warn('Access save department', e);
        alert('Đã lưu local. Access: ' + (e.message || e));
      }
    }
    document.getElementById('deptFormBox').classList.add('hidden');
    await this.renderAdminDepts();
    alert('Đã lưu phòng: ' + code + ' — ' + name + (ServerAPI.enabled ? ' (đã ghi Access nếu kết nối được)' : ' (local)'));
  },
  async deleteDepartment(id) {
    if (!this.isSysAdmin()) return;
    const d = this.departments.find(x => x.id === id || x.code === id);
    if (!d) return;
    const n = this.officers.filter(o => o.deptCode === d.code).length;
    if (n > 0) {
      alert('Không xóa được: còn ' + n + ' NSD thuộc phòng này. Hãy chuyển NSD sang phòng khác trước.');
      return;
    }
    if (!confirm('Xóa phòng ' + d.code + ' — ' + d.name + '?')) return;
    await DB.delete('departments', d.id || d.code);
    this.departments = this.departments.filter(x => (x.id || x.code) !== (d.id || d.code));
    if (window.ServerAPI && ServerAPI.enabled) {
      try { await ServerAPI.deleteDepartment(d.code); } catch (e) { console.warn(e); alert('Access xóa phòng: ' + (e.message||e)); }
    }
    await this.renderAdminDepts();
  },
  toggleAuPassVisible() {
    const inp = document.getElementById('auPass');
    const ck = document.getElementById('auPassShow');
    if (inp && ck) inp.type = ck.checked ? 'text' : 'password';
  },
  maskPass(pw) {
    if (!pw) return '••••••';
    return '•'.repeat(Math.min(12, Math.max(6, String(pw).length)));
  },
  renderAdminUsers() {
    if (!this.isSysAdmin()) return;
    const box = document.getElementById('adminUserRows');
    if (!box) return;
    const filterDept = (document.getElementById('adminDeptFilter') || {}).value || '';
    const q = ((document.getElementById('adminSearch') || {}).value || '').trim().toLowerCase();
    let list = this.officers.slice();
    if (filterDept) list = list.filter(o => (o.deptCode || '') === filterDept);
    if (q) list = list.filter(o =>
      (o.name || '').toLowerCase().includes(q) ||
      (o.id || '').toLowerCase().includes(q) ||
      (o.maVTVL || '').toLowerCase().includes(q)
    );
    const groups = {};
    list.forEach(o => {
      const k = o.deptCode || 'CHUA_GAN';
      if (!groups[k]) groups[k] = { name: this.deptNameByCode(k) === '—' ? (o.dept || 'Chưa gán phòng') : this.deptNameByCode(k), code: k, list: [] };
      groups[k].list.push(o);
    });
    const keys = Object.keys(groups).sort((a, b) => groups[a].name.localeCompare(groups[b].name, 'vi'));
    if (!keys.length) {
      box.innerHTML = '<p class="muted">Không có NSD phù hợp bộ lọc.</p>';
      return;
    }
    const roleBadge = (o) => {
      if (o.isAdmin || o.role === 'ADMIN') return '<span class="badge badge-ld">ADMIN</span>';
      if (['GD','PGD'].includes(o.role)) return '<span class="badge badge-ld">LĐ KV</span>';
      if (o.isTCHC || o.deptCode === 'PTCHC') return '<span class="badge badge-cm">TCHC</span>';
      if (['TP','PTP'].includes(o.role)) return '<span class="badge badge-cm">LĐ phòng</span>';
      return '<span class="badge">NSD</span>';
    };
    box.innerHTML = keys.map(k => {
      const g = groups[k];
      const rows = g.list.map((o, i) => `<tr>
        <td class="text-center">${i + 1}</td>
        <td><code>${esc(o.id)}</code></td>
        <td><b>${esc(o.name)}</b><div class="muted" style="font-size:11px">${esc(o.title||'')}</div></td>
        <td>${roleBadge(o)} <span class="muted">${esc(o.role)}</span></td>
        <td><code>${esc(o.maVTVL||'—')}</code></td>
        <td class="text-center"><span style="letter-spacing:2px;color:#64748b">${this.maskPass(o.password)}</span></td>
        <td style="white-space:nowrap">
          <button class="btn btn-sm" onclick="App.editUser('${o.id}')">Sửa</button>
          ${o.id === 'sysadmin' ? '' : `<button class="btn btn-sm btn-danger" onclick="App.deleteUser('${o.id}')">Xóa</button>`}
        </td>
      </tr>`).join('');
      return `<div class="panel" style="margin-bottom:12px">
        <div class="panel-hd" style="padding:10px 14px">
          <div><h3 style="font-size:13.5px">${esc(g.name)}</h3>
          <p>Mã: <code>${esc(g.code)}</code> · ${g.list.length} tài khoản</p></div>
        </div>
        <div class="table-wrap" style="border:none;border-radius:0">
          <table class="data">
            <thead><tr><th>STT</th><th>ID</th><th>Họ tên</th><th>Vai trò</th><th>VTVL</th><th>Mật khẩu</th><th>Thao tác</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>`;
    }).join('');
  },
  openAddUser() {
    if (!this.isSysAdmin()) return;
    document.getElementById('addUserForm').classList.remove('hidden');
    document.getElementById('auId').readOnly = false;
    document.getElementById('auId').value = '';
    document.getElementById('auName').value = '';
    document.getElementById('auPass').value = '123456';
    document.getElementById('auPass').type = 'password';
    const ck = document.getElementById('auPassShow');
    if (ck) ck.checked = false;
    // Mặc định thuộc phòng đang lọc / chọn trên danh sách quản trị
    const filterDept = (document.getElementById('adminDeptFilter') || {}).value || '';
    const defaultDept = filterDept || (this.departments[0] && this.departments[0].code) || '';
    const dept = document.getElementById('auDept');
    if (dept) dept.innerHTML = this.deptOptionsHtml(defaultDept);
  },
  editUser(id) {
    if (!this.isSysAdmin()) return;
    const o = this.officers.find(x => x.id === id);
    if (!o) return;
    document.getElementById('addUserForm').classList.remove('hidden');
    document.getElementById('auId').value = o.id;
    document.getElementById('auId').readOnly = true;
    document.getElementById('auName').value = o.name || '';
    document.getElementById('auRole').value = o.role || 'CV';
    document.getElementById('auVTVL').value = o.maVTVL || '';
    const dept = document.getElementById('auDept');
    if (dept) dept.innerHTML = this.deptOptionsHtml(o.deptCode || '');
    document.getElementById('auTitle').value = o.title || '';
    document.getElementById('auPass').value = o.password || '123456';
    document.getElementById('auPass').type = 'password';
    const ck = document.getElementById('auPassShow');
    if (ck) ck.checked = false;
    document.getElementById('addUserForm').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  async saveUser() {
    if (!this.isSysAdmin()) { alert('Chỉ quản trị được lưu NSD'); return; }
    const id = document.getElementById('auId').value.trim();
    const name = document.getElementById('auName').value.trim();
    if (!id || !name) { alert('Thiếu ID hoặc họ tên'); return; }
    const role = document.getElementById('auRole').value;
    // Chỉ lấy phòng từ dropdown danh mục — không cho sửa tên phòng tại form NSD
    let deptCode = document.getElementById('auDept').value;
    if (!deptCode) {
      const filterDept = (document.getElementById('adminDeptFilter') || {}).value || '';
      deptCode = filterDept;
    }
    if (!deptCode) { alert('Chọn phòng ban từ danh mục'); return; }
    const deptName = this.deptNameByCode(deptCode);
    if (!deptName || deptName === '—') { alert('Phòng ban không hợp lệ trong danh mục'); return; }
    const rec = {
      id, name, role,
      title: document.getElementById('auTitle').value || role,
      dept: deptName,
      deptCode,
      maVTVL: document.getElementById('auVTVL').value || '',
      password: document.getElementById('auPass').value || '123456',
      specialty: '',
      isAdmin: role === 'ADMIN',
      isTCHC: deptCode === 'PTCHC',
      isAggregator: ['TP', 'PTP'].includes(role)
    };
    await DB.put('officers', rec);
    const i = this.officers.findIndex(o => o.id === id);
    if (i >= 0) this.officers[i] = rec; else this.officers.push(rec);
    if (window.ServerAPI && ServerAPI.enabled) {
      try {
        await ServerAPI.saveOfficer({
          id: rec.id, name: rec.name, password: rec.password, role: rec.role,
          title: rec.title, deptCode: rec.deptCode, maVTVL: rec.maVTVL, specialty: rec.specialty || ''
        });
      } catch (e) {
        console.warn('Access save officer', e);
        alert('Đã lưu local. Access: ' + (e.message || e));
      }
    }
    document.getElementById('addUserForm').classList.add('hidden');
    await this.renderAdminUsersPage();
    alert('Đã lưu NSD: ' + id + ' · Phòng: ' + deptName + (ServerAPI.enabled ? ' (Access nếu kết nối được)' : ' (local)'));
  },
  async deleteUser(id) {
    if (!this.isSysAdmin()) return;
    if (id === 'sysadmin') return;
    if (!confirm('Xóa NSD ' + id + '?')) return;
    await DB.delete('officers', id);
    this.officers = this.officers.filter(o => o.id !== id);
    if (window.ServerAPI && ServerAPI.enabled) {
      try { await ServerAPI.deleteOfficer(id); } catch (e) { console.warn(e); }
    }
    this.renderAdminUsers();
  },

  async resetCatalogFromSeed() {
    if (!confirm('Nạp lại toàn bộ VTVL + công việc từ dữ liệu chuẩn (Phụ lục + Dmcv HTGD)?')) return;
    await DB.clear('vtvl'); await DB.clear('congviec');
    for (const v of (window.VTVL_SEED||[])) await DB.put('vtvl', { ...v, id: v.maVTVL });
    for (const c of (window.CONGVIEC_SEED||[])) await DB.put('congviec', { ...c, id: c.maCV || c.id });
    this.vtvl = await DB.getAll('vtvl');
    this.congviec = await DB.getAll('congviec');
    this.refreshVTVLFilter();
    alert('Đã nạp ' + this.vtvl.length + ' VTVL và ' + this.congviec.length + ' công việc.');
    this.renderCatalog();
  },
  async exportAllScoresCSV() {
    const all = await DB.getAll('scores');
    const header = 'employeeId,employeeName,year,month,maVTVL,nhiemVu,congViec,sanPham,diemGoc,diemDong,formType,savedAt';
    const lines = all.map(s => [s.employeeId,s.employeeName,s.year,s.month,s.maVTVL,s.nhiemVu,s.congViec,s.sanPham,s.diemGoc,s.diemDong,s.formType,s.savedAt]
      .map(x => '"' + String(x??'').replace(/"/g,'""') + '"').join(','));
    downloadBlob('\\ufeff' + header + '\\n' + lines.join('\\n'), 'toan_bo_diem_kpi.csv');
  },

  /** Xuất Excel chuẩn OpenXML (.xlsx) giữ nguyên định dạng, Tiêu ngữ và công thức Excel Mẫu 02a / 02b */
  async exportExcel() {
    const mine = await this.loadYearScores(this.user, this.year);
    if (!mine.length) { alert('Chưa có dữ liệu đã lưu để xuất Excel cho năm ' + this.year + '.'); return; }
    const leader = this.isLeader();
    const coef = Number(this.user?.coef) || 1;
    const byMonth = {};
    mine.forEach(s => { (byMonth[s.month] = byMonth[s.month] || []).push(s); });
    const qMonths = this.monthsOfQuarter();
    const months = qMonths.filter(m => byMonth[m] && byMonth[m].length);
    const exportMonths = months.length ? months : Object.keys(byMonth).map(Number).sort((a, b) => a - b);

    if (window.KB8Excel && typeof window.JSZip === 'function') {
      await KB8Excel.exportMau02Xlsx({
        user: this.user,
        year: this.year,
        quarter: this.quarter,
        months: exportMonths,
        byMonth,
        leader,
        coef
      });
      if (window.KB8Workflow) KB8Workflow.toast(`Đã xuất tệp Mẫu ${leader ? '02a' : '02b'} (.xlsx) giữ nguyên công thức.`);
      return;
    }
    alert('Không tìm thấy mô-đun xuất .xlsx (jszip.min.js / kb8-excel-io.js). Vui lòng tải lại trang.');
  },


  /** Trạng thái gửi/duyệt Mẫu 03 — localStorage */
  getApprovals() {
    try { return JSON.parse(localStorage.getItem('kbn_mau03_appr') || '{}'); } catch (e) { return {}; }
  },
  setApproval(empId, year, quarter, status, note) {
    const key = empId + '_' + year + '_Q' + quarter;
    const all = this.getApprovals();
    all[key] = { status, note: note || '', at: new Date().toISOString(), by: this.user.id };
    localStorage.setItem('kbn_mau03_appr', JSON.stringify(all));
  },
  async submitMonthForReview() {
    await this.saveMonth();
    this.setApproval(this.user.id, this.year, this.quarter, 'submitted', 'Đã gửi chấm tháng ' + this.month);
    alert('Đã lưu và đánh dấu gửi cấp trên xem (Mẫu 03).');
  },
  classify(total) {
    if (total >= 90) return 'Hoàn thành xuất sắc';
    if (total >= 70) return 'Hoàn thành tốt';
    if (total >= 50) return 'Hoàn thành nhiệm vụ';
    return 'Không hoàn thành';
  },
  mau03View: 'org',
  setMau03View(mode) {
    this.mau03View = mode === 'rank' ? 'rank' : 'org';
    const bOrg = document.getElementById('btnMau03Org');
    const bRank = document.getElementById('btnMau03Rank');
    if (bOrg) bOrg.classList.toggle('is-active', this.mau03View === 'org');
    if (bRank) bRank.classList.toggle('is-active', this.mau03View === 'rank');
    this.renderMau03();
  },
  filterMau03Table() {
    const q = (document.getElementById('mau03Search')?.value || '').trim().toLowerCase();
    const st = document.getElementById('mau03StatusFilter')?.value || '';
    document.querySelectorAll('#mau03Body tr[data-emp]').forEach(tr => {
      const text = (tr.dataset.search || '').toLowerCase();
      const rowSt = tr.dataset.status || '';
      const okQ = !q || text.includes(q);
      const okS = !st || rowSt === st || (st === 'draft' && ['empty', 'draft', 'dept_returned', 'region_returned'].includes(rowSt));
      tr.style.display = (okQ && okS) ? '' : 'none';
    });
  },
  async buildMau03Rows() {
    const allScores = await this.getScoresForYear(this.year);
    const months = this.monthsOfQuarter();
    const evalMap = {};
    const m01Store = this.getMau01Store();
    Object.values(m01Store).forEach(r => {
      if (Number(r.year) === Number(this.year) && Number(r.quarter) === Number(this.quarter)) {
        evalMap[r.employeeId] = r;
      }
    });
    if (this.mustUseAccess()) {
      try {
        if (this.permLevel() !== 'STAFF') {
          const srvEvals = await ServerAPI.listEvals(this.year, this.quarter);
          (srvEvals || []).forEach(r => {
            const off = this.officers.find(o =>
              (r.username && o.id.toLowerCase() === String(r.username).toLowerCase()) ||
              (o.employeeId && Number(o.employeeId) === Number(r.employeeId))
            );
            const empKey = off ? off.id : (r.username || String(r.employeeId));
            evalMap[empKey] = {
              ...(evalMap[empKey] || {}),
              diemChung: r.diemTieuChiChung != null ? Number(r.diemTieuChiChung) : undefined,
              status: r.status || 'draft',
            };
          });
        } else if (this.user.employeeId) {
          const ownEval = await ServerAPI.getEval(this.user.employeeId, this.year, this.quarter);
          if (ownEval) {
            evalMap[this.user.id] = {
              ...(evalMap[this.user.id] || {}),
              diemChung: ownEval.diemTieuChiChung != null ? Number(ownEval.diemTieuChiChung) : undefined,
              status: ownEval.status || 'draft',
            };
          }
        }
      } catch (e) { console.warn('buildMau03Rows evals', e); }
    }
    const flags = window.KB8Workflow ? await KB8Workflow.fetchQuarterFlags(this) : {};

    const rows = [];
    for (const o of this.visibleOfficers()) {
      if (o.role === 'ADMIN') continue;
      const mine = allScores.filter(s => s.employeeId === o.id && Number(s.year) === Number(this.year));
      const oCoef = COEF[o.role] || 1;
      const oLeader = (o.formType === '02a') || (oCoef > 1 && o.role !== 'ADMIN');
      const mPct = months.map(m => {
        const rs = mine.filter(s => Number(s.month) === m);
        return rs.length ? this.calcMonthSummary(rs, oCoef, oLeader).monthRatio : null;
      });
      const vals = mPct.filter(v => v != null);
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      const score70 = avg * 70;
      const ev = evalMap[o.id];
      const hasEvalChung = ev && ev.diemChung != null && Number.isFinite(Number(ev.diemChung));
      const chung = hasEvalChung ? Number(ev.diemChung) : (vals.length ? 28 : 0);
      const total = vals.length || hasEvalChung ? (score70 + chung) : 0;
      const apprKey = o.id + '_' + this.year + '_Q' + this.quarter;
      const appr = this.getApprovals()[apprKey];
      const status = (appr && appr.status) || (ev && ev.status) || (vals.length ? 'draft' : 'empty');
      const flag = flags[o.id] || {};
      const blockedXS = !!(flag.hasDelayedTrongTam || flag.hasDelayedNQ57);
      let classification = vals.length || hasEvalChung ? this.classify(total) : 'Chưa đánh giá';
      let nd335Note = '';
      if (blockedXS && total >= 70) {
        classification = 'Hoàn thành nhiệm vụ';
        nd335Note = flag.hasDelayedNQ57 ? 'Hạ mức: Chậm NV NQ 57-NQ/TW' : 'Hạ mức: Chậm NV Trọng tâm';
      }
      rows.push({
        id: o.id,
        name: o.name,
        title: o.title || o.role,
        dept: o.dept || o.deptCode || '',
        role: o.role,
        mPct, avg, score70, chung, total,
        classification,
        blockedXS,
        nd335Note,
        status,
        note: (appr && appr.note) || ''
      });
    }
    return rows;
  },
  async renderApprove() {
    if (!(this.canApproveDept() || this.canApproveRegion() || this.isSysAdmin())) {
      document.getElementById('approveBody').innerHTML =
        '<div class="alert alert-warn">Chỉ <b>lãnh đạo phòng</b> hoặc <b>lãnh đạo khu vực</b> sử dụng chức năng phê duyệt.</div>';
      return;
    }
    // Tái sử dụng bảng Mẫu 03 + danh sách Mẫu 01
    document.getElementById('approveBody').innerHTML = `
      <div class="alert">Phiếu cấp dưới <b>đã gửi</b> sẽ hiện dưới đây để <b>Duyệt</b> hoặc <b>Trả lại</b> kèm nhận xét.</div>
      <div class="panel" style="margin-bottom:14px">
        <div class="panel-hd"><div><h3>Mẫu 01 · Phiếu cá nhân chờ duyệt</h3><p>Theo phòng / đơn vị trong quyền của bạn</p></div>
          <button class="btn btn-sm" onclick="App.renderApprove()">↻ Làm mới</button>
        </div>
        <div class="panel-bd" id="approveMau01Box"><p class="muted">Đang tải…</p></div>
      </div>
      <div class="panel">
        <div class="panel-hd"><div><h3>Mẫu 03 · Tổng hợp điểm quý</h3><p>Duyệt kết quả chấm tháng trong quý</p></div>
          <button class="btn btn-sm btn-primary" onclick="App.switchTab('mau03')">Mở đầy đủ Mẫu 03</button>
        </div>
        <div class="panel-bd" id="approveMau03Box"></div>
      </div>`;
    // Mẫu 01 list
    try {
      const list = await this.listMau01ForReview();
      const pending = list.filter(r => {
        const o = this.officers.find(x => x.id === r.employeeId);
        return this.canDeptApproveRecord(o, r.status) || this.canRegionApproveRecord(o, r.status);
      });
      const box = document.getElementById('approveMau01Box');
      if (!pending.length) {
        box.innerHTML = '<p class="muted">Không có phiếu Mẫu 01 chờ bạn duyệt.</p>';
      } else {
        box.innerHTML = `<div class="table-wrap"><table class="data">
          <thead><tr><th>STT</th><th>Họ tên</th><th>Phòng</th><th>Tổng</th><th>TT</th><th></th></tr></thead>
          <tbody>${pending.map((r,i) => {
            const o = this.officers.find(x => x.id === r.employeeId) || {};
            const canD = this.canDeptApproveRecord(o, r.status);
            const canR = this.canRegionApproveRecord(o, r.status);
            let act = '';
            if (canD) act += `<button class="btn btn-sm btn-success" onclick="App.approveMau01For('${r.employeeId}','dept_approved')">Duyệt phòng</button>
              <button class="btn btn-sm btn-danger" onclick="App.approveMau01For('${r.employeeId}','dept_returned')">Trả lại</button>`;
            if (canR) act += ` <button class="btn btn-sm btn-success" onclick="App.approveMau01For('${r.employeeId}','region_approved')">Duyệt GĐ</button>
              <button class="btn btn-sm btn-danger" onclick="App.approveMau01For('${r.employeeId}','region_returned')">Trả lại</button>`;
            return `<tr><td>${i+1}</td><td><b>${esc(r.employeeName||o.name||r.employeeId)}</b></td>
              <td>${esc(o.dept||'')}</td><td class="text-center">${r.tong!=null?this.fmtScore(r.tong):'—'}</td>
              <td>${this.mau01StatusLabel(r.status)}</td><td style="white-space:nowrap">${act}</td></tr>`;
          }).join('')}</tbody></table></div>`;
      }
    } catch (e) {
      document.getElementById('approveMau01Box').innerHTML = '<p class="muted">Không tải được Mẫu 01.</p>';
    }
    // Embed mau03 summary rows
    try {
      await this.renderMau03();
      const mau03Table = document.querySelector('#tab-mau03 .table-wrap');
      const dest = document.getElementById('approveMau03Box');
      if (mau03Table && dest) dest.innerHTML = mau03Table.outerHTML;
      else if (dest) dest.innerHTML = '<p class="muted">Xem chi tiết tại menu <b>Mẫu 03 · Tổng hợp</b>.</p>';
    } catch (e) {
      const dest = document.getElementById('approveMau03Box');
      if (dest) dest.innerHTML = '<p class="muted">Mở tab Mẫu 03 để duyệt tổng hợp.</p>';
    }
  },

  async renderMau03() {
    let rows = await this.buildMau03Rows();
    const canDept = this.canApproveDept();
    const canRegion = this.canApproveRegion();
    const xsRows = rows.filter(r => r.classification === 'Hoàn thành xuất sắc');
    const xs = xsRows.length;
    const cap20 = Math.floor(rows.length * 0.2);
    const overCap = rows.length > 0 && xs > cap20;
    const tot = rows.filter(r => r.status !== 'empty').length;
    const avgT = tot ? rows.filter(r => r.status !== 'empty').reduce((a, r) => a + r.total, 0) / tot : 0;

    const capAlert = document.getElementById('mau03CapAlert');
    if (capAlert) {
      if (overCap) {
        capAlert.classList.remove('hidden');
        capAlert.innerHTML = `<b>Cảnh báo vượt trần 20% Xuất sắc (NĐ 335/2025/NĐ-CP):</b> Hiện có <b>${xs}/${rows.length}</b> công chức đạt mức Hoàn thành xuất sắc (tỷ lệ <b>${this.fmtPct(xs / rows.length)}</b>), vượt quá trần tối đa <b>${cap20} người (20%)</b>. Chuyển sang chế độ <b>Xếp hạng &amp; Top 20%</b> để rà soát và điều chỉnh trước khi Giám đốc phê duyệt.`;
      } else {
        capAlert.classList.add('hidden');
        capAlert.innerHTML = '';
      }
    }
    const capText = document.getElementById('mau03CapText');
    if (capText) {
      capText.textContent = `Trần Xuất sắc 20%: ${xs}/${cap20} chỉ tiêu · ${rows.length} nhân sự`;
    }

    document.getElementById('mau03Stats').innerHTML = `
      <div class="kpi-card"><div class="kpi-card-label">Nhân sự tổng hợp</div><div class="kpi-card-value tabular-nums">${rows.length}</div></div>
      <div class="kpi-card ${overCap ? 'rating' : 'ok'}"><div class="kpi-card-label">Xuất sắc / Trần 20%</div><div class="kpi-card-value tabular-nums">${xs} / ${cap20}</div><div class="kpi-card-sub">${rows.length ? this.fmtPct(xs / rows.length) : '0%'} tổng nhân sự</div></div>
      <div class="kpi-card score"><div class="kpi-card-label">Đã có dữ liệu</div><div class="kpi-card-value tabular-nums">${tot}</div></div>
      <div class="kpi-card"><div class="kpi-card-label">TB tổng quý</div><div class="kpi-card-value tabular-nums">${this.fmtScore(avgT)}</div></div>`;

    const rankedIds = [...rows]
      .filter(r => r.total >= 90 && !r.blockedXS)
      .sort((a, b) => b.total - a.total)
      .slice(0, cap20)
      .map(r => r.id);
    const topSet = new Set(rankedIds);

    if (this.mau03View === 'rank') {
      rows = [...rows].sort((a, b) => b.total - a.total);
    }

    document.getElementById('mau03Body').innerHTML = rows.map((r, i) => {
      const stLabel = this.statusLabel(r.status);
      const stClass = { empty: 'status-draft', draft: 'status-draft', submitted: 'status-submitted', dept_approved: 'status-submitted', region_approved: 'status-approved', approved: 'status-approved', dept_returned: 'status-rejected', region_returned: 'status-rejected', rejected: 'status-rejected' }[r.status] || '';
      const pct = v => v == null ? '—' : this.fmtPct(v, false);
      let actions = '';
      const mine = r.id === this.user.id;
      if (mine && ['draft', 'empty', 'dept_returned', 'region_returned', 'rejected'].includes(r.status)) {
        actions += `<button class="btn btn-sm btn-amber" onclick="App.approveMau03('${r.id}','submitted')">Gửi LĐ phòng</button>`;
      }
      if (canDept && r.status === 'submitted' && this.officers.find(o => o.id === r.id)?.deptCode === this.user.deptCode) {
        actions += ` <button class="btn btn-sm btn-success" onclick="App.approveMau03('${r.id}','dept_approved')">Duyệt (phòng)</button>
                     <button class="btn btn-sm btn-danger" onclick="App.approveMau03('${r.id}','dept_returned')">Trả lại</button>`;
      }
      if (canRegion && (r.status === 'dept_approved' || r.status === 'submitted')) {
        actions += ` <button class="btn btn-sm btn-success" onclick="App.approveMau03('${r.id}','region_approved')">Duyệt (KV)</button>
                     <button class="btn btn-sm btn-danger" onclick="App.approveMau03('${r.id}','region_returned')">Trả lại (KV)</button>`;
      }
      if (mine && this.isPrintReady(r.status)) {
        actions += ` <button class="btn btn-sm btn-primary" onclick="App.printStaffPacket('${r.id}')">🖨️ In nộp</button>`;
      }
      const inTop20 = topSet.has(r.id);
      const rankMeta = this.mau03View === 'rank'
        ? (inTop20 ? ' · Top 20%' : (r.classification === 'Hoàn thành xuất sắc' ? ' · Vượt trần 20%' : ''))
        : '';
      const xlSub = r.nd335Note ? `<br><small style="color:#b91c1c">${esc(r.nd335Note)}</small>` : (rankMeta ? `<br><small class="muted">${esc(rankMeta.slice(3))}</small>` : '');
      const rowWarn = r.blockedXS || (r.classification === 'Hoàn thành xuất sắc' && overCap && !inTop20);
      return `<tr class="${rowWarn ? 'kb-row-warn' : ''}" data-emp="${esc(r.id)}" data-status="${esc(r.status)}" data-search="${esc(r.name + ' ' + r.title + ' ' + r.dept + ' ' + r.classification)}">
        <td class="text-center tabular-nums">${this.mau03View === 'rank' ? '#' + (i + 1) : (i + 1)}</td>
        <td><b>${esc(r.name)}</b></td>
        <td>${esc(r.title)}${r.dept ? ' · ' + esc(r.dept) : ''}</td>
        <td class="text-right tabular-nums">${pct(r.mPct[0])}</td>
        <td class="text-right tabular-nums">${pct(r.mPct[1])}</td>
        <td class="text-right tabular-nums">${pct(r.mPct[2])}</td>
        <td class="text-right fw-bold tabular-nums">${pct(r.avg)}</td>
        <td class="text-right tabular-nums">${this.fmtScore(r.score70)}</td>
        <td class="text-right tabular-nums">${this.fmtNum(r.chung)}</td>
        <td class="text-right fw-bold tabular-nums">${this.fmtScore(r.total)}</td>
        <td>${esc(r.classification)}${xlSub}</td>
        <td class="${stClass}">${esc(stLabel)}</td>
        <td style="white-space:nowrap">${actions}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="13" class="text-center muted">Chưa có nhân sự</td></tr>';
    this.filterMau03Table();
  },
async printStaffPacket(empId) {
    const year = this.year, quarter = this.quarter;
    const key = empId + '_' + year + '_Q' + quarter;
    const st = (this.getApprovals()[key] || {}).status || 'draft';
    if (empId === this.user.id && !this.isPrintReady(st) && this.permLevel() === 'STAFF') {
      alert('Chưa đủ bước duyệt (LĐ phòng / LĐ khu vực). Hoàn tất phê duyệt rồi in để ký nộp.');
      return;
    }
    const sel = document.getElementById('rptOfficer');
    if (sel) { sel.value = empId; }
    this.switchTab('reports');
    await this.renderReportPreview();
    this.printReportPreview();
  },
  async approveMau03(empId, status) {
    let note = '';
    if (status.includes('returned') || status === 'rejected') {
      note = prompt('Ý kiến nhận xét / lý do trả lại (theo vị trí thẩm quyền):', '') || 'Yêu cầu chỉnh sửa';
    } else if (status.includes('approved')) {
      note = prompt('Ý kiến nhận xét khi duyệt (có thể để trống):', 'Nhất trí với kết quả tự chấm điểm') || 'Nhất trí với kết quả tự chấm điểm';
    }
    this.setApproval(empId, this.year, this.quarter, status, note);
    if (this.mustUseAccess()) {
      try {
        const off = this.officers.find(o => o.id === empId);
        const empNum = off && off.employeeId ? off.employeeId : (empId === this.user.id ? this.user.employeeId : 0);
        if (empNum) {
          const existing = await ServerAPI.getEval(empNum, this.year, this.quarter);
          if (existing) {
            await ServerAPI.saveEval({
              employeeId: empNum,
              year: this.year,
              quarter: this.quarter,
              chungJson: JSON.stringify(existing.chung || {}),
              diemTieuChiChung: existing.diemTieuChiChung || 0,
              diemTB3Thang: existing.diemTB3Thang || 0,
              diemKetQuaNV: existing.diemKetQuaNV || 0,
              tongDiem: existing.tongDiem || 0,
              xepLoai: existing.xepLoai || '',
              uuDiem: existing.uuDiem || '',
              hanChe: existing.hanChe || '',
              yKienLanhDao: note || existing.yKienLanhDao || '',
              status
            });
          }
        }
      } catch (e) { console.warn('approveMau03 server sync', e); }
    }
    if (window.KB8Workflow && KB8Workflow.toast) {
      KB8Workflow.toast('Đã cập nhật trạng thái: ' + this.statusLabel(status), false);
    }
    this.renderMau03();
  },

  async printMau03() {
    const rows = await this.buildMau03Rows();
    const months = this.monthsOfQuarter();
    const hdrHtml = (window.KB8Excel && KB8Excel.officialHeaderHtml)
      ? KB8Excel.officialHeaderHtml({
          formCode: 'Mẫu số 03',
          unitName: this.user?.dept || 'ĐƠN VỊ',
          title: `BẢNG TỔNG HỢP KẾT QUẢ THEO DÕI, ĐÁNH GIÁ QUÝ ${this.quarter} NĂM ${this.year}`,
          subtitle: 'Kèm kiểm soát điều kiện Trọng tâm / NQ 57-NQ/TW & Trần 20% Xuất sắc (NĐ 335/2025/NĐ-CP)',
        })
      : `<h1>Mẫu số 03<br>BẢNG TỔNG HỢP KẾT QUẢ THEO DÕI, ĐÁNH GIÁ QUÝ ${this.quarter} NĂM ${this.year}</h1>`;
    const w = window.open('', '_blank', 'width=1160,height=800');
    if (!w) { alert('Trình duyệt đang chặn cửa sổ in.'); return; }
    w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Mẫu 03</title>
      <style>
        @page{size:A4 landscape;margin:10mm}
        body{font-family:"Times New Roman",serif;font-size:10.5pt;margin:14px;color:#000}
        table:not(.doc-tieu-ngu){width:100%;border-collapse:collapse;font-size:9.5pt;margin-top:8px}
        table:not(.doc-tieu-ngu) th,table:not(.doc-tieu-ngu) td{border:1px solid #000;padding:4px 5px}
        table:not(.doc-tieu-ngu) th{background:#eee;text-align:center}
        .doc-tieu-ngu td{border:none !important}
        .sign{display:flex;justify-content:space-between;margin-top:28px;text-align:center;padding:0 36px}
        @media print{.no-print{display:none}}
      </style></head><body>
      <div class="no-print"><button onclick="print()" style="padding:7px 14px;cursor:pointer">🖨️ In / Lưu PDF</button></div>
      ${hdrHtml}
      <table><thead><tr>
        <th>STT</th><th>Họ và tên</th><th>Chức vụ / Đơn vị</th>
        <th>T${months[0]} %</th><th>T${months[1]} %</th><th>T${months[2]} %</th><th>TB %</th>
        <th>NV /70</th><th>Chung /30</th><th>Tổng</th><th>Xếp loại</th>
      </tr></thead><tbody>
      ${rows.map((r, i) => `<tr>
        <td style="text-align:center">${i + 1}</td><td>${esc(r.name)}</td><td>${esc(r.title)}${r.dept ? ' · ' + esc(r.dept) : ''}</td>
        <td style="text-align:center">${r.mPct[0] == null ? '' : this.fmtPct(r.mPct[0], false)}</td>
        <td style="text-align:center">${r.mPct[1] == null ? '' : this.fmtPct(r.mPct[1], false)}</td>
        <td style="text-align:center">${r.mPct[2] == null ? '' : this.fmtPct(r.mPct[2], false)}</td>
        <td style="text-align:center">${this.fmtPct(r.avg, false)}</td>
        <td style="text-align:center">${this.fmtScore(r.score70)}</td>
        <td style="text-align:center">${this.fmtNum(r.chung)}</td>
        <td style="text-align:center"><b>${this.fmtScore(r.total)}</b></td>
        <td>${esc(r.classification)}</td></tr>`).join('')}
      </tbody></table>
      <div class="sign">
        <div><b>NGƯỜI LẬP BIỂU</b><br><i>(Ký, ghi rõ họ tên)</i><br><br><br><b>${esc(this.user?.name || '')}</b></div>
        <div>………, ngày … tháng … năm ${this.year}<br><b>THỦ TRƯỞNG ĐƠN VỊ</b><br><i>(Ký, ghi rõ họ tên)</i></div>
      </div></body></html>`);
    w.document.close();
  },
  async exportMau03Excel() {
    const rows = await this.buildMau03Rows();
    const months = this.monthsOfQuarter();
    if (window.KB8Excel && typeof window.JSZip === 'function') {
      await KB8Excel.exportMau03Xlsx({
        rows,
        months,
        year: this.year,
        quarter: this.quarter,
        user: this.user
      });
      if (window.KB8Workflow) KB8Workflow.toast('Đã xuất Mẫu 03 (.xlsx) giữ nguyên công thức & định dạng.');
      return;
    }
    alert('Không tìm thấy mô-đun xuất .xlsx (jszip.min.js / kb8-excel-io.js).');
  },


  initReportTab() {
    const sel = document.getElementById('rptOfficer');
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = this.visibleOfficers().map(o =>
      `<option value="${o.id}">${esc(o.name)}</option>`).join('');
    if (cur && [...sel.options].some(o => o.value === cur)) sel.value = cur;
    else if (this.user) sel.value = this.user.id;
    const y = document.getElementById('rptYear');
    const q = document.getElementById('rptQuarter');
    if (y) y.value = String(this.year || 2026);
    if (q) q.value = String(this.quarter || 4);
    this.renderReportPreview();
  },

  async renderReportPreview() {
    const box = document.getElementById('reportPreview');
    if (!box) return;
    const empId = document.getElementById('rptOfficer')?.value || this.user?.id;
    const year = +(document.getElementById('rptYear')?.value || this.year);
    const quarter = +(document.getElementById('rptQuarter')?.value || this.quarter);
    const officer = this.officers.find(o => o.id === empId) || this.user;
    if (!officer) { box.innerHTML = '<p class="muted">Chưa chọn công chức.</p>'; return; }

    const all = await this.getScoresForYear(year);
    const months = [(quarter - 1) * 3 + 1, (quarter - 1) * 3 + 2, (quarter - 1) * 3 + 3];
    const letters = ['A', 'B', 'C'];
    const coef = Number(officer.coef || COEF[officer.role]) || 1;
    const leader = (officer.formType === '02a') || (coef > 1 && officer.role !== 'ADMIN');
    const mau = leader ? '02a' : '02b';

    const byMonth = {};
    months.forEach(m => { byMonth[m] = all.filter(s => s.employeeId === empId && s.year === year && s.month === m); });
    const monthsWithData = months.filter(m => byMonth[m].length);
    const monthScores = {};

    const fmt = (n) => (n == null || isNaN(n)) ? '' : this.fmtNum(n);
    const pct = (n) => (n == null || isNaN(n)) ? '' : this.fmtPct(n);

    let body = '';
    months.forEach((m, idx) => {
      const rows = byMonth[m];
      body += `<div class="sec-title">${letters[idx]}. CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ TRONG THÁNG ${m}/${year}</div>`;
      if (!rows.length) {
        body += `<p class="muted" style="font-family:inherit">Chưa có dữ liệu chấm tháng ${m}.</p>`;
        return;
      }
      if (leader) {
        body += `<table class="form-table"><thead>
          <tr>
            <th rowspan="2">STT</th><th rowspan="2">Nhiệm vụ</th><th rowspan="2">Công việc chi tiết</th><th rowspan="2">Sản phẩm đầu ra</th>
            <th rowspan="2">Điểm Bộ tiêu chí</th><th rowspan="2">Điểm × HS (${coef})</th>
            <th colspan="3">Chấm điểm số lượng</th>
            <th colspan="3">Chất lượng (trừ 25%/lần)</th>
            <th colspan="3">Tiến độ (trừ 25%/lần)</th>
            <th rowspan="2">KQ lĩnh vực %</th><th rowspan="2">Tổ chức %</th><th rowspan="2">Đoàn kết %</th><th rowspan="2">Ghi chú</th>
          </tr>
          <tr>
            <th>HT</th><th>KHT</th><th>Điểm %</th>
            <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
            <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
          </tr>
          <tr>
            <th>(1)</th><th>(2)</th><th>(3)</th><th>(4)</th><th>(5)</th><th>(6)</th>
            <th>(7)</th><th>(8)=(6)-(7)</th><th>(9)=(7)/(6)</th>
            <th>(10)</th><th>(11)</th><th>(12)=(11)/(6)</th>
            <th>(13)</th><th>(14)</th><th>(15)=(14)/(6)</th>
            <th>(16)</th><th>(17)</th><th>(18)</th><th>(19)</th>
          </tr></thead><tbody>`;
      } else {
        body += `<table class="form-table"><thead>
          <tr>
            <th rowspan="2">STT</th><th rowspan="2">Nhiệm vụ</th><th rowspan="2">Công việc chi tiết</th><th rowspan="2">Sản phẩm đầu ra</th>
            <th rowspan="2">Điểm Bộ tiêu chí</th>
            <th colspan="3">Chấm điểm số lượng</th>
            <th colspan="3">Chất lượng (trừ 25%/lần)</th>
            <th colspan="3">Tiến độ (trừ 25%/lần)</th>
            <th rowspan="2">Ghi chú</th>
          </tr>
          <tr>
            <th>HT</th><th>KHT</th><th>Điểm %</th>
            <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
            <th>Số lần</th><th>Điểm còn</th><th>Điểm %</th>
          </tr>
          <tr>
            <th>(1)</th><th>(2)</th><th>(3)</th><th>(4)</th><th>(5)</th>
            <th>(6)</th><th>(7)=(5)-(6)</th><th>(8)=(6)/(5)</th>
            <th>(9)</th><th>(10)</th><th>(11)=(10)/(5)</th>
            <th>(12)</th><th>(13)</th><th>(14)=(13)/(5)</th><th>(15)</th>
          </tr></thead><tbody>`;
      }

      const sum = this.calcMonthSummary(rows, coef, leader);
      let lastNv = null;
      let nvIdx = 0;

      rows.forEach(s => {
        const nvName = (s.nhiemVu || '').trim() || 'Nhiệm vụ chuyên môn';
        const showNv = nvName !== lastNv;
        if (showNv) { nvIdx++; lastNv = nvName; }
        const c = this.calcRow(s, coef, leader);
        const errN = Math.max(0, Number(s.errors) || 0);
        const delN = Math.max(0, Number(s.delays) || 0);

        if (leader) {
          body += `<tr>
            <td style="text-align:center">${showNv ? nvIdx : ''}</td>
            <td style="font-weight:${showNv ? '700' : '400'}">${showNv ? esc(nvName) : ''}</td>
            <td>${esc(s.congViec || '')}</td><td>${esc(s.sanPham || '')}</td>
            <td style="text-align:right">${fmt(c.diemGoc)}</td><td style="text-align:right">${fmt(c.diemSau)}</td>
            <td style="text-align:right">${fmt(c.sl)}</td><td style="text-align:right">${fmt(c.kht)}</td><td style="text-align:center">${pct(c.tyLeSL)}</td>
            <td style="text-align:center">${errN}</td><td style="text-align:right">${fmt(c.clRemain)}</td><td style="text-align:center">${pct(c.tyLeCL)}</td>
            <td style="text-align:center">${delN}</td><td style="text-align:right">${fmt(c.tdRemain)}</td><td style="text-align:center">${pct(c.tyLeTD)}</td>
            <td style="text-align:center">${pct(c.lv)}</td><td style="text-align:center">${pct(c.tc)}</td><td style="text-align:center">${pct(c.dk)}</td>
            <td>${esc(s.ghiChu || '')}</td></tr>`;
        } else {
          body += `<tr>
            <td style="text-align:center">${showNv ? nvIdx : ''}</td>
            <td style="font-weight:${showNv ? '700' : '400'}">${showNv ? esc(nvName) : ''}</td>
            <td>${esc(s.congViec || '')}</td><td>${esc(s.sanPham || '')}</td>
            <td style="text-align:right">${fmt(c.diemGoc)}</td>
            <td style="text-align:right">${fmt(c.sl)}</td><td style="text-align:right">${fmt(c.kht)}</td><td style="text-align:center">${pct(c.tyLeSL)}</td>
            <td style="text-align:center">${errN}</td><td style="text-align:right">${fmt(c.clRemain)}</td><td style="text-align:center">${pct(c.tyLeCL)}</td>
            <td style="text-align:center">${delN}</td><td style="text-align:right">${fmt(c.tdRemain)}</td><td style="text-align:center">${pct(c.tyLeTD)}</td>
            <td>${esc(s.ghiChu || '')}</td></tr>`;
        }
      });

      const score = sum.monthRatio;
      monthScores[m] = score;

      if (leader) {
        body += `<tr style="font-weight:700;background:#f1f5f9">
          <td></td><td colspan="3">Tổng điểm tháng ${m}</td>
          <td style="text-align:right">${fmt(sum.sumGoc)}</td><td style="text-align:right">${fmt(sum.sumBase)}</td>
          <td style="text-align:right">${fmt(sum.sumHT)}</td><td style="text-align:right">${fmt(sum.sumKHT)}</td><td style="text-align:center">${pct(sum.pctSL)}</td>
          <td style="text-align:center">${sum.sumErr}</td><td style="text-align:right">${fmt(sum.sumCL)}</td><td style="text-align:center">${pct(sum.pctCL)}</td>
          <td style="text-align:center">${sum.sumDel}</td><td style="text-align:right">${fmt(sum.sumTD)}</td><td style="text-align:center">${pct(sum.pctTD)}</td>
          <td style="text-align:center">${pct(sum.avgLV)}</td><td style="text-align:center">${pct(sum.avgTC)}</td><td style="text-align:center">${pct(sum.avgDK)}</td>
          <td></td></tr>
          <tr style="font-weight:700;background:#fef9e7">
          <td></td><td colspan="3">Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${m} = (9+12+15+16+17+18)/6</td>
          <td colspan="15" style="text-align:center">${this.fmtPct(score)}</td>
          </tr></tbody></table>`;
      } else {
        body += `<tr style="font-weight:700;background:#f1f5f9">
          <td></td><td colspan="3">Tổng điểm tháng ${m}</td>
          <td style="text-align:right">${fmt(sum.sumGoc)}</td>
          <td style="text-align:right">${fmt(sum.sumHT)}</td><td style="text-align:right">${fmt(sum.sumKHT)}</td><td style="text-align:center">${pct(sum.pctSL)}</td>
          <td style="text-align:center">${sum.sumErr}</td><td style="text-align:right">${fmt(sum.sumCL)}</td><td style="text-align:center">${pct(sum.pctCL)}</td>
          <td style="text-align:center">${sum.sumDel}</td><td style="text-align:right">${fmt(sum.sumTD)}</td><td style="text-align:center">${pct(sum.pctTD)}</td>
          <td></td></tr>
          <tr style="font-weight:700;background:#fef9e7">
          <td></td><td colspan="3">Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${m} = (8+11+14)/3</td>
          <td colspan="11" style="text-align:center">${this.fmtPct(score)}</td>
          </tr></tbody></table>`;
      }
    });

    // Section D quarter
    const scored = months.map(m => monthScores[m]).filter(v => v != null);
    const avgQ = scored.length ? scored.reduce((a, b) => a + b, 0) / scored.length : 0;
    const classify = (x) => {
      const t = x * 100;
      if (t >= 90) return 'Hoàn thành xuất sắc nhiệm vụ';
      if (t >= 70) return 'Hoàn thành tốt nhiệm vụ';
      if (t >= 50) return 'Hoàn thành nhiệm vụ';
      return 'Không hoàn thành nhiệm vụ';
    };
    body += `<div class="sec-title">D. CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ TRONG QUÝ ${quarter}/${year}</div>
      <table class="form-table"><thead><tr><th>Tháng</th><th>Điểm tiêu chí tháng</th><th>Xếp loại</th></tr></thead><tbody>
      ${months.map(m => {
        const s = monthScores[m];
        return `<tr><td>Tháng ${m}/${year}</td><td style="text-align:center">${s == null ? '—' : this.fmtPct(s)}</td><td>${s == null ? '—' : classify(s)}</td></tr>`;
      }).join('')}
      <tr style="font-weight:700;background:#fef9e7"><td>Điểm trung bình quý</td>
        <td style="text-align:center">${scored.length ? this.fmtPct(avgQ) : '—'}</td>
        <td>${scored.length ? classify(avgQ) : '—'}</td></tr>
      </tbody></table>
      <div style="display:flex;justify-content:space-between;margin-top:26px;text-align:center;padding:0 36px">
        <div>
          <div style="font-weight:700">XÁC NHẬN CỦA LÃNH ĐẠO ĐƠN VỊ</div>
          <div class="hint">(Ký, ghi rõ họ tên)</div>
        </div>
        <div>
          <div>………, ngày … tháng … năm ${year}</div>
          <div style="font-weight:700">CÔNG CHỨC TỰ CHẤM ĐIỂM</div>
          <div class="hint">(Ký, ghi rõ họ tên)</div>
          <div style="margin-top:40px;font-weight:700">${esc(officer.name)}</div>
        </div>
      </div>`;

    const hdrHtml = (window.KB8Excel && KB8Excel.officialHeaderHtml)
      ? KB8Excel.officialHeaderHtml({
          formCode: `Mẫu số ${mau}: ${leader ? 'Dành cho công chức giữ chức vụ lãnh đạo' : 'Dành cho công chức không giữ chức vụ lãnh đạo'}`,
          unitName: officer.dept || 'ĐƠN VỊ',
          title: 'BIỂU CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ',
          subtitle: `Quý ${quarter} năm ${year}`,
        })
      : `<div class="doc-title">BIỂU CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ</div>`;

    box.innerHTML = `
      ${hdrHtml}
      <div class="doc-meta">
        <div>
          <div>Họ và tên: <b>${esc(officer.name)}</b> — Chức vụ: <b>${esc(officer.title || officer.role || '')}</b></div>
          <div>Đơn vị công tác: <b>${esc(officer.dept || '')}</b></div>
        </div>
        <div style="text-align:right">
          <div>Mã VTVL: <b>${esc(officer.maVTVL || '—')}</b>${leader ? ` — Hệ số: <b>×${coef}</b>` : ''}</div>
          <div>Kỳ đánh giá: Quý ${quarter}/${year}</div>
        </div>
      </div>
      ${body}`;

    const badges = document.getElementById('rptBadges');
    if (badges) {
      badges.innerHTML = `
        <span class="chip">Mẫu ${mau}${leader ? ' · ×' + coef : ''}</span>
        <span class="chip">${monthsWithData.length}/3 tháng có dữ liệu</span>
        <span class="chip ok">Điểm quý: ${scored.length ? this.fmtPct(avgQ) : '—'}</span>`;
    }
    this._reportCtx = { empId, year, quarter, officer, leader, mau };
  },

  printReportPreview() {
    const el = document.getElementById('reportPreview');
    if (!el || !el.innerHTML.trim()) { alert('Chưa có bản xem trước.'); return; }
    const ctx = this._reportCtx;
    if (ctx) {
      const key = ctx.empId + '_' + ctx.year + '_Q' + ctx.quarter;
      const st = (this.getApprovals()[key] || {}).status || 'draft';
      const isSelf = ctx.empId === this.user.id;
      if (isSelf && !this.isPrintReady(st) && this.permLevel() === 'STAFF') {
        if (!confirm('Phiếu chưa được lãnh đạo phòng/khu vực duyệt. Vẫn in bản nháp?')) return;
      }
    }
    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) { alert('Trình duyệt đang chặn cửa sổ in.'); return; }
    w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>In báo cáo 02a/02b</title>
      <style>
        @page{size:A4 landscape;margin:10mm}
        body{font-family:"Times New Roman",Times,serif;font-size:10.5pt;margin:12px;color:#000}
        table:not(.doc-tieu-ngu){width:100%;border-collapse:collapse;font-size:8.5pt;margin:6px 0}
        table:not(.doc-tieu-ngu) th,table:not(.doc-tieu-ngu) td{border:1px solid #000;padding:3px 4px;vertical-align:middle}
        table:not(.doc-tieu-ngu) th{background:#f1f5f9;font-weight:700;text-align:center}
        .doc-tieu-ngu td{border:none !important}
        .doc-meta{display:flex;justify-content:space-between;gap:12px;margin:8px 0 10px;font-size:10.5pt}
        .sec-title{font-weight:700;text-transform:uppercase;margin:12px 0 6px;font-size:11pt}
        .hint{font-style:italic;font-size:10pt}
        @media print{body{margin:0}}
      </style></head><body>${el.innerHTML}
      <script>onload=function(){print()}<\/script></body></html>`);
    w.document.close();
  },

  async exportExcelFromReport() {
    // reuse exportExcel but for selected officer context
    const ctx = this._reportCtx;
    if (!ctx) { await this.renderReportPreview(); }
    const prevUser = this.user;
    const prevY = this.year, prevQ = this.quarter;
    try {
      if (this._reportCtx) {
        this.user = this.officers.find(o => o.id === this._reportCtx.empId) || this.user;
        this.year = this._reportCtx.year;
        this.quarter = this._reportCtx.quarter;
      }
      await this.exportExcel();
    } finally {
      this.user = prevUser;
      this.year = prevY;
      this.quarter = prevQ;
    }
  },

  onPeriodChange() {
    const cur = currentPeriod();
    this.year = +document.getElementById('pfYear').value || cur.year;
    this.quarter = +document.getElementById('pfQuarter').value || cur.quarter;
    this.month = +document.getElementById('pfMonth').value || cur.month;
    // Đồng bộ quý theo tháng nếu user chỉ đổi tháng (tuỳ chọn: giữ quý user chọn)
    // Nếu tháng không thuộc quý đang chọn → chỉnh quý cho khớp
    const qFromMonth = Math.ceil(this.month / 3);
    if (qFromMonth !== this.quarter) {
      // Ưu tiên tháng: cập nhật quý theo tháng đang chọn
      this.quarter = qFromMonth;
      const pfQ = document.getElementById('pfQuarter');
      if (pfQ) pfQ.value = String(this.quarter);
    }
    this.syncPeriodSelectors();
    this.updatePeriodChip();
    this.loadMonthRows();
    if (typeof this.renderDashboard === 'function' && document.getElementById('tab-dashboard')?.classList.contains('active')) {
      this.renderDashboard();
    }
    if (window.KB8Workflow && document.getElementById('tab-workflow')?.classList.contains('active')) {
      KB8Workflow.renderWorkflow(this);
    }
    if (window.KB8Workflow && document.getElementById('tab-quarter-plan')?.classList.contains('active')) {
      KB8Workflow.renderQuarterPlan(this, true);
    }
    if (window.KB8Workflow && document.getElementById('tab-quarter-res')?.classList.contains('active')) {
      KB8Workflow.renderQuarterResults(this, true);
    }
    if (document.getElementById('tab-eval')?.classList.contains('active')) {
      this.renderEval();
    }
    if (document.getElementById('tab-mau03')?.classList.contains('active')) {
      this.renderMau03();
    }
  }
};

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}
function parseCSVLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { q = !q; continue; }
    if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out;
}
function downloadBlob(text, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = name; a.click();
}

document.addEventListener('DOMContentLoaded', () => App.init());
window.App = App;
