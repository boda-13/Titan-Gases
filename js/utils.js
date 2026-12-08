/* ================================================================
   TITAN GASES – Utilities v2.0
   ================================================================ */

const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const fmt = n => Math.round(n || 0).toLocaleString('en-US');
const fmtDec = (n, d) => (n || 0).toFixed(d || 1);

const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = n => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
};

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

/* ===== Toast ===== */
function toast(msg, duration) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), duration || 2800);
}

/* ===== Theme ===== */
function toggleTheme() {
    const root = document.documentElement;
    const current = root.getAttribute('data-theme');
    let next;
    if (current === 'dark') next = 'light';
    else if (current === 'light') next = 'dark';
    else next = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    root.style.colorScheme = next;
    localStorage.setItem('titan_theme', next);
    updateThemeIcon();
}

function updateThemeIcon() {
    const btn = $('themeBtn');
    if (!btn) return;
    const root = document.documentElement;
    const isDark = root.getAttribute('data-theme') === 'dark' ||
        (!root.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    btn.innerHTML = isDark ? icon('sun', 18) : icon('moon', 18);
    btn.setAttribute('aria-label', isDark ? 'الوضع النهاري' : 'الوضع الليلي');
}

function initTheme() {
    const saved = localStorage.getItem('titan_theme');
    const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const mode = saved === 'dark' || saved === 'light' ? saved : preferred;
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.style.colorScheme = mode;
    updateThemeIcon();
}

/* ===== Mobile menu ===== */
function toggleMobileMenu(force) {
    const nav = $('siteNav');
    const btn = document.querySelector('.mobile-menu-btn');
    if (!nav || !btn) return;

    const open = typeof force === 'boolean'
        ? force
        : !nav.classList.contains('open');

    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'القائمة');

    if (open) {
        nav.querySelector('a')?.focus({ preventScroll: true });
    }
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') toggleMobileMenu(false);
});

/* ===== Scroll reveal ===== */
function initScrollReveal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    $$('.reveal').forEach(el => observer.observe(el));
}

/* ===== Modern scroll and reveal enhancements ===== */
const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
document.addEventListener('DOMContentLoaded', () => {
    document.body.append(scrollProgress);
    const nav = document.querySelector('.nav');
    const updateScrollUI = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? window.scrollY / max : 0;
        scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
        nav?.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();
});

/* ===== Number Animation ===== */
function animateNumberElement(el) {
    const text = el.textContent.trim();
    const match = text.match(/^([\d,.]+)(.*)$/);
    if (!match) return;
    const suffix = match[2];
    const target = Number(match[1].replace(/,/g, ''));
    if (!Number.isFinite(target)) return;
    const duration = 900;
    const started = performance.now();
    const tick = now => {
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target >= 100 ? Math.round(target * eased) : (target * eased).toFixed(1);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.stat-value').forEach(el => {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(entries => {
                if (entries[0].isIntersecting) {
                    animateNumberElement(el);
                    observer.disconnect();
                }
            }, { threshold: .5 });
            observer.observe(el);
        }
    });
});

/* ===== Auto-init ===== */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initTheme();
        initScrollReveal();
    });
} else {
    initTheme();
    initScrollReveal();
}