/* KB8 SMART ACCOUNTANT · UI enhancements, compatible with legacy browsers supported by Server 2012 R2 clients */
(function () {
  'use strict';
  var root, input, results, entries = [], active = 0;
  function collect() {
    entries = Array.prototype.slice.call(document.querySelectorAll('#mainNav .nav-item[data-tab]')).map(function (el) {
      return { tab: el.getAttribute('data-tab'), label: (el.querySelector('.nav-label') || el).textContent.trim(), section: (el.closest('.nav-group') && el.closest('.nav-group').querySelector('.nav-section') || {}).textContent || 'Chức năng', el: el };
    });
  }
  function render(q) {
    if (!results) return;
    q = (q || '').toLocaleLowerCase('vi');
    var found = entries.filter(function (x) { return !q || (x.label + ' ' + x.section + ' ' + x.tab).toLocaleLowerCase('vi').indexOf(q) >= 0; }).slice(0, 12);
    if (active >= found.length) active = 0;
    results.innerHTML = found.length ? found.map(function (x, i) {
      return '<button type="button" class="kb8-command-item' + (i === active ? ' is-active' : '') + '" data-tab="' + x.tab + '"><span class="kb8-command-icon">' + (x.el.querySelector('.nav-ico') ? x.el.querySelector('.nav-ico').textContent : '›') + '</span><span class="kb8-command-copy"><strong>' + x.label.replace(/[&<>\"]/g, '') + '</strong><small>' + x.section.replace(/[&<>\"]/g, '') + '</small></span><span class="kb8-command-enter">↵</span></button>';
    }).join('') : '<div class="kb8-command-empty">Không tìm thấy chức năng phù hợp.</div>';
    Array.prototype.slice.call(results.querySelectorAll('[data-tab]')).forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-tab')); });
    });
  }
  function go(tab) { if (window.App && typeof window.App.switchTab === 'function') window.App.switchTab(tab); close(); }
  function open() {
    if (!root) return;
    collect(); root.classList.add('show'); root.setAttribute('aria-hidden', 'false'); active = 0;
    if (input) { input.value = ''; render(''); setTimeout(function () { input.focus(); }, 20); }
  }
  function close() { if (!root) return; root.classList.remove('show'); root.setAttribute('aria-hidden', 'true'); }
  function key(e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open(); return; }
    if (!root || !root.classList.contains('show')) return;
    if (e.key === 'Escape') { close(); return; }
    var q = input ? input.value : '';
    var found = entries.filter(function (x) { return !q || (x.label + ' ' + x.section + ' ' + x.tab).toLocaleLowerCase('vi').indexOf(q.toLocaleLowerCase('vi')) >= 0; }).slice(0, 12);
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(found.length, 1); render(q); }
    if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + Math.max(found.length, 1)) % Math.max(found.length, 1); render(q); }
    if (e.key === 'Enter' && found[active]) { e.preventDefault(); go(found[active].tab); }
  }
  document.addEventListener('DOMContentLoaded', function () {
    root = document.getElementById('kb8Command'); input = document.getElementById('kb8CommandInput'); results = document.getElementById('kb8CommandResults');
    if (input) input.addEventListener('input', function () { active = 0; render(input.value); });
    document.addEventListener('keydown', key);
  });
  window.KB8Command = { open: open, close: close };
}());
