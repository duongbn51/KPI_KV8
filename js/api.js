/**
 * Lớp API client–server (MS Access qua Classic ASP)
 * Tự bật khi trang được mở từ http(s):// (IIS), không phải file://
 */
window.ServerAPI = {
  base: (function () {
    // /index.html -> /asp_api/ ; /kbn/.../ -> /kbn/.../asp_api/
    var path = (location.pathname || '/').replace(/\\/g, '/');
    var dir = path.replace(/[^/]*$/, '');
    if (!dir) dir = '/';
    return dir + 'asp_api/';
  })(),
  enabled: location.protocol === 'http:' || location.protocol === 'https:',

  async pingAsp() {
    const res = await fetch(this.base + 'ping.asp', { cache: 'no-store' });
    const text = await res.text();
    return this.parseJsonResponse(res, text);
  },

  async parseJsonResponse(res, text) {
    const raw = (text || '').trim();
    if (!raw) throw new Error('API trả về rỗng (HTTP ' + res.status + ')');
    try { return JSON.parse(raw); } catch (e) {
      if (/<!DOCTYPE|<html/i.test(raw)) {
        throw new Error('ASP_NOT_JSON');
      }
      throw new Error('API không phải JSON (HTTP ' + res.status + ')');
    }
  },

  async getLoginDirectory() {
    const res = await fetch(this.base + 'api_login.asp?action=directory', { cache: 'no-store', credentials: 'same-origin' });
    const text = await res.text();
    const data = await this.parseJsonResponse(res, text);
    if (!data.ok) throw new Error(data.error || 'Không tải được danh sách phòng/tài khoản');
    return { departments: data.departments || [], officers: data.officers || [] };
  },

  async login(username, password) {
    const body = new URLSearchParams({ username, password });
    const res = await fetch(this.base + 'api_login.asp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body.toString(), cache: 'no-store', credentials: 'same-origin'
    });
    const text = await res.text();
    const data = await this.parseJsonResponse(res, text);
    if (!data.ok) throw new Error(data.error || 'Đăng nhập thất bại');
    return data.user;
  },
  async logout() {
    try { await fetch(this.base + 'api_logout.asp', { method: 'POST', cache: 'no-store', credentials: 'same-origin' }); } catch (e) {}
  },

  async listScores(employeeId, year, month, username) {
    let url = this.base + 'api_scores.asp?action=list';
    if (employeeId) url += '&employeeId=' + encodeURIComponent(employeeId);
    if (year) url += '&year=' + encodeURIComponent(year);
    if (month) url += '&month=' + encodeURIComponent(month);
    if (username) url += '&username=' + encodeURIComponent(username);
    const res = await fetch(url, { cache: 'no-store' });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) {
      throw new Error('listScores không JSON');
    }
    if (!data.ok) throw new Error(data.error || 'Lỗi đọc điểm');
    return data.rows || [];
  },

  async backupAccess(action) {
    const url = this.base + 'api_backup.asp?action=' + encodeURIComponent(action || 'copy');
    const res = await fetch(url, { cache: 'no-store' });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Lỗi sao lưu');
    return data;
  },

  async admin(action, payload = {}) {
    const body = new URLSearchParams();
    body.set('action', action);
    Object.keys(payload).forEach(k => body.set(k, payload[k] == null ? '' : String(payload[k])));
    const res = await fetch(this.base + 'api_admin.asp?action=' + encodeURIComponent(action), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body.toString()
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Lỗi admin API');
    return data;
  },
  listDepartments() { return this.admin('list_departments').then(d => d.rows || []); },
  saveDepartment(p) { return this.admin('save_department', p); },
  deleteDepartment(code) { return this.admin('delete_department', { code }); },
  listOfficers() { return this.admin('list_officers').then(d => d.rows || []); },
  saveOfficer(p) { return this.admin('save_officer', p); },
  deleteOfficer(id) { return this.admin('delete_officer', { id }); },

  async evalApi(action, payload = {}) {
    const body = new URLSearchParams();
    body.set('action', action);
    Object.keys(payload).forEach(k => body.set(k, payload[k] == null ? '' : String(payload[k])));
    const res = await fetch(this.base + 'api_eval.asp?action=' + encodeURIComponent(action), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body.toString()
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Lỗi Mẫu 01 API');
    return data;
  },
  getEval(employeeId, year, quarter) {
    return this.evalApi('get', { employeeId, year, quarter }).then(d => d.row);
  },
  saveEval(payload) { return this.evalApi('save', payload); },
  listEvals(year, quarter) { return this.evalApi('list', { year, quarter }).then(d => d.rows || []); },

  async clearMonth(payload = {}) {
    const body = new URLSearchParams();
    body.set('action', 'clear_month');
    Object.keys(payload).forEach(k => body.set(k, payload[k] == null ? '' : String(payload[k])));
    const res = await fetch(this.base + 'api_scores.asp?action=clear_month', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body.toString(),
      credentials: 'same-origin'
    });
    const text = await res.text();
    const data = await this.parseJsonResponse(res, text);
    if (!data.ok) throw new Error(data.error || 'Lỗi làm mới tháng');
    return data;
  },

  async saveScore(payload) {
    const body = new URLSearchParams();
    body.set('action', 'save');
    Object.keys(payload).forEach(k => body.set(k, payload[k] == null ? '' : String(payload[k])));
    const res = await fetch(this.base + 'api_scores.asp?action=save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body.toString(),
      credentials: 'same-origin'
    });
    const text = await res.text();
    const data = await this.parseJsonResponse(res, text);
    if (!data.ok) throw new Error(data.error || 'Lỗi lưu điểm');
    return data;
  },

  async plansApi(action, payload = {}) {
    const body = new URLSearchParams();
    body.set('action', action);
    Object.keys(payload).forEach(k => body.set(k, payload[k] == null ? '' : String(payload[k])));
    const res = await fetch(this.base + 'api_plans.asp?action=' + encodeURIComponent(action), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body.toString(),
      credentials: 'same-origin'
    });
    const text = await res.text();
    const data = await this.parseJsonResponse(res, text);
    if (!data.ok) throw new Error(data.error || 'Lỗi kế hoạch Quý API');
    return data;
  },
  getPlan(params) { return this.plansApi('get_plan', params).then(d => d.doc); },
  savePlan(params) { return this.plansApi('save_plan', params); },
  extractM01(params) { return this.plansApi('extract_m01', params).then(d => d.tasks || []); },
  listQuarterFlags(year, quarter) { return this.plansApi('list_quarter_flags', { year, quarter }).then(d => d.flags || {}); },
  getChecklist(year, quarter) { return this.plansApi('get_checklist', { year, quarter }).then(d => d.state || {}); },
  saveChecklist(year, quarter, stateObj) {
    return this.plansApi('save_checklist', { year, quarter, stateJson: JSON.stringify(stateObj || {}) });
  }
};

