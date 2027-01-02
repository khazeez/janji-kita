# JanjiKita --- Product Redesign & Brand Direction

**Dokumen:** Product requirements untuk perombakan konsep, landing page,
dan dashboard overview\
**Status:** Product direction / implementation brief\
**Audiens:** Claude Code, product designer, product owner

## 1. Instruksi utama untuk Claude Code

Sebelum mengubah kode, audit repository: struktur aplikasi, halaman,
komponen, autentikasi, database, storage, pembayaran, dan fitur yang
sudah berjalan. Petakan fitur lama yang masih relevan serta bagian yang
bertentangan dengan konsep baru. Buat rencana perubahan dan risiko
sebelum implementasi.

-   Jangan menghapus data, tabel, route, atau fitur tanpa memahami
    dampaknya.
-   Jangan mengganti stack atau layanan inti tanpa alasan kuat.
    Pertahankan teknologi yang ada kecuali audit menunjukkan kebutuhan
    nyata.
-   Jangan melemahkan autentikasi, otorisasi, RLS, atau kontrol akses
    media.
-   Jangan membuat tombol palsu atau mengklaim fitur yang belum
    tersedia.
-   Implementasikan bertahap dan uji setiap fase.
-   Gunakan bahasa Indonesia yang natural pada UI; istilah produk
    Inggris boleh dipakai secara konsisten.
-   Editor kompleks harus optimal di desktop, tetapi dashboard/editor
    tetap responsif pada tablet dan mobile.
-   Bedakan keputusan produk yang sudah ditetapkan dari rekomendasi yang
    masih perlu persetujuan.

**Jangan rewrite seluruh aplikasi sekaligus.** Audit, rencanakan,
implementasikan, lalu verifikasi secara bertahap.

## 2. Ringkasan produk

JanjiKita adalah **DIY Digital Invitation Platform**: platform yang
memungkinkan siapa pun membuat, mengustomisasi, dan menerbitkan undangan
digital sendiri tanpa harus memiliki kemampuan desain atau coding.

JanjiKita bukan sekadar toko template, jasa pembuatan website undangan,
galeri desain statis, atau generator yang hanya mengizinkan pengguna
mengganti beberapa field.

JanjiKita harus terasa sebagai **creative studio khusus undangan
digital**: pengguna dapat mulai dari kanvas kosong atau template,
menyusun elemen, menggabungkan aset, membuat variasi, lalu menerbitkan
hasilnya.

**Positioning statement**\
JanjiKita membantu siapa pun membuat undangan digital yang personal
melalui kebebasan desain, template pilihan, aset kreatif, dan publikasi
dalam satu platform.

**Tagline:** Create. Customize. Celebrate.

**Brand promise:** Setiap orang dapat membuat undangan digital sesuai
kreativitas dan kebutuhannya sendiri.

## 3. Prinsip produk

### 3.1 Create freely, publish with credits

-   Pengguna boleh membuat banyak proyek dan variasi desain.
-   Membuat, mengedit, menduplikasi, dan menyimpan desain tidak
    mengurangi kredit.
-   Kredit digunakan saat menerbitkan undangan baru.
-   Jangan memonetisasi setiap percobaan desain atau perubahan kecil.
-   Mengedit undangan yang sudah terbit tidak menghabiskan kredit baru.

### 3.2 Template dijual per item

-   Setiap template adalah produk tersendiri.
-   Pembelian memberi lisensi penggunaan atas template yang dibeli.
-   Membeli satu template tidak otomatis membuka semua template dalam
    tier yang sama.
-   Pengguna boleh mengustomisasi dan membuat variasi dari template yang
    dimiliki.
-   Pembelian template tidak otomatis menerbitkan undangan.

### 3.3 Akses aset mengikuti tier tertinggi yang dimiliki

Ada empat tingkat koleksi: Free, Basic, Tier 2, dan Tier 3.

  Tier tertinggi yang dimiliki   Akses aset
  ------------------------------ --------------------------------
  Free                           Free
  Basic                          Free + Basic
  Tier 2                         Free + Basic + Tier 2
  Tier 3                         Free + Basic + Tier 2 + Tier 3

