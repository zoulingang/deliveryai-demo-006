/* DeliveryAI Demo · 夜间模式原型交互
 * 手动两档主题（日间/夜间）、localStorage 持久化、Mock 数据与弹窗。
 */

(function () {
  'use strict';

  var THEME_KEY = 'deliveryai-demo-theme';
  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var currentThemeBadge = document.getElementById('current-theme');
  var storageState = document.getElementById('storage-state');
  var toast = document.getElementById('toast');
  var toastTimer = null;

  var dialog = document.getElementById('dialog');
  var dialogTitle = document.getElementById('dialog-title');
  var createForm = document.getElementById('create-form');
  var detailView = document.getElementById('detail-view');
  var formError = document.getElementById('form-error');
  var lastFocused = null;

  var customers = [
    { id: 1, name: '星辰科技', contact: '李经理', industry: '互联网', status: '活跃', updated: '2026-12-14' },
    { id: 2, name: '远山制造', contact: '王工', industry: '制造', status: '待跟进', updated: '2026-12-13' },
    { id: 3, name: '云帆金融', contact: '赵总', industry: '金融', status: '活跃', updated: '2026-12-12' },
    { id: 4, name: '青禾零售', contact: '陈店长', industry: '零售', status: '已归档', updated: '2026-12-10' },
    { id: 5, name: '北辰数据', contact: '周经理', industry: '互联网', status: '活跃', updated: '2026-12-09' },
    { id: 6, name: '恒信物流', contact: '孙主管', industry: '其他', status: '待跟进', updated: '2026-12-08' }
  ];

  var nextId = 7;

  /* ---------- 主题 ---------- */

  function storageAvailable() {
    try {
      var probe = '__deliveryai_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  var storageOk = storageAvailable();

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function updateThemeUI(theme, persisted) {
    var isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    var label = isDark ? '切换至日间模式' : '切换至夜间模式';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);

    currentThemeBadge.textContent = isDark ? '夜间模式' : '日间模式';

    if (!storageOk) {
      storageState.textContent = '仅本次会话（本地存储不可用）';
    } else if (persisted) {
      storageState.textContent = '浏览器 localStorage（已持久化）';
    } else {
      storageState.textContent = '浏览器 localStorage';
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('show');
    }, 2400);
  }

  themeToggle.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);

    var persisted = false;
    if (storageOk) {
      try {
        window.localStorage.setItem(THEME_KEY, next);
        persisted = true;
      } catch (error) {
        storageOk = false;
      }
    }

    updateThemeUI(next, persisted);
    showToast(next === 'dark' ? '已切换至夜间模式' : '已切换至日间模式');
  });

  /* ---------- 客户列表 ---------- */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function statusBadgeClass(status) {
    if (status === '活跃') {
      return 'badge-success';
    }
    if (status === '待跟进') {
      return 'badge-warning';
    }
    return 'badge-neutral';
  }

  function renderRows() {
    var tbody = document.getElementById('customer-rows');
    tbody.innerHTML = customers
      .map(function (customer) {
        return (
          '<tr>' +
          '<td class="cell-name">' + escapeHtml(customer.name) + '</td>' +
          '<td>' + escapeHtml(customer.contact) + '</td>' +
          '<td class="cell-muted">' + escapeHtml(customer.industry) + '</td>' +
          '<td><span class="badge ' + statusBadgeClass(customer.status) + '">' + escapeHtml(customer.status) + '</span></td>' +
          '<td class="cell-muted">' + escapeHtml(customer.updated) + '</td>' +
          '<td class="col-action"><button class="link-button" type="button" data-view-id="' + customer.id + '">查看</button></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  document.getElementById('customer-rows').addEventListener('click', function (event) {
    var trigger = event.target.closest('[data-view-id]');
    if (!trigger) {
      return;
    }
    var id = Number(trigger.getAttribute('data-view-id'));
    var customer = customers.filter(function (item) {
      return item.id === id;
    })[0];
    if (customer) {
      openDetail(customer);
    }
  });

  /* ---------- 弹窗 ---------- */

  function openDialog() {
    lastFocused = document.activeElement;
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function openCreate() {
    dialogTitle.textContent = '新建客户';
    createForm.hidden = false;
    detailView.hidden = true;
    formError.hidden = true;
    createForm.reset();
    openDialog();
    window.requestAnimationFrame(function () {
      document.getElementById('field-name').focus();
    });
  }

  function openDetail(customer) {
    dialogTitle.textContent = '客户详情';
    createForm.hidden = true;
    detailView.hidden = false;
    formError.hidden = true;

    document.getElementById('detail-name').textContent = customer.name;
    document.getElementById('detail-contact').textContent = customer.contact;
    document.getElementById('detail-industry').textContent = customer.industry;
    document.getElementById('detail-updated').textContent = customer.updated;
    document.getElementById('detail-status').innerHTML =
      '<span class="badge ' + statusBadgeClass(customer.status) + '">' + escapeHtml(customer.status) + '</span>';

    openDialog();
    window.requestAnimationFrame(function () {
      document.getElementById('detail-close').focus();
    });
  }

  function closeDialog() {
    if (dialog.open) {
      dialog.close();
    }
  }

  document.getElementById('dialog-close').addEventListener('click', closeDialog);
  document.getElementById('create-cancel').addEventListener('click', closeDialog);
  document.getElementById('detail-close').addEventListener('click', closeDialog);

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) {
      closeDialog();
    }
  });

  dialog.addEventListener('close', function () {
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
    lastFocused = null;
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-open-create]'), function (button) {
    button.addEventListener('click', openCreate);
  });

  /* ---------- 新建客户 ---------- */

  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = false;
  }

  function today() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, '0');
    var day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
  }

  createForm.addEventListener('submit', function (event) {
    event.preventDefault();

    var name = document.getElementById('field-name').value.trim();
    var contact = document.getElementById('field-contact').value.trim();
    var email = document.getElementById('field-email').value.trim();
    var industry = document.getElementById('field-industry').value;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name) {
      showFormError('请填写客户名称。');
      document.getElementById('field-name').focus();
      return;
    }
    if (!contact) {
      showFormError('请填写联系人。');
      document.getElementById('field-contact').focus();
      return;
    }
    if (!email || !emailPattern.test(email)) {
      showFormError('请填写有效的邮箱地址。');
      document.getElementById('field-email').focus();
      return;
    }

    customers.unshift({
      id: nextId,
      name: name,
      contact: contact,
      industry: industry,
      status: '待跟进',
      updated: today()
    });
    nextId += 1;

    formError.hidden = true;
    renderRows();
    closeDialog();
    showToast('客户「' + name + '」已创建（原型 Mock 数据）');
  });

  /* ---------- 初始化 ---------- */

  updateThemeUI(currentTheme(), false);
  renderRows();
})();
