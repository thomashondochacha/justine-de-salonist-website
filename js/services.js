/* ==========================================================================
   Justine De SALONIST — services catalogue page
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.SalonData;
  const A = global.SalonApp;
  const C = global.SalonComponents;
  const t = function (key, params) { return I18n.t(key, params); };

  const CATEGORY_ORDER = ['cornrows', 'stitch', 'sasha', 'protective', 'contemporary'];
  let activeFilter = 'all';

  function activeServices() {
    const all = D.services.enabled();
    return activeFilter === 'all' ? all : all.filter(function (s) { return s.category === activeFilter; });
  }

  function renderFilters() {
    const wrap = document.getElementById('service-filters');
    if (!wrap) return;
    const services = D.services.enabled();
    const categories = CATEGORY_ORDER.filter(function (cat) {
      return services.some(function (s) { return s.category === cat; });
    });
    const buttons = [{ value: 'all', label: t('services_filter_all') }].concat(categories.map(function (cat) {
      return { value: cat, label: C.categoryLabel(cat) };
    }));
    wrap.innerHTML = buttons.map(function (btn) {
      return '<button class="chip" type="button" data-filter="' + btn.value + '" aria-pressed="' + (btn.value === activeFilter) + '">' +
        A.escapeHtml(btn.label) + '</button>';
    }).join('');
    wrap.querySelectorAll('[data-filter]').forEach(function (button) {
      button.addEventListener('click', function () {
        activeFilter = button.getAttribute('data-filter');
        render();
      });
    });
  }

  function renderGrid() {
    const grid = document.getElementById('service-grid');
    if (!grid) return;
    const list = activeServices();
    const countEl = document.getElementById('service-count');
    if (countEl) {
      countEl.textContent = list.length === 1 ? t('services_count_one') : t('services_count', { count: list.length });
    }
    if (!list.length) {
      grid.innerHTML = '<div style="grid-column:1/-1">' + A.emptyState(
        t('services_empty_title'),
        t('services_empty_text'),
        'scissors',
        '<button class="btn btn--outline btn--sm" type="button" id="service-empty-reset">' + A.escapeHtml(t('services_empty_cta')) + '</button>'
      ) + '</div>';
      const reset = document.getElementById('service-empty-reset');
      if (reset) {
        reset.addEventListener('click', function () { activeFilter = 'all'; render(); });
      }
      return;
    }
    grid.innerHTML = list.map(function (service) { return C.serviceCard(service); }).join('');
  }

  function render() {
    renderFilters();
    renderGrid();
  }

  function focusFromHash() {
    const hash = decodeURIComponent(location.hash.replace('#', ''));
    if (!hash) return;
    const target = document.getElementById(hash);
    if (!target) return;
    if (activeFilter !== 'all' && !target.closest('#service-grid')) {
      activeFilter = 'all';
      render();
    }
    const el = document.getElementById(hash);
    if (el) {
      el.setAttribute('tabindex', '-1');
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }
  }

  function init() {
    if (!document.getElementById('service-grid')) return;
    render();
    window.addEventListener('hashchange', focusFromHash);
    setTimeout(focusFromHash, 120);
    document.addEventListener('salon:languagechange', render);
    document.addEventListener('salon:datachange', render);
  }

  if (global.SalonReady) init();
  else document.addEventListener('salon:ready', init);
})(window);
