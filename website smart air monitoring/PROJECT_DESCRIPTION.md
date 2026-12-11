# AeroGarden: Smart Diorama Air Quality Monitor

## Deskripsi Singkat Proyek
AeroGarden adalah alat pemantau kualitas udara, suhu, dan kelembapan ruangan berbasis Arduino Nano yang dikemas dalam bentuk miniatur taman (diorama) akrilik. Data sensor ditampilkan secara langsung di layar OLED, dilengkapi lampu indikator LED hijau dan merah sebagai penanda status kualitas udara.

Project ini juga mencakup **website dokumentasi interaktif** (4 halaman HTML + CSS + Vanilla JS) yang memvisualisasikan data sensor, alur sistem, dan struktur perangkat tanpa memerlukan hardware fisik.

---

## Latar Belakang
Polusi udara dalam ruangan (seperti asap dan gas karbon monoksida) serta suhu yang tidak nyaman sering tidak disadari dan dapat mengganggu konsentrasi maupun kesehatan. Alat pemantau udara pada umumnya berbentuk kotak kaku, sehingga proyek ini menggabungkan teknologi sensor udara dengan dekorasi miniatur taman agar fungsional sekaligus estetik diletakkan di meja belajar.

---

## Inovasi Proyek

### Hardware
1. **Desain Diorama Estetik** — Menyembunyikan rangkaian kabel dengan dekorasi rumput sintetis dan pohon plastik mini di dalam wadah akrilik berventilasi.
2. **Indikator Visual Ganda** — Menampilkan angka detail di layar OLED sekaligus peringatan cepat dari jarak jauh melalui lampu LED Hijau (udara bersih) dan LED Merah (udara tercemar).
3. **Ruang Mesin Modular** — Menempatkan Arduino Nano dan breadboard dalam kotak pelindung kardus terpisah di sisi luar kotak akrilik untuk memudahkan perawatan.
4. **Empat Parameter Sekaligus** — Suhu, kelembapan, polusi umum (MQ-135), dan karbon monoksida (MQ-7) dibaca dan ditampilkan bersamaan.
5. **Rakit Tanpa Solder** — Breadboard dan kabel jumper menyatukan semua komponen, cukup dicolok dan dirapikan.

### Website Dokumentasi
1. **Simulator Udara Interaktif (Beranda)** — 4 metrik real-time (suhu, kelembapan, MQ-135, MQ-7), grafik 14 sampel, 4 skenario ruangan (Bersih/Ramai/Kompor/Asap), slider ambang 150–700 ppm, LED virtual, log sistem.
2. **Simulasi Ruangan 3D** — Halaman terpisah dengan visualisasi 3D ruangan, perangkat AeroGarden, dan partikel udara bergerak per skenario.
3. **Diagram Teknis 5 Tahap Interaktif** — Panel tab 5 tahap (Pemanasan → Menilai), jalur sinyal visual, navigasi prev/next, detail per tahap.
4. **Peta Koneksi Pin & Spesifikasi (Tabel)** — Tabel pin Arduino Nano (8 baris) dan tabel spesifikasi ringkas (11 baris).
5. **Tiga Area Diorama Visual** — Area 1: Taman, Area 2: Dinding Tampilan (OLED+LED), Area 3: Ruang Mesin (Kardus+Nano+Breadboard).
6. **Pencarian Cepat (Ctrl+K)** — Command palette search halaman/aksi di seluruh halaman.
7. **Aksesibilitas Penuh** — Skip link, ARIA labels, focus visible, reduced motion, kontras WCAG AA.

---

## Alat dan Bahan

### Elektronik
| Komponen | Jumlah | Keterangan |
|----------|--------|------------|
| Arduino Nano + kabel USB | 1 | Mikrokontroler utama |
| Breadboard | 1 | Papan tancap tanpa solder |
| Layar OLED 0.96 inci I2C | 1 | Tampilan 4 parameter |
| Sensor DHT22 | 1 | Suhu & kelembapan |
| Sensor MQ-135 | 1 | Polusi umum (asap, NH₃, CO₂) |
| Sensor MQ-7 | 1 | Karbon monoksida (CO) |
| LED Hijau | 1 | Indikator udara bersih |
| LED Merah | 1 | Indikator udara tercemar |
| Resistor 220 Ω | 2 | Batas arus LED |
| Kabel Jumper | Secukupnya | Sambungan antar komponen |

### Casing & Dekorasi
- Lembaran akrilik bening (dinding berventilasi)
- Kardus tebal (alas & ruang mesin)
- Selotip / lis hitam (rapikan tepi)
- Rumput sintetis mini (alas diorama)
- Pohon plastik miniatur (penutup kabel)
- Kerikil hias (dekorasi tambahan)

