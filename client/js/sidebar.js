/* sidebar.js – populate sidebar user info + logout */
import { getUser, clearAuth } from './api.js';

export function initSidebar(activePath) {
    const user = getUser();
    if (!user) { window.location.href = '/login.html'; return; }

    /* Avatar initial */
    document.querySelectorAll('.sidebar-avatar').forEach(el => {
        el.textContent = user.name?.charAt(0).toUpperCase() || 'U';
    });
    const nameEl  = document.getElementById('sidebar-name');
    const emailEl = document.getElementById('sidebar-email');
    if (nameEl)  nameEl.textContent  = user.name;
    if (emailEl) emailEl.textContent = user.email;

    /* Active link */
    document.querySelectorAll('.nav-link').forEach(a => {
        if (a.dataset.path === activePath) a.classList.add('active');
    });

    /* Logout */
    document.getElementById('btn-logout')?.addEventListener('click', () => {
        clearAuth();
        window.location.href = '/login.html';
    });
}
