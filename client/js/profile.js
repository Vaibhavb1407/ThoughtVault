/* profile.js – profile view/edit and thought stats */
import { apiFetch, getUser } from './api.js';
import { initSidebar } from './sidebar.js';
import { toastSuccess, toastError } from './toast.js';

initSidebar('/profile');

const user = getUser();
let isEditing = false;
let allThoughts = [];

/* ── Populate header avatar ───────────────────────────────── */
const avatarEl = document.getElementById('profile-avatar');
const nameEl   = document.getElementById('profile-name');
const memberEl = document.getElementById('profile-member');

if (avatarEl) avatarEl.textContent = user?.name?.charAt(0).toUpperCase() || 'U';
if (nameEl)   nameEl.textContent   = user?.name;
if (memberEl) memberEl.textContent = `Member since ${new Date(user?.createdAt || Date.now()).toLocaleDateString()}`;

/* ── Form fields ──────────────────────────────────────────── */
const inputName     = document.getElementById('p-name');
const inputEmail    = document.getElementById('p-email');
const inputPassword = document.getElementById('p-password');
const passwordWrap  = document.getElementById('password-wrap');
const btnEdit       = document.getElementById('btn-edit-profile');
const btnSave       = document.getElementById('btn-save-profile');
const btnCancel     = document.getElementById('btn-cancel-edit');
const profileForm   = document.getElementById('profile-form');

if (user) {
    inputName.value  = user.name;
    inputEmail.value = user.email;
}

function setEditMode(on) {
    isEditing = on;
    [inputName, inputEmail].forEach(el => {
        el.disabled = !on;
        el.classList.toggle('form-input-disabled', !on);
    });
    passwordWrap.style.display = on ? 'block' : 'none';
    btnEdit.style.display   = on ? 'none'  : 'inline-flex';
    btnSave.style.display   = on ? 'inline-flex' : 'none';
    btnCancel.style.display = on ? 'inline-flex' : 'none';
    if (!on) inputPassword.value = '';
}

btnEdit?.addEventListener('click',   () => setEditMode(true));
btnCancel?.addEventListener('click', () => { setEditMode(false); inputName.value = user.name; inputEmail.value = user.email; });

profileForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnSave.disabled = true;
    btnSave.innerHTML = '<span class="spinner"></span>';

    const payload = {
        name:     inputName.value.trim(),
        email:    inputEmail.value.trim(),
        password: inputPassword.value || undefined,
    };

    try {
        const updated = await apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) });
        const stored  = getUser();
        localStorage.setItem('user', JSON.stringify({ ...stored, ...updated }));
        toastSuccess('Profile updated successfully!');
        setEditMode(false);

        /* Refresh sidebar name */
        document.querySelectorAll('.sidebar-name-text').forEach(el => el.textContent = updated.name);
    } catch (err) {
        toastError(err.message || 'Failed to update profile.');
    } finally {
        btnSave.disabled = false;
        btnSave.innerHTML = `
          <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20"><path d="M17 3H7l-4 4v10a1 1 0 001 1h13a1 1 0 001-1V4a1 1 0 00-1-1zM9 15H7v-2h2v2zm4 0h-2v-2h2v2zm2-8H5V5h10v2z"/></svg>
          Save Changes`;
    }
});

/* ── Stats ────────────────────────────────────────────────── */
async function loadStats() {
    try {
        allThoughts = await apiFetch('/thoughts');
        const total  = allThoughts.length;
        const tags   = new Set(allThoughts.flatMap(t => (t.tags || []).map(x => x.toLowerCase())));
        const counts = { happy: 0, sad: 0, motivated: 0, neutral: 0 };
        allThoughts.forEach(t => { if (counts[t.mood] !== undefined) counts[t.mood]++; });

        document.getElementById('stat-total').textContent = total;
        document.getElementById('stat-tags').textContent  = tags.size;

        /* Mood bars */
        Object.entries(counts).forEach(([mood, count]) => {
            const bar = document.getElementById(`bar-${mood}`);
            const cnt = document.getElementById(`cnt-${mood}`);
            if (bar) bar.style.width = total ? `${(count / total) * 100}%` : '0%';
            if (cnt) cnt.textContent = count;
        });

        const moodColors = { happy: '#f59e0b', sad: '#60a5fa', motivated: '#10b981', neutral: '#8b8ba8' };
        Object.entries(moodColors).forEach(([mood, color]) => {
            const bar = document.getElementById(`bar-${mood}`);
            if (bar) bar.style.background = color;
        });
    } catch (err) {
        console.error('Failed to load stats', err);
    }
}

setEditMode(false);
loadStats();