### Alat & Software
- Laptop + Arduino IDE (tulis & upload program)
- Lem tembak (rakit casing & dekorasi)
- Gunting & cutter (potong akrilik, kardus, rumput)

---

## Fungsi Komponen

| Komponen | Fungsi | Hasil yang Terlihat |
|----------|--------|---------------------|
| Arduino Nano | Mikrokontroler: proses data sensor, kontrol OLED & LED | Seluruh sistem berjalan otomatis |
| DHT22 | Ukur suhu (°C) & kelembapan (%) | Angka suhu & kelembapan di OLED |
| MQ-135 | Deteksi polusi umum (asap, amonia, CO₂) | Angka polusi & pemicu LED indikator |
| MQ-7 | Deteksi kadar CO | Angka CO di OLED |
| OLED 0.96″ I2C | Tampilkan 4 parameter real-time | Empat angka tanpa buka laptop |
| LED Hijau (D4 + 220Ω) | Nyala jika MQ-135 < 400 | Penanda udara bersih |
| LED Merah (D5 + 220Ω) | Nyala jika MQ-135 ≥ 400 | Penanda udara tercemar |
| Breadboard + Jumper | Hubungkan semua komponen tanpa solder | Rangkaian mudah diubah & diperiksa |

---

## Cara Pembuatan

1. **Rakit Rangkaian** — Hubungkan Arduino Nano ke breadboard, lalu sambungkan:
   - OLED: SDA→A4, SCL→A5 (+5V, GND)
   - DHT22: Data→D2 (+5V, GND)
   - MQ-135: OUT→A0 (+5V, GND)
   - MQ-7: OUT→A1 (+5V, GND)
   - LED Hijau: Anoda→D4→220Ω→GND
   - LED Merah: Anoda→D5→220Ω→GND
   - Jalur 5V & GND ke breadboard

2. **Tulis & Unggah Program** — Tulis kode pembacaan sensor & logika LED di Arduino IDE. Program memulai pemanasan sensor ~3 detik. Upload ke Arduino Nano via USB.

3. **Merakit Diorama** — Buat alas kardus tebal, rakit dinding akrilik berventilasi, tempel OLED & LED di dinding depan, pasang sensor di dinding samping. Tutupi dasar dengan rumput sintetis, kerikil, pohon mini (sembunyikan kabel).

4. **Menata Ruang Mesin** — Buat kotak kardus kecil di sisi luar kotak akrilik untuk melindungi Arduino Nano & breadboard. Rapikan tepi dengan lis hitam, biarkan kabel USB keluar untuk daya.

5. **Uji & Sesuaikan** — Nyalakan, tunggu pemanasan ~3 detik, periksa pembacaan tiap 2 detik. Pastikan OLED menampilkan 4 angka & LED berganti sesuai ambang 400 pada MQ-135.

---

## Cara Kerja Proyek (5 Tahap)

| Tahap | Aksi | Detail |
|-------|------|--------|
| 01 | **Pemanasan** | MQ-135 & MQ-7 pemanasan awal ~3 detik |
| 02 | **Membaca** | Tiap 2 detik: baca suhu, kelembapan, MQ-135, MQ-7 |
| 03 | **Memproses** | Arduino Nano olah sinyal jadi angka & status |
| 04 | **Menampilkan** | OLED 0.96″ tampilkan 4 angka terbaru |
| 05 | **Menilai** | Bandingkan MQ-135 dgn ambang 400 → LED Hijau (<400) atau Merah (≥400) |

Siklus 02–05 berulang setiap 2 detik.

---

## Peta Koneksi Pin Arduino Nano

| Komponen | Pin Arduino Nano | Keterangan |
|----------|------------------|------------|
| OLED 0.96″ | SDA→A4, SCL→A5 | I2C + 5V, GND |
| DHT22 | Data→D2 | +5V, GND |
| MQ-135 | OUT→A0 | Analog + 5V, GND |
| MQ-7 | OUT→A1 | Analog + 5V, GND |
| LED Hijau | Anoda→D4→220Ω→GND | Indikator bersih |
| LED Merah | Anoda→D5→220Ω→GND | Indikator tercemar |
| Daya Sensor & LED | 5V & GND | Dari Arduino ke breadboard |

---

## Spesifikasi Ringkas

| Bagian | Isi |
|--------|-----|
| Mikrokontroler | Arduino Nano + kabel USB |
| Sensor Udara | MQ-135 (polusi umum), MQ-7 (CO) |
| Sensor Suhu & Kelembapan | DHT22 |
| Tampilan | OLED 0.96″ I2C, 4 angka sekaligus |
| Indikator | LED Hijau (D4), LED Merah (D5), 220Ω |
| Rangkaian | Breadboard + Jumper (tanpa solder) |
| Wadah | Akrilik bening berventilasi + Kardus (ruang mesin) |
| Dekorasi | Rumput sintetis, Pohon mini, Kerikil hias |
| Ambang MQ-135 | 400 (di bawah → Hijau, 400+ → Merah) |
| Interval Pembacaan | Pemanasan 3 detik, lalu tiap 2 detik |

