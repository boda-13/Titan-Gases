/* ================================================================
   TITAN GASES – Products Page Logic
   Professional product grid with filters + detailed cards
   ================================================================ */

/* ================================================================
   1. PRODUCT DATA
   ================================================================ */
const PRODUCTS = [
    {
        id: 'N2',
        symbol: 'N₂',
        name: 'نيتروجين',
        nameEn: 'Nitrogen',
        price: 30,
        priceUnit: 'ج / كجم',
        desc: 'غاز خامل عالي النقاء يُستخدم في التغليف، اللحام، والصناعات الغذائية. يمنع الأكسدة ويحافظ على جودة المنتجات.',
        sizes: '10 / 20 كجم / تنك',
        purity: '99.9%',
        pressure: '150 بار',
        category: 'industrial',
        badge: null,
        color: '#3A7BD5',
        colorDark: '#2A5BA0',
        uses: ['تغليف غذائي', 'لحام TIG', 'صناعات كيميائية']
    },
    {
        id: 'AR',
        symbol: 'Ar',
        name: 'أرجون',
        nameEn: 'Argon',
        price: 50,
        priceUnit: 'ج / كجم',
        desc: 'غاز نبيل عالي النقاء يُستخدم كغاز حماية في اللحام الدقيق (TIG) والصناعات الإلكترونية. يوفر حماية كاملة لمنطقة اللحام.',
        sizes: '20 كجم / تنك',
        purity: '99.99%',
        pressure: '200 بار',
        category: 'specialty',
        badge: 'مميز',
        color: '#8B5CF6',
        colorDark: '#6D28D9',
        uses: ['لحام TIG', 'إلكترونيات', 'معادن دقيقة']
    },
    {
        id: 'CO2',
        symbol: 'CO₂',
        name: 'ثاني أكسيد الكربون',
        nameEn: 'Carbon Dioxide',
        price: 18,
        priceUnit: 'ج / كجم',
        desc: 'يُستخدم في المشروبات الغازية، التبريد، والتجميد الصناعي. متوفر بحالة سائلة أو غازية حسب الاستخدام.',
        sizes: '25 كجم / تنك',
        purity: '99.5%',
        pressure: '60 بار',
        category: 'food',
        badge: 'الأكثر طلبًا',
        color: '#059669',
        colorDark: '#047857',
        uses: ['مشروبات غازية', 'تبريد صناعي', 'تجميد سريع']
    }
];

/* ================================================================
   2. STATE
   ================================================================ */
let currentFilter = 'all';

/* ================================================================
   3. INIT
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
    initFilters();
    renderProducts();
});

/* ================================================================
   4. FILTERS
   ================================================================ */
function initFilters() {
    const buttons = document.querySelectorAll('#productFilters .filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderProducts();
        });
    });
}

/* ================================================================
   5. RENDER PRODUCTS
   ================================================================ */
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const countEl = document.getElementById('productsCount');
    if (!grid) return;

    // Filter
    const filtered = currentFilter === 'all'
        ? PRODUCTS
        : PRODUCTS.filter(p => p.id === currentFilter);

    // Update count
    if (countEl) countEl.textContent = filtered.length;

    // Empty state
    if (filtered.length === 0) {
        grid.innerHTML = `
      <div class="products-empty">
        <p>لا توجد منتجات مطابقة للفلتر المحدد.</p>
        <button class="btn secondary sm" onclick="resetFilter()">عرض الكل</button>
      </div>
    `;
        return;
    }

    // Render
    grid.innerHTML = filtered.map((product, index) => {
        const isFeatured = index === 0 && filtered.length === 1;
        return isFeatured
            ? renderFeaturedCard(product)
            : renderProductCard(product);
    }).join('');
}

function resetFilter() {
    currentFilter = 'all';
    document.querySelectorAll('#productFilters .filter-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.filter === 'all');
    });
    renderProducts();
}

/* ================================================================
   6. PRODUCT CARD (standard)
   ================================================================ */
