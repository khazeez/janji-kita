# JanjiKita --- Dashboard & Creative Editor Functional Specification

**Dokumen:** Spesifikasi dashboard dan editor undangan\
**Status:** Functional product specification\
**Prioritas:** Sangat tinggi untuk editor

## 1. Tujuan

Editor JanjiKita harus memberikan kebebasan kreatif mendekati Canva,
tetapi difokuskan pada undangan digital. Jangan membuatnya sekadar form
generator yang hanya mengganti nama, tanggal, foto, dan warna pada
template.

Pengguna harus dapat menyusun desain sendiri: menambah elemen, frame
foto, foto, teks, bentuk, dekorasi; memindahkan, resize, rotate,
mengatur layer; serta mengelola section undangan. **Fitur add frame
untuk menambah foto adalah kebutuhan utama.**

Dokumen ini menjelaskan perilaku produk, bukan memaksakan library atau
arsitektur teknis. Audit repository dan kemampuan editor saat ini
sebelum memilih solusi.

## 2. Prinsip editor

1.  Freeform composition --- elemen dapat ditempatkan bebas pada area
    desain.
2.  Frame-first photo experience --- frame adalah elemen inti, bukan
    hanya slot foto tetap.
3.  Non-destructive editing --- undo/redo untuk perubahan utama.
4.  Template is a starting point --- template dapat dikustomisasi, bukan
    terkunci.
5.  Reusable assets --- aset yang dapat diakses bisa digunakan lintas
    proyek.
6.  Drafts are free to create --- membuat, menyimpan, dan menduplikasi
    desain tidak memakai kredit.
7.  Publishing is separate --- kredit hanya untuk publikasi baru.
8.  Clear entitlement --- aset locked menjelaskan tier yang dibutuhkan.
9.  Responsive workspace --- pengalaman desktop, tablet, dan mobile
    disesuaikan.
10. Predictable editing --- selection, resize, drag, crop, layer, dan
    save konsisten.

## 3. Struktur dashboard

### 3.1 Navigasi utama

-   Overview
-   My Designs
-   Templates
-   Assets
-   Published Invitations
-   Credits / Billing
-   Account Settings

Gunakan sidebar di desktop dan drawer/bottom navigation yang sesuai di
layar kecil.

### 3.2 Overview

Tampilkan greeting, CTA "Buat Desain Baru", pilihan Blank/Free Template
1/Free Template 2, proyek terbaru, saldo kredit, tier aset tertinggi,
undangan aktif/akan kedaluwarsa, dan shortcut Template Store serta Asset
Library. Hindari vanity metrics.

### 3.3 My Designs

Fitur: grid/list view, thumbnail, nama, tanggal dibuat/terakhir diedit,
sumber Blank/template, status Draft/Published/Expired, search, sort,
filter, open/edit, rename, duplicate, delete dengan konfirmasi.

Aturan: - Duplicate dan rename tidak memakai kredit. - Hapus proyek
harus menjelaskan dampak terhadap publikasi aktif. - Jangan menghapus
URL aktif tanpa konfirmasi eksplisit. - Proyek expired tetap tersimpan.

### 3.4 Templates

Pisahkan **My Templates** dan **Explore Templates**. Kartu menampilkan
thumbnail, nama, tier, kategori/gaya, status Free/Owned/Locked, harga
jika tersedia, preview, dan CTA Use/Buy.

Filter yang didukung data: tier, kategori, style, orientation/aspect
ratio, search. Satu pembelian hanya membuka template spesifik yang
dibeli, bukan semua template dalam tier yang sama.

### 3.5 Assets

Kategori yang dapat disediakan jika aset tersedia: Frames, Backgrounds,
Illustrations, Shapes, Decorative Elements, Stickers, Icons, Typography.
Fitur: search, filter kategori/tier, preview, insert to canvas, label
locked, dan penjelasan tier yang diperlukan.

Aset locked boleh terlihat di katalog, tetapi tidak dapat digunakan
sebelum entitlement terpenuhi.

### 3.6 Credits

