/* ==========================================================================
   Justine De SALONIST — branches page + branch summaries
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.SalonData;
  const A = global.SalonApp;
  const C = global.SalonComponents;
  const t = function (key) { return I18n.t(key); };

  function render() {
    const list = document.getElementById('branches-list');
    if (list) {
      list.innerHTML = D.branches.all().map(function (branch) {
        return C.branchCard(branch);
      }).join('');
    }

    const mini = document.querySelector('[data-contact-branches]');
    if (mini) {
      mini.innerHTML = D.branches.all().map(function (branch) {
        const phone = branch.phone || D.PHONE_INTL;
        return [
          '<li>',
          '  <span class="contact-list__icon">' + A.icon('pin') + '</span>',
          '  <div>',
          '    <strong>' + A.escapeHtml(I18n.pick(branch.name)) + '</strong>',
          '    <span>' + A.escapeHtml(I18n.pick(branch.town)) + '</span><br>',
          '    <a href="' + D.telLink(phone) + '">' + A.escapeHtml(D.formatPhoneDisplay(phone)) + '</a>',
          '  </div>',
          '</li>'
        ].join('');
      }).join('');
    }
  }

  function init() {
    if (!document.getElementById('branches-list') && !document.querySelector('[data-contact-branches]')) return;
    render();
    document.addEventListener('salon:languagechange', render);
    document.addEventListener('salon:datachange', render);
  }

  if (global.SalonReady) init();
  else document.addEventListener('salon:ready', init);
})(window);
