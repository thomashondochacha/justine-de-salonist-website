/* ==========================================================================
   Justine De SALONIST — contact page
   The form validates input and stores a DEMONSTRATION enquiry in LocalStorage.
   It does not email or WhatsApp the salon — the UI states this clearly.
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.SalonData;
  const A = global.SalonApp;
  const t = function (key, params) { return I18n.t(key, params); };

  let els = {};
  let touched = false;

  function setError(name, message) {
    const input = els[name];
    const box = document.querySelector('[data-contact-error="' + name + '"]');
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (box) box.textContent = message || '';
    return !message;
  }

  function validate() {
    const errors = {};
    if (!els.name.value.trim() || els.name.value.trim().length < 2) errors.name = t('err_name');
    if (!els.phone.value.trim()) errors.phone = t('err_required');
    else if (!/^(\+?254|0)[17]\d{8}$/.test(els.phone.value.replace(/[\s()\-.]/g, ''))) errors.phone = t('err_phone');
    if (!els.subject.value) errors.subject = t('err_subject');
    if (!els.message.value.trim() || els.message.value.trim().length < 10) errors.message = t('err_message');
    Object.keys(errors).forEach(function (key) { setError(key, errors[key]); });
    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function submit(event) {
    event.preventDefault();
    touched = true;
    const result = validate();
    if (!result.valid) {
      const first = Object.keys(result.errors)[0];
      setError(first, result.errors[first]);
      els[first].focus();
      A.announce(t(result.errors[first]));
      const status = document.getElementById('contact-form-status');
      if (status) {
        status.className = 'form-status form-status--err';
        status.textContent = t(result.errors[first]);
      }
      return;
    }
    const subjectKey = els.subject.value;
    const enquiry = {
      id: 'ENQ-' + D.uid('').replace(/^-/, '') + '-' + Date.now().toString(36).toUpperCase().slice(-4),
      name: els.name.value.trim(),
      phone: els.phone.value.trim(),
      subject: subjectKey,
      subjectLabel: t('contact_subject_' + subjectKey),
      message: els.message.value.trim(),
      read: false,
      createdAt: new Date().toISOString(),
      demo: true
    };
    D.enquiries.save(enquiry);
    const form = document.getElementById('contact-form');
    form.reset();
    Object.keys(els).forEach(function (key) { setError(key, ''); });
    const status = document.getElementById('contact-form-status');
    if (status) {
      status.className = 'form-status form-status--ok';
      status.textContent = t('contact_success', { name: enquiry.name });
    }
    A.toast(t('contact_saved_toast'), 'success');
    A.announce(t('contact_success', { name: enquiry.name }));
  }

  function init() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    els = {
      name: document.getElementById('contact-name'),
      phone: document.getElementById('contact-phone'),
      subject: document.getElementById('contact-subject'),
      message: document.getElementById('contact-message')
    };
    form.addEventListener('submit', submit);
    form.addEventListener('input', function () {
      if (!touched) return;
      const key = Object.keys(els).filter(function (k) { return els[k] === document.activeElement; })[0];
      if (key) setError(key, '');
    });
    form.addEventListener('blur', function (event) {
      if (!touched) return;
      const key = Object.keys(els).filter(function (k) { return els[k] === event.target; })[0];
      if (!key) return;
      const res = validate();
      setError(key, res.errors[key] || '');
    }, true);
    document.addEventListener('salon:languagechange', function () {
      const status = document.getElementById('contact-form-status');
      if (status) status.textContent = '';
    });
  }

  if (global.SalonReady) init();
  else document.addEventListener('salon:ready', init);
})(window);
