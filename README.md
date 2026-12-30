# Justine De SALONIST — website demonstration

A complete, frontend-only website proposal for **Justine De SALONIST**, a hairstyling and braiding brand listed in **Kehancha** and **Kurutiyange**, Migori County, Kenya.

> **This is an independent demonstration, not the official salon website.** It was designed and built by **Thomas Hondo Chacha — Software Engineer**. It is a proposal/demo and has not been commissioned or endorsed by the salon.
>
> **Nothing on this site is confirmed by the salon.** Prices, durations, opening hours, street addresses, availability and map links are either clearly labelled sample content or intentionally left blank. The hairstyle images are original vector illustrations created for this demo — **they are not photographs of work performed by the salon**.
>
> **Bookings do not reach the salon.** Every booking and enquiry is saved only in the visitor's own browser (LocalStorage). A booking is never "confirmed" by the site. The WhatsApp button opens a pre-filled message in the visitor's WhatsApp app, and the visitor must press **Send** themselves.

---

## 1. Quick start

No installation, build step, framework or backend is required.

### Option A — recommended local preview

Requires Node.js 18 or newer (only for the tiny preview server).

```bash
cd justine-de-salonist
node tools/serve.mjs
```

Then open <http://localhost:8080>.

The server is a zero-dependency development convenience. Do **not** deploy `tools/serve.mjs` as a production server.

### Option B — open the files directly

Double-click `index.html`. Most features work from the filesystem, but using the local server avoids browser restrictions around `file://` URLs and gives the intended experience.

### Demo dashboard

Open <http://localhost:8080/admin.html>. The "gate" asks for an optional display name and has **no password**. It is a presentation device, not authentication. See [Security and privacy](#12-security-and-privacy).

To restore the original demonstration content, open **Reset demo data** in the dashboard and type `RESET` when prompted.

---

## 2. Pages

| File | Purpose |
| --- | --- |
| `index.html` | Homepage: introduction, featured styles, gallery preview, branches, booking call to action |
| `services.html` | Filterable service catalogue with sample prices and durations |
| `gallery.html` | Filterable illustrative gallery with an accessible lightbox |
| `booking.html` | Booking request form, validation, summary, confirmation dialog and WhatsApp hand-off |
| `branches.html` | Kehancha and Kurutiyange locations; hours/addresses intentionally unconfirmed |
| `about.html` | Brand story, approach, demonstration disclosure and social channels |
| `contact.html` | Contact/enquiry form (stored locally) and direct phone/WhatsApp links |
| `admin.html` | Local demonstration dashboard for bookings, content, enquiries and settings |
| `404.html` | Not-found page |

---

## 3. Features

### Customer-facing

- **Bilingual English / Kiswahili** interface. Interface copy for the public site and dashboard comes from one dictionary (`js/i18n.js`), including validation messages, dialogs and page titles.
- **Light / dark theme** on every page, following the operating-system preference on first visit and remembering the visitor's choice afterwards.
- **Service catalogue** with category filters, sample pricing labels and per-service detail.
- **Gallery** with category filters, an accessible modal lightbox, keyboard controls, captions and a visible illustration disclosure.
- **Booking request flow**
  - required name, phone, service, branch, date, time and consent;
  - Kenyan mobile-number validation;
  - past dates rejected, with a configurable booking window and minimum lead time;
  - unique reference in the form `JDS-XXXXXX`;
  - saved to LocalStorage, with a confirmation dialog that explicitly says the request is **not yet confirmed**;
  - a WhatsApp link containing the URL-encoded request details, which the visitor must send manually.
- **Contact/enquiry form** with validation, local saving and a WhatsApp alternative.
- **Branches and contact details** using only the supplied town names and shared booking line.
- **Responsive layout** tested down to 360 px with no horizontal overflow.
- **Accessibility work**: skip links, visible focus styles, labelled form controls and error messages, native `<dialog>` modals with focus management, reduced-motion support, sufficient colour contrast and semantic landmarks.
- **SEO foundations**: per-page titles/descriptions, Open Graph/Twitter metadata, clean relative URLs, favicon, `robots.txt` and `sitemap.xml`.

### Demonstration dashboard

- Overview counts for bookings by status and unread enquiries.
- Appointment search by name, phone or reference; filters for branch, status and date.
- Appointment detail: status changes, internal notes, customer WhatsApp link, delete.
- CSV export of the currently filtered appointment list (opens in Excel/spreadsheet software).
- Service create/edit/delete, including English/Kiswahili copy, category, sample price, duration and visibility.
- Gallery item create/edit/delete with image path, caption, category, service association and visibility.
- Branch editing for names, towns, descriptions, phone, hours, services and map URL.
- Enquiry inbox with read/unread state and delete.
- Website settings: business name, booking phone, social URLs, default language/theme, booking window and minimum lead time.
- Language and theme controls.
- Typed-confirmation reset of all demonstration data.

