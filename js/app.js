'use strict';

// ── STATE ──────────────────────────────────────────────────────────────────

const STATE_KEY = 'dbt101_progress';

function defaultState() {
  return { version: 1, lastVisited: null, completedModules: [], quizScores: {}, theme: 'dark' };
}

function getState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
  } catch { return defaultState(); }
}

function setState(updater) {
  localStorage.setItem(STATE_KEY, JSON.stringify(updater(getState())));
}

function markComplete(moduleId) {
  setState(s => ({ ...s, completedModules: [...new Set([...s.completedModules, moduleId])] }));
  updateSidebarProgress();
  const btn = document.querySelector('.complete-btn');
  if (btn) { btn.textContent = '✓ Completed'; btn.classList.add('is-complete'); }
  const meta = document.querySelector('.module-meta');
  if (meta && !meta.querySelector('.pill-complete')) {
    meta.insertAdjacentHTML('beforeend', '<span class="pill pill-complete">✓ Completed</span>');
  }
}

function getTrackProgress(trackId) {
  const track = CONTENT.tracks.find(t => t.id === trackId);
  if (!track) return { done: 0, total: 0 };
  const done = track.modules.filter(m => getState().completedModules.includes(m.id)).length;
  return { done, total: track.modules.length };
}

function getTotalProgress() {
  const s = getState();
  const total = CONTENT.tracks.reduce((acc, t) => acc + t.modules.length, 0);
  return { done: s.completedModules.length, total };
}

// ── SIDEBAR ────────────────────────────────────────────────────────────────

function renderSidebar() {
  const inner = document.querySelector('.sidebar-inner');
  if (!inner) return;

  const s = getState();
  const trackAccent = { foundations: 'a', core: 'b', advanced: 'c' };

  let html = CONTENT.tracks.map(track => {
    const prog = getTrackProgress(track.id);
    const letter = trackAccent[track.id] || 'a';
    return `
    <div class="sidebar-track" data-track="${track.id}">
      <div class="sidebar-track-header" onclick="toggleTrack('${track.id}')">
        <span class="sidebar-track-label" style="color:var(${track.accentVar})">${track.title}</span>
        <span class="sidebar-track-count">${prog.done}/${prog.total}</span>
        <span class="sidebar-chevron">▼</span>
      </div>
      <ul class="sidebar-module-list" id="track-list-${track.id}">
        ${track.modules.map(mod => {
          const done = s.completedModules.includes(mod.id);
          return `<li><button class="sidebar-module-btn${done ? ' done' : ''}"
            data-module="${mod.id}" onclick="navigate('${mod.id}')">
            <span class="mod-dot"></span>${mod.title}
          </button></li>`;
        }).join('')}
      </ul>
    </div>`;
  }).join('');

  html += `
    <div class="sidebar-track" data-track="reference">
      <div class="sidebar-ref-link sidebar-track-header" onclick="toggleTrack('reference')">
        <span class="sidebar-track-label" style="color:var(--muted)">⚡ Reference</span>
        <span class="sidebar-chevron">▼</span>
      </div>
      <ul class="sidebar-ref-sub sidebar-module-list" id="track-list-reference">
        ${CONTENT.reference.sections.map(sec => `
        <li><button class="sidebar-module-btn" data-module="${sec.id}" onclick="navigate('${sec.id}')">
          <span class="mod-dot" style="border-color:var(--muted)"></span>${sec.title}
        </button></li>`).join('')}
      </ul>
    </div>`;

  inner.innerHTML = html;
  updateSidebarProgress();
}

function updateSidebarActive(activeId) {
  document.querySelectorAll('.sidebar-module-btn').forEach(btn => {
    const isActive = btn.dataset.module === activeId;
    btn.classList.toggle('active', isActive);
    if (isActive) {
      const trackEl = btn.closest('[data-track]');
      const track = CONTENT.tracks.find(t => t.id === trackEl?.dataset.track);
      btn.style.borderLeftColor = track ? `var(${track.accentVar})` : 'var(--muted)';
    } else {
      btn.style.borderLeftColor = '';
    }
  });
}

function updateSidebarProgress() {
  const s = getState();
  CONTENT.tracks.forEach(track => {
    const prog = getTrackProgress(track.id);
    const countEl = document.querySelector(`[data-track="${track.id}"] .sidebar-track-count`);
    if (countEl) countEl.textContent = `${prog.done}/${prog.total}`;
    track.modules.forEach(mod => {
      const btn = document.querySelector(`[data-module="${mod.id}"]`);
      if (btn) btn.classList.toggle('done', s.completedModules.includes(mod.id));
    });
  });
  const { done, total } = getTotalProgress();
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const fill = document.querySelector('.progress-bar-fill');
  const count = document.querySelector('.sidebar-progress-count');
  if (fill) fill.style.width = pct + '%';
  if (count) count.textContent = `${done}/${total}`;
}

