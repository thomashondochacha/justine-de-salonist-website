/* ==========================================================================
   Justine De SALONIST — shared application runtime
   Handles: icon set, mobile drawer, header/footer behaviour, toasts, dialogs,
   privacy notice, WhatsApp message building, reveal animations and settings.
   Loaded on every page after data.js, i18n.js and theme.js.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------------------------------------------------------- *
   * Inline SVG icon set (no external icon dependency)
   * ---------------------------------------------------------------- */
  const ICONS = {
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"/>',
    moon: '<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/>',
    arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    arrowLeft: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
    chevronLeft: '<path d="m14.5 5-7 7 7 7"/>',
    chevronRight: '<path d="m9.5 5 7 7-7 7"/>',
    chevronDown: '<path d="m6 9.5 6 6 6-6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    phone: '<path d="M21 16.9v2.6a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h2.6a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L6.8 9.3a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 7 9 6 9-6"/>',
    calendar: '<rect x="3" y="4.8" width="18" height="16.2" rx="2.4"/><path d="M8 2.5v4.5M16 2.5v4.5M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9.2"/><path d="M12 7v5.4l3.4 2"/>',
    pin: '<path d="M20 10.4c0 5.6-8 11.1-8 11.1s-8-5.5-8-11.1a8 8 0 0 1 16 0z"/><circle cx="12" cy="10.2" r="2.9"/>',
    scissors: '<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.1 7.7 20 18M20 6 8.1 16.3"/>',
    sparkles: '<path d="M12 3.2 13.6 8 18.4 9.6 13.6 11.2 12 16 10.4 11.2 5.6 9.6 10.4 8z"/><path d="M18.5 15.5 19.3 18l2.5.8-2.5.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8z"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    checkCircle: '<circle cx="12" cy="12" r="9.2"/><path d="m7.6 12.3 3.1 3.1 5.9-6.4"/>',
    info: '<circle cx="12" cy="12" r="9.2"/><path d="M12 11v5.5M12 7.6h.01"/>',
    alert: '<path d="M10.3 3.9 2.4 18a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7L13.7 3.9a1.9 1.9 0 0 0-3.4 0z"/><path d="M12 9v4.4M12 17.2h.01"/>',
    trash: '<path d="M3.5 6.5h17M8.5 6.5V4.2A1.7 1.7 0 0 1 10.2 2.5h3.6a1.7 1.7 0 0 1 1.7 1.7v2.3M18.5 6.5V20a1.6 1.6 0 0 1-1.6 1.6H7.1A1.6 1.6 0 0 1 5.5 20V6.5"/><path d="M10 11v6M14 11v6"/>',
    edit: '<path d="M12 20H4.5A1.5 1.5 0 0 1 3 18.5V11"/><path d="M17.3 3.7a2.4 2.4 0 0 1 3.4 3.4L10.5 17.3 6 18.5l1.2-4.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    download: '<path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16"/>',
    search: '<circle cx="10.8" cy="10.8" r="7.3"/><path d="m16.2 16.2 4.8 4.8"/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2.2"/><circle cx="8.6" cy="9.6" r="1.6"/><path d="m3.5 17.5 5.2-5 4.3 4.3 3-2.8 4.5 4.2"/>',
    settings: '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V22a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H2a2 2 0 1 1 0-4h.2A1.7 1.7 0 0 0 3.7 9.8a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3H8.3a1.7 1.7 0 0 0 1-1.5V2a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H22a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1z"/>',
    users: '<path d="M16.5 21v-1.9a4.1 4.1 0 0 0-4.1-4.1H6.1A4.1 4.1 0 0 0 2 19.1V21"/><circle cx="9.3" cy="7.3" r="4"/><path d="M22 21v-1.9a4.1 4.1 0 0 0-3.1-4 4 4 0 0 0 0-7.7"/>',
    home: '<path d="m3 10.2 9-7.2 9 7.2V20a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 20z"/><path d="M9.3 21.8v-8h5.4v8"/>',
    layers: '<path d="m12 2.5 9.3 4.9L12 12.3 2.7 7.4z"/><path d="m2.7 12.1 9.3 4.9 9.3-4.9M2.7 16.8l9.3 4.9 9.3-4.9"/>',
    globe: '<circle cx="12" cy="12" r="9.2"/><path d="M3 12h18M12 2.8a14.4 14.4 0 0 1 0 18.4 14.4 14.4 0 0 1 0-18.4z"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.3"/><path d="M8 10.5V7.4a4 4 0 0 1 8 0v3.1"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 16.5 4.5-4.5L16 7.5M20.5 12H9"/>',
    external: '<path d="M14 3.5h6.5V10M20.5 3.5 11 13"/><path d="M19 14v5.2a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8V7.3a1.8 1.8 0 0 1 1.8-1.8H10"/>',
    filter: '<path d="M3.5 5.5h17l-6.7 7.8V20l-3.6-1.9v-4.8z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    shield: '<path d="M12 2.5 20 5.7v5.6c0 4.6-3.2 8.4-8 10.2-4.8-1.8-8-5.6-8-10.2V5.7z"/><path d="m8.7 11.8 2.4 2.4 4.4-4.8"/>',
    whatsapp: '<path fill="currentColor" stroke="none" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.03c-.24.68-1.4 1.3-1.93 1.35-.53.05-1.02.24-3.44-.72-2.9-1.14-4.73-4.14-4.88-4.34-.14-.2-1.16-1.55-1.16-2.95s.73-2.09 1-2.38c.26-.29.57-.36.77-.36.19 0 .39.01.56.02.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.48.22.55.34.07.13.07.73-.17 1.41z"/>',
    tiktok: '<path fill="currentColor" stroke="none" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .55.04.81.1V8.98a6.35 6.35 0 0 0-.81-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.66a8.25 8.25 0 0 0 4.83 1.55V6.76a4.9 4.9 0 0 1-1.07-.07z"/>',
    youtube: '<path fill="currentColor" stroke="none" d="M23 12s0-3.85-.49-5.69a2.98 2.98 0 0 0-2.1-2.11C18.57 3.7 12 3.7 12 3.7s-6.57 0-8.41.5a2.98 2.98 0 0 0-2.1 2.11C1 8.15 1 12 1 12s0 3.85.49 5.69a2.98 2.98 0 0 0 2.1 2.11c1.84.5 8.41.5 8.41.5s6.57 0 8.41-.5a2.98 2.98 0 0 0 2.1-2.11C23 15.85 23 12 23 12zM9.75 15.5v-7L15.5 12l-5.75 3.5z"/>'
  };

  const FILLED = { whatsapp: true, tiktok: true, youtube: true };

  function icon(name, className) {
    const body = ICONS[name];
    if (!body) return '';
    const filled = FILLED[name];
    return '<svg class="' + (className || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" ' +
      (filled
        ? 'fill="currentColor" stroke="none"'
        : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"') +
      '>' + body + '</svg>';
  }

  /* ---------------------------------------------------------------- *
   * Navigation model
   * ---------------------------------------------------------------- */
  const NAV_ITEMS = [
    { href: 'index.html', key: 'nav_home', page: 'home' },
    { href: 'services.html', key: 'nav_services', page: 'services' },
    { href: 'gallery.html', key: 'nav_gallery', page: 'gallery' },
    { href: 'branches.html', key: 'nav_branches', page: 'branches' },
    { href: 'about.html', key: 'nav_about', page: 'about' },
    { href: 'contact.html', key: 'nav_contact', page: 'contact' }
  ];

  function currentFile() {
    const parts = location.pathname.split('/');
    const file = parts[parts.length - 1];
    return file === '' ? 'index.html' : file;
  }

  function t(key, params) {
    return global.I18n ? I18n.t(key, params) : key;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------------------------------------------------------------- *
   * Mobile drawer
   * ---------------------------------------------------------------- */
  let lastFocused = null;

  function buildDrawer() {
    if (document.getElementById('site-drawer')) return;
    const drawer = document.createElement('div');
    drawer.className = 'nav-drawer';
    drawer.id = 'site-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', t('menu'));
    drawer.setAttribute('inert', '');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = [
      '<div class="nav-drawer__head">',
      '  <a class="brand" href="index.html" aria-label="' + escapeHtml(t('brand_home_aria')) + '">',
      '    <span class="brand__mark" aria-hidden="true">JD</span>',
      '    <span class="brand__text"><span class="brand__name">Justine De Salonist</span><span class="brand__tag" data-i18n="brand_tagline"></span></span>',
      '  </a>',
      '  <button class="icon-btn" type="button" data-drawer-close aria-label="' + escapeHtml(t('close_menu')) + '">' + icon('close') + '</button>',
      '</div>',
      '<nav aria-label="' + escapeHtml(t('nav_primary')) + '">',
      '  <ul class="nav-drawer__list">',
      NAV_ITEMS.map(function (item) {
        return '    <li><a class="nav-drawer__link" href="' + item.href + '" data-nav-link="' + item.page + '"><span data-i18n="' + item.key + '"></span>' + icon('arrowUpRight') + '</a></li>';
      }).join(''),
      '  </ul>',
      '</nav>',
      '<div class="nav-drawer__foot">',
      '  <a class="btn btn--primary btn--block" href="booking.html" data-i18n="nav_booking"></a>',
      '  <div class="between">',
      '    <div class="lang-switch" role="group" aria-label="' + escapeHtml(t('language')) + '">',
      '      <button class="lang-switch__btn" type="button" data-lang-btn="en" aria-pressed="false" aria-label="English">EN</button>',
      '      <button class="lang-switch__btn" type="button" data-lang-btn="sw" aria-pressed="false" aria-label="Kiswahili">SW</button>',
      '    </div>',
      '    <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="' + escapeHtml(t('theme_toggle')) + '">',
      '      <span class="icon-sun">' + icon('sun') + '</span><span class="icon-moon">' + icon('moon') + '</span>',
      '    </button>',
      '  </div>',
      '  <a class="social-btn" data-social="tiktok" href="https://www.tiktok.com/@justine.de.salonist" target="_blank" rel="noopener noreferrer">' + icon('tiktok') + ' TikTok <span class="social-btn__sub">@justine.de.salonist</span></a>',
      '  <a class="social-btn" data-social="youtube" href="https://m.youtube.com/@Justine-j3j4k/shorts" target="_blank" rel="noopener noreferrer">' + icon('youtube') + ' YouTube <span class="social-btn__sub">Shorts</span></a>',
      '  <a class="btn btn--outline btn--block" data-call-link href="tel:+254794393827">' + icon('phone') + '<span data-phone-text>0794 393827</span></a>',
      '</div>'
    ].join('');
    document.body.appendChild(drawer);

    drawer.addEventListener('click', function (event) {
      if (event.target.closest('[data-drawer-close]')) closeDrawer();
    });
  }

  function openDrawer() {
    const drawer = document.getElementById('site-drawer');
    if (!drawer) return;
    lastFocused = document.activeElement;
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open');
    document.body.classList.add('is-locked');
    document.querySelectorAll('[data-nav-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    const close = drawer.querySelector('[data-drawer-close]');
    if (close) close.focus();
    document.addEventListener('keydown', drawerKeydown);
  }

  function closeDrawer() {
    const drawer = document.getElementById('site-drawer');
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    document.body.classList.remove('is-locked');
    document.querySelectorAll('[data-nav-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    document.removeEventListener('keydown', drawerKeydown);
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function drawerKeydown(event) {
    if (event.key === 'Escape') { event.preventDefault(); closeDrawer(); return; }
    if (event.key !== 'Tab') return;
    const drawer = document.getElementById('site-drawer');
    if (!drawer) return;
    const focusable = drawer.querySelectorAll('a[href], button:not([disabled])');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  /* ---------------------------------------------------------------- *
   * Header behaviour
   * ---------------------------------------------------------------- */
  function bindHeader() {
    document.querySelectorAll('[data-nav-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const drawer = document.getElementById('site-drawer');
        if (drawer && drawer.classList.contains('is-open')) closeDrawer();
        else openDrawer();
      });
    });
    const header = document.querySelector('.site-header');
    if (header) {
      const onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  function markActiveNav() {
    const file = currentFile();
    document.querySelectorAll('.nav__link, [data-nav-link]').forEach(function (link) {
      const href = link.getAttribute('href');
      if (href === file) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const page = document.body.getAttribute('data-page');
    document.querySelectorAll('[data-nav-link="' + page + '"]').forEach(function (link) {
      link.setAttribute('aria-current', 'page');
    });
  }

  /* ---------------------------------------------------------------- *
   * Footer + settings binding
   * ---------------------------------------------------------------- */
  function populateFooter() {
    const serviceList = document.querySelector('[data-footer-services]');
    if (serviceList) {
      const services = SalonData.services.enabled().slice(0, 5);
      serviceList.innerHTML = services.map(function (s) {
        return '<li><a href="services.html#' + escapeHtml(s.slug || s.id) + '">' + escapeHtml(I18n.pick(s.name)) + '</a></li>';
      }).join('');
    }
    const branchList = document.querySelector('[data-footer-branches]');
    if (branchList) {
      branchList.innerHTML = SalonData.branches.all().map(function (b) {
        return '<li><a href="branches.html#' + escapeHtml(b.id) + '">' + escapeHtml(I18n.pick(b.name)) + ' · ' + escapeHtml(I18n.pick(b.town)) + '</a></li>';
      }).join('');
    }
    const year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();
  }

  function applySettings() {
    const settings = SalonData.settings.get();
    const phone = settings.bookingPhone || SalonData.PHONE_INTL;
    document.querySelectorAll('[data-phone-text]').forEach(function (el) {
      el.textContent = SalonData.formatPhoneDisplay(phone);
    });
    document.querySelectorAll('[data-call-link]').forEach(function (el) {
      el.setAttribute('href', SalonData.telLink(phone));
    });
    document.querySelectorAll('[data-social="tiktok"]').forEach(function (el) {
      if (settings.tiktokUrl) el.setAttribute('href', settings.tiktokUrl);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });
    document.querySelectorAll('[data-social="youtube"]').forEach(function (el) {
      if (settings.youtubeUrl) el.setAttribute('href', settings.youtubeUrl);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });
    document.querySelectorAll('[data-wa-link]').forEach(function (el) {
      el.setAttribute('href', SalonData.whatsappLink(t('wa_generic_hello'), phone));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });
    const nameEls = document.querySelectorAll('[data-business-name]');
    nameEls.forEach(function (el) { el.textContent = settings.businessName || 'Justine De SALONIST'; });
  }

  /* ---------------------------------------------------------------- *
   * Toasts + live announcements
   * ---------------------------------------------------------------- */
  function toastStack() {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.setAttribute('role', 'region');
      stack.setAttribute('aria-label', t('a11y_notification'));
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    return stack;
  }

  function toast(message, type, options) {
    if (!message) return;
    const opts = options || {};
    const stack = toastStack();
    const el = document.createElement('div');
    el.className = 'toast toast--' + (type || 'info');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    const glyph = type === 'success' ? 'checkCircle' : type === 'error' ? 'alert' : type === 'warn' ? 'alert' : 'info';
    el.innerHTML = icon(glyph) + '<div>' + escapeHtml(message) + '</div>' +
      '<button class="toast__close" type="button" aria-label="' + escapeHtml(t('a11y_close_notification')) + '">✕</button>';
    stack.appendChild(el);
    const remove = function () {
      if (!el.parentNode) return;
      el.classList.add('is-leaving');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    };
    el.querySelector('.toast__close').addEventListener('click', remove);
    setTimeout(remove, opts.duration || 5200);
  }

  function announce(message) {
    if (!message) return;
    let region = document.getElementById('sr-announcer');
    if (!region) {
      region = document.createElement('div');
      region.id = 'sr-announcer';
      region.className = 'sr-only';
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      document.body.appendChild(region);
    }
    region.textContent = '';
    setTimeout(function () { region.textContent = message; }, 60);
  }

  /* ---------------------------------------------------------------- *
   * Dialogs
   * ---------------------------------------------------------------- */
  let appDialog = null;

  function ensureDialog() {
    if (appDialog && document.body.contains(appDialog)) return appDialog;
    appDialog = document.createElement('dialog');
    appDialog.className = 'modal';
    appDialog.id = 'app-dialog';
    document.body.appendChild(appDialog);
    return appDialog;
  }

  function closeDialog() {
    if (appDialog && appDialog.open) appDialog.close();
  }

  function openDialog(options) {
    const opts = options || {};
    const dialog = ensureDialog();
    dialog.innerHTML = [
      '<div class="modal__head">',
      '  <h2 id="app-dialog-title">' + escapeHtml(opts.title || '') + '</h2>',
      '  <button class="icon-btn" type="button" data-dialog-close aria-label="' + escapeHtml(t('close')) + '">' + icon('close') + '</button>',
      '</div>',
      '<div class="modal__body">' + (opts.body || '') + '</div>',
      opts.footer ? '<div class="modal__foot">' + opts.footer + '</div>' : ''
    ].join('');
    dialog.setAttribute('aria-labelledby', 'app-dialog-title');
    if (opts.size) dialog.style.maxWidth = opts.size;
    dialog.querySelectorAll('[data-dialog-close]').forEach(function (btn) {
      btn.addEventListener('click', closeDialog);
    });
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('is-locked');
    dialog.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
      if (typeof opts.onClose === 'function') opts.onClose();
    }, { once: true });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        const inDialog = event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!inDialog) closeDialog();
      }
    });
    if (typeof opts.onMount === 'function') opts.onMount(dialog);
    return dialog;
  }

  /* ---------------------------------------------------------------- *
   * Privacy notice (shared by every page)
   * ---------------------------------------------------------------- */
  function buildPrivacyDialog() {
    if (document.getElementById('privacy-dialog')) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'modal';
    dialog.id = 'privacy-dialog';
    dialog.setAttribute('aria-labelledby', 'privacy-title');
    dialog.innerHTML = [
      '<div class="modal__head"><h2 id="privacy-title" data-i18n="privacy_title"></h2>',
      '<button class="icon-btn" type="button" data-privacy-close aria-label="' + escapeHtml(t('close')) + '">' + icon('close') + '</button></div>',
      '<div class="modal__body">',
      '  <div class="notice">' + icon('shield') + '<div><strong data-i18n="demo_label"></strong><span data-i18n="privacy_intro"></span></div></div>',
      '  <p data-i18n="privacy_p1"></p>',
      '  <p data-i18n="privacy_p2"></p>',
      '  <p data-i18n="privacy_p3"></p>',
      '  <p data-i18n="privacy_p4"></p>',
      '</div>',
      '<div class="modal__foot"><button class="btn btn--primary" type="button" data-privacy-close data-i18n="privacy_ok"></button></div>'
    ].join('');
    document.body.appendChild(dialog);
    dialog.querySelectorAll('[data-privacy-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { dialog.close(); document.body.classList.remove('is-locked'); });
    });
    document.querySelectorAll('[data-privacy-open]').forEach(function (btn) {
      if (btn.dataset.privacyBound === 'true') return;
      btn.dataset.privacyBound = 'true';
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        document.body.classList.add('is-locked');
        dialog.showModal();
      });
    });
  }

  /* ---------------------------------------------------------------- *
   * Reveal on scroll (respects reduced motion)
   * ---------------------------------------------------------------- */
  function setupReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, index) {
      el.style.transitionDelay = Math.min(index % 4, 3) * 70 + 'ms';
      observer.observe(el);
    });
  }

  /* ---------------------------------------------------------------- *
   * Formatting + WhatsApp helpers
   * ---------------------------------------------------------------- */
  function locale() {
    return I18n.language === 'sw' ? 'sw-KE' : 'en-GB';
  }

  function formatDate(iso, style) {
    if (!iso) return '';
    const date = new Date(String(iso) + 'T12:00:00');
    if (isNaN(date.getTime())) return String(iso);
    let opts;
    if (style === 'short') opts = { day: 'numeric', month: 'short', year: 'numeric' };
    else if (style === 'time') opts = { hour: '2-digit', minute: '2-digit', hour12: false };
    else opts = { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' };
    try { return new Intl.DateTimeFormat(locale(), opts).format(date); }
    catch (err) { return date.toDateString(); }
  }

  function formatTimestamp(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
    } catch (err) { return date.toLocaleString(); }
  }

  function formatTime(value) {
    if (!value) return '';
    return value;
  }

  function waMessage(details) {
    const d = details || {};
    const lines = [t('wa_intro'), ''];
    if (d.name) lines.push('• ' + t('wa_name') + ': ' + d.name);
    if (d.phone) lines.push('• ' + t('wa_phone') + ': ' + d.phone);
    if (d.branch) lines.push('• ' + t('wa_branch') + ': ' + d.branch);
    if (d.service) lines.push('• ' + t('wa_service') + ': ' + d.service);
    if (d.date) lines.push('• ' + t('wa_date') + ': ' + d.date);
    if (d.time) lines.push('• ' + t('wa_time') + ': ' + d.time);
    if (d.ref) lines.push('• ' + t('wa_ref') + ': ' + d.ref);
    if (d.notes) lines.push('• ' + t('wa_notes') + ': ' + d.notes);
    lines.push('', t('wa_outro'));
    return lines.join('\n');
  }

  function waLinkFor(details) {
    const phone = SalonData.settings.get().bookingPhone || SalonData.PHONE_INTL;
    return SalonData.whatsappLink(waMessage(details), phone);
  }

  function emptyState(title, text, iconName, actionHtml) {
    return '<div class="empty-state">' + icon(iconName || 'sparkles') +
      '<h3>' + escapeHtml(title) + '</h3>' +
      '<p>' + escapeHtml(text) + '</p>' +
      (actionHtml || '') + '</div>';
  }

  function setBusy(button, busy, busyLabel) {
    if (!button) return;
    if (busy) {
      button.dataset.originalLabel = button.innerHTML;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.innerHTML = escapeHtml(busyLabel || t('loading'));
    } else {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      if (button.dataset.originalLabel) {
        button.innerHTML = button.dataset.originalLabel;
        delete button.dataset.originalLabel;
      }
    }
  }

  function debounce(fn, delay) {
    let timer = null;
    return function () {
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(null, args); }, delay || 200);
    };
  }

  function statusBadge(status) {
    const label = t('admin_status_' + status) || status;
    return '<span class="badge badge--' + escapeHtml(status) + '">' + escapeHtml(label) + '</span>';
  }

  /* ---------------------------------------------------------------- *
   * Boot
   * ---------------------------------------------------------------- */
  function boot() {
    if (document.body) document.body.classList.add('js');
    SalonData.seed();
    buildDrawer();
    SalonTheme.init();
    I18n.init();
    bindHeader();
    buildPrivacyDialog();
    populateFooter();
    applySettings();
    markActiveNav();
    if (document.getElementById('privacy-dialog')) I18n.apply(document.getElementById('privacy-dialog'));
    setupReveal();

    document.addEventListener('salon:announce', function (event) {
      if (event.detail && event.detail.message) announce(event.detail.message);
    });
    document.addEventListener('salon:languagechange', function () {
      const drawer = document.getElementById('site-drawer');
      if (drawer) drawer.setAttribute('aria-label', t('menu'));
      const stack = document.querySelector('.toast-stack');
      if (stack) stack.setAttribute('aria-label', t('a11y_notification'));
      populateFooter();
      applySettings();
      markActiveNav();
      if (appDialog && appDialog.open) closeDialog();
      if (SalonData.storageError() === 'quota') toast(t('err_storage'), 'error');
    });
    document.addEventListener('salon:datachange', function () {
      populateFooter();
      applySettings();
      markActiveNav();
    });
    document.addEventListener('salon:settingschange', applySettings);
    document.addEventListener('salon:themechange', function () {
      document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', SalonTheme.current() === 'dark' ? 'true' : 'false');
      });
    });

    if (SalonData.storageError() === 'quota') {
      setTimeout(function () { toast(t('err_storage'), 'error'); }, 600);
    }
    global.SalonReady = true;
    document.dispatchEvent(new CustomEvent('salon:ready'));
  }

  global.SalonApp = {
    NAV_ITEMS: NAV_ITEMS,
    icon: icon,
    t: t,
    escapeHtml: escapeHtml,
    toast: toast,
    announce: announce,
    openDialog: openDialog,
    closeDialog: closeDialog,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    formatDate: formatDate,
    formatTimestamp: formatTimestamp,
    locale: locale,
    waMessage: waMessage,
    waLinkFor: waLinkFor,
    emptyState: emptyState,
    setBusy: setBusy,
    debounce: debounce,
    statusBadge: statusBadge,
    currentFile: currentFile
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
