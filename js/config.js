window.TITAN_CONFIG = {
    apiUrl: window.location.hostname === 'localhost' || window.location.protocol === 'file:'
        ? 'http://localhost:8080'
        : (document.querySelector('meta[name="titan-api-url"]')?.content || 'https://YOUR-RAILWAY-SERVICE.up.railway.app'),
    adminToken: ''
};
