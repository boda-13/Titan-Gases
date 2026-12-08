/* ================================================================
   TITAN GASES – Site-wide page logic
   Handles per-page rendering based on <body data-page="">
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page || 'home';

    // Home page
    if (page === 'home') {
        renderHeroArt();
        renderProductsPreview();
    }

    // Products page
    if (page === 'products') {
        renderProductsFull();
    }

    // Factory page
    if (page === 'factory') {
        renderFactoryArt();
    }

    // Gallery page
    if (page === 'gallery') {
        renderGallery();
    }
});

/* ============ HERO ART ============ */
function renderHeroArt() {
    const art = document.getElementById('heroArt');
    if (!art) return;
    art.innerHTML = `
    <svg viewBox="0 0 400 300">
      <defs>
        <linearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".25"/>
          <stop offset="1" stop-color="#fff" stop-opacity=".08"/>
        </linearGradient>
      </defs>
      <rect x="40" y="150" width="100" height="60" rx="30" fill="url(#heroGrad)" stroke="#fff" stroke-width="2" stroke-opacity=".4"/>
      <rect x="160" y="130" width="100" height="60" rx="30" fill="url(#heroGrad)" stroke="#fff" stroke-width="2" stroke-opacity=".4"/>
      <rect x="280" y="150" width="100" height="60" rx="30" fill="url(#heroGrad)" stroke="#fff" stroke-width="2" stroke-opacity=".4"/>
      <path d="M90 150V100h240v50" stroke="#D6A85F" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M210 130V80" stroke="#D6A85F" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="60" y="220" width="30" height="50" rx="10" fill="url(#heroGrad)" stroke="#fff" stroke-width="2" stroke-opacity=".4"/>
      <rect x="110" y="220" width="30" height="50" rx="10" fill="url(#heroGrad)" stroke="#fff" stroke-width="2" stroke-opacity=".4"/>
      <rect x="160" y="220" width="30" height="50" rx="10" fill="url(#heroGrad)" stroke="#fff" stroke-width="2" stroke-opacity=".4"/>
      <rect x="20" y="270" width="360" height="10" rx="5" fill="#fff" opacity=".15"/>
    </svg>
  `;
}

/* ============ PRODUCTS PREVIEW (Home) ============ */
function renderProductsPreview() {
    const grid = document.getElementById('productsPreview');
    if (!grid) return;

    const products = [
        { gas: 'N2', desc: 'للتغليف والأغذية واللحام. غاز خامل عالي النقاء.', sizes: '10 كجم / 20 كجم / تنك' },
        { gas: 'AR', desc: 'غاز حماية لللحام الدقيق والصناعات الإلكترونية.', sizes: '20 كجم / تنك' },
        { gas: 'CO2', desc: 'للمشروبات والتبريد والتجميد الصناعي.', sizes: '25 كجم / تنك' }
    ];

    grid.innerHTML = products.map(p => {
        const g = DB.gases[p.gas];
        return `
      <div class="card">
        <div class="product-img">${cylinderSVG(g.color)}</div>
        <h3>${g.name} (${g.symbol})</h3>
        <p>${p.desc}</p>
        <div class="product-meta">
          <span class="text-muted text-sm">${p.sizes}</span>
          <span class="product-price">${g.pricePerKg} ج/كجم</span>
        </div>
      </div>
    `;
    }).join('');
}