Tampilkan saldo, pemisahan sumber Free/paid bila relevan, riwayat
penambahan, riwayat pemakaian, pembelian kredit, dan penjelasan kapan
kredit digunakan.

### 3.7 Published Invitations

Tampilkan thumbnail, nama, URL publik, status, tanggal publikasi,
tanggal berakhir, copy link, open, edit, serta extend/renew jika
tersedia.

## 4. Editor workspace

### 4.1 Desktop layout

**Top bar:** Back to dashboard, nama proyek editable, Undo, Redo, save
status, Preview, Publish.

**Left panel/tool rail:** Templates, Elements, Frames, Text, Uploads,
Background, Assets.

**Central canvas:** area kerja, zoom, pan/scroll, selection bounding
box, alignment guides, page/section navigation.

**Right properties panel:** properties elemen terpilih; position/size,
rotation, opacity, color/fill/stroke, crop/image controls, typography,
layer, dan properti spesifik. Jika tidak ada elemen terpilih, tampilkan
page/canvas properties.

### 4.2 Tablet dan mobile

Jangan memaksakan seluruh panel desktop pada layar sempit. Gunakan
toolbar ringkas dan contextual bottom sheet/panel. Canvas tetap fokus.
Properties muncul setelah elemen dipilih. Touch gesture harus mendukung
pinch zoom dan drag. Kontrol tidak boleh menutupi canvas secara
permanen.

## 5. Canvas dan document model

### 5.1 Struktur dokumen

Satu proyek dapat berisi beberapa section/page, misalnya Cover, Couple
Introduction, Event Details, Gallery, RSVP, Closing. Jumlah dan urutan
section fleksibel.

Setiap section/page memiliki batas/layout canvas, background, daftar
elemen, urutan layer, dan pengaturan preview/responsif yang sesuai.

### 5.2 Interaksi canvas

Pengguna dapat select, drag, resize, rotate, duplicate, delete,
lock/unlock, hide/show, bring forward/send backward, align, distribute
spacing untuk multi-select, group/ungroup jika didukung, copy/paste,
multi-select, zoom, dan pan.

### 5.3 Selection behavior

-   Klik/tap elemen memilihnya; klik area kosong menghilangkan
    selection.
-   Selection menampilkan bounding box dan handles.
-   Resize mempertahankan rasio gambar secara default; mode bebas dapat
    dipilih.
-   Rotation handle terlihat jelas.
-   Multi-select mudah ditemukan.
-   Elemen locked tidak dapat dipindahkan sampai di-unlock.

### 5.4 Alignment and snapping

Sediakan left/right/top/bottom/center alignment, snap ke tepi dan pusat
canvas, snap ke elemen lain, smart guides saat drag, dan distribute
spacing untuk multi-select. Snapping tidak boleh terlalu agresif.

## 6. Photo frames --- prioritas utama

### 6.1 Add frame

Pengguna dapat menambahkan frame dari panel Frames/Elements sebanyak
yang dibutuhkan.

Jenis frame yang disarankan: - Rectangle - Rounded rectangle - Circle -
Oval - Arch - Polaroid-style - Heart jika sesuai koleksi -
Organic/blob - Polygon/custom shape jika didukung

Setiap frame dapat dipindahkan, di-resize, diputar, diatur radius/shape
sesuai tipe, diberi border/stroke, shadow jika didukung, placeholder
color, diduplikasi, dan dihapus.

### 6.2 Memasukkan foto ke frame

Alur: 1. Pengguna menambahkan frame. 2. Memilih foto dari Uploads atau
sumber media yang tersedia. 3. Foto dimasukkan ke frame. 4. Foto di-crop
agar memenuhi frame. 5. Pengguna dapat menggeser dan zoom foto di dalam
frame. 6. Bentuk frame menjadi clipping mask foto.

Drag foto ke frame juga didukung jika interaksi platform memungkinkan.

### 6.3 Crop controls

Saat foto dalam frame dipilih, sediakan reposition, zoom, Fit/Fill,
reset crop, flip horizontal/vertical jika didukung, rotate image,
replace image, dan focal point. Perubahan crop tidak mengubah ukuran
frame.

