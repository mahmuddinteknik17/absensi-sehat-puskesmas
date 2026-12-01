# Menu Lupa Absen

## Tujuan
Admin dapat mencatat absensi manual bagi pegawai yang lupa absen dengan memilih pegawai dan tanggal. Catatan muncul di rekap sebagai Hadir / H.

## Perubahan
- Tambahkan menu dan halaman **Lupa Absen** yang hanya ditampilkan untuk admin.
- Sediakan pilihan pegawai dan tanggal, tampilkan absensi yang sudah ada pada tanggal tersebut, dan cegah pencatatan ganda dari halaman.
- Simpan catatan manual pada data absensi yang sudah ada dengan status hadir dan keterangan bahwa data ditambahkan admin.
- Tambahkan izin pencatatan absensi khusus admin di database; pegawai tetap hanya dapat mencatat absensinya sendiri.
- Pertahankan cara rekap yang ada: status hadir tercatat sebagai Hadir dan kode H.

## Teknis
- Gunakan tabel `attendance` yang sudah ada dan tambahkan kebijakan insert admin melalui migration.
- Buat route terautentikasi `/lupa-absen`; batasi akses halaman dan operasi tambah ke akun admin.
- Tambahkan tes kecil untuk pemetaan status hadir ke kode H jika perlu memperluas helper rekap.
- Periksa tampilan serta alur simpan di pratinjau dan pastikan build bebas error.