function renderProductCard(product) {
    return `
    <article class="product-card">
      <!-- VISUAL -->
      <div class="product-visual">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <span class="product-symbol">${product.symbol}</span>
        ${renderCylinderSVG(product.color, product.colorDark)}
      </div>

      <!-- BODY -->
      <div class="product-body">
        <div class="product-header">
          <h3>
            ${product.name}
            <small>${product.nameEn}</small>
          </h3>
        </div>

        <p class="product-desc">${product.desc}</p>

        <!-- SPECS -->
        <div class="product-specs-grid">
          <div class="spec-item">
            <span class="spec-label">الأحجام</span>
            <span class="spec-value">${product.sizes}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">النقاء</span>
            <span class="spec-value">${product.purity}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">الضغط</span>
            <span class="spec-value">${product.pressure}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">النوع</span>
            <span class="spec-value">${getCategoryLabel(product.category)}</span>
          </div>
        </div>

        <!-- FOOTER -->
        <div class="product-footer">
          <div class="product-price-block">
            <span class="product-price-label">سعر الكيلو</span>
            <span class="product-price">
              ${product.price} <small>${product.priceUnit}</small>
            </span>
          </div>
          <a href="quote.html?gas=${product.id}" class="product-cta">
            اطلب الآن
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </a>
        </div>
      </div>
    </article>
  `;
}

/* ================================================================
   7. FEATURED CARD (single product view)
   ================================================================ */
function renderFeaturedCard(product) {
    return `
    <article class="product-card product-card-featured">
      <div class="product-visual">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <span class="product-symbol">${product.symbol}</span>
        ${renderCylinderSVG(product.color, product.colorDark)}
      </div>

      <div class="product-body">
        <div class="product-header">
          <h3>
            ${product.name}
            <small>${product.nameEn}</small>
          </h3>
        </div>

        <p class="product-desc">${product.desc}</p>

        <div class="product-specs-grid">
          <div class="spec-item">
            <span class="spec-label">الأحجام</span>
            <span class="spec-value">${product.sizes}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">النقاء</span>
            <span class="spec-value">${product.purity}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">الضغط</span>
            <span class="spec-value">${product.pressure}</span>
          </div>
        </div>

        <div class="product-footer">
          <div class="product-price-block">
            <span class="product-price-label">سعر الكيلو</span>
            <span class="product-price">
              ${product.price} <small>${product.priceUnit}</small>
            </span>
          </div>
          <a href="quote.html?gas=${product.id}" class="product-cta">
            اطلب الآن
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </a>
        </div>
      </div>
    </article>
  `;
}

/* ================================================================
   8. CYLINDER SVG (professional, with gradient + shading)
   ================================================================ */
function renderCylinderSVG(color, colorDark) {
    const id = 'grad_' + Math.random().toString(36).slice(2, 8);
    return `
    <svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${id}_body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="${colorDark}"/>
          <stop offset="0.5" stop-color="${color}"/>
          <stop offset="1" stop-color="${colorDark}"/>
        </linearGradient>
        <linearGradient id="${id}_highlight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0.4"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
      </defs>

      <!-- Shadow -->
      <ellipse cx="60" cy="190" rx="40" ry="6" fill="#0B1420" opacity="0.15"/>

      <!-- Neck -->
      <rect x="50" y="20" width="20" height="14" rx="3" fill="#4A4A4A"/>
      <rect x="46" y="14" width="28" height="10" rx="3" fill="#6B6B6B"/>

      <!-- Valve -->
      <rect x="55" y="6" width="10" height="10" rx="2" fill="#3A3A3A"/>
      <rect x="52" y="4" width="16" height="4" rx="2" fill="#5A5A5A"/>

      <!-- Body -->
      <rect x="30" y="34" width="60" height="152" rx="28" fill="url(#${id}_body)"/>

      <!-- Highlight (left side) -->
      <rect x="36" y="44" width="10" height="130" rx="5" fill="url(#${id}_highlight)"/>

      <!-- Label band -->
      <rect x="30" y="100" width="60" height="24" fill="#fff" opacity="0.92"/>
      <text x="60" y="116" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="800" fill="${colorDark}">GAS</text>

      <!-- Top rim -->
      <rect x="30" y="34" width="60" height="8" rx="4" fill="${colorDark}" opacity="0.5"/>

      <!-- Bottom rim -->
      <rect x="30" y="178" width="60" height="8" rx="4" fill="${colorDark}" opacity="0.6"/>
    </svg>
  `;
}

/* ================================================================
   9. HELPERS
   ================================================================ */
function getCategoryLabel(cat) {
    const labels = {
        industrial: 'صناعي',
        specialty: 'متخصص',
        food: 'غذائي'
    };
    return labels[cat] || 'صناعي';
}

/* ================================================================
   10. HANDLE URL PARAM (pre-select gas in quote page)
   ================================================================ */
// When user clicks "اطلب الآن", they go to quote.html?gas=N2
// The quote page will read this param and pre-select the gas