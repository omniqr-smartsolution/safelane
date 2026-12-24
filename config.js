/**
 * OmniQR • SafeLane — Shared Client Configuration & Helpers
 * Keep secrets, Sheet IDs, admin keys, and API tokens strictly in backend PropertiesService.
 */
(function (global) {
  "use strict";

  const API_URL = "https://script.google.com/macros/s/AKfycbzMoVlXbPyXbSandjMU_jct_cW60er40MN9-IjYJqgG-8B64rEIA20bJn7RbanpawYX/exec";
  const SESSION_STORAGE_KEY = "omniqr_session_token";
  const SESSION_TOKEN_KEY = SESSION_STORAGE_KEY;
  const SESSION_EMAIL_KEY = "omniqr_session_email";
  const THEME_KEY = "omniqr_theme";
  const COOLDOWN_MS = 600 * 1000;

  const BRAND = Object.freeze({
    NAME: "OmniQR • SafeLane",
    TAGLINE: "Every Scan, Safely Connected.",
    FULL: "OmniQR • SafeLane — Every Scan, Safely Connected."
  });

  const FEATURES = Object.freeze({
    WHATSAPP_ENABLED: false,
    EMAIL_OTP_ENABLED: true,
    TWO_NUMBER_SAFETY_CHAIN: true,
    BILLING_STUB: true,
    MASKED_CALL_ENABLED: false,
    LIVE_LOCATION_ENABLED: false,
    PHOTO_SHARING_ENABLED: false,
    SOS_API_ENABLED: false,
    family: true,
    qrDownload: false,
    channels: false,
    billing: false,
    analytics: false,
    language: false,
    bulkActivate: false,
    pwa: false
  });

  const ERROR_MESSAGES = Object.freeze({
    INVALID_OTP: "That code does not match. Check your email and try again.",
    OTP_MISMATCH: "That code does not match. Check your email and try again.",
    OTP_EXPIRED: "That code has expired. Request a new 6-digit OTP.",
    OTP_EXPIRED_OR_NOT_FOUND: "That code has expired. Request a new 6-digit OTP.",
    OTP_COOLDOWN_60S: "Please wait 60 seconds before requesting another OTP.",
    RATE_LIMITED: "Too many attempts right now. Please wait a moment and try again.",
    RATE_LIMITED_10M: "An alert was already sent recently for this tag. Please wait 10 minutes.",
    SESSION_EXPIRED: "Your session expired. Please sign in again.",
    UNAUTHORIZED: "Please sign in again to continue.",
    TAG_NOT_FOUND: "We could not find that tag code. Check the print on your card.",
    TAG_NOT_ACTIVATED: "This tag has not been activated yet.",
    TAG_TAKEN: "This tag is already activated. Sign in to manage it.",
    ALREADY_ACTIVATED: "This tag is already activated. Sign in to manage it.",
    ALREADY_ACTIVE: "This tag is already activated. Sign in to manage it.",
    TAG_ALREADY_ACTIVE: "This tag is already activated. Sign in to manage it.",
    TAG_PAUSED: "Alerts for this tag are currently paused by the owner.",
    TAG_EXPIRED: "This tag's active plan has expired.",
    NETWORK: "Network issue or CORS block. Check deployment access (Anyone) and retry.",
    SERVER: "Something went wrong on our end. Please try again."
  });

  const PLANS = Object.freeze({
    CURRENCY: "INR",
    SYMBOL: "₹",
    DEFAULT_PLAN_CODE: "FREE_1Y",
    FREE_1Y_DAYS: 365,
    ROLLOUT_MODE: "0–150 Users Lean Mode",
    TIERS: Object.freeze([
      { code: "FREE_1Y", name: "Founding 1-Year Free", priceLabel: "₹0 / year", badge: "Active Default" },
      { code: "PERSONAL", name: "Personal Shield", priceLabel: "₹199 / year", badge: "After Year 1" },
      { code: "FAMILY", name: "Family / Multi-Asset", priceLabel: "₹399 / year", badge: "Editable Rate" },
      { code: "SOCIETY", name: "RWA / Fleet Pilot", priceLabel: "Custom / quote", badge: "Phase-2" }
    ])
  });

  const CATEGORIES = Object.freeze({
    VEH: { code: "VEH", label: "Vehicle Safety", page: "alert.html", tab: "Owners_VEH" },
    KID: { code: "KID", label: "Kid Safety", page: "alert.html", tab: "Owners_KID" },
    MED: { code: "MED", label: "Care & Health ID", page: "alert.html", tab: "Owners_MED" },
    GAT: { code: "GAT", label: "Gate & Door", page: "alert.html", tab: "Owners_GAT" },
    KEY: { code: "KEY", label: "Key Recovery", page: "alert.html", tab: "Owners_KEY" },
    BAG: { code: "BAG", label: "Bag Recovery", page: "alert.html", tab: "Owners_BAG" },
    PET: { code: "PET", label: "Pet Collar ID", page: "alert.html", tab: "Owners_PET" },
    CRD: { code: "CRD", label: "Digital Card", page: "card.html", tab: "Owners_CRD" },
    REV: { code: "REV", label: "Business Reviews", page: "review.html", tab: "Owners_REV" }
  });

  function parseTag(raw, options) {
    const opts = options || {};
    const allowDefaultNumber = opts.allowDefaultNumber === true;
    const expectedCategory = opts.expectedCategory || "";
    const clean = String(raw || "").trim().toUpperCase().replace(/[_\s]+/g, "-");
    if (!clean) return null;
    const match = clean.match(allowDefaultNumber ? /^OMN-([A-Z]{3})(?:-(\d+))?$/ : /^OMN-([A-Z]{3})-(\d+)$/);
    if (!match || !CATEGORIES[match[1]]) return null;
    if (expectedCategory && match[1] !== expectedCategory) return null;
    const num = String(match[2] || (allowDefaultNumber ? "001" : "")).padStart(3, "0");
    if (!/^\d{3,}$/.test(num) || Number(num) <= 0) return null;
    return { tag: "OMN-" + match[1] + "-" + num, category: match[1], num };
  }

  function normalizeTag(raw, options) {
    const parsed = parseTag(raw, options);
    return parsed ? parsed.tag : "";
  }

  function targetForTag(tag) {
    const parsed = parseTag(tag, { allowDefaultNumber: false });
    if (parsed && CATEGORIES[parsed.category]) {
      return CATEGORIES[parsed.category].page + "?tag=" + encodeURIComponent(parsed.tag);
    }
    const clean = String(tag || "").trim().toUpperCase();
    return clean ? "alert.html?tag=" + encodeURIComponent(clean) : "alert.html";
  }

  function isSafeHttpsUrl(rawUrl) {
    try {
      return new URL(String(rawUrl || "").trim()).protocol === "https:";
    } catch (_) {
      return false;
    }
  }

  function makeRequestId(prefix) {
    const p = prefix || "req";
    if (global.crypto && typeof global.crypto.randomUUID === "function") {
      return p + "_" + global.crypto.randomUUID();
    }
    return p + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  }

  function getSession() {
    let token = "";
    let email = "";
    try {
      token = String(global.localStorage.getItem(SESSION_TOKEN_KEY) || "").trim();
      email = String(global.localStorage.getItem(SESSION_EMAIL_KEY) || "").trim().toLowerCase();
    } catch (_) {
      token = "";
      email = "";
    }
    return { token, email, authenticated: Boolean(token) };
  }

  function clearSession() {
    try {
      global.localStorage.removeItem(SESSION_TOKEN_KEY);
      global.localStorage.removeItem(SESSION_EMAIL_KEY);
    } catch (_) {}
  }

  function requireSession(redirect = "login.html") {
    const session = getSession();
    if (!session.authenticated) {
      try {
        if (global.sessionStorage && !global.sessionStorage.getItem("omniqr_flash_notice")) {
          global.sessionStorage.setItem("omniqr_flash_notice", ERROR_MESSAGES.SESSION_EXPIRED);
        }
      } catch (_) {}
      if (global.location && typeof global.location.replace === "function") {
        global.location.replace(redirect);
      }
      return false;
    }
    return true;
  }

  function normalizeApiResponse(res) {
    if (!res || typeof res !== "object") {
      return { ok: false, code: "SERVER", error: "SERVER", data: null, message: ERROR_MESSAGES.SERVER };
    }
    const ok = Boolean(res.ok === true || res.success === true);
    const rawCode = res.code || res.error || "";
    const code = typeof rawCode === "string" && rawCode.trim()
      ? rawCode.trim().toUpperCase()
      : (ok ? "OK" : "SERVER");
    const data = Object.prototype.hasOwnProperty.call(res, "data") ? res.data : res;
    const message = typeof res.message === "string" && res.message.trim()
      ? res.message.trim()
      : (ok ? "" : (ERROR_MESSAGES[code] || ERROR_MESSAGES.SERVER));
    return { ok, code, error: code, data, message };
  }

  async function api(action, payload) {
    const actionName = typeof action === "string" ? action.trim() : "";
    if (!actionName) {
      return { ok: false, code: "SERVER", error: "SERVER", data: null, message: ERROR_MESSAGES.SERVER };
    }

    const body = Object.assign({}, payload && typeof payload === "object" ? payload : {});
    body.action = actionName;

    const session = getSession();
    if (session.token) {
      if (!body.sessionToken) body.sessionToken = session.token;
      if (!body.token) body.token = session.token;
    }

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? global.setTimeout(() => controller.abort(), 20000) : null;

    try {
      const response = await global.fetch(API_URL, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body),
        signal: controller ? controller.signal : undefined
      });
      const rawText = await response.text();
      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch (_) {
        return { ok: false, code: "SERVER", error: "SERVER", data: null, message: ERROR_MESSAGES.SERVER };
      }
      const normalized = normalizeApiResponse(parsed);
      if (!response.ok && normalized.ok) {
        return { ok: false, code: "SERVER", error: "SERVER", data: normalized.data, message: ERROR_MESSAGES.SERVER };
      }
      return normalized;
    } catch (_) {
      return { ok: false, code: "NETWORK", error: "NETWORK", data: null, message: ERROR_MESSAGES.NETWORK };
    } finally {
      if (timeoutId !== null) global.clearTimeout(timeoutId);
    }
  }

  const EXPORTED_CONFIG = Object.freeze({
    API_URL,
    submitEndpoint: API_URL,
    WA_BACKUP_URL: API_URL,
    SESSION_STORAGE_KEY,
    SESSION_TOKEN_KEY,
    SESSION_EMAIL_KEY,
    THEME_KEY,
    COOLDOWN_MS,
    BRAND,
    FEATURES,
    ERROR_MESSAGES,
    PLANS,
    CATEGORIES,
    parseTag,
    normalizeTag,
    targetForTag,
    isSafeHttpsUrl,
    makeRequestId,
    getSession,
    clearSession,
    requireSession,
    api
  });

  global.OmniQRConfig = EXPORTED_CONFIG;
  global.OMNIQR_CONFIG = EXPORTED_CONFIG;
  global.OMNI_CONFIG = EXPORTED_CONFIG;
})(typeof window !== "undefined" ? window : globalThis);
