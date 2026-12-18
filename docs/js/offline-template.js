/* ============================================================
   Standalone Custom Offline / Unavailable Page Builder
   Shared by Admin Studio Preview, Service Worker Cache,
   and Independent Fallback Hosting Export.
   ============================================================ */

(function (global) {
  const DEFAULT_OFFLINE_CONFIG = {
    // Availability & Independent Hosting
    primaryUrl: "https://by-sachin.github.io/SachinSharmaPortfolio/",
    healthCheckUrl: "https://by-sachin.github.io/SachinSharmaPortfolio/data/portfolio.json",
    fallbackUrl: "",
    checkIntervalSec: 10,
    autoRedirect: true,

    // Background & Colors
    bgStyle: "mesh", // "solid" | "gradient" | "mesh"
    bgColor: "#0b1120",
    bgSecondary: "#172554",
    cardBg: "#111827",
    textColor: "#f8fafc",
    mutedColor: "#94a3b8",
    accentColor: "#3b82f6",

    // Logo & Brand Identity
    brandName: "Studio Kotlin",
    brandSub: "Sachin Sharma · Portfolio",
    badgeText: "WEBSITE TEMPORARILY UNAVAILABLE",
    logoDataUrl: "",
    logoShape: "rounded", // "rounded" | "circle" | "square"
    logoSize: 52,

    // Heading & Messaging
    heading: "We'll be right back online",
    description:
      "Sachin Sharma's portfolio is currently unreachable or your connection is offline. We are automatically checking server status and will return you the moment it is back.",
    retryLabel: "Try Reconnecting",
    statusNote: "Checking primary host availability",

    // Illustrations & Animations
    illustration: "origami-bird", // "origami-bird" | "satellite-radar" | "cloud-maintenance" | "pulse-orb" | "custom"
    customIllustrationUrl: "",
    animationStyle: "float", // "float" | "pulse" | "orbit" | "none"
    animationSpeed: "normal", // "slow" | "normal" | "fast"

    // Custom Typography
    fontPreset: "space-inter", // "space-inter" | "plus-jakarta" | "poppins" | "jetbrains-mono" | "system"
    customFontName: "",
    headingScale: "md", // "sm" | "md" | "lg"

    // Contact Information & Social Links
    showContact: true,
    contactEmail: "bystudiokotlin@gmail.com",
    contactPhone: "",
    websiteUrl: "https://by-sachin.github.io/kotlin-studio/",
    githubUrl: "https://github.com/by-sachin",
    linkedinUrl: "https://www.linkedin.com/in/sachin-sharma-5a311a30b",
    instagramUrl: "https://www.instagram.com/studiokotlin?hvrq=MTd6ZTJ3cG5zdjk0eQ%3D%3D",
    customSocialLabel: "",
    customSocialUrl: ""
  };

  const OFFLINE_COLOR_PRESETS = {
    midnight: {
      label: "Midnight Tech",
      bgStyle: "mesh",
      bgColor: "#0b1120",
      bgSecondary: "#172554",
      cardBg: "#111827",
      textColor: "#f8fafc",
      mutedColor: "#94a3b8",
      accentColor: "#3b82f6"
    },
    cleanLight: {
      label: "Minimal Light",
      bgStyle: "gradient",
      bgColor: "#f8fafc",
      bgSecondary: "#e0e7ff",
      cardBg: "#ffffff",
      textColor: "#0f172a",
      mutedColor: "#64748b",
      accentColor: "#2563eb"
    },
    emeraldOps: {
      label: "GIS Emerald",
      bgStyle: "mesh",
      bgColor: "#071612",
      bgSecondary: "#064e3b",
      cardBg: "#0b1f1a",
      textColor: "#ecfdf5",
      mutedColor: "#9ca3af",
      accentColor: "#10b981"
    },
    warmPaper: {
      label: "Warm Studio",
      bgStyle: "solid",
      bgColor: "#faf8f5",
      bgSecondary: "#f3ede2",
      cardBg: "#ffffff",
      textColor: "#1c1917",
      mutedColor: "#78716c",
      accentColor: "#ea580c"
    }
  };

  function mergeOfflineConfig(raw) {
    const merged = { ...DEFAULT_OFFLINE_CONFIG, ...(raw || {}) };
    merged.checkIntervalSec = Math.max(5, Math.min(120, Number(merged.checkIntervalSec) || 10));
    merged.logoSize = Math.max(32, Math.min(96, Number(merged.logoSize) || 52));
    merged.autoRedirect = merged.autoRedirect !== false;
    merged.showContact = merged.showContact !== false;
    return merged;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url, allowMailTel = false) {
    const val = String(url || "").trim();
    if (!val) return "";
    if (allowMailTel && (/^mailto:/i.test(val) || /^tel:/i.test(val))) return val;
    if (/^https?:\/\//i.test(val) || /^data:image\//i.test(val)) return val;
    return "";
  }

  function safeColor(color, fallback) {
    const val = String(color || "").trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(val)) return val;
    if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(\s*,\s*[\d.]+)?\s*\)$/i.test(val)) return val;
    return fallback;
  }

  function isLightColor(hex) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6 && clean.length !== 3) return false;
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.58;
  }

  function getTypographySpec(cfg) {
    const custom = String(cfg.customFontName || "").replace(/[^a-zA-Z0-9\s-]/g, "").trim();
    if (custom) {
      const q = encodeURIComponent(custom).replace(/%20/g, "+");
      return {
        googleCssUrl: `https://fonts.googleapis.com/css2?family=${q}:wght@400;500;600;700&display=swap`,
        displayFont: `'${custom}', system-ui, -apple-system, sans-serif`,
        bodyFont: `'${custom}', system-ui, -apple-system, sans-serif`
      };
    }

    switch (cfg.fontPreset) {
      case "plus-jakarta":
        return {
          googleCssUrl: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
          displayFont: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
          bodyFont: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        };
      case "poppins":
        return {
          googleCssUrl: "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap",
          displayFont: "'Poppins', system-ui, -apple-system, sans-serif",
          bodyFont: "'Poppins', system-ui, -apple-system, sans-serif"
        };
      case "jetbrains-mono":
        return {
          googleCssUrl: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap",
          displayFont: "'JetBrains Mono', ui-monospace, monospace",
          bodyFont: "'Inter', system-ui, -apple-system, sans-serif"
        };
      case "system":
        return {
          googleCssUrl: "",
          displayFont: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          bodyFont: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        };
      case "space-inter":
      default:
        return {
          googleCssUrl: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap",
          displayFont: "'Space Grotesk', system-ui, -apple-system, sans-serif",
          bodyFont: "'Inter', system-ui, -apple-system, sans-serif"
        };
    }
  }

  function getBirdSvgMarkup(className = "brand-bird-svg") {
    return `<svg class="${className}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M43.7 12.6 L11.6 28.5 L22.4 33.2 L22.7 56 C22.7 66.5 28.5 72.8 39 76.2 L73.7 87.4 L61.4 56.6 L88.4 47.7 L53.2 35.1 Z M41.8 22.5 L30.8 27.9 L44.2 32.3 Z M34.8 38 L65.6 48.1 L30.2 59.1 Z M33.8 66.2 L53.8 59.8 L61.8 75.5 Z"/>
    </svg>`;
  }

  function getIllustrationMarkup(cfg) {
    const customImg = safeUrl(cfg.customIllustrationUrl);
    if (cfg.illustration === "custom" && customImg) {
      return `<img class="illustration-custom-img" src="${esc(customImg)}" alt="" />`;
    }

    if (cfg.illustration === "satellite-radar") {
      return `<svg class="illustration-svg" viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="90" cy="70" r="56" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.5" stroke-dasharray="5 5"/>
        <circle cx="90" cy="70" r="38" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.5"/>
        <circle cx="90" cy="70" r="18" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <path d="M90 70 L132 34" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="132" cy="34" r="5" fill="currentColor"/>
        <path class="radar-wave" d="M116 42 C125 50 130 60 130 70" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-opacity="0.75"/>
        <path class="radar-wave radar-wave-2" d="M126 30 C140 42 146 56 146 70" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-opacity="0.4"/>
      </svg>`;
    }

    if (cfg.illustration === "cloud-maintenance") {
      return `<svg class="illustration-svg" viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M52 96 H128 C141 96 150 87 150 75 C150 64 142 56 131 54 C127 38 112 28 94 28 C74 28 58 42 56 61 C43 63 34 72 34 83 C34 91 41 96 52 96 Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="66" y="106" width="48" height="14" rx="7" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.6"/>
        <circle cx="77" cy="113" r="2.5" fill="currentColor"/>
        <circle cx="90" cy="113" r="2.5" fill="currentColor" fill-opacity="0.55"/>
        <circle cx="103" cy="113" r="2.5" fill="currentColor" fill-opacity="0.3"/>
        <path d="M84 62 L90 50 L96 62 M90 50 V76" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }

    if (cfg.illustration === "pulse-orb") {
      return `<svg class="illustration-svg" viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="90" cy="70" r="52" stroke="currentColor" stroke-opacity="0.15" stroke-width="2"/>
        <circle cx="90" cy="70" r="36" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="10 6"/>
        <circle cx="90" cy="70" r="20" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2.5"/>
        <circle cx="90" cy="70" r="7" fill="currentColor"/>
      </svg>`;
    }

    // Default: Studio Kotlin Origami Bird with subtle orbital signal rings
    return `<svg class="illustration-svg" viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="90" cy="70" r="54" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.5" stroke-dasharray="6 6"/>
      <circle cx="90" cy="70" r="40" fill="currentColor" fill-opacity="0.08"/>
      <g transform="translate(52 32) scale(0.76)">
        <path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M43.7 12.6 L11.6 28.5 L22.4 33.2 L22.7 56 C22.7 66.5 28.5 72.8 39 76.2 L73.7 87.4 L61.4 56.6 L88.4 47.7 L53.2 35.1 Z M41.8 22.5 L30.8 27.9 L44.2 32.3 Z M34.8 38 L65.6 48.1 L30.2 59.1 Z M33.8 66.2 L53.8 59.8 L61.8 75.5 Z"/>
      </g>
    </svg>`;
  }

  function buildStandaloneOfflineHtml(rawConfig) {
    const cfg = mergeOfflineConfig(rawConfig);
    const typo = getTypographySpec(cfg);
    const bgColor = safeColor(cfg.bgColor, "#0b1120");
    const bgSecondary = safeColor(cfg.bgSecondary, "#172554");
    const cardBg = safeColor(cfg.cardBg, "#111827");
    const textColor = safeColor(cfg.textColor, "#f8fafc");
    const mutedColor = safeColor(cfg.mutedColor, "#94a3b8");
    const accentColor = safeColor(cfg.accentColor, "#3b82f6");
    const cardIsLight = isLightColor(cardBg);

    const borderColor = cardIsLight ? "rgba(15, 23, 42, 0.1)" : "rgba(255, 255, 255, 0.11)";
    const subtleBg = cardIsLight ? "rgba(15, 23, 42, 0.045)" : "rgba(255, 255, 255, 0.05)";
    const shadow = cardIsLight
      ? "0 24px 60px rgba(15, 23, 42, 0.08)"
      : "0 28px 70px rgba(0, 0, 0, 0.45)";

    let bodyBackground = bgColor;
    if (cfg.bgStyle === "gradient") {
      bodyBackground = `linear-gradient(135deg, ${bgColor} 0%, ${bgSecondary} 100%)`;
    } else if (cfg.bgStyle === "mesh") {
      bodyBackground = `radial-gradient(circle at 18% 20%, ${bgSecondary} 0%, transparent 48%), radial-gradient(circle at 82% 82%, ${accentColor}2b 0%, transparent 46%), ${bgColor}`;
    }

    const headingSizes = {
      sm: "clamp(1.45rem, 2.8vw, 1.9rem)",
      md: "clamp(1.7rem, 3.4vw, 2.3rem)",
      lg: "clamp(2rem, 4vw, 2.7rem)"
    };
    const headingFontSize = headingSizes[cfg.headingScale] || headingSizes.md;

    const animDurations = { slow: "4.8s", normal: "3s", fast: "1.7s" };
    const animDur = animDurations[cfg.animationSpeed] || "3s";
    const animName =
      cfg.animationStyle === "pulse"
        ? "animPulse"
        : cfg.animationStyle === "orbit"
        ? "animOrbit"
        : cfg.animationStyle === "none"
        ? "none"
        : "animFloat";

    const logoRadius =
      cfg.logoShape === "circle" ? "999px" : cfg.logoShape === "square" ? "6px" : "14px";
    const logoUrl = safeUrl(cfg.logoDataUrl);
    const logoMarkup = logoUrl
      ? `<img src="${esc(logoUrl)}" alt="${esc(cfg.brandName)}" class="brand-logo-img" />`
      : getBirdSvgMarkup("brand-logo-svg");

    const contactButtons = [];
    if (cfg.showContact) {
      if (cfg.contactEmail) {
        contactButtons.push(
          `<a class="contact-chip" href="mailto:${esc(cfg.contactEmail)}">✉ ${esc(cfg.contactEmail)}</a>`
        );
      }
      if (cfg.contactPhone) {
        contactButtons.push(
          `<a class="contact-chip" href="tel:${esc(cfg.contactPhone)}">☎ ${esc(cfg.contactPhone)}</a>`
        );
      }
      const web = safeUrl(cfg.websiteUrl);
      if (web) {
        contactButtons.push(
          `<a class="contact-chip" href="${esc(web)}" target="_blank" rel="noopener noreferrer">Website ↗</a>`
        );
      }
      const gh = safeUrl(cfg.githubUrl);
      if (gh) {
        contactButtons.push(
          `<a class="contact-chip" href="${esc(gh)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
        );
      }
      const li = safeUrl(cfg.linkedinUrl);
      if (li) {
        contactButtons.push(
          `<a class="contact-chip" href="${esc(li)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`
        );
      }
      const ig = safeUrl(cfg.instagramUrl);
      if (ig) {
        contactButtons.push(
          `<a class="contact-chip" href="${esc(ig)}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>`
        );
      }
      const customSocial = safeUrl(cfg.customSocialUrl);
      if (customSocial && cfg.customSocialLabel) {
        contactButtons.push(
          `<a class="contact-chip" href="${esc(customSocial)}" target="_blank" rel="noopener noreferrer">${esc(cfg.customSocialLabel)} ↗</a>`
        );
      }
    }

    const safeClientConfig = {
      primaryUrl: safeUrl(cfg.primaryUrl) || DEFAULT_OFFLINE_CONFIG.primaryUrl,
      healthCheckUrl: safeUrl(cfg.healthCheckUrl) || DEFAULT_OFFLINE_CONFIG.healthCheckUrl,
      checkIntervalSec: cfg.checkIntervalSec,
      autoRedirect: cfg.autoRedirect,
      statusNote: cfg.statusNote,
      retryLabel: cfg.retryLabel
    };

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(cfg.brandName)} — Offline &amp; Service Status</title>
  <meta name="robots" content="noindex, nofollow" />
  ${typo.googleCssUrl ? `<link rel="preconnect" href="https://fonts.googleapis.com" />\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n  <link rel="stylesheet" href="${esc(typo.googleCssUrl)}" />` : ""}
  <style>
    :root {
      --bg: ${bgColor};
      --card: ${cardBg};
      --text: ${textColor};
      --muted: ${mutedColor};
      --accent: ${accentColor};
      --border: ${borderColor};
      --subtle: ${subtleBg};
      --font-display: ${typo.displayFont};
      --font-body: ${typo.bodyFont};
    }

    *, *::before, *::after { box-sizing: border-box; }

    html, body {
      margin: 0;
      min-height: 100%;
    }

    body {
      font-family: var(--font-body);
      color: var(--text);
      background: ${bodyBackground};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: clamp(1.25rem, 3vw, 2.5rem);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      position: relative;
      overflow-x: hidden;
    }

    .preview-banner {
      display: none;
      position: fixed;
      top: 1rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 30;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 0.95rem;
      border-radius: 999px;
      background: var(--card);
      border: 1px solid var(--border);
      box-shadow: ${shadow};
      font-size: 0.8rem;
      color: var(--text);
      max-width: calc(100vw - 2rem);
    }

    .preview-banner.visible {
      display: inline-flex;
    }

    .preview-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #f59e0b;
      flex-shrink: 0;
    }

    .offline-shell {
      width: 100%;
      max-width: 680px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: clamp(1.5rem, 4vw, 2.75rem);
      box-shadow: ${shadow};
      position: relative;
      animation: cardEnter 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .brand-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1.75rem;
    }

    .brand-id {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .brand-logo-box {
      width: ${cfg.logoSize}px;
      height: ${cfg.logoSize}px;
      border-radius: ${logoRadius};
      background: var(--subtle);
      border: 1px solid var(--border);
      display: grid;
      place-items: center;
      overflow: hidden;
      flex-shrink: 0;
      color: var(--accent);
      padding: ${logoUrl ? "0" : "9px"};
    }

    .brand-logo-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .brand-logo-svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .brand-title {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 1.05rem;
      letter-spacing: -0.01em;
    }

    .brand-sub {
      font-size: 0.8rem;
      color: var(--muted);
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.35rem 0.78rem;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      background: ${accentColor}1a;
      color: var(--accent);
      border: 1px solid ${accentColor}38;
    }

    .status-pill-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent);
      animation: statusPulse 1.8s ease-in-out infinite;
    }

    .status-pill.online {
      background: rgba(16, 185, 129, 0.16);
      color: #10b981;
      border-color: rgba(16, 185, 129, 0.38);
    }

    .status-pill.online .status-pill-dot {
      background: #10b981;
    }

    .hero-block {
      text-align: center;
    }

    .illustration-wrap {
      width: min(190px, 52vw);
      height: 140px;
      margin: 0 auto 1.25rem;
      display: grid;
      place-items: center;
      color: var(--accent);
      animation: ${animName} ${animDur} ease-in-out infinite;
    }

    .illustration-svg {
      width: 100%;
      height: 100%;
    }

    .illustration-custom-img {
      max-width: 100%;
      max-height: 136px;
      border-radius: 14px;
      object-fit: contain;
    }

    h1 {
      font-family: var(--font-display);
      font-size: ${headingFontSize};
      line-height: 1.15;
      letter-spacing: -0.025em;
      margin: 0 0 0.75rem;
    }

    .lead {
      color: var(--muted);
      font-size: clamp(0.92rem, 1.8vw, 1.02rem);
      max-width: 52ch;
      margin: 0 auto 1.65rem;
    }

    .monitor-panel {
      background: var(--subtle);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 0.95rem 1.1rem;
      margin-bottom: 1.4rem;
      text-align: left;
    }

    .monitor-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      flex-wrap: wrap;
      font-size: 0.84rem;
    }

    .monitor-status {
      font-weight: 500;
      color: var(--text);
    }

    .monitor-countdown {
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      font-size: 0.8rem;
    }

    .progress-track {
      height: 4px;
      border-radius: 999px;
      background: var(--border);
      overflow: hidden;
      margin-top: 0.65rem;
    }

    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--accent);
      border-radius: 999px;
      transition: width 0.35s ease;
    }

    .action-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      padding: 0.72rem 1.35rem;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      border: 1px solid transparent;
      transition: transform 0.16s ease, opacity 0.16s ease, border-color 0.16s ease;
    }

    .btn:hover { transform: translateY(-1px); }
    .btn:active { transform: translateY(0); }

    .btn-primary {
      background: var(--accent);
      color: #ffffff;
    }

    .btn-outline {
      background: transparent;
      color: var(--text);
      border-color: var(--border);
    }

    .btn-outline:hover {
      border-color: var(--accent);
    }

    .contact-footer {
      margin-top: 1.8rem;
      padding-top: 1.35rem;
      border-top: 1px solid var(--border);
      text-align: center;
    }

    .contact-heading {
      font-size: 0.76rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      margin-bottom: 0.75rem;
    }

    .contact-chips {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.5rem;
    }

    .contact-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.42rem 0.78rem;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text);
      background: var(--subtle);
      border: 1px solid var(--border);
      text-decoration: none;
      transition: border-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
    }

    .contact-chip:hover {
      border-color: var(--accent);
      color: var(--accent);
      transform: translateY(-1px);
    }

    @keyframes cardEnter {
      from { opacity: 0; transform: translateY(14px) scale(0.985); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes animFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-9px); }
    }

    @keyframes animPulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.07); opacity: 0.86; }
    }

    @keyframes animOrbit {
      0%, 100% { transform: translateY(0px) rotate(-3deg); }
      50% { transform: translateY(-7px) rotate(4deg); }
    }

    @keyframes statusPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.8); }
    }

    @media (max-width: 540px) {
      .offline-shell { border-radius: 18px; }
      .brand-bar { margin-bottom: 1.25rem; }
      .action-row .btn { width: 100%; }
    }
  </style>
