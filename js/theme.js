/* ==========================================================================
   Justine De SALONIST — theme engine (Light / Dark / System)
   --------------------------------------------------------------------------
   Theme is resolved before first paint by the tiny inline script in each page's
   <head> (see the THEME BOOT comment) so there is no flash of the wrong theme.
   This file handles the toggle, persistence, OS preference and cross-tab sync.
   ========================================================================== */
(function (global) {
  'use strict';

  const KEY = 'justineSalonTheme';
  const media = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
  let preference = 'system';

  function stored() {
    try { return localStorage.getItem(KEY); } catch (err) { return null; }
  }

  function systemTheme() {
    return media && media.matches ? 'dark' : 'light';
  }

  function resolve(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    if (pref === 'system') return systemTheme();
    return systemTheme();
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function updateMeta(theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#131211' : '#f8f4ee');
  }

  function updateControls() {
    const theme = currentTheme();
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      if (global.I18n) {
        btn.setAttribute('aria-label', I18n.t('theme_toggle'));
        btn.setAttribute('title', I18n.t(theme === 'dark' ? 'theme_current_dark' : 'theme_current_light'));
      }
    });
    document.querySelectorAll('[data-theme-choice]').forEach(function (input) {
      const isRadio = input.type === 'radio' || input.tagName === 'SELECT';
      if (isRadio) {
        if (input.tagName === 'SELECT') {
          input.value = preference === 'light' || preference === 'dark' ? preference : 'system';
        } else {
          input.checked = input.value === (preference || 'system');
        }
      }
    });
    document.querySelectorAll('[data-theme-state-label]').forEach(function (el) {
      el.textContent = theme === 'dark'
        ? (global.I18n ? I18n.t('theme_dark') : 'Dark mode')
        : (global.I18n ? I18n.t('theme_light') : 'Light mode');
    });
  }

  function apply(pref, options) {
    const opts = options || {};
    preference = pref || stored() || 'system';
    const theme = resolve(preference);
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    if (opts.persist) {
      try { localStorage.setItem(KEY, preference); } catch (err) { /* storage blocked */ }
    }
    updateMeta(theme);
    updateControls();
    if (!opts.silent) {
      document.dispatchEvent(new CustomEvent('salon:themechange', {
        detail: { theme: theme, preference: preference, persisted: !!opts.persist }
      }));
    }
    return theme;
  }

  function toggle() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    apply(next, { persist: true });
    if (global.I18n) {
      document.dispatchEvent(new CustomEvent('salon:announce', {
        detail: { message: I18n.t(next === 'dark' ? 'theme_dark' : 'theme_light') }
      }));
    }
    return next;
  }

  function setPreference(pref, persist) {
    return apply(pref, { persist: persist !== false });
  }

  function init() {
    apply(stored() || 'system', { silent: true });
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      if (btn.dataset.themeBound === 'true') return;
      btn.dataset.themeBound = 'true';
      btn.addEventListener('click', function () { toggle(); });
    });
    document.querySelectorAll('[data-theme-choice]').forEach(function (input) {
      if (input.dataset.themeBound === 'true') return;
      input.dataset.themeBound = 'true';
      input.addEventListener('change', function () {
        setPreference(input.value, true);
        if (global.SalonApp) SalonApp.toast(I18n.t('theme_updated'), 'success');
      });
    });
    if (media) {
      const listener = function () {
        if (preference === 'system' || !stored()) apply(preference, { silent: false });
      };
      if (media.addEventListener) media.addEventListener('change', listener);
      else if (media.addListener) media.addListener(listener);
    }
    window.addEventListener('storage', function (event) {
      if (event.key === KEY) apply(event.newValue || 'system', { silent: false });
    });
    document.addEventListener('salon:languagechange', updateControls);
    return currentTheme();
  }

  global.SalonTheme = {
    KEY: KEY,
    init: init,
    apply: apply,
    toggle: toggle,
    setPreference: setPreference,
    resolve: resolve,
    systemTheme: systemTheme,
    current: currentTheme,
    get preference() { return preference; },
    get stored() { return stored(); }
  };
})(window);
