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
  { name: 'Psikologi', text: 'Soal ribut, bosan, ragu, dan hal kecil yang bikin betah.' },
  { name: 'Biologi', text: 'Apa sih yang terjadi di badan pas kamu jatuh cinta?' },
  { name: 'Filsafat', text: 'Pertanyaan yang suka kepikiran malam-malam menjelang hari H.' },
];

export const ARTICLE_DATE = '2027-01-01';

export const ARTICLES: Article[] = [
  {
    slug: 'kenapa-pasangan-bertengkar-soal-yang-sama',
    topic: 'Psikologi',
    title: 'Kenapa Ributnya Soal Itu-Itu Lagi?',
    description: 'Handuk basah, telat balas chat, urusan mertua. Kenapa pasangan sering ribut soal yang sama, dan gimana caranya biar nggak capek sendiri.',
    short: 'Soalnya banyak ribut yang berulang itu akarnya beda sifat dan kebiasaan, jadi memang nggak bisa beres sekali ngobrol. Yang lebih ngaruh justru cara kalian ribut.',
    sections: [
      {
        title: 'Ada masalah yang memang nggak bakal kelar',
        text: [
          'Yang satu suka rumah rapi, yang satu santai. Yang satu mau berangkat dua jam lebih awal, yang satu baru mandi. Topiknya ganti-ganti, tapi rasanya kayak nonton episode yang sama.',
          'Julie dan John Gottman, suami istri yang sama-sama psikolog, sudah puluhan tahun meneliti rumah tangga. Kata mereka, sekitar 69% masalah pasangan itu awet, soalnya datang dari beda sifat atau beda gaya hidup [1]. Ini hitungan mereka sendiri ya, jadi anggap gambaran kasar aja.',
          'Kabar baiknya, masalah yang nongol lagi belum tentu tanda kamu salah pilih orang. Sama siapa pun, pasti ada bedanya.',
        ],
      },
      {
        title: 'Yang bikin bahaya itu caranya',
        text: [
          'Tahun 1980-an, Gottman dan Robert Levenson mengamati cara ngobrol 73 pasangan, terus dicek lagi kabarnya empat tahun kemudian. Pasangan yang obrolannya lebih banyak negatif, suka membela diri, keras kepala, dan menarik diri ternyata lebih berisiko pisah [2].',
          'Jadi ribut soal piring kotor itu biasa. Yang bikin capek kalau obrolan soal piring berubah jadi “kamu memang dari dulu begitu”.',
        ],
      },
      {
        title: 'Coba lihat dari kursi penonton',
        text: [
          'Ada satu cara yang gratis dan pernah diuji. Dalam penelitian ke 120 pasangan selama dua tahun, sebagian diminta menulis soal ribut mereka dari kacamata orang ketiga yang netral dan sayang sama dua-duanya. Total waktunya cuma 21 menit dalam setahun. Hasilnya, kualitas hubungan di kelompok ini berhenti turun, sementara yang lain turun terus [3].',
          'Kalau mau coba, tunggu kepala dingin dulu. Terus tanya ke diri sendiri: kalau ada teman yang sayang sama kami berdua, dia bakal lihat kejadian tadi kayak gimana, ya?',
        ],
      },
      {
        title: 'Kalimat buat dipakai pas mulai panas',
        text: [
          'Pas lagi emosi, susah banget cari kata yang enak. Jadi siapin dari sekarang. Kalau kamu mulai membela diri: “Oke, bagian itu memang salahku. Boleh aku jelasin sisanya?” Kalau kamu pengin kabur: “Aku butuh setengah jam, habis itu kita lanjut ya.” Sebut waktunya, biar dia tahu kamu bakal balik.',
          'Kalau dia yang lagi meledak, ulangi dulu yang kamu tangkap. “Jadi kamu kesal karena aku nggak ngabarin, gitu ya?” Kadang yang dia butuhkan cuma tahu kalau kamu dengerin.',
          'Habis itu, bikin kesepakatan kecil buat dicoba seminggu. Bukan “kamu harus lebih rapi”, tapi “handuk digantung dulu sebelum berangkat kerja”. Minggu depan tinggal dicek, jalan atau nggak.',
        ],
      },
      {
        title: 'Sebelum nikah, obrolin ini dulu',
        text: [
          'Pilih satu perbedaan yang paling sering muncul. Nggak usah cari siapa yang benar. Cukup tanya, “kenapa sih ini penting buat kamu?” Jawabannya sering soal rasa aman, kebiasaan di rumah dulu, atau takut nggak dianggap.',
          'Satu hal yang penting: semua ini buat ribut yang biasa. Kalau ada kekerasan, ancaman, atau kamu takut sama pasanganmu, itu bukan beda sifat. Cerita ke orang yang kamu percaya dan cari bantuan, ya.',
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
    title: 'Hubungan Mulai Ngebosenin, Wajar Nggak Sih?',
    description: 'Bosan sama hubungan bukan berarti cintanya habis. Ini alasan kenapa rasa bosan muncul, plus kegiatan simpel yang bisa dicoba berdua.',
    short: 'Wajar kok. Biasanya karena udah jarang ngalamin hal baru berdua. Nyobain sesuatu yang baru dan agak menantang bareng-bareng terbukti membantu, minimal buat jangka pendek.',
    sections: [
      {
        title: 'Dulu semuanya masih baru',
        text: [
          'Waktu baru dekat, hal kecil aja seru. Makanan favoritnya, cerita masa kecilnya, cara dia ketawa. Tiap ketemu, ada aja yang baru kamu tahu.',
          'Lama-lama kamu hafal. Dia bakal pesan apa, bakal cerita apa, bakal ketiduran di menit ke berapa pas nonton film. Nyaman sih, tapi kejutannya berkurang. Nah, di situ biasanya bosan masuk.',
        ],
      },
      {
        title: 'Percobaan tujuh menit',
        text: [
          'Arthur Aron dan timnya pernah ngetes ini. Sebagian pasangan dikasih tugas yang baru dan bikin semangat, kira-kira tujuh menit. Sebagian lagi dikasih tugas yang biasa aja. Habis itu, kelompok pertama menilai hubungannya lebih baik daripada kelompok kedua [1].',
          'Masih di penelitian yang sama, pasangan yang sering ngelakuin hal seru berdua juga cenderung lebih puas. Salah satu alasannya, mereka lebih jarang bosan [1].',
          'Ya, tujuh menit di lab jelas beda sama tujuh tahun nikah. Yang diukur juga cuma efek sesaat. Tapi masuk akal, dan gampang banget dicoba.',
        ],
      },
      {
        title: 'Nggak harus liburan mahal',
        text: [
          'Kuncinya di kata “baru”, bukan “mahal”. Masak resep yang belum pernah kalian coba. Naik bus ke arah yang belum pernah dituju. Ikut kelas nari walau sama-sama kaku. Main gim yang dua-duanya belum bisa.',
          'Kalau lagi nyiapin nikahan, bahannya malah banyak. Cicip katering, belajar langkah adat, atau milih lagu bisa jadi kencan, asal nggak semuanya dikerjain sambil panik.',
        ],
      },
      {
        title: 'Cara mulai yang nggak ribet',
        text: [
          'Masing-masing tulis lima hal yang pengin dicoba, jangan saling ngintip. Habis itu tukar. Biasanya ada satu yang sama, mulai dari situ. Kalau nggak ada, ambil satu dari daftarnya dan satu dari daftarmu, gantian tiap dua minggu.',
          'Pilih yang sedikit di luar kebiasaan, tapi jangan sampai ada yang tersiksa. Kalau dia takut ketinggian, jangan langsung diajak paralayang, dong.',
          'Obrolan juga bisa dibikin baru. Ganti “gimana kerjaan?” jadi “hari ini ada yang bikin kamu ketawa nggak?” atau “kalau tahun depan boleh libur sebulan, kamu mau ke mana?” Siap-siap kaget, ternyata masih ada jawaban yang belum pernah kamu dengar.',
        ],
      },
      {
        title: 'Bosan sama nggak bahagia itu beda',
        text: [
          'Bosan itu rasanya datar. Kalau yang kamu rasain sedih terus, nggak dihargai, atau malah lega pas dia pergi, mungkin yang kamu butuhkan bukan kegiatan baru, tapi ngobrol jujur. Kalau obrolannya mentok melulu, konselor pasangan bisa bantu.',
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
    title: 'Dia Bawa Kabar Baik, Kamu Jawab Apa?',
    description: 'Kita sering diajarin nemenin pasangan pas lagi susah. Padahal cara kamu menanggapi kabar baiknya juga ngaruh ke hubungan kalian.',
    short: 'Ada pas dia susah itu penting. Tapi ikut heboh pas dia bawa kabar baik juga nyambung sama hubungan yang lebih dekat dan lebih puas.',
    sections: [
      {
        title: '“Oh, bagus dong”',
        text: [
          'Bayangin dia pulang dengan muka cerah. “Presentasiku tadi dipuji bos!” Kamu lagi balas chat, terus jawab, “Oh, bagus dong,” tanpa nengok.',
          'Kalimatnya sih nggak salah. Tapi semangatnya langsung turun. Besok-besok, bisa jadi dia cerita ke teman kantornya aja.',
        ],
      },
      {
        title: 'Kata penelitian',
        text: [
          'Shelly Gable dan timnya pernah meneliti apa yang terjadi pas orang cerita kabar baik. Dari empat studi, ternyata cerita hal baik ke orang lain nyambung sama perasaan yang lebih positif di hari itu, di luar efek kabar baiknya sendiri. Manfaatnya makin besar kalau yang dengerin menanggapi dengan aktif dan mendukung [1].',
          'Di pasangan juga begitu. Yang biasanya ditanggapi dengan antusias merasa hubungannya lebih dekat dan lebih puas sehari-hari [1].',
          'Tapi ini baru hubungan, belum tentu sebab-akibat. Bisa juga pasangan yang udah bahagia memang lebih gampang heboh. Mungkin dua-duanya benar.',
        ],
      },
      {
        title: 'Empat macam tanggapan',
        text: [
          'Misalnya dia bilang, “aku keterima kerja!”',
          'Ikut heboh: “Serius? Ceritain dong, tadi mereka bilang apa?” Mendukung tapi datar: “Oh, selamat ya.” Ganti topik: “Eh, malam ini makan apa?” Bikin patah semangat: “Nanti pulangnya malam terus, dong?”',
          'Nanya soal jam pulang itu boleh, penting malah. Cuma nanti aja, habis dia puas senang dulu.',
        ],
      },
      {
        title: 'Kalau kabar baiknya bikin kamu kepikiran',
        text: [
          'Kadang kabar baiknya memang rumit. Dia naik jabatan, tapi harus pindah kota. Dia lolos beasiswa, tapi tanggal nikahnya jadi mundur. Kamu boleh kok senang dan cemas barengan.',
          'Coba bagi jadi dua obrolan. Yang pertama buat ngerayain: “Aku bangga sama kamu. Ceritain dari awal.” Yang kedua, malamnya atau besok: “Aku ikut senang, tapi aku juga kepikiran soal pindahnya. Kita bahas bareng ya.”',
          'Jadi dia nggak merasa mimpinya dipatahin, dan rasa khawatirmu tetap kebagian tempat. Kalau kamu lagi capek banget, bilang aja: “Aku mau dengar semuanya, tapi kasih aku sepuluh menit buat mandi dulu.” Itu jauh lebih enak daripada ngangguk sambil lihat HP.',
        ],
      },
      {
        title: 'Satu pertanyaan aja udah cukup',
        text: [
          'Nggak perlu pura-pura heboh kalau memang bukan orangnya. Taruh HP, lihat mukanya, terus tanya satu hal lagi. “Terus gimana?” udah cukup buat bilang kalau kabarnya penting buat kamu juga.',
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
    title: 'Ragu Sebelum Nikah: Wajar atau Pertanda?',
    description: 'Banyak lho yang ragu menjelang hari H. Kapan itu cuma gugup, kapan perlu diobrolin serius? Yuk, lihat bedanya.',
    short: 'Ragu itu umum, tapi jangan langsung dicuekin. Cari tahu dulu kamu ragunya soal acaranya, soal hidup barunya, atau soal orangnya.',
    sections: [
      {
        title: 'Kamu nggak sendirian',
        text: [
          'Undangan udah mau disebar, tapi jam dua pagi kamu masih melototin langit-langit. “Ini benar nggak, ya?”',
          'Peneliti dari UCLA pernah nanya ke 464 orang yang baru nikah, pernah ragu nggak sebelum hari H. Ternyata di dua dari tiga pasangan, minimal salah satunya pernah ragu [1]. Jadi kalau kamu ngerasain itu, temanmu banyak.',
        ],
      },
      {
        title: 'Umum, tapi jangan dicuekin',
        text: [
          'Empat tahun kemudian, para peneliti ngecek kabar mereka lagi. Angka cerainya lebih tinggi di perempuan yang dulu pernah ragu, bahkan setelah hal lain kayak orang tua yang cerai dan susahnya masa tunangan ikut dihitung. Di antara yang masih bareng, ragu dari pihak mana pun nyambung sama rasa puas yang lebih rendah [1].',
          'Ini soal kecenderungan ya, bukan ramalan. Banyak yang dulu ragu terus baik-baik aja. Penelitiannya juga di Amerika, jadi belum tentu persis sama di sini. Intinya, rasa ragu itu layak didengerin.',
        ],
      },
      {
        title: 'Ragunya soal apa, sih?',
        text: [
          'Coba tulis di kertas. Kalau isinya katering, biaya, tamu, atau takut salah ucap pas akad, kemungkinan besar kamu capek dan gugup aja.',
          'Kalau isinya pindah kota, tinggal sama mertua, atau urusan uang, itu bahan obrolan berdua. Lebih enak dibahas sekarang daripada nanti.',
          'Kalau isinya soal dia, misalnya cara dia marah, bohong yang berulang, atau kamu merasa harus jadi orang lain di dekatnya, nah, ini perlu perhatian lebih. Jangan ditutup pakai “nanti juga berubah”.',
        ],
      },
      {
        title: 'Lima hal yang sebaiknya udah dibahas',
        text: [
          'Rasa ragu sering muncul karena ada yang belum pernah diobrolin. Coba cek, lima ini udah belum? Uang, termasuk utang dan siapa yang ngatur. Tempat tinggal, dan seberapa dekat sama orang tua. Anak, mau atau nggak, dan kapan. Kerjaan, kalau suatu hari salah satu harus pindah atau berhenti. Terakhir, ibadah dan kebiasaan keluarga masing-masing.',
          'Jawabannya nggak harus sama semua. Yang perlu dilihat, gimana rasanya pas kalian beda pendapat. Kamu bisa ngomong terus terang nggak? Dia dengerin nggak?',
          'Cicil aja, satu topik buat satu kali makan malam. Kalau dibahas semua sekaligus, jadinya kayak sidang.',
        ],
      },
      {
        title: 'Cara ngomonginnya',
        text: [
          'Mulai dari perasaanmu, bukan tuduhan. “Aku kepikiran soal kita tinggal di mana, dan aku takut belum siap. Boleh kita bahas?” rasanya beda jauh sama “kamu sih nggak pernah mikir”.',
          'Konseling pranikah juga oke banget, bisa lewat psikolog, KUA, atau gereja. Nunda sebentar buat ngobrol jujur itu nggak memalukan. Tapi kalau ada kekerasan atau ancaman, utamakan keselamatanmu dulu dan minta bantuan orang yang kamu percaya.',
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
    title: 'Pesta Mahal Bikin Nikahnya Lebih Langgeng?',
    description: 'Ada yang pernah nanya ke lebih dari 3.000 orang soal biaya nikah dan awetnya pernikahan. Hasilnya lucu, tapi jangan ditelan mentah-mentah.',
    short: 'Nggak ada buktinya. Di satu penelitian Amerika, yang pestanya lebih mahal malah cenderung nikahnya lebih singkat. Tapi itu belum tentu gara-gara pestanya, ya.',
    sections: [
      {
        title: 'Apa yang diteliti?',
        text: [
          'Dua ekonom, Andrew Francis-Tan dan Hugo Mialon, nanya ke lebih dari 3.000 orang di Amerika yang pernah nikah. Berapa harga cincinnya, berapa biaya pestanya, berapa tamunya, sampai bulan madunya. Terus semuanya dibandingin sama lamanya pernikahan [1].',
          'Secara umum, makin besar uang buat cincin dan pesta, makin pendek umur pernikahannya [1]. Menurut liputan PBS, pasangan yang habis lebih dari 20.000 dolar punya kemungkinan cerai sekitar 3,5 kali dibanding yang habis 5.000 sampai 10.000 dolar [2].',
        ],
      },
      {
        title: 'Eits, jangan langsung batalin gedung',
        text: [
          'Penelitian ini nggak membuktikan kalau pesta mahal itu merusak pernikahan. Bisa aja ada hal lain di baliknya. Salah satu dugaan penelitinya: utang habis pesta yang bikin rumah tangga tegang [2].',
          'Datanya juga dari Amerika. Di sini, pesta sering dibiayai keluarga besar dan jadi urusan banyak orang. Jadi angkanya nggak bisa asal dipindah ke rupiah.',
        ],
      },
      {
        title: 'Yang justru nyambung sama langgeng',
        text: [
          'Nah, bagian ini yang jarang dibahas. Di penelitian yang sama, tamu yang banyak dan adanya bulan madu, berapa pun biayanya, nyambung sama pernikahan yang lebih awet [2][3].',
          'Kenapa? Belum ada yang tahu pasti. Mungkin karena mereka punya banyak orang yang mendukung, dan nyempetin waktu buat berdua.',
        ],
      },
      {
        title: 'Cara bagi anggaran berdua',
        text: [
          'Mulai dari uang yang beneran ada, bukan dari harga paket gedung. Sisihin dulu buat dana darurat dan biaya hidup beberapa bulan habis nikah. Sisanya baru buat pesta.',
          'Terus masing-masing pilih tiga hal yang paling penting. Mungkin kamu pengin makanannya enak, dia pengin fotonya bagus. Enam hal itu dapat jatah duluan. Dekorasi tambahan, suvenir, atau mobil pengantin ikut sisa uangnya aja.',
          'Hitung tamunya jujur-jujuran, soalnya katering biasanya ngikutin jumlah orang. Konfirmasi kehadiran dari awal ngebantu banget di sini. Terakhir, simpan sedikit buat hal yang nggak terduga, dan sepakati siapa yang boleh bilang “cukup” kalau belanjanya mulai melebar.',
        ],
      },
      {
        title: 'Buat kalian yang lagi ngitung',
        text: [
          'Tentuin dulu angka yang nggak bikin kalian ngutang demi gengsi. Terus saling tanya, “bagian mana yang paling pengin kita ingat?” Uangnya taruh di situ. Sisanya sederhana juga nggak apa-apa.',
          'Kalau mau dicatat, di JanjiKita ada planner acara buat anggaran dan daftar tugas. Jadi kalian lihat angka yang sama.',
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
    description: 'Kepikiran dia terus pas lagi kerja? Ini yang lagi terjadi di otakmu, dari dopamin sampai serotonin, tanpa bahasa yang bikin pusing.',
    short: 'Pas jatuh cinta, bagian otak yang ngurusin rasa pengin dan hadiah ikut nyala. Dia jadi terasa kayak sesuatu yang harus dikejar, makanya pikiranmu balik ke situ terus.',
    sections: [
      {
        title: 'Otakmu lagi ngejar hadiah',
        text: [
          'Baru buka laptop, udah cek HP. Belum ada pesan. Lima menit kemudian, cek lagi. Kalau kamu lagi di fase ini, otakmu memang lagi sibuk.',
          'Pernah ada penelitian yang masukin 17 orang yang lagi jatuh cinta ke alat pemindai otak sambil lihat foto pacarnya. Yang nyala antara lain bagian otak yang kaya dopamin, yaitu bagian yang ngurusin hadiah dan motivasi [1].',
          'Dugaan penelitinya, cinta romantis itu berkembang dari dorongan buat ngejar pasangan yang kita pilih [1]. Jadi bukan cuma satu jenis emosi. Masuk akal, kan? Orang jatuh cinta bisa senang, cemas, dan cemburu dalam satu sore.',
        ],
      },
      {
        title: 'Kenapa kepikiran terus',
        text: [
          'Peneliti di Italia pernah bandingin darah 20 orang yang baru jatuh cinta, 20 orang dengan gangguan obsesif-kompulsif, dan 20 orang lain buat pembanding. Di dua kelompok pertama, penanda yang nyambung ke serotonin sama-sama lebih rendah [2].',
          'Jangan dibaca “cinta itu penyakit”, ya. Pesertanya sedikit, dan yang diukur sel darah, bukan otaknya langsung. Tapi lumayan jadi petunjuk kenapa si dia bisa nongol di kepala berkali-kali tanpa diundang.',
        ],
      },
      {
        title: 'Nanti rasanya bakal hilang?',
        text: [
          'Deg-degannya biasanya mereda, dan syukurlah. Repot juga kalau bertahun-tahun nggak bisa kerja.',
          'Tapi mereda bukan berarti habis. Peneliti pernah memindai otak 17 orang yang rata-rata udah nikah 21 tahun dan ngaku masih cinta banget. Bagian hadiahnya tetap nyala pas lihat foto pasangan. Bedanya, bagian yang ngurusin rasa lekat ikut nyala [3]. Mereka memang dipilih karena masih cinta banget, jadi artinya “bisa”, bukan “semua orang pasti begitu”.',
        ],
      },
      {
        title: 'Kalau udah mulai ganggu',
        text: [
          'Coba dijadwal. Balas chat pas istirahat makan siang dan habis pulang, terus matiin notifikasi di antaranya. Kasih tahu dia juga, biar dia nggak nunggu sambil nebak-nebak.',
          'Kalau dia nongol di kepala pas kamu kerja, tulis aja sebaris di kertas, misalnya “nanti cerita soal kucing tadi”. Habis ditulis, biasanya lebih gampang balik kerja.',
          'Jaga juga hal yang udah kamu punya sebelum ada dia: tidur, teman, olahraga, hobi. Kalau sampai nggak bisa makan, nggak bisa tidur, atau cemas berminggu-minggu, coba obrolin sama psikolog atau dokter, ya.',
        ],
      },
      {
        title: 'Jadi, harus gimana?',
        text: [
          'Nikmatin aja, tapi tunda dulu keputusan besar selagi masih melayang. Kalau harus fokus, taruh HP di ruangan lain. Dan kalau dia belum balas, kemungkinan besar dia lagi kerja, kok.',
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
    title: 'Kenapa Digandeng Dia Bikin Tenang?',
    description: 'Tangan dingin sebelum akad, terus digandeng dan langsung agak lega. Ternyata ini pernah diuji pakai pemindai otak, lho.',
    short: 'Di beberapa penelitian, otak lebih tenang menghadapi ancaman pas tangan kita digenggam orang dekat. Hasilnya nggak selalu sama, tapi lumayan sering kelihatan.',
    sections: [
      {
        title: 'Percobaan pakai setrum kecil',
        text: [
          'James Coan dan timnya ngajak 16 perempuan yang udah nikah masuk ke pemindai otak. Mereka dikasih tahu kalau bakal ada kemungkinan disetrum ringan. Kadang sambil genggam tangan suami, kadang tangan orang asing, kadang nggak genggam siapa-siapa [1].',
          'Pas digenggam suami, bagian otak yang bereaksi ke ancaman jadi lebih tenang. Digenggam orang asing ada pengaruhnya juga, tapi lebih kecil. Dan makin baik pernikahannya, makin terasa efek tenangnya [1].',
        ],
      },
      {
        title: 'Harus suami atau istri?',
        text: [
          'Ternyata nggak. Penelitian lanjutannya, kali ini ke 110 orang, nemuin hal serupa di pasangan nikah, pacar, yang tinggal bareng, sampai sahabat. Statusnya nggak ngaruh, yang penting orangnya dekat. Malah kali ini tangan orang asing nggak ada efeknya [2].',
          'Jadi kalau sahabatmu genggam tanganmu di ruang rias, itu juga berarti banget.',
        ],
      },
      {
        title: 'Ilmunya belum kelar',
        text: [
          'Di penelitian lain ke 60 orang yang udah nikah, efek ini malah nggak muncul di salah satu kelompok. Penelitinya sendiri sampai kaget [3]. Di dunia penelitian, itu biasa. Artinya, genggaman tangan bukan tombol ajaib, dan cara kerjanya di badan masih dicari.',
          'Oksitosin sering disebut-sebut sebagai jawabannya. Padahal sebagian besar yang kita tahu soal hormon ini dan ikatan pasangan datangnya dari penelitian ke hewan pengerat [4]. Jadi jangan buru-buru disamain sama manusia.',
        ],
      },
      {
        title: 'Cara tenang tiap orang beda',
        text: [
          'Ada yang langsung lega begitu dipeluk. Ada juga yang kalau panik malah pengin sendiri dulu. Dua-duanya wajar. Jadi mending tanya pas lagi santai: “Kalau kamu lagi cemas, maunya dipegang, ditemenin diam, atau ditinggal sebentar?”',
          'Jawabannya bisa jadi kode kecil berdua. Misalnya, remas tangan dua kali artinya “aku deg-degan”, dibalas dua kali artinya “aku di sini”. Kepakai banget pas kalian duduk di pelaminan dan nggak bisa ngobrol.',
          'Di luar hari besar, genggaman juga pas buat momen biasa: nunggu hasil dokter, naik pesawat, atau sebelum nelepon orang tua soal kabar yang berat.',
        ],
      },
      {
        title: 'Buat hari H nanti',
        text: [
          'Sebelum acara mulai, minta waktu semenit berdua, tanpa fotografer dan keluarga. Kalau adat atau agamamu belum bolehin sentuhan sebelum akad, minta ibu, ayah, atau sahabat yang genggam tanganmu. Di penelitian tadi, yang penting kan rasa dekatnya.',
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
    title: 'Masa Sih Nikah Bikin Lebih Sehat?',
    description: 'Katanya orang nikah lebih sehat dan panjang umur. Ternyata yang lebih ngaruh itu kualitas hubungannya, dan efeknya juga nggak segede itu.',
    short: 'Bukan status nikahnya yang perlu dikejar. Hubungan yang baik memang nyambung sama badan yang lebih sehat, tapi kecil aja dan bukan jaminan.',
    sections: [
      {
        title: 'Yang dihitung itu kualitasnya',
        text: [
          'Theodore Robles dan timnya ngumpulin 126 penelitian, totalnya lebih dari 72.000 orang. Hasilnya, pernikahan yang lebih berkualitas nyambung sama badan yang lebih sehat, termasuk risiko meninggal yang lebih rendah [1].',
          'Tapi kaitannya kecil, kurang lebih setara sama kaitan antara kebiasaan sehat kayak pola makan dan kesehatan. Penelitinya juga ngingetin, data begini belum cukup buat mastiin mana sebab mana akibat [1]. Bisa aja orang yang sehat memang lebih gampang punya hubungan yang baik.',
        ],
      },
      {
        title: 'Habis ribut, luka sembuhnya lebih lama',
        text: [
          'Ada satu penelitian yang susah dilupain. 42 pasangan suami istri dibikinin luka lepuh kecil di kulitnya. Di satu kunjungan, mereka diajak ngobrol yang saling mendukung. Di kunjungan lain, mereka bahas hal yang sering diributin.',
          'Habis ngobrolin yang bikin ribut, lukanya sembuh lebih lambat [2]. Kayaknya badan ikut dengerin nada bicara kita.',
        ],
      },
      {
        title: 'Bukan cuma soal pasangan',
        text: [
          'Ada juga yang ngumpulin 148 penelitian dengan lebih dari 300.000 orang. Ternyata yang hubungan sosialnya kuat punya peluang bertahan hidup 50% lebih besar selama masa penelitian [3]. Hubungan sosial di sini luas: keluarga, teman, tetangga, komunitas.',
          'Jadi nikah bukan satu-satunya jalan. Yang belum atau nggak nikah juga nggak otomatis rugi. Dan habis nikah pun, teman-teman lama tetap perlu dijaga.',
        ],
      },
      {
        title: 'Kebiasaan kecil yang boleh dicoba',
        text: [
          'Ini saran sehari-hari dari kami ya, bukan resep dari penelitian tadi. Tidur di jam yang mirip, biar sempat ngobrol sebelum lampu mati. Jalan kaki berdua habis makan malam, walau cuma keliling kompleks. Saling ngingetin periksa kesehatan, tanpa nada ngomel.',
          'Kalau ribut, usahain ada tanda selesainya. Bisa pelukan, bisa “kita lanjut besok ya, aku tetap sayang”. Masalahnya boleh belum beres, tapi kalian nggak tidur sambil musuhan.',
          'Terus, sisain satu malam dalam sebulan buat teman masing-masing. Pasangan nggak harus jadi satu-satunya tempat cerita. Berat juga kalau semuanya ditanggung satu orang.',
        ],
      },
      {
        title: 'Jadi, intinya?',
        text: [
          'Jangan bertahan di hubungan yang nyakitin dengan alasan nikah itu sehat. Yang nyambung sama kesehatan itu hubungan yang baik.',
          'Dan kalau malam ini ada yang mau diributin, coba tanya dulu, “ini harus sekarang, atau kita makan dulu?” Oh iya, tulisan ini bukan nasihat medis. Kalau ada keluhan di badan, tetap ke dokter, ya.',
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
    title: 'Kenapa Nikah Harus Pakai Janji?',
    description: 'Udah saling cinta, buat apa lagi janji di depan banyak orang? Filsuf Hannah Arendt punya jawaban yang pas banget soal janji dan memaafkan.',
    short: 'Karena nggak ada yang tahu nanti bakal gimana. Janji nggak bikin masa depan jadi pasti, tapi ngasih kalian pegangan pas keadaannya berubah.',
    sections: [
      {
        title: 'Masa depan nggak bisa ditebak',
        text: [
          'Pas kamu bilang “aku mau”, kamu belum tahu nanti tinggal di mana, kerja apa, sakit atau sehat. Kamu bahkan belum tahu bakal jadi orang kayak apa sepuluh tahun lagi. Dia juga.',
          'Kalau dipikir-pikir, nikah itu nekat, ya. Nah, justru di situ gunanya janji.',
        ],
      },
      {
        title: 'Pulau kecil di tengah laut',
        text: [
          'Hannah Arendt, filsuf abad ke-20, bilang ada dua hal yang bikin hidup manusia susah. Akibat dari yang kita lakukan nggak bisa ditebak, dan yang udah terjadi nggak bisa ditarik lagi. Menurutnya, obatnya juga dua: janji buat ngadepin masa depan, maaf buat ngadepin masa lalu [1].',
          'Dia menggambarkan janji kayak pulau-pulau kepastian di tengah lautan yang nggak pasti [1]. Lautnya tetap luas, kadang berombak. Tapi ada tempat berpijak, karena kalian udah sepakat bakal ada di sana.',
          'Sebenarnya Arendt lagi ngomongin politik, bukan rumah tangga. Bawa-bawa ke pernikahan itu tafsiran kami. Tapi kok ya pas.',
        ],
      },
      {
        title: 'Kenapa harus ada yang dengar',
        text: [
          'Masih kata Arendt, nggak ada orang yang bisa terikat sama janji yang dibuat cuma buat dirinya sendiri. Janji, juga maaf, butuh orang lain [1].',
          'Mungkin itu sebabnya hampir semua cara nikah ada saksinya. Ijab kabul ada saksi, pemberkatan ada jemaat, upacara adat ada keluarga. Jadi tamu yang datang itu bukan cuma numpang makan. Mereka ikut dengar.',
        ],
      },
      {
        title: 'Janji perlu ditemenin maaf',
        text: [
          'Sebagus apa pun janjinya, suatu hari pasti ada yang kepeleset. Lupa, capek, salah ngomong. Kalau modalnya cuma janji, satu kesalahan rasanya kayak semuanya gagal. Maaf ngasih kesempatan buat mulai lagi.',
          'Tapi memaafkan bukan berarti membiarkan diri disakiti terus, ya. Maaf itu buka jalan, yang janji tetap harus jalan.',
        ],
      },
      {
        title: 'Kalau orangnya berubah, janjinya gimana?',
        text: [
          'Ini pertanyaan yang susah. Orang yang kamu nikahi di umur 27 nggak akan persis sama di umur 45. Kamu juga nggak. Jadi sebenarnya kamu janji ke siapa?',
          'Coba lihat begini: kamu nggak janji kalau kalian bakal sama terus. Kamu janji mau terus kenalan lagi. Pas dia ganti kerjaan, kehilangan orang tua, atau tiba-tiba suka berkebun, kamu ikut belajar kenal dia yang baru.',
          'Makanya janji nggak selesai di hari nikahan. Dia lebih mirip tanaman di teras. Kalau nggak pernah ditengok, layunya pelan-pelan, dan nggak ada yang merasa salah.',
        ],
      },
      {
        title: 'Coba tulis janji kalian',
        text: [
          'Di luar janji resmi, tulis satu janji kecil yang bisa ditepati minggu depan. Misalnya, “aku bakal bilang kalau lagi kesal, bukan diam.” Janji kecil yang ditepati lebih terasa daripada janji besar yang cuma diingat pas anniversary.',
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
    title: 'Cinta Itu Perasaan atau Bisa Dilatih?',
    description: 'Erich Fromm bilang cinta itu perlu dilatih, kayak main musik. Filsuf lain punya jawaban yang beda. Ini versi gampangnya.',
    short: 'Mulainya memang dari perasaan. Tapi kata beberapa filsuf, cinta awet karena ada rasa peduli yang terus dijalanin, dan itu bisa dilatih.',
    sections: [
      {
        title: 'Jatuh cinta itu kejadian, mencintai itu kegiatan',
        text: [
          'Kita bilangnya “jatuh” cinta, kayak kepeleset aja. Nggak perlu usaha. Terus pas rasanya berkurang, kita bingung, soalnya dari awal nggak merasa pernah ngapa-ngapain.',
          'Erich Fromm bahas ini di buku The Art of Loving yang terbit tahun 1956. Kata dia, cinta itu seni. Sama kayak main musik, perlu dipelajari dan dilatih, bukan cuma ditungguin [1][2].',
        ],
      },
      {
        title: 'Empat bahan dari Fromm',
        text: [
          'Menurut Fromm, ada empat hal yang selalu ada dalam cinta: peduli, tanggung jawab, hormat, dan mengenal [2][3].',
          'Sehari-hari bentuknya sederhana. Peduli itu ingat dia belum makan. Tanggung jawab itu ada pas dia butuh. Hormat itu ngebiarin dia jadi dirinya sendiri, bukan versi yang kamu mau. Mengenal itu masih nanya, walau udah merasa hafal.',
          'Keempatnya saling butuh. Peduli tanpa hormat, misalnya, gampang banget berubah jadi ngatur.',
        ],
      },
      {
        title: 'Kata filsuf lain',
        text: [
          'Harry Frankfurt mirip-mirip. Buat dia, inti cinta bukan perasaan dan bukan juga pendapat, tapi kehendak: kita terdorong buat peduli sama kebaikan orang itu, demi dia sendiri [4].',
          'Ada juga yang melihat cinta sebagai dua orang yang jadi “kita”. Robert Nozick salah satunya [4]. Keputusanmu bukan lagi cuma urusanmu, dan kabar buruknya terasa jadi kabar burukmu juga.',
          'Jauh sebelum mereka, Aristoteles bagi pertemanan jadi tiga: karena seru, karena berguna, dan karena menghargai kebaikan orangnya. Yang ketiga yang paling utuh [5]. Enak nih buat bahan obrolan: kalau serunya lagi hilang dan gunanya lagi sedikit, apa yang masih kita hargai dari satu sama lain?',
        ],
      },
      {
        title: 'Cara latihan di rumah',
        text: [
          'Kalau cinta mirip main musik, berarti ada latihannya. Ambil satu dari empat bahan tadi buat satu minggu. Minggu mengenal, misalnya: tiap hari tanya satu hal yang belum kamu tahu. “Waktu kecil kamu paling takut apa?” “Kapan terakhir kali kamu merasa dihargai?”',
          'Minggu hormat bisa lebih susah. Tahan satu komentar soal cara dia lipat baju atau nyetir, selama nggak bahaya. Lihat deh apa yang terjadi kalau dia dibiarin pakai caranya sendiri.',
          'Jangan dijadiin lomba atau catatan nilai, ya. Tujuannya biar kamu lebih sadar, bukan biar bisa bilang “aku udah, kamu belum”. Dan kayak latihan apa pun, pasti ada hari yang fals.',
        ],
      },
      {
        title: 'Terus, perasaan nggak penting dong?',
        text: [
          'Penting. Nggak ada yang mau dicintai cuma karena tugas. Tapi perasaan kan naik turun, tergantung tidurnya cukup atau nggak. Kalau cinta cuma perasaan, dia ikut hilang tiap kali kamu kesal.',
          'Kalau cinta juga bisa dilatih, hari yang jelek jadi hari latihan. Kamu boleh lagi nggak berbunga-bunga, tapi tetap bikinin dia teh. Sering kali, perasaannya nyusul.',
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
