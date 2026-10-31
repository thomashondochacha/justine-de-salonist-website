/* ==========================================================================
   Justine De SALONIST — homepage rendering
   Service highlights, signature styles and branch highlights are rendered from
   the same LocalStorage-backed data used by the services, gallery and dashboard.
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.SalonData;
  const A = global.SalonApp;
  const C = global.SalonComponents;
  const t = function (key, params) { return I18n.t(key, params); };

  function previewCard(item) {
    const caption = I18n.pick(item.caption);
    return [
      '<a class="gallery-item" href="gallery.html#' + A.escapeHtml(item.id) + '">',
      '  <img src="' + A.escapeHtml(item.image) + '" alt="' + A.escapeHtml(caption + ' — ' + t('illustrative_short')) + '" loading="lazy" decoding="async" width="600" height="750">',
      '  <span class="gallery-item__caption">',
      '    <strong>' + A.escapeHtml(caption) + '</strong>',
      '    <span>' + A.escapeHtml(C.categoryLabel(item.category)) + '</span>',
      '  </span>',
      '</a>'
    ].join('');
  }

  function render() {
    const servicesEl = document.getElementById('home-services');
    if (servicesEl) {
      const services = D.services.enabled();
      const featured = services.filter(function (s) { return s.featured; });
      const list = (featured.length ? featured : services).slice(0, 4);
      servicesEl.innerHTML = list.map(function (s) {
        return C.serviceCard(s, { hideDetails: false });
      }).join('');
    }

    const stylesEl = document.getElementById('home-styles');
    if (stylesEl) {
      stylesEl.innerHTML = D.gallery.enabled().slice(0, 4).map(previewCard).join('');
    }

    const branchesEl = document.getElementById('home-branches');
    if (branchesEl) {
      branchesEl.innerHTML = D.branches.all().map(function (branch) {
        const image = branch.image || 'assets/images/branch-kehancha.svg';
        const town = I18n.pick(branch.town);
        return [
          '<article class="card card--interactive">',
          '  <div class="card__media card__media--wide">',
          '    <img src="' + A.escapeHtml(image) + '" alt="' + A.escapeHtml(I18n.pick(branch.name) + ' — ' + t('illustrative_short')) + '" loading="lazy" decoding="async" width="700" height="440">',
          '  </div>',
          '  <div class="card__body">',
          '    <h3 class="card__title">' + A.escapeHtml(I18n.pick(branch.name)) + '</h3>',
          '    <p class="card__text">' + A.escapeHtml(town) + '</p>',
          '    <p class="card__text">' + A.escapeHtml(I18n.pick(branch.services)) + '</p>',
          '    <div class="btn-row">',
          '      <a class="btn btn--outline btn--sm" href="branches.html#' + A.escapeHtml(branch.id) + '">' + A.escapeHtml(t('home_branches_cta')) + A.icon('arrowRight') + '</a>',
          '    </div>',
          '  </div>',
          '</article>'
        ].join('');
      }).join('');
    }
  }

  function init() {
    render();
    document.addEventListener('salon:languagechange', render);
    document.addEventListener('salon:datachange', render);
  }

  if (global.SalonReady) init();
  else document.addEventListener('salon:ready', init);
})(window);