</head>
<body>
  <div class="preview-banner" id="previewBanner">
    <span class="preview-dot"></span>
    <span>Preview Mode — Auto-redirect is paused</span>
  </div>

  <main class="offline-shell" role="main">
    <header class="brand-bar">
      <div class="brand-id">
        <div class="brand-logo-box">${logoMarkup}</div>
        <div>
          <div class="brand-title">${esc(cfg.brandName)}</div>
          ${cfg.brandSub ? `<div class="brand-sub">${esc(cfg.brandSub)}</div>` : ""}
        </div>
      </div>

      <span class="status-pill" id="statusPill">
        <span class="status-pill-dot"></span>
        <span id="statusBadgeText">${esc(cfg.badgeText)}</span>
      </span>
    </header>

    <section class="hero-block">
      <div class="illustration-wrap">${getIllustrationMarkup(cfg)}</div>
      <h1>${esc(cfg.heading)}</h1>
      <p class="lead">${esc(cfg.description)}</p>

      <div class="monitor-panel">
        <div class="monitor-top">
          <span class="monitor-status" id="monitorStatus">${esc(cfg.statusNote)}...</span>
          <span class="monitor-countdown" id="monitorCountdown">Next check in ${cfg.checkIntervalSec}s</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" id="progressFill"></div>
        </div>
      </div>

      <div class="action-row">
        <button class="btn btn-primary" id="retryBtn" type="button">${esc(cfg.retryLabel)}</button>
        <a class="btn btn-outline" id="openPrimaryBtn" href="${esc(safeClientConfig.primaryUrl)}">Open Main Website ↗</a>
      </div>
    </section>

    ${
      contactButtons.length
        ? `<footer class="contact-footer">
      <div class="contact-heading">Need Immediate Assistance?</div>
      <div class="contact-chips">${contactButtons.join("")}</div>
    </footer>`
        : ""
    }
  </main>

  <script>
    (() => {
      const CONFIG = ${JSON.stringify(safeClientConfig)};
      const params = new URLSearchParams(window.location.search);
      const isPreview = params.get("preview") === "1";

      const statusEl = document.getElementById("monitorStatus");
      const countdownEl = document.getElementById("monitorCountdown");
      const progressEl = document.getElementById("progressFill");
      const statusPill = document.getElementById("statusPill");
      const statusBadgeText = document.getElementById("statusBadgeText");
      const retryBtn = document.getElementById("retryBtn");
      const openPrimaryBtn = document.getElementById("openPrimaryBtn");

      // Safely validate return URL so only same-origin primary website URLs are accepted
      function resolveReturnUrl() {
        const rawReturn = params.get("return");
        if (rawReturn) {
          try {
            const parsedReturn = new URL(rawReturn, window.location.href);
            const parsedPrimary = new URL(CONFIG.primaryUrl);
            if (parsedReturn.origin === parsedPrimary.origin && /^https?:$/i.test(parsedReturn.protocol)) {
              return parsedReturn.href;
            }
          } catch {}
        }
        return CONFIG.primaryUrl;
      }

      const targetUrl = resolveReturnUrl();
      if (openPrimaryBtn) openPrimaryBtn.href = targetUrl;

      if (isPreview) {
        document.getElementById("previewBanner").classList.add("visible");
        statusEl.textContent = "Preview mode active — live availability monitor paused";
        countdownEl.textContent = "Auto-redirect ready";
        progressEl.style.width = "45%";
        retryBtn.addEventListener("click", () => {
          statusEl.textContent = "Simulated check complete — website would redirect automatically when online.";
          progressEl.style.width = "100%";
          setTimeout(() => { progressEl.style.width = "45%"; }, 1400);
        });
        return;
      }

      let secondsLeft = CONFIG.checkIntervalSec;
      let checking = false;
      let redirecting = false;

      async function checkAvailability() {
        if (checking || redirecting) return;
        checking = true;
        statusEl.textContent = "Checking website availability...";
        progressEl.style.width = "65%";

        if (navigator.onLine === false) {
          checking = false;
          statusEl.textContent = "Your internet connection appears offline.";
          progressEl.style.width = "15%";
          secondsLeft = CONFIG.checkIntervalSec;
          return;
        }

        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;

        try {
          const sep = CONFIG.healthCheckUrl.includes("?") ? "&" : "?";
          const res = await fetch(CONFIG.healthCheckUrl + sep + "health=" + Date.now(), {
            method: "GET",
            mode: "cors",
            cache: "no-store",
            signal: ctrl ? ctrl.signal : undefined
          });
          if (timer) clearTimeout(timer);

          if (res.ok) {
            redirecting = true;
            statusPill.classList.add("online");
            statusBadgeText.textContent = "BACK ONLINE";
            statusEl.textContent = "Website is back online! Redirecting you now...";
            countdownEl.textContent = "Connected";
            progressEl.style.width = "100%";
            setTimeout(() => {
              window.location.replace(targetUrl);
            }, 900);
            return;
          }
          statusEl.textContent = "Primary host returned HTTP " + res.status + ". Retrying shortly...";
        } catch {
          if (timer) clearTimeout(timer);
          statusEl.textContent = CONFIG.statusNote + " (currently unreachable)...";
        } finally {
          checking = false;
          if (!redirecting) {
            progressEl.style.width = "22%";
            secondsLeft = CONFIG.checkIntervalSec;
          }
        }
      }

      retryBtn.addEventListener("click", checkAvailability);
      window.addEventListener("online", () => {
        statusEl.textContent = "Connection restored — verifying website...";
        checkAvailability();
      });

      if (CONFIG.autoRedirect) {
        setInterval(() => {
          if (checking || redirecting) return;
          secondsLeft -= 1;
          if (secondsLeft <= 0) {
            countdownEl.textContent = "Checking now...";
            checkAvailability();
          } else {
            countdownEl.textContent = "Next check in " + secondsLeft + "s";
          }
        }, 1000);
      } else {
        countdownEl.textContent = "Auto-redirect disabled";
      }

      checkAvailability();
    })();
  </script>