### 6.4 Bedakan frame dan image

-   **Frame:** wadah/shape yang menentukan batas tampilan.
-   **Image:** foto yang mengisi frame.
-   **Standalone image:** gambar bebas tanpa frame.

Pengguna dapat mengganti image dalam frame, menghapus image sambil
mempertahankan frame, mengubah frame tanpa kehilangan image jika shape
baru didukung, dan mengubah standalone image menjadi frame image jika
memungkinkan.

### 6.5 Frame collections

Frame dapat memiliki tier Free, Basic, Tier 2, Tier 3. Frame locked
menunjukkan tier yang diperlukan. Jika entitlement berubah, jangan
menghapus frame yang sudah digunakan secara diam-diam; tentukan
kebijakan grandfathering dan komunikasikan dengan jelas.

## 7. Elements panel

### 7.1 Shapes

Rectangle, circle, ellipse, line, polygon, dan custom decorative shapes
jika tersedia. Properties: fill, stroke, stroke width, opacity,
rotation, corner radius untuk shape yang mendukung.

### 7.2 Illustrations and decorations

Floral elements, abstract ornaments, wedding symbols, decorative
borders, dividers, badges/labels, dan background decorations. Semua aset
memiliki metadata tier dan lisensi.

### 7.3 Stickers and icons

Searchable collection, category filters, preview, insert,
resize/rotate/opacity, dan locked state sesuai entitlement.

### 7.4 Backgrounds

Solid color, gradient jika didukung, image background, pattern/texture,
dan background library. Mengubah background tidak boleh menghapus elemen
lain.

## 8. Text editor

### 8.1 Text insertion

Pengguna dapat menambah heading, subheading, body text, tanggal/waktu,
alamat/lokasi, dan custom text. Field terstruktur boleh membantu data
acara, tetapi jangan menggantikan kebebasan menambah teks bebas.

### 8.2 Typography controls

Font family berlisensi, font size, weight, italic, alignment, line
height, letter spacing, text color, opacity, text background/shadow jika
didukung, transform jika didukung, text box dimensions, dan rotation.

### 8.3 Text behavior

Resize text box, wrap text, edit inline atau via properties, duplicate,
align, dan layer ordering. Jangan mengganti font diam-diam saat membuka
proyek lama; beri fallback dan indikasi jika font tidak tersedia.

## 9. Uploads and media

### 9.1 User uploads

Pengguna dapat upload foto, melihat library upload sendiri,
mencari/filter, menggunakan kembali foto lintas proyek, menghapus upload
yang tidak digunakan, dan melihat preview/informasi file.

### 9.2 Media handling

Validasi tipe dan ukuran, tampilkan progress/error, jangan kehilangan
desain jika upload gagal, jangan hapus media yang masih dipakai tanpa
penanganan referensi, dan jaga akses file privat. Jangan mengekspos URL
storage privat sebagai URL publik tanpa kebijakan akses yang sesuai.

### 9.3 Replace media

Pengguna dapat mengganti foto pada frame atau elemen image tanpa membuat
ulang frame, posisi, atau ukuran.

## 10. Layer and object management

Panel Layers menampilkan seluruh elemen pada section/page aktif. Fitur:
rename layer, reorder, hide/show, lock/unlock, select, delete,
group/ungroup jika tersedia.

Nama otomatis yang mudah dikenali: Photo Frame 1, Couple Name, Floral
Decoration 2, Background. Mengubah nama layer tidak mengubah teks yang
tampil pada desain.

## 11. Template behavior

Template adalah starting composition berisi section dan elemen. Saat
dipilih, buat proyek baru dari template, pertahankan struktur/elemen,
izinkan kustomisasi sesuai hak akses, dan catat template asal sebagai
metadata proyek. Pengguna dapat menambah/menghapus section dan elemen.
Mengganti template tidak boleh menghapus proyek lama tanpa konfirmasi.

**Free user:** Blank + dua template Free + seluruh aset Free.

**Pembelian satu template:** membuka template spesifik tersebut dan aset
sesuai tier kumulatif; tidak membuka template lain dalam tier yang sama.

