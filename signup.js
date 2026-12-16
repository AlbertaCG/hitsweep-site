/* HitSweep beta signup.
   DRAFT COPY — not approved. Do not publish until Matt approves this copy,
   the privacy policy and terms are published, and the API is in production.

   User-facing strings live in SIGNUP_COPY.
   The API origin is the single constant SIGNUP_API_BASE_URL. No secrets.
*/
(function () {
  "use strict";

  // TODO: point this at the production API once POST /v1/signups is deployed.
  // CORS on that route allows https://hitsweep.io and https://www.hitsweep.io.
  var SIGNUP_API_BASE_URL = "https://api.hitsweep.io";

  // TODO: replace with the published terms version (plain text, 64 characters max).
  var SIGNUP_TERMS_VERSION = "draft-unapproved";

  // TODO: replace when legal approves the marketing-consent sentence below.
  var SIGNUP_CONSENT_WORDING_VERSION = "draft-unapproved";

  // TODO: published Terms of Service URL. href stays "#" until that page exists.
  var SIGNUP_TERMS_HREF = "#";

  // TODO: published Privacy Policy URL. href stays "#" until that page exists.
  var SIGNUP_PRIVACY_HREF = "#";

  var SIGNUP_COPY = {
    heading: "Get your free scan",
    intro:
      "HitSweep checks that your GA4, Adobe Analytics and GTM tags fire the way they should, then gives you a clear pass/fail report. Tell us about the site you want scanned. One free scan, one site you own, up to 100 pages. No credit card.",
    requiredNote: "Required fields are marked with an asterisk.",
    nameLabel: "Full name",
    nameHelp: "The name we should use when we write to you.",
    emailLabel: "Work email",
    emailHelp: "We will send your access details here.",
    companyLabel: "Company (optional)",
    companyHelp: "Your company or the team the site belongs to.",
    siteLabel: "Website to scan",
    siteHelp: "The site you own, like https://example.com. One site for the free scan.",
    ownership:
      "HitSweep scans only sites you own. We confirm ownership before we turn on your access.",
    roleLabel: "Role (optional)",
    roleHelp: "For example analyst, developer or marketing lead.",
    termsBefore: "I agree to the ",
    termsLink: "Terms of Service",
    termsMiddle: " and have read the ",
    privacyLink: "Privacy Policy",
    termsAfter: ".",
    marketing:
      "Yes, send me product news, tips and offers about HitSweep and Alberta Consulting Group (ACG) services. I can unsubscribe at any time. Contact: hello@hitsweep.io.",
    marketingNote:
      "Optional. You get your free scan whether or not you tick this box. ACG's mailing address: ",
    // TODO: ACG mailing address (CASL). The draft has no address yet.
    mailingAddress: "[TBD]",
    button: "Request my free scan",
    success:
      "Thanks, we have your request. Next, we confirm that you own the site, then we email your access details to the work email you gave us. If you do not hear from us, check your spam folder or write to hello@hitsweep.io.",
    errors: {
      required: "Please fill in this field.",
      email: "Please enter a valid work email address.",
      website: "Please enter the full address of your site, starting with https://.",
      terms: "Please agree to the Terms of Service to continue.",
      rate: "Too many requests from this device. Please wait a few minutes and try again.",
      submit:
        "Something went wrong and your request did not go through. Please try again. If it keeps happening, email hello@hitsweep.io and we will sort it out."
    }
  };

  var SERVER_FIELD = {
    "Name is required.": ["name", "required"],
    "Name is not valid.": ["name", "server"],
    "Email is required.": ["email", "required"],
    "Email is not valid.": ["email", "email"],
    "Site URL is required.": ["site", "required"],
    "Site URL must be an http or https address.": ["site", "website"],
    "Company is not valid.": ["company", "server"],
    "Role is not valid.": ["role", "server"],
    "Terms must be accepted.": ["terms", "terms"],
    "Marketing consent is not valid.": ["marketing", "server"],
    "The signup could not be read.": ["banner", "submit"],
    "Terms version is required.": ["banner", "server"],
    "Terms version is not valid.": ["banner", "server"],
    "Consent wording is required.": ["banner", "server"],
    "Consent wording is not valid.": ["banner", "server"],
    "Consent wording version is required.": ["banner", "server"],
    "Consent wording version is not valid.": ["banner", "server"],
    "Source URL is required.": ["banner", "server"],
    "Source URL must be an http or https address.": ["banner", "server"]
  };

  var root = document.getElementById("signup");
  if (!root) return;

  var refs = {};
  var submitting = false;

  var inner = el("div", "signup-inner");
  var heading = el("h2", null, SIGNUP_COPY.heading);
  heading.id = "signup-heading";
  var intro = el("p", "intro", SIGNUP_COPY.intro);
  var note = el("p", "reqnote", SIGNUP_COPY.requiredNote);
  var card = el("div", "form-card");
  var form = document.createElement("form");
  form.noValidate = true;
  form.method = "post";
  form.action = "";
  form.tabIndex = -1;
  form.setAttribute("aria-labelledby", "signup-heading");
  form.addEventListener("submit", onSubmit);

  form.appendChild(honeypot());
  form.appendChild(textField({
    key: "name",
    label: SIGNUP_COPY.nameLabel,
    help: SIGNUP_COPY.nameHelp,
    type: "text",
    name: "name",
    autocomplete: "name",
    required: true,
    maxLength: 200
  }));
  form.appendChild(textField({
    key: "email",
    label: SIGNUP_COPY.emailLabel,
    help: SIGNUP_COPY.emailHelp,
    type: "email",
    name: "email",
    autocomplete: "email",
    required: true,
    maxLength: 254,
    spellcheck: false
  }));
  form.appendChild(textField({
    key: "company",
    label: SIGNUP_COPY.companyLabel,
    help: SIGNUP_COPY.companyHelp,
    type: "text",
    name: "company",
    autocomplete: "organization",
    required: false,
    maxLength: 200
  }));
  form.appendChild(textField({
    key: "site",
    label: SIGNUP_COPY.siteLabel,
    help: SIGNUP_COPY.siteHelp,
    extra: SIGNUP_COPY.ownership,
    extraClass: "own",
    type: "url",
    name: "site_url",
    autocomplete: "url",
    required: true,
    maxLength: 2048,
    spellcheck: false
  }));
  form.appendChild(textField({
    key: "role",
    label: SIGNUP_COPY.roleLabel,
    help: SIGNUP_COPY.roleHelp,
    type: "text",
    name: "role",
    autocomplete: "organization-title",
    required: false,
    maxLength: 200
  }));

  var checks = el("div", "checks");
  checks.appendChild(termsBlock());
  checks.appendChild(marketingBlock());
  form.appendChild(checks);

  var banner = el("p", "banner err");
  banner.id = "signup-banner";
  banner.setAttribute("role", "alert");
  banner.tabIndex = -1;
  banner.hidden = true;
  form.appendChild(banner);

  var button = document.createElement("button");
  button.type = "submit";
  button.textContent = SIGNUP_COPY.button;
  form.appendChild(button);

  var success = el("p", "banner ok");
  success.id = "signup-success";
  success.setAttribute("role", "status");
  success.tabIndex = -1;
  success.hidden = true;

  card.appendChild(form);
  card.appendChild(success);
  inner.appendChild(heading);
  inner.appendChild(intro);
  inner.appendChild(note);
  inner.appendChild(card);
  root.appendChild(inner);

  function onSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    clearErrors();
    var invalid = validate();
    if (invalid) {
      invalid.focus();
      return;
    }
    submitting = true;
    button.disabled = true;
    form.setAttribute("aria-busy", "true");
    if (document.activeElement === button) form.focus();
    send().then(function (ok) {
      submitting = false;
      form.removeAttribute("aria-busy");
      if (!ok) button.disabled = false;
    }, function () {
      submitting = false;
      form.removeAttribute("aria-busy");
      button.disabled = false;
      showBanner(SIGNUP_COPY.errors.submit);
    });
  }

  function send() {
    var payload = {
      name: refs.name.input.value.trim(),
      email: refs.email.input.value.trim(),
      site_url: refs.site.input.value.trim(),
      terms_accepted: true,
      terms_version: SIGNUP_TERMS_VERSION,
      marketing_consent: refs.marketing.input.checked === true,
      consent_wording: shownConsentWording(),
      consent_wording_version: SIGNUP_CONSENT_WORDING_VERSION,
      source_url: pageUrl(),
      website_url_confirm: refs.honeypot.value
    };
    var company = refs.company.input.value.trim();
    if (company) payload.company = company;
    var role = refs.role.input.value.trim();
    if (role) payload.role = role;

    return fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      mode: "cors",
      credentials: "omit",
      cache: "no-store"
    }).then(function (response) {
      if (response.status === 429) {
        showBanner(SIGNUP_COPY.errors.rate);
        return false;
      }
      return response.json().catch(function () { return null; }).then(function (body) {
        if (response.status === 201 && body && body.status === "received") {
          showSuccess();
          return true;
        }
        if (response.status === 422) {
          applyServerErrors(detailList(body));
          return false;
        }
        showBanner(SIGNUP_COPY.errors.submit);
        return false;
      });
    }).catch(function () {
      showBanner(SIGNUP_COPY.errors.submit);
      return false;
    });
  }

  function validate() {
    var first = null;
    function fail(input, errorNode, message) {
      setFieldError(input, errorNode, message);
      if (!first) first = input;
    }
    if (!refs.name.input.value.trim()) {
      fail(refs.name.input, refs.name.error, SIGNUP_COPY.errors.required);
    }
    var emailMessage = emailError(refs.email.input.value);
    if (emailMessage) fail(refs.email.input, refs.email.error, emailMessage);
    var siteMessage = websiteError(refs.site.input.value);
    if (siteMessage) fail(refs.site.input, refs.site.error, siteMessage);
    if (!refs.terms.input.checked) {
      fail(refs.terms.input, refs.terms.error, SIGNUP_COPY.errors.terms);
    }
    return first;
  }

  function applyServerErrors(details) {
    var bannerParts = [];
    var first = null;
    var order = ["name", "email", "company", "site", "role", "terms", "marketing"];
    var pending = {};
    details.forEach(function (detail) {
      var mapped = SERVER_FIELD[detail];
      if (!mapped) {
        bannerParts.push(detail);
        return;
      }
      var key = mapped[0];
      var kind = mapped[1];
      var message = messageFor(kind, detail);
      if (key === "banner") {
        bannerParts.push(message);
        return;
      }
      if (!pending[key]) pending[key] = message;
    });
    if (!details.length) {
      showBanner(SIGNUP_COPY.errors.submit);
      return;
    }
    order.forEach(function (key) {
      if (!pending[key] || !refs[key]) return;
      setFieldError(refs[key].input, refs[key].error, pending[key]);
      if (!first) first = refs[key].input;
    });
    if (bannerParts.length) {
      banner.hidden = false;
      fillWithEmail(banner, bannerParts.join(" "));
    }
    if (first) first.focus();
    else if (bannerParts.length) banner.focus();
  }

  function messageFor(kind, serverText) {
    if (kind === "required") return SIGNUP_COPY.errors.required;
    if (kind === "email") return SIGNUP_COPY.errors.email;
    if (kind === "website") return SIGNUP_COPY.errors.website;
    if (kind === "terms") return SIGNUP_COPY.errors.terms;
    if (kind === "submit") return SIGNUP_COPY.errors.submit;
    return serverText;
  }

  function emailError(value) {
    var text = value.trim();
    if (!text) return SIGNUP_COPY.errors.required;
    if (text.length > 254 || /\s/.test(text) || text.indexOf("..") !== -1) {
      return SIGNUP_COPY.errors.email;
    }
    var at = text.indexOf("@");
    if (at <= 0 || text.indexOf("@", at + 1) !== -1) return SIGNUP_COPY.errors.email;
    var labels = text.slice(at + 1).split(".");
    if (labels.length < 2 || labels.some(function (label) { return label.length === 0; })) {
      return SIGNUP_COPY.errors.email;
    }
    var tld = labels[labels.length - 1];
    if (tld.length < 2 || !/^[A-Za-z]+$/.test(tld)) return SIGNUP_COPY.errors.email;
    return "";
  }

  function websiteError(value) {
    var text = value.trim();
    if (!text) return SIGNUP_COPY.errors.required;
    var url;
    try {
      url = new URL(text);
    } catch (error) {
      return SIGNUP_COPY.errors.website;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") return SIGNUP_COPY.errors.website;
    if (url.username || url.password) return SIGNUP_COPY.errors.website;
    var host = (url.hostname || "").replace(/\.$/, "").toLowerCase();
    if (!host || host.indexOf(".") === -1) return SIGNUP_COPY.errors.website;
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
      return SIGNUP_COPY.errors.website;
    }
    return "";
  }

  function clearErrors() {
    ["name", "email", "company", "site", "role", "terms", "marketing"].forEach(function (key) {
      if (refs[key]) setFieldError(refs[key].input, refs[key].error, "");
    });
    banner.hidden = true;
    banner.textContent = "";
  }

  function setFieldError(input, errorNode, message) {
    if (!errorNode) return;
    if (message) {
      errorNode.hidden = false;
      errorNode.textContent = message;
      input.setAttribute("aria-invalid", "true");
    } else {
      errorNode.hidden = true;
      errorNode.textContent = "";
      input.removeAttribute("aria-invalid");
    }
  }

  function showBanner(message) {
    banner.hidden = false;
    fillWithEmail(banner, message);
    banner.focus();
  }

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    fillWithEmail(success, SIGNUP_COPY.success);
    success.focus();
  }

  function shownConsentWording() {
    return refs.marketing.label.textContent.replace(/\s+/g, " ").trim();
  }

  function pageUrl() {
    return window.location.origin + window.location.pathname + window.location.search;
  }

  function endpoint() {
    return SIGNUP_API_BASE_URL.replace(/\/+$/, "") + "/v1/signups";
  }

  function detailList(body) {
    if (!body || body.detail == null) return [];
    if (Array.isArray(body.detail)) {
      return body.detail.filter(function (item) { return typeof item === "string"; });
    }
    if (typeof body.detail === "string") return [body.detail];
    return [];
  }

  function honeypot() {
    var wrap = el("div", "hp");
    wrap.setAttribute("aria-hidden", "true");
    var label = document.createElement("label");
    label.htmlFor = "signup-website-url-confirm";
    label.textContent = "Website";
    var input = document.createElement("input");
    input.type = "text";
    input.id = "signup-website-url-confirm";
    input.name = "website_url_confirm";
    input.setAttribute("autocomplete", "off");
    input.tabIndex = -1;
    input.value = "";
    input.setAttribute("aria-hidden", "true");
    wrap.appendChild(label);
    wrap.appendChild(input);
    refs.honeypot = input;
    return wrap;
  }

  function textField(spec) {
    var wrap = el("div", "field");
    var id = "signup-" + spec.key;
    var label = document.createElement("label");
    label.htmlFor = id;
    label.appendChild(document.createTextNode(spec.label));
    if (spec.required) {
      label.appendChild(document.createTextNode(" "));
      label.appendChild(requiredMark());
    }
    var input = document.createElement("input");
    input.id = id;
    input.name = spec.name;
    input.type = spec.type;
    input.autocomplete = spec.autocomplete;
    if (spec.maxLength) input.maxLength = spec.maxLength;
    if (spec.spellcheck === false) input.spellcheck = false;
    if (spec.type === "email" || spec.type === "url") input.autocapitalize = "none";
    if (spec.required) {
      input.required = true;
      input.setAttribute("aria-required", "true");
    }
    var help = el("p", "help", spec.help);
    help.id = id + "-help";
    var described = [help.id];
    var extra = null;
    if (spec.extra) {
      extra = el("p", spec.extraClass || "help", spec.extra);
      extra.id = id + "-note";
      described.push(extra.id);
    }
    var error = el("p", "errtxt");
    error.id = id + "-err";
    error.hidden = true;
    described.push(error.id);
    input.setAttribute("aria-describedby", described.join(" "));
    input.setAttribute("aria-errormessage", error.id);
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") setFieldError(input, error, "");
    });
    wrap.appendChild(label);
    wrap.appendChild(input);
    wrap.appendChild(help);
    if (extra) wrap.appendChild(extra);
    wrap.appendChild(error);
    refs[spec.key] = { input: input, error: error, label: label };
    return wrap;
  }

  function termsBlock() {
    var input = document.createElement("input");
    input.type = "checkbox";
    input.id = "signup-terms";
    input.name = "terms_accepted";
    input.required = true;
    input.setAttribute("aria-required", "true");
    input.checked = false;
    var label = document.createElement("label");
    label.htmlFor = input.id;
    label.appendChild(document.createTextNode(SIGNUP_COPY.termsBefore));
    label.appendChild(policyLink(SIGNUP_COPY.termsLink, SIGNUP_TERMS_HREF));
    label.appendChild(document.createTextNode(SIGNUP_COPY.termsMiddle));
    label.appendChild(policyLink(SIGNUP_COPY.privacyLink, SIGNUP_PRIVACY_HREF));
    label.appendChild(document.createTextNode(SIGNUP_COPY.termsAfter + " "));
    label.appendChild(requiredMark());
    var error = el("p", "errtxt");
    error.id = "signup-terms-err";
    error.hidden = true;
    input.setAttribute("aria-describedby", error.id);
    input.setAttribute("aria-errormessage", error.id);
    input.addEventListener("change", function () {
      if (input.checked) setFieldError(input, error, "");
    });
    refs.terms = { input: input, error: error, label: label };
    return checkRow(input, label, error);
  }

  function marketingBlock() {
    var block = el("div", "consent-optional");
    var input = document.createElement("input");
    input.type = "checkbox";
    input.id = "signup-marketing";
    input.name = "marketing_consent";
    input.checked = false;
    var label = document.createElement("label");
    label.htmlFor = input.id;
    label.textContent = SIGNUP_COPY.marketing;
    var error = el("p", "errtxt");
    error.id = "signup-marketing-err";
    error.hidden = true;
    var fine = el("p", "fine");
    fine.id = "signup-marketing-note";
    fine.appendChild(document.createTextNode(SIGNUP_COPY.marketingNote));
    var placeholder = el("span", "ph", SIGNUP_COPY.mailingAddress);
    fine.appendChild(placeholder);
    input.setAttribute("aria-describedby", fine.id + " " + error.id);
    input.setAttribute("aria-errormessage", error.id);
    refs.marketing = { input: input, error: error, label: label };
    block.appendChild(checkRow(input, label, error));
    block.appendChild(fine);
    return block;
  }

  function checkRow(input, label, error) {
    var row = el("div", "check");
    var text = document.createElement("div");
    text.appendChild(label);
    text.appendChild(error);
    row.appendChild(input);
    row.appendChild(text);
    return row;
  }

  function policyLink(text, href) {
    var link = document.createElement("a");
    link.href = href;
    link.textContent = text;
    link.addEventListener("click", function (event) {
      if (link.getAttribute("href") === "#") event.preventDefault();
    });
    return link;
  }

  function requiredMark() {
    var star = document.createElement("span");
    star.className = "star";
    star.setAttribute("aria-hidden", "true");
    star.textContent = "*";
    return star;
  }

  function fillWithEmail(node, text) {
    var email = "hello@hitsweep.io";
    var parts = text.split(email);
    node.textContent = "";
    parts.forEach(function (part, index) {
      node.appendChild(document.createTextNode(part));
      if (index < parts.length - 1) {
        var link = document.createElement("a");
        link.href = "mailto:" + email;
        link.textContent = email;
        node.appendChild(link);
      }
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
})();
