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

  // ---------- SHA-256 Hashing for Local Admin Passcode ----------
  async function sha256(text) {
    if (window.crypto && window.crypto.subtle) {
      const msgBuffer = new TextEncoder().encode(text);
      const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    // Fallback simple hash if crypto.subtle unavailable in insecure context
    let h = 0;
    for (let i = 0; i < text.length; i++) {
      h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
    }
    return "fallback_" + h.toString(16);
  }

  function hasLocalAdminAccount() {
    return Boolean(localStorage.getItem(AUTH_CREDS_KEY));
  }

  async function registerLocalAdmin(username, password) {
    const cleanUser = (username || "").trim();
    if (!cleanUser || !password || password.length < 4) {
      throw new Error("Enter a username and a password (at least 4 characters).");
    }
    const passwordHash = await sha256(cleanUser + "::" + password);
    localStorage.setItem(AUTH_CREDS_KEY, JSON.stringify({ username: cleanUser, passwordHash }));
    setSession({ mode: "local", username: cleanUser });
    return { mode: "local", username: cleanUser };
  }

  async function loginLocalAdmin(username, password) {
    const raw = localStorage.getItem(AUTH_CREDS_KEY);
    if (!raw) {
      throw new Error("No local admin account configured on this browser yet.");
    }
    const creds = JSON.parse(raw);
    const cleanUser = (username || "").trim();
    const attemptHash = await sha256(cleanUser + "::" + password);
    if (cleanUser.toLowerCase() !== creds.username.toLowerCase() || attemptHash !== creds.passwordHash) {
      throw new Error("Invalid username or password.");
    }
    setSession({ mode: "local", username: creds.username });
    return { mode: "local", username: creds.username };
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

    // Save cleaned relative-URL data locally too
    await saveLocalPortfolioData(payload);
    return payload;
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
    resetLocalAdminAccount,
    loginWithGitHub,
    publishToGitHub,
    getSession,
    logout,
    getSavedGitHubConfig,
    saveGitHubConfig,
    compressImageFile
  };
})();
