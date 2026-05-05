/* dashboard.js – thoughts CRUD, search, filter */
import { apiFetch, getUser } from './api.js';
import { initSidebar } from './sidebar.js';
import { toastSuccess, toastError } from './toast.js';

initSidebar('/');

let thoughts = [];
let editingId = null;

/* ── Elements ─────────────────────────────────────────────── */
const grid        = document.getElementById('thoughts-grid');
const countEl     = document.getElementById('thought-count');
const searchEl    = document.getElementById('search');
const moodFilter  = document.getElementById('mood-filter');
const modal       = document.getElementById('thought-modal');
const modalTitle  = document.getElementById('modal-title');
const thoughtForm = document.getElementById('thought-form');

/* ── Fetch thoughts ───────────────────────────────────────── */
async function loadThoughts() {
    try {
        thoughts = await apiFetch('/thoughts');
        render();
    } catch (err) {
        toastError('Failed to load thoughts.');
    }
}

/* ── Render ───────────────────────────────────────────────── */
function render() {
    const q    = searchEl.value.toLowerCase();
    const mood = moodFilter.value;

    const filtered = thoughts.filter(t => {
        const matchMood   = mood === 'all' || t.mood === mood;
        const matchSearch = t.title.toLowerCase().includes(q) || t.content.toLowerCase().includes(q);
        return matchMood && matchSearch;
    });

    countEl.textContent = `${thoughts.length} thought${thoughts.length !== 1 ? 's' : ''} in your vault`;

    if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">🌌</div>
            <h3>No thoughts found</h3>
            <p>Try adjusting your search or add a new thought.</p>
          </div>`;
        return;
    }

    grid.innerHTML = filtered.map(t => thoughtCard(t)).join('');

    grid.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => openModal(thoughts.find(t => t._id === btn.dataset.id)));
    });
    grid.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => deleteThought(btn.dataset.id));
    });
}

function thoughtCard(t) {
    const date = new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const tags  = (t.tags || []).map(tag => `<span class="badge badge-tag">${tag}</span>`).join('');
    const moodLabel = t.mood.charAt(0).toUpperCase() + t.mood.slice(1);
    return `
      <div class="thought-card mood-${t.mood}">
        <div class="card-header">
          <div>
            <div class="card-title">${escHtml(t.title)}</div>
            <div class="card-date">
              <svg width="11" height="11" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/></svg>
              ${date}
            </div>
          </div>
          <div class="card-actions">
            <button class="btn-icon edit btn-edit" data-id="${t._id}" title="Edit">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
            </button>
            <button class="btn-icon delete btn-delete" data-id="${t._id}" title="Delete">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
            </button>
          </div>
        </div>
        <p class="card-content">${escHtml(t.content)}</p>
        <div class="card-tags">
          <span class="badge badge-${t.mood}">${moodLabel}</span>
          ${tags}
        </div>
      </div>`;
}

/* ── Modal ────────────────────────────────────────────────── */
function openModal(thought = null) {
    editingId = thought?._id || null;
    modalTitle.textContent = thought ? 'Edit Thought' : 'New Thought';
    document.getElementById('f-title').value   = thought?.title   || '';
    document.getElementById('f-content').value = thought?.content || '';
    document.getElementById('f-mood').value    = thought?.mood    || 'neutral';
    document.getElementById('f-tags').value    = (thought?.tags  || []).join(', ');
    modal.classList.remove('hidden');
}

function closeModal() { modal.classList.add('hidden'); editingId = null; }

document.getElementById('btn-new-thought').addEventListener('click', () => openModal());
document.getElementById('btn-add-sidebar').addEventListener('click', () => openModal());
document.getElementById('modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

/* ── Form submit ──────────────────────────────────────────── */
thoughtForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = thoughtForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';

    const payload = {
        title:   document.getElementById('f-title').value.trim(),
        content: document.getElementById('f-content').value.trim(),
        mood:    document.getElementById('f-mood').value,
        tags:    document.getElementById('f-tags').value.split(',').map(t => t.trim()).filter(Boolean),
    };

    try {
        if (editingId) {
            const updated = await apiFetch(`/thoughts/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
            thoughts = thoughts.map(t => t._id === editingId ? updated : t);
            toastSuccess('Thought updated!');
        } else {
            const created = await apiFetch('/thoughts', { method: 'POST', body: JSON.stringify(payload) });
            thoughts.unshift(created);
            toastSuccess('Thought saved to vault!');
        }
        closeModal();
        render();
    } catch (err) {
        toastError(err.message || 'Failed to save thought.');
    } finally {
        btn.disabled = false;
        btn.textContent = editingId ? 'Update Thought' : 'Save to Vault';
    }
});

/* ── Delete ───────────────────────────────────────────────── */
async function deleteThought(id) {
    if (!confirm('Delete this thought permanently?')) return;
    try {
        await apiFetch(`/thoughts/${id}`, { method: 'DELETE' });
        thoughts = thoughts.filter(t => t._id !== id);
        toastSuccess('Thought deleted.');
        render();
    } catch (err) {
        toastError('Failed to delete thought.');
    }
}

/* ── Search & filter listeners ────────────────────────────── */
searchEl.addEventListener('input', render);
moodFilter.addEventListener('change', render);

/* ── Utility ──────────────────────────────────────────────── */
function escHtml(str) {
    return String(str)
        .replace(/&/g,'&amp;').replace(/</g,'&lt;')
        .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ── Init ─────────────────────────────────────────────────── */
loadThoughts();
