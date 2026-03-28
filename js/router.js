'use strict';

// Route map: moduleId → { module object + trackId }
const ROUTES = {};

function buildRouteMap() {
  CONTENT.tracks.forEach(track => {
    track.modules.forEach(mod => {
      ROUTES[mod.id] = { ...mod, trackId: track.id };
    });
  });
  CONTENT.reference.sections.forEach(sec => {
    ROUTES[sec.id] = { ...sec, trackId: 'reference' };
  });
}

function navigate(moduleId) {
  window.location.hash = moduleId || '';
  closeMobileSidebar();
}

function findTrackForModule(moduleId) {
  return CONTENT.tracks.find(t => t.modules.some(m => m.id === moduleId)) || null;
}

function getAdjacentModules(moduleId) {
  const all = [];
  CONTENT.tracks.forEach(track =>
    track.modules.forEach(mod => all.push({ ...mod, trackId: track.id }))
  );
  const idx = all.findIndex(m => m.id === moduleId);
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null
  };
}

function renderCurrentRoute() {
  const hash = window.location.hash.slice(1);

  if (!hash) {
    renderLanding();
    updateSidebarActive(null);
    return;
  }

  // Reference sections
  const refSec = CONTENT.reference.sections.find(s => s.id === hash);
  if (refSec) {
    renderRefSection(refSec);
    updateSidebarActive(hash);
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Module
  const track = findTrackForModule(hash);
  const mod   = track ? track.modules.find(m => m.id === hash) : null;

  if (mod && track) {
    renderModule(mod, track);
    updateSidebarActive(hash);
  } else {
    renderLanding();
    updateSidebarActive(null);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', renderCurrentRoute);