Pembelian satu template pada tier tertentu membuka koleksi aset pada
tier tersebut dan tier di bawahnya. Pembelian itu **tidak** membuka
template lain pada tier yang sama.

Akses aset adalah lisensi penggunaan di dalam JanjiKita, bukan
pengalihan hak cipta atau hak menjual ulang/mengekspor aset sumber
sebagai produk mandiri.

### 3.4 Pisahkan tiga entitlement

1.  **Template license/ownership:** template spesifik mana yang boleh
    digunakan.
2.  **Asset entitlement:** koleksi aset mana yang boleh digunakan.
3.  **Publishing credits:** berapa banyak undangan baru yang boleh
    diterbitkan.

Ketiganya harus dijelaskan konsisten pada landing page, katalog,
pembelian, dan dashboard.

## 4. Paket Free --- keputusan terbaru

Paket Free harus berguna, bukan sekadar demo. Pengguna Free mendapat:

-   Mode Blank untuk memulai dari kanvas kosong.
-   **Dua template Free**.
-   Akses seluruh aset Free.
-   Kebebasan membuat dan menyimpan variasi desain.
-   **Dua kredit publikasi**.
-   Kemampuan mengedit desain, termasuk publikasi yang sama, sesuai
    aturan publikasi.
-   Rekomendasi: branding JanjiKita tampil pada undangan Free.

Free memiliki tiga titik awal: Blank, Free Template 1, dan Free Template
2. Jangan membatasi Free hanya pada satu template.

### Kebijakan kredit Free --- rekomendasi, belum final

-   Dua kredit diberikan satu kali untuk akun baru.
-   Tidak diperbarui otomatis setiap tahun.
-   Kredit berbayar dapat dibeli terpisah.
-   Saldo dan riwayat kredit harus transparan.
-   Kredit habis tidak boleh menghapus desain pengguna.

Jangan hardcode kebijakan ini. Buat konfigurasi yang dapat diubah.

## 5. Model monetisasi

### 5.1 Sumber pendapatan

1.  Penjualan template satuan.
2.  Akses koleksi aset berdasarkan tier template tertinggi yang
    dimiliki.
3.  Penjualan publishing credits.
4.  Perpanjangan masa aktif publikasi.
5.  Lisensi komersial untuk WO/vendor sebagai ekspansi.
6.  Creator Marketplace sebagai peluang tahap lanjutan, bukan prasyarat
    peluncuran.

### 5.2 Template tiers

  Tier     Produk yang dibeli          Hak akses aset
  -------- --------------------------- -----------------------
  Free     Blank + dua template Free   Free
  Basic    Template Basic tertentu     Free + Basic
  Tier 2   Template Tier 2 tertentu    Free + Basic + Tier 2
  Tier 3   Template Tier 3 tertentu    Semua tier

Harga belum ditetapkan dalam dokumen ini. Jangan hardcode harga contoh.
Tampilkan harga aktual dari katalog/konfigurasi produk.

### 5.3 Publishing credits

-   Satu kredit = satu publikasi undangan baru.
-   Membuat proyek, mengedit, menduplikasi, dan mengganti nama tidak
    memakai kredit.
-   Perubahan konten pada publikasi yang sama tidak memakai kredit baru.
-   Menerbitkan proyek baru memakai satu kredit.
-   Perpanjangan masa aktif adalah transaksi terpisah, bukan publikasi
    baru.
-   Jika kredit tidak cukup, arahkan ke pembelian kredit tanpa
    kehilangan draft.
-   Publikasi gagal tidak boleh mengurangi saldo kredit.

Masa aktif enam bulan adalah usulan awal untuk diuji, bukan keputusan
final. Buat durasi dan biaya perpanjangan dapat dikonfigurasi.

### 5.4 Kredit volume

Sediakan kemungkinan paket kredit seperti 1, 5, 10, dan 25. Harga dan
diskon berasal dari katalog, bukan hardcoded dalam komponen.

### 5.5 Lisensi personal dan komersial

