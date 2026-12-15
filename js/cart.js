// Baca isi keranjang dari localStorage (tanpa data demo lagi)
let cart = JSON.parse(localStorage.getItem('gadbox_cart')) || [];

cart = cart.map(function (i) {
    if (i && i.gambar) i.gambar = i.gambar.replace(/^(\.\.\/)+/, '')
                          .replace(/^image\//, 'assets/images/');
    return i;
});

const listEl = document.getElementById('cart-list');
const totalEl = document.getElementById('cart-total');
const pilihSemuaEl = document.getElementById('pilihSemua');

function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}

function render() {

    if (cart.length === 0) {
        listEl.innerHTML = '<p class="cart-kosong">Keranjang Anda masih kosong.<br>Silakan pilih produk favorit Anda dulu.</p>';
        totalEl.textContent = 'Rp 0';

        localStorage.setItem('gadbox_cart', '[]');
        localStorage.removeItem('gadbox_order');

        var btnHapus = document.getElementById('btn-hapus');
        var btnLanjut = document.getElementById('btn-lanjut');
        if (btnHapus) btnHapus.style.display = 'none';
        if (btnLanjut) btnLanjut.style.display = 'none';
        return;
   }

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

            '<button type="button" class="item-hapus" data-index="' + i + '" title="Hapus">' +
                '<img src="assets/icons/trash.svg" alt="Hapus" class="ikon-hapus">' +
            '</button>' +
        '</div>';
    }).join('');

    let total = 0;
    cart.forEach(function(item) {
        if (item.dicentang) total += item.harga * item.jumlah;
    });
    totalEl.textContent = formatRupiah(total);

    // Simpan perubahan (jumlah/centang) ke keranjang
    localStorage.setItem('gadbox_cart', JSON.stringify(cart));
}

render();

listEl.addEventListener('click', function(e) {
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

listEl.addEventListener('change', function(e) {
    if (e.target.classList.contains('item-cek')) {
        cart[Number(e.target.dataset.index)].dicentang = e.target.checked;
        render();
    }
});

pilihSemuaEl.addEventListener('change', function() {
    cart.forEach(function(item) { item.dicentang = pilihSemuaEl.checked; });
    render();
});

document.getElementById('btn-hapus').addEventListener('click', function() {
    cart = cart.filter(function(item) { return !item.dicentang; });
    pilihSemuaEl.checked = false;
    render();
});

document.getElementById('btn-lanjut').addEventListener('click', function(e) {
    e.preventDefault();                      
    
    if (cart.length === 0) {
        alert('Keranjang Anda kosong. Silakan pilih produk dulu.');
        window.location.href = 'Home.html';   // balik ke Home
        return;
    }

        const terpilih = cart.filter(function(item) { return item.dicentang; });
    if (terpilih.length === 0) {
        alert('Pilih dulu produk yang mau dibayar.');
        return;
    }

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
        dariCart: true     // tanda bahwa pesanan benar 
    };

    localStorage.setItem('gadbox_order', JSON.stringify(pesanan));
    window.location.href = 'pembayaran.html';
});
