/* api.js – centralised fetch wrapper */

const BASE = '/api';

export async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE}${path}`, { ...options, headers });

    if (res.status === 401) {
        clearAuth();
        window.location.href = '/login.html';
        return;
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        const msg = data.message || `Request failed (${res.status})`;
        throw new Error(msg);
    }

    return data;
}

export function getToken() {
    try {
        const u = JSON.parse(localStorage.getItem('user'));
        return u?.token || null;
    } catch { return null; }
}

export function getUser() {
    try {
        return JSON.parse(localStorage.getItem('user')) || null;
    } catch { return null; }
}

export function clearAuth() {
    localStorage.removeItem('user');
}