## 12. Blank mode

Blank adalah mode desain bebas, bukan halaman kosong tanpa fungsi.

Minimum: canvas/section kosong, add text, image, frame, shape,
background, free assets, resize/move/rotate, layer management,
undo/redo, save, preview. Pengguna Free dapat menggunakan seluruh aset
Free dalam Blank.

## 13. Section and invitation composition

Section library dapat menyediakan Cover, Intro, Couple Profile, Event
Information, Countdown jika tersedia, Gallery, Story, RSVP, Gift
Information jika tersedia, dan Closing. Ini adalah starting points,
bukan urutan wajib.

Pengguna dapat add, duplicate, reorder, rename, delete section, mengubah
background, menambah/menghapus elemen, dan preview section.

Bedakan elemen visual dari komponen fungsional. Jangan membuat komponen
visual palsu seolah-olah memiliki backend (misalnya RSVP) jika belum
ada.

## 14. Preview modes

Sediakan preview desktop/large screen, mobile, full invitation, dan
section. Preview harus mendekati hasil publikasi. Proporsi, crop, font,
dan layering harus konsisten antara editor dan output.

## 15. Save, undo, redo, recovery

### Save

Autosave dengan status Saving/Saved/Error. Jangan menyatakan tersimpan
saat save gagal. Hindari konflik saat proyek dibuka di beberapa tab jika
concurrency control tersedia.

### Undo/redo

Harus mencakup add/delete, move/resize/rotate, text changes, image
replacement/crop, layer changes, background changes, dan section
changes.

### Recovery

Tangani koneksi terputus, beri tahu perubahan yang belum tersimpan,
jangan membuang perubahan lokal tanpa peringatan, dan pulihkan draft
setelah refresh jika mekanisme penyimpanan mendukung.

## 16. Publishing workflow

### 16.1 Pre-publish checks

Sebelum publish, validasi proyek, tampilkan ringkasan undangan, jumlah
kredit yang digunakan, masa aktif, branding yang tampil, lalu minta
konfirmasi.

### 16.2 Credit rules

-   Satu publikasi baru memakai satu kredit.
-   Jika kredit tidak cukup, arahkan ke pembelian kredit.
-   Jangan mengurangi kredit jika publikasi gagal.
-   Cegah double deduction akibat double click/retry dengan transaksi
    yang aman/idempotent.
-   Edit undangan yang sama tidak memakai kredit baru.

### 16.3 After publish

Tampilkan URL publik, copy link, open invitation, share options jika
tersedia, expiration date, edit, dan extend/renew jika tersedia. Desain
tetap tersimpan setelah publikasi berakhir.

## 17. Search and filters

Search tersedia pada My Designs, Templates, Assets, Uploads, dan Layers
jika elemen banyak. Filter aset: category, tier, free/owned/locked, dan
style jika metadata tersedia. Jangan membuat filter yang tidak didukung
data.

## 18. Accessibility and usability

-   Semua tombol memiliki label jelas.
-   Selection state terlihat.
-   Kontras memadai dan touch target cukup besar.
-   Drag-and-drop bukan satu-satunya cara melakukan aksi penting.
-   Sediakan alternatif klik/tap.
-   Keyboard shortcuts untuk undo/redo, delete, duplicate, copy/paste
    jika didukung.
-   Modal/panel dapat diakses dengan keyboard.
-   Tooltip untuk ikon yang tidak jelas.
-   Empty state membantu pengguna memulai.

## 19. Entitlement and locked content

Editor memeriksa template ownership, highest asset tier, free assets,
dan publishing credits. Jika user memilih aset locked, tampilkan tier
yang diperlukan dan cara membukanya; jangan memasukkan aset ke proyek
secara permanen sebelum entitlement terpenuhi.

Jangan menghapus elemen yang sudah ada secara diam-diam jika entitlement
berubah. Tentukan kebijakan grandfathering.

## 20. Error and empty states

