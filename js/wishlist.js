var GADBOX_WISHLIST_KEY = 'gadbox_wishlist';

function wishlistBaca() {
    try {
        var list = JSON.parse(localStorage.getItem(GADBOX_WISHLIST_KEY)) || [];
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


function wishlistSimpan(list) {
    localStorage.setItem(GADBOX_WISHLIST_KEY, JSON.stringify(list));
}

function wishlistAda(kunci) {
    return wishlistBaca().some(function (item) {
        return item.kunci === kunci;
    });
}

function wishlistTambah(produk) {
    var list = wishlistBaca();
    if (produk.gambar) produk.gambar = produk.gambar.replace(/^(\.\.\/)+/, '');
    if (!produk.kunci) {
        produk.kunci = produk.nama + ' | ' + (produk.kapasitas || '') + ' | ' + (produk.warna || '');
    }
    var sudahAda = list.some(function (item) { return item.kunci === produk.kunci; });
    if (!sudahAda) {
        list.push(produk);
        wishlistSimpan(list);
    }
    return !sudahAda;  
}

function wishlistHapus(kunci) {
    var list = wishlistBaca().filter(function (item) {
        return item.kunci !== kunci;
    });
    wishlistSimpan(list);
}

function wishlistKosongkan() {
    wishlistSimpan([]);
}

function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}

var HEART_SVG =
    '<svg class="ikon-hati" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M12 20.5C7 16.5 3.5 13.4 3.5 9.6 3.5 7 5.5 5 8 5c1.6 0 3.1.8 4 2.1C12.9 5.8 14.4 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.8-3.5 6.9-8.5 10.9Z" ' +
    'stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';


(function () {
    var gridEl = document.getElementById('wishlist-grid');
    if (!gridEl) return;                       // bukan halaman wishlist
    var countEl = document.getElementById('wishlist-count');

    function render() {
        var wishlist = wishlistBaca();
        var jumlah = wishlist.length;

        countEl.textContent = jumlah + ' produk tersimpan';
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

        var btnHapus = e.target.closest('.wishlist-hapus');
        if (btnHapus) {
            wishlistHapus(btnHapus.getAttribute('data-kunci'));
            render();
            return;
        }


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

(function () {
    var kartuSemua = document.querySelectorAll('.kategori-item');
    if (kartuSemua.length === 0) return;      // bukan halaman kategori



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


    function gambarTombol(btn, aktif) {
        btn.classList.toggle('aktif', aktif);
        btn.setAttribute('title', aktif ? 'Hapus dari Wishlist' : 'Tambah ke Wishlist');

        var path = btn.querySelector('svg path');
        if (path) {
            path.setAttribute('fill', aktif ? 'currentColor' : 'none');
        }
    }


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


(function () {
    var barisTombol = document.querySelector('.tombol-pembelian');
    if (!barisTombol) return;                  // bukan halaman detail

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

    segarkanTampilan(btn);

    document.addEventListener('click', function (e) {
        if (e.target.closest('.btn-kapasitas') || e.target.closest('.btn-warna')) {
            setTimeout(function () { segarkanTampilan(btn); }, 0);
        }
    });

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
