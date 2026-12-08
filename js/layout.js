/* ================================================================
   TITAN GASES – Shared Layout (Nav + Footer)
   Injected into every page automatically based on <body data-page="">
   ================================================================ */

/* ================================================================
   1. NAV ITEMS
   ================================================================ */
const NAV_ITEMS = [
    { id: 'home', label: 'الرئيسية', href: 'index.html' },
    { id: 'about', label: 'عن المصنع', href: 'about.html' },
    { id: 'products', label: 'المنتجات', href: 'products.html' },
    { id: 'services', label: 'الخدمات', href: 'services.html' },
    { id: 'factory', label: 'المصنع', href: 'factory.html' },
    { id: 'quality', label: 'الجودة والسلامة', href: 'quality.html' },
    { id: 'gallery', label: 'معرض الصور', href: 'gallery.html' },
    { id: 'quote', label: 'طلب سعر', href: 'quote.html' },
    { id: 'contact', label: 'تواصل معنا', href: 'contact.html' }
];

/* ================================================================
   2. INJECT NAV
   ================================================================ */
function injectNav() {
    const nav = document.getElementById('mainNav');
    if (!nav) return;

    const current = document.body.dataset.page || '';

    nav.innerHTML = `
    <a href="index.html" class="logo">
      <span class="logo-icon">${icon('gas', 22)}</span>
      <span class="logo-text">
        <span class="brand" data-site-brand>TITAN GASES</span>
        <span class="tagline" data-site-tagline>Industrial Gas Filling</span>
      </span>
    </a>

    <div class="nav-links" id="siteNav">
      ${NAV_ITEMS.map(item => `
        <a href="${item.href}" class="${item.id === current ? 'on' : ''}">${item.label}</a>
      `).join('')}
    </div>

    <div class="nav-actions">
      <a href="quote.html" class="btn sm">
        ${icon('plus', 14)} اطلب عرض سعر
      </a>
      <button class="icon-btn" onclick="toggleTheme()" id="themeBtn" aria-label="تبديل المظهر"></button>
      <button class="mobile-menu-btn" onclick="toggleMobileMenu()" aria-label="القائمة" aria-expanded="false" aria-controls="siteNav">
        ${icon('menu', 20)}
      </button>
    </div>
  `;

    // Update theme icon after injecting
    if (typeof updateThemeIcon === 'function') {
        updateThemeIcon();
    }
}

/* ================================================================
   3. INJECT FOOTER
   ================================================================ */
function injectFooter() {
    const footer = document.getElementById('mainFooter');
    if (!footer) return;

    footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <h3 data-site-brand>TITAN GASES</h3>
          <p>مصنع تعبئة وتجارة الغازات الصناعية. البيع بالكيلوجرام. جودة وسلامة منذ 2015.</p>
        </div>
        <div>
          <h4>روابط سريعة</h4>
          <ul>
            <li><a href="about.html">عن المصنع</a></li>
            <li><a href="products.html">المنتجات</a></li>
            <li><a href="services.html">الخدمات</a></li>
            <li><a href="quote.html">طلب سعر</a></li>
            <li><a href="contact.html">تواصل معنا</a></li>
          </ul>
        </div>
        <div>
          <h4>خدماتنا</h4>
          <ul>
            <li>تعبئة أسطوانات العملاء</li>
            <li>تعبئة بالتنك</li>
            <li>توصيل داخل القاهرة</li>
            <li>فحص وصيانة</li>
          </ul>
        </div>
        <div>
          <h4>تواصل</h4>
          <ul>
            <li>📞 <a data-site-phone-link href="tel:+201000000000"><span data-site-phone>0100 000 0000</span></a></li>
            <li>✉️ <a data-site-email href="mailto:info@titangases.com">info@titangases.com</a></li>
            <li data-site-branch1>📍 الفرع الأول: القاهرة، مصر</li>
            <li data-site-branch2>📍 الفرع الثاني: 6 أكتوبر، مصر</li>
            <li>🕒 <span data-site-hours>السبت – الخميس: 8ص – 8م</span></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© 2026 TITAN GASES · جميع الحقوق محفوظة</p>
        <a href="dashboard.html">لوحة الإدارة</a>
      </div>
    </div>
  `;
}

/* ================================================================
   4. AUTO-INJECT ON DOM READY
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
    injectNav();
    injectFooter();

    // Populate any [data-icon] elements after nav/footer are injected
    if (typeof populateIcons === 'function') {
        populateIcons();
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        const nav = document.getElementById('siteNav');
        const menuBtn = document.querySelector('.mobile-menu-btn');
        if (!nav || !menuBtn) return;

        if (!nav.contains(e.target) && !menuBtn.contains(e.target)) {
            toggleMobileMenu(false);
        }
    });

    // Close mobile menu on link click
    const nav = document.getElementById('siteNav');
    if (nav) {
        nav.addEventListener('click', (e) => {
            if (e.target.closest('a')) {
                toggleMobileMenu(false);
            }
        });
    }
});