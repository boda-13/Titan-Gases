/* ================================================================
   TITAN GASES – Editable Website Settings
   ================================================================ */

const TITAN_SETTINGS_KEY = 'titan_gases_site_settings_v1';

const DEFAULT_SITE_SETTINGS = {
    brandName: 'TITAN GASES',
    brandTagline: 'Industrial Gas Filling',
    phone: '0100 000 0000',
    phoneLink: '+201000000000',
    whatsapp: '201000000000',
    email: 'info@titangases.com',
    workingHours: 'السبت – الخميس: 8ص – 8م',
    branch1Name: 'الفرع الأول',
    branch1Address: 'القاهرة، مصر',
    branch2Name: 'الفرع الثاني',
    branch2Address: '6 أكتوبر، مصر',
    heroBadge: 'مصنع تعبئة غازات · منذ 2015',
    heroTitle: 'نعبئ غازاتك بالكيلو، بدقة.',
    heroDescription: 'نيتروجين، أرجون، ثاني أكسيد الكربون. أحضر أسطوانتك، نفحصها، نعبئها، ونوزننا أمامك — بفاتورة موثقة لكل جرام.',
    ctaTitle: 'جاهز لتعبئة أسطواناتك؟',
    ctaDescription: 'اطلب عرض سعر الآن — الرد خلال ساعات العمل.',
    accentColor: '#D4A056',
    primaryColor: '#0B1420',
    surfaceColor: '#0B1420',
    stat1Value: '03+',
    stat1Label: 'أنواع غازات',
    stat2Value: '04',
    stat2Label: 'تنكات تخزين',
    stat3Value: '5K',
    stat3Label: 'كجم / يوم',
    stat4Value: '100%',
    stat4Label: 'فواتير موثقة',
    featuresTitle: 'دقة في كل كيلوجرام',
    featuresDescription: 'نعمل بمعايير صناعية صارمة، ونلتزم بوزن دقيق لكل أسطوانة.',
    stepsTitle: 'رحلة الغاز',
    stepsDescription: 'أربع خطوات — من لحظة وصولك حتى استلام أسطوانتك.'
};

function getSiteSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(TITAN_SETTINGS_KEY) || '{}');
        return { ...DEFAULT_SITE_SETTINGS, ...saved };
    } catch (error) {
        return { ...DEFAULT_SITE_SETTINGS };
    }
}