---

## 4. Project structure

```text
justine-de-salonist/
├── index.html
├── services.html
├── gallery.html
├── booking.html
├── branches.html
├── about.html
├── contact.html
├── admin.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── README.md
├── css/
│   ├── style.css          # Design tokens, layout, components, light/dark palettes
│   ├── responsive.css     # Breakpoints, mobile drawer, reduced motion
│   └── admin.css          # Dashboard shell and dashboard-specific components
├── js/
│   ├── data.js            # LocalStorage store, defaults, helpers, WhatsApp/format utilities
│   ├── i18n.js            # English/Kiswahili dictionary and translation engine
│   ├── theme.js           # Theme resolution, toggle and system-preference handling
│   ├── app.js             # Shared header/footer, navigation drawer, toasts, privacy dialog
│   ├── components.js      # Shared service/gallery/branch card renderers
│   ├── home.js            # Homepage rendering
│   ├── services.js        # Service catalogue filters and rendering
│   ├── gallery.js         # Gallery filters and accessible lightbox
│   ├── branches.js        # Branch rendering
│   ├── booking.js         # Booking validation, save, confirmation and WhatsApp hand-off
│   ├── contact.js         # Enquiry validation and local saving
│   └── admin.js           # Dashboard gate, sections, CRUD, filters, CSV and reset
├── assets/
│   ├── icons/
│   │   └── favicon.svg
│   └── images/            # 24 original SVG illustrations (heroes, services, gallery, branches)
└── tools/
    ├── serve.mjs          # Zero-dependency local preview server
    ├── generate-art.mjs   # Re-generates the illustrative SVG artwork
    └── check-html.cjs     # Checks i18n keys, duplicate IDs and referenced assets
```

Script order on public pages is:

```text
data.js → i18n.js → theme.js → app.js → (components.js) → page script
```

The dashboard loads:

```text
data.js → i18n.js → theme.js → app.js → admin.js
```

---

## 5. Demo content and sample data

The following are **sample/demo values**, not salon-confirmed facts:

- All prices (KSh 1,000–3,000) and durations.
- Opening hours, street addresses and map links — deliberately blank.
- Gallery captions and artwork.
- Service descriptions and styling advice.
- The default 60-day booking window and zero-day minimum lead time.

The only supplied business facts used are:

- brand name: **Justine De SALONIST**;
- locations: **Kehancha** and **Kurutiyange**, Migori County, Kenya;
- phone: **0794 393827** / **+254794393827**;
- TikTok: <https://www.tiktok.com/@justine.de.salonist>;
- YouTube Shorts: <https://m.youtube.com/@Justine-j3j4k/shorts>;
- service directions: cornrows, stitch lines, Sasha locks, protective styles and contemporary African hairstyling.

There are **no invented customer reviews, awards, staff numbers, years in business or performance statistics**. Customer records start empty by design; the dashboard's empty states are intentional.

### LocalStorage keys

| Key | Contents |
| --- | --- |
| `justineSalonLanguage` | `en` or `sw` |
| `justineSalonTheme` | `light`, `dark` or `system` |
| `justineSalonBookings` | Appointment requests created in this browser |
| `justineSalonServices` | Service catalogue |
| `justineSalonGallery` | Gallery items |
| `justineSalonBranches` | Branch records |
| `justineSalonSettings` | Website settings |
| `justineSalonEnquiries` | Contact-form enquiries created in this browser |
| `justineSalonAdminSession` | Demo dashboard gate flag/display name (not a credential) |

Data is **per browser and per device**. Clearing site data erases it. It is never synchronised or sent to the salon.

---

## 6. Customising the site

### Change the booking phone or social links

Preferred: **Dashboard → Website settings**. Changes apply to call, WhatsApp and social links across the site.

Fallback/defaults live in `js/data.js`:

```js
const PHONE_INTL = '+254794393827';
const PHONE_DISPLAY = '0794 393827';
```

and in `DEFAULT_SETTINGS`. Also update the static fallback `tel:`/social `href` values in the page footers if you want the raw HTML to be correct before JavaScript runs.

### Add or edit services

Use **Dashboard → Services**, or edit `DEFAULT_SERVICES` in `js/data.js`. Each service supports:

- `name`, `short`, `description` as `{ en, sw }` objects;
- `category` (`cornrows`, `stitch`, `sasha`, `protective`, `contemporary`);
- `image` path, `price`, `duration` (minutes), `featured`, `enabled`.

