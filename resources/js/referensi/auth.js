/**
 * SMARTFALAH - Auth View Controller
 * Matches wireframe: Masuk & Buat Akun Baru tabs, forgot password, and demo account helper.
 */
(function (global) {
  'use strict';

  const { loadDb, saveDb, saveSession, escapeHtml } = global.SmartfalahData;

  let currentMode = 'login'; // 'login' | 'register'

  function initAuth(onLoginSuccess) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const phoneWrap = document.getElementById('phone-field-wrap');
    const forgotWrap = document.getElementById('forgot-password-wrap');
    const titleEl = document.getElementById('auth-card-title');
    const subtitleEl = document.getElementById('auth-card-subtitle');
    const submitBtn = document.getElementById('auth-submit-btn');
    const form = document.getElementById('auth-form');
    const alertBox = document.getElementById('auth-alert');

    const usernameInput = document.getElementById('auth-username');
    const phoneInput = document.getElementById('auth-phone');
    const passwordInput = document.getElementById('auth-password');
    const togglePwBtn = document.getElementById('toggle-password-vis');
    const forgotBtn = document.getElementById('btn-forgot-password');
    const demoGuideBtn = document.getElementById('btn-demo-guide');

    function setAlert(message, type) {
      if (!message) {
        alertBox.className = 'auth-alert hidden';
        alertBox.textContent = '';
        return;
      }
      alertBox.className = `auth-alert ${type || 'error'}`;
      alertBox.textContent = message;
    }

    function switchMode(mode) {
      currentMode = mode;
      setAlert(null);

      if (mode === 'login') {
        tabLogin.classList.add('active');
        tabLogin.setAttribute('aria-selected', 'true');
        tabRegister.classList.remove('active');
        tabRegister.setAttribute('aria-selected', 'false');

        phoneWrap.classList.add('hidden');
        phoneInput.required = false;
        forgotWrap.classList.remove('hidden');

        titleEl.textContent = 'Masuk ke Akun Anda';
        subtitleEl.textContent =
          'Masukkan email atau nomer HP dan Kata Sandi untuk melanjutkan ke sistem pembayaran.';
        submitBtn.textContent = 'MASUK';
        passwordInput.autocomplete = 'current-password';
      } else {
        tabRegister.classList.add('active');
        tabRegister.setAttribute('aria-selected', 'true');
        tabLogin.classList.remove('active');
        tabLogin.setAttribute('aria-selected', 'false');

        phoneWrap.classList.remove('hidden');
        phoneInput.required = true;
        forgotWrap.classList.add('hidden');

        titleEl.textContent = 'Buat Akun Baru';
        subtitleEl.textContent =
          'Masukkan nama pengguna, nomor HP aktif, dan kata sandi untuk mendaftar di sistem pembayaran.';
        submitBtn.textContent = 'BUAT AKUN';
        passwordInput.autocomplete = 'new-password';
      }
    }

    tabLogin.addEventListener('click', () => switchMode('login'));
    tabRegister.addEventListener('click', () => switchMode('register'));

    togglePwBtn.addEventListener('click', () => {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const db = loadDb();
      const usernameVal = usernameInput.value.trim();
      const phoneVal = phoneInput.value.trim();
      const passwordVal = passwordInput.value;

      if (!usernameVal || !passwordVal) {
        setAlert('Harap lengkapi username dan kata sandi terlebih dahulu.', 'error');
        return;
      }

      if (currentMode === 'login') {
        const user = db.users.find(
          (u) =>
            (u.username.toLowerCase() === usernameVal.toLowerCase() ||
              u.phone === usernameVal) &&
            u.password === passwordVal
        );

        if (!user) {
          setAlert(
            'Username / No HP atau kata sandi tidak cocok. Klik tombol "Akun Demo" di kanan atas untuk mencoba.',
            'error'
          );
          return;
        }

        const session = {
          userId: user.id,
          username: user.username,
          fullName: user.fullName || user.username,
          phone: user.phone,
          role: user.role,
          activeViewRole: user.role,
          linkedStudentId: user.linkedStudentId || null
        };
        saveSession(session);
        setAlert(null);
        form.reset();
        onLoginSuccess(session);
      } else {
        // Buat Akun Baru
        if (!phoneVal || phoneVal.length < 9) {
          setAlert('Masukkan nomor handphone yang valid (minimal 9 digit).', 'error');
          return;
        }
        if (passwordVal.length < 6) {
          setAlert('Kata sandi minimal 6 karakter demi keamanan akun.', 'error');
          return;
        }

        const exists = db.users.some(
          (u) =>
            u.username.toLowerCase() === usernameVal.toLowerCase() ||
            u.phone === phoneVal
        );

        if (exists) {
          setAlert('Username atau nomor handphone sudah terdaftar. Silakan masuk.', 'error');
          return;
        }

        // Link to existing student by phone or parent name if found, else default sample
        const matchedStudent = db.students.find(
          (s) =>
            s.phone === phoneVal ||
            s.parentName.toLowerCase().includes(usernameVal.toLowerCase())
        );

        const newUser = {
          id: 'u-' + Date.now(),
          username: usernameVal,
          fullName: usernameVal,
          phone: phoneVal,
          password: passwordVal,
          role: 'parent',
          linkedStudentId: matchedStudent ? matchedStudent.id : db.students[0]?.id || null
        };

        db.users.push(newUser);
        saveDb(db);

        const session = {
          userId: newUser.id,
          username: newUser.username,
          fullName: newUser.fullName,
          phone: newUser.phone,
          role: 'parent',
          activeViewRole: 'parent',
          linkedStudentId: newUser.linkedStudentId
        };
        saveSession(session);
        form.reset();
        global.SmartfalahApp.showToast(`Selamat datang, ${newUser.fullName}! Akun berhasil dibuat.`);
        onLoginSuccess(session);
      }
    });

    // Forgot Password Modal
    forgotBtn.addEventListener('click', () => {
      global.SmartfalahApp.openModal(
        'Reset Kata Sandi SMARTFALAH',
        `
        <p style="font-size:13.5px; color:var(--text-muted); margin-bottom:14px;">
          Masukkan username atau nomor HP terdaftar untuk mengatur ulang kata sandi akun MI Nurul Falah Anda.
        </p>
        <form id="forgot-form">
          <div class="form-field">
            <label for="fp-ident">Username atau Nomor HP</label>
            <input id="fp-ident" class="form-control" type="text" placeholder="Contoh: Ahmad Sahroni atau 081932101787" required />
          </div>
          <div class="form-field">
            <label for="fp-newpw">Kata Sandi Baru</label>
            <input id="fp-newpw" class="form-control" type="password" placeholder="Minimal 6 karakter" minlength="6" required />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
            <button type="button" class="btn btn-outline" onclick="SmartfalahApp.closeModal()">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Kata Sandi Baru</button>
          </div>
        </form>
        `
      );

      const fpForm = document.getElementById('forgot-form');
      fpForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const ident = document.getElementById('fp-ident').value.trim();
        const newPw = document.getElementById('fp-newpw').value;
        const db = loadDb();
        const target = db.users.find(
          (u) => u.username.toLowerCase() === ident.toLowerCase() || u.phone === ident
        );
        if (!target) {
          global.SmartfalahApp.showToast('Akun dengan username/no HP tersebut tidak ditemukan.', true);
          return;
        }
        target.password = newPw;
        saveDb(db);
        global.SmartfalahApp.closeModal();
        global.SmartfalahApp.showToast('Kata sandi berhasil diperbarui. Silakan masuk.');
      });
    });

    // Demo Credentials Modal
    demoGuideBtn.addEventListener('click', () => {
      global.SmartfalahApp.openModal(
        'Akses Akun Demo SMARTFALAH',
        `
        <p style="font-size:13.5px; color:var(--text-muted); margin-bottom:16px;">
          Pilih salah satu akun demo di bawah ini untuk mengisi form masuk secara otomatis dan mencoba sistem pengelolaan SPP MI Nurul Falah:
        </p>
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div style="border:1.5px solid #cde4cb; background:#f5fbf4; border-radius:12px; padding:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
              <div>
                <div style="font-weight:800; color:var(--green-800); font-size:14.5px;">Bendahara / Admin Tata Usaha</div>
                <div style="font-size:12.5px; color:var(--text-muted); margin-top:3px;">
                  Username: <code>admin</code> &bull; Sandi: <code>admin123</code>
                </div>
                <div style="font-size:12px; color:var(--text-soft); margin-top:2px;">
                  Akses penuh: Dashboard, Kasir SPP, Data Siswa, Tunggakan, Laporan &amp; Tarif.
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="fill-demo-admin">Gunakan</button>
            </div>
          </div>

          <div style="border:1.5px solid var(--border-light); background:#ffffff; border-radius:12px; padding:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
              <div>
                <div style="font-weight:800; color:var(--text-main); font-size:14.5px;">Wali Murid (${escapeHtml('Ahmad Sahroni')})</div>
                <div style="font-size:12.5px; color:var(--text-muted); margin-top:3px;">
                  Username: <code>Ahmad Sahroni</code> &bull; Sandi: <code>Ahmadsahroni1</code>
                </div>
                <div style="font-size:12px; color:var(--text-soft); margin-top:2px;">
                  Portal Orang Tua: Cek tagihan anak, bayar SPP online, dan cetak kwitansi.
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="fill-demo-parent">Gunakan</button>
            </div>
          </div>
        </div>
        `
      );

      document.getElementById('fill-demo-admin').addEventListener('click', () => {
        switchMode('login');
        usernameInput.value = 'admin';
        passwordInput.value = 'admin123';
        global.SmartfalahApp.closeModal();
        setAlert('Kredensial Bendahara TU terisi. Klik tombol MASUK.', 'success');
      });

      document.getElementById('fill-demo-parent').addEventListener('click', () => {
        switchMode('login');
        usernameInput.value = 'Ahmad Sahroni';
        passwordInput.value = 'Ahmadsahroni1';
        global.SmartfalahApp.closeModal();
        setAlert('Kredensial Wali Murid terisi. Klik tombol MASUK.', 'success');
      });
    });

    switchMode('login');
  }

  global.SmartfalahAuth = {
    initAuth
  };
})(window);
