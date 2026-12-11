window.SMART_AIR_DATA = {
  readout: {
    mq135: {
      label: 'MQ-135',
      value: 22,
      display: '22 ppm',
      status: 'ok',
      statusLabel: 'Baik',
      series: [26, 25, 27, 24, 23, 22, 22],
      variants: ['22 ppm', '25 ppm', '19 ppm', '22 ppm']
    },
    mq7: {
      label: 'MQ-7 · CO',
      value: 3,
      display: '3 ppm',
      status: 'ok',
      statusLabel: 'Baik',
      series: [4, 4, 3, 4, 3, 3, 3],
      variants: ['3 ppm', '4 ppm', '2 ppm', '3 ppm']
    }
  },
  advantages: [
    'MQ-135 membaca polusi umum: asap, CO2, amonia, dan gas berbahaya',
    'MQ-7 fokus pada karbon monoksida dari pembakaran',
    'Arduino Nano mengolah kedua sinyal sensor secara langsung',
    'OLED 0.96 inci menampilkan angka tanpa membuka dashboard',
    'Breadboard 400 titik dan kabel jumper M-M serta M-F memudahkan perakitan tanpa solder'
  ],
  models: [
    {
      id: 'aq1',
      name: 'AQ-1 Home',
      room: 'Kamar, ruang keluarga',
      sensors: 'MQ-135, MQ-7',
      display: 'OLED 0.96 inci',
      connection: 'Arduino Nano',
      control: 'Arduino Nano',
      extra: 'Breadboard 400, jumper M-M & M-F',
      build: 'Standar dalam ruangan',
      bullets: [
        'MQ-135 untuk polusi umum, MQ-7 untuk CO',
        'OLED 0.96 inci untuk pembacaan langsung',
        'Breadboard 400 dan kabel jumper tanpa solder'
      ]
    },
    {
      id: 'aq2',
      name: 'AQ-2 Office',
      room: 'Kantor, kelas',
      sensors: 'MQ-135, MQ-7',
      display: 'OLED 0.96 inci + dashboard',
      connection: 'Arduino Nano',
      control: 'Arduino Nano',
      extra: 'Breadboard 400, jumper M-M & M-F',
      build: 'Standar dalam ruangan',
      bullets: [
        'Komponen sama dengan AQ-1',
        'Dashboard multi-ruangan',
        'Casing rapi untuk meja kerja'
      ]
    },
    {
      id: 'aq3',
      name: 'AQ-3 Industrial',
      room: 'Workshop, pabrik kecil',
      sensors: 'MQ-135, MQ-7',
      display: 'OLED 0.96 inci + dashboard',
      connection: 'Arduino Nano',
      control: 'Arduino Nano',
      extra: 'RS485 atau LoRa opsional',
      build: 'Casing tahan debu, backup baterai',
      bullets: [
        'Komponen sama dengan AQ-1 dan AQ-2',
        'Casing tahan debu dan backup baterai',
        'Opsi RS485 atau LoRa'
      ]
    }
  ],
  comparison: [
    { label: 'Ruangan', key: 'room' },
    { label: 'Sensor', key: 'sensors' },
    { label: 'Tampilan', key: 'display' },
    { label: 'Otak sistem', key: 'control' },
    { label: 'Rangkaian', key: 'extra' },
    { label: 'Koneksi', key: 'connection' },
    { label: 'Konstruksi dan daya', key: 'build' }
  ],
  flow: [
    { num: '01', title: 'Membaca', text: 'MQ-135 membaca polusi umum; MQ-7 membaca karbon monoksida.' },
    { num: '02', title: 'Memproses', text: 'Arduino Nano membersihkan pembacaan dan menyimpan riwayat.' },
    { num: '03', title: 'Menampilkan', text: 'OLED 0.96 inci menampilkan angka langsung di perangkat.' },
    { num: '04', title: 'Menilai', text: 'Ambang batas yang bisa diatur menentukan status tiap sensor.' },
    { num: '05', title: 'Bertindak', text: 'Notifikasi muncul saat batas terlewati.' }
  ],
  TREE: {
    id: 'root',
    label: 'Smart Air Monitoring System',
    detail: 'Tujuh komponen bekerja sama: dua sensor membaca udara, Arduino Nano mengolah data, OLED menampilkan hasil, dan breadboard beserta kabel jumper menyatukan rangkaian.',
    facts: [
      ['Input', 'Sinyal MQ-135 dan MQ-7'],
      ['Output', 'Angka di OLED, status, dan notifikasi']
    ],
    children: [
      {
        id: 'sensing',
        num: '01',
        label: 'Pembacaan sensor',
        detail: 'Dua sensor gas mengubah kondisi udara menjadi sinyal yang bisa dibaca Arduino Nano.',
        facts: [
          ['MQ-135', 'Asap, CO2, amonia, gas berbahaya'],
          ['MQ-7', 'Karbon monoksida secara spesifik']
        ],
        children: [
          { id: 'mq135', label: 'Sensor MQ-135', detail: 'Mendeteksi polusi udara umum seperti asap, CO2, amonia, dan gas berbahaya.' },
          { id: 'mq7', label: 'Sensor MQ-7', detail: 'Mendeteksi gas beracun karbon monoksida yang dihasilkan pembakaran.' },
          { id: 'signal', label: 'Sinyal analog ke Arduino', detail: 'Kedua sensor mengirim sinyal analog yang lalu diubah menjadi angka.' }
        ]
      },
      {
        id: 'processing',
        num: '02',
        label: 'Pemrosesan',
        detail: 'Arduino Nano menjadi otak sistem: membaca sinyal, membersihkan data, dan menyimpan riwayat.',
        facts: [
          ['Otak', 'Arduino Nano'],
          ['Disimpan', 'Riwayat dan catatan kalibrasi']
        ],
        children: [
          { id: 'nano', label: 'Arduino Nano', detail: 'Mengolah pembacaan kedua sensor dan menentukan status ruangan.' },
          { id: 'clean', label: 'Pembersihan data', detail: 'Pembacaan yang meloncat dibuang, lalu rata-rata pendek dihitung agar grafik stabil.' },
          { id: 'history', label: 'Penyimpanan riwayat', detail: 'Data disimpan lokal agar tetap bisa dibuka saat koneksi terputus.' }
        ]
      },
      {
        id: 'assembly',
        num: '03',
        label: 'Rangkaian',
        detail: 'Breadboard dan kabel jumper menghubungkan Arduino Nano, kedua sensor, dan OLED tanpa solder.',
        facts: [
          ['Papan', 'Breadboard 400 titik'],
          ['Kabel', 'Jumper M-M dan M-F']
        ],
        children: [
          { id: 'breadboard', label: 'Breadboard 400 titik', detail: 'Papan tancap tempat semua komponen dipasang tanpa solder.' },
          { id: 'mm', label: 'Kabel jumper M-M', detail: 'Menghubungkan antar-jalur pada breadboard.' },
          { id: 'mf', label: 'Kabel jumper M-F', detail: 'Menghubungkan sensor atau layar ke breadboard dan Arduino Nano.' }
        ]
      },
      {
        id: 'display',
        num: '04',
        label: 'Tampilan',
        detail: 'OLED 0.96 inci menampilkan angka kadar kualitas udara secara langsung.',
        facts: [
          ['Layar', 'OLED 0.96 inci'],
          ['Isi', 'Angka dan status']
        ],
        children: [
          { id: 'oled', label: 'OLED 0.96 inci', detail: 'Menampilkan angka dan status kualitas udara tanpa perlu membuka dashboard.' },
          { id: 'dashboard', label: 'Dashboard', detail: 'Menampilkan angka, status, dan kecenderungan garis waktu.' },
          { id: 'calibration', label: 'Catatan kalibrasi', detail: 'Penyesuaian sensor ikut diekspor bersama data pembacaan.' }
        ]
      },
      {
        id: 'action',
        num: '05',
        label: 'Keputusan dan aksi',
        detail: 'Arduino Nano membandingkan pembacaan dengan ambang batas, lalu meneruskan hasilnya ke OLED dan notifikasi.',
        facts: [
          ['Aturan', 'Ambang yang bisa diatur'],
          ['Aksi', 'Notifikasi ambang']
        ],
        children: [
          { id: 'threshold', label: 'Perbandingan ambang', detail: 'Tiap sensor punya batas baik, sedang, dan buruk.' },
          { id: 'notify', label: 'Notifikasi', detail: 'Pesan dikirim hanya saat status berubah, bukan pada setiap pembacaan.' },
          { id: 'zero', label: 'Tanpa komponen tambahan', detail: 'Tujuh komponen di atas sudah mencakup seluruh alur pembacaan hingga tampilan.' }
        ]
      }
    ]
  }
};