---

## Website Dokumentasi (Project Ini)

### Struktur Halaman (5 File HTML)

| File | Peran | Fitur Utama |
|------|-------|-------------|
| `index.html` | Beranda | Simulator 4 sensor real-time, grafik 14 titik, 4 skenario, alur 5 tahap, ringkasan 3 area |
| `produk.html` | Diorama | Visual 3 area, tabel pin (8 baris), tabel spesifikasi (11 baris) |
| `cara-kerja.html` | Cara Kerja | Diagram 5 tahap interaktif (tab + panel), jalur sinyal visual, navigasi prev/next |
| `dokumentasi.html` | Dokumentasi | Deskripsi, latar belakang, inovasi, alat bahan (filter kategori), fungsi komponen, cara pembuatan, cara kerja, peta berkas |
| `new 3d simulation.html` | Simulasi 3D | Ruangan 3D + perangkat + partikel udara per skenario |

### Aset Pendukung
- `css/nova.css` — Design system: custom properties, grid/flex, clamp(), dark/light mode, motion-safe
- `js/nova.js` — Interaksi global: simulator, tab, panduan, command palette (Ctrl+K), toast
- `js/atmosphere.js` — Engine simulasi ruangan 3D (partikel, skenario, kamera)
- `js/diagram.js` — Logika diagram 5 tahap (tab, detail, navigasi)
- `js/data.js` — Data skenario & konstanta simulator
- `assets/favicon.svg` — Ikon AG

### Fitur Website Kunci
- **Simulator Real-time** — 4 metrik, grafik SVG, slider ambang 150–700, LED virtual, log live
- **Diagram Interaktif** — 5 tahap tab-panel, jalur sinyal, detail kontekstual
- **Command Palette (Ctrl+K)** — Cari halaman/aksi instan
- **Responsif Mobile–Desktop** — CSS clamp(), grid auto-fit, touch-friendly
- **Aksesibilitas** — Skip link, ARIA, focus-visible, prefers-reduced-motion, kontras AA
- **Tanpa Build Step** — Static files, deploy langsung ke GitHub Pages / Netlify / Vercel

### Teknologi Website
- HTML5 semantik, CSS3 (custom properties, container queries ready), Vanilla ES6+ modular
- Font: Fraunces (display), Source Sans 3 (UI), IBM Plex Mono (data/metrik)
- Zero dependencies, zero framework, zero bundler

---

## Tiga Area Diorama (Visual Website)

| Area | Nama | Isi |
|------|------|-----|
| 01 | **Taman Diorama** | Rumput sintetis, kerikil hias, pohon mini — menutupi alas & kabel |
| 02 | **Dinding Tampilan** | OLED 0.96″ (A4/A5), LED Hijau (D4), LED Merah (D5), resistor 220Ω |
| 03 | **Ruang Mesin** | Kotak kardus lepas di sisi luar — Arduino Nano, breadboard, kabel USB |

---

## Berkas Project (Peta File)

```
website smart air monitoring/
├── index.html                                    # Beranda + Simulator
├── produk.html                                   # Diorama + Pin Map + Specs
├── cara-kerja.html                               # Diagram 5 Tahap Interaktif
├── dokumentasi.html                              # Dokumentasi Lengkap (file ini)
├── new 3d simulation.html  # Simulasi 3D
├── css/
│   └── nova.css                                  # Design System
├── js/
│   ├── nova.js                                   # Interaksi Global
│   ├── atmosphere.js                             # Engine 3D
│   ├── diagram.js                                # Diagram 5 Tahap
│   └── data.js                                   # Data Skenario
└── assets/
    └── favicon.svg                               # Ikon AG
```

---

## Catatan Tambahan

- **Ambang 400** pada MQ-135 adalah nilai heuristik (bukan standar kalibrasi lab). Sesuaikan di kode & slider simulator jika perlu.
- **MQ-7** membutuhkan siklus pemanasan bergantian (5V/1.4V) untuk akurasi CO yang baik; kode saat ini membaca analog terus-menerus setelah pemanasan awal.
- **Website** dirancang agar bisa dipakai **tanpa hardware fisik** — simulator & diagram 3D menggantikan perangkat nyata untuk demo & dokumentasi.
- **Deploy**: Cukup upload folder ini ke static hosting (GitHub Pages, Netlify, Vercel, Cloudflare Pages).