Fase awal dapat berfokus pada Personal. Fase lanjutan dapat menyediakan
Commercial untuk WO/vendor yang membuat undangan bagi klien. Pembelian
banyak kredit tidak otomatis memberikan hak komersial. Hak komersial
harus dinyatakan eksplisit.

### 5.6 Lisensi template dan aset --- rekomendasi untuk dikonfirmasi

-   Lisensi template yang dibeli dapat berlaku permanen untuk akun
    pembeli, kecuali katalog menyatakan lain.
-   Aset yang terbuka karena entitlement tier dapat digunakan di proyek
    pengguna dalam JanjiKita selama entitlement berlaku.
-   Pengguna tidak boleh menjual ulang atau mendistribusikan ulang aset
    sumber.
-   Ketentuan lisensi harus ditampilkan sebelum pembelian dan dapat
    dikelola tanpa perubahan kode besar.

## 6. Brand identity

### Kepribadian

Creative, Elegant, Modern, Personal, Empowering. Brand harus ramah untuk
pemula, tidak terlalu eksklusif atau terlalu mewah.

### Tone of voice

-   Ramah, jelas, dan menginspirasi tanpa berlebihan.
-   Elegan tetapi tidak kaku.
-   Menekankan kebebasan berekspresi.
-   Hindari klaim hiperbolis tanpa bukti.

### Arah visual

Rekomendasi: warm ivory sebagai dasar, muted sage sebagai sekunder,
champagne gold sebagai aksen secukupnya; serif editorial untuk headline
dan sans-serif bersih untuk UI; whitespace yang cukup; foto editorial
dan contoh undangan berkualitas. Hindari ornamen bunga berlebihan pada
identitas utama---ornamen dapat menjadi bagian dari template/aset.

Audit brand asset yang sudah ada sebelum mengganti warna atau tipografi.

## 7. Landing page --- tujuan dan struktur

Landing page harus membuat pengunjung memahami bahwa JanjiKita adalah
platform untuk membuat undangan sendiri, bukan vendor yang mengerjakan
undangan untuk mereka.

### 7.1 Tujuan

Dalam beberapa detik pengunjung harus memahami apa itu JanjiKita, apa
yang bisa dibuat, seberapa bebas desainnya, cara kerja
template/aset/kredit, dan alasan untuk mulai.

CTA utama: **Mulai Buat Undangan**\
CTA sekunder: **Jelajahi Template**

### 7.2 Hero

**Headline:** Undangan Digital, Dibuat dengan Caramu Sendiri.

**Subheadline:** Pilih template, susun desain, tambahkan foto dan elemen
favoritmu, lalu terbitkan undangan digital yang terasa benar-benar
personal.

Visual hero harus menunjukkan variasi gaya undangan dan kebebasan
komposisi. Utamakan screenshot/preview produk nyata. Jangan menampilkan
fitur yang belum tersedia seolah-olah sudah aktif.

### 7.3 How it works

Tiga langkah: 1. **Start with Blank or a template** --- mulai dari Blank
atau pilih template. 2. **Make it yours** --- atur layout, foto, teks,
warna, frame, dan elemen. 3. **Publish and share** --- gunakan kredit
untuk menerbitkan dan bagikan undangan.

### 7.4 Creative freedom

Pesan utama: **Your invitation. Your canvas. Your rules.**

Soroti mode Blank, template, frame foto, teks, warna, dekorasi,
komposisi bebas, variasi desain, dan kemampuan menyimpan sebelum
publikasi. Gunakan visual yang sesuai kemampuan editor sesungguhnya.

### 7.5 Template collection

Tampilkan kategori Free, Basic, Tier 2, dan Tier 3. Setiap kartu
menampilkan preview, nama, tier, gaya/kategori singkat, status
Free/Owned/Locked, dan CTA sesuai status. Jangan memberi kesan bahwa
pembelian satu template membuka seluruh template dalam tier tersebut.

### 7.6 Asset library

Jelaskan bahwa aset dikelompokkan berdasarkan tier dan aksesnya
kumulatif. Kategori potensial: photo frames, backgrounds, illustrations,
decorative elements, shapes, icons, stickers, dan typography assets jika
lisensinya mendukung. Jangan mengklaim kategori yang belum tersedia.

