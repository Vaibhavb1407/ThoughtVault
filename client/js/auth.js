/* auth.js – login, register, logout page logic */
import { apiFetch, getUser, clearAuth } from './api.js';
import { toastError, toastSuccess } from './toast.js';

/* ── Guard: redirect to dashboard if already logged in ───── */
if (getUser()) {
    window.location.href = '/dashboard.html';
}

/* ── Login form ───────────────────────────────────────────── */
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = loginForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span>';

        try {
            const data = await apiFetch('/auth/login', {
                method: 'POST',
                body: JSON.stringify({
                    email: document.getElementById('email').value.trim(),
                    password: document.getElementById('password').value,
                }),
            });
            localStorage.setItem('user', JSON.stringify(data));
            window.location.href = '/dashboard.html';
        } catch (err) {
            toastError(err.message || 'Login failed. Check your credentials.');
            btn.disabled = false;
            btn.textContent = 'Sign In';
        }
    });
}

/* ── Register form ────────────────────────────────────────── */
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = registerForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span>';

        try {
            const data = await apiFetch('/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: document.getElementById('name').value.trim(),
                    email: document.getElementById('email').value.trim(),
                    password: document.getElementById('password').value,
                }),
            });
            localStorage.setItem('user', JSON.stringify(data));
            toastSuccess('Account created! Redirecting…');
            setTimeout(() => window.location.href = '/dashboard.html', 800);
        } catch (err) {
            toastError(err.message || 'Registration failed.');
            btn.disabled = false;
            btn.textContent = 'Create Account';
        }
    });
}
