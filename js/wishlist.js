/* ============================================================
   WISHLIST GADBOX — satu file untuk semua halaman (wishlist.js)
   ============================================================
   File ini menggantikan 4 file lama:
     wishlist-data.js       -> BAGIAN 0 (penyimpanan bersama)
     wishlist.js (lama)     -> BAGIAN 1 (halaman Wishlist)
     wishlist-kategori.js   -> BAGIAN 2 (halaman Kategori)
     wishlist-detail.js     -> BAGIAN 3 (halaman Detail Produk)

   Cukup muat SATU file ini di tiap halaman; tiap bagian cek
   sendiri penanda halamannya dan diam kalau tidak cocok:

     BAGIAN 1  aktif jika ada   #wishlist-grid    (wishlist.html)
     BAGIAN 2  aktif jika ada   .kategori-item    (iphone/samsung.html)
     BAGIAN 3  aktif jika ada   .tombol-pembelian + ambilDataProduk
                                                (17 halaman produk;
                                                 wishlist.js dimuat
                                                 SETELAH produk.js)

   Penyimpanan: localStorage "gadbox_wishlist" (sama untuk semua
   halaman) -> status ikon hati selalu sinkron.
   ============================================================ */

/* ============================================================
   BAGIAN 0 — PENYIMPANAN WISHLIST (dipakai semua halaman)
   ============================================================ */

var GADBOX_WISHLIST_KEY = 'gadbox_wishlist';

// Baca isi wishlist (selalu array)
function wishlistBaca() {
    try {
        var list = JSON.parse(localStorage.getItem(GADBOX_WISHLIST_KEY)) || [];
        // Restrukturisasi folder: data lama 'image/...' -> 'assets/images/...'
        for (var i = 0; i < list.length; i++) {
            if (list[i] && list[i].gambar) {
                list[i].gambar = list[i].gambar.replace(/^(\.\.\/)+/, '')
                                .replace(/^image\//, 'assets/images/');
            }
        }
        return list;
    } catch (e) {
        return [];
    }
}

// Simpan isi wishlist
function wishlistSimpan(list) {
    localStorage.setItem(GADBOX_WISHLIST_KEY, JSON.stringify(list));
}

// Apakah produk (kunci sama) sudah ada di wishlist?
function wishlistAda(kunci) {
    return wishlistBaca().some(function (item) {
        return item.kunci === kunci;
    });
}

/*
   Tambah produk ke wishlist.
   Produk sama (kunci sama) tidak pernah masuk dua kali.
   format produk: { nama, kapasitas, warna, harga, gambar, kunci }
*/
function wishlistTambah(produk) {
    var list = wishlistBaca();
    // halaman detail ada di subfolder -> simpan gambar relatif ke root
    if (produk.gambar) produk.gambar = produk.gambar.replace(/^(\.\.\/)+/, '');
    if (!produk.kunci) {
        produk.kunci = produk.nama + ' | ' + (produk.kapasitas || '') + ' | ' + (produk.warna || '');
    }
    var sudahAda = list.some(function (item) { return item.kunci === produk.kunci; });
    if (!sudahAda) {
        list.push(produk);
        wishlistSimpan(list);
    }
    return !sudahAda;          // true = baru ditambahkan
}

// Hapus produk dari wishlist berdasarkan kuncinya
function wishlistHapus(kunci) {
    var list = wishlistBaca().filter(function (item) {
        return item.kunci !== kunci;
    });
    wishlistSimpan(list);
}

// Kosongkan seluruh wishlist
function wishlistKosongkan() {
    wishlistSimpan([]);
}

// Harga rapi "Rp 15.999.000" (sama seperti produk.js / cart.js)
function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}

// SVG hati yang dipakai di halaman Kategori & Detail
var HEART_SVG =
    '<svg class="ikon-hati" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M12 20.5C7 16.5 3.5 13.4 3.5 9.6 3.5 7 5.5 5 8 5c1.6 0 3.1.8 4 2.1C12.9 5.8 14.4 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.8-3.5 6.9-8.5 10.9Z" ' +
    'stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

/* ============================================================
   BAGIAN 1 — HALAMAN WISHLIST (wishlist.html)
   - Render kartu produk + jumlah produk tersimpan
   - Tombol hapus tiap kartu
   - Tombol "Tambah ke Keranjang" -> masuk ke gadbox_cart
     (sistem keranjang yang sudah dipakai Gadbox; barang sama
     digabung jumlahnya seperti di produk.js)
   - Kondi­si kosong: kotak putih sederhana
   ============================================================ */