function toggleTrack(trackId) {
  const list = document.getElementById(`track-list-${trackId}`);
  const header = document.querySelector(`[data-track="${trackId}"] .sidebar-track-header`);
  if (!list) return;
  const isCollapsed = list.classList.contains('collapsed');
  if (isCollapsed) {
    list.style.maxHeight = list.scrollHeight + 'px';
    list.classList.remove('collapsed');
    header?.classList.remove('collapsed');
    setTimeout(() => { list.style.maxHeight = ''; }, 260);
  } else {
    list.style.maxHeight = list.scrollHeight + 'px';
    requestAnimationFrame(() => {
      list.classList.add('collapsed');
      header?.classList.add('collapsed');
    });
  }
}

// ── MODULE RENDERER ────────────────────────────────────────────────────────

function renderModule(mod, track) {
  setState(s => ({ ...s, lastVisited: mod.id }));
  const isComplete = getState().completedModules.includes(mod.id);
  const { prev, next } = getAdjacentModules(mod.id);
  const badgeClass = { foundations: 'a', core: 'b', advanced: 'c' };
  const bc = `track-badge-${badgeClass[track.id] || 'a'}`;

  document.getElementById('content-area').innerHTML = `
    <div class="module-header">
      <div class="breadcrumb">
        <span class="breadcrumb-track" style="color:var(${track.accentVar})">${track.title}</span>
        <span class="breadcrumb-sep">›</span>
        <span>${mod.title}</span>
      </div>
      <div class="module-meta">
        <span class="pill">${mod.estimatedMinutes} min</span>
        ${isComplete ? '<span class="pill pill-complete">✓ Completed</span>' : ''}
      </div>
    </div>
    <div class="module-content">
      <div class="section-label"><span class="track-badge ${bc}">${track.badge}</span></div>
      <h2>${mod.titleHtml || mod.title}</h2>
      <p class="subtitle">${mod.subtitle}</p>
      ${mod.render()}
    </div>
    ${renderQuizBlock(mod.id)}
    <div class="module-footer">
      <button onclick="navigate('${prev?.id || ''}')" ${!prev ? 'disabled' : ''}>
        ← ${prev ? prev.title : 'Previous'}
      </button>
      <button class="complete-btn ${isComplete ? 'is-complete' : ''}"
              onclick="handleMarkComplete('${mod.id}')">
        ${isComplete ? '✓ Completed' : 'Mark complete'}
      </button>
      <button onclick="navigate('${next?.id || ''}')" ${!next ? 'disabled' : ''}>
        ${next ? next.title : 'Next'} →
      </button>
    </div>`;

  initCopyButtons();
}

function renderRefSection(sec) {
  document.getElementById('content-area').innerHTML = `
    <div class="module-header">
      <div class="breadcrumb">
        <span class="breadcrumb-track" style="color:var(--muted)">Reference</span>
        <span class="breadcrumb-sep">›</span>
        <span>${sec.title}</span>
      </div>
      <div class="module-meta">
        <span class="track-badge track-badge-ref">Reference</span>
      </div>
    </div>
    <div class="module-content">
      <div class="section-label"><span class="track-badge track-badge-ref">Reference</span></div>
      <h2>${sec.titleHtml || sec.title}</h2>
      <p class="subtitle">${sec.subtitle || ''}</p>
      ${sec.render()}
    </div>`;
  initCopyButtons();
}

function handleMarkComplete(moduleId) {
  markComplete(moduleId);
  updateSidebarActive(moduleId);
}

// ── LANDING ────────────────────────────────────────────────────────────────

function renderLanding() {
  const s = getState();
  const { done, total } = getTotalProgress();

  let banner = '';
  if (s.lastVisited && ROUTES[s.lastVisited]) {
    const lm = ROUTES[s.lastVisited];
    const lt = findTrackForModule(s.lastVisited);
    if (lt) banner = `
      <div class="continue-banner" onclick="navigate('${s.lastVisited}')">
        <div>
          <div class="continue-banner-label">Continue where you left off</div>
          <div class="continue-banner-title">${lm.title}</div>
        </div>
        <div class="continue-banner-arrow">→</div>
      </div>`;
  }

  const icons = ['🌱', '⚙️', '🚀'];
  const letters = ['a', 'b', 'c'];
  const trackCards = CONTENT.tracks.map((track, i) => {
    const prog = getTrackProgress(track.id);
    const pct = prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0;
    return `
    <div class="track-card track-${letters[i]}" onclick="navigate('${track.modules[0].id}')">
      <div class="track-card-icon">${icons[i]}</div>
      <div class="track-card-badge"><span class="track-badge track-badge-${letters[i]}">${track.badge}</span></div>
      <div class="track-card-title">${track.title}</div>
      <div class="track-card-desc">${track.description}</div>
      <div class="track-card-modules">${track.modules.length} modules · ~${track.estimatedMinutes} min</div>
      <div class="track-card-progress-wrap">
        <div class="track-card-progress-label">
          <span>Progress</span><span>${prog.done}/${prog.total}</span>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>
    </div>`;
  }).join('');

  const refCards = CONTENT.reference.sections.map(sec => `
    <div class="ref-card" onclick="navigate('${sec.id}')">
      <div class="ref-card-title">${sec.icon} ${sec.title}</div>
      <div class="ref-card-desc">${sec.desc}</div>
    </div>`).join('');

  document.getElementById('content-area').innerHTML = `
    <div class="landing-hero">
      <h1>Learn <span class="accent-g">dbt</span><br>the right way.</h1>
      <p class="lead">From understanding why ELT replaced ETL, to writing production-grade incremental models and CI/CD pipelines. Pick your track and go at your own pace.</p>
      ${done > 0 ? `<p style="font-family:var(--mono);font-size:0.8rem;color:var(--muted)">${done} of ${total} modules completed</p>` : ''}
    </div>
    ${banner}
    <div class="card-title" style="margin-bottom:1rem">Choose your starting point</div>
    <div class="landing-grid three">${trackCards}</div>
    <div class="divider"></div>
    <div class="card-title" style="margin-bottom:1rem">Quick Reference</div>
    <div class="landing-grid">${refCards}</div>`;
}

