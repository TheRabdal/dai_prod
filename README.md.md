# Flowchart Aplikasi Direktorat Audit Internal

Disusun dari kode di `lib/`, `supabase/migrations/`, dan `supabase/functions/` per 30 Desember 2026, termasuk perubahan yang belum di-commit. Isi database yang sedang berjalan tidak diperiksa.

Setiap diagram juga tersedia sebagai gambar di folder `gambar/` dengan nomor yang sama.

## Daftar isi

| No | Diagram | Isi |
|---|---|---|
| 01 | [Gambaran besar](#01-gambaran-besar) | Seluruh aplikasi dalam satu gambar. Mulai dari sini |
| 02 | [Lapisan kode](#02-lapisan-kode) | Jalur data dari halaman sampai database |
| 03 | [Buka aplikasi dan pemeriksaan halaman](#03-buka-aplikasi-dan-pemeriksaan-halaman) | Route, status login, dan izin |
| 04 | [Login](#04-login) | Dari username sampai halaman pertama |
| 05 | [Selama sesi berjalan](#05-selama-sesi-berjalan) | Batas waktu, perubahan akses, dan keluar |
| 06 | [Peta menu](#06-peta-menu) | Isi sidebar dan halaman tujuannya |
| 07 | [Hak akses](#07-hak-akses) | Pemeriksaan di aplikasi dan di server |
| 08 | [Pengguna dan role](#08-pengguna-dan-role) | Mengatur role, unit kerja, akun login, dan izin |
| 09 | [Master data](#09-master-data) | Level Structure dan Unit Kerja |
| 10 | [List Project](#10-list-project) | Membuat project dan membentuk tim |
| 11 | [Audit Process](#11-audit-process) | Tahapan, jadwal, level 6, dan level 7 |
| 12 | [Rencana Audit Tahunan](#12-rencana-audit-tahunan) | Menyusun rencana dan statusnya |
| 13 | [Target dan Capaian IKU](#13-target-dan-capaian-iku) | Menghubungkan project dan menghitung capaian |
| 14 | [Weekly Excellent Navigator](#14-weekly-excellent-navigator) | Ringkasan project per minggu |
| 15 | [Excellent Navigator](#15-excellent-navigator) | Objective dan action |
| 16 | [Warna status action](#16-warna-status-action) | Cara sistem menentukan warna |
| 17 | [Dashboard](#17-dashboard) | Sumber angka dan ekspor PDF |
| 18 | [Berita dan portal publik](#18-berita-dan-portal-publik) | Draft, terbit, dan tampil di halaman depan |
| 19 | [Pengaturan sistem dan notifikasi](#19-pengaturan-sistem-dan-notifikasi) | Mode pemeliharaan dan kabar project |
| 20 | [Tanggapan LHA](#20-tanggapan-lha) | Temuan, rekomendasi, rencana aksi, dan tanggapan auditee |
| 21 | [Monitoring Progres](#21-monitoring-progres) | Progres semua project sebagai daftar atau garis waktu |

## Arti warna

| Warna | Arti |
|---|---|
| Biru tua | Awal atau akhir alur |
| Putih | Halaman atau langkah |
| Kuning | Keputusan |
| Hijau | Berhasil |
| Merah | Ditolak atau gagal |
| Ungu | Server atau database |
| Biru muda | Kelompok menu |
| Abu-abu putus-putus | Halaman ada, tetapi belum punya tombol masuk |

---

## 01. Gambaran besar

Ada dua jalur masuk: pengunjung tanpa login dan pengguna yang login. Inti pekerjaan audit ada di List Project dan Audit Process. Jadwal di Audit Process menjadi sumber Monitoring Progres, Capaian IKU, dan Weekly.

```mermaid
flowchart TD
    mulai([Buka aplikasi]):::awal --> portal[Portal publik<br/>berita dan struktur organisasi]:::langkah
    portal --> login[Halaman login]:::langkah
    login --> cek{Akun aktif dan<br/>punya role?}:::pilih
    cek -- Tidak --> tolak[Login ditolak]:::gagal
    cek -- Ya --> dash[Dashboard<br/>atau Tanggapan LHA untuk Auditee]:::langkah

    dash --> menu{Menu sesuai<br/>izin role}:::pilih

    subgraph siapkan [1. Persiapan]
        akun[Pengguna dan Akses<br/>khusus Superadmin]:::langkah
        master[Master Level Structure<br/>dan Unit Kerja]:::langkah
    end

    subgraph rencana [2. Perencanaan]
        rat[Rencana Audit Tahunan]:::langkah
        nav[Excellent Navigator<br/>objective dan action]:::langkah
    end

    subgraph kerja [3. Pelaksanaan audit]
        project[List Project<br/>project, unit, PIC, tim]:::langkah
        proses[Audit Process<br/>jadwal tiap tahap]:::langkah
        lha[Tanggapan LHA<br/>tim audit dan auditee]:::langkah
        project --> proses
        proses -->|temuan dan rekomendasi| lha
    end

    subgraph pantau [4. Pemantauan]
        progres[Monitoring Progres]:::langkah
        iku[Target dan Capaian IKU]:::langkah
        weekly[Weekly Excellent Navigator]:::langkah
        ringkas[Grafik Dashboard<br/>dan laporan PDF]:::langkah
    end

    berita[Kelola Berita]:::langkah

    menu --> akun
    menu --> rat
    dash -->|kartu subdirektorat| nav
    menu --> lha
    menu --> progres
    menu --> project
    menu --> berita
    akun -->|role dan tim| project
    master -->|level dan unit| project
    menu --> master
    master -->|unit| rat
    proses -->|jadwal tahap| progres
    proses -->|progres tahap| iku
    proses -->|progres tahap| weekly
    iku --> ringkas
    nav -->|objective dan action| ringkas
    rat -->|rencana terlaksana| ringkas
    berita -->|berita terbit| tampil[Tampil di portal publik]:::sukses

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
```

Rencana Audit Tahunan dan Excellent Navigator belum terhubung ke List Project. Datanya diisi terpisah, sehingga menyelesaikan project tidak mengubah status di kedua halaman itu. Weekly masih ada, tetapi saat ini tidak punya tombol masuk di aplikasi.

---

## 02. Lapisan kode

Semua modul memakai jalur yang sama. Halaman tidak memanggil server langsung.

```mermaid
flowchart LR
    ui[Halaman dan widget<br/>screens, widgets]:::langkah -->|aksi pengguna| state[State<br/>BLoC, Cubit, Provider]:::langkah
    state -->|minta data| service[Service dan store]:::langkah
    service -->|baca dan simpan| db[(PostgreSQL<br/>dijaga RLS)]:::server
    service -->|hitungan dan simpan gabungan| rpc[Fungsi database<br/>RPC]:::server
    service -->|akun login| fungsi[Edge Function<br/>kelola-akun-login]:::server
    service -->|foto berita| storage[(Storage<br/>bucket berita)]:::server
    service -->|dokumen tanggapan LHA| dok[(Storage privat<br/>bucket lha-dokumen)]:::server
    rpc --> db
    fungsi --> auth[Supabase Auth]:::server
    fungsi --> db
    db -.->|realtime: data berubah| service
    service -.->|muat ulang| state
    state -->|tampilkan| ui

    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Dokumen Tanggapan LHA tidak bisa dibuka umum. Aplikasi meminta tautan sementara yang berlaku 60 detik setiap kali dokumen dibuka.

---

## 03. Buka aplikasi dan pemeriksaan halaman

```mermaid
flowchart TD
    mulai([Aplikasi dibuka]):::awal --> supa[Hubungkan ke Supabase<br/>dari env.json]:::server
    supa --> sesi[Periksa sesi yang tersimpan]:::langkah
    sesi --> alamat{Alamat yang dibuka}:::pilih

    alamat -- "/, /login, /struktur-organisasi,<br/>/detail-berita" --> publik[Tampilkan halaman publik]:::sukses
    alamat -- Tidak terdaftar --> hilang[Halaman tidak ditemukan]:::gagal
    alamat -- Halaman aplikasi --> status{Status sesi}:::pilih

    status -- Masih dimuat --> tunggu[Layar memuat]:::langkah
    tunggu --> status
    status -- Belum masuk --> login[Alihkan ke login]:::langkah
    status -- Sudah masuk --> khusus{Halaman khusus<br/>Superadmin?}:::pilih

    khusus -- Ya --> sa{Superadmin?}:::pilih
    sa -- Ya --> buka[Buka halaman]:::sukses
    sa -- Tidak --> tolak[Akses Ditolak]:::gagal

    khusus -- Tidak --> izin{Superadmin, atau<br/>punya izin lihat?}:::pilih
    izin -- Ya --> buka
    izin -- Tidak --> tolak

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Halaman khusus Superadmin adalah Pengguna, Akses, dan Pengaturan Sistem. Halaman Profil tidak memerlukan izin menu, cukup login.

---

## 04. Login

```mermaid
flowchart TD
    mulai([Isi username dan password]):::awal --> kosong{Keduanya terisi?}:::pilih
    kosong -- Tidak --> g1[Username dan password<br/>wajib diisi]:::gagal
    kosong -- Ya --> bentuk{Berisi tanda @?}:::pilih
    bentuk -- Ya --> email[Dipakai sebagai email]:::langkah
    bentuk -- Tidak --> cari[Cari email dari username<br/>akun aktif saja]:::server
    cari --> ada{Ditemukan?}:::pilih
    ada -- Tidak --> g2[Username atau<br/>password salah]:::gagal
    ada -- Ya --> email

    email --> rawat{Mode pemeliharaan aktif<br/>dan bukan Superadmin?}:::pilih
    rawat -- Ya --> g3[Tampilkan pesan<br/>pemeliharaan]:::gagal
    rawat -- Tidak --> auth[Cocokkan password<br/>di Supabase Auth]:::server
    auth --> cocok{Cocok?}:::pilih
    cocok -- Tidak --> g2
    cocok -- Ya --> profil[Ambil profil, role, dan izin]:::server
    profil --> sah{Terdaftar, aktif,<br/>dan punya role?}:::pilih
    sah -- Tidak --> g4[Dikeluarkan lagi<br/>beserta alasannya]:::gagal
    sah -- Ya --> tuju{Tidak punya izin Dashboard,<br/>tetapi punya izin<br/>Tanggapan LHA?}:::pilih
    tuju -- Ya --> lha([Masuk ke Tanggapan LHA]):::sukses
    tuju -- Tidak --> dash([Masuk ke Dashboard]):::sukses

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Dengan izin awal, hanya Auditee yang langsung masuk ke Tanggapan LHA.

Login SSO belum tersedia. Tombolnya hanya tampil jika `AUTH_SSO_AKTIF` diaktifkan, dan saat ditekan memberi pesan bahwa SSO belum tersedia.

---

## 05. Selama sesi berjalan

```mermaid
flowchart TD
    masuk([Pengguna sudah masuk]):::awal --> awasi[Sistem mengawasi sesi]:::langkah

    awasi --> diam{Lama tanpa aktivitas}:::pilih
    diam -- Kurang dari 28 menit --> awasi
    diam -- 28 menit --> ingat[Peringatan<br/>Sesi Akan Berakhir]:::langkah
    ingat --> jawab{Pilihan pengguna}:::pilih
    jawab -- Tetap masuk --> awasi
    jawab -- Keluar --> akhir
    jawab -- Tidak dijawab 2 menit --> habis[Sesi habis waktu]:::gagal

    awasi --> ubah{Superadmin mengubah<br/>akun atau role?}:::pilih
    ubah -- Isi role atau izinnya diubah --> paksa[Diminta login kembali]:::gagal
    ubah -- Pindah role, nonaktif,<br/>atau dihapus --> paksa
    ubah -- Data lain, misalnya nama --> segar[Profil dimuat ulang]:::sukses
    segar --> awasi

    awasi --> klik[Klik Keluar<br/>di menu profil]:::langkah
    klik --> akhir
    habis --> akhir
    paksa --> akhir
    akhir[Sesi ditutup, data akun<br/>di layar dikosongkan]:::langkah --> login([Kembali ke login]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
```

Waktu aktivitas dipakai bersama oleh semua tab, jadi bekerja di satu tab menjaga tab lain tetap masuk.

---

## 06. Peta menu

Menu yang tidak diizinkan tidak ditampilkan. Superadmin melihat semuanya, kecuali menu Excellent Navigator yang sedang disembunyikan.

```mermaid
flowchart LR
    side([Sidebar]):::awal --> dash[Dashboard]:::langkah
    side --> mon[Monitoring dan Reporting]:::grup
    side --> ren[Perencanaan Audit]:::grup
    side --> aud[Pengauditan]:::grup
    side --> por[Portal DAI]:::grup
    side --> man[Manajemen Sistem]:::grup

    dash -->|kartu subdirektorat| nav[Excellent Navigator Audit, PPI,<br/>MTL External, MTL Internal]:::langkah
    dash -->|Semua Program dan<br/>daftar prioritas| gab[Excellent Navigator gabungan]:::langkah
    dash -->|kartu Capaian IKU| iku[Target dan Capaian IKU]:::langkah

    mon --> mp[Monitoring Progres]:::langkah
    mp -->|klik project| ap[Audit Process]:::langkah

    ren --> rat[Rencana Audit Tahunan]:::langkah

    aud --> lev[Level Structure]:::grup
    lev --> lp[List Project Audit, PPI, MTL,<br/>dan level tambahan]:::langkah
    lp -->|klik project| ap
    aud --> lha[Tanggapan LHA]:::langkah

    por --> kb[Kelola Berita]:::langkah

    man --> md[Master Data]:::grup
    md --> ml[Master Level Structure]:::langkah
    md --> mu[Master Unit Kerja]:::langkah
    man --> up[User Permissions<br/>khusus Superadmin]:::grup
    up --> pg[Pengguna]:::langkah
    up --> ak[Akses]:::langkah
    man --> ps[Pengaturan Sistem<br/>khusus Superadmin]:::langkah

    alamat([Alamat langsung]):::awal -.-> tanpa[Weekly Excellent Navigator<br/>Pendampingan Auditor Internal<br/>Kerugian Negara]:::segera

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef grup fill:#DCE8F7,stroke:#0F3460,color:#0F3460
    classDef segera fill:#EEEEEE,stroke:#9E9E9E,color:#616161,stroke-dasharray:5 4
```

Semua menu Excellent Navigator dan Laporan Excellent Navigator disembunyikan sementara dari sidebar dan pencarian menu. Sakelarnya `_tampilkanExcellentNavigator` di `sidebar_x_navigation.dart`. Halamannya tetap ada: sebagian dibuka dari Dashboard, sedangkan tiga halaman di kotak abu-abu hanya bisa dibuka dengan mengetik alamatnya.

---

## 07. Hak akses

Izin diperiksa dua kali: di aplikasi untuk tampilan, dan di server untuk datanya.

```mermaid
flowchart TD
    aksi([Pengguna membuka menu<br/>atau menekan tombol]):::awal --> sa{Superadmin?}:::pilih
    sa -- Ya --> kirim
    sa -- Tidak --> izin{Role punya izin<br/>lihat, tambah, ubah,<br/>atau hapus di menu itu?}:::pilih
    izin -- Tidak --> sembunyi[Menu dan tombol<br/>tidak ditampilkan]:::gagal
    izin -- Ya --> kirim[Permintaan dikirim ke server]:::langkah

    kirim --> jenis{Data yang diminta}:::pilih
    jenis -- Project --> lingkup{Aturan project<br/>terpenuhi?}:::server
    jenis -- Temuan LHA --> temuan{Tim audit yang melihat project,<br/>atau auditee dari unit<br/>yang sama?}:::server
    jenis -- Data lain --> rls{Aturan RLS tabel<br/>terpenuhi?}:::server
    lingkup -- Ya --> ok[Data dibaca<br/>atau disimpan]:::sukses
    lingkup -- Tidak --> tolak[Ditolak atau<br/>tidak terlihat]:::gagal
    temuan -- Ya --> ok
    temuan -- Tidak --> tolak
    rls -- Ya --> ok
    rls -- Tidak --> tolak

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

**Project yang terlihat**

| Role | Project yang terlihat |
|---|---|
| Superadmin, Direktur DAI, Supervisor, Audit Anomali | Semua project |
| Role lain | Hanya project tempat ia menjadi ketua atau anggota tim |

**Izin awal menurut migrasi.** Superadmin dapat mengubahnya di halaman Akses, jadi izin di database bisa berbeda.

| Menu | Audit Anomali, Direktur DAI | Supervisor | Ketua TIM | Anggota TIM | Auditee | Berita |
|---|---|---|---|---|---|---|
| Dashboard | Lihat | Lihat | Lihat | Lihat | - | Lihat |
| Monitoring Progres | Lihat | Lihat | Lihat | Lihat | - | - |
| Rencana Audit Tahunan | Lihat | Lihat, tambah, ubah | Lihat | - | - | - |
| Capaian IKU | Lihat | Lihat, tambah, ubah | - | - | - | - |
| Excellent Navigator per unit | Lihat | Lihat, tambah, ubah | Lihat, tambah, ubah | Lihat | - | - |
| Weekly | Lihat | Lihat | Lihat | - | - | - |
| List Project | Lihat | Lihat, tambah, ubah | Lihat, ubah | Lihat | - | - |
| Audit Process | Lihat | Lihat, tambah, ubah | Lihat, tambah, ubah | Lihat, tambah, ubah | - | - |
| Tanggapan LHA | - | - | - | - | Lihat, tambah, ubah | - |
| Kelola Berita | - | - | - | - | - | Semua |

Superadmin selalu punya semua akses. Tim audit mengisi temuan LHA lewat Audit Process, jadi tidak memerlukan izin menu Tanggapan LHA. Auditee hanya melihat temuan untuk unit kerja yang tercatat di akunnya.

---

## 08. Pengguna dan role

Kedua halaman ini khusus Superadmin.

```mermaid
flowchart TD
    sa([Superadmin]):::awal --> pilih{Pilih halaman}:::pilih

    pilih -- Pengguna --> daftar[Daftar pengguna]:::langkah
    otomatis[(Akun login baru dibuat<br/>di Supabase Auth)]:::server -.->|tercatat otomatis| daftar
    daftar --> aksi{Aksi}:::pilih

    aksi -- Pilih role --> role1[Ganti role di baris tabel]:::langkah
    aksi -- Aktifkan atau<br/>nonaktifkan --> status[Ganti status akun]:::langkah
    aksi -- Atur unit kerja --> unit[Pilih unit kerja<br/>penentu temuan LHA auditee]:::langkah
    role1 --> simpan[Simpan perubahan]:::server
    status --> simpan
    unit --> simpan

    aksi -- Buat akun login --> punya{Sudah punya<br/>akun login?}:::pilih
    punya -- Ya --> g1[Pilihan tidak ditampilkan]:::gagal
    punya -- Belum --> y1{Konfirmasi}:::pilih
    y1 -- Batal --> daftar
    y1 -- Ya --> f1[Server memeriksa Superadmin<br/>dan membuat akun login]:::server
    f1 --> sandi[Password sementara<br/>tampil satu kali]:::sukses
    sandi --> beri[Superadmin memberikannya<br/>kepada pengguna]:::langkah

    aksi -- Hapus --> y2{Konfirmasi}:::pilih
    y2 -- Batal --> daftar
    y2 -- Ya --> hapus[Hapus pengguna<br/>dan akun loginnya]:::server

    pilih -- Akses --> role[Pilih role]:::langkah
    role --> centang[Atur izin lihat, tambah,<br/>ubah, hapus tiap menu]:::langkah
    centang --> simpanrole[Simpan izin role]:::server

    simpan --> dampak{Role atau status<br/>berubah?}:::pilih
    dampak -- Ya --> ulang[Pengguna terkait yang sedang<br/>masuk diminta login kembali]:::langkah
    dampak -- Tidak --> selesai[Data tersimpan]:::sukses
    simpanrole --> ulang

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Tidak ada formulir pendaftaran pengguna dan tidak ada tombol atur ulang password. Pengguna masuk ke daftar secara otomatis saat akun loginnya dibuat, misalnya nanti lewat SSO.

Akun Superadmin dilindungi database: role-nya tidak bisa diganti, dan akunnya tidak bisa dinonaktifkan atau dihapus. Daftar role juga tetap; database menolak penambahan, penghapusan, dan penggantian nama role. Izin Kelola Berita hanya bisa diberikan kepada role Berita.

---

## 09. Master data

```mermaid
flowchart TD
    mulai([Buka Master Data]):::awal --> pilih{Pilih master}:::pilih

    pilih -- Level Structure --> al{Aksi}:::pilih
    al -- Tambah atau ubah --> fl[Isi nama dan logo]:::langkah
    fl --> cl{Nama unik, dan nama<br/>Audit, PPI, MTL tidak diganti?}:::server
    cl -- Tidak --> gl[Ditolak dengan alasan]:::gagal
    cl -- Ya --> sl[Level tersimpan]:::sukses
    sl --> menu[Menu Level Structure di sidebar<br/>dan nama level di project ikut berubah]:::langkah

    al -- Hapus --> sandi[Masukkan password sendiri]:::langkah
    sandi --> cocok{Password benar?}:::pilih
    cocok -- Tidak --> sandi
    cocok -- Ya --> yakin{Konfirmasi hapus}:::pilih
    yakin -- Batal --> al
    yakin -- Ya --> pakai{Masih punya<br/>project?}:::server
    pakai -- Ya --> gl2[Tidak bisa dihapus<br/>hapus project-nya dulu]:::gagal
    pakai -- Tidak --> hl[Level terhapus]:::sukses
    hl --> menu

    pilih -- Unit Kerja --> au{Aksi}:::pilih
    au -- Tambah atau ubah --> fu[Isi nama dan kategori]:::langkah
    fu --> su[Unit kerja tersimpan]:::sukses
    au -- Hapus --> ku{Konfirmasi}:::pilih
    ku -- Ya --> pu{Dipakai<br/>temuan LHA?}:::server
    pu -- Ya --> gu[Gagal menghapus<br/>unit kerja]:::gagal
    pu -- Tidak --> hu[Unit kerja terhapus]:::sukses
    ku -- Batal --> au
    su --> opsi[Menjadi pilihan di List Project,<br/>Rencana Audit Tahunan, temuan LHA,<br/>dan akun Pengguna]:::langkah

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

---

## 10. List Project

```mermaid
flowchart TD
    mulai([Pilih level di sidebar<br/>misalnya List Project Audit]):::awal --> saring[Server mengirim project<br/>yang boleh dilihat]:::server
    saring --> daftar[Tabel project<br/>dan ringkasan risiko]:::langkah
    daftar --> aksi{Aksi}:::pilih

    aksi -- Tambah atau ubah --> form[Isi nama, risiko,<br/>unit utama, unit terkait]:::langkah
    form --> unit{Unit kerja<br/>sudah ada?}:::pilih
    unit -- Belum --> tambah[Buka Master Unit Kerja<br/>lalu kembali ke form]:::langkah
    tambah --> tim
    unit -- Sudah --> tim[Pilih PIC, ketua tim,<br/>dan anggota tim]:::langkah
    tim --> simpan[Simpan project]:::server
    simpan --> hasil{Berhasil?}:::pilih
    hasil -- Tidak --> gagal[Pesan gagal<br/>isian tetap ada]:::gagal
    gagal --> form
    hasil -- Ya --> ok[Project tersimpan]:::sukses

    aksi -- Hapus --> yakin{Konfirmasi}:::pilih
    yakin -- Batal --> daftar
    yakin -- Ya --> hapus[Project terhapus beserta<br/>jadwal, level 6, level 7,<br/>dan temuan LHA]:::sukses

    aksi -- Klik project --> proses([Buka Audit Process]):::awal

    ok --> kabar[Notifikasi ke pengguna yang sedang<br/>masuk dan boleh melihatnya]:::langkah
    ok --> daftar

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Pilihan PIC berisi pengguna aktif dengan role Supervisor, Ketua TIM, atau Anggota TIM. Ketua tim hanya dari role Ketua TIM, dan anggota tim hanya dari role Anggota TIM.

---

## 11. Audit Process

**Urutan tahap setiap project**

```mermaid
flowchart LR
    a([Mulai]):::awal --> em[Entry Meeting<br/>GUG]:::langkah
    em --> pra
    subgraph fw [Field Work]
        pra[Pra Audit<br/>CRI, IRA, RRA]:::langkah --> post[Post Audit<br/>FM, API, CEI, LHA]:::langkah
    end
    post --> ex[Exit Meeting<br/>Impact Risk]:::langkah
    ex --> tg[LHA - Tanggapan<br/>temuan, rekomendasi,<br/>rencana aksi]:::langkah
    tg --> fin[LHA - Final<br/>tindak lanjut MTL]:::langkah
    fin --> z([Selesai]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
```

Urutan ini adalah susunan tahap di halaman. Sistem tidak mengunci tahap berikutnya sampai tahap sebelumnya selesai.

**Mengisi data tahap**

```mermaid
flowchart TD
    mulai([Klik project di List Project]):::awal --> ada{Project terpilih?}:::pilih
    ada -- Tidak --> balik[Pilih Proyek Terlebih Dahulu<br/>kembali ke List Project]:::gagal
    ada -- Ya --> muat[Muat jadwal, level 6,<br/>dan pilihan PIC dari tim project]:::server
    muat --> pohon[Tabel tahap yang bisa<br/>dibuka dan ditutup]:::langkah
    pohon --> aksi{Aksi}:::pilih

    aksi -- Atur jadwal --> jadwal[Isi PIC, Planned Start dan End,<br/>Actual Start dan End]:::langkah
    jadwal --> urut{Tanggal akhir tidak<br/>sebelum tanggal mulai?}:::pilih
    urut -- Tidak --> salah[Pesan kesalahan]:::gagal
    urut -- Ya --> simpan[Simpan jadwal tahap]:::server
    simpan --> status[Status tahap dihitung]:::langkah

    aksi -- Buka akun, level 5 --> l6[Tambah atau ubah<br/>judul level 6]:::langkah
    l6 --> l7[Tambah atau ubah<br/>data level 7]:::langkah
    l7 --> simpan2[Data tersimpan]:::sukses

    aksi -- Kosongkan jadwal --> kosong{Punya izin hapus<br/>dan dikonfirmasi?}:::pilih
    kosong -- Ya --> simpan
    kosong -- Tidak --> pohon

    aksi -- Buka LHA - Tanggapan --> lha([Alur Tanggapan LHA<br/>diagram 20]):::awal

    status --> q1{Actual End terisi?}:::pilih
    q1 -- Ya --> s1[Selesai]:::sukses
    q1 -- Tidak --> q2{Planned End<br/>sudah lewat?}:::pilih
    q2 -- Ya --> s2[Terlambat]:::gagal
    q2 -- Tidak --> q3{Actual Start terisi, atau<br/>Planned Start sudah tiba?}:::pilih
    q3 -- Ya --> s3[Berjalan]:::langkah
    q3 -- Tidak --> s4[Belum]:::langkah

    s1 & s2 & s3 & s4 --> pakai([Dipakai oleh Monitoring Progres,<br/>Capaian IKU, dan Weekly]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Jika sebuah tahap tidak punya tanggal sendiri, statusnya diambil dari tahap di bawahnya. Jika tahap induk punya tanggal, tanggal induk yang dipakai.

---

## 12. Rencana Audit Tahunan

```mermaid
flowchart TD
    mulai([Buka Rencana Audit Tahunan]):::awal --> tahun[Pilih tahun, bidang,<br/>status, atau kata pencarian]:::langkah
    tahun --> tampil[Lihat sebagai Jadwal atau Kartu]:::langkah
    tampil --> aksi{Aksi}:::pilih

    aksi -- Tambah atau ubah --> form[Isi nama, bidang, tanggal, unit,<br/>risiko, status, tujuan, tim]:::langkah
    form --> lengkap{Nama, bidang, dan<br/>tanggal lengkap?}:::pilih
    lengkap -- Tidak --> galat[Pesan muncul<br/>di isian terkait]:::gagal
    galat --> form
    lengkap -- Ya --> simpan[Simpan ke server]:::server
    simpan --> versi{Sudah diubah<br/>orang lain?}:::pilih
    versi -- Ya --> gagal[Gagal, data orang lain<br/>tidak tertimpa]:::gagal
    versi -- Tidak --> ok[Rencana tersimpan]:::sukses

    aksi -- Hapus --> yakin{Konfirmasi}:::pilih
    yakin -- Batal --> tampil
    yakin -- Ya --> simpan

    ok --> ringkas[Ringkasan, beban bulanan,<br/>dan tanda terlambat dihitung ulang]:::langkah
    ringkas --> tampil
    ok --> ik2([Dihitung di Dashboard<br/>sebagai capaian IK 2]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Status rencana dipilih sendiri oleh pengguna: Draf, Terjadwal, Berjalan, Selesai, atau Ditunda. Tanda terlambat muncul otomatis jika rencana Draf atau Terjadwal melewati tanggal mulai, atau rencana Berjalan melewati tanggal selesai.

Di Dashboard, rencana berstatus Berjalan atau Selesai dihitung sebagai terlaksana, dengan target 85 persen.

---

## 13. Target dan Capaian IKU

```mermaid
flowchart TD
    mulai([Klik kartu Capaian IKU<br/>di Dashboard]):::awal --> form[Tambah atau ubah IKU:<br/>bidang, sasaran, indikator,<br/>target persen, target jumlah project]:::langkah
    form --> pilih[Hubungkan project<br/>dari bidang yang sama]:::langkah
    pilih --> satu{Project sudah milik<br/>IKU lain?}:::pilih
    satu -- Ya --> tak[Tidak bisa dipilih]:::gagal
    satu -- Tidak --> simpan[IKU dan project disimpan<br/>dalam satu transaksi]:::server

    jadwal[(Jadwal Audit Process)]:::server --> progres[Server menghitung tahap<br/>tiap project]:::server
    progres --> st{Status project}:::pilih
    st -- Tidak ada jadwal --> p0[Belum dijadwalkan]:::langkah
    st -- Ada tahap terlambat --> p1[Terlambat]:::gagal
    st -- Semua tahap selesai --> p2[Selesai]:::sukses
    st -- Belum ada yang mulai --> p4[Belum mulai]:::langkah
    st -- Selain itu --> p3[Berjalan]:::langkah

    simpan --> hitung
    p2 --> hitung[Realisasi = project selesai / jumlah project x 100<br/>Capaian = realisasi / target persen x 100]:::langkah
    hitung --> cek{Realisasi mencapai<br/>target persen?}:::pilih
    cek -- Ya --> ya[Tercapai]:::sukses
    cek -- Tidak --> tidak[Belum tercapai]:::gagal
    ya & tidak --> dash([Tampil juga di Dashboard]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Jumlah project memakai angka terbesar antara target jumlah project dan project yang terhubung. Contoh: target 80 persen dari 10 project, 9 selesai. Realisasi 90 persen dan capaian 112,5 persen.

Status project dihitung dengan cara yang sama di Weekly dan Monitoring Progres.

---

## 14. Weekly Excellent Navigator

Halaman ini hanya untuk melihat. Datanya otomatis dari jadwal Audit Process. Menunya sedang disembunyikan, sehingga halaman hanya bisa dibuka lewat alamat `/weekly-report`.

```mermaid
flowchart TD
    mulai([Buka Weekly Excellent Navigator]):::awal --> minggu[Pilih minggu<br/>paling akhir minggu ini]:::langkah
    minggu --> hitung[Server menghitung progres<br/>dari jadwal Audit Process]:::server
    hitung --> akses[Hanya project yang<br/>boleh dilihat pengguna]:::langkah
    akses --> urut[Terlambat paling atas,<br/>lalu berjalan]:::langkah
    urut --> saring[Saring menurut bidang:<br/>Audit, PPI, atau MTL]:::langkah
    saring --> kel{Pilih kelompok}:::pilih
    kel --> k1[Aktif minggu ini]:::langkah
    kel --> k2[Terlambat]:::langkah
    kel --> k3[Berjalan]:::langkah
    kel --> k4[Selesai]:::langkah
    kel --> k5[Belum mulai atau<br/>dijadwalkan]:::langkah
    kel --> k6[Semua]:::langkah
    k1 & k2 & k3 & k4 & k5 & k6 --> klik{Punya izin<br/>Audit Process?}:::pilih
    klik -- Ya --> buka([Klik project untuk<br/>membuka Audit Process]):::awal
    klik -- Tidak --> baca[Hanya melihat ringkasan]:::langkah

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

---

## 15. Excellent Navigator

Enam unit memakai alur yang sama dengan tabel terpisah: Audit, PPI, MTL Internal, MTL External, Pendampingan Auditor Internal, dan Kerugian Negara.

Menunya sedang disembunyikan dari sidebar. Audit, PPI, MTL External, dan MTL Internal dibuka dari kartu di Dashboard. Ada juga halaman gabungan untuk keempatnya. Pendampingan Auditor Internal dan Kerugian Negara hanya bisa dibuka lewat alamat langsung.

```mermaid
flowchart TD
    mulai([Buka Excellent Navigator<br/>salah satu unit]):::awal --> muat[Server mengirim<br/>satu halaman tabel]:::server
    muat --> tabel[Tabel objective dan action]:::langkah
    tabel --> aksi{Aksi}:::pilih

    aksi -- Cari atau saring --> saring[Kata kunci, status IKU,<br/>atau rentang tanggal]:::langkah
    saring --> muat

    aksi -- Tambah Objective --> obj[Isi judul, objective,<br/>IKU, dan target]:::langkah
    obj --> simpan
    aksi -- Tambah Action --> act[Pilih objective, lalu isi action,<br/>team, PIC, dan tanggal]:::langkah
    act --> simpan
    aksi -- Edit --> edit[Ubah langsung di baris tabel]:::langkah
    edit --> cek{Isian objective lengkap<br/>dan tanggal benar?}:::pilih
    cek -- Tidak --> pesan[Pesan kesalahan]:::gagal
    pesan --> edit
    cek -- Ya --> simpan[Simpan ke tabel unit]:::server

    aksi -- Hapus --> yakin{Konfirmasi}:::pilih
    yakin -- Batal --> tabel
    yakin -- Hapus action --> h1[Hanya action itu<br/>yang terhapus]:::sukses
    yakin -- Hapus objective --> h2[Objective dan semua<br/>action-nya terhapus]:::sukses

    simpan --> hasil{Berhasil?}:::pilih
    hasil -- Tidak --> gagal[Pesan gagal menyimpan]:::gagal
    hasil -- Ya --> ok[Tersimpan]:::sukses
    ok & h1 & h2 --> muat

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

---

## 16. Warna status action

Warna dihitung dari tanggal rencana, tanggal aktual, dan hari ini. Kategori di bawah nama warna adalah sebutan di Dashboard.

```mermaid
flowchart TD
    a([Satu action]):::awal --> q1{Actual End terisi?}:::pilih
    q1 -- Ya --> q2{Actual End melewati<br/>Planned End?}:::pilih
    q2 -- Ya --> krem[KREM<br/>Selesai terlambat]:::krem
    q2 -- Tidak --> abu1[ABU-ABU<br/>Selesai tepat waktu]:::abu

    q1 -- Tidak --> q3{Actual Start terisi?}:::pilih
    q3 -- Ya --> q4{Hari ini melewati<br/>Planned End?}:::pilih
    q4 -- Ya --> merah[MERAH<br/>Melewati jadwal]:::merah
    q4 -- Tidak --> biru[BIRU<br/>Sedang berjalan]:::biru

    q3 -- Tidak --> q5{Posisi hari ini}:::pilih
    q5 -- Sebelum Planned Start --> abu2[ABU-ABU<br/>Belum dimulai]:::abu
    q5 -- Di antara Planned<br/>Start dan End --> kuning[KUNING TUA<br/>Seharusnya sudah dimulai]:::kuning
    q5 -- Setelah Planned End --> tua[MERAH TUA<br/>Melewati jadwal]:::merahtua

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef pilih fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef krem fill:#FFF1CC,stroke:#C9A646,color:#4A3A0A
    classDef abu fill:#D9D9D9,stroke:#7A7A7A,color:#2B2B2B
    classDef biru fill:#BBDDFB,stroke:#1E6FB8,color:#0B3558
    classDef kuning fill:#F2B632,stroke:#A87400,color:#3A2800
    classDef merah fill:#F28B82,stroke:#B3261E,color:#4A0D09
    classDef merahtua fill:#8E1B1B,stroke:#5C0F0F,color:#FFFFFF
```

---

## 17. Dashboard

```mermaid
flowchart TD
    mulai([Buka Dashboard]):::awal --> ambil[Muat semua objective dan action:<br/>Audit, PPI, MTL External, MTL Internal]:::server
    ambil --> filter[Pilih subdirektorat]:::langkah
    filter --> g1[Status, kurva, Gantt, beban PIC,<br/>dan daftar prioritas]:::langkah
    ambil --> g2[IK 4 dari MTL Internal, target 85%<br/>IK 5 dari MTL External, target 81%]:::langkah

    mulai --> izinrat{Punya izin<br/>Rencana Audit?}:::pilih
    izinrat -- Ya --> ik2[IK 2 dari Rencana Audit Tahunan<br/>target 85%]:::langkah
    izinrat -- Tidak --> tanpa[Kartu tidak tampil]:::langkah

    mulai --> izin{Punya izin<br/>Capaian IKU?}:::pilih
    izin -- Tidak --> tanpa
    izin -- Ya --> iku[Kartu Capaian IKU<br/>dari List Project]:::langkah
    iku -->|klik| halIku([Target dan Capaian IKU]):::awal

    mulai --> nilai[IK 3 kapabilitas dan<br/>Kepatuhan Unit Kerja]:::langkah
    nilai --> ubah{Punya izin ubah<br/>Capaian IKU?}:::pilih
    ubah -- Ya --> isi[Isi atau ubah<br/>penilaian per tahun]:::langkah
    isi --> simpan[(Penilaian tersimpan)]:::server
    ubah -- Tidak --> baca[Hanya melihat]:::langkah

    g1 & g2 & ik2 & iku & nilai --> pdf[Export PDF]:::langkah
    pdf --> pil{Pilih}:::pilih
    pil -- Lihat --> lihat[Pratinjau laporan]:::sukses
    pil -- Unduh --> unduh[File PDF tersimpan]:::sukses

    g1 --> kartu[Klik kartu subdirektorat]:::langkah
    kartu --> sub{Subdirektorat}:::pilih
    sub -- Audit --> na([Navigator Audit]):::awal
    sub -- PPI --> np([Navigator PPI]):::awal
    sub -- MTL --> nm([Pilih MTL External<br/>atau MTL Internal]):::awal
    g1 -->|Semua Program atau<br/>daftar prioritas| gab([Navigator gabungan]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

IK 3 dan Kepatuhan Unit Kerja diisi manual; jika dua orang mengubahnya bersamaan, perubahan pertama tidak tertimpa. Bagian yang datanya masih kosong menampilkan data contoh dengan label Contoh.

Pendampingan Auditor Internal dan Kerugian Negara belum ikut dihitung di Dashboard.

---

## 18. Berita dan portal publik

```mermaid
flowchart TD
    mulai([Role Berita atau Superadmin<br/>membuka Kelola Berita]):::awal --> tulis[Isi judul, ringkasan,<br/>isi, kategori, tanggal]:::langkah
    tulis --> kat{Kategori}:::pilih
    kat -- Berita --> foto[Tambah 1 sampai 3 foto<br/>maksimal 10 MB per foto]:::langkah
    foto --> kompres[Foto dikompres<br/>sebelum dikirim]:::langkah
    kat -- Pengumuman --> tujuan
    kompres --> tujuan{Simpan sebagai}:::pilih

    tujuan -- Draft --> cj{Judul terisi?}:::pilih
    cj -- Ya --> draft[Draft<br/>belum tampil ke publik]:::langkah
    cj -- Tidak --> kunci[Tombol simpan<br/>tidak aktif]:::gagal
    tujuan -- Terbit --> ct{Judul, ringkasan, isi,<br/>dan foto lengkap?}:::pilih
    ct -- Tidak --> kunci
    ct -- Ya --> terbit[(Status terbit)]:::server
    draft -- Ubah lalu terbitkan --> tulis

    terbit -.->|realtime| portal[Portal publik<br/>memuat ulang berita]:::sukses
    portal --> cari[Pengunjung memilih kategori<br/>atau mencari berita]:::langkah
    cari --> detail([Baca detail berita]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Pengumuman tidak memakai foto. Pengunjung hanya bisa membaca berita berstatus terbit; draft ditolak oleh server.

---

## 19. Pengaturan sistem dan notifikasi

```mermaid
flowchart TD
    sa([Superadmin membuka<br/>Pengaturan Sistem]):::awal --> mode[Atur mode pemeliharaan<br/>dan pesannya]:::langkah
    mode --> cek{Mode aktif tetapi<br/>pesan kosong?}:::pilih
    cek -- Ya --> wajib[Pesan wajib diisi]:::gagal
    cek -- Tidak --> simpan[(Pengaturan tersimpan)]:::server
    simpan --> efek[Saat mode aktif, login baru ditolak<br/>kecuali Superadmin]:::langkah

    ubah([Project ditambah,<br/>diubah, atau dihapus]):::awal --> rt[Realtime mengirim perubahan]:::server
    rt --> lonceng[Masuk ke lonceng notifikasi<br/>maksimal 50 terbaru]:::langkah
    lonceng --> baca[Tandai sudah dibaca]:::sukses
    lonceng --> hilang[Kosong lagi saat keluar<br/>atau aplikasi dimuat ulang]:::langkah

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Mode pemeliharaan hanya diperiksa saat login. Pengguna yang sudah masuk tidak dikeluarkan.

---

## 20. Tanggapan LHA

Tim audit bekerja dari Audit Process, tahap LHA - Tanggapan. Auditee bekerja dari menu Tanggapan LHA. Keduanya melihat data yang sama, dan perubahan di satu sisi langsung muncul di sisi lain.

```mermaid
flowchart TD
    tim([Tim audit membuka Audit Process<br/>tahap LHA - Tanggapan]):::awal --> temuan[Tambah temuan:<br/>uraian dan unit kerja auditee]:::langkah
    temuan --> rekom[Tambah rekomendasi<br/>untuk temuan itu]:::langkah
    rekom --> simpan[(Temuan dan rekomendasi<br/>tersimpan)]:::server

    auditee([Auditee membuka<br/>menu Tanggapan LHA]):::awal --> unit{Ada temuan untuk<br/>unit kerja di akunnya?}:::server
    simpan -.->|realtime| unit
    unit -- Tidak --> kosong[Belum ada temuan untuk Anda<br/>unit kerja akun bisa dicek Superadmin]:::gagal
    unit -- Ya --> lihat[Lihat temuan<br/>dan rekomendasi]:::langkah

    lihat --> aksi[Tambah rencana aksi:<br/>uraian dan target tanggal]:::langkah
    aksi --> real[Isi realisasi: uraian, dokumen,<br/>atau keduanya]:::langkah
    real --> file{Dokumen sesuai jenis<br/>dan maksimal 10 MB?}:::pilih
    file -- Tidak --> tolak[Dokumen ditolak]:::gagal
    tolak --> real
    file -- Ya, atau tanpa dokumen --> kirim[(Realisasi tersimpan)]:::server

    kirim -.->|realtime| periksa[Tim audit memeriksa<br/>rencana aksi]:::langkah
    periksa --> cukup{Sudah selesai?}:::pilih
    cukup -- Belum --> real
    cukup -- Ya --> tandai[Tandai selesai<br/>rencana aksi terkunci]:::sukses
    tandai -->|tanda dibatalkan| real

    tandai --> semua{Semua rencana aksi di<br/>rekomendasi itu selesai?}:::server
    semua -- Ya --> tutup([Rekomendasi Closed]):::sukses
    semua -- Belum --> buka([Rekomendasi tetap Open]):::awal

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef sukses fill:#D7F2DF,stroke:#2E7D32,color:#1B4D20
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Rekomendasi tanpa rencana aksi berstatus Open. Hanya tim audit dengan izin ubah Audit Process yang bisa menandai selesai, dan sistem tidak mewajibkan realisasi terisi lebih dulu. Dokumen yang diterima: PDF, Word, Excel, JPG, dan PNG. Menghapus temuan ikut menghapus rekomendasi dan rencana aksinya.

---

## 21. Monitoring Progres

Halaman ini hanya untuk melihat. Datanya otomatis dari jadwal Audit Process.

```mermaid
flowchart TD
    mulai([Buka Monitoring Progres]):::awal --> hitung[Server menghitung progres project<br/>yang boleh dilihat pengguna]:::server
    hitung --> hasil{Berhasil dimuat?}:::pilih
    hasil -- Tidak --> gagal[Pesan gagal<br/>dan tombol Coba lagi]:::gagal
    gagal --> hitung
    hasil -- Ya --> saring[Saring menurut bidang, ketua tim,<br/>status, atau kata kunci]:::langkah
    saring --> tampil{Pilih tampilan}:::pilih

    tampil -- Daftar --> daftar[Daftar project<br/>terlambat paling atas]:::langkah
    daftar --> rinci[Klik project untuk melihat<br/>progres tiap tahap]:::langkah
    rinci --> izin

    tampil -- Garis waktu --> jadwal[Ambil jadwal semua project]:::server
    jadwal --> tahun[Pilih tahun]:::langkah
    tahun --> batang[Batang rencana dan realisasi tiap tahap,<br/>serta jumlah project per bulan]:::langkah
    batang -->|klik project| izin

    izin{Punya izin<br/>Audit Process?}:::pilih
    izin -- Ya --> buka([Buka Audit Process]):::awal
    izin -- Tidak --> baca[Hanya melihat]:::langkah

    ubah[(Project atau jadwal berubah)]:::server -.->|realtime| hitung

    classDef awal fill:#0F3460,stroke:#0F3460,color:#FFFFFF
    classDef langkah fill:#FFFFFF,stroke:#0F3460,color:#0F3460
    classDef pilih fill:#FFF3C4,stroke:#C79100,color:#3D2E00
    classDef gagal fill:#FBDCDC,stroke:#C62828,color:#7A1515
    classDef server fill:#E9E1F7,stroke:#6A3FB5,color:#3B2070
```

Garis waktu hanya menampilkan project yang punya jadwal di tahun terpilih. Status tahap dihitung dengan aturan yang sama seperti di diagram 11.

---

## Yang belum tersambung atau perlu diputuskan

Temuan saat menelusuri alur. Tidak ada kode yang diubah.

| Temuan | Dampak |
|---|---|
| Server tidak memeriksa izin menu saat menyimpan List Project dan jadwal Audit Process. List Project hanya memeriksa role atau ketua tim, dan jadwal hanya memeriksa apakah project terlihat | Role yang di aplikasi hanya boleh melihat, seperti Direktur DAI, tetap bisa mengubah atau menghapus data itu lewat permintaan langsung ke server |
| Rencana Audit Tahunan tidak terhubung ke List Project | Status rencana harus diubah manual, padahal status itu dihitung sebagai capaian IK 2 di Dashboard |
| Semua menu Excellent Navigator disembunyikan sementara | Weekly, Pendampingan Auditor Internal, dan Kerugian Negara tidak punya tombol masuk. Halaman lain hanya bisa dibuka dari Dashboard |
| Login SSO belum dibuat, sedangkan formulir pendaftaran pengguna sudah tidak ada | Pengguna baru belum bisa didaftarkan dari aplikasi |
| Tidak ada atur ulang password | Pengguna yang lupa password belum bisa dibantu dari aplikasi |
| Auditee tanpa unit kerja di akunnya | Tidak melihat temuan apa pun sampai Superadmin mengisi unit kerjanya |

Alur backend digambar terpisah: [Supabase](backend/supabase/flowchart-backend-supabase.md) yang dipakai sekarang, dan [Go](backend/go/flowchart-backend-go.md) yang belum dipakai aplikasi.