async function fetchSiteSettings() {
    const apiUrl = window.TITAN_CONFIG?.apiUrl;
    if (!apiUrl) return getSiteSettings();
    try {
        const response = await fetch(`${apiUrl}/api/settings`, { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error('settings unavailable');
        const server = await response.json();
        if (!server) return getSiteSettings();
        const normalized = {
            brandName: server.brand_name,
            brandTagline: server.brand_tagline,
            phone: server.phone,
            phoneLink: server.phone_link,
            whatsapp: server.whatsapp,
            email: server.email,
            workingHours: server.working_hours,
            branch1Name: server.branch1_name,
            branch1Address: server.branch1_address,
            branch2Name: server.branch2_name,
            branch2Address: server.branch2_address,
            heroBadge: server.hero_badge,
            heroTitle: server.hero_title,
            heroDescription: server.hero_description,
            ctaTitle: server.cta_title,
            ctaDescription: server.cta_description,
            accentColor: server.accent_color,
            primaryColor: server.primary_color,
            surfaceColor: server.surface_color
        };
        localStorage.setItem(TITAN_SETTINGS_KEY, JSON.stringify(normalized));
        return normalized;
    } catch (error) {
        return getSiteSettings();
    }
}

async function saveSiteSettings(settings) {
    const merged = { ...getSiteSettings(), ...settings };
    localStorage.setItem(TITAN_SETTINGS_KEY, JSON.stringify(merged));
    const apiUrl = window.TITAN_CONFIG?.apiUrl;
    const token = window.TITAN_CONFIG?.adminToken;
    if (apiUrl && token) {
        try {
            const response = await fetch(`${apiUrl}/api/settings`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(merged)
            });
            if (!response.ok) throw new Error('settings save failed');
        } catch (error) {
            console.warn('Settings saved locally; Railway unavailable.', error);
        }
    }
    applySiteSettings();
    return merged;
}

function resetSiteSettings() {
    localStorage.removeItem(TITAN_SETTINGS_KEY);
    applySiteSettings();
    return { ...DEFAULT_SITE_SETTINGS };
}

function applySiteSettings() {
    const settings = getSiteSettings();
    const root = document.documentElement;
    root.style.setProperty('--accent', settings.accentColor);
    root.style.setProperty('--navy-900', settings.primaryColor);
    root.style.setProperty('--bg', settings.surfaceColor);
    root.style.setProperty('--bg-alt', settings.surfaceColor);
    root.style.setProperty('--bg-elevated', settings.surfaceColor);
    root.style.setProperty('--bg-inverse', settings.primaryColor);

    document.querySelectorAll('[data-site-brand]').forEach(el => el.textContent = settings.brandName);
    document.querySelectorAll('[data-site-tagline]').forEach(el => el.textContent = settings.brandTagline);
    document.querySelectorAll('[data-site-phone]').forEach(el => el.textContent = settings.phone);
    document.querySelectorAll('[data-site-phone-link]').forEach(el => el.href = `tel:${settings.phoneLink}`);
    document.querySelectorAll('[data-site-whatsapp]').forEach(el => el.href = `https://wa.me/${settings.whatsapp}`);
    document.querySelectorAll('[data-site-email]').forEach(el => { el.textContent = settings.email; el.href = `mailto:${settings.email}`; });
    document.querySelectorAll('[data-site-hours]').forEach(el => el.textContent = settings.workingHours);
    document.querySelectorAll('[data-site-branch1]').forEach(el => el.textContent = `${settings.branch1Name}: ${settings.branch1Address}`);
    document.querySelectorAll('[data-site-branch2]').forEach(el => el.textContent = `${settings.branch2Name}: ${settings.branch2Address}`);
    document.querySelectorAll('[data-site-hero-badge]').forEach(el => el.textContent = settings.heroBadge);
    document.querySelectorAll('[data-site-hero-title]').forEach(el => el.textContent = settings.heroTitle);
    document.querySelectorAll('[data-site-hero-description]').forEach(el => el.textContent = settings.heroDescription);
    document.querySelectorAll('[data-site-cta-title]').forEach(el => el.textContent = settings.ctaTitle);
    document.querySelectorAll('[data-site-cta-description]').forEach(el => el.textContent = settings.ctaDescription);
    document.querySelectorAll('[data-site-stat1-value]').forEach(el => el.textContent = settings.stat1Value);
    document.querySelectorAll('[data-site-stat1-label]').forEach(el => el.textContent = settings.stat1Label);
    document.querySelectorAll('[data-site-stat2-value]').forEach(el => el.textContent = settings.stat2Value);
    document.querySelectorAll('[data-site-stat2-label]').forEach(el => el.textContent = settings.stat2Label);
    document.querySelectorAll('[data-site-stat3-value]').forEach(el => el.textContent = settings.stat3Value);
    document.querySelectorAll('[data-site-stat3-label]').forEach(el => el.textContent = settings.stat3Label);
    document.querySelectorAll('[data-site-stat4-value]').forEach(el => el.textContent = settings.stat4Value);
    document.querySelectorAll('[data-site-stat4-label]').forEach(el => el.textContent = settings.stat4Label);
    document.querySelectorAll('[data-site-features-title]').forEach(el => el.textContent = settings.featuresTitle);
    document.querySelectorAll('[data-site-features-description]').forEach(el => el.textContent = settings.featuresDescription);
    document.querySelectorAll('[data-site-steps-title]').forEach(el => el.textContent = settings.stepsTitle);
    document.querySelectorAll('[data-site-steps-description]').forEach(el => el.textContent = settings.stepsDescription);

    document.querySelectorAll('a[href^="tel:"]').forEach(el => el.href = `tel:${settings.phoneLink}`);
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(el => el.href = `https://wa.me/${settings.whatsapp}`);
    document.querySelectorAll('a[href^="mailto:"]').forEach(el => el.href = `mailto:${settings.email}`);
}

window.addEventListener('DOMContentLoaded', async () => {
    const storedToken = sessionStorage.getItem('titan_api_token');
    if (storedToken && window.TITAN_CONFIG) window.TITAN_CONFIG.adminToken = storedToken;

    const serverSettings = await fetchSiteSettings();
    if (serverSettings) applySiteSettings();
});
