/**
 * SMARTFALAH - MI Nurul Falah SPP Dashboard Views & Actions
 */
(function (global) {
  'use strict';

  const {
    MONTHS,
    CLASSES,
    CURRENT_MONTH_KEY,
    CURRENT_MONTH_INDEX,
    loadDb,
    saveDb,
    resetDb,
    formatRupiah,
    formatDateId,
    getMonthLabel,
    getStudentUnpaidMonthsUpToNow,
    getStudentArrears,
    escapeHtml
  } = global.SmartfalahData;

  /* --------------------------------------------------------------------------
     SHARED HELPERS: RECEIPT MODAL & SPP CARD MODAL
     -------------------------------------------------------------------------- */
  function openReceiptModal(trxId) {
    const db = loadDb();
    const trx = db.transactions.find((t) => t.id === trxId);
    if (!trx) return;

    const monthsLabel = trx.months.map(getMonthLabel).join(', ');

    global.SmartfalahApp.openModal(
      'Kwitansi Pembayaran SPP Digital',
      `
      <div id="receipt-printable" class="receipt-box">
        <div class="receipt-head">
          <div style="font-size:12px; font-weight:700; color:var(--text-muted); letter-spacing:0.06em;">
            YAYASAN PENDIDIKAN ISLAM
          </div>
          <h4>${escapeHtml(db.settings.schoolName)}</h4>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">
            NPSN: ${escapeHtml(db.settings.npsn)} &bull; ${escapeHtml(db.settings.address)}
          </div>
          <div style="margin-top:8px; display:inline-block; padding:3px 12px; border-radius:999px; background:#dcfce7; color:#166534; font-size:11.5px; font-weight:800;">
            BUKTI PEMBAYARAN SAH (LUNAS)
          </div>
        </div>

        <div class="receipt-rows">
          <div class="receipt-row"><span>No. Transaksi</span><strong>${escapeHtml(trx.id)}</strong></div>
          <div class="receipt-row"><span>Tanggal Bayar</span><strong>${formatDateId(trx.date)}</strong></div>
          <div class="receipt-row"><span>Nama Siswa</span><strong>${escapeHtml(trx.studentName)}</strong></div>
          <div class="receipt-row"><span>Kelas</span><strong>Kelas ${escapeHtml(trx.className)}</strong></div>
          <div class="receipt-row"><span>Pembayaran Bulan</span><strong style="text-align:right;">${escapeHtml(monthsLabel)}</strong></div>
          <div class="receipt-row"><span>Metode Pembayaran</span><strong>${escapeHtml(trx.method)}</strong></div>
          <div class="receipt-row"><span>Petugas / Kanal</span><strong>${escapeHtml(trx.officer)}</strong></div>
          <div class="receipt-row"><span>Catatan</span><span>${escapeHtml(trx.note || '-')}</span></div>
        </div>

        <div class="receipt-total">
          <span>TOTAL DIBAYAR</span>
          <span>${formatRupiah(trx.amount)}</span>
        </div>

        <div style="margin-top:18px; display:flex; justify-content:space-between; font-size:11.5px; color:var(--text-muted);">
          <span>Tahun Ajaran ${escapeHtml(db.settings.academicYear)}</span>
          <span>Bendahara: ${escapeHtml(db.settings.treasurerName)}</span>
        </div>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
        <button type="button" class="btn btn-outline" onclick="SmartfalahApp.closeModal()">Tutup</button>
        <button type="button" class="btn btn-primary" onclick="window.print()">Cetak Kwitansi</button>
      </div>
      `
    );
  }

  function openStudentCardModal(studentId) {
    const db = loadDb();
    const student = db.students.find((s) => s.id === studentId);
    if (!student) return;

    const arrears = getStudentArrears(student);
    const monthsHtml = MONTHS.map((m) => {
      const isPaid = student.paidMonths.includes(m.key);
      const isDue = m.index <= CURRENT_MONTH_INDEX && !isPaid;
      const statusText = isPaid ? 'Lunas' : isDue ? 'Menunggak' : 'Belum Jatuh Tempo';
      const statusColor = isPaid ? '#15803d' : isDue ? '#b91c1c' : '#64748b';
      const bg = isPaid ? '#f0fdf4' : isDue ? '#fef2f2' : '#f8fafc';
      const border = isPaid ? '#86efac' : isDue ? '#fecaca' : '#e2e8f0';

      return `
        <div style="border:1.5px solid ${border}; background:${bg}; border-radius:10px; padding:10px 11px;">
          <div style="font-size:13px; font-weight:800; color:var(--text-main);">${m.label}</div>
          <div style="font-size:11.5px; font-weight:700; color:${statusColor}; margin-top:3px;">${statusText}</div>
        </div>
      `;
    }).join('');

    global.SmartfalahApp.openModal(
      `Kartu SPP — ${student.name}`,
      `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; padding:12px 14px; background:#f5f9f4; border-radius:12px; margin-bottom:14px;">
        <div>
          <div style="font-weight:800; font-size:15px;">${escapeHtml(student.name)}</div>
          <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">
            NISN: ${escapeHtml(student.nisn)} &bull; Kelas ${escapeHtml(student.className)} &bull; ${escapeHtml(student.category)}
          </div>
          <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">
            Wali Murid: ${escapeHtml(student.parentName)} (${escapeHtml(student.phone)})
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11.5px; color:var(--text-muted);">Tarif / Bulan</div>
          <div style="font-weight:800; color:var(--green-800);">${formatRupiah(student.monthlyFee)}</div>
          <div style="font-size:11.5px; margin-top:4px; color:${arrears > 0 ? '#b91c1c' : '#15803d'}; font-weight:700;">
            ${arrears > 0 ? 'Tunggakan: ' + formatRupiah(arrears) : 'Tidak Ada Tunggakan'}
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:9px;">
        ${monthsHtml}
      </div>

      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
        <button type="button" class="btn btn-outline" onclick="SmartfalahApp.closeModal()">Tutup</button>
        ${
          arrears > 0
            ? `<button type="button" class="btn btn-primary" id="modal-pay-student-btn">Bayar SPP Siswa Ini</button>`
            : ''
        }
      </div>
      `
    );

    const payBtn = document.getElementById('modal-pay-student-btn');
    if (payBtn) {
      payBtn.addEventListener('click', () => {
        global.SmartfalahApp.closeModal();
        global.SmartfalahApp.navigateTo('pay', { preselectStudentId: student.id });
      });
    }
  }

  /* --------------------------------------------------------------------------
     ADMIN VIEW 1: DASHBOARD RINGKASAN
     -------------------------------------------------------------------------- */
  function renderOverview(container) {
    const db = loadDb();
    const totalStudents = db.students.length;
    const paidThisMonth = db.students.filter((s) =>
      s.paidMonths.includes(CURRENT_MONTH_KEY)
    ).length;
    const unpaidThisMonth = totalStudents - paidThisMonth;
    const pctPaid = totalStudents ? Math.round((paidThisMonth / totalStudents) * 100) : 0;

    const totalIncomeThisMonth = db.transactions
      .filter((t) => t.date.startsWith(CURRENT_MONTH_KEY))
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);

    const totalArrears = db.students.reduce((acc, s) => acc + getStudentArrears(s), 0);

    // Monthly collection chart values
    const monthlyTotals = MONTHS.map((m) => {
      const countPaid = db.students.filter((s) => s.paidMonths.includes(m.key)).length;
      const sum = db.students
        .filter((s) => s.paidMonths.includes(m.key))
        .reduce((acc, s) => acc + Number(s.monthlyFee || 0), 0);
      return { ...m, countPaid, sum };
    });
    const maxSum = Math.max(...monthlyTotals.map((x) => x.sum), 1);

    // Class level summary (Kelas 1 - 6)
    const gradeLevels = ['1', '2', '3', '4', '5', '6'];
    const gradeProgressHtml = gradeLevels
      .map((g) => {
        const list = db.students.filter((s) => s.className.startsWith(g));
        const paid = list.filter((s) => s.paidMonths.includes(CURRENT_MONTH_KEY)).length;
        const pct = list.length ? Math.round((paid / list.length) * 100) : 0;
        return `
          <div>
            <div class="progress-row-head">
              <span>Kelas ${g}</span>
              <span style="color:var(--green-800);">${paid}/${list.length} Lunas (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const recentTrx = db.transactions.slice(0, 6);

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Pemasukan Bulan Nov 2026</span>
            <span class="kpi-icon green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                <line x1="2" y1="10" x2="22" y2="10"></line>
              </svg>
            </span>
          </div>
          <div class="kpi-value">${formatRupiah(totalIncomeThisMonth)}</div>
          <div class="kpi-foot">Akumulasi transaksi masuk bulan ini</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Siswa Lunas Bulan Ini</span>
            <span class="kpi-icon blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </span>
          </div>
          <div class="kpi-value">${paidThisMonth} / ${totalStudents}</div>
          <div class="kpi-foot">${pctPaid}% siswa telah melunasi SPP Nov</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Belum Lunas Bulan Ini</span>
            <span class="kpi-icon amber">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </span>
          </div>
          <div class="kpi-value">${unpaidThisMonth} Siswa</div>
          <div class="kpi-foot">Perlu konfirmasi / pengingat wali murid</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Tunggakan Aktif</span>
            <span class="kpi-icon red">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            </span>
          </div>
          <div class="kpi-value">${formatRupiah(totalArrears)}</div>
          <div class="kpi-foot">Akumulasi s/d November 2026</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="panel-card" style="margin-bottom:0;">
          <div class="panel-header">
            <div>
              <div class="panel-title">Realisasi Penerimaan SPP Tahun Ajaran 2026/2027</div>
              <div class="panel-sub">Distribusi SPP lunas per bulan (Juli 2026 &ndash; Juni 2027)</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="ov-quick-pay">+ Catat Pembayaran</button>
          </div>
          <div class="chart-bars">
            ${monthlyTotals
              .map((m) => {
                const h = m.sum > 0 ? Math.max(10, Math.round((m.sum / maxSum) * 100)) : 4;
                return `
                  <div class="chart-col" title="${m.label}: ${formatRupiah(m.sum)} (${m.countPaid} siswa)">
                    <div class="chart-bar-track">
                      <div class="chart-bar-fill" style="height:${h}%; opacity:${m.index <= CURRENT_MONTH_INDEX ? 1 : 0.35}"></div>
                    </div>
                    <span class="chart-col-label">${m.short}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="panel-card" style="margin-bottom:0;">
          <div class="panel-header">
            <div>
              <div class="panel-title">Kelancaran SPP Per Tingkatan</div>
              <div class="panel-sub">Status pelunasan bulan November 2026</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="ov-check-arrears">Cek Tunggakan</button>
          </div>
          <div class="progress-list">
            ${gradeProgressHtml}
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-header">
          <div>
            <div class="panel-title">Transaksi Pembayaran Terbaru</div>
            <div class="panel-sub">Klik tombol kwitansi untuk melihat atau mencetak bukti bayar</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="ov-view-history">Lihat Semua Riwayat</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Transaksi</th>
                <th>Tanggal</th>
                <th>Nama Siswa</th>
                <th>Kelas</th>
                <th>Bulan SPP</th>
                <th>Metode</th>
                <th>Nominal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${recentTrx
                .map(
                  (t) => `
                  <tr>
                    <td><strong>${escapeHtml(t.id)}</strong></td>
                    <td>${formatDateId(t.date)}</td>
                    <td>${escapeHtml(t.studentName)}</td>
                    <td><span class="badge badge-info">Kelas ${escapeHtml(t.className)}</span></td>
                    <td>${escapeHtml(t.months.map(getMonthLabel).join(', '))}</td>
                    <td>${escapeHtml(t.method)}</td>
                    <td><strong style="color:var(--green-800);">${formatRupiah(t.amount)}</strong></td>
                    <td>
                      <button type="button" class="btn btn-secondary btn-sm btn-view-receipt" data-trx="${escapeHtml(t.id)}">
                        Kwitansi
                      </button>
                    </td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('ov-quick-pay').addEventListener('click', () => {
      global.SmartfalahApp.navigateTo('pay');
    });
    document.getElementById('ov-check-arrears').addEventListener('click', () => {
      global.SmartfalahApp.navigateTo('arrears');
    });
    document.getElementById('ov-view-history').addEventListener('click', () => {
      global.SmartfalahApp.navigateTo('history');
    });
    container.querySelectorAll('.btn-view-receipt').forEach((btn) => {
      btn.addEventListener('click', () => openReceiptModal(btn.dataset.trx));
    });
  }

  /* --------------------------------------------------------------------------
     ADMIN VIEW 2: CATAT PEMBAYARAN SPP (KASIR TU)
     -------------------------------------------------------------------------- */
  function renderPayView(container, params) {
    const db = loadDb();
    let selectedStudentId =
      (params && params.preselectStudentId) ||
      db.students.find((s) => getStudentArrears(s) > 0)?.id ||
      db.students[0]?.id;
    let selectedMonths = [];

    function renderInner() {
      const freshDb = loadDb();
      const student = freshDb.students.find((s) => s.id === selectedStudentId) || freshDb.students[0];
      if (!student) {
        container.innerHTML = `<div class="panel-card">Belum ada data siswa. Tambahkan siswa terlebih dahulu.</div>`;
        return;
      }

      const unpaidDue = getStudentUnpaidMonthsUpToNow(student);
      // Pre-select unpaid due months if empty on first select
      if (selectedMonths.length === 0 && unpaidDue.length > 0) {
        selectedMonths = [unpaidDue[0].key];
      }

      const totalPay = selectedMonths.length * Number(student.monthlyFee || 0);

      container.innerHTML = `
        <div class="grid-2" style="grid-template-columns: 1.35fr 0.9fr;">
          <div class="panel-card" style="margin-bottom:0;">
            <div class="panel-header">
              <div>
                <div class="panel-title">1. Pilih Siswa &amp; Bulan Pembayaran SPP</div>
                <div class="panel-sub">Klik bulan yang belum dibayar untuk memilih (bisa lebih dari 1 bulan)</div>
              </div>
            </div>

            <div class="form-field">
              <label for="pay-student-select">Cari / Pilih Nama Siswa</label>
              <select id="pay-student-select" class="form-control">
                ${freshDb.students
                  .map((s) => {
                    const arr = getStudentArrears(s);
                    const tag = arr > 0 ? ` — Tunggakan ${formatRupiah(arr)}` : ' — Lunas s/d Nov';
                    return `<option value="${escapeHtml(s.id)}" ${s.id === student.id ? 'selected' : ''}>
                      ${escapeHtml(s.name)} (Kelas ${escapeHtml(s.className)})${tag}
                    </option>`;
                  })
                  .join('')}
              </select>
            </div>

            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; padding:12px 14px; background:#f5f9f4; border-radius:11px; margin-bottom:14px;">
              <div>
                <div style="font-size:12px; color:var(--text-muted);">Wali Murid</div>
                <div style="font-weight:700;">${escapeHtml(student.parentName)} (${escapeHtml(student.phone)})</div>
              </div>
              <div>
                <div style="font-size:12px; color:var(--text-muted);">Kategori / Tarif SPP</div>
                <div style="font-weight:800; color:var(--green-800);">${escapeHtml(student.category)} &bull; ${formatRupiah(student.monthlyFee)}/bln</div>
              </div>
            </div>

            <div class="months-grid">
              ${MONTHS.map((m) => {
                const isPaid = student.paidMonths.includes(m.key);
                const isSel = selectedMonths.includes(m.key);
                const statusLabel = isPaid
                  ? 'Sudah Lunas'
                  : isSel
                    ? 'Dipilih untuk Bayar'
                    : m.index <= CURRENT_MONTH_INDEX
                      ? 'Belum Bayar'
                      : 'Akan Datang';

                return `
                  <button
                    type="button"
                    class="month-tile ${isPaid ? 'paid' : ''} ${isSel ? 'selected' : ''}"
                    data-month="${m.key}"
                    ${isPaid ? 'disabled' : ''}
                  >
                    <span class="month-tile-name">${m.label}</span>
                    <span class="month-tile-status">${statusLabel}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="panel-card" style="margin-bottom:0;">
            <div class="panel-header">
              <div>
                <div class="panel-title">2. Rincian &amp; Konfirmasi Pembayaran</div>
                <div class="panel-sub">Otomatis menerbitkan kwitansi digital</div>
              </div>
            </div>

            <form id="pay-submit-form">
              <div class="form-field">
                <label>Bulan Dipilih (${selectedMonths.length} bulan)</label>
                <div style="padding:10px 12px; background:#f7faf6; border:1px solid var(--border-light); border-radius:9px; font-size:13px; font-weight:600; min-height:42px;">
                  ${
                    selectedMonths.length > 0
                      ? escapeHtml(selectedMonths.map(getMonthLabel).join(', '))
                      : '<span style="color:var(--text-soft);">Belum ada bulan dipilih</span>'
                  }
                </div>
              </div>

              <div class="form-field">
                <label for="pay-method">Metode Pembayaran</label>
                <select id="pay-method" class="form-control" required>
                  <option value="Tunai / Loket TU">Tunai / Loket TU</option>
                  <option value="Transfer Bank BSI">Transfer Bank BSI</option>
                  <option value="Transfer Bank BRI">Transfer Bank BRI</option>
                  <option value="QRIS Sekolah">QRIS Sekolah</option>
                </select>
              </div>

              <div class="form-field">
                <label for="pay-date">Tanggal Pembayaran</label>
                <input id="pay-date" type="date" class="form-control" value="2026-11-30" required />
              </div>

              <div class="form-field">
                <label for="pay-note">Catatan (Opsional)</label>
                <input id="pay-note" type="text" class="form-control" placeholder="Contoh: Dibayar oleh wali murid" />
              </div>

              <div style="margin:16px 0; padding:14px; background:#eef7ed; border-radius:12px; display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:13.5px; font-weight:700; color:var(--green-900);">Total Bayar</span>
                <strong style="font-size:21px; font-weight:800; color:var(--green-800);">${formatRupiah(totalPay)}</strong>
              </div>

              <button
                type="submit"
                class="btn btn-primary"
                style="width:100%; height:44px; font-size:14.5px;"
                ${selectedMonths.length === 0 ? 'disabled' : ''}
              >
                Proses &amp; Cetak Kwitansi
              </button>
            </form>
          </div>
        </div>
      `;

      document.getElementById('pay-student-select').addEventListener('change', (e) => {
        selectedStudentId = e.target.value;
        selectedMonths = [];
        renderInner();
      });

      container.querySelectorAll('.month-tile:not(.paid)').forEach((tile) => {
        tile.addEventListener('click', () => {
          const mk = tile.dataset.month;
          if (selectedMonths.includes(mk)) {
            selectedMonths = selectedMonths.filter((x) => x !== mk);
          } else {
            selectedMonths.push(mk);
          }
          renderInner();
        });
      });

      document.getElementById('pay-submit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (selectedMonths.length === 0) return;

        const latestDb = loadDb();
        const target = latestDb.students.find((s) => s.id === student.id);
        if (!target) return;

        const method = document.getElementById('pay-method').value;
        const dateVal = document.getElementById('pay-date').value;
        const noteVal = document.getElementById('pay-note').value.trim();

        const sortedMonths = [...selectedMonths].sort();
        sortedMonths.forEach((m) => {
          if (!target.paidMonths.includes(m)) {
            target.paidMonths.push(m);
          }
        });

        const trxId = `TRX-${dateVal.replace(/-/g, '').slice(0, 6)}-${String(
          latestDb.transactions.length + 101
        ).slice(-3)}`;

        const newTrx = {
          id: trxId,
          date: dateVal,
          studentId: target.id,
          studentName: target.name,
          className: target.className,
          months: sortedMonths,
          amount: sortedMonths.length * Number(target.monthlyFee || 0),
          method,
          officer: latestDb.settings.treasurerName,
          note: noteVal || '-'
        };

        latestDb.transactions.unshift(newTrx);
        saveDb(latestDb);

        selectedMonths = [];
        global.SmartfalahApp.showToast(`Pembayaran SPP ${target.name} berhasil dicatat!`);
        renderInner();
        openReceiptModal(trxId);
      });
    }

    renderInner();
  }

  /* --------------------------------------------------------------------------
     ADMIN VIEW 3: DATA SISWA & KARTU SPP
     -------------------------------------------------------------------------- */
  function renderStudentsView(container) {
    let searchQuery = '';
    let filterClass = 'ALL';
    let filterStatus = 'ALL';

    function openStudentFormModal(editStudent) {
      const db = loadDb();
      const isEdit = Boolean(editStudent);

      global.SmartfalahApp.openModal(
        isEdit ? 'Edit Data Siswa' : 'Tambah Siswa Baru MI Nurul Falah',
        `
        <form id="student-modal-form">
          <div class="form-grid">
            <div class="form-field">
              <label for="st-nisn">NISN</label>
              <input id="st-nisn" class="form-control" type="text" value="${escapeHtml(editStudent?.nisn || '')}" placeholder="Contoh: 0192837499" required />
            </div>
            <div class="form-field">
              <label for="st-class">Kelas</label>
              <select id="st-class" class="form-control">
                ${CLASSES.map(
                  (c) =>
                    `<option value="${c}" ${editStudent?.className === c ? 'selected' : ''}>Kelas ${c}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="form-field">
            <label for="st-name">Nama Lengkap Siswa</label>
            <input id="st-name" class="form-control" type="text" value="${escapeHtml(editStudent?.name || '')}" placeholder="Nama lengkap sesuai akta/rapor" required />
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label for="st-parent">Nama Wali Murid</label>
              <input id="st-parent" class="form-control" type="text" value="${escapeHtml(editStudent?.parentName || '')}" placeholder="Nama orang tua/wali" required />
            </div>
            <div class="form-field">
              <label for="st-phone">No. HP / WhatsApp Wali</label>
              <input id="st-phone" class="form-control" type="tel" value="${escapeHtml(editStudent?.phone || '')}" placeholder="08xxxxxxxxxx" required />
            </div>
          </div>

          <div class="form-field">
            <label for="st-category">Kategori Tarif SPP</label>
            <select id="st-category" class="form-control">
              <option value="Reguler" ${editStudent?.category === 'Reguler' ? 'selected' : ''}>Reguler (${formatRupiah(db.settings.tariffs.Reguler)}/bln)</option>
              <option value="Subsidi" ${editStudent?.category === 'Subsidi' ? 'selected' : ''}>Subsidi / KIP (${formatRupiah(db.settings.tariffs.Subsidi)}/bln)</option>
              <option value="Beasiswa" ${editStudent?.category === 'Beasiswa' ? 'selected' : ''}>Beasiswa / Yatim (${formatRupiah(db.settings.tariffs.Beasiswa)}/bln)</option>
            </select>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
            <button type="button" class="btn btn-outline" onclick="SmartfalahApp.closeModal()">Batal</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Simpan Perubahan' : 'Simpan Data Siswa'}</button>
          </div>
        </form>
        `
      );

      document.getElementById('student-modal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const latestDb = loadDb();
        const cat = document.getElementById('st-category').value;
        const fee = Number(latestDb.settings.tariffs[cat] ?? 150000);

        const payload = {
          nisn: document.getElementById('st-nisn').value.trim(),
          name: document.getElementById('st-name').value.trim(),
          className: document.getElementById('st-class').value,
          parentName: document.getElementById('st-parent').value.trim(),
          phone: document.getElementById('st-phone').value.trim(),
          category: cat,
          monthlyFee: fee
        };

        if (isEdit) {
          const idx = latestDb.students.findIndex((s) => s.id === editStudent.id);
          if (idx !== -1) {
            latestDb.students[idx] = { ...latestDb.students[idx], ...payload };
          }
          global.SmartfalahApp.showToast(`Data siswa ${payload.name} berhasil diperbarui.`);
        } else {
          latestDb.students.push({
            id: 's-' + Date.now(),
            ...payload,
            paidMonths: cat === 'Beasiswa' ? MONTHS.slice(0, CURRENT_MONTH_INDEX + 1).map((m) => m.key) : []
          });
          global.SmartfalahApp.showToast(`Siswa baru ${payload.name} berhasil ditambahkan.`);
        }

        saveDb(latestDb);
        global.SmartfalahApp.closeModal();
        renderInner();
      });
    }

    function renderInner() {
      const db = loadDb();
      const filtered = db.students.filter((s) => {
        const matchSearch =
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.nisn.includes(searchQuery) ||
          s.parentName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchClass = filterClass === 'ALL' || s.className === filterClass;
        const isPaidNov = s.paidMonths.includes(CURRENT_MONTH_KEY);
        const matchStatus =
          filterStatus === 'ALL' ||
          (filterStatus === 'PAID' && isPaidNov) ||
          (filterStatus === 'UNPAID' && !isPaidNov);
        return matchSearch && matchClass && matchStatus;
      });

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <div>
              <div class="panel-title">Daftar Siswa &amp; Status SPP MI Nurul Falah</div>
              <div class="panel-sub">Total ${db.students.length} siswa aktif terdaftar pada Tahun Ajaran ${escapeHtml(db.settings.academicYear)}</div>
            </div>
            <button type="button" id="btn-add-student" class="btn btn-primary">+ Tambah Siswa</button>
          </div>

          <div class="toolbar">
            <input
              type="search"
              id="st-search"
              class="form-control"
              style="flex:1; min-width:220px;"
              placeholder="Cari nama siswa, NISN, atau wali murid..."
              value="${escapeHtml(searchQuery)}"
            />
            <select id="st-filter-class" class="form-control">
              <option value="ALL">Semua Kelas</option>
              ${CLASSES.map(
                (c) => `<option value="${c}" ${filterClass === c ? 'selected' : ''}>Kelas ${c}</option>`
              ).join('')}
            </select>
            <select id="st-filter-status" class="form-control">
              <option value="ALL" ${filterStatus === 'ALL' ? 'selected' : ''}>Semua Status (Nov 2026)</option>
              <option value="PAID" ${filterStatus === 'PAID' ? 'selected' : ''}>Sudah Lunas Nov</option>
              <option value="UNPAID" ${filterStatus === 'UNPAID' ? 'selected' : ''}>Belum Lunas Nov</option>
            </select>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>NISN</th>
                  <th>Nama Siswa</th>
                  <th>Kelas</th>
                  <th>Wali Murid &amp; HP</th>
                  <th>Kategori</th>
                  <th>Tarif / Bln</th>
                  <th>Status Nov 2026</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filtered.length === 0
                    ? `<tr><td colspan="8" style="text-align:center; padding:26px; color:var(--text-muted);">Tidak ada data siswa yang sesuai filter.</td></tr>`
                    : filtered
                        .map((s) => {
                          const isPaid = s.paidMonths.includes(CURRENT_MONTH_KEY);
                          const arrears = getStudentArrears(s);
                          return `
                            <tr>
                              <td><code>${escapeHtml(s.nisn)}</code></td>
                              <td><strong>${escapeHtml(s.name)}</strong></td>
                              <td><span class="badge badge-info">Kelas ${escapeHtml(s.className)}</span></td>
                              <td>
                                <div>${escapeHtml(s.parentName)}</div>
                                <div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(s.phone)}</div>
                              </td>
                              <td>
                                <span class="badge ${s.category === 'Subsidi' ? 'badge-subsidi' : 'badge-info'}">
                                  ${escapeHtml(s.category)}
                                </span>
                              </td>
                              <td>${formatRupiah(s.monthlyFee)}</td>
                              <td>
                                <span class="badge ${isPaid ? 'badge-paid' : 'badge-unpaid'}">
                                  ${isPaid ? 'Lunas' : `Tunggak (${formatRupiah(arrears)})`}
                                </span>
                              </td>
                              <td>
                                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                  <button type="button" class="btn btn-secondary btn-sm btn-card-student" data-id="${escapeHtml(s.id)}">Kartu SPP</button>
                                  <button type="button" class="btn btn-outline btn-sm btn-edit-student" data-id="${escapeHtml(s.id)}">Edit</button>
                                  <button type="button" class="btn btn-danger btn-sm btn-del-student" data-id="${escapeHtml(s.id)}">Hapus</button>
                                </div>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('btn-add-student').addEventListener('click', () => openStudentFormModal(null));
      document.getElementById('st-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderInner();
      });
      document.getElementById('st-filter-class').addEventListener('change', (e) => {
        filterClass = e.target.value;
        renderInner();
      });
      document.getElementById('st-filter-status').addEventListener('change', (e) => {
        filterStatus = e.target.value;
        renderInner();
      });

      container.querySelectorAll('.btn-card-student').forEach((btn) => {
        btn.addEventListener('click', () => openStudentCardModal(btn.dataset.id));
      });
      container.querySelectorAll('.btn-edit-student').forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = db.students.find((x) => x.id === btn.dataset.id);
          if (st) openStudentFormModal(st);
        });
      });
      container.querySelectorAll('.btn-del-student').forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = db.students.find((x) => x.id === btn.dataset.id);
          if (!st) return;
          if (!confirm(`Hapus data siswa "${st.name}" dari daftar?`)) return;
          const latestDb = loadDb();
          latestDb.students = latestDb.students.filter((x) => x.id !== st.id);
          saveDb(latestDb);
          global.SmartfalahApp.showToast(`Siswa ${st.name} telah dihapus.`);
          renderInner();
        });
      });
    }

    renderInner();
  }

  /* --------------------------------------------------------------------------
     ADMIN VIEW 4: MONITORING TUNGGAKAN & PENGINGAT WA
     -------------------------------------------------------------------------- */
  function renderArrearsView(container) {
    const db = loadDb();
    const studentsWithArrears = db.students
      .map((s) => ({
        student: s,
        unpaidMonths: getStudentUnpaidMonthsUpToNow(s),
        total: getStudentArrears(s)
      }))
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total);

    const grandTotal = studentsWithArrears.reduce((acc, x) => acc + x.total, 0);

    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-header">
          <div>
            <div class="panel-title">Monitoring Tunggakan SPP (s/d November 2026)</div>
            <div class="panel-sub">
              Ditemukan <strong>${studentsWithArrears.length} siswa</strong> dengan total tunggakan
              <strong style="color:#b91c1c;">${formatRupiah(grandTotal)}</strong>
            </div>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Siswa</th>
                <th>Kelas</th>
                <th>Wali Murid</th>
                <th>Bulan Menunggak</th>
                <th>Total Tunggakan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                studentsWithArrears.length === 0
                  ? `<tr><td colspan="6" style="text-align:center; padding:28px; color:var(--green-800); font-weight:700;">Alhamdulillah! Seluruh siswa telah melunasi SPP hingga bulan ini.</td></tr>`
                  : studentsWithArrears
                      .map(
                        ({ student, unpaidMonths, total }) => `
                      <tr>
                        <td><strong>${escapeHtml(student.name)}</strong></td>
                        <td><span class="badge badge-info">Kelas ${escapeHtml(student.className)}</span></td>
                        <td>
                          <div>${escapeHtml(student.parentName)}</div>
                          <div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(student.phone)}</div>
                        </td>
                        <td>${escapeHtml(unpaidMonths.map((m) => m.label).join(', '))}</td>
                        <td><strong style="color:#b91c1c;">${formatRupiah(total)}</strong></td>
                        <td>
                          <div style="display:flex; gap:6px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-secondary btn-sm btn-wa-remind" data-id="${escapeHtml(student.id)}">Kirim Pengingat WA</button>
                            <button type="button" class="btn btn-primary btn-sm btn-pay-now" data-id="${escapeHtml(student.id)}">Bayar</button>
                          </div>
                        </td>
                      </tr>
                    `
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll('.btn-pay-now').forEach((btn) => {
      btn.addEventListener('click', () => {
        global.SmartfalahApp.navigateTo('pay', { preselectStudentId: btn.dataset.id });
      });
    });

    container.querySelectorAll('.btn-wa-remind').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = studentsWithArrears.find((x) => x.student.id === btn.dataset.id);
        if (!item) return;
        const { student, unpaidMonths, total } = item;
        const msg =
          `Assalamu'alaikum Wr. Wb. Yth. Bapak/Ibu ${student.parentName},\n\n` +
          `Kami dari Bagian Administrasi SPP ${db.settings.schoolName} menginformasikan tagihan SPP ananda *${student.name}* (Kelas ${student.className}) untuk bulan: *${unpaidMonths.map((m) => m.label).join(', ')}* sebesar *${formatRupiah(total)}*.\n\n` +
          `Pembayaran dapat dilakukan melalui Loket TU Sekolah, Transfer BSI, atau portal SMARTFALAH.\n` +
          `Terima kasih atas perhatian Bapak/Ibu. Wassalamu'alaikum Wr. Wb.`;

        const waPhone = student.phone.replace(/^0/, '62');
        const waUrl = `https://wa.me/${encodeURIComponent(waPhone)}?text=${encodeURIComponent(msg)}`;

        global.SmartfalahApp.openModal(
          'Pesan Pengingat WhatsApp',
          `
          <p style="font-size:13px; color:var(--text-muted); margin-bottom:10px;">
            Pratinjau pesan pengingat untuk wali murid <strong>${escapeHtml(student.parentName)}</strong>:
          </p>
          <textarea id="wa-msg-preview" class="form-control" style="width:100%; height:170px; padding:12px; line-height:1.5; resize:vertical;">${escapeHtml(msg)}</textarea>
          <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:14px;">
            <button type="button" class="btn btn-outline" id="btn-copy-wa">Salin Pesan</button>
            <a class="btn btn-primary" href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Buka WhatsApp</a>
          </div>
          `
        );

        document.getElementById('btn-copy-wa').addEventListener('click', () => {
          const text = document.getElementById('wa-msg-preview').value;
          navigator.clipboard?.writeText(text);
          global.SmartfalahApp.showToast('Pesan pengingat berhasil disalin!');
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     ADMIN VIEW 5: RIWAYAT TRANSAKSI & EXPORT CSV
     -------------------------------------------------------------------------- */
  function renderHistoryView(container) {
    let searchQuery = '';
    let filterMethod = 'ALL';

    function renderInner() {
      const db = loadDb();
      const filtered = db.transactions.filter((t) => {
        const matchSearch =
          t.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.id.toLowerCase().includes(searchQuery.toLowerCase());
        const matchMethod = filterMethod === 'ALL' || t.method === filterMethod;
        return matchSearch && matchMethod;
      });

      const totalNominal = filtered.reduce((acc, t) => acc + Number(t.amount || 0), 0);

      container.innerHTML = `
        <div class="panel-card">
          <div class="panel-header">
            <div>
              <div class="panel-title">Riwayat Transaksi &amp; Laporan Keuangan SPP</div>
              <div class="panel-sub">Total ${filtered.length} transaksi senilai <strong style="color:var(--green-800);">${formatRupiah(totalNominal)}</strong></div>
            </div>
            <button type="button" id="btn-export-csv" class="btn btn-secondary">Unduh Laporan (CSV)</button>
          </div>

          <div class="toolbar">
            <input
              type="search"
              id="hist-search"
              class="form-control"
              style="flex:1; min-width:220px;"
              placeholder="Cari nama siswa atau nomor transaksi..."
              value="${escapeHtml(searchQuery)}"
            />
            <select id="hist-method" class="form-control">
              <option value="ALL">Semua Metode Pembayaran</option>
              <option value="Tunai / Loket TU" ${filterMethod === 'Tunai / Loket TU' ? 'selected' : ''}>Tunai / Loket TU</option>
              <option value="Transfer Bank BSI" ${filterMethod === 'Transfer Bank BSI' ? 'selected' : ''}>Transfer Bank BSI</option>
              <option value="Transfer Bank BRI" ${filterMethod === 'Transfer Bank BRI' ? 'selected' : ''}>Transfer Bank BRI</option>
              <option value="QRIS Sekolah" ${filterMethod === 'QRIS Sekolah' ? 'selected' : ''}>QRIS Sekolah</option>
            </select>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>No. Transaksi</th>
                  <th>Tanggal</th>
                  <th>Nama Siswa</th>
                  <th>Kelas</th>
                  <th>Bulan SPP</th>
                  <th>Metode</th>
                  <th>Nominal</th>
                  <th>Petugas</th>
                  <th>Kwitansi</th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map(
                    (t) => `
                  <tr>
                    <td><strong>${escapeHtml(t.id)}</strong></td>
                    <td>${formatDateId(t.date)}</td>
                    <td>${escapeHtml(t.studentName)}</td>
                    <td>Kelas ${escapeHtml(t.className)}</td>
                    <td>${escapeHtml(t.months.map(getMonthLabel).join(', '))}</td>
                    <td>${escapeHtml(t.method)}</td>
                    <td><strong style="color:var(--green-800);">${formatRupiah(t.amount)}</strong></td>
                    <td>${escapeHtml(t.officer)}</td>
                    <td>
                      <button type="button" class="btn btn-outline btn-sm btn-hist-receipt" data-trx="${escapeHtml(t.id)}">Cetak</button>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('hist-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderInner();
      });
      document.getElementById('hist-method').addEventListener('change', (e) => {
        filterMethod = e.target.value;
        renderInner();
      });
      container.querySelectorAll('.btn-hist-receipt').forEach((btn) => {
        btn.addEventListener('click', () => openReceiptModal(btn.dataset.trx));
      });
      document.getElementById('btn-export-csv').addEventListener('click', () => {
        const rows = [
          ['No Transaksi', 'Tanggal', 'Siswa', 'Kelas', 'Bulan', 'Metode', 'Nominal', 'Petugas'],
          ...filtered.map((t) => [
            t.id,
            t.date,
            t.studentName,
            t.className,
            t.months.join('; '),
            t.method,
            t.amount,
            t.officer
          ])
        ];
        const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Laporan-SPP-MI-Nurul-Falah.csv';
        a.click();
        URL.revokeObjectURL(url);
        global.SmartfalahApp.showToast('Laporan CSV berhasil diunduh.');
      });
    }

    renderInner();
  }

  /* --------------------------------------------------------------------------
     ADMIN VIEW 6: PENGATURAN TARIF & IDENTITAS SEKOLAH
     -------------------------------------------------------------------------- */
  function renderSettingsView(container) {
    const db = loadDb();
    const s = db.settings;

    container.innerHTML = `
      <div class="grid-2" style="grid-template-columns:1.2fr 0.8fr;">
        <div class="panel-card" style="margin-bottom:0;">
          <div class="panel-header">
            <div>
              <div class="panel-title">Profil Sekolah &amp; Tarif SPP</div>
              <div class="panel-sub">Pengaturan ini tampil pada kwitansi dan perhitungan tagihan siswa baru</div>
            </div>
          </div>
          <form id="settings-form">
            <div class="form-grid">
              <div class="form-field">
                <label for="set-school">Nama Madrasah / Sekolah</label>
                <input id="set-school" class="form-control" type="text" value="${escapeHtml(s.schoolName)}" required />
              </div>
              <div class="form-field">
                <label for="set-npsn">NPSN</label>
                <input id="set-npsn" class="form-control" type="text" value="${escapeHtml(s.npsn)}" required />
              </div>
            </div>
            <div class="form-field">
              <label for="set-address">Alamat Sekolah</label>
              <input id="set-address" class="form-control" type="text" value="${escapeHtml(s.address)}" required />
            </div>
            <div class="form-grid">
              <div class="form-field">
                <label for="set-treasurer">Nama Bendahara TU</label>
                <input id="set-treasurer" class="form-control" type="text" value="${escapeHtml(s.treasurerName)}" required />
              </div>
              <div class="form-field">
                <label for="set-ay">Tahun Ajaran</label>
                <input id="set-ay" class="form-control" type="text" value="${escapeHtml(s.academicYear)}" required />
              </div>
            </div>
            <div class="form-grid">
              <div class="form-field">
                <label for="set-reguler">Tarif Reguler (Rp / bulan)</label>
                <input id="set-reguler" class="form-control" type="number" min="0" step="5000" value="${s.tariffs.Reguler}" required />
              </div>
              <div class="form-field">
                <label for="set-subsidi">Tarif Subsidi / KIP (Rp / bulan)</label>
                <input id="set-subsidi" class="form-control" type="number" min="0" step="5000" value="${s.tariffs.Subsidi}" required />
              </div>
            </div>
            <button type="submit" class="btn btn-primary">Simpan Pengaturan</button>
          </form>
        </div>

        <div class="panel-card" style="margin-bottom:0;">
          <div class="panel-header">
            <div>
              <div class="panel-title">Pemeliharaan Data Lokal</div>
              <div class="panel-sub">Data disimpan di browser (localStorage)</div>
            </div>
          </div>
          <p style="font-size:13.5px; color:var(--text-muted); line-height:1.6; margin-bottom:18px;">
            Seluruh transaksi, data siswa, dan akun baru tersimpan otomatis di browser Anda.
            Gunakan tombol di bawah jika ingin mengembalikan data awal (data demo MI Nurul Falah).
          </p>
          <button type="button" id="btn-reset-demo" class="btn btn-danger">Reset ke Data Demo Awal</button>
        </div>
      </div>
    `;

    document.getElementById('settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const latestDb = loadDb();
      latestDb.settings.schoolName = document.getElementById('set-school').value.trim();
      latestDb.settings.npsn = document.getElementById('set-npsn').value.trim();
      latestDb.settings.address = document.getElementById('set-address').value.trim();
      latestDb.settings.treasurerName = document.getElementById('set-treasurer').value.trim();
      latestDb.settings.academicYear = document.getElementById('set-ay').value.trim();
      latestDb.settings.tariffs.Reguler = Number(document.getElementById('set-reguler').value);
      latestDb.settings.tariffs.Subsidi = Number(document.getElementById('set-subsidi').value);
      saveDb(latestDb);
      global.SmartfalahApp.showToast('Pengaturan sekolah & tarif SPP berhasil disimpan.');
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      if (!confirm('Reset seluruh data siswa & transaksi ke data demo awal?')) return;
      resetDb();
      global.SmartfalahApp.showToast('Data demo awal berhasil dipulihkan.');
      global.SmartfalahApp.navigateTo('overview');
    });
  }

  /* --------------------------------------------------------------------------
     PARENT PORTAL VIEWS (WALI MURID / SISWA)
     -------------------------------------------------------------------------- */
  function getParentLinkedStudent(db, session) {
    return (
      db.students.find((s) => s.id === session.linkedStudentId) ||
      db.students.find((s) => s.phone === session.phone) ||
      db.students[6] ||
      db.students[0]
    );
  }

  function renderParentHome(container, session) {
    const db = loadDb();
    const student = getParentLinkedStudent(db, session);
    if (!student) return;

    const arrears = getStudentArrears(student);
    const unpaid = getStudentUnpaidMonthsUpToNow(student);

    container.innerHTML = `
      <div class="panel-card" style="background:linear-gradient(135deg, #0e5a36 0%, #1c8545 100%); color:#ffffff;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
          <div>
            <div style="font-size:12.5px; opacity:0.85; font-weight:600;">Portal Wali Murid &bull; ${escapeHtml(db.settings.schoolName)}</div>
            <h2 style="font-size:24px; font-weight:800; margin-top:4px;">${escapeHtml(student.name)}</h2>
            <div style="font-size:13.5px; opacity:0.9; margin-top:4px;">
              NISN ${escapeHtml(student.nisn)} &bull; Kelas ${escapeHtml(student.className)} &bull; Wali: ${escapeHtml(student.parentName)}
            </div>
          </div>
          <div style="background:rgba(255,255,255,0.14); padding:14px 18px; border-radius:14px; text-align:right;">
            <div style="font-size:12px; opacity:0.88;">Tagihan Jatuh Tempo (s/d Nov 2026)</div>
            <div style="font-size:24px; font-weight:800; margin-top:2px;">${formatRupiah(arrears)}</div>
            <div style="font-size:12px; margin-top:2px;">${unpaid.length > 0 ? unpaid.length + ' bulan belum lunas' : 'Semua bulan lancar!'}</div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-header">
          <div>
            <div class="panel-title">Kartu SPP Digital Ananda (${escapeHtml(db.settings.academicYear)})</div>
            <div class="panel-sub">Tarif SPP bulanan: <strong>${formatRupiah(student.monthlyFee)}</strong> (${escapeHtml(student.category)})</div>
          </div>
          ${
            arrears > 0
              ? `<button type="button" id="parent-go-pay" class="btn btn-primary">Bayar Tagihan Sekarang</button>`
              : `<span class="badge badge-paid">Status SPP Aman</span>`
          }
        </div>

        <div class="months-grid">
          ${MONTHS.map((m) => {
            const isPaid = student.paidMonths.includes(m.key);
            const isDue = m.index <= CURRENT_MONTH_INDEX && !isPaid;
            return `
              <div class="month-tile ${isPaid ? 'paid' : ''}" style="cursor:default; ${isDue ? 'border-color:#fca5a5; background:#fef2f2;' : ''}">
                <span class="month-tile-name">${m.label}</span>
                <span class="month-tile-status" style="color:${isPaid ? '#15803d' : isDue ? '#b91c1c' : '#64748b'};">
                  ${isPaid ? 'Lunas' : isDue ? 'Belum Dibayar' : 'Belum Jatuh Tempo'}
                </span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const goPayBtn = document.getElementById('parent-go-pay');
    if (goPayBtn) {
      goPayBtn.addEventListener('click', () => global.SmartfalahApp.navigateTo('parent-pay'));
    }
  }

  function renderParentPay(container, session) {
    const db = loadDb();
    const student = getParentLinkedStudent(db, session);
    if (!student) return;

    let selectedMonths = getStudentUnpaidMonthsUpToNow(student).map((m) => m.key);

    function renderInner() {
      const freshDb = loadDb();
      const freshStudent = getParentLinkedStudent(freshDb, session);
      const totalPay = selectedMonths.length * Number(freshStudent.monthlyFee || 0);

      container.innerHTML = `
        <div class="grid-2" style="grid-template-columns:1.3fr 0.9fr;">
          <div class="panel-card" style="margin-bottom:0;">
            <div class="panel-header">
              <div>
                <div class="panel-title">Pilih Bulan SPP yang Akan Dibayar</div>
                <div class="panel-sub">Ananda: <strong>${escapeHtml(freshStudent.name)}</strong> (Kelas ${escapeHtml(freshStudent.className)})</div>
              </div>
            </div>

            <div class="months-grid">
              ${MONTHS.map((m) => {
                const isPaid = freshStudent.paidMonths.includes(m.key);
                const isSel = selectedMonths.includes(m.key);
                return `
                  <button
                    type="button"
                    class="month-tile ${isPaid ? 'paid' : ''} ${isSel ? 'selected' : ''}"
                    data-month="${m.key}"
                    ${isPaid ? 'disabled' : ''}
                  >
                    <span class="month-tile-name">${m.label}</span>
                    <span class="month-tile-status">${isPaid ? 'Lunas' : isSel ? 'Dipilih' : 'Pilih'}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="panel-card" style="margin-bottom:0;">
            <div class="panel-header">
              <div>
                <div class="panel-title">Konfirmasi Pembayaran Online</div>
                <div class="panel-sub">Pembayaran langsung tercatat &amp; terbit kwitansi sah</div>
              </div>
            </div>

            <form id="parent-pay-form">
              <div class="form-field">
                <label for="pp-method">Pilih Kanal Pembayaran</label>
                <select id="pp-method" class="form-control">
                  <option value="QRIS Sekolah">QRIS MI Nurul Falah (Instan)</option>
                  <option value="Transfer Bank BSI">Virtual Account Bank Syariah Indonesia (BSI)</option>
                  <option value="Transfer Bank BRI">Virtual Account BRI (BRIVA)</option>
                </select>
              </div>

              <div style="padding:12px; background:#f5f9f4; border-radius:10px; font-size:12.5px; color:var(--text-muted); margin-bottom:14px;">
                No. Virtual Account Sekolah: <strong style="color:var(--green-800);">8801-${escapeHtml(freshStudent.nisn)}</strong>
              </div>

              <div style="margin:14px 0; padding:14px; background:#eef7ed; border-radius:12px; display:flex; justify-content:space-between; align-items:center;">
                <span style="font-weight:700;">Total Tagihan (${selectedMonths.length} bln)</span>
                <strong style="font-size:20px; color:var(--green-800);">${formatRupiah(totalPay)}</strong>
              </div>

              <button type="submit" class="btn btn-primary" style="width:100%; height:44px;" ${selectedMonths.length === 0 ? 'disabled' : ''}>
                Bayar SPP Sekarang
              </button>
            </form>
          </div>
        </div>
      `;

      container.querySelectorAll('.month-tile:not(.paid)').forEach((tile) => {
        tile.addEventListener('click', () => {
          const mk = tile.dataset.month;
          if (selectedMonths.includes(mk)) {
            selectedMonths = selectedMonths.filter((x) => x !== mk);
          } else {
            selectedMonths.push(mk);
          }
          renderInner();
        });
      });

      document.getElementById('parent-pay-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (selectedMonths.length === 0) return;

        const latestDb = loadDb();
        const target = latestDb.students.find((s) => s.id === freshStudent.id);
        const method = document.getElementById('pp-method').value;
        const sorted = [...selectedMonths].sort();
        sorted.forEach((m) => {
          if (!target.paidMonths.includes(m)) target.paidMonths.push(m);
        });

        const trxId = `TRX-202611-${String(latestDb.transactions.length + 101).slice(-3)}`;
        latestDb.transactions.unshift({
          id: trxId,
          date: '2026-11-30',
          studentId: target.id,
          studentName: target.name,
          className: target.className,
          months: sorted,
          amount: sorted.length * Number(target.monthlyFee || 0),
          method,
          officer: 'Wali Murid (Online)',
          note: `Dibayar oleh ${session.fullName}`
        });
        saveDb(latestDb);
        selectedMonths = [];
        global.SmartfalahApp.showToast('Pembayaran SPP berhasil! Kwitansi digital telah diterbitkan.');
        renderInner();
        openReceiptModal(trxId);
      });
    }

    renderInner();
  }

  function renderParentHistory(container, session) {
    const db = loadDb();
    const student = getParentLinkedStudent(db, session);
    const list = db.transactions.filter((t) => t.studentId === student?.id);

    container.innerHTML = `
      <div class="panel-card">
        <div class="panel-header">
          <div>
            <div class="panel-title">Riwayat Pembayaran SPP — ${escapeHtml(student?.name || '-')}</div>
            <div class="panel-sub">Bukti pembayaran resmi ${escapeHtml(db.settings.schoolName)}</div>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Transaksi</th>
                <th>Tanggal</th>
                <th>Bulan SPP</th>
                <th>Metode</th>
                <th>Nominal</th>
                <th>Kwitansi</th>
              </tr>
            </thead>
            <tbody>
              ${
                list.length === 0
                  ? `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">Belum ada riwayat transaksi.</td></tr>`
                  : list
                      .map(
                        (t) => `
                        <tr>
                          <td><strong>${escapeHtml(t.id)}</strong></td>
                          <td>${formatDateId(t.date)}</td>
                          <td>${escapeHtml(t.months.map(getMonthLabel).join(', '))}</td>
                          <td>${escapeHtml(t.method)}</td>
                          <td><strong style="color:var(--green-800);">${formatRupiah(t.amount)}</strong></td>
                          <td><button type="button" class="btn btn-secondary btn-sm btn-p-receipt" data-trx="${escapeHtml(t.id)}">Lihat Kwitansi</button></td>
                        </tr>
                      `
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll('.btn-p-receipt').forEach((btn) => {
      btn.addEventListener('click', () => openReceiptModal(btn.dataset.trx));
    });
  }

  global.SmartfalahDashboard = {
    renderOverview,
    renderPayView,
    renderStudentsView,
    renderArrearsView,
    renderHistoryView,
    renderSettingsView,
    renderParentHome,
    renderParentPay,
    renderParentHistory
  };
})(window);
