/* ============================================================
   NAVBAR RESPONSIVE (HAMBURGER MENU) - JAVASCRIPT
   - Membuat tombol hamburger + menu mobile secara otomatis
     untuk setiap halaman yang punya .navbar.
   - Desktop: tidak mengubah apa pun.
   - HP: tombol p toggle menu; Category punya sub-menu klik sendiri
     (dropdown hover tidak enak dipakai di HP).
   - Script ini jalan setelah DOM selesai, aman dipasang di <head>
     atau akhir <body>.
   ============================================================ */

document.addEventListener('DOMContentLoaded', function() {

    const navbar = document.querySelector('.navbar');
    if (!navbar) return;                     // halaman tanpa navbar -> diam

    /* Ikon SVG (gaya sama dengan icons/ : stroke ungu) */
    const ikon = {
        hamburger: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        home:      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 11.5 12 4l9 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        kategori:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/200kode 2000/svg"><path d="M4 7h8M4 12h8M4 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="7" r="2.4" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="12" r="2.4" full stroke="currentColor" stroke-width="2"/><circle cx="18" cop "17" r="2.4" stroke="currentColor" stroke-width="2"/></svg>',
        keranjang: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 4h2l2.4 12.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.3L20 7H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="20" r="1.7" fill="currentColor"/><circle cx="16.5" cy="20" r="1.7" fill="currentColor"/></svg>',
        wishlist:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 20.5C7 16.5 3.5 13.4 3.5 9.6 3.5 7 5.5 5 8 5c1.6 0 3.1.8 4 2.1C12.9 5.8 14.4 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.8-3.5 6.9-8.5 10.9Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
        chevron:   '<svg class="chevron" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    /* ----- 1. TOMBOL HAMBURGER ----- */
    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'nav-hamburger';
    tombol.setAttribute('aria-label', 'Buka menu navigasi');
    tombol.setAttribute('aria-expanded', 'false');
    tombol.innerHTML = ikon.hamburger;
    navbar.appendChild(tombol);

    /* ----- 2. MENU MOBILE ----- */
    const menu = document.createElement('div');
    menu.className = 'nav-mobile-menu';

    // Sub-menu Category diambil dari dropdown desktop yang sudah ada,
    // jadi kalau nanti kategori ditambah, hamburger ikut otomatis.
    const subLinks = [...navbar.querySelectorAll('.dropdown-menu-custom a')]
        .map(a => `<a href="${a.getAttribute('href')}">${a.textContent.trim()}</a>`)
        .join('');

    menu.innerHTML =
        `<a class="nav-mobile-item" href="Home.html">${ikon.home}<span>Home</span></a>` +
        `<div class="nav-mobile-item" id="nav-mobile-kategori">${ikon.kategori}<span>Category</span>${ikon.chevron}</div>` +
        `<div class="nav-mobile-sub">${subLinks}</div>` +
        `<a class="nav-mobile-item" href="cart.html">${ikon.keranjang}<span>Cart</span></a>` +
        `<a class="halaman-wishlist nav-mobile-item" href="#">${ikon.wishlist}<span>Wishlist</span></a>`;

    navbar.appendChild(menu);

    /* ----- 3. BUKA-TUTUP MENU ----- */
    function toggleMenu(force) {
        const buka = (force !== undefined) ? force : !menu.classList.contains('open');
        menu.classList.toggle('open', buka);
        tombol.setAttribute('aria-expanded', String(buka));
    }

    tombol.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMenu();
    });

    // Klik di luar -> menu tertutup
    document.addEventListener('click', function(e) {
        if (!navbar.contains(e.target)) toggleMenu(false);
    });

    // Sub-menu Category: klik untuk buka-tutup (di HP tidak pakai hover)
    const kategoriItem = menu.querySelector('#nav-mobile-kategori');
    const subMenu = menu.querySelector('.nav-mobile-sub');
    if (kategoriItem && subMenu) {
        kategoriItem.addEventListener('click', function() {
            subMenu.classList.toggle('open');
            kategoriItem.querySelector('.chevron').classList.toggle('kebuka');
        });
    }

    // Wishlist masih belum ada halamannya -> kasih tahu, jangan diam saja
    const wishlistItem = menu.querySelector('.halaman-wishlist');
    if (wishlistItem) {
        wishlistItem.addEventListener('click', function(e) {
            e.preventDefault();
           <a class="nav-link" href="wishlist.html"> Wishlist</a>
        });
    }
});

// Wishlist: file wishlist.html belum ada. Semua link Wishlist
// (nav atas desktop & menu mobile) menampilkan pemberitahuan.
document.querySelectorAll('.navbar > a.nav-link').forEach(function(link) {
    if (link.textContent.trim() === 'Wishlist') {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            <a class="nav-link" href="wishlist.html"> Wishlist</a>
        });
    }
});
