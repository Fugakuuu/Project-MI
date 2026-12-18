<?php

namespace Database\Seeders;

use App\Models\KategoriTagihan;
use App\Models\Kelas;
use App\Models\PengaturanSekolah;
use App\Models\Pengguna;
use App\Models\Siswa;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Pengaturan Sekolah
        PengaturanSekolah::create([
            'nama_sekolah' => 'MI Nurul Falah',
            'tahun_ajaran' => '2026 / 2027',
            'nama_bank' => 'Bank BRI',
            'no_rekening' => '0123-4567-8910-112',
            'atas_nama_rekening' => 'MI Nurul Falah',
            'nominal_spp_default' => 55000,
            'nominal_lks_default' => 150000,
        ]);

        // 2. Pengguna Admin (2 TU & 1 Bendahara)
        Pengguna::create([
            'nama' => 'Admin TU 1',
            'nama_pengguna' => 'admin_TU1',
            'telepon' => '087865579786',
            'email' => 'tu1@minurulfalah.sch.id',
            'peran' => 'admin',
            'kata_sandi' => Hash::make('tunurulfalah1'),
        ]);

        Pengguna::create([
            'nama' => 'Admin TU 2',
            'nama_pengguna' => 'admin_TU2',
            'telepon' => '087865579787',
            'email' => 'tu2@minurulfalah.sch.id',
            'peran' => 'admin',
            'kata_sandi' => Hash::make('tunurulfalah2'),
        ]);

        Pengguna::create([
            'nama' => 'Bendahara',
            'nama_pengguna' => 'bendahara',
            'telepon' => '087865579788',
            'email' => 'bendahara@minurulfalah.sch.id',
            'peran' => 'admin',
            'kata_sandi' => Hash::make('bennurulfalah'),
        ]);

        // 3. Kelas (Tahun Pelajaran 2026-2027)
        $daftarKelas = [];
        foreach (['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B', '6C'] as $namaKelas) {
            $daftarKelas[$namaKelas] = Kelas::create(['nama' => $namaKelas]);
        }

        // 4. Kategori Tagihan
        KategoriTagihan::create(['nama' => 'SPP', 'tipe' => 'monthly']);
        KategoriTagihan::create(['nama' => 'LKS', 'tipe' => 'once']);

        // 5. Data Siswa Tahun Pelajaran 2026-2027 (dari file Excel TAHUN 2026-2027)
        // Status Yatim dicocokkan dari data bayaran tahun sebelumnya -> Bebas Bayar
        $dataSiswa = [
            // Kelas 1A
            ['111232010042260001', 'AISHWA KALILA NAYYA', '1A', false],
            ['111232010042260002', 'ALSYA AMORA PUTRI', '1A', false],
            ['111232010042260003', 'AQUEENSHA ZELINE AZZALFA', '1A', false],
            ['111232010042260004', 'ATHAFARIZ KAVIN AL-AYYUBI', '1A', false],
            ['111232010042260005', 'ATTAHAYA RAISYA AQILAH', '1A', false],
            ['111232010042260006', 'AULIANDARY PUTRADARMA', '1A', false],
            ['111232010042260007', 'BASTIAN SIDIQ NURAHMAN', '1A', false],
            ['111232010042260008', 'BASYIRA PUTRI', '1A', false],
            ['111232010042260009', 'CHARIL RAFQI ALFAREZEL', '1A', false],
            ['111232010042260010', 'DAISHA ASLA RAMADHANI', '1A', false],
            ['111232010042260000-1', 'DEFARELL ADAM AHAFRAN', '1A', false],
            ['111232010042260011', 'DIKA RIVAL SANJAYA', '1A', false],
            ['111232010042260012', 'FACHRI ARDIYANA', '1A', false],
            ['111232010042260013', 'FATIMAH SHAKILA KHAIRINA', '1A', false],
            ['111232010042260014', 'HILWA AINACA', '1A', false],
            ['111232010042260015', 'INAYAH SHAFA DINARA', '1A', false],
            ['111232010042260016', 'INTAN AIYSAH RAMADHANI', '1A', false],
            ['111232010042260018', 'KHALFAN MUHMMAD SYAQHI', '1A', false],
            ['111232010042260017', 'KAYESA ASMA FATINA', '1A', false],

            // Kelas 1B
            ['111232010042260019', 'KHANZA NUR ALFIYAH', '1B', false],
            ['111232010042260020', 'MUHAMAD ALBIANSYAH', '1B', false],
            ['111232010042260022', 'MUHAMMAD AL FATIH', '1B', false],
            ['111232010042260021', 'MUHAMAD ATHA ZEVA SYAH', '1B', false],
            ['111232010042260023', 'MUHAMMAD MEDHY LATHIF', '1B', false],
            ['111232010042260024', 'MUHAMMAD NAUFAL AL MUGHNI', '1B', false],
            ['111232010042260025', 'MUHAMMAD RASYID MAULANA', '1B', false],
            ['111232010042260027', 'MUHAMMAD SULTHAN ALFATIH', '1B', false],
            ['111232010042260028', 'NAMIRA ADZKIYA', '1B', false],
            ['111232010042260029', 'NAZRIEL AIDIL RASYAD', '1B', false],
            ['111232010042260030', 'RADIFA NUR ADINDA', '1B', false],
            ['111232010042260031', 'RAFIFAH KAMILA MULYANI', '1B', false],
            ['111232010042260032', 'RASIL KHALID ARIFIN', '1B', false],
            ['111232010042260000-2', 'RAYKAL ELVAN SAGARA', '1B', false],
            ['111232010042260035', 'RIZKI KURNIAWAN PURNAMA', '1B', false],
            ['111232010042260033', 'RIYANTI', '1B', false],
            ['111232010042260034', 'RIZA AKBAR RAMADHAN', '1B', false],
            ['111232010042260036', 'SULAIMAN ALI', '1B', false],
            ['111232010042260037', 'WUNGU AJI KENCANA JAGADHITA', '1B', false],

            // Kelas 2A
            ['111232010042250001', 'Albi dylan', '2A', false],
            ['111232010042250002', 'Asyifa nadhifa cahya Al rizki', '2A', false],
            ['111232010042250003', 'Atharizq galang setiawan', '2A', false],
            ['111232010042250004', 'Azayaka yonna syahquita', '2A', false],
            ['111232010042250005', 'Azzam rasya hermansyah', '2A', false],
            ['111232010042250006', 'Bunayyah safaluna ruhyat', '2A', false],
            ['111232010042250007', 'Devandra putra reifansyah', '2A', false],
            ['111232010042250008', 'Farzana aiyra sheza', '2A', false],
            ['111232010042250009', 'Fathiyatul mukarromah', '2A', false],
            ['111232010042250010', 'Hafis avan maulana', '2A', false],
            ['111232010042250011', 'Haura aleesha zahra', '2A', false],
            ['111232010042250012', 'Isnaindah salsa Qotrunada', '2A', false],
            ['111232010042250013', 'Kayshar naufal sanjaya', '2A', false],
            ['111232010042250014', 'Muhamad artanabil', '2A', false],
            ['111232010042250015', 'Muhammad ali hidayat', '2A', false],
            ['111232010042250016', 'Muhammad alii syaqif', '2A', false],
            ['111232010042250017', 'Muhammad ar-rasyid sasmita', '2A', false],
            ['111232010042250018', 'Muhammad arsya alfarizi', '2A', false],
            ['111232010042250019', 'Muhammad Darda sahlan', '2A', false],
            ['111232010042250020', 'Hanum Anesya Rezaldi', '2A', false],

            // Kelas 2B
            ['111232010042250021', 'Muhammad Fathian Raffasya', '2B', false],
            ['111232010042250022', 'Muhammad Gaffar Hanafi', '2B', false],
            ['111232010042250023', 'Muhammad Ilyas Hudaifi', '2B', false],
            ['111232010042250024', 'Muhammad Nur Faris', '2B', false],
            ['111232010042250025', 'Muhammad Rhamadhan Haikal', '2B', false],
            ['111232010042250026', 'Muhammad Zahran Al Fiqri', '2B', false],
            ['111232010042250027', 'Radeva Albiyansah', '2B', false],
            ['111232010042250028', 'Rafael Althafarizky', '2B', false],
            ['111232010042250029', 'Rifai Ramadhan', '2B', false],
            ['111232010042250030', 'Rumaisha Aziza', '2B', false],
            ['111232010042250031', 'Sasha Kirana Azzahra', '2B', false],
            ['111232010042250032', 'Syauqi Raffan Ar Rasyid', '2B', false],
            ['111232010042250033', 'Widia Arta Noer Aeni', '2B', false],
            ['11123201004225034', 'Wilda Naila Royyani', '2B', false],
            ['111232010042250035', 'Zaenal Abiddin', '2B', false],
            ['111232010042250036', 'Zea Almaira', '2B', false],
            ['111232010042250037', 'Zhafran Fathariandi', '2B', false],
            ['111232010042250038', 'Zhalika Nafisa Alfatunnisa', '2B', false],

            // Kelas 3A
            ['111232010042240001', 'Abdyana Shabira', '3A', false],
            ['111232010042240003', 'Affan Pramaja', '3A', false],
            ['111232010042240004', 'Aila Ayudia Inara', '3A', false],
            ['111232010042240005', 'Alesha Novalia Syarif', '3A', false],
            ['111232010042240006', 'Almaizar', '3A', false],
            ['111232010042240007', 'Almer Falah Fahreza', '3A', false],
            ['111232010042240008', 'Alvian Alviansyah', '3A', false],
            ['111232010042240009', 'Arrafi Ibrahim', '3A', false],
            ['111232010042240010', 'Azkayra Rahman', '3A', false],
            ['111232010042240011', 'Azkhaira Rahmadhania', '3A', false],
            ['111232010042240002', 'Adiba Fathma', '3A', false],
            ['111232010042240012', 'Deby Zahira Ramadhani', '3A', false],
            ['111232010042240013', 'Fattahul Aufa Al-Athar', '3A', false],
            ['111232010042240014', 'Fauzan Arbani', '3A', false],
            ['111232010042240015', 'Fitria Andini', '3A', false],
            ['111232010042240016', 'Hanna Syarifah Khumaira', '3A', false],
            ['111232010042240017', 'Ibrahim Ali', '3A', false],
            ['111232010042240019', 'Indra Surya Junaedi', '3A', false],

            // Kelas 3B
            ['111232010042240039', 'KINARA AFRIYANI PUTRI', '3B', false],
            ['111232010042240020', 'M REVAN ADITYA', '3B', false],
            ['111232010042240028', 'MEISYA AZALEA PURNAMA', '3B', false],
            ['111232010042240022', 'MUGNIL LABIB', '3B', false],
            ['111232010042240023', 'MUHAMAD LUCKY RIFANDI', '3B', false],
            ['111232010042240024', 'MUHAMAD NABIL ARDHANI', '3B', false],
            ['111232010042240025', 'MUHAMAD RISWAN SUDIRMAN', '3B', false],
            ['111232010042240027', 'MUHAMMAD AL FATIH FIRDAUS', '3B', false],
            ['1112320100420029', 'MUHAMMAD FAHRI ALFAREZI', '3B', false],
            ['1112320100420030', 'MUHAMMAD JAUHAR MUSTAFID', '3B', false],
            ['111232010042240031', 'MUHAMMAD RELLIAN', '3B', false],
            ['111232010042240032', 'RAMA ALFI ILHAM', '3B', false],
            ['111232010042240033', 'SHAFIN ALFARIZQI HANDARIAN', '3B', false],
            ['111232010042240034', 'SAFIRA NUR RAMADHANI', '3B', false],
            ['111232010042240035', 'SEPTIAN NUGRAHA', '3B', false],
            ['111232010042240037', 'SYAHNAS AZ ZAHRA ALFATULNISA', '3B', false],
            ['111232010042240040', 'MELKA JULIANI', '3B', false],
            ['111232010042240036', 'SYAHLA NUR AZIZAH', '3B', false],

            // Kelas 4A
            ['111232010042230001', 'Adara Fredelia Ulani', '4A', false],
            ['111232010042230002', 'Adila Nisa Supriadi', '4A', false],
            ['111232010042230004', 'Ahmad Raditiya Nugraha', '4A', false],
            ['111232010042230007', 'Ayra Mysha Naira', '4A', false],
            ['111232010042230005', 'Alfan Setiawan Zibran', '4A', false],
            ['111232010042230006', 'Alifia Miqayla Putri', '4A', false],
            ['111232010042230008', 'Askila Devi', '4A', false],
            ['111232010042230009', 'Azqa Abqan Ardhani', '4A', false],
            ['111232010042230011', 'Bunga Jelita Sari', '4A', false],
            ['111232010042230012', 'Cintya Rizki Azahra', '4A', false],
            ['111232010042230013', 'Dewi Arum Rengganis', '4A', false],
            ['111232010042230014', 'Dimas Ramdhani', '4A', true],
            ['111232010042230015', 'Fatimah Azzahra', '4A', false],
            ['111232010042230016', 'Fitriana', '4A', false],
            ['111232010042230017', 'Ghifari Farzana Ardonia Orlin', '4A', false],
            ['111232010042230018', 'Hafiza Nur Az Zahra', '4A', false],
            ['111232010042230019', 'Haura Zhahira Mutiara Azhar', '4A', false],
            ['111232010042230020', 'Khaila Ashalina Nafisa', '4A', false],
            ['111232010042230021', 'Khumaira Putri Nafisa', '4A', true],
            ['111232010042240026', 'M. Ahsan Al Hafiz', '4A', false],
            ['111232010042230022', 'Maqil Izzadin Syabani', '4A', false],
            ['111232010042230040', 'Raffasya Zidan Ahmad', '4A', false],
            ['111232010042230011-2', 'M. Rhaka .L', '4A', false],

            // Kelas 4B
            ['111232010042230010', 'Bilis Anggara Heri', '4B', false],
            ['111232010042230023', 'Marwah nur F', '4B', false],
            ['111232010042230024', 'M Tegar Tashriqi', '4B', false],
            ['111232010042230025', 'M Alif Malik Ibrahim', '4B', false],
            ['111232010042230026', 'M Farel Ar Rafif', '4B', false],
            ['111232010042230028', 'Muhammad Riski', '4B', false],
            ['111232010042230029', 'Muhammad Akbar', '4B', false],
            ['111232010042230030', 'M Alwi Fahrizal', '4B', false],
            ['111232010042230031', 'M Alzam Amanullah', '4B', false],
            ['111232010042230032', 'M Fariz At Tirmidzi', '4B', false],
            ['111232010042230033', 'M Fathir Ar Rahman', '4B', false],
            ['111232010042230034', 'M Ihsan Abdullah', '4B', false],
            ['111232010042230036', 'M Sultan Khadavi', '4B', false],
            ['111232010042230037', 'Nowela Atta Mirano', '4B', false],
            ['111232010042230038', 'Nurhasna', '4B', false],
            ['111232010042230039', 'Rafardhan Attar A', '4B', false],
            ['111232010042230042', 'Resva Al-Biva R', '4B', false],
            ['111232010042230043', 'Salwa Nurfadillah', '4B', false],
            ['111232010042230044', 'Syahila Risqiana R', '4B', false],
            ['111232010042230045', 'Wahyumia Mustika D', '4B', false],
            ['111232010042230046', 'Zea Febriana A', '4B', false],

            // Kelas 5A
            ['111232010042220001', 'ABYAN AYYASH', '5A', false],
            ['111232010042220002', 'ADEEVA AFSHEEN MYESA', '5A', false],
            ['111232010042220003', 'ADIP ZAINUL MUTAQIN', '5A', false],
            ['111232010042220004', 'AHMAD FAROJI', '5A', false],
            ['111232010042220005', 'AHMAD IBRAHIM ARROSIDI', '5A', false],
            ['111232010042220006', 'AKHTAR HAIDAR ZEROUN', '5A', false],
            ['111232010042220009', 'ALIFIANDRA ZAKY AHMAD', '5A', false],
            ['111232010042220010', 'ANDARRA PUTRI LUNGASA', '5A', false],
            ['111232010042220011', 'ANNASYA ADZRA SYAFIRA', '5A', false],
            ['111232010042220012', 'ANNISA NAJWA KHAIRA WILDA', '5A', false],
            ['111232010042220013', 'APRILIA SALSABILA', '5A', false],
            ['111232010042220015', 'ARDHAN FADHILAH', '5A', false],
            ['111232010042220016', 'ARKANA AL GHIFARI', '5A', false],
            ['111232010042220017', 'AROFATUL ALYA', '5A', false],
            ['111232010042220018', 'ARSILA DZAKITARUNAJA AS SIDQI', '5A', false],
            ['111232010042220020', 'AURELIA NUR ASYIFA', '5A', false],
            ['111232010042220022', 'BILQIS DZAFIRA HUMAM', '5A', false],
            ['111232010042220023', 'COGAN ARJUNA SATRIA', '5A', false],
            ['111232010042220026', 'DARIN MU\'FIDAH', '5A', false],
            ['111232010042220064', 'DZULQARNAIN ALI', '5A', false],
            ['111232010042220027', 'FAHMI AFRIANZA KOSWARA', '5A', false],
            ['111232010042220028', 'FARIDA KAYYISAH', '5A', false],
            ['111232010042220029', 'FATAR RIZKY RAMADAN', '5A', false],
            ['111232010042220030', 'HATTARAJA GUMARA', '5A', false],
            ['111232010042220031', 'HIBATULLAH ARRAFIF SENNANDA', '5A', false],

            // Kelas 5B
            ['111232010042220032', 'HILYA NAHDA HAFIDZAH', '5B', false],
            ['111232010042220033', 'IBNU SUBAGJA', '5B', false],
            ['111232010042220035', 'M. ATTHARIZ AL FAYYAD', '5B', true],
            ['111232010042220041', 'M. DIRGANTARA ATTAHIR', '5B', false],
            ['111232010042220040', 'M. BHAGIRAL- FARIZI', '5B', false],
            ['111232010042220037', 'M. ABIDZAR AL GHIFARI', '5B', false],
            ['111232010042220039', 'M. ALI ZHUNNURAIN', '5B', false],
            ['111232010042220038', 'M. AKMAL ANANDA PUTRA', '5B', false],
            ['111232010042220036', 'M. ADITTIYA PERMANA', '5B', false],
            ['111232010042220042', 'M. JOVAN MAULANA PUTRA B', '5B', false],
            ['111232010042220044', 'M. NOVAL RAYAN', '5B', false],
            ['111232010042220043', 'M. KHIAR ADHA', '5B', false],
            ['111232010042220049', 'NADA SULISTIAWATI', '5B', false],
            ['111232010042220048', 'M. ZAKI KURNIAWAN', '5B', false],
            ['111232010042220045', 'M. RAFKA ADRIAN', '5B', false],
            ['111232010042220050', 'NADYRA RESTIANA WULANDARI', '5B', false],
            ['111232010042220051', 'NUR RISKI PADILAH', '5B', false],
            ['111232010042220055', 'RIYANA', '5B', false],
            ['111232010042220053', 'RAKHSANDRINA KAYSA SHAKI', '5B', false],
            ['111232010042220056', 'RIZAL ADITIYA GUMILANG', '5B', false],
            ['111232010042220058', 'SERLY ANAVITA', '5B', false],
            ['111232010042220057', 'SAADAH NUR HASANAH MAULIDINA', '5B', false],
            ['111232010042200095', 'M. NAFISA ALFARIZI', '5B', false],

            // Kelas 6A
            ['111232010042210001', 'ABIYANA AIRA RAMADHAN', '6A', false],
            ['111232010042210002', 'ADINDA SAFITRI', '6A', false],
            ['111232010042210003', 'AFIFATUR ROHMANIYYAH', '6A', false],
            ['111232010042210004', 'AFIQAH FITRIA MULYONO', '6A', false],
            ['20210104', 'AHMAD AZKA AZHARI', '6A', false],
            ['111232010042210005', 'AHMAD ZAENAL MUTTAQIN', '6A', true],
            ['111232010042210007', 'ANNISA PUTRI MAHARANI', '6A', false],
            ['111232010042210008', 'AROYANDI MAHARDIKA', '6A', false],
            ['111232010042210009', 'ASHA AYYUBI RAMLAN', '6A', false],
            ['111232010042210010', 'AULIA AZAHRA', '6A', false],
            ['111232010042210011', 'AURA ZAHRA SALSABILA', '6A', false],
            ['111232010042210012', 'AYYASH IKHWAN ZAHID', '6A', false],
            ['111232010042210013', 'AZKA QOMARA', '6A', false],
            ['111232010042210013-2', 'AZKA PUTRA KAYANA', '6A', false],
            ['111232010042210014', 'AZKA TIRTA ALQODAR', '6A', false],
            ['111232010042210015', 'BILQIS HUMAYRAH TAJUDIN', '6A', true],
            ['111232010042210016', 'DENIS PRASTIYO', '6A', false],
            ['111232010042210017', 'DHAFITHA NIZZA NUR AZIZAH', '6A', false],
            ['111232010042210018', 'DINDA KHAIRUNNISA SALSABILLA', '6A', false],
            ['111232010042210019', 'ELLEN NAURA AHMAD', '6A', false],
            ['111232010042210020', 'FAIDZA DARA', '6A', false],
            ['111232010042220062', 'QUEEN NEYZA VANINDYA', '6A', false],

            // Kelas 6B
            ['111232010058211005', 'CHIKO LUCKYAWAN', '6B', false],
            ['111232010042210022', 'FATIMAH SHAKILA KHAIRINA', '6B', false],
            ['111232010042212301', 'FIRMANZ FERDIANSYAH KOSASIH', '6B', false],
            ['111232010042210024', 'GILANG ERLANGGA SASMITA', '6B', true],
            ['111232010042210025', 'GLADIS UMBARI SASMITA', '6B', true],
            ['111232010042210026', 'HAFIF MIFTAHUDIN', '6B', true],
            ['111232010042210027', 'IBNU ATHA ANDRIAN', '6B', false],
            ['111232010042210028', 'INTAN NUR BAETI', '6B', false],
            ['111232010042210029', 'JASMINE RIZKY FADILLAH', '6B', false],
            ['111232010042210030', 'JESIKA RAMADANI HIDAYAT', '6B', false],
            ['111232010042210031', 'JIHAN HISANAH', '6B', false],
            ['111232010042210032', 'KAFAIKA ADNIN NUZULA', '6B', false],
            ['111232010042210033', 'KHARIZA PRITHA PUTRI', '6B', false],
            ['111232010042210035', 'KIREI SYAHRIN AYUNDA', '6B', false],
            ['111232010042210036', 'MUHAMAD AGHA ZHUFAR SYAH', '6B', false],
            ['111232010042210037', 'MUHAMMAD ARSA KHAIRY YUSRIANTO', '6B', false],
            ['111232010042210038', 'MUHAMAD ARSYA AL-FAJRI', '6B', false],
            ['111232010042210039', 'MUHAMMAD AZRI FAEYZA HIDAYATULLAH', '6B', false],
            ['111232010042210040', 'MUHAMMAD FAREL AL ASSHAD', '6B', false],
            ['111232010042210041', 'MUHAMMAD SYAMIL AL ARKHAN', '6B', false],
            ['111232010042210042', 'MUHAMAD AZKA NABIL FALAH', '6B', false],
            ['111232010042210045', 'MUHAMMAD BILAL ABDURRAHMAN', '6B', false],
            ['111232010042210043', 'MUHAMMAD FATTAN FATTURAHMAN', '6B', false],
            ['111232010042210044', 'MUHAMMAD RAFANDRA PRATAMA', '6B', false],

            // Kelas 6C
            ['111232010042210069', 'M ZAE ADITYA', '6C', false],
            ['111232010042210046', 'M ZAE ASWIN', '6C', false],
            ['111232010042210093', 'MARSYA PUTRI YUWONO', '6C', false],
            ['111232010042210048', 'MUHAMAD DAFFA GANENDRA', '6C', false],
            ['111232010042210049', 'MUHAMMAD FIRJATULLAH', '6C', false],
            ['111232010042210050', 'MUHAMMAD SHEVA FEBRIANSYAH', '6C', false],
            ['111232010042210051', 'NADHIFA RAMADHANI', '6C', false],
            ['111232010042210052', 'NASYA MARATASARI', '6C', false],
            ['111232010042210021', 'PASHA HAIDAR FUAD', '6C', false],
            ['111232010042210054', 'RADEN KIANA ALMERA', '6C', false],
            ['111232010042210055', 'RAKEAN AZHAR SYAKIR', '6C', false],
            ['111232010042210056', 'RANIA ZHALWA APRILLIA', '6C', false],
            ['111232010042210057', 'REYHAN', '6C', false],
            ['111232010042210058', 'SAIF ABDUL AZMI', '6C', false],
            ['111232010042210059', 'SAKILA PUTRI CAHYUDI', '6C', false],
            ['111232010042210060', 'SATRIA BIJAKSANA', '6C', false],
            ['111232010042210061', 'SAWALUL MUSTOPA', '6C', false],
            ['111232010042210062', 'SHINDY NUR FADILLAH', '6C', false],
            ['111232010042210063', 'SHINTA VIVI SELVIANA', '6C', false],
            ['111232010042210064', 'SYIFA NUR MARDIYAH', '6C', false],
            ['111232010042210065', 'WISNU AJI', '6C', false],
        ];

        foreach ($dataSiswa as [$nisn, $nama, $kelas, $isYatim]) {
            Siswa::create([
                'nisn' => $nisn,
                'nama' => $nama,
                'kelas_id' => $daftarKelas[$kelas]->id,
                'pengguna_wali_id' => null,
                'status_yatim' => $isYatim,
                'catatan' => $isYatim ? 'Siswa yatim - Bebas Bayar' : null,
            ]);
        }
    }
}
