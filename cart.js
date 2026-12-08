let cart = JSON.parse(localStorage.getItem('gadbox_cart')) || [];

    // Contoh isi kalau keranjang masih kosong (biar halaman ga nampilin kosong waktu demo)
    if (cart.length === 0) {
        cart = [
            {
                kunci: 'iPhone 17 Pro | 256 GB | Cosmic Orange',
                nama: 'iPhone 17 Pro',
                kapasitas: '256 GB',
                warna: 'Cosmic Orange',
                harga: 29999000,
                gambar: 'image/aipong17pro-removebg-preview.png',
                jumlah: 1,
                dicentang: true
            }
        ];
    }

    const listEl = document.getElementById('cart-list');
    const totalEl = document.getElementById('cart-total');
    const pilihSemuaEl = document.getElementById('pilihSemua');

    function formatRupiah(angka) {
        return 'Rp ' + angka.toLocaleString('id-ID');
    }

    // =========================
    // 2. GAMBAR DAFTAR ITEM + HITUNG TOTAL
    // =========================
    function render() {

        // Kalau keranjang kosong beneran
        if (cart.length === 0) {
            listEl.innerHTML = '<p class="cart-kosong">Keranjang Anda masih kosong.<br>Silakan pilih produk favorit Anda dulu.</p>';
            totalEl.textContent = 'Rp 0';
            return;
        }

        listEl.innerHTML = cart.map(function(item, i) {
            return '' +
            '<div class="cart-item">' +
                '<input type="checkbox" class="item-cek" data-index="' + i + '"' + (item.dicentang ? ' checked' : '') + '>' +

                '<div class="item-produk">' +
                    '<img src="' + item.gambar + '" alt="' + item.nama + '">' +
                    '<div class="item-info">' +
                        '<p class="item-nama">' + item.nama + '</p>' +
                        '<p class="item-varian">' + item.kapasitas + (item.warna ? ' | ' + item.warna : '') + '</p>' +
                    '</div>' +
                '</div>' +

                '<p class="item-harga">' + formatRupiah(item.harga) + '</p>' +

                '<div class="item-qty">' +
                    '<button type="button" class="qty-btn qty-kurang" data-index="' + i + '">−</button>' +
                    '<span class="qty-angka">' + item.jumlah + '</span>' +
                    '<button type="button" class="qty-btn qty-tambah" data-index="' + i + '">+</button>' +
                '</div>' +

                '<p class="item-subtotal">' + formatRupiah(item.harga * item.jumlah) + '</p>' +

                '<button type="button" class="item-hapus" data-index="' + i + '" title="Hapus">🗑</button>' +
            '</div>';
        }).join('');

        // Total = subtotal barang yang dicentang saja
        let total = 0;
        cart.forEach(function(item) {
            if (item.dicentang) total += item.harga * item.jumlah;
        });
        totalEl.textContent = formatRupiah(total);

        // Simpan perubahan (jumlah/centang) ke keranjang
        localStorage.setItem('gadbox_cart', JSON.stringify(cart));
    }

    render();

    // =========================
    // 3. INTERAKSI: + / − / CENTANG / HAPUS SATU
    // =========================
    listEl.addEventListener('click', function(e) {
        const target = e.target;

        // Tombol + dan −
        if (target.classList.contains('qty-tambah')) {
            cart[Number(target.dataset.index)].jumlah += 1;
            render();
        }

        if (target.classList.contains('qty-kurang')) {
            const i = Number(target.dataset.index);
            cart[i].jumlah -= 1;
            if (cart[i].jumlah < 1) cart[i].jumlah = 1;   // minimal 1
            render();
        }

        // Tombol hapus per item
        if (target.classList.contains('item-hapus')) {
            cart.splice(Number(target.dataset.index), 1);
            render();
        }
    });

    // Checkbox per item
    listEl.addEventListener('change', function(e) {
        if (e.target.classList.contains('item-cek')) {
            cart[Number(e.target.dataset.index)].dicentang = e.target.checked;
            render();
        }
    });

    // Checkbox pilih semua
    pilihSemuaEl.addEventListener('change', function() {
        cart.forEach(function(item) { item.dicentang = pilihSemuaEl.checked; });
        render();
    });

    // Tombol hapus produk terpilih
    document.getElementById('btn-hapus').addEventListener('click', function() {
        cart = cart.filter(function(item) { return !item.dicentang; });
        pilihSemuaEl.checked = false;
        render();
    });

    // =========================
    // 4. LANJUT KE PENGIRIMAN -> buat pesanan dari barang yang dicentang
    // =========================
    document.getElementById('btn-lanjut').addEventListener('click', function() {
        const terpilih = cart.filter(function(item) { return item.dicentang; });

        if (terpilih.length === 0) {
            alert('Pilih dulu produk yang mau dibayar.');
            return;
        }

        // Pesanan = gabungan barang terpilih (dipisah koma)
        const namaGabungan = terpilih.map(function(item) {
            return item.nama + ' (' + item.kapasitas + ')' + (terpilih.length > 1 ? ' × ' + item.jumlah : '');
        }).join(', ');

        const hargaTotal = terpilih.reduce(function(total, item) {
            return total + item.harga * item.jumlah;
        }, 0);

        const pesanan = {
            nama: namaGabungan,
            kapasitas: terpilih.length === 1 ? terpilih[0].kapasitas : terpilih.length + ' produk',
            warna: terpilih.length === 1 ? terpilih[0].warna : '',
            harga: hargaTotal,
            gambar: terpilih[0].gambar
        };

        // Simpan buat halaman pembayaran, link jalan sendiri ke pembayaran.html
        localStorage.setItem('gadbox_order', JSON.stringify(pesanan));
    });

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