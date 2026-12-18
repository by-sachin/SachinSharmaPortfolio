/* ============================================================
   Storage, Local Auth, Image Compression & GitHub Live Sync
   ============================================================ */

const PortfolioStorage = (() => {
  const DB_NAME = "SachinPortfolioDB";
  const DB_VERSION = 1;
  const STORE_NAME = "portfolioStore";
  const DATA_KEY = "portfolioData";

  const AUTH_CREDS_KEY = "sp_local_auth_creds";
  const AUTH_SESSION_KEY = "sp_auth_session";
  const GH_CONFIG_KEY = "sp_github_config";

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB not supported"));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(key) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const raw = localStorage.getItem("sp_fallback_" + key);
      return raw ? JSON.parse(raw) : null;
    }
  }

  async function idbSet(key, value) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const req = tx.objectStore(STORE_NAME).put(value, key);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      localStorage.setItem("sp_fallback_" + key, JSON.stringify(value));
    }
  }

  async function idbDelete(key) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const req = tx.objectStore(STORE_NAME).delete(key);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      localStorage.removeItem("sp_fallback_" + key);
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  async function loadPortfolioData() {
    // 1. Check if there are local unpublished/saved overrides in IndexedDB
    const localOverride = await idbGet(DATA_KEY);
    if (localOverride && localOverride.profile) {
      return { data: localOverride, source: "local" };
    }

    // 2. Otherwise fetch live data/portfolio.json from GitHub Pages / HTTP server
    try {
      const res = await fetch("./data/portfolio.json?v=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        const remote = await res.json();
        return { data: remote, source: "remote" };
      }
    } catch {
      // Likely opened via file://; fall through to embedded default data
    }

    // 3. Embedded fallback
    return { data: clone(window.DEFAULT_PORTFOLIO_DATA), source: "default" };
  }

  async function saveLocalPortfolioData(data) {
    await idbSet(DATA_KEY, data);
  }

  async function resetLocalPortfolioData() {
    await idbDelete(DATA_KEY);
    try {
      const res = await fetch("./data/portfolio.json?v=" + Date.now(), { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // ignore
    }
    return clone(window.DEFAULT_PORTFOLIO_DATA);
  }

  // ---------- SHA-256 Hashing & Built-in Admin Auth ----------
  const DEFAULT_ADMIN_USER = "Sachin";
  const DEFAULT_ADMIN_HASH = "c6076e7ba97b655897d1d247eea57eb2b59f4f4ed8e0078cb40dd0260edec860";

  function sha256Fallback(ascii) {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const maxWord = 0x100000000;
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;

    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  async function sha256(text) {
    if (window.crypto && window.crypto.subtle) {
      const msgBuffer = new TextEncoder().encode(text);
      const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    const utf8 = unescape(encodeURIComponent(text));
    return sha256Fallback(utf8);
  }

  function hasLocalAdminAccount() {
    return true;
  }

  async function registerLocalAdmin(username, password) {
    const cleanUser = (username || "").trim();
    if (!cleanUser || !password || password.length < 4) {
      throw new Error("Enter a username and a password (at least 4 characters).");
    }
    const passwordHash = await sha256(cleanUser.toLowerCase() + "::" + password);
    localStorage.setItem(AUTH_CREDS_KEY, JSON.stringify({ username: cleanUser, passwordHash }));
    setSession({ mode: "local", username: cleanUser });
    return { mode: "local", username: cleanUser };
  }

  async function loginLocalAdmin(username, password, rememberMe = false) {
    const cleanUser = (username || "").trim();
    if (!cleanUser || !password) {
      throw new Error("Please enter both username and password.");
    }

    const attemptHashNormalized = await sha256(cleanUser.toLowerCase() + "::" + password);
    if (cleanUser.toLowerCase() === DEFAULT_ADMIN_USER.toLowerCase() && attemptHashNormalized === DEFAULT_ADMIN_HASH) {
      const session = { mode: "local", username: DEFAULT_ADMIN_USER };
      setSession(session, Boolean(rememberMe));
      return session;
    }

    const raw = localStorage.getItem(AUTH_CREDS_KEY);
    if (raw) {
      const creds = JSON.parse(raw);
      const attemptHashExact = await sha256(cleanUser + "::" + password);
      if (
        cleanUser.toLowerCase() === creds.username.toLowerCase() &&
        (attemptHashNormalized === creds.passwordHash || attemptHashExact === creds.passwordHash)
      ) {
        const session = { mode: "local", username: creds.username };
        setSession(session, Boolean(rememberMe));
        return session;
      }
    }

    throw new Error("Invalid username or password.");
  }

  async function verifySiteCredentials(username, password) {
    const cleanUser = (username || "").trim();
    if (!cleanUser || !password) {
      throw new Error("Please enter both username and password.");
    }

    const attemptHashNormalized = await sha256(cleanUser.toLowerCase() + "::" + password);
    if (cleanUser.toLowerCase() === DEFAULT_ADMIN_USER.toLowerCase() && attemptHashNormalized === DEFAULT_ADMIN_HASH) {
      return true;
    }

    const raw = localStorage.getItem(AUTH_CREDS_KEY);
    if (raw) {
      const creds = JSON.parse(raw);
      const attemptHashExact = await sha256(cleanUser + "::" + password);
      if (
        cleanUser.toLowerCase() === creds.username.toLowerCase() &&
        (attemptHashNormalized === creds.passwordHash || attemptHashExact === creds.passwordHash)
      ) {
        return true;
      }
    }

    throw new Error("Incorrect username or password.");
  }

  function resetLocalAdminAccount() {
    localStorage.removeItem(AUTH_CREDS_KEY);
    logout();
  }

  // ---------- Session Management ----------
  function setSession(sessionObj, persistAcrossRestarts = false) {
    const payload = JSON.stringify(sessionObj);
    sessionStorage.setItem(AUTH_SESSION_KEY, payload);
    if (persistAcrossRestarts) {
      localStorage.setItem(AUTH_SESSION_KEY, payload);
    } else {
      localStorage.removeItem(AUTH_SESSION_KEY);
    }
  }

  function getSession() {
    const s = sessionStorage.getItem(AUTH_SESSION_KEY) || localStorage.getItem(AUTH_SESSION_KEY);
    if (!s) return null;
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }

  function logout() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(AUTH_SESSION_KEY);
  }

  // ---------- GitHub Config & Live Contents API ----------
  function saveGitHubConfig(cfg) {
    const safeCfg = {
      owner: cfg.owner,
      repo: cfg.repo,
      branch: cfg.branch || "main",
      basePath: cfg.basePath ?? "docs"
    };
    localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(safeCfg));
  }

  function getSavedGitHubConfig() {
    const raw = localStorage.getItem(GH_CONFIG_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // ignore
      }
    }
    // Auto-guess owner/repo if hosted on *.github.io/<repo>/
    const host = window.location.hostname || "";
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    let guessedOwner = "";
    let guessedRepo = "";
    if (host.endsWith(".github.io")) {
      guessedOwner = host.replace(".github.io", "");
      guessedRepo = pathParts[0] || `${guessedOwner}.github.io`;
    }
    return {
      owner: guessedOwner || "by-sachin",
      repo: guessedRepo || "SachinSharmaPortfolio",
      branch: "main",
      basePath: "docs"
    };
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  async function ghRequest(path, token, options = {}) {
    const res = await fetch(`https://api.github.com${path}`, {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.headers || {})
      }
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = { message: text };
    }
    if (!res.ok) {
      const msg = (json && json.message) || `GitHub API error (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  async function loginWithGitHub({ owner, repo, branch, basePath, token, rememberToken }) {
    const cleanOwner = (owner || "").trim();
    const cleanRepo = (repo || "").trim();
    const cleanBranch = (branch || "main").trim();
    const cleanToken = (token || "").trim();
    if (!cleanOwner || !cleanRepo || !cleanToken) {
      throw new Error("Please enter GitHub Username, Repository Name, and Personal Access Token.");
    }

    const user = await ghRequest("/user", cleanToken);
    const repoInfo = await ghRequest(`/repos/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}`, cleanToken);
    if (repoInfo.permissions && !repoInfo.permissions.push) {
      throw new Error("Your token does not have write (push) permission to this repository.");
    }

    // Auto-detect basePath ("docs" vs "")
    let resolvedBasePath = (basePath ?? "docs").replace(/^\/+|\/+$/g, "");
    const candidates = resolvedBasePath ? [resolvedBasePath, ""] : ["", "docs"];
    for (const candidate of candidates) {
      const prefix = candidate ? candidate + "/" : "";
      try {
        await ghRequest(
          `/repos/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}/contents/${prefix}data/portfolio.json?ref=${encodeURIComponent(cleanBranch)}`,
          cleanToken
        );
        resolvedBasePath = candidate;
        break;
      } catch {
        // try next
      }
    }

    saveGitHubConfig({
      owner: cleanOwner,
      repo: cleanRepo,
      branch: cleanBranch,
      basePath: resolvedBasePath
    });

    const session = {
      mode: "github",
      username: user.login || cleanOwner,
      avatarUrl: user.avatar_url || "",
      owner: cleanOwner,
      repo: cleanRepo,
      branch: cleanBranch,
      basePath: resolvedBasePath,
      token: cleanToken
    };
    setSession(session, Boolean(rememberToken));
    return session;
  }

  async function getFileSha(owner, repo, branch, filePath, token) {
    try {
      const res = await ghRequest(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}?ref=${encodeURIComponent(branch)}`,
        token
      );
      return res.sha || null;
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  }

  async function putGitHubFile({ owner, repo, branch, filePath, base64Content, message, token }) {
    const sha = await getFileSha(owner, repo, branch, filePath, token);
    const body = {
      message,
      content: base64Content,
      branch
    };
    if (sha) body.sha = sha;
    return ghRequest(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${filePath}`,
      token,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    );
  }

  function extractBase64FromDataUrl(dataUrl) {
    const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl || "");
    if (!match) return null;
    let ext = match[1].toLowerCase();
    if (ext === "jpeg") ext = "jpg";
    return { ext, base64: match[2] };
  }

  async function publishToGitHub(data, commitMessage = "Update portfolio content via Admin Studio") {
    const session = getSession();
    if (!session || session.mode !== "github" || !session.token) {
      throw new Error("Not signed in with GitHub Live Sync.");
    }

    const { owner, repo, branch, basePath, token } = session;
    const prefix = basePath ? basePath + "/" : "";
    const payload = clone(data);

    // Upload any embedded base64 images to uploads/ folder in the repo so portfolio.json stays light and fast
    const imageCollections = [
      { key: "projects", folder: "projects" },
      { key: "certificates", folder: "certificates" },
      { key: "gallery", folder: "gallery" },
      { key: "achievements", folder: "achievements" }
    ];

    for (const col of imageCollections) {
      const items = payload[col.key] || [];
      for (const item of items) {
        if (item.image && item.image.startsWith("data:image/")) {
          const parsed = extractBase64FromDataUrl(item.image);
          if (parsed) {
            const safeId = (item.id || Date.now().toString()).replace(/[^a-zA-Z0-9_-]/g, "");
            const fileName = `${col.folder}-${safeId}-${Date.now().toString(36)}.${parsed.ext}`;
            const repoImgPath = `${prefix}uploads/${fileName}`;
            await putGitHubFile({
              owner,
              repo,
              branch,
              filePath: repoImgPath,
              base64Content: parsed.base64,
              message: `Upload image ${fileName}`,
              token
            });
            item.image = `./uploads/${fileName}`;
          }
        }
      }
    }

    const jsonString = JSON.stringify(payload, null, 2);
    await putGitHubFile({
      owner,
      repo,
      branch,
      filePath: `${prefix}data/portfolio.json`,
      base64Content: utf8ToBase64(jsonString),
      message: commitMessage,
      token
    });

    // Also keep Service Worker offline.html and independent offline-fallback/ synced
    if (window.OfflinePageBuilder && payload.offlinePage) {
      const mergedCfg = window.OfflinePageBuilder.mergeOfflineConfig(payload.offlinePage);
      const standaloneHtml = window.OfflinePageBuilder.buildStandaloneOfflineHtml(mergedCfg);
      const htmlBase64 = utf8ToBase64(standaloneHtml);
      const cfgBase64 = utf8ToBase64(JSON.stringify(mergedCfg, null, 2));

      await putGitHubFile({
        owner,
        repo,
        branch,
        filePath: `${prefix}offline.html`,
        base64Content: htmlBase64,
        message: "Sync custom offline fallback page",
        token
      });

      await putGitHubFile({
        owner,
        repo,
        branch,
        filePath: "offline-fallback/index.html",
        base64Content: htmlBase64,
        message: "Sync standalone independent offline fallback page",
        token
      });

      await putGitHubFile({
        owner,
        repo,
        branch,
        filePath: "offline-fallback/offline-config.json",
        base64Content: cfgBase64,
        message: "Sync offline fallback config JSON",
        token
      });
    }

    // Save cleaned relative-URL data locally too
    await saveLocalPortfolioData(payload);
    syncOfflineHtmlToServiceWorker(payload.offlinePage);
    return payload;
  }

  function syncOfflineHtmlToServiceWorker(offlinePageCfg) {
    if (!window.OfflinePageBuilder || !offlinePageCfg) return;
    try {
      const html = window.OfflinePageBuilder.buildStandaloneOfflineHtml(offlinePageCfg);
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: "UPDATE_OFFLINE_HTML", html });
      } else if ("caches" in window) {
        caches.open("sachin-portfolio-offline-v1").then((cache) =>
          cache.put(
            new Request("./offline.html"),
            new Response(html, {
              status: 200,
              headers: { "Content-Type": "text/html; charset=utf-8" }
            })
          )
        );
      }
    } catch {
      // Ignore cache update errors
    }
  }

  // ---------- Client-side Image Compression ----------
  function compressImageFile(file, maxWidth = 1400, quality = 0.84) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file (PNG, JPG, WEBP)."));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(dataUrl);
        };
        img.onerror = () => reject(new Error("Could not decode the selected image."));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.readAsDataURL(file);
    });
  }

  return {
    loadPortfolioData,
    saveLocalPortfolioData,
    resetLocalPortfolioData,
    hasLocalAdminAccount,
    registerLocalAdmin,
    loginLocalAdmin,
    verifySiteCredentials,
    resetLocalAdminAccount,
    loginWithGitHub,
    publishToGitHub,
    syncOfflineHtmlToServiceWorker,
    getSession,
    logout,
    getSavedGitHubConfig,
    saveGitHubConfig,
    compressImageFile
  };
})();
