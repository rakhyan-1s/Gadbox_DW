
// =====================================
// GADBOX WISHLIST
// =====================================

const WISHLIST_KEY = "gadbox_wishlist";

// Mengambil data Wishlist
function getWishlist() {
    return JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
    );
}

// Menyimpan data Wishlist
function saveWishlist(data) {
    localStorage.setItem(
        WISHLIST_KEY,
        JSON.stringify(data)
    );

    updateWishlistCount();
}

// Mengecek apakah produk sudah disukai
function isLiked(id) {
    return getWishlist().some(item => item.id === id);
}

// Menambahkan atau menghapus Wishlist
function toggleWishlist(product) {
    let wishlist = getWishlist();

    const index = wishlist.findIndex(
        item => item.id === product.id
    );

    if (index !== -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push(product);
    }

    saveWishlist(wishlist);

    return index === -1;
}

// =====================================
// FORMAT HARGA
// =====================================

function formatHarga(harga) {
    return "Rp " + Number(harga).toLocaleString("id-ID");
}

// =====================================
// MEMBUAT TOMBOL LOVE
// =====================================

function buatTombolLove(product, className = "") {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "wishlist-heart " + className;

    button.innerHTML = isLiked(product.id) ? "♥" : "♡";

    button.classList.toggle(
        "liked",
        isLiked(product.id)
    );

    button.setAttribute(
        "aria-label",
        "Tambahkan ke Wishlist"
    );

    button.setAttribute(
        "aria-pressed",
        isLiked(product.id)
    );

    button.addEventListener("click", function(event) {

        event.preventDefault();
        event.stopPropagation();

        const added = toggleWishlist(product);

        button.innerHTML = added ? "♥" : "♡";

        button.classList.toggle("liked", added);

        button.setAttribute("aria-pressed", added);

        button.setAttribute(
            "aria-label",
            added ? "Hapus dari Wishlist" : "Tambahkan ke Wishlist"
        );

    });

    return button;
}

// =====================================
// TOMBOL LOVE PADA KARTU HP
// Home, iPhone, Samsung
// =====================================

function pasangWishlistKartu() {

    const cards = document.querySelectorAll(".kategori-item");

    cards.forEach(card => {

        const link = card.getAttribute("href");
        const gambar = card.querySelector("img");

        const nama = card.querySelector(
            ".span-p-merk, span"
        );

        const harga = card.querySelector(
            ".span-p-harga, .span-p"
        );

        if (!link || !gambar || !nama) return;

        const product = {
            id: link,
            nama: nama.textContent.trim(),
            harga: harga ? harga.textContent.trim() : "",
            gambar: gambar.getAttribute("src"),
            link: link
        };

        card.style.position = "relative";

        const button = buatTombolLove(product);

        card.appendChild(button);

    });
}

// =====================================
// TOMBOL LOVE PADA DETAIL HP
// =====================================

function pasangWishlistDetail() {

    const judul = document.getElementById("judul");
    const gambar = document.getElementById("gambar-produk");
    const harga = document.getElementById("harga");
    const tempat = document.querySelector(".produk-kiri");

    if (!judul || !gambar || !tempat) return;

    const product = {

        id: window.location.pathname.split("/").pop(),

        nama: judul.textContent.trim(),

        harga: harga ? harga.textContent.trim() : "",

        gambar: gambar.getAttribute("src"),

        link: window.location.pathname.split("/").pop()

    };

    tempat.style.position = "relative";

    const button = buatTombolLove(
        product,
        "wishlist-detail"
    );

    tempat.appendChild(button);
}

// =====================================
// JUMLAH WISHLIST PADA NAVBAR
// =====================================

function updateWishlistCount() {

    const jumlah = getWishlist().length;

    document.querySelectorAll(".navbar a").forEach(link => {

        if (
            link.textContent.trim().toLowerCase().includes("wishlist")
        ) {

            link.innerHTML = `Wishlist (${jumlah})`;

            link.href = "wishlist.html";

        }

    });

}

// =====================================
// JALANKAN FITUR
// =====================================

document.addEventListener("DOMContentLoaded", function() {

    pasangWishlistKartu();

    pasangWishlistDetail();

    updateWishlistCount();

});