If a price or duration is a sample, keep the relevant `priceSample`/`durationSample` flag so the UI keeps labelling it.

### Add gallery work

Use **Dashboard → Gallery**. Images are referenced by path — there is no upload in this frontend-only demo. Put files in `assets/images/` and enter a relative path such as `assets/images/my-photo.jpg`.

When replacing illustrations with real salon photographs, also:

- remove or update the "illustrative" notices and `illustrative` flags;
- write accurate alt text/captions;
- only publish photographs you have permission to use.

### Edit branches

Use **Dashboard → Branches**. Leave hours and map links blank until the salon confirms them. The demo does not guess addresses or opening times.

### Add translations

All interface copy is in `js/i18n.js`, in parallel `en` and `sw` dictionaries. When adding a key, add it to **both** languages and use `data-i18n="key"` (or `data-i18n-placeholder`, `data-i18n-attr`) in HTML. Run:

```bash
node tools/check-html.cjs
```

to confirm no referenced key is missing.

### Adjust branding and colours

Design tokens (palette, type scale, spacing, radii, shadows) are at the top of `css/style.css`. Dark-mode tokens are defined under the dark theme selector. The two font families (Fraunces and Inter) are loaded from Google Fonts.

### Booking rules

Change the booking window and minimum lead time in **Dashboard → Website settings**. The form's `min`/`max` dates and server-free validation update from those settings.

### Regenerate the illustrations

```bash
node tools/generate-art.mjs
```

The script writes the SVG artwork in `assets/images/` and the favicon. The artwork is original geometric/vector illustration, not stock photography.

---

## 7. Booking and WhatsApp behaviour

1. The visitor completes the form and consents to the notice.
2. JavaScript validates the fields, phone number, date range and time.
3. A unique `JDS-XXXXXX` reference is generated.
4. The request is written to `justineSalonBookings` in **that browser only**.
5. A confirmation dialog explains that the request is **pending** and not yet confirmed by the salon.
6. A `wa.me` link is built from the configured booking number with a URL-encoded summary.
7. The visitor chooses whether to open WhatsApp and **must send the message manually**.

No message, email, SMS or notification is sent by the website itself. If the visitor never presses Send in WhatsApp, the salon receives nothing.

---

## 8. Security and privacy

**There is no authentication or access control.** `admin.html` and its gate are a demonstration. Anyone who can open the file or URL on a device can view and edit the LocalStorage data for that browser. The "session" flag is not a credential, and no data is protected by a password.

Do not enter real customer names, phone numbers or other personal data into this demo. For a production salon system you need, at minimum:

- server-side authentication, roles and audit logging;
- a real database with backups;
- HTTPS and secure headers;
- validated, rate-limited APIs;
- a privacy notice, lawful basis for processing and retention/deletion rules;
- consent and opt-out handling for WhatsApp/SMS communication.

The contact and booking forms display a privacy notice explaining that data stays in the browser. The Google Fonts request is the only third-party network request made by the pages; self-host the fonts if you need to avoid that.

---

## 9. Deployment

The site is plain static files and can be hosted on GitHub Pages, Netlify, Cloudflare Pages, Vercel (static), cPanel or any static web server.

1. Upload the **contents** of `justine-de-salonist/` — not the parent folder.
2. Keep the directory structure (`css/`, `js/`, `assets/`) intact.
3. Configure `404.html` as the not-found document (GitHub Pages and Netlify do this automatically; on Apache use `ErrorDocument 404 /404.html`).
4. Update the placeholder domain in `sitemap.xml` and the `Sitemap:` line in `robots.txt` after you know the real URL.
5. Serve over HTTPS.
6. You do not need to deploy `tools/`, `README.md` or `sitemap.xml`/`robots.txt` if the host handles them elsewhere, but keeping them is harmless.
7. `admin.html` is marked `noindex, nofollow` and disallowed in `robots.txt`, but that is **not** access control.

### Important production warning

Do not present this demo as a live booking service. A real deployment must connect the forms to a backend the salon monitors, or explicitly position the site as information-only with a phone/WhatsApp call to action.

---

## 10. Limitations

