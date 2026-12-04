/**
 * SMARTFALAH - MI Nurul Falah SPP Management Data Store
 * Handles localStorage persistence, default seed data, and helper formatters.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'smartfalah_minf_db_v1';
  const SESSION_KEY = 'smartfalah_minf_session_v1';

  // Academic Year 2026/2027 (Juli 2026 - Juni 2027)
  // Current month index = 4 (November 2026)
  const MONTHS = [
    { key: '2026-07', short: 'Jul', label: 'Juli 2026', index: 0 },
    { key: '2026-08', short: 'Agu', label: 'Agustus 2026', index: 1 },
    { key: '2026-09', short: 'Sep', label: 'September 2026', index: 2 },
    { key: '2026-10', short: 'Okt', label: 'Oktober 2026', index: 3 },
    { key: '2026-11', short: 'Nov', label: 'November 2026', index: 4 },
    { key: '2026-12', short: 'Des', label: 'Desember 2026', index: 5 },
    { key: '2027-01', short: 'Jan', label: 'Januari 2027', index: 6 },
    { key: '2027-02', short: 'Feb', label: 'Februari 2027', index: 7 },
    { key: '2027-03', short: 'Mar', label: 'Maret 2027', index: 8 },
    { key: '2027-04', short: 'Apr', label: 'April 2027', index: 9 },
    { key: '2027-05', short: 'Mei', label: 'Mei 2027', index: 10 },
    { key: '2027-06', short: 'Jun', label: 'Juni 2027', index: 11 }
  ];

  const CURRENT_MONTH_KEY = '2026-11';
  const CURRENT_MONTH_INDEX = 4;

  const CLASSES = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

  function createDefaultDb() {
    return {
      settings: {
        schoolName: 'MI Nurul Falah',
        npsn: '60708924',
        address: 'Jl. Pendidikan Islam No. 45, Kec. Sukmajaya',
        academicYear: '2026/2027',
        semester: 'Ganjil',
        treasurerName: 'Hj. Siti Aminah, S.Pd.I',
        principalName: 'Drs. H. Abdul Malik, M.Pd',
        tariffs: {
          Reguler: 150000,
          Subsidi: 75000,
          Beasiswa: 0
        }
      },
      users: [
        {
          id: 'u-admin',
          username: 'admin',
          fullName: 'Hj. Siti Aminah (Bendahara)',
          phone: '081290001122',
          password: 'admin123',
          role: 'admin',
          linkedStudentId: null
        },
        {
          id: 'u-sahroni',
          username: 'Ahmad Sahroni',
          fullName: 'Ahmad Sahroni',
          phone: '081932101787',
          password: 'Ahmadsahroni1',
          role: 'parent',
          linkedStudentId: 's-07'
        }
      ],
      students: [
        {
          id: 's-01',
          nisn: '0192837401',
          name: 'Aisyah Putri Ramadhani',
          className: '1A',
          parentName: 'Bapak Hendra Wijaya',
          phone: '081234560001',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-02',
          nisn: '0192837402',
          name: 'Muhammad Bilal Al-Fatih',
          className: '1A',
          parentName: 'Ibu Nurul Hidayah',
          phone: '081234560002',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10']
        },
        {
          id: 's-03',
          nisn: '0192837403',
          name: 'Zahra Khairunnisa',
          className: '1B',
          parentName: 'Bapak Ridwan Kamil',
          phone: '081234560003',
          category: 'Subsidi',
          monthlyFee: 75000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-04',
          nisn: '0192837404',
          name: 'Rizky Pratama Putra',
          className: '2A',
          parentName: 'Ibu Dewi Sartika',
          phone: '081234560004',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09']
        },
        {
          id: 's-05',
          nisn: '0192837405',
          name: 'Nayla Azzahra',
          className: '2B',
          parentName: 'Bapak Yusuf Mansur',
          phone: '081234560005',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-06',
          nisn: '0192837406',
          name: 'Fajar Maulana Malik',
          className: '3A',
          parentName: 'Ibu Kartika Sari',
          phone: '081234560006',
          category: 'Beasiswa',
          monthlyFee: 0,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-07',
          nisn: '0192837407',
          name: 'Muhammad Fathan Sahroni',
          className: '4A',
          parentName: 'Ahmad Sahroni',
          phone: '081932101787',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10']
        },
        {
          id: 's-08',
          nisn: '0192837408',
          name: 'Siti Fatimah Az-Zahra',
          className: '3B',
          parentName: 'Bapak Agus Salim',
          phone: '081234560008',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-09',
          nisn: '0192837409',
          name: 'Daffa Aditya Nugroho',
          className: '4A',
          parentName: 'Ibu Ratna Kusuma',
          phone: '081234560009',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08']
        },
        {
          id: 's-10',
          nisn: '0192837410',
          name: 'Salma Salsabila',
          className: '4B',
          parentName: 'Bapak Budi Santoso',
          phone: '081234560010',
          category: 'Subsidi',
          monthlyFee: 75000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-11',
          nisn: '0192837411',
          name: 'Hafiz Al-Qurani',
          className: '5A',
          parentName: 'Ibu Rina Marlina',
          phone: '081234560011',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-12',
          nisn: '0192837412',
          name: 'Keisya Putri Maharani',
          className: '5B',
          parentName: 'Bapak Arif Rahman',
          phone: '081234560012',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10']
        },
        {
          id: 's-13',
          nisn: '0192837413',
          name: 'Rayyan Zulfikar',
          className: '6A',
          parentName: 'Bapak Eko Prasetyo',
          phone: '081234560013',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-14',
          nisn: '0192837414',
          name: 'Humaira Azzura',
          className: '6A',
          parentName: 'Ibu Fitriani',
          phone: '081234560014',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09']
        },
        {
          id: 's-15',
          nisn: '0192837415',
          name: 'Ibrahim Khalifah',
          className: '6B',
          parentName: 'Bapak Lukman Hakim',
          phone: '081234560015',
          category: 'Reguler',
          monthlyFee: 150000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
        },
        {
          id: 's-16',
          nisn: '0192837416',
          name: 'Nadia Safira',
          className: '5A',
          parentName: 'Ibu Melati Putri',
          phone: '081234560016',
          category: 'Subsidi',
          monthlyFee: 75000,
          paidMonths: ['2026-07', '2026-08', '2026-09', '2026-10']
        }
      ],
      transactions: [
        {
          id: 'TRX-202611-001',
          date: '2026-11-30',
          studentId: 's-01',
          studentName: 'Aisyah Putri Ramadhani',
          className: '1A',
          months: ['2026-11'],
          amount: 150000,
          method: 'QRIS Sekolah',
          officer: 'Hj. Siti Aminah',
          note: 'Lunas tepat waktu'
        },
        {
          id: 'TRX-202611-002',
          date: '2026-11-28',
          studentId: 's-05',
          studentName: 'Nayla Azzahra',
          className: '2B',
          months: ['2026-10', '2026-11'],
          amount: 300000,
          method: 'Transfer Bank BSI',
          officer: 'Hj. Siti Aminah',
          note: 'Pembayaran 2 bulan sekaligus'
        },
        {
          id: 'TRX-202611-003',
          date: '2026-11-25',
          studentId: 's-08',
          studentName: 'Siti Fatimah Az-Zahra',
          className: '3B',
          months: ['2026-11'],
          amount: 150000,
          method: 'Tunai / Loket TU',
          officer: 'Hj. Siti Aminah',
          note: '-'
        },
        {
          id: 'TRX-202611-004',
          date: '2026-11-20',
          studentId: 's-11',
          studentName: 'Hafiz Al-Qurani',
          className: '5A',
          months: ['2026-11'],
          amount: 150000,
          method: 'Transfer Bank BRI',
          officer: 'Hj. Siti Aminah',
          note: '-'
        },
        {
          id: 'TRX-202611-005',
          date: '2026-11-18',
          studentId: 's-13',
          studentName: 'Rayyan Zulfikar',
          className: '6A',
          months: ['2026-11'],
          amount: 150000,
          method: 'QRIS Sekolah',
          officer: 'Hj. Siti Aminah',
          note: '-'
        },
        {
          id: 'TRX-202611-006',
          date: '2026-11-12',
          studentId: 's-15',
          studentName: 'Ibrahim Khalifah',
          className: '6B',
          months: ['2026-11'],
          amount: 150000,
          method: 'Tunai / Loket TU',
          officer: 'Hj. Siti Aminah',
          note: '-'
        },
        {
          id: 'TRX-202611-007',
          date: '2026-11-10',
          studentId: 's-03',
          studentName: 'Zahra Khairunnisa',
          className: '1B',
          months: ['2026-11'],
          amount: 75000,
          method: 'Tunai / Loket TU',
          officer: 'Hj. Siti Aminah',
          note: 'Tarif Subsidi'
        },
        {
          id: 'TRX-202611-008',
          date: '2026-11-08',
          studentId: 's-10',
          studentName: 'Salma Salsabila',
          className: '4B',
          months: ['2026-11'],
          amount: 75000,
          method: 'QRIS Sekolah',
          officer: 'Hj. Siti Aminah',
          note: 'Tarif Subsidi'
        },
        {
          id: 'TRX-202610-014',
          date: '2026-10-15',
          studentId: 's-07',
          studentName: 'Muhammad Fathan Sahroni',
          className: '4A',
          months: ['2026-10'],
          amount: 150000,
          method: 'Transfer Bank BSI',
          officer: 'Wali Murid (Online)',
          note: 'Dibayar oleh Ahmad Sahroni'
        },
        {
          id: 'TRX-202610-013',
          date: '2026-10-12',
          studentId: 's-02',
          studentName: 'Muhammad Bilal Al-Fatih',
          className: '1A',
          months: ['2026-10'],
          amount: 150000,
          method: 'Tunai / Loket TU',
          officer: 'Hj. Siti Aminah',
          note: '-'
        },
        {
          id: 'TRX-202609-011',
          date: '2026-09-14',
          studentId: 's-07',
          studentName: 'Muhammad Fathan Sahroni',
          className: '4A',
          months: ['2026-08', '2026-09'],
          amount: 300000,
          method: 'Transfer Bank BSI',
          officer: 'Wali Murid (Online)',
          note: 'SPP Agustus & September'
        }
      ]
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultDb();
        saveDb(fresh);
        return fresh;
      }
      return JSON.parse(raw);
    } catch (e) {
      return createDefaultDb();
    }
  }

  function saveDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function resetDb() {
    const fresh = createDefaultDb();
    saveDb(fresh);
    return fresh;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(session) {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  }

  function formatRupiah(num) {
    const n = Number(num) || 0;
    return 'Rp ' + n.toLocaleString('id-ID');
  }

  function formatDateId(isoDate) {
    if (!isoDate) return '-';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    const bulan = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    const mIdx = parseInt(parts[1], 10) - 1;
    return `${parts[2]} ${bulan[mIdx] || parts[1]} ${parts[0]}`;
  }

  function getMonthLabel(key) {
    const found = MONTHS.find((m) => m.key === key);
    return found ? found.label : key;
  }

  function getStudentUnpaidMonthsUpToNow(student) {
    return MONTHS.filter(
      (m) => m.index <= CURRENT_MONTH_INDEX && !student.paidMonths.includes(m.key)
    );
  }

  function getStudentArrears(student) {
    const unpaid = getStudentUnpaidMonthsUpToNow(student);
    return unpaid.length * (Number(student.monthlyFee) || 0);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  global.SmartfalahData = {
    MONTHS,
    CLASSES,
    CURRENT_MONTH_KEY,
    CURRENT_MONTH_INDEX,
    loadDb,
    saveDb,
    resetDb,
    getSession,
    saveSession,
    formatRupiah,
    formatDateId,
    getMonthLabel,
    getStudentUnpaidMonthsUpToNow,
    getStudentArrears,
    escapeHtml
  };
})(window);
