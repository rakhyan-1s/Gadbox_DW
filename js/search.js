/* ============================================================
   LIVE SEARCH (dipakai semua halaman lewat <script src>)
   Fitur:
   1. LIVE SEARCH: saat user mengetik, langsung tampilkan
      produk yang cocok SEBAGIAN. Contoh: "sams" -> semua Samsung,
      "Samsung S25" -> Galaxy S25 (pencocokan per kata + alias brand).
   2. Riwayat pencarian tetap ada (maks. 5, klik = cari lagi).
   3. Klik hasil live search -> langsung ke halaman produknya.
   4. Enter / tombol cari -> cari seperti sebelumnya.
   5. Tidak ada yang cocok -> pesan "Produk tidak ditemukan".

   Cara pasang (sudah dipasang otomatis oleh script update):
   <form id="searchForm"> <input id="searchInput">
   <ul id="searchHistory">
   ============================================================ */

// Indeks pencarian: nama tampilan -> halaman tujuan.
// "kata" = kata kunci tambahan biar "samsung s25" bisa nemu
// "galaxy s25" (Samsung = Galaxy, Apple = iPhone).
// Kalau nambah halaman produk baru, cukup tambah 1 baris di sini.
const produkIndex = [
    { nama: "samsung",            halaman: "samsung.html",        kata: "samsung galaxy" },
    { nama: "iphone",            halaman: "iphone.html",         kata: "iphone apple hp" },
    { nama: "galaxy a56",         halaman: "samsung/galaxy-sA56-5G.html",  kata: "samsung galaxy a56 5g" },
    { nama: "galaxy s25",         halaman: "samsung/galaxy-s25.html",      kata: "samsung galaxy s25" },
    { nama: "galaxy s25+",        halaman: "samsung/galaxy-s25+.html",     kata: "samsung galaxy s25 plus +" },
    { nama: "galaxy s25 ultra",   halaman: "samsung/galaxy-s25-ultra.html",kata: "samsung galaxy s25 ultra" },
    { nama: "galaxy s26",         halaman: "samsung/galaxy-s26.html",      kata: "samsung galaxy s26" },
    { nama: "galaxy s26+",        halaman: "samsung/galaxy-s26+ .html",    kata: "samsung galaxy s26 plus +" },
    { nama: "galaxy s26 ultra",   halaman: "samsung/galaxy-s26-ultra.html",kata: "samsung galaxy s26 ultra" },
    { nama: "galaxy z flip 7",    halaman: "samsung/galaxy-z-flip-7.html", kata: "samsung galaxy z flip 7 lipat" },
    { nama: "galaxy z fold 7",    halaman: "samsung/galaxy-z-fold-7.html", kata: "samsung galaxy z fold 7 lipat" },
    { nama: "iphone 11 pro",      halaman: "ip/iphone-11-pro.html",  kata: "iphone apple 11 pro" },
    { nama: "iphone 13",          halaman: "ip/iphone-13.html",       kata: "iphone apple 13" },
    { nama: "iphone 14",          halaman: "ip/iphone-14.html",       kata: "iphone apple 14" },
    { nama: "iphone 15",          halaman: "ip/iphone-15.html",       kata: "iphone apple 15" },
    { nama: "iphone 15 pro",      halaman: "ip/iphone-15-pro.html",    kata: "iphone apple 15 pro" },
    { nama: "iphone 16 pro",      halaman: "ip/iphone-16-pro.html",    kata: "iphone apple 16 pro" },
    { nama: "iphone 16 pro max",  halaman: "ip/iphone-16-pro-max.html", kata: "iphone apple 16 pro max" },
    { nama: "iphone 17 pro",      halaman: "ip/iphone-17-pro.html",    kata: "iphone apple 17 pro" }
];

// Format lama (nama persis -> halaman) tetap dipakai Enter/doSearch
const routes = {};
produkIndex.forEach(p => { routes[p.nama] = p.halaman; });

