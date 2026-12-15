
/* =========================
   PILIH KAPASITAS DAN HARGA
========================= */

const tombol = document.querySelectorAll('.btn-kapasitas');

function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}

tombol.forEach(btn => {
    btn.addEventListener('click', function() {

        // Ubah tombol aktif
        tombol.forEach(item => item.classList.remove('active'));
        this.classList.add('active');

        // Ambil harga dari HTML
        const total = Number(this.dataset.harga);

        // Tampilkan harga dan cicilan
        document.getElementById('harga').textContent =
            formatRupiah(total);

        document.getElementById('cicilan').textContent =
            formatRupiah(Math.round(total / 24)) + '/bln. untuk 24 bln.*';
    });
});

// Tampilkan harga awal
if (tombol.length > 0) {
    tombol[0].click();
}

/* =========================================================
   CATATAN: fitur pencarian (routes, doSearch, riwayat) sudah
   pindah ke search.js biar gampang dirawat. produk.js sekarang
   fokus ke fitur halaman produk saja (kapasitas, warna, beli,
   keranjang). Script search.js dimuat sebelum produk.js di
   setiap halaman produk.
========================================================= */

// GANTI GAMBAR BERDASARKAN WARNA
const tombolWarna = document.querySelectorAll(".btn-warna");
const gambarProduk = document.getElementById("gambar-produk");

tombolWarna.forEach(function (tombol) {
    tombol.addEventListener("click", function () {

        // Mengambil lokasi gambar dari tombol
        const gambarBaru = tombol.getAttribute("data-gambar");

        // Mengganti gambar produk
        gambarProduk.src = gambarBaru;

        // Mengganti warna tombol aktif
        tombolWarna.forEach(function (btn) {
            btn.classList.remove("active");
        });

        tombol.classList.add("active");
    });
});

/* =========================
   AMBIL DATA PRODUK DARI PAGE PRODUK
   (dipakai bersama oleh tombol Beli Sekarang & Tambah ke Keranjang)
========================= */

function ambilDataProduk() {

    const judulEl = document.getElementById('judul');
    const gambarEl = document.getElementById('gambar-produk');
    const kapasitasAktif = document.querySelector('.btn-kapasitas.active');
    const warnaAktif = document.querySelector('.btn-warna.active');

    // Kapasitas -> teks ("256" jadi "256 GB", "1024" jadi "1 TB")
    let kapasitasTeks = '';
    if (kapasitasAktif) {
        const kap = Number(kapasitasAktif.dataset.kapasitas);
        kapasitasTeks = (kap >= 1024 ? (kap / 1024) + ' TB' : kap + ' GB');
    }

    return {
        nama: judulEl ? judulEl.textContent.trim() : 'Produk',
        kapasitas: kapasitasTeks,
        warna: warnaAktif ? warnaAktif.getAttribute('title') : '',
        harga: kapasitasAktif ? Number(kapasitasAktif.dataset.harga) : 0,
        gambar: gambarEl ? gambarEl.getAttribute('src').replace(/^(\.\.\/)+/, '') : ''
    };
}

/* =========================
   BELI SEKARANG -> SIMPAN PESANAN, ARAHKAN KE HALAMAN PEMBAYARAN
========================= */

const tombolBeli = document.querySelector('.btn-beli');

if (tombolBeli) {
    tombolBeli.addEventListener('click', function() {
        // Simpan, lalu biarkan link jalan sendiri ke pembayaran.html
        localStorage.setItem('gadbox_order', JSON.stringify(ambilDataProduk()));
    });
}

/* =========================
   TAMBAH KE KERANJANG -> SIMPAN KE cart, PINDAH KE cart.html
   (barang yang sama + varian sama digabung, jumlahnya nambah)
========================= */

const tombolKeranjang = document.querySelector('.btn-keranjang');

if (tombolKeranjang) {
    tombolKeranjang.addEventListener('click', function() {

        const barang = ambilDataProduk();
        const kunci = barang.nama + ' | ' + barang.kapasitas + ' | ' + barang.warna;

        // Ambil isi keranjang yang ada
        let cart = JSON.parse(localStorage.getItem('gadbox_cart')) || [];

        // Kalau barang + varian sama udah ada, cukup nambah jumlahnya
        const sudahAda = cart.find(item => item.kunci === kunci);

        if (sudahAda) {
            sudahAda.jumlah += 1;
        } else {
            cart.push({ ...barang, kunci: kunci, jumlah: 1, dicentang: true });
        }

        localStorage.setItem('gadbox_cart', JSON.stringify(cart));

        // Pindah ke halaman keranjang
        window.location.href = pathHalaman('cart.html');
    });
}
/* Restrukturisasi folder: halaman detail sekarang ada di subfolder
   ip/ & samsung/. Menuju halaman di root perlu awalan "../" dari sana. */
function pathHalaman(hal) {
    var diSubfolder = /\/(ip|samsung)\//.test(window.location.pathname);
    return (diSubfolder ? '../' : '') + hal;
}
