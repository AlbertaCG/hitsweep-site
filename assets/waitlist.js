/* HitSweep Phase 1 waitlist form.
   Posts JSON to POST https://api.hitsweep.io/v1/signups (tag-qa-service).

   Contract (tag-qa-service src/tag_qa_service/api.py + signups.py, main 9cc1d04):
   - Required: name, email, site_url, terms_accepted (true), terms_version,
     consent_wording, consent_wording_version, source_url.
   - Optional: company, role, marketing_consent (default false).
   - website_url_confirm is the honeypot and must stay empty.
   - 201 {"status":"received"} on success (also for duplicates and honeypot hits).
   - 422 validation, 429 rate limited, 403 origin not allowed.
   - CORS: https://hitsweep.io and https://www.hitsweep.io only (production).

   SAFETY: the form only sends when the page is served from hitsweep.io or
   www.hitsweep.io. On any other host (local preview, screenshots, a branch
   preview) a valid submit shows Mable's success message and sends nothing. */
(function () {
  "use strict";

  var SIGNUP_ENDPOINT = "https://api.hitsweep.io/v1/signups";
  var LIVE_HOSTS = ["hitsweep.io", "www.hitsweep.io"];

  // TODO before launch: set the published Terms version and consent wording version
  // (plain text, 64 characters max). Kept as the earlier draft value until legal sign-off.
  var TERMS_VERSION = "draft-unapproved";
  var CONSENT_WORDING_VERSION = "draft-unapproved";

  // Mable's field messages (signup-form-copy.md), exact.
  var MSG = {
    missing: "Please fill in this field.",
    email: "Please enter a valid work email address.",
    website: "Please enter the full address of your site, starting with https://.",
    terms: "Please agree to the Terms of Service to continue.",
    rate: "Too many requests from this device. Please wait a few minutes and try again.",
    submit: "Something went wrong and your request did not go through. Please try again. If it keeps happening, email hello@hitsweep.io and we will sort it out."
  };

  var form = document.getElementById("waitlist-form");
  if (!form) return;
  var success = document.getElementById("wl-success");
  var banner = document.getElementById("wl-banner");
  var button = document.getElementById("wl-submit");
  var submitting = false;

  var fields = {
    name: document.getElementById("wl-name"),
    email: document.getElementById("wl-email"),
    site: document.getElementById("wl-site"),
    terms: document.getElementById("wl-terms")
  };

  function setError(input, message) {
    var err = document.getElementById(input.id + "-err");
    if (message) {
      input.setAttribute("aria-invalid", "true");
      if (err) { err.textContent = message; err.hidden = false; }
    } else {
      input.removeAttribute("aria-invalid");
      if (err) { err.textContent = ""; err.hidden = true; }
    }
  }

  function emailOk(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254;
  }

  function siteOk(v) {
    if (!/^https:\/\//i.test(v)) return false;
    try {
      var u = new URL(v);
      return u.protocol === "https:" && !!u.hostname && u.hostname.indexOf(".") > 0 && !u.username && !u.password;
    } catch (e) { return false; }
  }

  function validate() {
    var firstBad = null;
    function bad(input) { if (!firstBad) firstBad = input; }

    var name = fields.name.value.trim();
    if (!name) { setError(fields.name, MSG.missing); bad(fields.name); } else setError(fields.name, "");

    var email = fields.email.value.trim();
    if (!email) { setError(fields.email, MSG.missing); bad(fields.email); }
    else if (!emailOk(email)) { setError(fields.email, MSG.email); bad(fields.email); }
    else setError(fields.email, "");

    var site = fields.site.value.trim();
    if (!site) { setError(fields.site, MSG.missing); bad(fields.site); }
    else if (!siteOk(site)) { setError(fields.site, MSG.website); bad(fields.site); }
    else setError(fields.site, "");

    if (!fields.terms.checked) { setError(fields.terms, MSG.terms); bad(fields.terms); }
    else setError(fields.terms, "");

    return firstBad;
  }

  ["name", "email", "site"].forEach(function (k) {
    fields[k].addEventListener("input", function () {
      if (fields[k].getAttribute("aria-invalid") === "true") validate();
    });
  });
  fields.terms.addEventListener("change", function () {
    if (fields.terms.getAttribute("aria-invalid") === "true") validate();
  });

  function showBanner(text) {
    banner.textContent = "";
    // Keep the hello@ address clickable in the error message.
    var parts = text.split("hello@hitsweep.io");
    banner.appendChild(document.createTextNode(parts[0]));
    if (parts.length > 1) {
      var a = document.createElement("a");
      a.href = "mailto:hello@hitsweep.io";
      a.textContent = "hello@hitsweep.io";
      banner.appendChild(a);
      banner.appendChild(document.createTextNode(parts[1]));
    }
    banner.hidden = false;
  }
  function hideBanner() { banner.hidden = true; banner.textContent = ""; }

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  function wording(id) {
    var el = document.getElementById(id);
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function payload() {
    var p = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      site_url: fields.site.value.trim(),
      terms_accepted: true,
      terms_version: TERMS_VERSION,
      marketing_consent: document.getElementById("wl-marketing").checked === true,
      consent_wording: "Terms: " + wording("wl-terms-wording") + " | Marketing: " + wording("wl-marketing-wording"),
      consent_wording_version: CONSENT_WORDING_VERSION,
      source_url: location.origin + location.pathname,
      website_url_confirm: document.getElementById("wl-website-url-confirm").value
    };
    var company = document.getElementById("wl-company").value.trim();
    if (company) p.company = company;
    var role = document.getElementById("wl-role").value.trim();
    if (role) p.role = role;
    return p;
  }

  /* GA4 waitlist conversion. The signups table stays the source of truth (201 is also
     returned for duplicates and honeypot hits), so this only measures consented submits. */
  function trackLead() {
    try {
      if (localStorage.getItem("hs_analytics_consent") !== "granted") return;
    } catch (e) { return; }
    var hp = document.getElementById("wl-website-url-confirm");
    if (hp && hp.value !== "") return;
    if (typeof window.gtag !== "function") return;
    window.gtag("event", "generate_lead", { form_type: "waitlist" });
  }

  function isLiveHost() {
    return LIVE_HOSTS.indexOf(location.hostname) !== -1;
  }

  function send() {
    if (!isLiveHost()) {
      // Preview hosts never post to production.
      return Promise.resolve({ preview: true });
    }
    return fetch(SIGNUP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload()),
      mode: "cors",
      credentials: "omit",
      cache: "no-store"
    }).then(function (response) {
      return response.json().catch(function () { return null; }).then(function (body) {
        return { status: response.status, body: body };
      });
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submitting) return;
    hideBanner();
    var bad = validate();
    if (bad) { bad.focus(); return; }

    submitting = true;
    button.disabled = true;
    form.setAttribute("aria-busy", "true");

    function done() {
      submitting = false;
      button.disabled = false;
      form.removeAttribute("aria-busy");
    }

    send().then(function (res) {
      done();
      if (res.preview) { showSuccess(); return; }
      if (res.status === 201 && res.body && res.body.status === "received") { trackLead(); showSuccess(); return; }
      if (res.status === 429) { showBanner(MSG.rate); return; }
      showBanner(MSG.submit);
    }, function () {
      done();
      showBanner(MSG.submit);
    });
  });
})();