### 7.7 Cara kerja akses dan harga

Jangan memaksakan subscription jika modelnya pembelian per template dan
kredit. Jelaskan empat konsep: - Free: Blank + dua template Free +
seluruh aset Free + dua kredit publikasi. - Buy a template: template
dibeli per item. - Unlock assets: akses aset mengikuti tier tertinggi
yang dimiliki. - Publish with credits: satu kredit untuk satu publikasi
baru.

Tampilkan harga hanya jika berasal dari katalog aktual.

### 7.8 Why JanjiKita

-   Tidak perlu menjadi desainer profesional.
-   Tidak harus memakai desain yang seragam.
-   Bebas bereksperimen sebelum publikasi.
-   Template dan aset dapat dikombinasikan sesuai entitlement.
-   Mengedit publikasi yang sama tidak menghabiskan kredit baru.

Jangan membuat klaim negatif atau perbandingan tidak berdasar terhadap
Canva/vendor lain.

### 7.9 FAQ

Minimal jawab: - Bisa mulai tanpa membeli template? - Apa perbedaan
template dan aset? - Apa yang didapat dari Free? - Bisa membuat banyak
desain? - Kapan kredit digunakan? - Apakah edit publikasi memakai
kredit? - Apakah membeli satu template membuka semua template di tier
itu? - Apakah aset dapat dipakai pada proyek lain? - Berapa lama
publikasi aktif? - Apakah JanjiKita boleh dipakai untuk klien?

Jawaban harus mengikuti kebijakan yang benar-benar sudah diputuskan.
Jangan mengarang jawaban untuk hal yang masih terbuka.

### 7.10 Footer

Tentang JanjiKita, Jelajahi Template, cara kerja/harga, FAQ, kontak,
syarat dan ketentuan, kebijakan privasi, dan ketentuan lisensi
aset/template.

## 8. Dashboard --- product direction

Dashboard harus terasa sebagai **creative workspace**, bukan halaman
administrasi akun.

Prioritas informasi: 1. Tombol membuat desain baru. 2. Proyek terbaru.
3. Pilihan mulai: Blank dan dua template Free. 4. Template yang dimiliki
dan katalog. 5. Akses aset. 6. Saldo kredit. 7. Undangan terbit dan masa
aktif.

### 8.1 Overview

Tampilkan greeting, CTA "Buat Desain Baru", pilihan Blank/dua template
Free, proyek terbaru dalam grid visual, saldo kredit, tier aset
tertinggi, shortcut Template Store/Asset Library, dan status publikasi
aktif/akan berakhir. Hindari statistik yang tidak membantu pengguna
membuat atau mengelola undangan.

### 8.2 Navigasi

-   Overview
-   My Designs
-   Templates
-   Assets
-   Published Invitations
-   Credits / Billing
-   Account Settings

Susunan visual dapat menyesuaikan aplikasi, tetapi pemisahan konsep
dipertahankan.

### 8.3 My Designs

Pengguna dapat melihat, mencari, memfilter, membuka, mengedit,
menduplikasi, mengganti nama, dan menghapus proyek. Tampilkan sumber
proyek (Blank/template), status Draft/Published/Expired, serta tanggal
terakhir diedit. Membuat dan menduplikasi proyek tidak memakai kredit.

### 8.4 Templates

Pisahkan My Templates dan Explore Templates. Tampilkan preview, tier,
kategori, status kepemilikan/akses, harga jika tersedia, dan CTA
Use/Buy. Preview sebelum pembelian harus tersedia.

### 8.5 Assets

Tampilkan aset yang dapat digunakan dan aset terkunci, tier, kategori,
search, preview, serta penjelasan cara membuka akses. Aset locked boleh
terlihat untuk discovery tetapi harus diberi label jelas.

### 8.6 Credits and billing

Tampilkan saldo, sumber kredit (Free/pembelian/bonus jika ada), riwayat
penggunaan, riwayat pembelian, dan CTA beli kredit. Jelaskan bahwa
kredit dipakai untuk publikasi baru.

