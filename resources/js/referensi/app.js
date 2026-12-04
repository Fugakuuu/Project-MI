/**
 * SMARTFALAH - Main Application Shell & Router
 */
(function (global) {
  'use strict';

  const { loadDb, getSession, saveSession, getStudentArrears, escapeHtml } = global.SmartfalahData;
  const Dashboard = global.SmartfalahDashboard;

  let currentSession = null;
  let currentRoute = 'overview';

  const ADMIN_NAV = [
    { id: 'overview', label: 'Dashboard Ringkasan', subtitle: 'Ringkasan pemasukan & kelancaran SPP' },
    { id: 'pay', label: 'Catat Pembayaran SPP', subtitle: 'Loket pembayaran & penerbitan kwitansi' },
    { id: 'students', label: 'Data Siswa & Kartu SPP', subtitle: 'Kelola siswa & cek kartu SPP per anak' },
    { id: 'arrears', label: 'Monitoring Tunggakan', subtitle: 'Daftar tunggakan & pengingat WhatsApp' },
    { id: 'history', label: 'Riwayat & Laporan', subtitle: 'Ledger transaksi & ekspor CSV' },
    { id: 'settings', label: 'Pengaturan Tarif SPP', subtitle: 'Profil MI Nurul Falah & nominal tarif' }
  ];

  const PARENT_NAV = [
    { id: 'parent-home', label: 'Kartu SPP Ananda', subtitle: 'Status pembayaran & tagihan aktif' },
    { id: 'parent-pay', label: 'Bayar SPP Online', subtitle: 'Pembayaran via QRIS & Virtual Account' },
    { id: 'parent-history', label: 'Riwayat & Kwitansi', subtitle: 'Bukti pembayaran resmi MI Nurul Falah' }
  ];

  function openModal(title, htmlContent) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = htmlContent;
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
    document.getElementById('modal-body').innerHTML = '';
  }

  function showToast(message, isError) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast' + (isError ? ' error' : '');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function renderSidebar() {
    const db = loadDb();
    const isAdminView = currentSession.activeViewRole === 'admin';
    const items = isAdminView ? ADMIN_NAV : PARENT_NAV;
    const arrearsCount = db.students.filter((s) => getStudentArrears(s) > 0).length;

    document.getElementById('sidebar-role-label').textContent = isAdminView
      ? 'Bendahara / Admin TU'
      : 'Portal Wali Murid';

    document.getElementById('sidebar-ay-text').textContent =
      `${db.settings.academicYear} (${db.settings.semester})`;

    const navEl = document.getElementById('sidebar-nav');
    navEl.innerHTML = items
      .map(
        (item) => `
        <button
          type="button"
          class="nav-item ${currentRoute === item.id ? 'active' : ''}"
          data-route="${item.id}"
        >
          <span>${escapeHtml(item.label)}</span>
          ${
            item.id === 'arrears' && arrearsCount > 0
              ? `<span class="nav-badge">${arrearsCount}</span>`
              : ''
          }
        </button>
      `
      )
      .join('');

    navEl.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('app-sidebar').classList.remove('open');
        navigateTo(btn.dataset.route);
      });
    });

    // Topbar user chip & role switcher
    const initials = (currentSession.fullName || currentSession.username || 'SF')
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    document.getElementById('topbar-avatar').textContent = initials || 'SF';
    document.getElementById('topbar-username').textContent = currentSession.fullName || currentSession.username;
    document.getElementById('topbar-userphone').textContent = currentSession.phone || db.settings.schoolName;

    document.getElementById('switch-admin-btn').classList.toggle('active', isAdminView);
    document.getElementById('switch-parent-btn').classList.toggle('active', !isAdminView);
  }

  function navigateTo(route, params) {
    const isAdminView = currentSession.activeViewRole === 'admin';
    const validList = isAdminView ? ADMIN_NAV : PARENT_NAV;
    const item = validList.find((x) => x.id === route) || validList[0];
    currentRoute = item.id;

    renderSidebar();

    document.getElementById('page-title').textContent = item.label;
    document.getElementById('page-subtitle').textContent = `MI Nurul Falah • ${item.subtitle}`;

    const content = document.getElementById('app-content');
    switch (currentRoute) {
      case 'overview':
        Dashboard.renderOverview(content);
        break;
      case 'pay':
        Dashboard.renderPayView(content, params);
        break;
      case 'students':
        Dashboard.renderStudentsView(content);
        break;
      case 'arrears':
        Dashboard.renderArrearsView(content);
        break;
      case 'history':
        Dashboard.renderHistoryView(content);
        break;
      case 'settings':
        Dashboard.renderSettingsView(content);
        break;
      case 'parent-home':
        Dashboard.renderParentHome(content, currentSession);
        break;
      case 'parent-pay':
        Dashboard.renderParentPay(content, currentSession);
        break;
      case 'parent-history':
        Dashboard.renderParentHistory(content, currentSession);
        break;
    }
  }

  function enterApp(session) {
    currentSession = session;
    document.getElementById('auth-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');

    const defaultRoute = session.activeViewRole === 'admin' ? 'overview' : 'parent-home';
    navigateTo(defaultRoute);
  }

  function logout() {
    saveSession(null);
    currentSession = null;
    document.getElementById('app-view').classList.add('hidden');
    document.getElementById('auth-view').classList.remove('hidden');
    showToast('Anda telah keluar dari sistem.');
  }

  function init() {
    // Modal close events
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    // Mobile drawer toggle
    document.getElementById('btn-mobile-menu').addEventListener('click', () => {
      document.getElementById('app-sidebar').classList.toggle('open');
    });

    // Role switcher in topbar
    document.getElementById('switch-admin-btn').addEventListener('click', () => {
      if (!currentSession) return;
      currentSession.activeViewRole = 'admin';
      saveSession(currentSession);
      navigateTo('overview');
    });
    document.getElementById('switch-parent-btn').addEventListener('click', () => {
      if (!currentSession) return;
      currentSession.activeViewRole = 'parent';
      saveSession(currentSession);
      navigateTo('parent-home');
    });

    document.getElementById('btn-logout').addEventListener('click', logout);

    // Initialize Auth View
    global.SmartfalahAuth.initAuth((session) => {
      enterApp(session);
    });

    // Restore session if already logged in
    const existingSession = getSession();
    if (existingSession) {
      enterApp(existingSession);
    }
  }

  global.SmartfalahApp = {
    openModal,
    closeModal,
    showToast,
    navigateTo
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