(function () {
    const form = document.getElementById('searchForm');
    const input = document.getElementById('searchInput');
    const historyBox = document.getElementById('searchHistory');

    // Halaman tanpa form pencarian -> tidak usah jalan
    if (!form || !input || !historyBox) return;

    // Kotak yang sama dipakai untuk riwayat DAN hasil live search
    function sembunyikan() {
        historyBox.style.display = 'none';
    }

    function tampilkan(html) {
        historyBox.innerHTML = html;
        historyBox.style.display = 'block';
    }

    function simpanHistory(query) {
        let history = JSON.parse(localStorage.getItem('history')) || [];
        history = [query, ...history.filter(k => k !== query)].slice(0, 5);
        localStorage.setItem('history', JSON.stringify(history));
    }

    /* Cari produk yang cocok.
       Semua kata yang diketik harus ada di nama/kata kunci produk.
       Contoh: "samsung s25" -> cocok "galaxy s25" (samsung = alias galaxy). */
    function cariProduk(kataKunci) {
        const kunci = kataKunci.trim().toLowerCase();
        if (!kunci) return [];

        const kata2 = kunci.split(/\s+/);   // "samsung s25" -> ["samsung", "s25"]

        return produkIndex.filter(p => {
            const gabungan = (p.nama + ' ' + p.kata).toLowerCase();
            return kata2.every(kata => gabungan.includes(kata));
        });
    }

    window.doSearch = function (query) {
        query = query.trim().toLowerCase();
        if (!query) return;

        simpanHistory(query);

        // Nama persis dulu (mis. "samsung" -> katalog Samsung)
        if (routes[query]) {
            window.location.href = pathHalaman(routes[query]);
            return;
        }

        // Kalau tidak persis, cari sebagian.
        const cocok = cariProduk(query);

        if (cocok.length === 1) {
            // hanya 1 hasil -> langsung buka halaman produknya
            window.location.href = pathHalaman(cocok[0].halaman);
        } else if (cocok.length > 1) {
            // banyak hasil -> ke katalog mereknya biar bisa dipilih
            const cariiPhone = cocok.some(p => p.nama.startsWith('iphone'));
            window.location.href = (cariiPhone && !query.includes('galaxy')) ? pathHalaman('iphone.html') : pathHalaman('samsung.html');
        } else {
            alert('Produk "' + query + '" tidak ditemukan.');
        }
    };

    /* ---------- LIVE SEARCH: tampil saat mengetik ---------- */
    input.addEventListener('input', function () {
        const kata = input.value.trim().toLowerCase();

        // Kosong -> kembali tampilkan riwayat (kalau ada)
        if (!kata) {
            tampilkanRiwayat();
            return;
        }

        const hasil = cariProduk(kata).slice(0, 5);

        if (hasil.length === 0) {
            tampilkan('<li class="history-item hasil-kosong">Produk tidak ditemukan</li>');
            return;
        }

        tampilkan(hasil.map(p =>
            `<li class="history-item" onclick="doSearch('${p.nama}')">🔍 ${p.nama}</li>`
        ).join(''));
    });

    /* ---------- RIWAYAT PENCARIAN (fitur lama, tetap ada) ---------- */
    function tampilkanRiwayat() {
        const history = JSON.parse(localStorage.getItem('history')) || [];
        if (history.length === 0) {
            sembunyikan();
            return;
        }
        tampilkan(history.map(k =>
            `<li class="history-item" onclick="doSearch('${k}')">🕒 ${k}</li>`
        ).join(''));
    }

    input.addEventListener('focus', tampilkanRiwayat);

    /* ---------- ENTER = cari (fitur lama) ---------- */
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        sembunyikan();
        doSearch(input.value);
    });

    /* ---------- Klik di luar -> tutup ---------- */
    document.addEventListener('click', function (e) {
        if (!form.contains(e.target)) sembunyikan();
    });
})();

/* Restrukturisasi folder: halaman detail sekarang ada di subfolder
   ip/ & samsung/. Menuju halaman di root perlu awalan "../" dari sana. */
function pathHalaman(hal) {
    var diSubfolder = /\/(ip|samsung)\//.test(window.location.pathname);
    return (diSubfolder ? '../' : '') + hal;
}