### 8.7 Published Invitations

Tampilkan nama, URL, tanggal publikasi, tanggal berakhir, status, dan
aksi buka/salin tautan/edit/perpanjang jika tersedia. Proyek tidak
dihapus saat publikasi kedaluwarsa.

## 9. Aturan bisnis penting

### Draft vs published

Draft adalah proyek yang belum diterbitkan dan tidak memiliki URL publik
aktif. Draft dapat dibuat/diduplikasi tanpa kredit. Published invitation
telah menggunakan satu kredit. Edit pada publikasi yang sama tidak
memakai kredit baru.

### Expiration

Rekomendasi awal: publikasi aktif enam bulan, perpanjangan sebagai
transaksi terpisah, dan desain tetap tersimpan setelah kedaluwarsa.
Durasi dan biaya harus configurable.

### Entitlement

Sistem harus dapat menentukan template spesifik yang dimiliki, tier aset
tertinggi, saldo kredit, publikasi aktif, dan jenis lisensi. Validasi
hak akses harus dilakukan pada sumber data tepercaya, bukan hanya label
UI atau data dari browser.

## 10. Metrik bisnis

Pantau visitor-to-signup, signup-to-first-design,
first-design-to-first-publish, free-to-paid-template conversion,
conversion per tier, kredit dibeli per paying user, credit utilization,
repeat purchase, renewal rate, dan komposisi B2C vs commercial. Jangan
mengoptimalkan jumlah desain sebagai satu-satunya metrik.

## 11. Prioritas implementasi

### Phase 0 --- Audit

Petakan halaman, komponen, data, fitur, konflik konsep, dan risiko
migrasi. Jangan kehilangan data.

### Phase 1 --- Brand and landing page

Konsolidasikan visual identity, bangun landing page, pastikan CTA nyata,
dan jelaskan model produk dengan transparan.

### Phase 2 --- Dashboard shell

Overview, My Designs, Templates, Assets, Published Invitations, Credits.

### Phase 3 --- Editor

Ikuti `JANJIKITA_DASHBOARD_SPEC.md`.

### Phase 4 --- Commerce and entitlement

Template purchase, asset entitlement, credit ledger, publishing
transaction, expiration, renewal.

### Phase 5 --- Validation

Uji seluruh kombinasi entitlement, kredit habis, edit publikasi, aset
terkunci, keamanan, responsivitas, dan regresi fitur lama.

## 12. Acceptance criteria tingkat produk

-   Landing page menjelaskan JanjiKita sebagai DIY Digital Invitation
    Platform.
-   Pengunjung memahami perbedaan template, aset, dan kredit.
-   Free menyediakan Blank, dua template Free, seluruh aset Free, dan
    dua kredit publikasi.
-   Pengguna dapat membuat banyak variasi tanpa menghabiskan kredit.
-   Template dijual per item.
-   Pembelian template membuka aset secara kumulatif sesuai tier.
-   Satu publikasi baru memakai satu kredit.
-   Edit publikasi yang sama tidak memakai kredit baru.
-   Desain tidak hilang ketika publikasi kedaluwarsa.
-   Dashboard memprioritaskan aktivitas kreatif.
-   Tidak ada harga/fitur/lisensi yang diklaim tanpa data atau
    kebijakan.
-   Autentikasi, keamanan, data, dan fitur lama yang relevan tetap
    terjaga.

## 13. Keputusan yang masih perlu konfirmasi

1.  Dua kredit Free sekali saat signup atau diperbarui berkala?
2.  Lisensi template permanen?
3.  Akses aset dari pembelian template permanen?
4.  Masa aktif semua publikasi enam bulan?
5.  Kredit berbayar memiliki masa kedaluwarsa?
6.  Lisensi komersial sejak awal atau fase lanjutan?
7.  Branding JanjiKita selalu tampil pada publikasi Free?
8.  Custom domain sebagai add-on terpisah?

Buat konfigurasi agar perubahan kebijakan tidak memerlukan perombakan
besar.