(function () {
    var gridEl = document.getElementById('wishlist-grid');
    if (!gridEl) return;                       // bukan halaman wishlist
    var countEl = document.getElementById('wishlist-count');

    function render() {
        var wishlist = wishlistBaca();
        var jumlah = wishlist.length;

        // Judul jumlah produk tersimpan
        countEl.textContent = jumlah + ' produk tersimpan';

        // Kondi­si kosong: kotak sederhana, tanpa ilustrasi besar
        if (jumlah === 0) {
            gridEl.innerHTML =
                '<div class="wishlist-kosong">' +
                    '<p class="utama">Wishlist Anda masih kosong.</p>' +
                    '<p class="tambahan">Silakan pilih produk favorit Anda dulu.</p>' +
                '</div>';
            return;
        }

        gridEl.innerHTML = wishlist.map(function (item) {
            return '' +
            '<div class="wishlist-card">' +
                '<div class="wishlist-gambar">' +
                    '<img src="' + item.gambar + '" alt="' + item.nama + '">' +
                    '<button type="button" class="wishlist-hapus" data-kunci="' + item.kunci + '" title="Hapus dari Wishlist">' +
                        '<img src="assets/icons/trash.svg" alt="Hapus">' +
                    '</button>' +
                '</div>' +
                '<p class="wishlist-nama">' + item.nama + '</p>' +
                '<p class="wishlist-varian">' + (item.kapasitas || '') + (item.warna ? ' | ' + item.warna : '') + '</p>' +
                '<p class="wishlist-harga">' + formatRupiah(item.harga) + '</p>' +
                '<button type="button" class="wishlist-tambah" data-kunci="' + item.kunci + '">' +
                    'Tambah ke Keranjang' +
                '</button>' +
            '</div>';
        }).join('');
    }

    render();

    gridEl.addEventListener('click', function (e) {

        // ---- tombol hapus dari wishlist ----
        var btnHapus = e.target.closest('.wishlist-hapus');
        if (btnHapus) {
            wishlistHapus(btnHapus.getAttribute('data-kunci'));
            render();
            return;
        }

        // ---- tombol tambah ke keranjang ----
        var btnTambah = e.target.closest('.wishlist-tambah');
        if (btnTambah) {
            var kunci = btnTambah.getAttribute('data-kunci');
            var produk = wishlistBaca().find(function (item) {
                return item.kunci === kunci;
            });
            if (!produk) return;

            var cart = JSON.parse(localStorage.getItem('gadbox_cart')) || [];

            var sudahAda = cart.find(function (item) { return item.kunci === kunci; });
            if (sudahAda) {
                sudahAda.jumlah += 1;
            } else {
                cart.push({
                    nama: produk.nama,
                    kapasitas: produk.kapasitas,
                    warna: produk.warna,
                    harga: produk.harga,
                    gambar: produk.gambar,
                    kunci: produk.kunci,
                    jumlah: 1,
                    dicentang: true
                });
            }

            localStorage.setItem('gadbox_cart', JSON.stringify(cart));
            alert('Ditambahkan ke Keranjang:\n' + produk.nama);
        }
    });
})();

/* ============================================================
   BAGIAN 2 — HALAMAN KATEGORI (iphone.html / samsung.html)
   - Tiap kartu produk dapat tombol hati di pojok kanan atas.
   - Klik hati outline (♡) -> produk masuk wishlist -> hati
     terisi (♥) ungu. Klik lagi -> dihapus, balik outline.
   - Status awal + setelah refresh mengikuti localStorage.
   - Ikon tidak mengganggu link kartu (stopPropagation).
   ============================================================ */

(function () {
    var kartuSemua = document.querySelectorAll('.kategori-item');
    if (kartuSemua.length === 0) return;      // bukan halaman kategori

    // Gambar kartu -> data produk untuk wishlist.
    // Harga kartu kategori bertuliskan "Mulai dari Rp X" -> ambil angkanya.
    function dataDariKartu(kartu) {
        var nama = kartu.querySelector('.span-p-merk').textContent.trim();
        var img = kartu.querySelector('img');
        var hargaTeks = kartu.querySelector('.span-p-harga').textContent.trim();
        var angka = hargaTeks.replace(/[^0-9]/g, '');           // ambil digit saja
        return {
            nama: nama,
            kapasitas: '',
            warna: '',
            harga: Number(angka) || 0,
            gambar: img ? img.getAttribute('src') : '',
            kunci: nama + ' |  | '                // kategori: tanpa varian
        };
    }

    // Set tampilan tombol hati sesuai status wishlist
    function gambarTombol(btn, aktif) {
        btn.classList.toggle('aktif', aktif);
        btn.setAttribute('title', aktif ? 'Hapus dari Wishlist' : 'Tambah ke Wishlist');
        // path di-fill saat aktif, stroke saat tidak
        var path = btn.querySelector('svg path');
        if (path) {
            path.setAttribute('fill', aktif ? 'currentColor' : 'none');
        }
    }

    // Pasang satu tombol hati ke sebuah kartu
    function pasangHati(kartu) {
        if (kartu.querySelector('.tombol-hati')) return;    // jangan dobel

        var areaGambar = kartu.querySelector('img');
        if (!areaGambar) return;

        var data = dataDariKartu(kartu);

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tombol-hati';
        btn.innerHTML = HEART_SVG;
        kartu.appendChild(btn);     // posisi absolut pojok kanan atas kartu
                                    // (anchor: .kategori-item { position:relative }
                                    //  di wishlist-hati.css)

        // status awal dari localStorage
        gambarTombol(btn, wishlistAda(data.kunci));

        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();              // jangan buka halaman produk

            if (wishlistAda(data.kunci)) {
                wishlistHapus(data.kunci);
                gambarTombol(btn, false);
            } else {
                wishlistTambah(data);
                gambarTombol(btn, true);
            }
        });
    }

    kartuSemua.forEach(pasangHati);
})();

