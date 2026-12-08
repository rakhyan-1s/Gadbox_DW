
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

const routes = {
    "galaxy a54": "galaxy-a54.html",
    "galaxy a55": "galaxy-a55.html",
    "galaxy a56": "galaxy-a56.html",
    "galaxy s21": "galaxy-s21.html",
    "galaxy s22": "galaxy-s22.html",
    "galaxy s23": "galaxy-s23.html",
    "galaxy s24": "galaxy-s24.html",
    "galaxy s25": "galaxy-s25.html",
    "galaxy s26": "galaxy-s26.html",
    "galaxy s26 ultra": "galaxy-s26-ultra.html",
    "galaxy z flip 6": "galaxy-z-flip-6.html",
    "iphone": "iphone.html",
    "iphone 11": "iphone-11.html",
    "iphone 12": "iphone-12.html",
    "iphone 13": "iphone-13.html",
    "iphone 14": "iphone-14.html",
    "iphone 15": "iphone-15.html",
    "iphone 16": "iphone-16.html",
    "iphone 16 pro": "iphone-16-pro.html",
    "iphone 17": "iphone-17.html",
    "iphone 17 pro": "iphone-17-pro.html",
    "iphone 17 pro max": "iphone-17-pro-max.html",
    "samsung": "samsung.html"
};

const form = document.getElementById('searchForm');
const input = document.getElementById('searchInput');
const historyBox = document.getElementById('searchHistory');

function doSearch(query) {
    query = query.trim().toLowerCase();

    if (!query) return;

    let history = JSON.parse(localStorage.getItem('history')) || [];

    history = [
        query,
        ...history.filter(item => item !== query)
    ].slice(0, 5);

    localStorage.setItem('history', JSON.stringify(history));

    if (routes[query]) {
        window.location.href = routes[query];
    } else {
        alert('Produk "' + query + '" tidak ditemukan.');
    }
}

if (form && input && historyBox) {

    input.addEventListener('focus', function() {
        const history = JSON.parse(localStorage.getItem('history')) || [];

        if (history.length > 0) {
            historyBox.style.display = 'block';

            historyBox.innerHTML = history.map(item =>
                `<li class="history-item" onclick="doSearch('${item}')">
                    🕒 ${item}
                </li>`
            ).join('');
        }
    });

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        doSearch(input.value);
    });

    input.addEventListener('input', function() {
        historyBox.style.display = 'none';
    });

    document.addEventListener('click', function(e) {
        if (!form.contains(e.target)) {
            historyBox.style.display = 'none';
        }
    });
}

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
        gambar: gambarEl ? gambarEl.getAttribute('src') : ''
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
        window.location.href = 'cart.html';
    });
}