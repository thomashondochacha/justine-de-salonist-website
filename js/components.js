/* ==========================================================================
   Justine De SALONIST — shared presentational components
   Used by home.js, services.js, gallery.js and branches.js so that a service,
   look or branch is rendered identically everywhere.
   ========================================================================== */
(function (global) {
  'use strict';

  const A = global.SalonApp;
  const D = global.SalonData;
  const t = function (key, params) { return I18n.t(key, params); };
  const pick = function (value) { return I18n.pick(value); };

  function serviceCard(service, options) {
    const opts = options || {};
    const name = pick(service.name);
    const image = service.image || 'assets/images/service-cornrows.svg';
    const price = service.price !== null && service.price !== undefined && service.price !== ''
      ? '<span class="price">' + D.formatMoney(service.price) +
        (service.priceSample ? '<small>' + A.escapeHtml(t('sample_price')) + '</small>' : '') + '</span>'
      : '<span class="price">' + A.escapeHtml(t('to_be_confirmed')) + '</span>';
    const duration = service.duration
      ? A.icon('clock') + ' ' + A.escapeHtml(D.formatDuration(service.duration, I18n.language))
      : '';
    return [
      '<article class="card card--interactive service-card" id="' + A.escapeHtml(service.slug || service.id) + '">',
      '  <div class="card__media">',
      '    <img src="' + A.escapeHtml(image) + '" alt="' + A.escapeHtml(name + ' — ' + t('illustrative_short')) + '" width="600" height="750" loading="lazy" decoding="async">',
      service.priceSample ? '    <div class="card__flag"><span class="badge badge--accent">' + A.escapeHtml(t('sample_price')) + '</span></div>' : '',
      '  </div>',
      '  <div class="card__body">',
      '    <h3 class="card__title">' + A.escapeHtml(name) + '</h3>',
      '    <p class="card__text service-card__desc">' + A.escapeHtml(pick(service.short || service.description)) + '</p>',
      (duration || opts.showCategory) ? '    <div class="card__meta">' + (duration ? '<span>' + duration + '</span>' : '') + '</div>' : '',
      '    ' + price,
      '  </div>',
      '  <div class="card__foot">',
      '    <a class="btn btn--primary btn--sm" href="booking.html?service=' + encodeURIComponent(service.slug || service.id) + '">' + A.escapeHtml(t('cta_book_style')) + '</a>',
      opts.hideDetails ? '' : '    <a class="btn btn--ghost btn--sm" href="services.html#' + A.escapeHtml(service.slug || service.id) + '">' + A.escapeHtml(t('view_details')) + A.icon('arrowRight') + '</a>',
      '  </div>',
      '</article>'
    ].join('\n');
  }

  function galleryCard(item, index) {
    const caption = pick(item.caption);
    const service = D.services.all().filter(function (s) { return s.id === item.serviceId; })[0];
    const serviceName = service ? pick(service.name) : '';
    return [
      '<button class="gallery-item" type="button" data-gallery-index="' + index + '" aria-label="' + A.escapeHtml(caption + ' — ' + (serviceName || categoryLabel(item.category)) + ' — ' + t('gallery_open')) + '">',
      '  <img src="' + A.escapeHtml(item.image) + '" alt="' + A.escapeHtml(caption + ' — ' + t('illustrative_short')) + '" loading="lazy" decoding="async" width="600" height="750">',
      '  <span class="gallery-item__caption">',
      '    <strong>' + A.escapeHtml(caption) + '</strong>',
      '    <span>' + A.escapeHtml(serviceName || categoryLabel(item.category)) + '</span>',
      '  </span>',
      '</button>'
    ].join('\n');
  }

  function categoryLabel(category) {
    const map = {
      cornrows: 'cat_cornrows',
      stitch: 'cat_stitch',
      sasha: 'cat_sasha',
      protective: 'cat_protective',
      contemporary: 'cat_contemporary'
    };
    return map[category] ? t(map[category]) : category;
  }

  function categoryOptions(selected) {
    return Object.keys({
      cornrows: 1, stitch: 1, sasha: 1, protective: 1, contemporary: 1
    }).map(function (key) {
      return '<option value="' + key + '"' + (key === selected ? ' selected' : '') + '>' + A.escapeHtml(categoryLabel(key)) + '</option>';
    }).join('');
  }

  function branchCard(branch, options) {
    const opts = options || {};
    const town = pick(branch.town);
    const hours = pick(branch.hours);
    const services = pick(branch.services);
    const phone = branch.phone || D.PHONE_INTL;
    const mapUrl = (branch.mapUrl || '').trim();
    const safeMap = /^https:\/\//i.test(mapUrl) ? mapUrl : '';
    return [
      '<article class="card branch-card" id="' + A.escapeHtml(branch.id) + '">',
      '  <div class="branch-card__media">',
      '    <img src="' + A.escapeHtml(branch.image || 'assets/images/branch-kehancha.svg') + '" alt="' + A.escapeHtml(pick(branch.name) + ' — ' + t('illustrative_short')) + '" loading="lazy" decoding="async" width="700" height="450">',
      '  </div>',
      '  <div class="branch-card__body">',
      '    <div>',
      '      <span class="eyebrow">' + A.escapeHtml(t('branch_location')) + '</span>',
      '      <h2>' + A.escapeHtml(pick(branch.name)) + '</h2>',
      '      <p>' + A.escapeHtml(town) + '</p>',
      '      <p class="text-secondary">' + A.escapeHtml(pick(branch.description)) + '</p>',
      '    </div>',
      '    <dl class="branch-meta">',
      '      <div><dt>' + A.escapeHtml(t('branch_booking_line')) + '</dt><dd><a href="' + D.telLink(phone) + '">' + A.escapeHtml(D.formatPhoneDisplay(phone)) + '</a></dd></div>',
      '      <div><dt>' + A.escapeHtml(t('branch_hours')) + '</dt><dd>' + A.escapeHtml(hours || t('branch_hours_pending')) + '</dd></div>',
      '      <div><dt>' + A.escapeHtml(t('branch_services')) + '</dt><dd>' + A.escapeHtml(services) + '</dd></div>',
      '      <div><dt>' + A.escapeHtml(t('branch_map')) + '</dt><dd>' + (safeMap
        ? '<a href="' + A.escapeHtml(safeMap) + '" target="_blank" rel="noopener noreferrer">' + A.escapeHtml(t('branch_map')) + A.icon('external') + '</a>'
        : '<span class="text-muted">' + A.escapeHtml(t('branch_map_pending')) + '</span>') + '</dd></div>',
      '    </dl>',
      '    <div class="btn-row">',
      '      <a class="btn btn--primary btn--sm" href="booking.html?branch=' + encodeURIComponent(branch.id) + '">' + A.escapeHtml(t('branch_book')) + '</a>',
      '      <a class="btn btn--outline btn--sm" href="' + D.telLink(phone) + '">' + A.icon('phone') + A.escapeHtml(t('branch_call')) + '</a>',
      '      <a class="btn btn--ghost btn--sm" href="' + A.escapeHtml(D.whatsappLink(t('wa_generic_hello'), phone)) + '" target="_blank" rel="noopener noreferrer">' + A.icon('whatsapp') + A.escapeHtml(t('cta_whatsapp')) + '</a>',
      '    </div>',
      '    <p class="field__hint">' + A.escapeHtml(t('branch_shared_phone_note')) + '</p>',
      '  </div>',
      '</article>'
    ].join('\n');
  }

  function metaStrip(service) {
    return [
      service.duration ? '<span>' + A.icon('clock') + A.escapeHtml(D.formatDuration(service.duration, I18n.language)) + '</span>' : '',
      '<span>' + A.icon('sparkles') + A.escapeHtml(t('service_availability_note')) + '</span>'
    ].join('');
  }

  global.SalonComponents = {
    serviceCard: serviceCard,
    galleryCard: galleryCard,
    branchCard: branchCard,
    categoryLabel: categoryLabel,
    categoryOptions: categoryOptions,
    metaStrip: metaStrip
  };
})(window);
