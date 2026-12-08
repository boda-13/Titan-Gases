/* ================================================================
   TITAN GASES – Authentication (client-side demo)
   ================================================================ */

const AUTH_KEY = 'titan_gases_auth_v1';

/**
 * Simple SHA-256 hash with fallback
 */
async function hashPassword(password) {
    const str = 'titan:' + password;
    if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = (h * 33) ^ str.charCodeAt(i);
    return String(h >>> 0);
}

/**
 * Get stored credentials
 */
function getCredentials() {
    try {
        const raw = localStorage.getItem(AUTH_KEY);
        if (raw) return JSON.parse(raw);
    } catch (e) { }
    return null;
}

/**
 * Save credentials
 */
function saveCredentials(obj) {
    try {
        localStorage.setItem(AUTH_KEY, JSON.stringify(obj));
    } catch (e) { }
}

/**
 * Login handler
 */
async function doLogin() {
    const user = $('loginUser').value.trim();
    const pass = $('loginPass').value;
    const errorEl = $('loginError');
    const apiUrl = window.TITAN_CONFIG?.apiUrl;

    if (apiUrl && window.location.protocol !== 'file:') {
        try {
            const response = await fetch(`${apiUrl}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ username: user, password: pass })
            });
            if (response.ok) {
                const auth = await response.json();
                sessionStorage.setItem('titan_logged_in', '1');
                sessionStorage.setItem('titan_api_token', auth.token);
                sessionStorage.setItem('titan_api_user', auth.username);
                if (window.TITAN_CONFIG) window.TITAN_CONFIG.adminToken = auth.token;
                $('loginOverlay').classList.remove('active');
                $('dashApp').style.display = 'block';
                $('loginPass').value = '';
                errorEl.textContent = '';
                initDashboard();
                toast('مرحبًا بك في لوحة الإدارة');
                return;
            }
        } catch (error) {
            console.warn('Railway auth unavailable; using local demo auth.', error);
        }
    }

    const [passHash, defaultHash] = await Promise.all([hashPassword(pass), hashPassword('admin123')]);
    const creds = getCredentials() || { u: 'admin', h: defaultHash };
    if (user === creds.u && passHash === creds.h) {
        sessionStorage.setItem('titan_logged_in', '1');
        $('loginOverlay').classList.remove('active');
        $('dashApp').style.display = 'block';
        $('loginPass').value = '';
        errorEl.textContent = '';
        initDashboard();
        toast('مرحبًا بك في لوحة الإدارة');
    } else {
        errorEl.textContent = 'بيانات الدخول غير صحيحة';
    }
}

/**
 * Logout
 */
function logout() {
    sessionStorage.removeItem('titan_logged_in');
    window.location.href = 'index.html';
}

/**
 * Change password
 */
async function changePassword() {
    const current = $('setCurrentPass').value;
    const newPass = $('setNewPass').value;
    const newPass2 = $('setNewPass2').value;
    const newUser = $('setNewUser').value.trim();

    const [curHash, defaultHash] = await Promise.all([
        hashPassword(current),
        hashPassword('admin123')
    ]);
    const creds = getCredentials() || { u: 'admin', h: defaultHash };

    if (curHash !== creds.h) return toast('كلمة المرور الحالية غير صحيحة');
    if (newPass.length < 6) return toast('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
    if (newPass !== newPass2) return toast('التأكيد غير مطابق');

    const newHash = await hashPassword(newPass);
    saveCredentials({ u: newUser || creds.u, h: newHash });
    logAction('تغيير بيانات الدخول');
    toast('تم حفظ بيانات الدخول');
}

/**
 * Auto-login check
 */
(function autoLogin() {
    if (sessionStorage.getItem('titan_logged_in') === '1') {
        const overlay = $('loginOverlay');
        const dash = $('dashApp');
        if (overlay) overlay.classList.remove('active');
        if (dash) dash.style.display = 'block';
        if (typeof initDashboard === 'function') initDashboard();
    }
})();