Sediakan state untuk belum ada proyek, belum ada upload, hasil pencarian
kosong, kredit habis, template tidak tersedia, aset locked, upload
gagal, save gagal, publish gagal, koneksi terputus, proyek tidak dapat
dibuka, dan publikasi kedaluwarsa. Pesan harus menjelaskan masalah dan
langkah berikutnya.

## 21. Non-functional expectations

Editor tetap responsif dengan banyak elemen; autosave tidak membebani
aplikasi; thumbnail/preview efisien; penyimpanan stabil; keamanan media
terjaga; performa layak di perangkat menengah; uji browser utama,
aksesibilitas, dan responsivitas.

Pilihan canvas engine, schema dokumen, format koordinat, dan strategi
rendering harus diputuskan setelah audit repository dan prototipe, bukan
diasumsikan dari dokumen ini.

## 22. Acceptance criteria

### Blank mode

-   User Free dapat membuat proyek Blank.
-   User dapat menambah teks, shape, image, frame, background, dan aset
    Free.
-   User dapat membuat banyak proyek/variasi tanpa kredit.

### Frames

-   User dapat menambah beberapa frame.
-   User dapat memilih foto dan memasukkannya ke frame.
-   Foto ter-crop sesuai bentuk frame.
-   User dapat menggeser/zoom foto di dalam frame.
-   User dapat mengganti foto tanpa kehilangan frame.
-   User dapat mengatur ukuran, posisi, rotasi, border, dan layer frame.
-   Frame tetap editable setelah proyek disimpan dan dibuka kembali.

### Elements

-   User dapat menambah, memilih, memindahkan, resize, rotate,
    duplicate, dan delete elemen.
-   User dapat mengatur layer, opacity, warna, dan properties relevan.
-   Undo/redo bekerja untuk operasi utama.

### Templates and assets

-   Free memiliki Blank dan dua template Free.
-   Free memiliki semua aset Free.
-   Pembelian satu template membuka template itu saja.
-   Akses aset kumulatif sesuai tier tertinggi yang dimiliki.
-   Template lain di tier sama tetap terkunci jika belum dibeli.

### Publishing

-   Draft tidak memakai kredit.
-   Satu publikasi baru memakai satu kredit.
-   Edit publikasi yang sama tidak memakai kredit baru.
-   Kredit tidak hilang ketika publikasi gagal.
-   Proyek tetap ada setelah publikasi kedaluwarsa.

### Dashboard

-   User dapat melihat proyek, template, aset, kredit, dan publikasi.
-   Status Free/Owned/Locked jelas.
-   Aksi utama mudah ditemukan.
-   Dashboard dan editor usable di desktop dan mobile.

## 23. Urutan implementasi editor

1.  Audit editor dan model dokumen yang ada.
2.  Tetapkan struktur proyek, section, dan element.
3.  Bangun canvas selection, move, resize, rotate.
4.  Bangun layer management.
5.  Bangun image upload dan standalone image.
6.  Bangun frame, image clipping, dan crop controls.
7.  Bangun text and shape tools.
8.  Bangun asset library dan entitlement.
9.  Bangun template loading/customization.
10. Bangun undo/redo dan autosave.
11. Bangun preview.
12. Integrasikan publishing credits.
13. Uji persistence dan backward compatibility.

Jangan mengklaim editor sudah "seperti Canva" hanya karena bisa
mengganti teks/foto template. Keberhasilan diukur dari kemampuan
pengguna menyusun komposisi sendiri dengan elemen dan frame secara
bebas.

## 24. Open product decisions

1.  Satu kanvas panjang atau beberapa section/page terpisah?
2.  Frame tersedia di semua tier atau sebagian frame premium?
3.  Font premium mengikuti tier aset?
4.  Boleh upload font sendiri? Perlu kebijakan lisensi.
5.  User boleh ekspor desain sebagai gambar/PDF atau hanya menerbitkan
    undangan digital?
6.  Publikasi awal enam bulan untuk semua template?
7.  Custom domain sebagai add-on?
8.  Apakah RSVP, guest management, countdown, maps, dan gift information
    menjadi komponen fungsional?

Jika belum diputuskan, gunakan asumsi paling sederhana, tandai
configurable, dan jangan mengunci aturan permanen.