/* ============ PRODUCTS FULL (Products page) ============ */
function renderProductsFull() {
    const grid = document.getElementById('productsFull');
    if (!grid) return;

    const products = [
        { gas: 'N2', desc: 'نيتروجين عالي النقاء يستخدم في التغليف، اللحام، والصناعات الغذائية. غاز خامل يمنع الأكسدة.', sizes: '10 كجم / 20 كجم / تنك', uses: 'تغليف، لحام، صناعات غذائية' },
        { gas: 'AR', desc: 'أرجون نقي يستخدم كغاز حماية في اللحام الدقيق (TIG) والصناعات الإلكترونية.', sizes: '20 كجم / تنك', uses: 'لحام دقيق، إلكترونيات' },
        { gas: 'CO2', desc: 'ثاني أكسيد الكربون يستخدم في المشروبات الغازية، التبريد، والتجميد الصناعي.', sizes: '25 كجم / تنك', uses: 'مشروبات، تبريد، تجميد' }
    ];

    grid.innerHTML = products.map(p => {
        const g = DB.gases[p.gas];
        return `
      <div class="card product-full-card">
        <div class="product-img-lg">${cylinderSVG(g.color)}</div>
        <div class="product-full-info">
          <h3>${g.name} <span class="gas-symbol-sm">${g.symbol}</span></h3>
          <p>${p.desc}</p>
          <ul class="product-specs">
            <li><strong>أحجام:</strong> ${p.sizes}</li>
            <li><strong>الاستخدامات:</strong> ${p.uses}</li>
            <li><strong>السعر:</strong> <span class="price-cell">${g.pricePerKg} ج/كجم</span></li>
          </ul>
          <a href="quote.html" class="btn sm mt-2">اطلب هذا الغاز</a>
        </div>
      </div>
    `;
    }).join('');
}

/* ============ FACTORY ART ============ */
function renderFactoryArt() {
    const art = document.getElementById('factoryArt');
    if (!art) return;
    art.innerHTML = tanksArt();
}

/* ============ GALLERY ============ */
function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    const items = [
        { art: tanksArt(), title: 'ساحة التنكات', desc: '4 تنكات تخزين بسعات مختلفة' },
        { art: rackArt(), title: 'مخزن الأسطوانات', desc: 'منطقة تخزين الأسطوانات الممتلئة والفارغة' },
        { art: truckArt(), title: 'أسطول التوريد', desc: 'سيارات نقل مجهزة لنقل الأسطوانات' },
        { art: fillingArt(), title: 'خط التعبئة', desc: 'معدات تعبئة حديثة' },
        { art: scaleArt(), title: 'الوزن الدقيق', desc: 'موازين إلكترونية بالكيلوجرام' },
        { art: qualityArt(), title: 'مراقبة الجودة', desc: 'فحص دوري لكل أسطوانة' }
    ];

    grid.innerHTML = items.map(x => `
    <div class="card gallery-card">
      <div class="gallery-item">${x.art}</div>
      <div class="gallery-info">
        <h3>${x.title}</h3>
        <p>${x.desc}</p>
      </div>
    </div>
  `).join('');
}

/* ============ SVG ILLUSTRATIONS ============ */
function cylinderSVG(color) {
    return `<svg viewBox="0 0 80 120" height="130">
    <rect x="34" y="0" width="12" height="9" rx="2" fill="#93A9BD"/>
    <rect x="26" y="6" width="28" height="12" rx="4" fill="#64798D"/>
    <rect x="14" y="14" width="52" height="102" rx="22" fill="${color}"/>
    <rect x="22" y="24" width="8" height="82" rx="4" fill="#fff" opacity=".22"/>
    <rect x="14" y="58" width="52" height="16" fill="#fff" opacity=".85"/>
    <text x="40" y="70" text-anchor="middle" font-size="10" font-weight="700" fill="#0B1420">GAS</text>
  </svg>`;
}

function tanksArt() {
    let t = '';
    [20, 110, 200].forEach(x => {
        t += `<rect x="${x}" y="70" width="80" height="44" rx="22" fill="#fff" opacity=".95"/>`;
        t += `<rect x="${x + 10}" y="78" width="14" height="28" rx="7" fill="#D6A85F" opacity=".25"/>`;
        t += `<rect x="${x + 16}" y="114" width="6" height="22" fill="#9DB6CC"/>`;
        t += `<rect x="${x + 58}" y="114" width="6" height="22" fill="#9DB6CC"/>`;
    });
    return `<svg viewBox="0 0 300 160">
    <rect y="136" width="300" height="24" rx="6" fill="#0B2540" opacity=".3"/>
    <path d="M60 70V40h180V70M150 40V22" stroke="#E7C98F" stroke-width="5" fill="none"/>
    ${t}
  </svg>`;
}

