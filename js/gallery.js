/* ==========================================================================
   Justine De SALONIST — hairstyle gallery + accessible lightbox
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.SalonData;
  const A = global.SalonApp;
  const C = global.SalonComponents;
  const t = function (key, params) { return I18n.t(key, params); };

  const CATEGORY_ORDER = ['cornrows', 'stitch', 'sasha', 'protective', 'contemporary'];
  let activeFilter = 'all';
  let visible = [];
  let currentIndex = -1;
  let lastTrigger = null;

  function filtered() {
    const items = D.gallery.enabled();
    return activeFilter === 'all' ? items : items.filter(function (item) { return item.category === activeFilter; });
  }

  function renderFilters() {
    const wrap = document.getElementById('gallery-filters');
    if (!wrap) return;
    const items = D.gallery.enabled();
    const categories = CATEGORY_ORDER.filter(function (cat) {
      return items.some(function (item) { return item.category === cat; });
    });
    const buttons = [{ value: 'all', label: t('gallery_filter_all') }].concat(categories.map(function (cat) {
      return { value: cat, label: C.categoryLabel(cat) };
    }));
    wrap.innerHTML = buttons.map(function (btn) {
      return '<button class="chip" type="button" data-filter="' + btn.value + '" aria-pressed="' + (btn.value === activeFilter) + '">' +
        A.escapeHtml(btn.label) + '</button>';
    }).join('');
    wrap.querySelectorAll('[data-filter]').forEach(function (button) {
      button.addEventListener('click', function () {
        activeFilter = button.getAttribute('data-filter');
        closeLightbox();
        render();
      });
    });
  }

  function renderGrid() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    visible = filtered();
    const countEl = document.getElementById('gallery-count');
    if (countEl) {
      countEl.textContent = visible.length === 1 ? t('gallery_count_one') : t('gallery_count', { count: visible.length });
    }
    if (!visible.length) {
      grid.innerHTML = '<div style="grid-column:1/-1">' + A.emptyState(
        t('gallery_empty_title'),
        t('gallery_empty_text'),
        'image',
        '<button class="btn btn--outline btn--sm" type="button" id="gallery-empty-reset">' + A.escapeHtml(t('gallery_filter_all')) + '</button>'
      ) + '</div>';
      const reset = document.getElementById('gallery-empty-reset');
      if (reset) reset.addEventListener('click', function () { activeFilter = 'all'; render(); });
      return;
    }
    grid.innerHTML = visible.map(function (item, index) { return C.galleryCard(item, index); }).join('');
    grid.querySelectorAll('[data-gallery-index]').forEach(function (button) {
      button.addEventListener('click', function () {
        lastTrigger = button;
        openLightbox(parseInt(button.getAttribute('data-gallery-index'), 10));
      });
    });
  }

  function render() {
    renderFilters();
    renderGrid();
  }

  /* ---------------- Lightbox ---------------- */
  function lightbox() {
    return document.getElementById('gallery-lightbox');
  }

  function openLightbox(index) {
    const box = lightbox();
    if (!box || !visible[index]) return;
    currentIndex = index;
    updateLightbox();
    box.classList.add('is-open');
    box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    const closeBtn = box.querySelector('[data-lightbox-close]');
    if (closeBtn) closeBtn.focus();
    document.addEventListener('keydown', onKeydown);
  }

  function updateLightbox() {
    const box = lightbox();
    const item = visible[currentIndex];
    if (!box || !item) return;
    const image = box.querySelector('[data-lightbox-image]');
    const caption = box.querySelector('[data-lightbox-caption]');
    const sub = box.querySelector('[data-lightbox-sub]');
    const counter = box.querySelector('[data-lightbox-counter]');
    const link = box.querySelector('[data-lightbox-service]');
    const service = D.services.all().filter(function (s) { return s.id === item.serviceId; })[0];

    image.setAttribute('src', item.image);
    image.setAttribute('alt', I18n.pick(item.caption) + ' — ' + t('illustrative_short'));
    caption.textContent = I18n.pick(item.caption);
    sub.textContent = (service ? I18n.pick(service.name) : C.categoryLabel(item.category)) + ' · ' + t('illustrative_note');
    counter.textContent = t('lightbox_counter', { current: currentIndex + 1, total: visible.length });
    if (service) {
      link.href = 'services.html#' + encodeURIComponent(service.slug || service.id);
      link.hidden = false;
    } else {
      link.hidden = true;
    }
  }

  function step(direction) {
    if (!visible.length) return;
    currentIndex = (currentIndex + direction + visible.length) % visible.length;
    updateLightbox();
  }

  function closeLightbox() {
    const box = lightbox();
    if (!box || !box.classList.contains('is-open')) return;
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    document.removeEventListener('keydown', onKeydown);
    if (lastTrigger && document.body.contains(lastTrigger)) lastTrigger.focus();
    lastTrigger = null;
  }

  function onKeydown(event) {
    if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    else if (event.key === 'Tab') {
      const box = lightbox();
      if (!box) return;
      const focusable = box.querySelectorAll('button, a[href]');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }

  function bindLightbox() {
    const box = lightbox();
    if (!box) return;
    box.querySelector('[data-lightbox-close]').addEventListener('click', closeLightbox);
    box.querySelector('[data-lightbox-prev]').addEventListener('click', function () { step(-1); });
    box.querySelector('[data-lightbox-next]').addEventListener('click', function () { step(1); });
    box.addEventListener('click', function (event) {
      if (event.target === box) closeLightbox();
    });
  }

  function openFromHash() {
    const hash = decodeURIComponent(location.hash.replace('#', ''));
    if (!hash) return;
    const all = D.gallery.enabled();
    const index = all.findIndex(function (item) { return item.id === hash; });
    if (index === -1) return;
    const item = all[index];
    if (activeFilter !== 'all' && activeFilter !== item.category) {
      activeFilter = 'all';
      render();
    }
    const visibleIndex = visible.findIndex(function (i) { return i.id === hash; });
    if (visibleIndex !== -1) openLightbox(visibleIndex);
  }

  function init() {
    if (!document.getElementById('gallery-grid')) return;
    render();
    bindLightbox();
    setTimeout(openFromHash, 150);
    window.addEventListener('hashchange', openFromHash);
    document.addEventListener('salon:languagechange', function () {
      render();
      if (currentIndex >= 0) updateLightbox();
    });
    document.addEventListener('salon:datachange', render);
  }

  if (global.SalonReady) init();
  else document.addEventListener('salon:ready', init);
})(window);