</body>
</html>
`;
  }

  function buildCloudflareWorkerScript(fallbackUrl) {
    const safeFallback =
      safeUrl(fallbackUrl) || "https://your-independent-fallback.pages.dev";
    return `// Cloudflare Worker — Independent Origin Failover
// Deploy on Cloudflare Workers in front of your custom domain.
// Whenever the primary origin server returns 5xx or fails to respond,
// this Worker serves your independently hosted fallback page.

const FALLBACK_PAGE_URL = "${safeFallback}";

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return fetch(request);
    }

    const accept = request.headers.get("Accept") || "";
    const isHtmlNav = accept.includes("text/html");

    try {
      const originResponse = await fetch(request, {
        cf: { cacheTtl: 0 }
      });

      if (originResponse.status >= 500 && isHtmlNav) {
        return serveFallback(request);
      }
      return originResponse;
    } catch (_err) {
      if (isHtmlNav) {
        return serveFallback(request);
      }
      return new Response("Service Unavailable", { status: 503 });
    }
  }
};

async function serveFallback(request) {
  const url = new URL(FALLBACK_PAGE_URL);
  url.searchParams.set("return", request.url);
  try {
    const fallbackRes = await fetch(url.toString(), { method: "GET" });
    const html = await fallbackRes.text();
    return new Response(html, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Retry-After": "15"
      }
    });
  } catch (_e) {
    return new Response("<h1>Temporarily Unavailable</h1><p>Please retry shortly.</p>", {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": "15" }
    });
  }
}
`;
  }

  global.OfflinePageBuilder = {
    DEFAULT_OFFLINE_CONFIG,
    OFFLINE_COLOR_PRESETS,
    mergeOfflineConfig,
    buildStandaloneOfflineHtml,
    buildCloudflareWorkerScript
  };
})(typeof window !== "undefined" ? window : globalThis);
