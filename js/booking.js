/* ==========================================================================
   Justine De SALONIST — appointment request engine
   --------------------------------------------------------------------------
   Demonstration behaviour:
   • validates name, Kenyan phone, service, branch, date window, time, consent
   • stores the request in this browser only (LocalStorage)
   • generates a unique reference (JDS-XXXXXX)
   • shows a confirmation that explicitly says the salon must still confirm
   • prepares (never auto-sends) a WhatsApp message
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.SalonData;
  const A = global.SalonApp;
  const t = function (key, params) { return I18n.t(key, params); };
  const pick = function (value) { return I18n.pick(value); };

  let els = {};
  let lastBooking = null;
  let touched = false;

  /* ---------------- Data population ---------------- */
  function timeOptions(selected) {
    const groups = { morning: [], afternoon: [], evening: [] };
    D.TIME_SLOTS.forEach(function (slot) {
      groups[slot.period].push(slot.value);
    });
    return Object.keys(groups).map(function (period) {
      if (!groups[period].length) return '';
      return '<optgroup label="' + A.escapeHtml(t('time_' + period)) + '">' +
        groups[period].map(function (value) {
          return '<option value="' + value + '"' + (value === selected ? ' selected' : '') + '>' +
            value + ' — ' + A.escapeHtml(t('time_' + period)) + '</option>';
        }).join('') + '</optgroup>';
    }).join('');
  }

  function fillServiceSelect(selected) {
    const select = els.service;
    if (!select) return;
    const services = D.services.enabled();
    select.innerHTML = '<option value="">' + A.escapeHtml(t('booking_service_ph')) + '</option>' +
      services.map(function (service) {
        return '<option value="' + A.escapeHtml(service.id) + '"' + (service.id === selected ? ' selected' : '') + '>' +
          A.escapeHtml(pick(service.name)) + '</option>';
      }).join('');
  }

  function fillBranchSelect(selected) {
    const select = els.branch;
    if (!select) return;
    select.innerHTML = '<option value="">' + A.escapeHtml(t('booking_branch_ph')) + '</option>' +
      D.branches.all().map(function (branch) {
        return '<option value="' + A.escapeHtml(branch.id) + '"' + (branch.id === selected ? ' selected' : '') + '>' +
          A.escapeHtml(pick(branch.name)) + ' — ' + A.escapeHtml(pick(branch.town)) + '</option>';
      }).join('');
  }

  function applyDateRules() {
    const settings = D.settings.get();
    const lead = Math.max(0, Number(settings.minLeadDays) || 0);
    const windowDays = Math.max(1, Number(settings.bookingWindowDays) || 60);
    if (els.date) {
      els.date.min = D.addDaysISO(lead);
      els.date.max = D.addDaysISO(windowDays);
    }
    const hint = document.getElementById('bk-date-hint');
    if (hint) {
      hint.textContent = t('err_date_range', { days: windowDays });
    }
  }

  /* ---------------- Summary ---------------- */
  function currentValues() {
    const service = D.services.all().filter(function (s) { return s.id === els.service.value; })[0];
    const branch = D.branches.all().filter(function (b) { return b.id === els.branch.value; })[0];
    return {
      name: els.name.value.trim(),
      phone: els.phone.value.trim(),
      serviceId: els.service.value,
      service: service ? pick(service.name) : '',
      branchId: els.branch.value,
      branch: branch ? pick(branch.name) : '',
      date: els.date.value,
      time: els.time.value,
      notes: els.notes.value.trim()
    };
  }

  function updateSummary() {
    const v = currentValues();
    const set = function (key, text) {
      const el = document.querySelector('[data-summary="' + key + '"]');
      if (el) el.textContent = text || t('booking_summary_not_set');
    };
    set('service', v.service);
    set('branch', v.branch);
    set('date', v.date ? A.formatDate(v.date, 'long') : '');
    set('time', v.time);
    set('name', v.name);
    set('phone', v.phone);
    const hint = document.getElementById('booking-summary-hint');
    if (hint) {
      const complete = v.name && v.phone && v.service && v.branch && v.date && v.time;
      hint.textContent = complete ? t('booking_availability_note') : t('booking_summary_empty');
    }
  }

  /* ---------------- Validation ---------------- */
  function normalisePhone(raw) {
    const cleaned = String(raw || '').replace(/[\s()\-.]/g, '');
    if (!cleaned) return { valid: false, value: '' };
    if (/^0[17]\d{8}$/.test(cleaned)) return { valid: true, value: '+254' + cleaned.slice(1) };
    if (/^254[17]\d{8}$/.test(cleaned)) return { valid: true, value: '+' + cleaned };
    if (/^\+254[17]\d{8}$/.test(cleaned)) return { valid: true, value: cleaned };
    if (/^[17]\d{8}$/.test(cleaned)) return { valid: true, value: '+254' + cleaned };
    return { valid: false, value: cleaned };
  }

  function setError(fieldName, message) {
    const input = els[fieldName];
    const errorEl = document.querySelector('[data-error-for="' + fieldName + '"]');
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (errorEl) errorEl.textContent = message || '';
    return !message;
  }

  function validate(options) {
    const opts = options || {};
    const v = currentValues();
    const settings = D.settings.get();
    const windowDays = Math.max(1, Number(settings.bookingWindowDays) || 60);
    const lead = Math.max(0, Number(settings.minLeadDays) || 0);
    let firstInvalid = null;
    const errors = {};

    if (!v.name || v.name.length < 2) errors.name = t('err_name');
    if (!v.phone) errors.phone = t('err_required');
    else if (!normalisePhone(v.phone).valid) errors.phone = t('err_phone');
    if (!v.serviceId) errors.service = t('err_service');
    if (!v.branchId) errors.branch = t('err_branch');
    if (!v.date) errors.date = t('err_date');
    else if (D.isPastDate(v.date)) errors.date = t('err_date_past');
    else if (v.date < D.addDaysISO(lead)) errors.date = t('err_date_range', { days: windowDays });
    else if (v.date > D.addDaysISO(windowDays)) errors.date = t('err_date_range', { days: windowDays });
    if (!v.time) errors.time = t('err_time');
    if (!els.consent.checked) errors.consent = t('err_consent');
    if (els.notes.value.length > 600) errors.notes = t('err_notes_long');

    Object.keys(els).forEach(function (key) {
      if (els[key] && els[key].getAttribute && els[key].tagName !== 'FIELDSET') {
        setError(key, errors[key] || '');
      }
    });
    // Consent lives in a fieldset
    const consentError = document.querySelector('[data-error-for="consent"]');
    if (consentError) consentError.textContent = errors.consent || '';
    if (errors.consent) els.consent.setAttribute('aria-invalid', 'true');
    else els.consent.removeAttribute('aria-invalid');

    const order = ['name', 'phone', 'service', 'branch', 'date', 'time', 'consent'];
    for (let i = 0; i < order.length; i++) {
      if (errors[order[i]]) { firstInvalid = els[order[i]]; break; }
    }
    if (firstInvalid && opts.focus !== false) {
      firstInvalid.focus({ preventScroll: false });
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return { valid: Object.keys(errors).length === 0, errors: errors, value: v };
  }

  /* ---------------- WhatsApp ---------------- */
  function waDetails(values, ref) {
    const v = values || currentValues();
    return {
      name: v.name,
      phone: v.phone,
      branch: v.branch,
      service: v.service,
      date: v.date ? A.formatDate(v.date, 'long') : '',
      time: v.time,
      ref: ref || '',
      notes: v.notes
    };
  }

  function prepareWhatsApp(showErrors) {
    const result = validate({ focus: !!showErrors });
    if (!result.valid) {
      if (showErrors) A.toast(t('err_generic'), 'error');
      return null;
    }
    return A.waLinkFor(waDetails(result.value));
  }

  /* ---------------- Submission ---------------- */
  function submit(event) {
    event.preventDefault();
    touched = true;
    const result = validate();
    if (!result.valid) {
      const firstKey = Object.keys(result.errors)[0];
      A.announce(t(result.errors[firstKey]));
      const box = document.getElementById('booking-form-status');
      if (box) {
        box.className = 'form-status form-status--err';
        box.textContent = t(result.errors[firstKey]);
      }
      return;
    }

    const phone = normalisePhone(result.value.phone).value;
    const service = D.services.all().filter(function (s) { return s.id === result.value.serviceId; })[0];
    const branch = D.branches.all().filter(function (b) { return b.id === result.value.branchId; })[0];
    const bookings = D.bookings.all();
    const ref = D.uniqueRef(bookings);

    const booking = {
      ref: ref,
      name: result.value.name,
      phone: phone,
      phoneDisplay: D.formatPhoneDisplay(phone),
      serviceId: service ? service.id : result.value.serviceId,
      serviceName: service ? pick(service.name) : result.value.service,
      branchId: branch ? branch.id : result.value.branchId,
      branchName: branch ? pick(branch.name) : result.value.branch,
      date: result.value.date,
      time: result.value.time,
      notes: result.value.notes,
      status: 'pending',
      internalNotes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      demo: true
    };

    const saved = D.bookings.save(booking);
    if (!saved || D.storageError() === 'quota') {
      A.toast(t('err_storage'), 'error');
      return;
    }
    lastBooking = booking;

    const status = document.getElementById('booking-form-status');
    if (status) {
      status.className = 'form-status form-status--ok';
      status.textContent = t('booking_saved_toast');
    }
    A.toast(t('booking_saved_toast'), 'success');
    showConfirmation(booking);
    resetForm(false);
  }

  function resetForm(clearStatus) {
    els.form.reset();
    fillServiceSelect();
    fillBranchSelect();
    if (els.time) els.time.innerHTML = '<option value="">' + A.escapeHtml(t('booking_time_ph')) + '</option>' + timeOptions();
    Object.keys(els).forEach(function (key) {
      setError(key, '');
    });
    const consentError = document.querySelector('[data-error-for="consent"]');
    if (consentError) consentError.textContent = '';
    updateSummary();
    if (clearStatus) {
      const status = document.getElementById('booking-form-status');
      if (status) { status.textContent = ''; status.className = 'form-status'; }
    }
  }

  function showConfirmation(booking) {
    const waUrl = A.waLinkFor(waDetails({
      name: booking.name,
      phone: booking.phoneDisplay || booking.phone,
      branch: booking.branchName,
      service: booking.serviceName,
      date: A.formatDate(booking.date, 'long'),
      time: booking.time,
      notes: booking.notes
    }, booking.ref));

    A.openDialog({
      title: t('booking_success_title'),
      size: '680px',
      body: [
        '<div class="modal__icon">' + A.icon('checkCircle') + '</div>',
        '<p>' + A.escapeHtml(t('booking_success_text')) + '</p>',
        '<div class="summary" style="box-shadow:none">',
        '  <div class="between"><span class="field__label">' + A.escapeHtml(t('booking_success_ref')) + '</span>',
        '  <span class="booking-ref">' + A.escapeHtml(booking.ref) + '</span></div>',
        '</div>',
        '<div>',
        '  <h3 style="font-size:var(--fs-base);margin-bottom:var(--sp-3)">' + A.escapeHtml(t('booking_success_next')) + '</h3>',
        '  <ol class="timeline">',
        '    <li><span class="timeline__dot">1</span><div>' + A.escapeHtml(t('booking_success_step_1')) + '</div></li>',
        '    <li><span class="timeline__dot">2</span><div>' + A.escapeHtml(t('booking_success_step_2')) + '</div></li>',
        '    <li><span class="timeline__dot">3</span><div>' + A.escapeHtml(t('booking_success_step_3')) + '</div></li>',
        '  </ol>',
        '</div>',
        '<div class="notice">' + A.icon('info') + '<div>' + A.escapeHtml(t('booking_success_local')) + '</div></div>',
        '<div class="summary" style="box-shadow:none">',
        '  <dl class="summary__list" style="margin:0">',
        '    <div class="summary__row"><dt>' + A.escapeHtml(t('booking_summary_service')) + '</dt><dd>' + A.escapeHtml(booking.serviceName) + '</dd></div>',
        '    <div class="summary__row"><dt>' + A.escapeHtml(t('booking_summary_branch')) + '</dt><dd>' + A.escapeHtml(booking.branchName) + '</dd></div>',
        '    <div class="summary__row"><dt>' + A.escapeHtml(t('booking_summary_date')) + '</dt><dd>' + A.escapeHtml(A.formatDate(booking.date, 'long')) + '</dd></div>',
        '    <div class="summary__row" style="border-bottom:0"><dt>' + A.escapeHtml(t('booking_summary_time')) + '</dt><dd>' + A.escapeHtml(booking.time) + '</dd></div>',
        '  </dl>',
        '</div>',
        '<div>',
        '  <a class="btn btn--primary btn--block" href="' + A.escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer">' + A.icon('whatsapp') + A.escapeHtml(t('booking_success_wa')) + '</a>',
        '  <p class="field__hint" style="margin-top:var(--sp-2)">' + A.escapeHtml(t('booking_success_wa_hint')) + '</p>',
        '</div>'
      ].join(''),
      footer: [
        '<a class="btn btn--ghost btn--sm" href="gallery.html">' + A.escapeHtml(t('booking_success_gallery')) + '</a>',
        '<button class="btn btn--outline btn--sm" type="button" data-dialog-close>' + A.escapeHtml(t('booking_success_another')) + '</button>'
      ].join(''),
      onClose: function () {
        if (els.name) els.name.focus({ preventScroll: true });
      }
    });
  }

  /* ---------------- Wiring ---------------- */
  function prefillFromQuery() {
    const params = new URLSearchParams(location.search);
    const service = params.get('service');
    const branch = params.get('branch');
    if (service) {
      const match = D.services.all().filter(function (s) {
        return s.slug === service || s.id === service;
      })[0];
      if (match) els.service.value = match.id;
    }
    if (branch) {
      const matchBranch = D.branches.all().filter(function (b) { return b.id === branch; })[0];
      if (matchBranch) els.branch.value = matchBranch.id;
    }
    updateSummary();
  }

  function init() {
    const form = document.getElementById('booking-form');
    if (!form) return;
    els = {
      form: form,
      name: document.getElementById('bk-name'),
      phone: document.getElementById('bk-phone'),
      service: document.getElementById('bk-service'),
      branch: document.getElementById('bk-branch'),
      date: document.getElementById('bk-date'),
      time: document.getElementById('bk-time'),
      notes: document.getElementById('bk-notes'),
      consent: document.getElementById('bk-consent')
    };
    fillServiceSelect();
    fillBranchSelect();
    const currentTime = els.time.value;
    els.time.innerHTML = '<option value="">' + A.escapeHtml(t('booking_time_ph')) + '</option>' + timeOptions(currentTime);
    applyDateRules();
    updateSummary();
    prefillFromQuery();

    form.addEventListener('submit', submit);
    form.addEventListener('input', function () {
      if (touched) {
        const key = Object.keys(els).filter(function (k) { return els[k] === document.activeElement; })[0];
        if (key) setError(key, '');
      }
      updateSummary();
    });
    form.addEventListener('change', function () {
      updateSummary();
      if (touched) {
        const key = Object.keys(els).filter(function (k) { return els[k] === document.activeElement; })[0];
        if (key) {
          const res = validate({ focus: false });
          setError(key, res.errors[key] || '');
        }
      }
    });
    form.addEventListener('blur', function (event) {
      const target = event.target;
      if (!target || !target.id) return;
      const key = Object.keys(els).filter(function (k) { return els[k] === target; })[0];
      if (!key) return;
      const res = validate({ focus: false });
      setError(key, res.errors[key] || '');
    }, true);

    const waBtn = document.getElementById('booking-wa');
    if (waBtn) {
      waBtn.addEventListener('click', function (event) {
        event.preventDefault();
        const url = prepareWhatsApp(true);
        if (url) window.open(url, '_blank', 'noopener');
      });
    }

    document.addEventListener('salon:languagechange', function () {
      const serviceVal = els.service.value;
      const branchVal = els.branch.value;
      const timeVal = els.time.value;
      fillServiceSelect(serviceVal);
      fillBranchSelect(branchVal);
      els.time.innerHTML = '<option value="">' + A.escapeHtml(t('booking_time_ph')) + '</option>' + timeOptions(timeVal);
      applyDateRules();
      updateSummary();
    });
    document.addEventListener('salon:datachange', function () {
      const serviceVal = els.service.value;
      const branchVal = els.branch.value;
      fillServiceSelect(serviceVal);
      fillBranchSelect(branchVal);
      updateSummary();
    });
    document.addEventListener('salon:settingschange', applyDateRules);
  }

  if (global.SalonReady) init();
  else document.addEventListener('salon:ready', init);
})(window);
