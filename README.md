# Odoo QuickDev Panel

Ekstensi Brave/Chrome (Manifest V3) berupa **Floating Panel** di dalam halaman Odoo (Odoo 14–18, dioptimalkan untuk Odoo 18 OWL) untuk menjalankan operasi dev harian tanpa menghafal sintaks CLI seperti `write $$RMOD $$RID {state: 'draft'}`.

Ekstensi ini didesain agar **aman berdampingan dengan `OdooTerminal`**:
- **Tidak** memakai shortcut `Ctrl + ,` (trigger utama memakai Floating Button `⚡ QuickDev`, ikon toolbar ekstensi, atau `Alt + Shift + Q`).
- Seluruh input dan styling terisolasi di dalam **Shadow DOM** agar tidak bentrok dengan hotkey Odoo maupun `OdooTerminal`.

## Cara Pasang (Load Unpacked di Brave / Chrome)

1. Buka `brave://extensions` (atau `chrome://extensions`).
2. Aktifkan **Developer mode** di pojok kanan atas.
3. Klik **Load unpacked**, lalu pilih folder `/home/tyr/Downloads/odoo-quickdev-extension`.
4. Buka halaman Odoo backend (misal `http://localhost:8069/odoo`), tombol **`⚡ QuickDev`** akan otomatis muncul di pojok kanan bawah (bisa di-drag dan posisinya tersimpan otomatis).

## Fitur Utama

- **Auto-Context Detection**: Otomatis mendeteksi `Model`, `Record ID` aktif (Form View) atau `selectedIds` (List View), `DB`, dan status `Debug Mode`. Klik badge `Model` / `ID` jika ingin override target secara manual.
- **⭐ Favorit 1-Klik**: Baris macro cepat di atas panel (sudah tersedia preset `state → draft`, `button_draft()`, `action_cancel()`, dan bisa ditambah/hapus sendiri).
- **✏️ Write**: Rekomendasi field cepat + pencarian `fields_get`, input otomatis menyesuaikan tipe data (`selection` jadi tombol pill, `many2one` auto-search `name_search`, `boolean` toggle, `datetime` konversi otomatis ke UTC), plus antrian multi-field & peringatan `Bypass ORM`.
- **⚡ Method**: Menampilkan tombol object yang sedang ada di Form View + preset method umum Odoo + custom method + Unlink dengan konfirmasi 2 langkah.
- **🔍 Inspect**: Membaca seluruh field record aktif lengkap dengan pencarian, filter (`Semua`, `Terisi`, `Relasi`, `State/Selection`), tombol copy, dan tombol `✏️ Edit` langsung ke tab `Write`.
- **🔎 Search**: Visual `search_read` domain builder tanpa menulis sintaks array domain, bisa langsung buka form atau pilih sebagai target aktif.
- **📦 Modules**: Cari modul (`ir.module.module`, termasuk filter cepat `cdn_*`) dan langsung **Upgrade** / **Install** dalam 1 klik.
- **🕘 History**: Mencatat 30 aksi RPC terakhir dengan tombol jalankan ulang, pin ke favorit, dan copy JSON.
