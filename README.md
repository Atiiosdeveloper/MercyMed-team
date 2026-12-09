# MercyMed website – TEAM COPY (AI Lab)

Editable team copy for the AI Lab. Original designer: **Atai Sultanbekov** (team lead).
Copied from the original submission (`personal-page/hw7`, mercymed website v2), which stays unchanged.
All team edits go in this repository.

Preview: https://atiiosdeveloper.github.io/MercyMed-team/

---

## AI Lab changes (v3) – checked against the client meeting transcript and presentation
- **Buttons:** orange (Orange 4) instead of bright red – Dr. Lukas: "not just the brightest red, but something going towards the orange".
- **Hero:** new message "Care for the whole family, in one place", focus on children, real team photos.
- **About:** clinic history (mobile clinics for 10+ years, clinic opened in October 2023) and "What we bring to Kyrgyzstan".
- **Services:** full list from the presentation – consultations (family medicine, pediatrics, gynecology,
  pulmonology, pediatric oncology, physiotherapy, infusions; outpatient only), preventive check-ups,
  ultrasound/EKG/vision/audiometry (after a consultation), in-house lab with 30% discount,
  medical documents & certificates, pregnancy & doula support.
- **Booking:** ultrasound/lab removed from the form (patients see a doctor first). New optional fields:
  child or adult consultation, and preferred doctor. Required: name and surname, date of birth, phone.
- **New section "For international patients"** (6 languages, short-term help, travel/insurance documents).
- **Team:** all 10 staff with photos, role and short bio (from the "Our team" slide and the meeting).
- **Medical education:** corrected – students have trained here; residents are planned, not yet.
- **Mobile clinics:** details from the meeting + real photo. **FAQ** added. Address now also mentions Ala-Too University.
- **Fonts:** lighter headings (Open Sans) – the client prefers finer, modern fonts.
- **Search:** page title/description with "English-speaking doctors", "family & children's clinic", plus schema.org data.

## Round 2 (December) – team proposals
- **Clinic details added:** WhatsApp +996 770 231 813, address 18/15 Isakeev Street, block 3 (Ala-Too residential complex),
  map and 2GIS/Google Maps links to the address, Instagram @mercymed.kg (own section above Contact).
- **Russian/Kyrgyz finished:** staff names in Cyrillic, page title and Google description translated, dates typed as
  DD.MM.YYYY, shareable links `?lang=en|ru|ky`, "TBC" translated, smaller "translation pending review" note.
- **One clear booking action:** WhatsApp opens only from the booking form and the number in Contact
  (was 14 WhatsApp buttons). Floating "Book" button on phones only.
- **Shorter phone page:** "Show all" for services and team, compact cards, back-to-top button (~24 -> ~17 screens).
- **Booking form:** optional comment field (special requests, accessibility, preferences).
- **Bigger logo.**

Still waiting for MercyMed: opening hours, email, prices, staff experience, review of RU/KY translations,
a live Instagram feed (needs the clinic to connect its Instagram account to a feed widget).
Not done (team decision pending): an easy way for clinic staff to update the site without editing code.

## Files
- `index.html` – the page (English text)
- `js/i18n.js` – Russian and Kyrgyz text
- `js/config.js` – team (names in 3 languages), prices, WhatsApp number, Instagram
- `js/main.js` – menu, languages, team, booking
- `css/style.css` – styles (brand colours at the top)
- `images/` – logo emblem and team photos (from the client presentation), clinic reception photo
