/* ============================================================
   KERANJANG BELANJA (cart.js)
   Perbaikan bug:
   - Tidak ada lagi data contoh/demo saat keranjang kosong.
   - Tombol "Lanjut ke Pengiriman" kini WAJIB dicek dulu:
     * Keranjang kosong          -> alert + kembali ke Home.html
     * Tidak ada barang dicentang -> alert (tetap di keranjang)
   - Data pembayaran hanya berasal dari barang yang benar-benar
     dipilih dari keranjang (bukan riwayat produk yang pernah
     dibuka).
   Fitur lama yang tetap: centang per item, pilih semua,
   ubah jumlah + / −, hapus satu, hapus yang terpilih.
   ============================================================ */

// Baca isi keranjang dari localStorage (tanpa data demo lagi)
let cart = JSON.parse(localStorage.getItem('gadbox_cart')) || [];

const listEl = document.getElementById('cart-list');
const totalEl = document.getElementById('cart-total');
const pilihSemuaEl = document.getElementById('pilihSemua');

function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}

// =========================
// 1. GAMBAR DAFTAR ITEM + HITUNG TOTAL
// =========================
function render() {

    // Keranjang kosong -> tampilkan pesan, total Rp 0
    if (cart.length === 0) {
        listEl.innerHTML = '<p class="cart-kosong">Keranjang Anda masih kosong.<br>Silakan pilih produk favorit Anda dulu.</p>';
        totalEl.textContent = 'Rp 0';

        // WAJIB: simpan juga ke localStorage. Kalau tidak, barang yang
        // barusan dihapus akan muncul lagi saat halaman di-refresh.
        localStorage.setItem('gadbox_cart', '[]');

        // Kosongkan juga pesanan lama yang tidak valid,
        // biar pembayaran tidak memakai data zaman dulu
        localStorage.removeItem('gadbox_order');

        // Keranjang kosong -> tombol bawah tidak ada gunanya,
        // sembunyikan biar tidak membingungkan (muncul lagi otomatis
        // begitu ada barang di keranjang)
        var btnHapus = document.getElementById('btn-hapus');
        var btnLanjut = document.getElementById('btn-lanjut');
        if (btnHapus) btnHapus.style.display = 'none';
        if (btnLanjut) btnLanjut.style.display = 'none';
        return;
   }

    // Ada barang -> pastikan tombol terlihat lagi
    var btnHapus2 = document.getElementById('btn-hapus');
    var btnLanjut2 = document.getElementById('btn-lanjut');
    if (btnHapus2) btnHapus2.style.display = '';
    if (btnLanjut2) btnLanjut2.style.display = '';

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

            // Ikon tempat sampah SVG (bukan emoji), gaya sama dengan icons/
            '<button type="button" class="item-hapus" data-index="' + i + '" title="Hapus">' +
                '<svg class="ikon-hapus" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
                    '<path d="M4 7h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                    '<path d="M10 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                    '<path d="M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                    '<path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                    '<path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '</svg>' +
            '</button>' +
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
// 2. INTERAKSI: + / − / CENTANG / HAPUS SATU
// =========================
listEl.addEventListener('click', function(e) {
    // closest() = naik ke elemen tombolnya, walau yang diklik ikon SVG di dalamnya
    const target = e.target.closest('button');
    if (!target) return;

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
// 3. LANJUT KE PENGIRIMAN (perbaikan bug utama)
// =========================
// Tombol ini adalah <a href="pembayaran.html">, jadi WAJIB
// e.preventDefault() dulu. Kalau tidak, browser tetap pindah ke
// pembayaran walau alert sudah muncul -> data lama kepakai lagi.
document.getElementById('btn-lanjut').addEventListener('click', function(e) {
    e.preventDefault();                      // kunci gerak dulu, mau diapain dilarang pindah halaman

    // Keranjang kosong beneran -> alert + balik ke Home
    if (cart.length === 0) {
        alert('Keranjang Anda kosong. Silakan pilih produk dulu.');
        window.location.href = 'Home.html';   // balik ke Home, bukan pembayaran
        return;
    }

    // Ada barang tapi tidak ada yang dicentang -> alert, tetap di sini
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
        gambar: terpilih[0].gambar,
        jumlah: terpilih.reduce(function(n, item) { return n + item.jumlah; }, 0),
        kunciList: terpilih.map(function(item) { return item.kunci; }),   // buat dicek lagi di pembayaran
        dariCart: true     // tanda bahwa pesanan ini benar dari keranjang
    };

    // Simpan buat halaman pembayaran, BARU boleh pindah halaman
    localStorage.setItem('gadbox_order', JSON.stringify(pesanan));
    window.location.href = 'pembayaran.html';
});