function rackArt() {
    const colors = ['#D6A85F', '#E7C98F', '#FAF7F2'];
    let t = '';
    for (let i = 0; i < 6; i++) {
        const x = 12 + i * 48;
        t += `<rect x="${x + 10}" y="16" width="16" height="10" rx="3" fill="#9DB6CC"/>`;
        t += `<rect x="${x}" y="24" width="36" height="100" rx="16" fill="${colors[i % 3]}"/>`;
        t += `<rect x="${x}" y="60" width="36" height="12" fill="#0B1420" opacity=".22"/>`;
    }
    return `<svg viewBox="0 0 300 140">
    <rect y="124" width="300" height="16" rx="6" fill="#0B2540" opacity=".3"/>
    ${t}
  </svg>`;
}

function truckArt() {
    const wheels = [60, 110, 236].map(x =>
        `<circle cx="${x}" cy="106" r="13" fill="#0B2540"/><circle cx="${x}" cy="106" r="5" fill="#9DB6CC"/>`
    ).join('');
    return `<svg viewBox="0 0 300 140">
    <rect y="118" width="300" height="22" rx="6" fill="#0B2540" opacity=".3"/>
    <rect x="20" y="40" width="170" height="60" rx="14" fill="#fff"/>
    <rect x="32" y="52" width="146" height="14" rx="7" fill="#D6A85F" opacity=".28"/>
    <path d="M196 56h40l30 30v14h-70z" fill="#E7C98F"/>
    <rect x="238" y="64" width="18" height="14" rx="3" fill="#fff" opacity=".85"/>
    ${wheels}
  </svg>`;
}

function fillingArt() {
    return `<svg viewBox="0 0 300 140">
    <rect y="124" width="300" height="16" rx="6" fill="#0B2540" opacity=".3"/>
    <rect x="40" y="40" width="80" height="80" rx="10" fill="#fff" opacity=".95"/>
    <rect x="50" y="50" width="60" height="30" rx="6" fill="#D6A85F" opacity=".3"/>
    <circle cx="80" cy="95" r="8" fill="#D6A85F"/>
    <rect x="160" y="60" width="30" height="60" rx="10" fill="#E7C98F"/>
    <rect x="200" y="60" width="30" height="60" rx="10" fill="#D6A85F"/>
    <path d="M120 70h40" stroke="#fff" stroke-width="3" stroke-opacity=".6"/>
  </svg>`;
}

function scaleArt() {
    return `<svg viewBox="0 0 300 140">
    <rect y="124" width="300" height="16" rx="6" fill="#0B2540" opacity=".3"/>
    <rect x="100" y="100" width="100" height="10" rx="5" fill="#fff" opacity=".95"/>
    <rect x="130" y="40" width="40" height="60" rx="20" fill="#fff" opacity=".95"/>
    <circle cx="150" cy="30" r="12" fill="#D6A85F"/>
    <path d="M120 80h60" stroke="#D6A85F" stroke-width="2"/>
  </svg>`;
}

function qualityArt() {
    return `<svg viewBox="0 0 300 140">
    <rect y="124" width="300" height="16" rx="6" fill="#0B2540" opacity=".3"/>
    <circle cx="150" cy="65" r="40" fill="none" stroke="#D6A85F" stroke-width="4"/>
    <path d="M130 65l15 15 30-30" stroke="#D6A85F" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

/* ============ QUOTE FORM ============ */
function submitQuote(event) {
    event.preventDefault();
    const name = document.getElementById('quoteName').value.trim();
    const phone = document.getElementById('quotePhone').value.trim();
    if (!name || !phone) return toast('يرجى ملء الاسم والهاتف');

    if (!DB.contactMessages) DB.contactMessages = [];
    DB.contactMessages.push({
        id: Date.now(),
        name,
        phone,
        email: document.getElementById('quoteEmail')?.value || '',
        gas: document.getElementById('quoteGas').value,
        qty: document.getElementById('quoteQty').value,
        ownCyl: document.getElementById('quoteOwnCyl').value,
        service: document.getElementById('quoteService').value,
        location: document.getElementById('quoteLocation')?.value || '',
        notes: document.getElementById('quoteNotes').value,
        branch: document.getElementById('quoteBranch')?.value || '',
        date: today(),
        status: 'new'
    });
    saveData(DB);

    toast('✓ تم استلام طلبك. سنتواصل معك خلال ساعات العمل.');
    document.getElementById('quoteForm').reset();

    // Scroll to top of form
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
