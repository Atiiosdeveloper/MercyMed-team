/* MercyMed – page behaviour: mobile menu, languages, prices, team,
   WhatsApp booking. Clinic data lives in js/config.js. */
(function () {
  "use strict";

  var cfg = window.MM_CONFIG || {};
  var dict = window.MM_I18N || {};
  var team = cfg.team || [];
  var current = "en";

  /* ---------- WhatsApp links ---------- */
  // With a confirmed number the chat opens with the clinic directly.
  // Without one, WhatsApp opens with the text ready and asks which chat to use.
  function waUrl(text) {
    var num = String(cfg.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(text);
  }

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function closeMenu() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- Languages ---------- */
  // English is read from the page itself; RU/KY come from js/i18n.js.
  var english = {};
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var key = el.getAttribute("data-i18n");
    if (!(key in english)) english[key] = el.textContent;
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
    english[el.getAttribute("data-i18n-alt")] = el.alt;
  });
  document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
    english[el.getAttribute("data-i18n-title")] = el.title;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
    english[el.getAttribute("data-i18n-aria")] = el.getAttribute("aria-label");
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
    english[el.getAttribute("data-i18n-ph")] = el.placeholder;
  });
  var metaDesc = document.querySelector('meta[name="description"]');
  english.pageTitle = document.title;
  english.pageDesc = metaDesc.content;

  function t(key) {
    if (current !== "en" && dict[current] && dict[current][key]) return dict[current][key];
    return english[key] || (dict.en && dict.en[key]) || "";
  }
  function pick(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[current] || obj.en || "";
  }

  /* ---------- Prices and WhatsApp buttons ---------- */
  function renderLinks() {
    var prices = cfg.prices || {};
    // A price row is shown only once the clinic has added that price in config.js
    document.querySelectorAll("[data-price]").forEach(function (el) {
      var p = prices[el.getAttribute("data-price")];
      el.textContent = p || "";
      el.classList.add("price-known");
      el.closest(".price-row").hidden = !p;
    });
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = waUrl(t(a.getAttribute("data-wa")));
    });
  }

  /* ---------- Team (from config) ---------- */
  var grid = document.getElementById("team-grid");
  function renderTeam() {
    grid.innerHTML = "";
    team.forEach(function (m) {
      var card = document.createElement("article");
      card.className = "person";
      var pic;
      if (m.photo) {
        pic = document.createElement("img");
        pic.className = "avatar avatar-photo";
        pic.src = m.photo;
        pic.alt = m.photoIsNotPortrait ? pick(m.role) : pick(m.name);
        pic.width = 120; pic.height = 120;
        pic.loading = "lazy";
      } else {
        pic = document.createElement("div");
        pic.className = "avatar";
        pic.setAttribute("aria-hidden", "true");
        pic.textContent = pick(m.name).replace(/^(Dr\.?|д-р)\s*/, "").charAt(0);
      }
      var h = document.createElement("h3"); h.textContent = pick(m.name);
      var r = document.createElement("p"); r.className = "role"; r.textContent = pick(m.role);
      var b = document.createElement("p"); b.className = "bio"; b.textContent = pick(m.bio);
      card.append(pic, h, r, b);
      grid.appendChild(card);
    });
  }

  /* ---------- Booking form: doctor list ---------- */
  var form = document.getElementById("book-form");
  var doctorSelect = form.doctor;
  team.filter(function (m) { return m.bookable; }).forEach(function (m) {
    var o = document.createElement("option");
    o.value = m.name.en;
    doctorSelect.appendChild(o);
  });
  function doctorByValue(v) {
    return team.filter(function (x) { return x.name.en === v; })[0];
  }
  function renderDoctorOptions() {
    Array.prototype.forEach.call(doctorSelect.options, function (o) {
      if (!o.value) return;
      o.textContent = pick(doctorByValue(o.value).name) + " – " + pick(doctorByValue(o.value).role);
    });
  }

  /* ---------- Instagram (from config) ---------- */
  function renderInstagram() {
    var a = document.getElementById("insta-link");
    var handle = String(cfg.instagramHandle || "").replace(/^@/, "");
    if (!handle) return;
    a.removeAttribute("data-i18n");
    a.textContent = "@" + handle;
    a.href = "https://www.instagram.com/" + encodeURIComponent(handle) + "/";
    a.target = "_blank";
    a.rel = "noopener";
    a.removeAttribute("aria-disabled");
  }

  /* ---------- Booking via WhatsApp ---------- */
  var preview = document.getElementById("preview");
  var previewText = document.getElementById("preview-text");
  var waLink = document.getElementById("wa-link");
  var copyOk = document.getElementById("copy-ok");

  /* Dates are typed as DD.MM.YYYY (the format used in Kyrgyzstan).
     Native date pickers are not used because they show the browser's format. */
  function parseDate(text) {              // "3.12.2026" -> "2026-12-03", or null
    var m = String(text).trim().match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);
    if (!m) return null;
    var d = +m[1], mo = +m[2], y = +m[3];
    var date = new Date(y, mo - 1, d);
    if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
    return y + "-" + ("0" + mo).slice(-2) + "-" + ("0" + d).slice(-2);
  }
  function formatDate(text) {             // any valid input -> "03.12.2026"
    var iso = parseDate(text);
    if (!iso) return String(text).trim();
    var p = iso.split("-");
    return p[2] + "." + p[1] + "." + p[0];
  }
  // Add the dots while typing: "03" -> "03.", "03.12" -> "03.12.", pasted "03122026" -> "03.12.2026"
  [form.dob, form.prefdate].forEach(function (input) {
    input.addEventListener("input", function (e) {
      if (e.inputType && e.inputType.indexOf("delete") === 0) return;
      var v = input.value;
      if (/^\d{3,8}$/.test(v)) {
        input.value = v.slice(0, 2) + "." + v.slice(2, 4) + (v.length > 4 ? "." + v.slice(4) : "");
      } else if (/^\d{2}$/.test(v) || /^\d{1,2}\.\d{2}$/.test(v)) {
        input.value = v + ".";
      }
    });
  });

  function buildMessage() {
    // Only the fields the patient filled in go into the message
    var lines = [t("msgHello")];
    if (form.name.value.trim()) lines.push(t("msgName") + ": " + form.name.value.trim());
    if (form.dob.value.trim()) lines.push(t("msgDob") + ": " + formatDate(form.dob.value));
    if (form.phone.value.trim()) lines.push(t("msgPhone") + ": " + form.phone.value.trim());
    var type = form.type.value;
    if (type) lines.push(t("msgType") + ": " + t(type === "child" ? "fTypeChild" : "fTypeAdult"));
    if (form.doctor.value) lines.push(t("msgDoctor") + ": " + pick(doctorByValue(form.doctor.value).name));
    if (form.prefdate.value.trim()) lines.push(t("msgDate") + ": " + formatDate(form.prefdate.value));
    var note = form.note.value.trim().replace(/\s+/g, " ");
    if (note) lines.push(t("msgNote") + ": " + note);
    var msg = lines.join("\n");
    previewText.textContent = msg;
    waLink.href = waUrl(msg);
    return msg;
  }

  /* Validation: name, a date of birth that is not in the future,
     and a phone number with at least 9 digits. */
  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  var checks = [
    // Every field is optional: an empty field is fine, a filled one must look right
    { input: form.name, error: "err-name", ok: function (v) { return !v.trim() || v.trim().length >= 2; } },
    { input: form.dob, error: "err-dob", ok: function (v) {
        if (!v.trim()) return true;
        var iso = parseDate(v); return !!iso && iso <= todayISO() && iso >= "1900-01-01";
      } },
    { input: form.phone, error: "err-phone", ok: function (v) {
        if (!v.trim()) return true;
        return /^[0-9+()\-\s]+$/.test(v.trim()) && v.replace(/\D/g, "").length >= 9;
      } },
    // Optional: empty is fine, otherwise today or later
    { input: form.prefdate, error: "err-date", ok: function (v) {
        if (!v.trim()) return true; var iso = parseDate(v); return !!iso && iso >= todayISO();
      } }
  ];
  function showError(c, bad) {
    document.getElementById(c.error).hidden = !bad;
    if (bad) c.input.setAttribute("aria-invalid", "true");
    else c.input.removeAttribute("aria-invalid");
  }
  function validate() {
    var firstBad = null;
    checks.forEach(function (c) {
      var bad = !c.ok(c.input.value);
      showError(c, bad);
      if (bad && !firstBad) firstBad = c.input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  // Clear a field's error as soon as it is fixed
  checks.forEach(function (c) {
    c.input.addEventListener("input", function () {
      if (c.input.getAttribute("aria-invalid") === "true" && c.ok(c.input.value)) showError(c, false);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) { preview.hidden = true; return; }
    var msg = buildMessage();
    preview.hidden = false;
    copyOk.hidden = true;
    window.open(waUrl(msg), "_blank", "noopener");
  });

  document.getElementById("copy-btn").addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(previewText.textContent).then(function () { copyOk.hidden = false; }, function () {});
    }
  });

  document.querySelectorAll('[aria-disabled="true"]').forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (el.getAttribute("aria-disabled") === "true") e.preventDefault();
    });
  });

  /* ---------- Phones: shorter page ---------- */
  // Long sections show only their first cards on phones, with a "Show all" button.
  // On wider screens everything is shown and the buttons are hidden by CSS.
  var collapsibles = Array.prototype.slice.call(document.querySelectorAll("[data-collapse]"));
  collapsibles.forEach(function (box) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-outline show-more";
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function () {
      var open = box.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      labelMore(box, btn);
      if (!open) box.scrollIntoView({ block: "start" });
    });
    box.moreBtn = btn;
    box.parentNode.insertBefore(btn, box.nextSibling);
  });
  function labelMore(box, btn) {
    var n = box.children.length;
    btn.textContent = box.classList.contains("is-open") ? t("showLess")
      : t(box.getAttribute("data-more")) + (box.getAttribute("data-collapse") !== "0" ? " (" + n + ")" : "");
  }
  function applyCollapse() {
    collapsibles.forEach(function (box) {
      var limit = +box.getAttribute("data-collapse");
      Array.prototype.forEach.call(box.children, function (c, i) { c.classList.toggle("extra", i >= limit); });
      box.classList.add("collapsible");
      labelMore(box, box.moreBtn);
    });
  }

  // Back-to-top button after scrolling down
  var toTop = document.getElementById("to-top");
  // The floating "Book" button appears once the hero's own Book button is scrolled away
  function onScroll() {
    toTop.hidden = window.scrollY < 1200;
    document.body.classList.toggle("scrolled", window.scrollY > 650);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.querySelector(".brand").focus({ preventScroll: true });
  });

  /* ---------- Switching language ---------- */
  function setLanguage(lang) {
    if (!(lang === "en" || dict[lang])) lang = "en";
    current = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      el.alt = t(el.getAttribute("data-i18n-alt"));
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      el.title = t(el.getAttribute("data-i18n-title"));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.placeholder = t(el.getAttribute("data-i18n-ph"));
    });
    document.title = t("pageTitle");
    metaDesc.content = t("pageDesc");
    // Shareable link to this language, e.g. ...?lang=ru
    try {
      var url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    } catch (e) { /* not available, e.g. opened as a local file */ }
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    document.querySelector(".translation-note").hidden = lang === "en";
    renderLinks();
    renderTeam();
    renderDoctorOptions();
    applyCollapse();
    if (!preview.hidden) buildMessage();
    try { localStorage.setItem("mm-lang", lang); } catch (e) { /* storage unavailable */ }
  }
  document.querySelectorAll(".lang-switch button").forEach(function (b) {
    b.addEventListener("click", function () { setLanguage(b.dataset.lang); });
  });

  /* ---------- Active nav link while scrolling ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".site-nav ul a"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) {
          l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { io.observe(s); });
  }

  /* ---------- First visit: use the browser's language ---------- */
  // Kyrgyz or Russian browsers open the site in that language; others get English.
  // A language the visitor picks with EN/RU/KY is remembered and wins next time.
  function browserLanguage() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase().split("-")[0];
      if (code === "ky" || code === "ru" || code === "en") return code;
    }
    return "en";
  }

  /* ---------- Start ---------- */
  renderInstagram();
  var saved = null;
  try { saved = localStorage.getItem("mm-lang"); } catch (e) { /* ignore */ }
  var fromUrl = null;
  try { fromUrl = new URLSearchParams(location.search).get("lang"); } catch (e) { /* ignore */ }
  if (["en", "ru", "ky"].indexOf(fromUrl) === -1) fromUrl = null;
  // A link with ?lang= wins, then the visitor's last choice, then the browser language
  setLanguage(fromUrl || saved || browserLanguage());
})();
