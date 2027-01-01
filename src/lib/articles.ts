export type Topic = 'Psikologi' | 'Biologi' | 'Filsafat';

export interface Article {
  slug: string;
  topic: Topic;
  title: string;
  description: string;
  /** Jawaban singkat di atas artikel, untuk yang cuma punya semenit */
  short: string;
  /** [1] di dalam teks menunjuk ke urutan di `sources` */
  sections: { title: string; text: string[] }[];
  sources: { text: string; url: string }[];
}

export const TOPICS: { name: Topic; text: string }[] = [
  { name: 'Psikologi', text: 'Soal bertengkar, bosan, ragu, dan hal kecil yang bikin betah.' },
  { name: 'Biologi', text: 'Yang terjadi di badan waktu kamu jatuh cinta dan hidup berdua.' },
  { name: 'Filsafat', text: 'Pertanyaan lama yang masih kepikiran menjelang akad atau pemberkatan.' },
];

export const ARTICLE_DATE = '2027-01-01';

export const ARTICLES: Article[] = [
  {
    slug: 'kenapa-pasangan-bertengkar-soal-yang-sama',
    topic: 'Psikologi',
    title: 'Kenapa Bertengkarnya Soal Itu-Itu Terus?',
    description: 'Handuk basah, telat balas chat, urusan mertua. Kenapa pasangan sering bertengkar soal yang sama, dan apa kata riset tentang cara menghadapinya.',
    short: 'Banyak pertengkaran berulang karena akarnya beda sifat dan kebiasaan, bukan masalah yang bisa dibereskan sekali duduk. Yang lebih penting adalah cara kalian bertengkar.',
    sections: [
      {
        title: 'Ada masalah yang memang tidak selesai',
        text: [
          'Yang satu suka rumah rapi, yang satu santai. Yang satu mau berangkat dua jam lebih awal, yang satu baru mandi. Topiknya ganti-ganti, tapi rasanya seperti menonton episode yang sama.',
          'Julie dan John Gottman, pasangan psikolog yang puluhan tahun meneliti rumah tangga, menyebut sekitar 69% masalah pasangan sifatnya menetap. Sumbernya beda kepribadian atau beda gaya hidup [1]. Angka ini datang dari mereka sendiri, jadi anggap sebagai gambaran, bukan hukum pasti.',
          'Kabar baiknya, ini berarti masalah yang muncul lagi belum tentu tanda kalian salah pilih orang. Siapa pun pasangannya, pasti ada bedanya.',
        ],
      },
      {
        title: 'Yang perlu diwaspadai itu caranya',
        text: [
          'Pada 1980-an, Gottman dan Robert Levenson mengamati cara 73 pasangan mengobrol, lalu melihat kabar mereka empat tahun kemudian. Pasangan yang obrolannya lebih banyak diisi hal negatif, sikap membela diri, keras kepala, dan menarik diri ternyata lebih berisiko berpisah [2].',
          'Jadi bertengkar soal piring kotor itu biasa. Yang bikin lelah adalah kalau obrolan soal piring berubah jadi “kamu memang dari dulu begitu”.',
        ],
      },
      {
        title: 'Coba lihat dari kursi penonton',
        text: [
          'Ada satu cara yang murah dan pernah diuji. Dalam penelitian terhadap 120 pasangan selama dua tahun, sebagian diminta menuliskan pertengkaran mereka dari sudut pandang orang ketiga yang netral dan ingin yang terbaik untuk keduanya. Total waktunya cuma 21 menit dalam setahun. Di kelompok ini, penurunan kualitas hubungan berhenti, sedangkan di kelompok lain terus turun [3].',
          'Kalau mau mencoba, tunggu sampai kepala dingin. Lalu tanya ke diri sendiri: kalau ada teman yang sayang sama kami berdua, dia akan melihat kejadian tadi seperti apa?',
        ],
      },
      {
        title: 'Kalimat yang bisa dipakai saat mulai panas',
        text: [
          'Waktu emosi naik, susah memikirkan kata yang baik. Jadi siapkan dari sekarang. Kalau kamu mulai membela diri: “Oke, bagian itu memang salahku. Boleh aku jelaskan sisanya?” Kalau kamu ingin kabur: “Aku butuh setengah jam, habis itu kita lanjut ya.” Sebut waktunya, supaya dia tahu kamu akan balik.',
          'Kalau dia yang sedang meledak, coba ulangi dulu yang kamu tangkap. “Jadi kamu kesal karena aku tidak kasih kabar, betul?” Kadang yang dia butuhkan cuma tahu bahwa kamu mendengar.',
          'Lalu buat kesepakatan kecil yang bisa dicoba seminggu. Bukan “kamu harus lebih rapi”, tapi “handuk digantung sebelum berangkat kerja”. Minggu depan, lihat lagi berhasil atau tidak.',
        ],
      },
      {
        title: 'Sebelum menikah, obrolkan ini',
        text: [
          'Pilih satu perbedaan yang paling sering muncul. Jangan dicari siapa yang benar. Cukup tanyakan, “kenapa ini penting buat kamu?” Sering kali jawabannya soal rasa aman, kebiasaan di rumah dulu, atau takut tidak dianggap.',
          'Catatan penting: semua ini untuk pertengkaran biasa. Kalau ada kekerasan, ancaman, atau kamu takut pada pasanganmu, itu bukan beda sifat. Ceritakan ke orang yang kamu percaya dan cari bantuan.',
        ],
      },
    ],
    sources: [
      { text: 'Greater Good Magazine, UC Berkeley. How to Fight Without Hurting Your Relationship (wawancara dengan Julie dan John Gottman).', url: 'https://greatergood.berkeley.edu/article/item/how_to_fight_without_hurting_your_relationship' },
      { text: 'Gottman & Levenson (1992). Marital processes predictive of later dissolution. Journal of Personality and Social Psychology, 63(2), 221–233.', url: 'https://doi.org/10.1037/0022-3514.63.2.221' },
      { text: 'Finkel dkk. (2013). A brief intervention to promote conflict reappraisal preserves marital quality over time. Psychological Science, 24(8), 1595–1601.', url: 'https://doi.org/10.1177/0956797612474938' },
    ],
  },
  {
    slug: 'kenapa-hubungan-terasa-membosankan',
    topic: 'Psikologi',
    title: 'Hubungan Mulai Terasa Membosankan, Wajar Tidak?',
    description: 'Bosan dalam hubungan bukan berarti cintanya habis. Ini penjelasan psikologi kenapa rasa bosan muncul, dan kegiatan sederhana yang bisa dicoba berdua.',
    short: 'Wajar. Rasa bosan sering muncul karena tidak ada lagi hal baru yang dialami berdua. Melakukan sesuatu yang baru dan agak menantang bareng-bareng terbukti membantu, setidaknya dalam jangka pendek.',
    sections: [
      {
        title: 'Dulu semuanya baru',
        text: [
          'Waktu baru dekat, hal kecil saja seru. Makanan kesukaannya, cerita masa kecilnya, cara dia ketawa. Setiap ketemu, ada yang kamu pelajari.',
          'Lama-lama kamu sudah hafal. Dia akan pesan apa, akan cerita apa, akan ketiduran di menit ke berapa waktu nonton film. Nyaman, tapi kejutannya berkurang. Di situ biasanya rasa bosan masuk.',
        ],
      },
      {
        title: 'Eksperimen tujuh menit',
        text: [
          'Arthur Aron dan rekan-rekannya pernah menguji hal ini. Sebagian pasangan diberi tugas yang baru dan bikin semangat selama sekitar tujuh menit, sebagian lagi diberi tugas yang biasa saja. Setelahnya, pasangan di kelompok pertama menilai hubungan mereka lebih baik daripada kelompok kedua [1].',
          'Di penelitian yang sama, pasangan yang sering melakukan hal seru berdua juga cenderung lebih puas, dan salah satu penjelasannya karena mereka lebih jarang merasa bosan [1].',
          'Tentu tujuh menit di laboratorium tidak sama dengan tujuh tahun menikah. Efek yang diukur di situ efek sesaat. Tapi arahnya masuk akal dan mudah dicoba.',
        ],
      },
      {
        title: 'Tidak harus liburan mahal',
        text: [
          'Kuncinya di kata baru, bukan mahal. Masak resep yang belum pernah kalian coba. Naik bus ke arah yang belum pernah dituju. Ikut kelas menari walau sama-sama kaku. Main gim yang dua-duanya belum bisa.',
          'Kalau sedang menyiapkan pernikahan, kalian sebenarnya punya banyak bahan. Cicip katering, belajar langkah adat, atau memilih lagu bisa jadi kencan, asal tidak semuanya dikerjakan sambil panik.',
        ],
      },
      {
        title: 'Cara mulai tanpa ribet',
        text: [
          'Masing-masing tulis lima hal yang ingin dicoba, tanpa saling melihat. Setelah itu tukar. Biasanya ada satu yang sama, mulai dari situ. Kalau tidak ada, pilih satu dari daftarnya dan satu dari daftarmu, bergantian tiap dua minggu.',
          'Pilih yang sedikit di luar kebiasaan, tapi tidak bikin salah satunya tersiksa. Kalau dia takut ketinggian, jangan langsung diajak paralayang.',
          'Obrolan juga bisa dibuat baru. Ganti “gimana kerjaan?” dengan “hari ini ada yang bikin kamu ketawa tidak?” atau “kalau tahun depan kita boleh libur sebulan, kamu mau ke mana?” Kamu mungkin kaget masih ada jawaban yang belum pernah kamu dengar.',
        ],
      },
      {
        title: 'Bosan dan tidak bahagia itu beda',
        text: [
          'Bosan biasanya terasa datar. Kalau yang kamu rasakan adalah sedih terus, tidak dihargai, atau lega waktu dia pergi, mungkin yang dibutuhkan bukan kegiatan baru, tapi obrolan yang jujur. Konselor pasangan bisa membantu kalau obrolannya selalu buntu.',
        ],
      },
    ],
    sources: [
      { text: 'Aron dkk. (2000). Couples’ shared participation in novel and arousing activities and experienced relationship quality. Journal of Personality and Social Psychology, 78(2), 273–284.', url: 'https://doi.org/10.1037/0022-3514.78.2.273' },
    ],
  },
  {
    slug: 'cara-menanggapi-kabar-baik-pasangan',
    topic: 'Psikologi',
    title: 'Cara Kamu Menanggapi Kabar Baiknya Itu Penting',
    description: 'Kita sering diajari menemani pasangan saat susah. Riset menunjukkan cara menanggapi kabar baiknya juga berpengaruh pada keintiman dan kepuasan hubungan.',
    short: 'Ada di saat susah memang penting. Tapi ikut antusias waktu pasangan membawa kabar baik juga berkaitan dengan hubungan yang lebih dekat dan memuaskan.',
    sections: [
      {
        title: '“Oh, bagus dong”',
        text: [
          'Bayangkan dia pulang dengan muka cerah. “Presentasiku tadi dipuji bos!” Kamu sedang membalas chat, lalu menjawab, “Oh, bagus dong,” tanpa melihat.',
          'Tidak ada yang salah dengan kalimatnya. Tapi semangatnya langsung turun. Besok-besok, mungkin dia cerita ke teman kantornya saja.',
        ],
      },
      {
        title: 'Yang ditemukan penelitian',
        text: [
          'Shelly Gable dan timnya meneliti apa yang terjadi waktu orang membagikan kabar baik. Dari empat studi, mereka menemukan bahwa menceritakan hal baik ke orang lain berkaitan dengan perasaan yang lebih positif di hari itu, di luar efek kabar baiknya sendiri. Manfaatnya lebih besar lagi kalau yang mendengar menanggapi dengan aktif dan mendukung [1].',
          'Pada pasangan, mereka yang biasanya ditanggapi dengan antusias juga melaporkan hubungan yang lebih intim dan lebih puas sehari-hari [1].',
          'Ini kaitan, bukan bukti sebab-akibat yang mutlak. Bisa juga pasangan yang sudah bahagia memang lebih gampang antusias. Mungkin dua-duanya benar.',
        ],
      },
      {
        title: 'Empat macam tanggapan',
        text: [
          'Coba ambil contoh kabar “aku keterima kerja!”.',
          'Aktif dan mendukung: “Serius? Ceritain dong, tadi mereka bilang apa?” Mendukung tapi pasif: “Oh, selamat ya.” Mengalihkan: “Eh, kita makan apa malam ini?” Mematahkan: “Nanti pulangnya malam terus, dong?”',
          'Pertanyaan soal jam pulang itu boleh dan penting. Cuma waktunya bisa nanti, setelah dia selesai senang dulu.',
        ],
      },
      {
        title: 'Kalau kabar baiknya bikin kamu khawatir',
        text: [
          'Kadang kabar baiknya memang rumit. Dia dapat promosi, tapi harus pindah kota. Dia lolos beasiswa, tapi tanggal nikahnya jadi mundur. Kamu boleh senang dan cemas sekaligus.',
          'Coba pisahkan jadi dua obrolan. Yang pertama untuk merayakan: “Aku bangga sama kamu. Ceritain dari awal.” Yang kedua, malamnya atau besok: “Aku ikut senang, dan aku juga kepikiran soal pindahnya. Kita bahas bareng ya.”',
          'Dengan begitu, dia tidak merasa mimpinya dipatahkan, dan kekhawatiranmu tetap punya tempat. Kalau kamu sedang benar-benar capek, bilang saja: “Aku mau dengar semuanya, tapi kasih aku sepuluh menit buat mandi dulu.” Itu jauh lebih enak daripada mengangguk sambil lihat HP.',
        ],
      },
      {
        title: 'Cukup satu pertanyaan',
        text: [
          'Kamu tidak perlu pura-pura heboh kalau memang bukan orangnya. Letakkan HP, lihat wajahnya, lalu tanya satu hal lanjutan. “Terus gimana?” sudah cukup untuk bilang bahwa kabarnya penting buat kamu juga.',
        ],
      },
    ],
    sources: [
      { text: 'Gable, Reis, Impett & Asher (2004). What do you do when things go right? Journal of Personality and Social Psychology, 87(2), 228–245.', url: 'https://doi.org/10.1037/0022-3514.87.2.228' },
    ],
  },
  {
    slug: 'ragu-sebelum-menikah-wajar-atau-tidak',
    topic: 'Psikologi',
    title: 'Ragu Sebelum Menikah: Wajar atau Pertanda?',
    description: 'Ragu menjelang hari H dialami banyak orang. Kapan itu cuma gugup, kapan perlu dibicarakan serius? Ini hasil penelitian tentang ragu sebelum menikah.',
    short: 'Ragu itu umum, tapi jangan langsung diabaikan. Cari tahu dulu kamu ragu soal acaranya, soal hidup baru, atau soal orangnya.',
    sections: [
      {
        title: 'Kamu tidak sendirian',
        text: [
          'Undangan sudah mau disebar, tapi jam dua pagi kamu masih menatap langit-langit. “Ini benar tidak, ya?”',
          'Peneliti dari UCLA bertanya kepada 464 orang yang baru menikah apakah mereka pernah ragu sebelum hari H. Ternyata di dua dari tiga pasangan, setidaknya salah satunya pernah ragu [1]. Jadi kalau kamu merasa begitu, kamu termasuk kebanyakan orang.',
        ],
      },
      {
        title: 'Umum bukan berarti boleh dicuekin',
        text: [
          'Setelah empat tahun, para peneliti melihat lagi kabar mereka. Angka perceraian lebih tinggi pada perempuan yang dulu pernah ragu, bahkan setelah faktor lain seperti orang tua yang bercerai dan sulitnya masa tunangan ikut dihitung. Di antara yang tetap bersama, keraguan dari pihak mana pun berkaitan dengan kepuasan yang lebih rendah [1].',
          'Ini soal kecenderungan, bukan ramalan. Banyak yang pernah ragu lalu baik-baik saja. Penelitiannya juga dilakukan di Amerika, jadi belum tentu persis sama di sini. Pesan yang bisa diambil: ragu itu layak didengarkan.',
        ],
      },
      {
        title: 'Ragu soal apa, tepatnya?',
        text: [
          'Coba tulis di kertas. Kalau isinya katering, biaya, tamu, atau takut salah ucap waktu akad, kemungkinan besar kamu lelah dan gugup.',
          'Kalau isinya pindah kota, tinggal dengan mertua, atau urusan uang, itu bahan obrolan berdua. Lebih enak dibahas sekarang daripada nanti.',
          'Kalau isinya tentang dia, misalnya cara dia marah, kebohongan yang berulang, atau kamu merasa harus jadi orang lain di dekatnya, beri perhatian lebih. Jangan ditutup dengan “nanti juga berubah”.',
        ],
      },
      {
        title: 'Lima hal yang sebaiknya sudah dibahas',
        text: [
          'Banyak rasa ragu muncul karena ada hal yang belum pernah dibicarakan. Cek apakah kalian sudah membahas yang ini: uang, termasuk utang dan siapa yang mengatur. Tempat tinggal, dan seberapa dekat dengan orang tua. Anak, mau atau tidak, dan kapan. Pekerjaan, kalau suatu hari salah satu harus pindah atau berhenti. Ibadah dan kebiasaan keluarga masing-masing.',
          'Jawabannya tidak harus sama semua. Yang perlu dilihat adalah bagaimana rasanya waktu berbeda pendapat. Apakah kamu bisa bicara terus terang? Apakah dia mendengarkan?',
          'Cicil saja, satu topik untuk satu kali makan malam. Kalau dibahas semuanya sekaligus, yang ada malah seperti sidang.',
        ],
      },
      {
        title: 'Cara membicarakannya',
        text: [
          'Mulai dari perasaanmu, bukan tuduhan. “Aku kepikiran soal kita tinggal di mana, dan aku takut belum siap. Boleh kita bahas?” terdengar jauh berbeda dari “kamu sih tidak pernah mikir”.',
          'Konseling pranikah juga pilihan yang bagus, entah lewat psikolog, KUA, atau gereja. Menunda sebentar untuk bicara jujur tidak memalukan. Kalau ada kekerasan atau ancaman, utamakan keselamatanmu dulu dan minta bantuan orang yang kamu percaya.',
        ],
      },
    ],
    sources: [
      { text: 'Lavner, Karney & Bradbury (2012). Do cold feet warn of trouble ahead? Premarital uncertainty and four-year marital outcomes. Journal of Family Psychology, 26(6), 1012–1017.', url: 'https://doi.org/10.1037/a0029912' },
    ],
  },
  {
    slug: 'pesta-mahal-bikin-pernikahan-langgeng',
    topic: 'Psikologi',
    title: 'Pesta Mahal Bikin Pernikahan Lebih Langgeng?',
    description: 'Penelitian pada lebih dari 3.000 orang melihat kaitan biaya pesta nikah dan lamanya pernikahan. Hasilnya menarik, asal dibaca dengan hati-hati.',
    short: 'Tidak ada bukti ke arah sana. Di satu penelitian Amerika, biaya pesta yang lebih besar malah berkaitan dengan pernikahan yang lebih pendek. Tapi itu kaitan, bukan sebab.',
    sections: [
      {
        title: 'Yang diteliti',
        text: [
          'Dua ekonom, Andrew Francis-Tan dan Hugo Mialon, menyurvei lebih dari 3.000 orang di Amerika yang pernah menikah. Mereka menanyakan biaya cincin, biaya pesta, jumlah tamu, sampai bulan madu, lalu membandingkannya dengan lamanya pernikahan [1].',
          'Secara umum, makin besar uang yang keluar untuk cincin dan pesta, makin pendek umur pernikahannya [1]. Menurut liputan PBS, pasangan yang menghabiskan lebih dari 20.000 dolar punya kemungkinan bercerai sekitar 3,5 kali dibanding yang habis 5.000 sampai 10.000 dolar [2].',
        ],
      },
      {
        title: 'Tunggu, jangan langsung batal sewa gedung',
        text: [
          'Penelitian ini tidak membuktikan bahwa pesta mahal merusak pernikahan. Bisa saja ada hal lain di baliknya. Salah satu dugaan penelitinya adalah utang setelah pesta yang bikin rumah tangga tegang [2].',
          'Datanya juga dari Amerika. Di sini, pesta sering dibiayai keluarga besar dan jadi urusan banyak orang. Angkanya tidak bisa dipindahkan begitu saja ke rupiah.',
        ],
      },
      {
        title: 'Yang justru berkaitan dengan langgeng',
        text: [
          'Bagian ini yang jarang dibahas. Di penelitian yang sama, tamu yang banyak dan adanya bulan madu, berapa pun biayanya, berkaitan dengan pernikahan yang lebih lama [2][3].',
          'Kenapa begitu? Belum ada jawaban pasti. Mungkin karena pasangan itu punya banyak orang yang mendukung, dan menyempatkan waktu untuk berdua.',
        ],
      },
      {
        title: 'Cara membagi anggaran berdua',
        text: [
          'Mulai dari uang yang benar-benar ada, bukan dari harga paket gedung. Kurangi dulu untuk dana darurat dan biaya hidup beberapa bulan setelah menikah. Sisanya baru jadi anggaran pesta.',
          'Lalu masing-masing pilih tiga hal yang paling penting. Mungkin kamu ingin makanannya enak, dia ingin fotonya bagus. Enam hal itu dapat jatah duluan. Dekorasi tambahan, suvenir, atau mobil pengantin ikut sisa uangnya.',
          'Hitung juga tamu dengan jujur, karena katering biasanya mengikuti jumlah orang. Konfirmasi kehadiran sejak awal sangat membantu di sini. Terakhir, sisihkan sedikit untuk hal yang tidak terduga, dan sepakati siapa yang boleh bilang “cukup” kalau belanjanya mulai melebar.',
        ],
      },
      {
        title: 'Buat kalian yang sedang menghitung',
        text: [
          'Tentukan dulu angka yang tidak bikin kalian berutang untuk gengsi. Lalu tanya satu sama lain, “bagian mana yang paling ingin kita ingat?” Uangnya taruh di situ. Sisanya boleh sederhana.',
          'Kalau ingin mencatatnya, di JanjiKita ada planner acara untuk anggaran dan daftar tugas, jadi kalian melihat angka yang sama.',
        ],
      },
    ],
    sources: [
      { text: 'Francis-Tan & Mialon (2015). “A Diamond Is Forever” and other fairy tales: The relationship between wedding expenses and marriage duration. Economic Inquiry, 53(4), 1919–1930.', url: 'https://doi.org/10.1111/ecin.12206' },
      { text: 'PBS NewsHour. Spending less on your wedding could save your marriage.', url: 'https://www.pbs.org/newshour/nation/spending-less-wedding-save-marriage' },
      { text: 'NPR (2015). Want your marriage to last? Start with a huge, cheap wedding.', url: 'https://www.npr.org/2015/01/08/375756298/want-your-marriage-to-last-start-with-a-huge-cheap-wedding' },
    ],
  },
  {
    slug: 'kenapa-jatuh-cinta-bikin-susah-fokus',
    topic: 'Biologi',
    title: 'Kenapa Jatuh Cinta Bikin Susah Fokus?',
    description: 'Kepikiran dia terus waktu kerja? Ini yang terjadi di otak saat jatuh cinta, mulai dari dopamin sampai serotonin, dijelaskan dengan bahasa sederhana.',
    short: 'Waktu jatuh cinta, bagian otak yang mengurus rasa ingin dan hadiah ikut aktif. Dia terasa seperti sesuatu yang harus dikejar, jadi pikiranmu balik lagi ke sana.',
    sections: [
      {
        title: 'Otakmu sedang mengejar hadiah',
        text: [
          'Baru buka laptop, sudah cek HP. Belum ada pesan. Lima menit kemudian, cek lagi. Kalau kamu sedang di fase ini, otakmu memang sedang sibuk.',
          'Dalam sebuah penelitian, 17 orang yang sedang jatuh cinta dimasukkan ke alat pemindai otak sambil melihat foto pacarnya. Yang aktif antara lain bagian otak yang kaya dopamin, yaitu bagian yang berurusan dengan hadiah dan motivasi [1].',
          'Para penelitinya menduga cinta romantis berkembang dari dorongan untuk mengejar pasangan yang kita pilih [1], jadi bukan cuma satu jenis emosi. Masuk akal, kan? Orang yang jatuh cinta bisa senang, cemas, dan cemburu dalam satu sore.',
        ],
      },
      {
        title: 'Kenapa kepikiran terus',
        text: [
          'Peneliti di Italia pernah membandingkan darah 20 orang yang baru jatuh cinta, 20 orang dengan gangguan obsesif-kompulsif, dan 20 orang lain sebagai pembanding. Pada dua kelompok pertama, penanda yang berkaitan dengan serotonin sama-sama lebih rendah [2].',
          'Jangan dibaca sebagai “cinta itu penyakit”. Pesertanya sedikit, dan yang diukur sel darah, bukan otak langsung. Tapi temuan ini jadi petunjuk menarik kenapa pikiran soal si dia bisa datang berulang-ulang tanpa diundang.',
        ],
      },
      {
        title: 'Apakah rasanya akan hilang?',
        text: [
          'Deg-degannya biasanya mereda, dan itu melegakan. Susah juga kalau bertahun-tahun tidak bisa kerja.',
          'Tapi mereda tidak selalu berarti habis. Waktu peneliti memindai otak 17 orang yang sudah menikah rata-rata 21 tahun dan mengaku masih sangat cinta, bagian hadiahnya tetap aktif saat melihat foto pasangan. Bedanya, bagian yang berkaitan dengan kelekatan ikut aktif [3]. Mereka memang dipilih karena masih sangat cinta, jadi hasilnya menunjukkan bahwa itu mungkin, bukan bahwa semua orang begitu.',
        ],
      },
      {
        title: 'Kalau pikirannya mulai mengganggu',
        text: [
          'Coba beri jadwal. Balas chat waktu istirahat makan siang dan setelah pulang, lalu matikan notifikasi di antaranya. Kasih tahu dia juga, supaya dia tidak menunggu sambil menebak-nebak.',
          'Kalau dia muncul di kepala waktu sedang kerja, tulis saja satu baris di kertas, misalnya “nanti cerita soal kucing tadi”. Setelah ditulis, biasanya lebih gampang balik ke pekerjaan.',
          'Jaga juga hal yang sudah kamu punya sebelum ada dia: tidur, teman, olahraga, hobi. Kalau kamu sampai tidak bisa makan, tidak bisa tidur, atau cemasnya tidak berhenti berminggu-minggu, itu layak dibicarakan dengan psikolog atau dokter.',
        ],
      },
      {
        title: 'Jadi, harus bagaimana?',
        text: [
          'Nikmati saja, tapi tunda keputusan besar yang dibuat dalam keadaan melayang. Kalau sedang harus fokus, taruh HP di ruangan lain. Dan kalau dia belum membalas, kemungkinan besar dia sedang kerja.',
        ],
      },
    ],
    sources: [
      { text: 'Aron, Fisher, Mashek dkk. (2005). Reward, motivation, and emotion systems associated with early-stage intense romantic love. Journal of Neurophysiology, 94(1), 327–337.', url: 'https://doi.org/10.1152/jn.00838.2004' },
      { text: 'Marazziti dkk. (1999). Alteration of the platelet serotonin transporter in romantic love. Psychological Medicine, 29(3), 741–745.', url: 'https://doi.org/10.1017/s0033291798007946' },
      { text: 'Acevedo, Aron, Fisher & Brown (2012). Neural correlates of long-term intense romantic love. Social Cognitive and Affective Neuroscience, 7(2), 145–159.', url: 'https://doi.org/10.1093/scan/nsq092' },
    ],
  },
  {
    slug: 'kenapa-digandeng-pasangan-menenangkan',
    topic: 'Biologi',
    title: 'Kenapa Digandeng Pasangan Rasanya Menenangkan?',
    description: 'Tangan dingin sebelum akad, lalu digandeng dan agak lega. Peneliti pernah mengujinya dengan pemindai otak. Ini yang mereka temukan dan batasannya.',
    short: 'Di beberapa penelitian, otak bereaksi lebih tenang terhadap ancaman waktu tangan kita digenggam orang yang dekat. Hasilnya tidak selalu sama, tapi arahnya cukup sering terlihat.',
    sections: [
      {
        title: 'Percobaan dengan setrum kecil',
        text: [
          'James Coan dan timnya mengajak 16 perempuan yang sudah menikah masuk ke pemindai otak. Mereka diberi tahu bahwa akan ada kemungkinan disetrum ringan. Kadang mereka menggenggam tangan suami, kadang tangan orang asing, kadang tidak menggenggam siapa-siapa [1].',
          'Waktu digenggam suami, bagian otak yang bereaksi terhadap ancaman jadi lebih tenang. Digenggam orang asing ada pengaruhnya juga, tapi lebih sedikit. Dan pada mereka yang pernikahannya lebih baik, efek menenangkannya lebih terasa [1].',
        ],
      },
      {
        title: 'Harus suami atau istri?',
        text: [
          'Ternyata tidak. Penelitian lanjutan pada 110 orang menemukan hal serupa pada pasangan menikah, pacar, yang tinggal bersama, dan sahabat. Status hubungannya tidak membuat beda. Yang penting orangnya dekat. Kali ini tangan orang asing malah tidak berpengaruh [2].',
          'Jadi kalau sahabatmu menggenggam tanganmu di ruang rias, itu juga berarti.',
        ],
      },
      {
        title: 'Ilmunya belum selesai',
        text: [
          'Pada penelitian lain terhadap 60 orang yang sudah menikah, efek ini justru tidak muncul di salah satu kelompok, dan penelitinya sendiri kaget [3]. Itu biasa dalam sains. Artinya genggaman tangan bukan tombol ajaib, dan cara kerjanya di tubuh masih dicari.',
          'Oksitosin sering disebut sebagai jawabannya. Sebagian besar dasar pengetahuan soal hormon ini dan ikatan pasangan berasal dari penelitian pada hewan pengerat [4], jadi jangan terlalu cepat menyamakannya dengan manusia.',
        ],
      },
      {
        title: 'Setiap orang punya cara tenang yang beda',
        text: [
          'Ada yang langsung lega begitu dipeluk. Ada juga yang kalau panik malah ingin diberi ruang dulu. Dua-duanya wajar. Jadi lebih baik tanya waktu keadaan sedang santai: “Kalau kamu lagi cemas, kamu maunya dipegang, ditemani diam, atau ditinggal sebentar?”',
          'Jawabannya bisa jadi kode kecil berdua. Misalnya, meremas tangan dua kali artinya “aku deg-degan”, dan dibalas dua kali artinya “aku di sini”. Berguna sekali waktu kalian duduk di pelaminan dan tidak bisa mengobrol.',
          'Di luar hari besar, genggaman juga bisa muncul di momen biasa: menunggu hasil dokter, naik pesawat, atau sebelum menelepon orang tua untuk kabar yang berat.',
        ],
      },
      {
        title: 'Buat hari H',
        text: [
          'Sebelum acara dimulai, minta waktu semenit berdua tanpa fotografer dan keluarga. Kalau adat atau agamamu belum membolehkan bersentuhan sebelum akad, minta ibu, ayah, atau sahabat yang menggenggam tanganmu. Di penelitian tadi, yang penting adalah rasa dekatnya.',
        ],
      },
    ],
    sources: [
      { text: 'Coan, Schaefer & Davidson (2006). Lending a hand: Social regulation of the neural response to threat. Psychological Science, 17(12), 1032–1039.', url: 'https://doi.org/10.1111/j.1467-9280.2006.01832.x' },
      { text: 'Coan dkk. (2017). Relationship status and perceived support in the social regulation of neural responses to threat. Social Cognitive and Affective Neuroscience, 12(10), 1574–1583.', url: 'https://doi.org/10.1093/scan/nsx091' },
      { text: 'Beckes dkk. (2022). Mechanisms supporting the social regulation of neural threat responding with marital partners. Psychophysiology, 59(10), e14076.', url: 'https://doi.org/10.1111/psyp.14076' },
      { text: 'Young & Wang (2004). The neurobiology of pair bonding. Nature Neuroscience, 7(10), 1048–1054.', url: 'https://doi.org/10.1038/nn1327' },
    ],
  },
  {
    slug: 'apakah-menikah-bikin-lebih-sehat',
    topic: 'Biologi',
    title: 'Benarkah Menikah Bikin Lebih Sehat?',
    description: 'Katanya orang menikah lebih sehat dan panjang umur. Riset menunjukkan yang lebih berperan adalah kualitas hubungannya, dan pengaruhnya tidak besar.',
    short: 'Bukan status menikahnya yang perlu dikejar. Hubungan yang baik memang berkaitan dengan badan yang lebih sehat, tapi kaitannya kecil dan bukan jaminan.',
    sections: [
      {
        title: 'Yang dihitung kualitasnya',
        text: [
          'Theodore Robles dan timnya mengumpulkan 126 penelitian dengan total lebih dari 72.000 orang. Hasilnya, pernikahan yang lebih berkualitas berkaitan dengan kesehatan yang lebih baik, termasuk risiko meninggal yang lebih rendah [1].',
          'Ukuran kaitannya kecil, kurang lebih setara dengan kaitan antara kebiasaan sehat seperti pola makan dan kesehatan. Penelitinya juga mengingatkan bahwa data seperti ini tidak cukup untuk memastikan mana sebab dan mana akibat [1]. Orang yang sehat mungkin juga lebih mudah punya hubungan yang baik.',
        ],
      },
      {
        title: 'Bertengkar dan luka yang lama sembuh',
        text: [
          'Ada satu penelitian yang susah dilupakan. Sebanyak 42 pasangan suami istri dibuatkan luka lepuh kecil di kulitnya. Di satu kunjungan, mereka diajak mengobrol saling mendukung. Di kunjungan lain, mereka membahas hal yang sering diributkan.',
          'Setelah obrolan yang isinya konflik, lukanya sembuh lebih lambat [2]. Badan rupanya ikut mendengarkan nada bicara kita.',
        ],
      },
      {
        title: 'Tidak cuma soal pasangan',
        text: [
          'Tinjauan atas 148 penelitian dengan lebih dari 300.000 orang menemukan bahwa mereka yang hubungan sosialnya kuat punya peluang bertahan hidup 50% lebih besar selama masa penelitian [3]. Hubungan sosial di sini luas: keluarga, teman, tetangga, komunitas.',
          'Jadi menikah bukan satu-satunya jalan, dan yang belum atau tidak menikah tidak otomatis lebih rugi. Setelah menikah pun, teman-teman lama tetap perlu dijaga.',
        ],
      },
      {
        title: 'Kebiasaan kecil yang layak dicoba',
        text: [
          'Ini saran sehari-hari dari kami, bukan resep dari penelitian di atas. Tidur di jam yang mirip, supaya ada waktu mengobrol sebelum lampu mati. Jalan kaki berdua setelah makan malam, walau cuma keliling kompleks. Saling mengingatkan periksa kesehatan tanpa nada mengomel.',
          'Kalau bertengkar, usahakan ada tanda selesai. Bisa pelukan, bisa “kita lanjut besok ya, aku tetap sayang”. Masalahnya boleh belum beres, tapi kalian tidak tidur sambil merasa bermusuhan.',
          'Dan simpan satu malam dalam sebulan untuk teman masing-masing. Pasangan tidak harus jadi satu-satunya tempat cerita, dan itu beban yang terlalu berat untuk satu orang.',
        ],
      },
      {
        title: 'Yang bisa dibawa pulang',
        text: [
          'Jangan bertahan di hubungan yang menyakiti dengan alasan menikah itu sehat. Yang berkaitan dengan kesehatan adalah hubungan yang baik.',
          'Dan kalau malam ini ada yang mau diributkan, coba tanya dulu, “ini harus sekarang, atau kita makan dulu?” Tulisan ini bukan nasihat medis. Untuk keluhan badan, tetap ke dokter.',
        ],
      },
    ],
    sources: [
      { text: 'Robles, Slatcher, Trombello & McGinn (2014). Marital quality and health: A meta-analytic review. Psychological Bulletin, 140(1), 140–187.', url: 'https://doi.org/10.1037/a0031859' },
      { text: 'Kiecolt-Glaser dkk. (2005). Hostile marital interactions, proinflammatory cytokine production, and wound healing. Archives of General Psychiatry, 62(12), 1377–1384.', url: 'https://doi.org/10.1001/archpsyc.62.12.1377' },
      { text: 'Holt-Lunstad, Smith & Layton (2010). Social relationships and mortality risk: A meta-analytic review. PLoS Medicine, 7(7), e1000316.', url: 'https://doi.org/10.1371/journal.pmed.1000316' },
    ],
  },
  {
    slug: 'kenapa-menikah-pakai-janji',
    topic: 'Filsafat',
    title: 'Kenapa Menikah Harus Pakai Janji?',
    description: 'Kalau sudah saling cinta, buat apa berjanji di depan banyak orang? Filsuf Hannah Arendt punya jawaban yang pas soal janji, masa depan, dan memaafkan.',
    short: 'Karena tidak ada yang tahu masa depan. Janji tidak membuat masa depan jadi pasti, tapi memberi kalian pegangan waktu keadaannya berubah.',
    sections: [
      {
        title: 'Masa depan tidak bisa ditebak',
        text: [
          'Waktu kamu bilang “aku mau”, kamu belum tahu nanti akan tinggal di mana, kerja apa, sakit atau sehat. Kamu bahkan belum tahu akan jadi orang seperti apa sepuluh tahun lagi. Dia juga.',
          'Kalau dipikir begitu, menikah terdengar nekat. Justru di situ gunanya janji.',
        ],
      },
      {
        title: 'Pulau kecil di tengah laut',
        text: [
          'Hannah Arendt, filsuf abad ke-20, melihat dua kesulitan dalam semua tindakan manusia. Akibatnya tidak bisa ditebak, dan yang sudah terjadi tidak bisa ditarik kembali. Menurutnya manusia punya dua obat: berjanji untuk menghadapi masa depan, dan memaafkan untuk menghadapi masa lalu [1].',
          'Ia menggambarkan janji sebagai pulau-pulau kepastian di tengah lautan yang tidak pasti [1]. Lautnya tetap luas dan kadang berombak. Tapi ada tempat berpijak, karena kalian sudah sepakat akan ada di sana.',
          'Arendt sebenarnya sedang membahas kehidupan politik, bukan rumah tangga. Membawanya ke pernikahan adalah tafsiran kami. Tapi rasanya pas.',
        ],
      },
      {
        title: 'Kenapa harus ada yang mendengar',
        text: [
          'Masih menurut Arendt, tidak ada orang yang bisa terikat oleh janji yang hanya dibuat untuk dirinya sendiri. Janji, juga maaf, butuh kehadiran orang lain [1].',
          'Mungkin itu sebabnya hampir semua cara menikah melibatkan saksi. Ijab kabul ada saksinya, pemberkatan ada jemaatnya, upacara adat ada keluarganya. Tamu yang datang tidak cuma makan. Mereka ikut mendengar.',
        ],
      },
      {
        title: 'Janji perlu ditemani maaf',
        text: [
          'Janji sebaik apa pun suatu hari akan kepeleset. Lupa, capek, salah bicara. Kalau yang ada cuma janji, satu kesalahan rasanya seperti semuanya gagal. Maaf memberi kesempatan untuk mulai lagi.',
          'Memaafkan tidak sama dengan membiarkan diri disakiti terus. Maaf membuka jalan, tapi yang berjanji tetap harus berjalan.',
        ],
      },
      {
        title: 'Kalau orangnya berubah, janjinya bagaimana?',
        text: [
          'Ini pertanyaan yang sulit. Orang yang kamu nikahi di umur 27 tidak akan persis sama di umur 45. Kamu juga tidak. Jadi kepada siapa sebenarnya kamu berjanji?',
          'Salah satu cara melihatnya: kamu tidak berjanji bahwa kalian akan tetap sama. Kamu berjanji akan terus berkenalan lagi. Waktu dia ganti pekerjaan, kehilangan orang tua, atau tiba-tiba suka berkebun, kamu ikut belajar mengenal dia yang baru.',
          'Karena itu janji bukan sesuatu yang selesai diucapkan di hari pernikahan. Ia lebih mirip tanaman di teras. Kalau tidak pernah ditengok, ia layu pelan-pelan tanpa ada yang merasa bersalah.',
        ],
      },
      {
        title: 'Coba tulis janji kalian',
        text: [
          'Di luar janji resmi, tulis satu janji kecil yang bisa ditepati minggu depan. Misalnya, “aku akan bilang kalau sedang kesal, bukan diam.” Janji kecil yang ditepati lebih terasa daripada janji besar yang cuma diingat waktu anniversary.',
        ],
      },
    ],
    sources: [
      { text: 'd’Entreves & Tömmel. Hannah Arendt, bagian tentang tindakan, janji, dan memaafkan. Stanford Encyclopedia of Philosophy (merujuk The Human Condition, hlm. 237).', url: 'https://plato.stanford.edu/entries/arendt/' },
    ],
  },
  {
    slug: 'cinta-itu-perasaan-atau-keterampilan',
    topic: 'Filsafat',
    title: 'Cinta Itu Perasaan atau Keterampilan?',
    description: 'Erich Fromm bilang cinta perlu dilatih seperti seni. Frankfurt melihatnya soal kehendak. Ini pandangan para filsuf tentang cinta dalam bahasa sehari-hari.',
    short: 'Perasaan biasanya yang memulai. Tapi beberapa filsuf berpendapat cinta bertahan karena ada kepedulian yang terus dijalankan, dan itu bisa dilatih.',
    sections: [
      {
        title: 'Jatuh cinta itu kejadian, mencintai itu kegiatan',
        text: [
          'Kita bilang “jatuh” cinta, seolah-olah kepeleset. Tidak perlu usaha. Lalu waktu rasanya berkurang, kita bingung, karena dari awal tidak merasa pernah melakukan apa-apa.',
          'Erich Fromm membahas ini dalam buku The Art of Loving yang terbit tahun 1956. Menurutnya cinta itu seni. Seperti main musik, cinta perlu dipelajari dan dilatih, bukan cuma ditunggu datangnya [1][2].',
        ],
      },
      {
        title: 'Empat bahan dari Fromm',
        text: [
          'Fromm menyebut empat hal yang selalu ada dalam cinta: peduli, tanggung jawab, hormat, dan mengenal [2][3].',
          'Dalam keseharian bentuknya sederhana. Peduli itu ingat dia belum makan. Tanggung jawab itu menanggapi waktu dia butuh. Hormat itu membiarkan dia jadi dirinya, bukan versi yang kamu mau. Mengenal itu masih bertanya, walau sudah merasa hafal.',
          'Keempatnya saling butuh. Peduli tanpa hormat, misalnya, gampang berubah jadi mengatur.',
        ],
      },
      {
        title: 'Kata filsuf lain',
        text: [
          'Harry Frankfurt punya pandangan yang mirip. Baginya, inti cinta bukan perasaan dan bukan juga pendapat, tapi kehendak: kita terdorong untuk peduli pada kebaikan orang itu, demi dia sendiri [4].',
          'Ada juga yang melihat cinta sebagai dua orang yang membentuk “kita”. Robert Nozick termasuk di sini [4]. Keputusanmu bukan lagi cuma urusanmu, dan kabar buruknya terasa kabar burukmu juga.',
          'Jauh sebelum mereka, Aristoteles membagi persahabatan jadi tiga: karena menyenangkan, karena berguna, dan karena menghargai kebaikan orangnya. Yang ketiga yang paling utuh [5]. Pertanyaan yang enak dibahas berdua: kalau serunya sedang hilang dan gunanya sedang sedikit, apa yang masih kita hargai dari satu sama lain?',
        ],
      },
      {
        title: 'Cara melatihnya di rumah',
        text: [
          'Kalau cinta mirip main musik, berarti ada latihannya. Ambil satu dari empat bahan tadi untuk satu minggu. Minggu mengenal, misalnya: setiap hari tanyakan satu hal yang belum kamu tahu. “Waktu kecil kamu paling takut apa?” “Kapan terakhir kali kamu merasa dihargai?”',
          'Minggu hormat bisa lebih susah. Tahan satu komentar soal caranya melipat baju atau menyetir, kalau memang tidak berbahaya. Lihat apa yang terjadi kalau dia dibiarkan melakukannya dengan caranya sendiri.',
          'Jangan dijadikan lomba atau catatan nilai. Tujuannya supaya kamu lebih sadar, bukan supaya bisa bilang “aku sudah, kamu belum”. Dan seperti latihan apa pun, akan ada hari yang fals.',
        ],
      },
      {
        title: 'Lalu perasaan tidak penting?',
        text: [
          'Penting. Tidak ada yang mau dicintai cuma sebagai tugas. Tapi perasaan naik turun, tergantung tidur cukup atau tidak. Kalau cinta hanya perasaan, ia ikut hilang setiap kali kamu kesal.',
          'Kalau cinta juga keterampilan, hari yang buruk jadi hari latihan. Kamu boleh sedang tidak berbunga-bunga, dan tetap membuatkan dia teh. Sering kali perasaannya menyusul.',
        ],
      },
    ],
    sources: [
      { text: 'EBSCO Research Starters. Fromm Publishes The Art of Loving.', url: 'https://www.ebsco.com/research-starters/literature-and-writing/fromm-publishes-art-loving' },
      { text: 'SuperSummary. Ringkasan The Art of Loving karya Erich Fromm (1956).', url: 'https://www.supersummary.com/the-art-of-loving/summary/' },
      { text: 'The Marginalian (2024). Erich Fromm tentang cinta dan rasa hormat.', url: 'https://www.themarginalian.org/2024/07/09/erich-fromm-love-respect/' },
      { text: 'Helm. Love. Stanford Encyclopedia of Philosophy (membahas Frankfurt dan Nozick).', url: 'https://plato.stanford.edu/entries/love/' },
      { text: 'Helm. Friendship. Stanford Encyclopedia of Philosophy (membahas Aristoteles, Nicomachean Ethics VIII).', url: 'https://plato.stanford.edu/entries/friendship/' },
    ],
  },
];

export const readingMinutes = (article: Article) =>
  Math.max(2, Math.round(article.sections.flatMap((s) => s.text).join(' ').split(/\s+/).length / 180));
