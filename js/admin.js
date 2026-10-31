/* ==========================================================================
   Justine De SALONIST — demonstration admin dashboard
   --------------------------------------------------------------------------
   SECURITY: this is NOT authentication. There is no server, no password and no
   access control. The gate below simply reveals a local dashboard used for
   presentations. See README.md before deploying anything similar.
   ========================================================================== */
(function (global) {
  'use strict';

  const D = global.SalonData;
  const A = global.SalonApp;
  const t = function (key, params) { return I18n.t(key, params); };
  const pick = function (value) { return I18n.pick(value); };

  const SECTIONS = ['overview', 'appointments', 'services', 'gallery', 'branches', 'enquiries', 'settings', 'language', 'theme', 'reset'];
  const CATEGORY_ORDER = ['cornrows', 'stitch', 'sasha', 'protective', 'contemporary'];

  const state = {
    tab: 'overview',
    search: '',
    branch: 'all',
    status: 'all',
    date: '',
    enquiryRead: 'all'
  };

  let gate, shell, main;

  /* ---------------------------------------------------------------- *
   * Small helpers
   * ---------------------------------------------------------------- */
  function session() {
    try {
      const raw = localStorage.getItem(D.KEYS.adminSession);
      return raw ? JSON.parse(raw) : null;
    } catch (err) { return null; }
  }

  function setSession(value) {
    try {
      if (value) localStorage.setItem(D.KEYS.adminSession, JSON.stringify(value));
      else localStorage.removeItem(D.KEYS.adminSession);
    } catch (err) { /* ignore */ }
  }

  function bookings() {
    return D.bookings.all().slice().sort(function (a, b) {
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  }

  function statusLabel(status) {
    return t('admin_status_' + status);
  }

  function categoryOptions(selected) {
    return CATEGORY_ORDER.map(function (key) {
      return '<option value="' + key + '"' + (key === selected ? ' selected' : '') + '>' + A.escapeHtml(t('cat_' + key)) + '</option>';
    }).join('');
  }

  function counts() {
    const list = bookings();
    const out = { total: list.length, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    list.forEach(function (b) { if (out[b.status] !== undefined) out[b.status]++; });
    out.enquiries = D.enquiries.all().length;
    out.unread = D.enquiries.all().filter(function (e) { return !e.read; }).length;
    return out;
  }

  function customerWa(phone, name) {
    let digits = String(phone || '').replace(/\D/g, '');
    if (digits.indexOf('0') === 0) digits = '254' + digits.slice(1);
    return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(t('admin_wa_customer', { name: name }));
  }

  function csvCell(value) {
    return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
  }

  function downloadCsv(rows, filename) {
    const csv = rows.map(function (row) { return row.map(csvCell).join(','); }).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function todayStamp() {
    return D.todayISO();
  }

  /* ---------------------------------------------------------------- *
   * Filtering
   * ---------------------------------------------------------------- */
  function filteredBookings() {
    const search = state.search.trim().toLowerCase();
    return bookings().filter(function (b) {
      if (state.branch !== 'all' && b.branchId !== state.branch) return false;
      if (state.status !== 'all' && b.status !== state.status) return false;
      if (state.date && b.date !== state.date) return false;
      if (search) {
        const haystack = [b.ref, b.name, b.phone, b.serviceName, b.branchName].join(' ').toLowerCase();
        if (haystack.indexOf(search) === -1) return false;
      }
      return true;
    });
  }

  function filteredEnquiries() {
    return D.enquiries.all().filter(function (e) {
      if (state.enquiryRead === 'unread') return !e.read;
      if (state.enquiryRead === 'read') return !!e.read;
      return true;
    });
  }

  /* ---------------------------------------------------------------- *
   * Overview
   * ---------------------------------------------------------------- */
  function statCard(label, value, hint, tone) {
    return '<div class="stat ' + (tone ? 'stat--' + tone : '') + '">' +
      '<span class="stat__label">' + A.escapeHtml(label) + '</span>' +
      '<span class="stat__value">' + value + '</span>' +
      '<span class="stat__hint">' + A.escapeHtml(hint || t('admin_metric_demo_tag')) + '</span>' +
      '</div>';
  }

  function bars(items, total) {
    return '<div class="bars">' + items.map(function (item) {
      const pct = total ? Math.round((item.count / total) * 100) : 0;
      return '<div class="bar-row"><span>' + A.escapeHtml(item.label) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + pct + '%"></span></span>' +
        '<strong>' + item.count + '</strong></div>';
    }).join('') + '</div>';
  }

  function renderOverview() {
    const c = counts();
    const list = bookings();
    const branches = D.branches.all();
    const branchItems = branches.map(function (branch) {
      return {
        label: pick(branch.name),
        count: list.filter(function (b) { return b.branchId === branch.id; }).length
      };
    });
    const statusItems = ['pending', 'confirmed', 'completed', 'cancelled'].map(function (status) {
      return { label: statusLabel(status), count: c[status] || 0 };
    });
    const recent = list.slice(0, 5);
    const enquiries = D.enquiries.all().slice(0, 4);

    return `
      <div class="stat-grid">
        ${statCard(t('admin_metric_total'), c.total, t('admin_metric_demo_tag'))}
        ${statCard(t('admin_metric_pending'), c.pending, t('admin_metric_demo_tag'), 'warn')}
        ${statCard(t('admin_metric_confirmed'), c.confirmed, t('admin_metric_demo_tag'), 'ok')}
        ${statCard(t('admin_metric_completed'), c.completed, t('admin_metric_demo_tag'), 'info')}
        ${statCard(t('admin_metric_cancelled'), c.cancelled, t('admin_metric_demo_tag'), 'danger')}
        ${statCard(t('admin_metric_enquiries'), c.enquiries, t('admin_metric_demo_tag'), 'accent')}
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head">
          <div><h2>${A.escapeHtml(t('admin_recent_bookings'))}</h2><p>${A.escapeHtml(t('admin_data_note'))}</p></div>
          <button class="btn btn--outline btn--sm" type="button" data-admin-tab="appointments">${A.escapeHtml(t('admin_view_all'))}</button>
        </div>
        ${recent.length ? `
        <div class="table-scroll">
          <table class="data-table data-table--stack">
            <thead><tr>
              <th scope="col">${A.escapeHtml(t('admin_table_ref'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_customer'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_service'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_date'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_status'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_actions'))}</th>
            </tr></thead>
            <tbody>
              ${recent.map(function (b) { return `
                <tr>
                  <td data-label="${A.escapeHtml(t('admin_table_ref'))}"><strong>${A.escapeHtml(b.ref)}</strong></td>
                  <td data-label="${A.escapeHtml(t('admin_table_customer'))}">${A.escapeHtml(b.name)}<br><span class="field-note">${A.escapeHtml(b.phoneDisplay || b.phone)}</span></td>
                  <td data-label="${A.escapeHtml(t('admin_table_service'))}">${A.escapeHtml(b.serviceName)}</td>
                  <td data-label="${A.escapeHtml(t('admin_table_date'))}">${A.escapeHtml(A.formatDate(b.date, 'short'))}<br><span class="field-note">${A.escapeHtml(b.time)}</span></td>
                  <td data-label="${A.escapeHtml(t('admin_table_status'))}">${A.statusBadge(b.status)}</td>
                  <td data-label="${A.escapeHtml(t('admin_table_actions'))}">
                    <button class="btn btn--ghost btn--sm" type="button" data-action="view-booking" data-ref="${A.escapeHtml(b.ref)}">${A.escapeHtml(t('admin_view'))}</button>
                  </td>
                </tr>`; }).join('')}
            </tbody>
          </table>
        </div>` : `<div class="admin-panel__body">${A.emptyState(t('admin_no_bookings'), t('admin_no_bookings_text'), 'calendar',
          '<a class="btn btn--primary btn--sm" href="booking.html">' + A.escapeHtml(t('admin_action_new_booking')) + '</a>')}</div>`}
      </div>

      <div class="grid grid--2">
        <div class="admin-panel">
          <div class="admin-panel__head"><div><h2>${A.escapeHtml(t('admin_branch_split'))}</h2><p>${A.escapeHtml(t('admin_data_note'))}</p></div></div>
          <div class="admin-panel__body">${bars(branchItems, c.total)}</div>
        </div>
        <div class="admin-panel">
          <div class="admin-panel__head"><div><h2>${A.escapeHtml(t('admin_status_split'))}</h2><p>${A.escapeHtml(t('admin_data_note'))}</p></div></div>
          <div class="admin-panel__body">${bars(statusItems, c.total)}</div>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head">
          <div><h2>${A.escapeHtml(t('admin_recent_enquiries'))}</h2><p>${A.escapeHtml(t('admin_enquiries_sub'))}</p></div>
          <button class="btn btn--outline btn--sm" type="button" data-admin-tab="enquiries">${A.escapeHtml(t('admin_view_all'))}</button>
        </div>
        ${enquiries.length ? `<ul class="activity">
          ${enquiries.map(function (e) { return `
            <li>
              <span class="activity__dot" aria-hidden="true"></span>
              <div class="activity__body">
                <strong>${A.escapeHtml(e.name)} · ${A.escapeHtml(e.subjectLabel || e.subject)}</strong>
                <span class="activity__meta">${A.escapeHtml(A.formatTimestamp(e.createdAt))} · ${A.escapeHtml(e.phone)}</span>
                <div class="field-note">${A.escapeHtml(String(e.message || '').slice(0, 120))}${String(e.message || '').length > 120 ? '…' : ''}</div>
              </div>
              <button class="btn btn--ghost btn--sm" type="button" data-action="view-enquiry" data-id="${A.escapeHtml(e.id)}">${A.escapeHtml(t('admin_view'))}</button>
            </li>`; }).join('')}
        </ul>` : `<div class="admin-panel__body">${A.emptyState(t('admin_no_enquiries'), t('admin_no_enquiries_text'), 'mail',
          '<a class="btn btn--primary btn--sm" href="contact.html">' + A.escapeHtml(t('nav_contact')) + '</a>')}</div>`}
      </div>

      <div class="admin-panel">
        <div class="admin-panel__head"><div><h2>${A.escapeHtml(t('admin_quick_actions'))}</h2></div></div>
        <div class="admin-panel__body">
          <div class="btn-row">
            <a class="btn btn--primary btn--sm" href="booking.html">${A.icon('plus')}${A.escapeHtml(t('admin_action_new_booking'))}</a>
            <button class="btn btn--outline btn--sm" type="button" data-action="export-bookings">${A.icon('download')}${A.escapeHtml(t('admin_action_export'))}</button>
            <button class="btn btn--outline btn--sm" type="button" data-admin-tab="settings">${A.icon('settings')}${A.escapeHtml(t('admin_action_settings'))}</button>
            <a class="btn btn--ghost btn--sm" href="index.html">${A.icon('external')}${A.escapeHtml(t('admin_view_site'))}</a>
          </div>
          <div class="notice">${A.icon('info')}<div>${A.escapeHtml(t('admin_demo_banner'))}</div></div>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- *
   * Appointments
   * ---------------------------------------------------------------- */
  function appointmentRows() {
    const list = filteredBookings();
    if (!list.length) {
      return '<tr><td colspan="7" data-label="">' + A.emptyState(t('admin_no_results'), t('admin_no_bookings_text'), 'calendar') + '</td></tr>';
    }
    return list.map(function (b) {
      return `
        <tr>
          <td data-label="${A.escapeHtml(t('admin_table_ref'))}"><strong>${A.escapeHtml(b.ref)}</strong><br><span class="field-note">${A.escapeHtml(A.formatTimestamp(b.createdAt))}</span></td>
          <td data-label="${A.escapeHtml(t('admin_table_customer'))}">${A.escapeHtml(b.name)}<br><span class="field-note">${A.escapeHtml(b.phoneDisplay || b.phone)}</span></td>
          <td data-label="${A.escapeHtml(t('admin_table_service'))}">${A.escapeHtml(b.serviceName)}</td>
          <td data-label="${A.escapeHtml(t('admin_table_branch'))}">${A.escapeHtml(b.branchName)}</td>
          <td data-label="${A.escapeHtml(t('admin_table_date'))}">${A.escapeHtml(A.formatDate(b.date, 'short'))}<br><span class="field-note">${A.escapeHtml(b.time)}</span></td>
          <td data-label="${A.escapeHtml(t('admin_table_status'))}">
            <select class="status-select" data-status-change="${A.escapeHtml(b.ref)}" aria-label="${A.escapeHtml(t('admin_table_status'))} ${A.escapeHtml(b.ref)}">
              ${['pending', 'confirmed', 'completed', 'cancelled'].map(function (s) {
                return '<option value="' + s + '"' + (b.status === s ? ' selected' : '') + '>' + A.escapeHtml(statusLabel(s)) + '</option>';
              }).join('')}
            </select>
          </td>
          <td data-label="${A.escapeHtml(t('admin_table_actions'))}">
            <div class="row-actions">
              <button class="icon-btn" type="button" data-action="view-booking" data-ref="${A.escapeHtml(b.ref)}" title="${A.escapeHtml(t('admin_view'))}" aria-label="${A.escapeHtml(t('admin_view'))}">${A.icon('search')}</button>
              <button class="icon-btn" type="button" data-action="delete-booking" data-ref="${A.escapeHtml(b.ref)}" title="${A.escapeHtml(t('delete'))}" aria-label="${A.escapeHtml(t('delete'))}">${A.icon('trash')}</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function renderAppointments() {
    const branches = D.branches.all();
    return `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <div><h2>${A.escapeHtml(t('admin_appointments_title'))}</h2><p>${A.escapeHtml(t('admin_appointments_sub'))}</p></div>
          <button class="btn btn--primary btn--sm" type="button" data-action="export-bookings">${A.icon('download')}${A.escapeHtml(t('admin_export_csv'))}</button>
        </div>
        <div class="toolbar">
          <div class="field toolbar__grow">
            <label for="appt-search">${A.escapeHtml(t('search'))}</label>
            <input type="search" id="appt-search" data-admin-search value="${A.escapeHtml(state.search)}" placeholder="${A.escapeHtml(t('admin_search_ph'))}">
          </div>
          <div class="field">
            <label for="appt-branch">${A.escapeHtml(t('admin_filter_branch'))}</label>
            <select id="appt-branch" data-filter-branch>
              <option value="all">${A.escapeHtml(t('admin_all_branches'))}</option>
              ${branches.map(function (b) {
                return '<option value="' + A.escapeHtml(b.id) + '"' + (state.branch === b.id ? ' selected' : '') + '>' + A.escapeHtml(pick(b.name)) + '</option>';
              }).join('')}
            </select>
          </div>
          <div class="field">
            <label for="appt-status">${A.escapeHtml(t('admin_filter_status'))}</label>
            <select id="appt-status" data-filter-status>
              <option value="all">${A.escapeHtml(t('admin_all_statuses'))}</option>
              ${['pending', 'confirmed', 'completed', 'cancelled'].map(function (s) {
                return '<option value="' + s + '"' + (state.status === s ? ' selected' : '') + '>' + A.escapeHtml(statusLabel(s)) + '</option>';
              }).join('')}
            </select>
          </div>
          <div class="field">
            <label for="appt-date">${A.escapeHtml(t('admin_filter_date'))}</label>
            <input type="date" id="appt-date" data-filter-date value="${A.escapeHtml(state.date)}">
          </div>
          <div class="toolbar__actions">
            <button class="btn btn--ghost btn--sm" type="button" data-action="clear-filters">${A.escapeHtml(t('admin_clear_filters'))}</button>
          </div>
        </div>
        <div class="table-scroll">
          <table class="data-table data-table--stack">
            <thead><tr>
              <th scope="col">${A.escapeHtml(t('admin_table_ref'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_customer'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_service'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_branch'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_date'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_status'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_actions'))}</th>
            </tr></thead>
            <tbody id="appointments-rows">${appointmentRows()}</tbody>
          </table>
        </div>
        <div class="admin-panel__foot">
          <span class="field-note" id="appointments-count">${A.escapeHtml(t('admin_rows_count', { count: filteredBookings().length }))}</span>
          <span class="field-note">${A.escapeHtml(t('admin_export_note'))}</span>
        </div>
      </div>
    `;
  }

  function refreshAppointmentRows() {
    const tbody = document.getElementById('appointments-rows');
    if (tbody) tbody.innerHTML = appointmentRows();
    const count = document.getElementById('appointments-count');
    if (count) count.textContent = t('admin_rows_count', { count: filteredBookings().length });
    updateNavCounts();
  }

  function openBooking(ref) {
    const booking = bookings().filter(function (b) { return b.ref === ref; })[0];
    if (!booking) return;
    A.openDialog({
      title: t('admin_booking_detail') + ' · ' + booking.ref,
      size: '720px',
      body: `
        <dl class="detail-list">
          <div><dt>${A.escapeHtml(t('admin_table_ref'))}</dt><dd>${A.escapeHtml(booking.ref)}</dd></div>
          <div><dt>${A.escapeHtml(t('booking_summary_name'))}</dt><dd>${A.escapeHtml(booking.name)}</dd></div>
          <div><dt>${A.escapeHtml(t('booking_summary_phone'))}</dt><dd><a href="${D.telLink(booking.phone)}">${A.escapeHtml(booking.phoneDisplay || booking.phone)}</a></dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_service'))}</dt><dd>${A.escapeHtml(booking.serviceName)}</dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_branch'))}</dt><dd>${A.escapeHtml(booking.branchName)}</dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_date'))}</dt><dd>${A.escapeHtml(A.formatDate(booking.date, 'long'))}</dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_time'))}</dt><dd>${A.escapeHtml(booking.time)}</dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_created'))}</dt><dd>${A.escapeHtml(A.formatTimestamp(booking.createdAt))}</dd></div>
          <div><dt>${A.escapeHtml(t('booking_notes'))}</dt><dd>${booking.notes ? A.escapeHtml(booking.notes) : '<span class="text-muted">—</span>'}</dd></div>
        </dl>
        <form id="booking-detail-form" class="stack">
          <div class="field">
            <label for="detail-status">${A.escapeHtml(t('admin_table_status'))}</label>
            <select id="detail-status" name="status">
              ${['pending', 'confirmed', 'completed', 'cancelled'].map(function (s) {
                return '<option value="' + s + '"' + (booking.status === s ? ' selected' : '') + '>' + A.escapeHtml(statusLabel(s)) + '</option>';
              }).join('')}
            </select>
          </div>
          <div class="field">
            <label for="detail-notes">${A.escapeHtml(t('admin_internal_notes'))}</label>
            <textarea id="detail-notes" name="internalNotes" rows="3" placeholder="${A.escapeHtml(t('admin_notes_ph'))}">${A.escapeHtml(booking.internalNotes || '')}</textarea>
            <span class="field__hint">${A.escapeHtml(t('admin_internal_notes_hint'))}</span>
          </div>
        </form>
        <div class="notice">${A.icon('shield')}<div>${A.escapeHtml(t('admin_demo_banner'))}</div></div>
      `,
      footer: `
        <button class="btn btn--danger btn--sm" type="button" data-dialog-delete="${A.escapeHtml(booking.ref)}">${A.icon('trash')}${A.escapeHtml(t('delete'))}</button>
        <button class="btn btn--outline btn--sm" type="button" data-dialog-close>${A.escapeHtml(t('cancel'))}</button>
        <button class="btn btn--primary btn--sm" type="submit" form="booking-detail-form">${A.escapeHtml(t('save'))}</button>
      `,
      onMount: function (dialog) {
        const form = dialog.querySelector('#booking-detail-form');
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          const status = form.querySelector('#detail-status').value;
          const internalNotes = form.querySelector('#detail-notes').value;
          D.bookings.update(booking.ref, { status: status, internalNotes: internalNotes });
          A.toast(t('admin_status_updated'), 'success');
          A.closeDialog();
          renderTab();
        });
        const del = dialog.querySelector('[data-dialog-delete]');
        if (del) {
          del.addEventListener('click', function () {
            if (!window.confirm(t('admin_delete_booking'))) return;
            D.bookings.remove(booking.ref);
            A.toast(t('admin_status_deleted'), 'success');
            A.closeDialog();
            renderTab();
          });
        }
      }
    });
  }

  /* ---------------------------------------------------------------- *
   * Services
   * ---------------------------------------------------------------- */
  function renderServices() {
    const list = D.services.all();
    return `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <div><h2>${A.escapeHtml(t('admin_services_title'))}</h2><p>${A.escapeHtml(t('admin_services_sub'))}</p></div>
          <button class="btn btn--primary btn--sm" type="button" data-action="add-service">${A.icon('plus')}${A.escapeHtml(t('admin_add_service'))}</button>
        </div>
        <div class="table-scroll">
          <table class="data-table data-table--stack">
            <thead><tr>
              <th scope="col">${A.escapeHtml(t('admin_table_service'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_service_category'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_service_price'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_service_duration'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_status'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_actions'))}</th>
            </tr></thead>
            <tbody>
              ${list.map(function (s) { return `
                <tr>
                  <td data-label="${A.escapeHtml(t('admin_table_service'))}">
                    <div class="cluster" style="flex-wrap:nowrap">
                      <img src="${A.escapeHtml(s.image || 'assets/images/service-cornrows.svg')}" alt="" width="44" height="54" style="width:44px;height:54px;object-fit:cover;border-radius:8px;flex:none">
                      <div><strong>${A.escapeHtml(pick(s.name))}</strong><br><span class="field-note">${A.escapeHtml(pick(s.short || '').slice(0, 64))}…</span></div>
                    </div>
                  </td>
                  <td data-label="${A.escapeHtml(t('admin_service_category'))}">${A.escapeHtml(t('cat_' + s.category))}</td>
                  <td data-label="${A.escapeHtml(t('admin_service_price'))}">${s.price ? A.escapeHtml(D.formatMoney(s.price)) : '—'}${s.priceSample ? '<br><span class="field-note">' + A.escapeHtml(t('sample_price')) + '</span>' : ''}</td>
                  <td data-label="${A.escapeHtml(t('admin_service_duration'))}">${s.duration ? A.escapeHtml(D.formatDuration(s.duration, I18n.language)) : '—'}</td>
                  <td data-label="${A.escapeHtml(t('admin_table_status'))}"><span class="badge ${s.enabled === false ? '' : 'badge--confirmed'}">${A.escapeHtml(s.enabled === false ? t('admin_service_hidden') : t('admin_service_live'))}</span></td>
                  <td data-label="${A.escapeHtml(t('admin_table_actions'))}">
                    <div class="row-actions">
                      <button class="icon-btn" type="button" data-action="edit-service" data-id="${A.escapeHtml(s.id)}" aria-label="${A.escapeHtml(t('edit'))}" title="${A.escapeHtml(t('edit'))}">${A.icon('edit')}</button>
                      <button class="icon-btn" type="button" data-action="delete-service" data-id="${A.escapeHtml(s.id)}" aria-label="${A.escapeHtml(t('delete'))}" title="${A.escapeHtml(t('delete'))}">${A.icon('trash')}</button>
                    </div>
                  </td>
                </tr>`; }).join('')}
            </tbody>
          </table>
        </div>
        <div class="admin-panel__foot"><span class="field-note">${A.escapeHtml(t('admin_service_count', { count: list.length }))} · ${A.escapeHtml(t('sample_price_note'))}</span></div>
      </div>
    `;
  }

  function openServiceEditor(id) {
    const list = D.services.all();
    const existing = id ? list.filter(function (s) { return s.id === id; })[0] : null;
    const service = existing || {
      id: 'service-' + Date.now().toString(36),
      slug: 'service-' + Date.now().toString(36),
      category: 'cornrows',
      name: { en: '', sw: '' },
      short: { en: '', sw: '' },
      description: { en: '', sw: '' },
      image: 'assets/images/service-cornrows.svg',
      price: 0,
      priceSample: true,
      duration: 120,
      durationSample: true,
      enabled: true,
      featured: false,
      illustrative: true
    };
    A.openDialog({
      title: existing ? t('admin_edit_service') : t('admin_add_service'),
      size: '760px',
      body: `
        <form id="service-form" class="form">
          <div class="form-grid">
            <div class="field">
              <label for="svc-name-en">${A.escapeHtml(t('admin_service_name_en'))} <span class="req">*</span></label>
              <input type="text" id="svc-name-en" name="nameEn" value="${A.escapeHtml(service.name.en || '')}" required>
            </div>
            <div class="field">
              <label for="svc-name-sw">${A.escapeHtml(t('admin_service_name_sw'))} <span class="req">*</span></label>
              <input type="text" id="svc-name-sw" name="nameSw" value="${A.escapeHtml(service.name.sw || '')}" required>
            </div>
            <div class="field">
              <label for="svc-category">${A.escapeHtml(t('admin_service_category'))}</label>
              <select id="svc-category" name="category">${categoryOptions(service.category)}</select>
            </div>
            <div class="field">
              <label for="svc-price">${A.escapeHtml(t('admin_service_price'))}</label>
              <input type="number" id="svc-price" name="price" min="0" step="50" value="${service.price != null ? Number(service.price) : ''}">
            </div>
            <div class="field">
              <label for="svc-duration">${A.escapeHtml(t('admin_service_duration'))}</label>
              <input type="number" id="svc-duration" name="duration" min="0" step="15" value="${service.duration != null ? Number(service.duration) : ''}">
            </div>
            <div class="field">
              <label for="svc-image">${A.escapeHtml(t('admin_service_image'))}</label>
              <input type="text" id="svc-image" name="image" value="${A.escapeHtml(service.image || '')}">
              <span class="field__hint">${A.escapeHtml(t('admin_service_image_hint'))}</span>
            </div>
          </div>
          <div class="field">
            <label for="svc-short-en">${A.escapeHtml(t('admin_service_short_en'))}</label>
            <input type="text" id="svc-short-en" name="shortEn" value="${A.escapeHtml(service.short.en || '')}">
          </div>
          <div class="field">
            <label for="svc-short-sw">${A.escapeHtml(t('admin_service_short_sw'))}</label>
            <input type="text" id="svc-short-sw" name="shortSw" value="${A.escapeHtml(service.short.sw || '')}">
          </div>
          <div class="field">
            <label for="svc-desc-en">${A.escapeHtml(t('admin_service_desc_en'))}</label>
            <textarea id="svc-desc-en" name="descEn" rows="3">${A.escapeHtml(service.description.en || '')}</textarea>
          </div>
          <div class="field">
            <label for="svc-desc-sw">${A.escapeHtml(t('admin_service_desc_sw'))}</label>
            <textarea id="svc-desc-sw" name="descSw" rows="3">${A.escapeHtml(service.description.sw || '')}</textarea>
          </div>
          <div class="field"><label class="check"><input type="checkbox" name="priceSample" ${service.priceSample !== false ? 'checked' : ''}> ${A.escapeHtml(t('admin_service_sample'))}</label></div>
          <div class="field"><label class="check"><input type="checkbox" name="enabled" ${service.enabled !== false ? 'checked' : ''}> ${A.escapeHtml(t('admin_service_enabled'))}</label></div>
          <div class="field"><label class="check"><input type="checkbox" name="featured" ${service.featured ? 'checked' : ''}> ${A.escapeHtml(t('admin_service_featured'))}</label></div>
        </form>
      `,
      footer: `
        <button class="btn btn--outline btn--sm" type="button" data-dialog-close>${A.escapeHtml(t('cancel'))}</button>
        <button class="btn btn--primary btn--sm" type="submit" form="service-form">${A.escapeHtml(t('save'))}</button>
      `,
      onMount: function (dialog) {
        const form = dialog.querySelector('#service-form');
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          const data = new FormData(form);
          const nameEn = String(data.get('nameEn') || '').trim();
          const nameSw = String(data.get('nameSw') || '').trim();
          if (!nameEn || !nameSw) {
            A.toast(t('err_required'), 'error');
            (nameEn ? form.querySelector('#svc-name-sw') : form.querySelector('#svc-name-en')).focus();
            return;
          }
          const updated = Object.assign({}, service, {
            name: { en: nameEn, sw: nameSw },
            short: { en: String(data.get('shortEn') || '').trim(), sw: String(data.get('shortSw') || '').trim() },
            description: { en: String(data.get('descEn') || '').trim(), sw: String(data.get('descSw') || '').trim() },
            category: data.get('category'),
            price: data.get('price') === '' ? null : Number(data.get('price')),
            duration: data.get('duration') === '' ? null : Number(data.get('duration')),
            image: String(data.get('image') || '').trim() || 'assets/images/service-cornrows.svg',
            priceSample: data.get('priceSample') === 'on',
            durationSample: data.get('priceSample') === 'on',
            enabled: data.get('enabled') === 'on',
            featured: data.get('featured') === 'on'
          });
          if (!updated.slug) updated.slug = updated.id;
          const next = existing
            ? list.map(function (s) { return s.id === existing.id ? updated : s; })
            : list.concat([updated]);
          D.services.save(next);
          A.toast(t('admin_service_saved'), 'success');
          A.closeDialog();
          renderTab();
        });
      }
    });
  }

  /* ---------------------------------------------------------------- *
   * Gallery
   * ---------------------------------------------------------------- */
  function renderGallery() {
    const list = D.gallery.all();
    return `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <div><h2>${A.escapeHtml(t('admin_gallery_title'))}</h2><p>${A.escapeHtml(t('admin_gallery_sub'))}</p></div>
          <button class="btn btn--primary btn--sm" type="button" data-action="add-gallery">${A.icon('plus')}${A.escapeHtml(t('admin_add_gallery'))}</button>
        </div>
        <div class="admin-panel__body">
          <div class="notice">${A.icon('image')}<div><strong>${A.escapeHtml(t('illustrative'))}</strong>${A.escapeHtml(t('gallery_sample_notice'))}</div></div>
          <div class="gallery-manager">
            ${list.map(function (item) { return `
              <div class="gallery-manager__item">
                <img src="${A.escapeHtml(item.image)}" alt="" loading="lazy" width="300" height="225">
                <div class="body">
                  <strong>${A.escapeHtml(pick(item.caption))}</strong>
                  <span class="badge badge--accent" style="align-self:flex-start">${A.escapeHtml(t('cat_' + item.category))}</span>
                  ${item.enabled === false ? '<span class="field-note">' + A.escapeHtml(t('admin_service_hidden')) + '</span>' : ''}
                  <div class="row-actions">
                    <button class="icon-btn" type="button" data-action="edit-gallery" data-id="${A.escapeHtml(item.id)}" aria-label="${A.escapeHtml(t('edit'))}" title="${A.escapeHtml(t('edit'))}">${A.icon('edit')}</button>
                    <button class="icon-btn" type="button" data-action="delete-gallery" data-id="${A.escapeHtml(item.id)}" aria-label="${A.escapeHtml(t('delete'))}" title="${A.escapeHtml(t('delete'))}">${A.icon('trash')}</button>
                  </div>
                </div>
              </div>`; }).join('')}
          </div>
          <p class="field-note">${A.escapeHtml(t('admin_upload_note'))}</p>
        </div>
        <div class="admin-panel__foot"><span class="field-note">${A.escapeHtml(t('admin_gallery_count', { count: list.length }))}</span></div>
      </div>
    `;
  }

  function openGalleryEditor(id) {
    const list = D.gallery.all();
    const existing = id ? list.filter(function (g) { return g.id === id; })[0] : null;
    const item = existing || {
      id: 'gal-' + Date.now().toString(36),
      image: 'assets/images/gallery-01.svg',
      category: 'cornrows',
      caption: { en: '', sw: '' },
      serviceId: 'cornrows',
      illustrative: true,
      enabled: true
    };
    const services = D.services.all();
    A.openDialog({
      title: existing ? t('admin_edit_gallery') : t('admin_add_gallery'),
      size: '680px',
      body: `
        <form id="gallery-form" class="form">
          <div class="form-grid">
            <div class="field">
              <label for="gal-caption-en">${A.escapeHtml(t('admin_gallery_caption_en'))} <span class="req">*</span></label>
              <input type="text" id="gal-caption-en" name="captionEn" value="${A.escapeHtml(item.caption.en || '')}" required>
            </div>
            <div class="field">
              <label for="gal-caption-sw">${A.escapeHtml(t('admin_gallery_caption_sw'))} <span class="req">*</span></label>
              <input type="text" id="gal-caption-sw" name="captionSw" value="${A.escapeHtml(item.caption.sw || '')}" required>
            </div>
            <div class="field">
              <label for="gal-category">${A.escapeHtml(t('admin_gallery_category'))}</label>
              <select id="gal-category" name="category">${categoryOptions(item.category)}</select>
            </div>
            <div class="field">
              <label for="gal-service">${A.escapeHtml(t('admin_table_service'))}</label>
              <select id="gal-service" name="serviceId">
                ${services.map(function (s) {
                  return '<option value="' + A.escapeHtml(s.id) + '"' + (s.id === item.serviceId ? ' selected' : '') + '>' + A.escapeHtml(pick(s.name)) + '</option>';
                }).join('')}
              </select>
            </div>
            <div class="field field--full">
              <label for="gal-image">${A.escapeHtml(t('admin_gallery_image'))}</label>
              <input type="text" id="gal-image" name="image" value="${A.escapeHtml(item.image)}">
              <span class="field__hint">${A.escapeHtml(t('admin_service_image_hint'))}</span>
            </div>
          </div>
          <div class="field"><label class="check"><input type="checkbox" name="illustrative" ${item.illustrative !== false ? 'checked' : ''}> ${A.escapeHtml(t('admin_gallery_illustrative'))}</label></div>
          <div class="field"><label class="check"><input type="checkbox" name="enabled" ${item.enabled !== false ? 'checked' : ''}> ${A.escapeHtml(t('admin_service_enabled'))}</label></div>
        </form>
      `,
      footer: `
        <button class="btn btn--outline btn--sm" type="button" data-dialog-close>${A.escapeHtml(t('cancel'))}</button>
        <button class="btn btn--primary btn--sm" type="submit" form="gallery-form">${A.escapeHtml(t('save'))}</button>
      `,
      onMount: function (dialog) {
        const form = dialog.querySelector('#gallery-form');
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          const data = new FormData(form);
          const captionEn = String(data.get('captionEn') || '').trim();
          const captionSw = String(data.get('captionSw') || '').trim();
          if (!captionEn || !captionSw) {
            A.toast(t('err_required'), 'error');
            return;
          }
          const updated = Object.assign({}, item, {
            caption: { en: captionEn, sw: captionSw },
            category: data.get('category'),
            serviceId: data.get('serviceId'),
            image: String(data.get('image') || '').trim() || 'assets/images/gallery-01.svg',
            illustrative: data.get('illustrative') === 'on',
            enabled: data.get('enabled') === 'on'
          });
          const next = existing
            ? list.map(function (g) { return g.id === existing.id ? updated : g; })
            : list.concat([updated]);
          D.gallery.save(next);
          A.toast(t('admin_gallery_saved'), 'success');
          A.closeDialog();
          renderTab();
        });
      }
    });
  }

  /* ---------------------------------------------------------------- *
   * Branches
   * ---------------------------------------------------------------- */
  function renderBranches() {
    const list = D.branches.all();
    return `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <div><h2>${A.escapeHtml(t('admin_branches_title'))}</h2><p>${A.escapeHtml(t('admin_branches_sub'))}</p></div>
        </div>
        <div class="admin-panel__body">
          <div class="grid grid--2">
            ${list.map(function (b) { return `
              <div class="tile">
                <div class="between">
                  <h3>${A.escapeHtml(pick(b.name))}</h3>
                  <span class="badge badge--demo">${A.escapeHtml(t('demo_badge'))}</span>
                </div>
                <p class="field-note">${A.escapeHtml(pick(b.town))}</p>
                <dl class="detail-list">
                  <div><dt>${A.escapeHtml(t('branch_hours'))}</dt><dd>${A.escapeHtml(pick(b.hours) || t('branch_hours_pending'))}</dd></div>
                  <div><dt>${A.escapeHtml(t('branch_booking_line'))}</dt><dd>${A.escapeHtml(D.formatPhoneDisplay(b.phone))}</dd></div>
                </dl>
                <button class="btn btn--outline btn--sm" type="button" data-action="edit-branch" data-id="${A.escapeHtml(b.id)}">${A.icon('edit')}${A.escapeHtml(t('edit'))}</button>
              </div>`; }).join('')}
          </div>
          <div class="notice">${A.icon('info')}<div>${A.escapeHtml(t('branches_notice'))}</div></div>
        </div>
      </div>
    `;
  }

  function openBranchEditor(id) {
    const list = D.branches.all();
    const branch = list.filter(function (b) { return b.id === id; })[0];
    if (!branch) return;
    A.openDialog({
      title: t('edit') + ' · ' + pick(branch.name),
      size: '760px',
      body: `
        <form id="branch-form" class="form">
          <div class="form-grid">
            <div class="field"><label for="br-name-en">${A.escapeHtml(t('admin_branch_name_en'))}</label><input type="text" id="br-name-en" name="nameEn" value="${A.escapeHtml(branch.name.en || '')}"></div>
            <div class="field"><label for="br-name-sw">${A.escapeHtml(t('admin_branch_name_sw'))}</label><input type="text" id="br-name-sw" name="nameSw" value="${A.escapeHtml(branch.name.sw || '')}"></div>
            <div class="field"><label for="br-town-en">${A.escapeHtml(t('admin_branch_town_en'))}</label><input type="text" id="br-town-en" name="townEn" value="${A.escapeHtml(branch.town.en || '')}"></div>
            <div class="field"><label for="br-town-sw">${A.escapeHtml(t('admin_branch_town_sw'))}</label><input type="text" id="br-town-sw" name="townSw" value="${A.escapeHtml(branch.town.sw || '')}"></div>
            <div class="field"><label for="br-phone">${A.escapeHtml(t('admin_branch_phone'))}</label><input type="tel" id="br-phone" name="phone" value="${A.escapeHtml(branch.phone || '')}"></div>
            <div class="field"><label for="br-map">${A.escapeHtml(t('admin_branch_map'))}</label><input type="url" id="br-map" name="mapUrl" value="${A.escapeHtml(branch.mapUrl || '')}" placeholder="https://maps.google.com/…"><span class="field__hint">${A.escapeHtml(t('admin_branch_map_hint'))}</span></div>
          </div>
          <div class="field"><label for="br-desc-en">${A.escapeHtml(t('admin_branch_desc_en'))}</label><textarea id="br-desc-en" name="descEn" rows="3">${A.escapeHtml(branch.description.en || '')}</textarea></div>
          <div class="field"><label for="br-desc-sw">${A.escapeHtml(t('admin_branch_desc_sw'))}</label><textarea id="br-desc-sw" name="descSw" rows="3">${A.escapeHtml(branch.description.sw || '')}</textarea></div>
          <div class="field"><label for="br-hours-en">${A.escapeHtml(t('admin_branch_hours_en'))}</label><input type="text" id="br-hours-en" name="hoursEn" value="${A.escapeHtml(branch.hours.en || '')}" placeholder="Mon–Sat, 09:00–19:00"></div>
          <div class="field"><label for="br-hours-sw">${A.escapeHtml(t('admin_branch_hours_sw'))}</label><input type="text" id="br-hours-sw" name="hoursSw" value="${A.escapeHtml(branch.hours.sw || '')}" placeholder="Jumatatu–Jumamosi, 09:00–19:00"></div>
          <div class="field"><label for="br-services-en">${A.escapeHtml(t('admin_branch_services_en'))}</label><textarea id="br-services-en" name="servicesEn" rows="2">${A.escapeHtml(branch.services.en || '')}</textarea></div>
          <div class="field"><label for="br-services-sw">${A.escapeHtml(t('admin_branch_services_sw'))}</label><textarea id="br-services-sw" name="servicesSw" rows="2">${A.escapeHtml(branch.services.sw || '')}</textarea></div>
        </form>
      `,
      footer: `
        <button class="btn btn--outline btn--sm" type="button" data-dialog-close>${A.escapeHtml(t('cancel'))}</button>
        <button class="btn btn--primary btn--sm" type="submit" form="branch-form">${A.escapeHtml(t('save'))}</button>
      `,
      onMount: function (dialog) {
        const form = dialog.querySelector('#branch-form');
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          const data = new FormData(form);
          const updated = Object.assign({}, branch, {
            name: { en: String(data.get('nameEn') || '').trim() || pick(branch.name), sw: String(data.get('nameSw') || '').trim() || pick(branch.name) },
            town: { en: String(data.get('townEn') || '').trim(), sw: String(data.get('townSw') || '').trim() },
            description: { en: String(data.get('descEn') || '').trim(), sw: String(data.get('descSw') || '').trim() },
            phone: String(data.get('phone') || '').trim() || D.PHONE_INTL,
            hours: { en: String(data.get('hoursEn') || '').trim(), sw: String(data.get('hoursSw') || '').trim() },
            services: { en: String(data.get('servicesEn') || '').trim(), sw: String(data.get('servicesSw') || '').trim() },
            mapUrl: String(data.get('mapUrl') || '').trim()
          });
          D.branches.save(list.map(function (b) { return b.id === branch.id ? updated : b; }));
          A.toast(t('admin_branch_saved'), 'success');
          A.closeDialog();
          renderTab();
        });
      }
    });
  }

  /* ---------------------------------------------------------------- *
   * Enquiries
   * ---------------------------------------------------------------- */
  function enquiryRows() {
    const list = filteredEnquiries();
    if (!list.length) {
      return '<tr><td colspan="5" data-label="">' + A.emptyState(t('admin_no_results'), t('admin_no_enquiries_text'), 'mail') + '</td></tr>';
    }
    return list.map(function (e) {
      return `
        <tr>
          <td data-label="${A.escapeHtml(t('admin_table_customer'))}">
            <strong>${A.escapeHtml(e.name)}</strong>
            ${e.read ? '' : ' <span class="badge badge--pending">' + A.escapeHtml(t('admin_unread')) + '</span>'}
            <br><span class="field-note">${A.escapeHtml(e.phone)}</span>
          </td>
          <td data-label="${A.escapeHtml(t('admin_table_subject'))}">${A.escapeHtml(e.subjectLabel || e.subject)}</td>
          <td data-label="${A.escapeHtml(t('admin_table_message'))}" class="notes-cell">${A.escapeHtml(String(e.message || '').slice(0, 90))}${String(e.message || '').length > 90 ? '…' : ''}</td>
          <td data-label="${A.escapeHtml(t('admin_table_created'))}">${A.escapeHtml(A.formatTimestamp(e.createdAt))}</td>
          <td data-label="${A.escapeHtml(t('admin_table_actions'))}">
            <div class="row-actions">
              <button class="icon-btn" type="button" data-action="view-enquiry" data-id="${A.escapeHtml(e.id)}" title="${A.escapeHtml(t('admin_view'))}" aria-label="${A.escapeHtml(t('admin_view'))}">${A.icon('search')}</button>
              <button class="icon-btn" type="button" data-action="delete-enquiry" data-id="${A.escapeHtml(e.id)}" title="${A.escapeHtml(t('delete'))}" aria-label="${A.escapeHtml(t('delete'))}">${A.icon('trash')}</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function renderEnquiries() {
    return `
      <div class="admin-panel">
        <div class="admin-panel__head">
          <div><h2>${A.escapeHtml(t('admin_enquiries_title'))}</h2><p>${A.escapeHtml(t('admin_enquiries_sub'))}</p></div>
          <button class="btn btn--outline btn--sm" type="button" data-action="export-enquiries">${A.icon('download')}${A.escapeHtml(t('admin_export_csv'))}</button>
        </div>
        <div class="toolbar">
          <div class="field">
            <label for="enq-read">${A.escapeHtml(t('admin_table_status'))}</label>
            <select id="enq-read" data-filter-enquiry>
              <option value="all"${state.enquiryRead === 'all' ? ' selected' : ''}>${A.escapeHtml(t('admin_all_statuses'))}</option>
              <option value="unread"${state.enquiryRead === 'unread' ? ' selected' : ''}>${A.escapeHtml(t('admin_unread'))}</option>
              <option value="read"${state.enquiryRead === 'read' ? ' selected' : ''}>${A.escapeHtml(t('admin_read'))}</option>
            </select>
          </div>
          <div class="toolbar__actions"><span class="field-note">${A.escapeHtml(t('admin_rows_count', { count: filteredEnquiries().length }))}</span></div>
        </div>
        <div class="table-scroll">
          <table class="data-table data-table--stack">
            <thead><tr>
              <th scope="col">${A.escapeHtml(t('admin_table_customer'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_subject'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_message'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_created'))}</th>
              <th scope="col">${A.escapeHtml(t('admin_table_actions'))}</th>
            </tr></thead>
            <tbody id="enquiry-rows">${enquiryRows()}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function openEnquiry(id) {
    const enquiry = D.enquiries.all().filter(function (e) { return e.id === id; })[0];
    if (!enquiry) return;
    if (!enquiry.read) {
      D.enquiries.update(id, { read: true });
    }
    A.openDialog({
      title: t('admin_enquiry_detail'),
      size: '620px',
      body: `
        <dl class="detail-list">
          <div><dt>${A.escapeHtml(t('admin_table_customer'))}</dt><dd>${A.escapeHtml(enquiry.name)}</dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_phone'))}</dt><dd><a href="${D.telLink(enquiry.phone)}">${A.escapeHtml(enquiry.phone)}</a></dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_subject'))}</dt><dd>${A.escapeHtml(enquiry.subjectLabel || enquiry.subject)}</dd></div>
          <div><dt>${A.escapeHtml(t('admin_table_created'))}</dt><dd>${A.escapeHtml(A.formatTimestamp(enquiry.createdAt))}</dd></div>
        </dl>
        <div class="summary" style="box-shadow:none">
          <p style="white-space:pre-wrap">${A.escapeHtml(enquiry.message)}</p>
        </div>
        <div class="notice">${A.icon('info')}<div>${A.escapeHtml(t('contact_form_note'))}</div></div>
      `,
      footer: `
        <button class="btn btn--danger btn--sm" type="button" data-enquiry-delete="${A.escapeHtml(enquiry.id)}">${A.icon('trash')}${A.escapeHtml(t('delete'))}</button>
        <a class="btn btn--outline btn--sm" href="${D.telLink(enquiry.phone)}">${A.icon('phone')}${A.escapeHtml(t('cta_call'))}</a>
        <a class="btn btn--primary btn--sm" href="${A.escapeHtml(customerWa(enquiry.phone, enquiry.name))}" target="_blank" rel="noopener noreferrer">${A.icon('whatsapp')}${A.escapeHtml(t('cta_whatsapp'))}</a>
      `,
      onMount: function (dialog) {
        const del = dialog.querySelector('[data-enquiry-delete]');
        del.addEventListener('click', function () {
          if (!window.confirm(t('admin_delete_enquiry'))) return;
          D.enquiries.remove(enquiry.id);
          A.toast(t('admin_enquiry_deleted'), 'success');
          A.closeDialog();
          renderTab();
        });
      },
      onClose: function () { renderTab(); }
    });
  }

  /* ---------------------------------------------------------------- *
   * Settings
   * ---------------------------------------------------------------- */
  function renderSettings() {
    const s = D.settings.get();
    return `
      <div class="admin-panel">
        <div class="admin-panel__head"><div><h2>${A.escapeHtml(t('admin_settings_title'))}</h2><p>${A.escapeHtml(t('admin_settings_sub'))}</p></div></div>
        <div class="admin-panel__body">
          <form id="settings-form" class="form">
            <div class="form-grid">
              <div class="field">
                <label for="set-business">${A.escapeHtml(t('admin_setting_business'))}</label>
                <input type="text" id="set-business" name="businessName" value="${A.escapeHtml(s.businessName)}">
              </div>
              <div class="field">
                <label for="set-phone">${A.escapeHtml(t('admin_setting_phone'))}</label>
                <input type="tel" id="set-phone" name="bookingPhone" value="${A.escapeHtml(s.bookingPhone)}" placeholder="+254794393827">
                <span class="field__hint">${A.escapeHtml(t('admin_setting_phone_hint'))}</span>
              </div>
              <div class="field">
                <label for="set-tiktok">${A.escapeHtml(t('admin_setting_tiktok'))}</label>
                <input type="url" id="set-tiktok" name="tiktokUrl" value="${A.escapeHtml(s.tiktokUrl)}">
              </div>
              <div class="field">
                <label for="set-youtube">${A.escapeHtml(t('admin_setting_youtube'))}</label>
                <input type="url" id="set-youtube" name="youtubeUrl" value="${A.escapeHtml(s.youtubeUrl)}">
              </div>
              <div class="field">
                <label for="set-lang">${A.escapeHtml(t('admin_setting_default_language'))}</label>
                <select id="set-lang" name="defaultLanguage">
                  <option value="en"${s.defaultLanguage === 'en' ? ' selected' : ''}>English</option>
                  <option value="sw"${s.defaultLanguage === 'sw' ? ' selected' : ''}>Kiswahili</option>
                </select>
              </div>
              <div class="field">
                <label for="set-theme">${A.escapeHtml(t('admin_setting_default_theme'))}</label>
                <select id="set-theme" name="defaultTheme">
                  <option value="system"${s.defaultTheme === 'system' ? ' selected' : ''}>${A.escapeHtml(t('admin_theme_system'))}</option>
                  <option value="light"${s.defaultTheme === 'light' ? ' selected' : ''}>${A.escapeHtml(t('theme_light'))}</option>
                  <option value="dark"${s.defaultTheme === 'dark' ? ' selected' : ''}>${A.escapeHtml(t('theme_dark'))}</option>
                </select>
              </div>
              <div class="field">
                <label for="set-window">${A.escapeHtml(t('admin_setting_window'))}</label>
                <input type="number" id="set-window" name="bookingWindowDays" min="1" max="365" value="${Number(s.bookingWindowDays) || 60}">
              </div>
              <div class="field">
                <label for="set-lead">${A.escapeHtml(t('admin_setting_lead'))}</label>
                <input type="number" id="set-lead" name="minLeadDays" min="0" max="30" value="${Number(s.minLeadDays) || 0}">
              </div>
            </div>
            <div class="notice">${A.icon('info')}<div>${A.escapeHtml(t('admin_settings_demo_note'))}</div></div>
            <div class="form-actions">
              <button class="btn btn--primary btn--sm" type="submit">${A.escapeHtml(t('save'))}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderLanguage() {
    const lang = I18n.language;
    return `
      <div class="admin-panel">
        <div class="admin-panel__head"><div><h2>${A.escapeHtml(t('admin_language_title'))}</h2><p>${A.escapeHtml(t('admin_language_sub'))}</p></div></div>
        <div class="admin-panel__body">
          <div class="field">
            <span class="field__label">${A.escapeHtml(t('admin_language_current'))}</span>
            <div class="cluster">
              <span class="badge badge--accent">${A.escapeHtml(lang === 'sw' ? 'Kiswahili' : 'English')}</span>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn ${lang === 'en' ? 'btn--primary' : 'btn--outline'} btn--sm" type="button" data-set-lang="en" aria-pressed="${lang === 'en'}">EN · English</button>
            <button class="btn ${lang === 'sw' ? 'btn--primary' : 'btn--outline'} btn--sm" type="button" data-set-lang="sw" aria-pressed="${lang === 'sw'}">SW · Kiswahili</button>
          </div>
          <div class="notice">${A.icon('globe')}<div>${A.escapeHtml(t('admin_language_note'))}</div></div>
        </div>
      </div>
    `;
  }

  function renderTheme() {
    const pref = SalonTheme.stored;
    const active = SalonTheme.current();
    const options = [
      { value: 'light', label: t('theme_light'), icon: 'sun' },
      { value: 'dark', label: t('theme_dark'), icon: 'moon' },
      { value: 'system', label: t('admin_theme_system'), icon: 'settings' }
    ];
    return `
      <div class="admin-panel">
        <div class="admin-panel__head"><div><h2>${A.escapeHtml(t('admin_theme_title'))}</h2><p>${A.escapeHtml(t('admin_theme_sub'))}</p></div></div>
        <div class="admin-panel__body">
          <div class="field">
            <span class="field__label">${A.escapeHtml(t('admin_theme_current'))}</span>
            <div class="cluster">
              <span class="badge badge--accent">${A.escapeHtml(active === 'dark' ? t('theme_dark') : t('theme_light'))}</span>
            </div>
          </div>
          <div class="radio-cards">
            ${options.map(function (opt) {
              return '<label class="radio-card"><input type="radio" name="admin-theme" value="' + opt.value + '"' + ((pref || 'system') === opt.value ? ' checked' : '') + ' data-admin-theme>' +
                '<span class="radio-card__title">' + A.icon(opt.icon) + A.escapeHtml(opt.label) + '</span>' +
                '<span class="radio-card__meta">' + A.escapeHtml(opt.value === 'system' ? t('theme_toggle') : '') + '</span></label>';
            }).join('')}
          </div>
          <div class="notice">${A.icon('info')}<div>${A.escapeHtml(t('admin_theme_note'))}</div></div>
        </div>
      </div>
    `;
  }

  function renderReset() {
    return `
      <div class="admin-panel">
        <div class="admin-panel__head"><div><h2>${A.escapeHtml(t('admin_reset_title'))}</h2><p>${A.escapeHtml(t('admin_reset_sub'))}</p></div></div>
        <div class="admin-panel__body">
          <div class="danger-zone">
            <h3>${A.escapeHtml(t('admin_reset_title'))}</h3>
            <p>${A.escapeHtml(t('admin_reset_text'))}</p>
            <div class="field">
              <label for="reset-confirm">${A.escapeHtml(t('admin_reset_confirm_label'))}</label>
              <input type="text" id="reset-confirm" autocomplete="off" placeholder="${A.escapeHtml(t('admin_reset_confirm_ph'))}">
              <span class="field__error" id="reset-error"></span>
            </div>
            <div>
              <button class="btn btn--danger btn--sm" type="button" data-action="reset-demo">${A.icon('trash')}${A.escapeHtml(t('admin_reset_btn'))}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- *
   * Section plumbing
   * ---------------------------------------------------------------- */
  function sectionContainer(tab) {
    return main.querySelector('[data-admin-section="' + tab + '"]');
  }

  function renderTab() {
    if (!main) return;
    const container = sectionContainer(state.tab);
    if (!container) return;
    switch (state.tab) {
      case 'overview': container.innerHTML = renderOverview(); break;
      case 'appointments': container.innerHTML = renderAppointments(); break;
      case 'services': container.innerHTML = renderServices(); break;
      case 'gallery': container.innerHTML = renderGallery(); break;
      case 'branches': container.innerHTML = renderBranches(); break;
      case 'enquiries': container.innerHTML = renderEnquiries(); break;
      case 'settings': container.innerHTML = renderSettings(); break;
      case 'language': container.innerHTML = renderLanguage(); break;
      case 'theme': container.innerHTML = renderTheme(); break;
      case 'reset': container.innerHTML = renderReset(); break;
    }
    bindSection(container);
    updateNavCounts();
  }

  function bindSection(container) {
    if (state.tab === 'settings') {
      const form = container.querySelector('#settings-form');
      if (form) {
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          const data = new FormData(form);
          const phone = String(data.get('bookingPhone') || '').trim();
          if (!/^\+?[\d\s()-]{7,20}$/.test(phone)) {
            A.toast(t('err_phone'), 'error');
            form.querySelector('#set-phone').focus();
            return;
          }
          D.settings.save({
            businessName: String(data.get('businessName') || '').trim() || 'Justine De SALONIST',
            bookingPhone: phone.indexOf('+') === 0 ? phone : '+' + phone.replace(/\D/g, ''),
            tiktokUrl: String(data.get('tiktokUrl') || '').trim(),
            youtubeUrl: String(data.get('youtubeUrl') || '').trim(),
            defaultLanguage: data.get('defaultLanguage'),
            defaultTheme: data.get('defaultTheme'),
            bookingWindowDays: Math.max(1, Number(data.get('bookingWindowDays')) || 60),
            minLeadDays: Math.max(0, Number(data.get('minLeadDays')) || 0)
          });
          A.toast(t('admin_setting_saved'), 'success');
        });
      }
    }
    if (state.tab === 'language') {
      container.querySelectorAll('[data-set-lang]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          I18n.setLanguage(btn.getAttribute('data-set-lang'));
          A.toast(t('language_saved'), 'success');
        });
      });
    }
    if (state.tab === 'theme') {
      container.querySelectorAll('[data-admin-theme]').forEach(function (input) {
        input.addEventListener('change', function () {
          SalonTheme.setPreference(input.value, true);
          A.toast(t('theme_updated'), 'success');
          renderTab();
        });
      });
    }
    if (state.tab === 'appointments') {
      const search = container.querySelector('[data-admin-search]');
      if (search) {
        search.addEventListener('input', A.debounce(function () {
          state.search = search.value;
          refreshAppointmentRows();
        }, 180));
      }
      const branch = container.querySelector('[data-filter-branch]');
      if (branch) {
        branch.addEventListener('change', function () {
          state.branch = branch.value;
          refreshAppointmentRows();
        });
      }
      const status = container.querySelector('[data-filter-status]');
      if (status) {
        status.addEventListener('change', function () {
          state.status = status.value;
          refreshAppointmentRows();
        });
      }
      const date = container.querySelector('[data-filter-date]');
      if (date) {
        date.addEventListener('change', function () {
          state.date = date.value;
          refreshAppointmentRows();
        });
      }
    }
    if (state.tab === 'enquiries') {
      const filter = container.querySelector('[data-filter-enquiry]');
      if (filter) {
        filter.addEventListener('change', function () {
          state.enquiryRead = filter.value;
          renderTab();
        });
      }
    }
  }

  function showTab(tab, options) {
    const opts = options || {};
    if (SECTIONS.indexOf(tab) === -1) tab = 'overview';
    state.tab = tab;
    main.querySelectorAll('[data-admin-section]').forEach(function (section) {
      section.hidden = section.getAttribute('data-admin-section') !== tab;
    });
    document.querySelectorAll('[data-admin-tab]').forEach(function (btn) {
      const isActive = btn.getAttribute('data-admin-tab') === tab;
      if (btn.closest('.admin-nav')) btn.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
    const title = document.querySelector('[data-admin-title]');
    if (title) title.textContent = t('admin_nav_' + tab);
    renderTab();
    if (!opts.silent) {
      try { history.replaceState(null, '', '#' + tab); } catch (err) { /* file:// */ }
    }
    closeSidebar();
    const content = document.querySelector('.admin-content');
    if (content && !opts.silent) content.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function updateNavCounts() {
    const c = counts();
    const pendingEl = document.querySelector('[data-count-pending]');
    if (pendingEl) {
      pendingEl.textContent = c.pending;
      pendingEl.hidden = !c.pending;
    }
    const unreadEl = document.querySelector('[data-count-enquiries]');
    if (unreadEl) {
      unreadEl.textContent = c.unread;
      unreadEl.hidden = !c.unread;
    }
  }

  /* ---------------------------------------------------------------- *
   * Export + reset
   * ---------------------------------------------------------------- */
  function exportBookings() {
    const list = filteredBookings();
    const rows = [[
      t('admin_table_ref'), t('admin_table_customer'), t('admin_table_phone'), t('admin_table_service'),
      t('admin_table_branch'), t('admin_table_date'), t('admin_table_time'), t('admin_table_status'),
      t('admin_table_notes'), t('admin_internal_notes'), t('admin_table_created')
    ]];
    list.forEach(function (b) {
      rows.push([b.ref, b.name, b.phone, b.serviceName, b.branchName, b.date, b.time,
        statusLabel(b.status), b.notes || '', b.internalNotes || '', b.createdAt || '']);
    });
    downloadCsv(rows, 'justine-' + t('admin_export_bookings_file') + '-' + todayStamp() + '.csv');
    A.toast(t('admin_export_note'), 'info');
  }

  function exportEnquiries() {
    const rows = [[t('admin_table_customer'), t('admin_table_phone'), t('admin_table_subject'), t('admin_table_message'), t('admin_table_created'), t('admin_table_status')]];
    filteredEnquiries().forEach(function (e) {
      rows.push([e.name, e.phone, e.subjectLabel || e.subject, e.message, e.createdAt || '', e.read ? t('admin_read') : t('admin_unread')]);
    });
    downloadCsv(rows, 'justine-' + t('admin_export_enquiries_file') + '-' + todayStamp() + '.csv');
  }

  function doReset() {
    const input = document.getElementById('reset-confirm');
    const error = document.getElementById('reset-error');
    if (!input) return;
    if (input.value.trim() !== 'RESET') {
      if (error) error.textContent = t('admin_reset_wrong');
      input.focus();
      return;
    }
    if (!window.confirm(t('admin_reset_confirm_native'))) return;
    D.resetAll();
    state.search = '';
    state.branch = 'all';
    state.status = 'all';
    state.date = '';
    state.enquiryRead = 'all';
    A.toast(t('admin_reset_done'), 'success');
    showTab('overview');
  }

  /* ---------------------------------------------------------------- *
   * Navigation, gate, sidebar
   * ---------------------------------------------------------------- */
  function openSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const scrim = document.querySelector('[data-admin-scrim]');
    if (sidebar) sidebar.classList.add('is-open');
    if (scrim) scrim.classList.add('is-open');
  }

  function closeSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const scrim = document.querySelector('[data-admin-scrim]');
    if (sidebar) sidebar.classList.remove('is-open');
    if (scrim) scrim.classList.remove('is-open');
  }

  function bindShell() {
    document.querySelectorAll('[data-admin-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { showTab(btn.getAttribute('data-admin-tab')); });
    });
    const menuBtn = document.querySelector('[data-admin-menu]');
    if (menuBtn) menuBtn.addEventListener('click', openSidebar);
    const scrim = document.querySelector('[data-admin-scrim]');
    if (scrim) scrim.addEventListener('click', closeSidebar);

    main.addEventListener('click', function (event) {
      const tabBtn = event.target.closest('[data-admin-tab]');
      if (tabBtn) {
        event.preventDefault();
        showTab(tabBtn.getAttribute('data-admin-tab'));
        return;
      }
      const btn = event.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      if (action === 'view-booking') openBooking(btn.getAttribute('data-ref'));
      else if (action === 'delete-booking') {
        if (!window.confirm(t('admin_delete_booking'))) return;
        D.bookings.remove(btn.getAttribute('data-ref'));
        A.toast(t('admin_status_deleted'), 'success');
        renderTab();
      } else if (action === 'add-service') openServiceEditor(null);
      else if (action === 'edit-service') openServiceEditor(btn.getAttribute('data-id'));
      else if (action === 'delete-service') {
        if (!window.confirm(t('admin_service_delete'))) return;
        D.services.save(D.services.all().filter(function (s) { return s.id !== btn.getAttribute('data-id'); }));
        A.toast(t('admin_service_deleted'), 'success');
        renderTab();
      } else if (action === 'add-gallery') openGalleryEditor(null);
      else if (action === 'edit-gallery') openGalleryEditor(btn.getAttribute('data-id'));
      else if (action === 'delete-gallery') {
        if (!window.confirm(t('admin_gallery_delete'))) return;
        D.gallery.save(D.gallery.all().filter(function (g) { return g.id !== btn.getAttribute('data-id'); }));
        A.toast(t('admin_gallery_deleted'), 'success');
        renderTab();
      } else if (action === 'edit-branch') openBranchEditor(btn.getAttribute('data-id'));
      else if (action === 'view-enquiry') openEnquiry(btn.getAttribute('data-id'));
      else if (action === 'delete-enquiry') {
        if (!window.confirm(t('admin_delete_enquiry'))) return;
        D.enquiries.remove(btn.getAttribute('data-id'));
        A.toast(t('admin_enquiry_deleted'), 'success');
        renderTab();
      } else if (action === 'export-bookings') exportBookings();
      else if (action === 'export-enquiries') exportEnquiries();
      else if (action === 'clear-filters') {
        state.search = '';
        state.branch = 'all';
        state.status = 'all';
        state.date = '';
        renderTab();
      } else if (action === 'reset-demo') doReset();
    });

    main.addEventListener('change', function (event) {
      const statusSelect = event.target.closest('[data-status-change]');
      if (statusSelect) {
        D.bookings.update(statusSelect.getAttribute('data-status-change'), { status: statusSelect.value });
        A.toast(t('admin_status_updated'), 'success');
        renderTab();
      }
    });

    document.addEventListener('salon:languagechange', function () {
      const title = document.querySelector('[data-admin-title]');
      if (title) title.textContent = t('admin_nav_' + state.tab);
      renderTab();
      updateNavCounts();
    });
    document.addEventListener('salon:datachange', function () {
      renderTab();
      updateNavCounts();
    });
  }

  function updateSkipLink() {
    const link = document.querySelector('.skip-link');
    if (!link) return;
    link.setAttribute('href', gate && !gate.hidden ? '#admin-gate' : '#admin-main-content');
  }

  function showShell() {
    const sess = session();
    if (gate) gate.hidden = true;
    if (shell) shell.hidden = false;
    updateSkipLink();
    const welcome = document.querySelector('[data-admin-welcome]');
    if (welcome) {
      welcome.textContent = sess && sess.name ? t('admin_session_welcome', { name: sess.name }) : t('admin_session_welcome', { name: 'Thomas' });
    }
    document.body.classList.add('admin-authenticated');
    const hash = decodeURIComponent(location.hash.replace('#', ''));
    showTab(SECTIONS.indexOf(hash) !== -1 ? hash : 'overview', { silent: true });
  }

  function showGate() {
    if (shell) shell.hidden = true;
    if (gate) gate.hidden = false;
    updateSkipLink();
    const nameInput = document.getElementById('admin-gate-name');
    if (nameInput) setTimeout(function () { nameInput.focus(); }, 120);
  }

  function initGate() {
    const form = document.getElementById('admin-gate-form');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const name = (document.getElementById('admin-gate-name').value || '').trim();
        setSession({ name: name || 'Guest', at: new Date().toISOString(), demo: true });
        showShell();
        A.toast(session() && session().name ? t('admin_login_welcome', { name: session().name }) : t('admin_login_welcome', { name: 'Guest' }), 'success');
      });
    }
    document.querySelectorAll('[data-admin-lock]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setSession(null);
        A.toast(t('admin_sign_out_toast'), 'info');
        setTimeout(function () { location.hash = ''; location.reload(); }, 450);
      });
    });
  }

  function init() {
    gate = document.getElementById('admin-gate');
    shell = document.getElementById('admin-shell');
    main = document.getElementById('admin-main');
    if (!shell || !main) return;
    bindShell();
    initGate();
    if (session()) showShell();
    else showGate();
    document.addEventListener('salon:themechange', function () {
      if (state.tab === 'theme') renderTab();
    });
  }

  if (global.SalonReady) init();
  else document.addEventListener('salon:ready', init);
})(window);