// ── SEARCH ─────────────────────────────────────────────────────────────────

const SEARCH_INDEX = [];

function buildSearchIndex() {
  const letters = { foundations: 'a', core: 'b', advanced: 'c' };
  CONTENT.tracks.forEach(track => {
    track.modules.forEach(mod => {
      SEARCH_INDEX.push({
        id: mod.id, title: mod.title, track: track.title, badge: track.badge,
        badgeClass: `track-badge-${letters[track.id] || 'a'}`,
        keywords: (mod.keywords || '') + ' ' + mod.subtitle
      });
    });
  });
  CONTENT.reference.sections.forEach(sec => {
    SEARCH_INDEX.push({
      id: sec.id, title: sec.title, track: 'Reference', badge: 'Ref',
      badgeClass: 'track-badge-ref', keywords: sec.keywords || ''
    });
  });
}

function doSearch(q) {
  const lq = q.toLowerCase().trim();
  if (!lq) return [];
  return SEARCH_INDEX.filter(item =>
    item.title.toLowerCase().includes(lq) ||
    item.keywords.toLowerCase().includes(lq) ||
    item.track.toLowerCase().includes(lq)
  ).slice(0, 8);
}

function initSearch() {
  buildSearchIndex();
  const overlay = document.getElementById('search-overlay');
  const input   = document.getElementById('search-input');
  const results = document.getElementById('search-results');

  document.getElementById('search-btn')?.addEventListener('click', openSearch);
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape') closeSearch();
  });
  overlay.addEventListener('click', e => { if (e.target === overlay) closeSearch(); });

  input.addEventListener('input', () => {
    const found = doSearch(input.value);
    if (!input.value.trim()) { results.innerHTML = ''; return; }
    results.innerHTML = found.length
      ? found.map(item => `
          <div class="search-result" onclick="closeSearch();navigate('${item.id}')">
            <div class="search-result-title">${item.title}</div>
            <span class="track-badge ${item.badgeClass}">${item.badge}</span>
          </div>`).join('')
      : '<div class="search-empty">No results — try a different term.</div>';
  });
}

function openSearch() {
  document.getElementById('search-overlay').classList.add('open');
  document.getElementById('search-results').innerHTML = '';
  document.getElementById('search-input').value = '';
  document.getElementById('search-input').focus();
}

function closeSearch() {
  document.getElementById('search-overlay').classList.remove('open');
}

// ── THEME ──────────────────────────────────────────────────────────────────

function applyTheme() {
  const theme = getState().theme || 'dark';
  document.documentElement.classList.toggle('light', theme === 'light');
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = theme === 'dark' ? '☀ Light' : '☾ Dark';
}

function toggleTheme() {
  const next = getState().theme === 'dark' ? 'light' : 'dark';
  setState(s => ({ ...s, theme: next }));
  applyTheme();
}

// ── COPY BUTTONS ───────────────────────────────────────────────────────────

function initCopyButtons() {
  document.querySelectorAll('.code-block').forEach(block => {
    if (block.querySelector('.copy-btn')) return;
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.textContent = 'copy';
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const text = block.innerText.replace(/^copy$|^copied!$/m, '').trim();
      navigator.clipboard?.writeText(text).then(() => {
        btn.textContent = 'copied!';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'copy'; btn.classList.remove('copied'); }, 2000);
      });
    });
    block.appendChild(btn);
  });
}

// ── MOBILE SIDEBAR ─────────────────────────────────────────────────────────

function initMobileSidebar() {
  document.getElementById('hamburger')?.addEventListener('click', () => {
    document.querySelector('.sidebar').classList.toggle('open');
    document.querySelector('.sidebar-backdrop').classList.toggle('visible');
  });
  document.querySelector('.sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);
}

function closeMobileSidebar() {
  document.querySelector('.sidebar')?.classList.remove('open');
  document.querySelector('.sidebar-backdrop')?.classList.remove('visible');
}

// ── INIT ───────────────────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', () => {
  buildRouteMap();
  renderSidebar();
  applyTheme();
  initSearch();
  initMobileSidebar();
  document.querySelector('.top-bar-logo')?.addEventListener('click', () => navigate(''));
  renderCurrentRoute();
});