- **No backend.** Bookings, enquiries and content changes live only in the current browser.
- **No real confirmation.** The salon does not receive bookings from this site.
- **No multi-device sync, accounts or staff roles.**
- **No image uploads.** Gallery/admin images are file paths.
- **Demo-only dashboard access.** No password, encryption or audit trail.
- **Sample commercial information.** Prices, durations and availability are not confirmed.
- **Hours, addresses and maps are blank** because they were not supplied.
- **Illustrations, not photographs.** The gallery does not represent real salon work.
- **No payments or deposits.**
- **No email/SMS/WhatsApp API integration.**
- **Browser storage can be cleared** by the visitor or the browser, removing their records.
- **Modern-browser assumptions:** CSS custom properties, native `<dialog>`, `Intl`/`toLocaleString`; very old browsers will degrade.
- **Google Fonts dependency** for the intended typography; system fallbacks are configured.
- **Tested in Chromium only.** See below.

---

## 11. Suggested backend roadmap

A production version would typically add:

1. **API + database** (e.g. PostgreSQL/MySQL) for services, branches, gallery, bookings and enquiries.
2. **Staff authentication** with hashed passwords, roles (owner/manager/stylist), session expiry and audit logs.
3. **Availability engine** per branch and stylist, with buffers, holidays and conflict checks.
4. **Booking status workflow** with notifications to the salon and customer (email/SMS/WhatsApp Business API).
5. **Spam protection** (rate limiting, CAPTCHA or proof-of-work) on public forms.
6. **Media storage/CDN** with image validation, resizing and alt-text requirements.
7. **Consent, privacy and retention controls**, including export/delete requests.
8. **Backups, monitoring, error reporting and automated tests.**
9. **Analytics only with consent**, or a privacy-friendly alternative.
10. **Real content sign-off** from the salon for prices, hours, addresses, photography and social links.

---

## 12. Accessibility and SEO notes

- Each page has one `<h1>`, a skip link, landmarks and a logical heading order.
- Forms use explicit labels, hints, inline errors and `aria-describedby`; status updates use live regions.
- Modals use native `<dialog>` with Escape handling and focus restoration.
- Colour contrast was checked with Lighthouse; muted text was darkened for contrast.
- The site honours `prefers-reduced-motion` and supports keyboard-only navigation.
- Pages include descriptive titles, meta descriptions, Open Graph/Twitter tags, a favicon, `robots.txt` and a sitemap.
- `404.html` and `admin.html` are excluded from indexing.

This is not a claim of formal WCAG certification. A production launch should include testing with real assistive technologies and users.

---

## 13. Testing performed

The following checks were actually run during development:

- **JavaScript syntax:** `node --check` on every `.js` file — passed.
- **Markup/content checker:** `node tools/check-html.cjs` — 0 missing translation keys, 0 duplicate IDs, 0 missing referenced assets across all 9 pages.
- **SVG validation:** all generated images and the favicon parsed as valid XML.
- **Lighthouse (Chromium, desktop, harness browser):** run on all 9 pages; each scored **100 for Accessibility, Best Practices and SEO** with no reported failures. The harness Lighthouse run does not measure performance, so no performance score is claimed.
- **Responsive checks:** all 9 pages rendered at 360 px and 390 px simulated widths with no horizontal overflow; the mobile navigation opened and closed correctly.
- **Manual browser flows (Chromium, English and Kiswahili):**
  - language switch and persistence across navigation;
  - theme switch, persistence and dark palette;
  - booking validation, including rejection of a past date;
  - successful booking save, `JDS-` reference, confirmation dialog and URL-encoded WhatsApp link;
  - contact-form validation and local save;
  - gallery filtering, lightbox open/next/Escape and focus restoration;
  - service filtering and homepage rendering of services, gallery and branches;
  - dashboard gate/session, overview counts, appointment search/filters, status and notes updates, service/gallery CRUD, branch editing, settings save/revert, enquiry read state, CSV export and typed `RESET`.
- **Server 404 behaviour:** missing paths return the custom `404.html` with HTTP 404.

**Not tested:** Firefox, Safari, real mobile devices, screen readers or other assistive technology, actual WhatsApp message delivery, spreadsheet import of the CSV, a production static host, backend integration, or load/performance under real traffic. No automated browser-test suite is included.

---

## 14. Credits

- **Concept, design and frontend implementation:** Thomas Hondo Chacha — Software Engineer.
- **Brand information:** supplied for this proposal by/for Justine De SALONIST.
- **Illustrations:** original SVG artwork generated locally by `tools/generate-art.mjs` for this demonstration.
- **Typefaces:** Fraunces and Inter, served by Google Fonts under their respective licences.
- **Icons:** inline SVG drawn for this project.

Prepared as an independent website proposal. Confirm content, photography, pricing and publication rights with the salon before any public launch.
---

**Author:** Thomas Hondo Chacha — Software Engineer  
**Website:** https://thomashondochacha.co.ke  
**Email:** info@thomashondochacha.co.ke