/* ============================================================
   BAGIAN 3 — HALAMAN DETAIL PRODUK (17 halaman iPhone/Samsung)
   - Tombol hati di baris tombol pembelian, sebelum
     "Tambah ke Keranjang" & "Beli Sekarang".
   - Klik: tambah / hapus produk (varian yang sedang dipilih)
     ke/dari wishlist. Produk sama tidak masuk dua kali.
   - Status ikon (outline ♡ / terisi ♥) selalu mengikuti data
     wishlist di localStorage, termasuk saat ganti varian.
   - Data produk dibaca langsung dari DOM (tidak tergantung
     produk.js) -> jalan di semua halaman detail.
   ============================================================ */

(function () {
    var barisTombol = document.querySelector('.tombol-pembelian');
    if (!barisTombol) return;                  // bukan halaman detail

    // Data produk yang sedang dilihat (varian aktif saat ini).
    // Dibaca langsung dari DOM halaman (judul, gambar, tombol
    // kapasitas/warna aktif) — sama seperti logika ambilDataProduk()
    // di produk.js, tapi berdiri sendiri supaya wishlist tetap
    // jalan walau halaman lupa memuat produk.js.
    function dataSekarang() {
        var judulEl = document.getElementById('judul');
        var gambarEl = document.getElementById('gambar-produk');
        var kapasitasAktif = document.querySelector('.btn-kapasitas.active');
        var warnaAktif = document.querySelector('.btn-warna.active');

        var kapasitasTeks = '';
        if (kapasitasAktif) {
            var kap = Number(kapasitasAktif.dataset.kapasitas);
            kapasitasTeks = isNaN(kap) ? (kapasitasAktif.textContent || '').trim()
                                       : (kap >= 1024 ? (kap / 1024) + ' TB' : kap + ' GB');
        }

        var nama = judulEl ? judulEl.textContent.trim() : 'Produk';
        var kapasitas = kapasitasTeks;
        var warna = warnaAktif ? (warnaAktif.getAttribute('title') || '') : '';

        return {
            nama: nama,
            kapasitas: kapasitas,
            warna: warna,
            harga: kapasitasAktif ? Number(kapasitasAktif.dataset.harga) : 0,
            gambar: gambarEl ? gambarEl.getAttribute('src') : '',
            kunci: nama + ' | ' + kapasitas + ' | ' + warna
        };
    }

    function segarkanTampilan(btn) {
        var data = dataSekarang();
        var aktif = wishlistAda(data.kunci);
        btn.classList.toggle('aktif', aktif);
        btn.setAttribute('title', aktif ? 'Hapus dari Wishlist' : 'Tambah ke Wishlist');
        var path = btn.querySelector('svg path');
        if (path) path.setAttribute('fill', aktif ? 'currentColor' : 'none');
    }

    // Buat tombol hati dan sisipkan sebelum "Tambah ke Keranjang"
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-wishlist';
    btn.innerHTML = HEART_SVG;

    var tombolKeranjang = barisTombol.querySelector('.btn-keranjang');
    if (tombolKeranjang) {
        barisTombol.insertBefore(btn, tombolKeranjang);
    } else {
        barisTombol.appendChild(btn);
    }

    // Status awal (ikut data tersimpan, termasuk setelah refresh)
    segarkanTampilan(btn);

    // Ganti kapasitas/warna -> status hati ikut varian yang dipilih
    document.addEventListener('click', function (e) {
        if (e.target.closest('.btn-kapasitas') || e.target.closest('.btn-warna')) {
            // tombol varian baru diklik -> status kapasitas aktif berubah
            // setelah handler produk.js jalan, jadi tunda sebentar
            setTimeout(function () { segarkanTampilan(btn); }, 0);
        }
    });

    // Klik hati: tambah / hapus dari wishlist
    btn.addEventListener('click', function () {
        var data = dataSekarang();
        if (wishlistAda(data.kunci)) {
            wishlistHapus(data.kunci);
            segarkanTampilan(btn);
            alert('Dihapus dari Wishlist:\n' + data.nama);
        } else {
            wishlistTambah(data);
            segarkanTampilan(btn);
            alert('Ditambahkan ke Wishlist:\n' + data.nama);
        }
    });
})();
