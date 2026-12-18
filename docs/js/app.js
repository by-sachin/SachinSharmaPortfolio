/* ============================================================
   Sachin Sharma Portfolio — Main Application & Admin Studio
   ============================================================ */

(() => {
  const state = {
    data: null,
    session: null,
    activeProjectFilter: "All",
    activeGalleryFilter: "All",
    activeStudioTab: "projects",
    editingId: null,
    pendingImageDataUrl: null,
    hasUnpublishedChanges: false
  };

  // ---------- Helpers ----------
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function toast(message, isError = false) {
    const container = $("toastContainer");
    const el = document.createElement("div");
    el.className = "toast" + (isError ? " error" : "");
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 4200);
  }

  function openModal(id) {
    $(id).classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    $(id).classList.add("hidden");
    const anyOpen = Array.from(document.querySelectorAll(".modal-backdrop")).some(
      (m) => !m.classList.contains("hidden")
    );
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  // ---------- Theme Toggle ----------
  function initTheme() {
    const saved = localStorage.getItem("sp_theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    const applyThemeIcon = (theme) => {
      const icon = theme === "dark" ? "☀" : "☾";
      if ($("themeIcon")) $("themeIcon").textContent = icon;
      if ($("lockThemeIcon")) $("lockThemeIcon").textContent = icon;
    };
    applyThemeIcon(saved);

    const toggleTheme = () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("sp_theme", next);
      applyThemeIcon(next);
    };

    if ($("themeToggle")) $("themeToggle").addEventListener("click", toggleTheme);
    if ($("lockThemeToggle")) $("lockThemeToggle").addEventListener("click", toggleTheme);
  }

  // ---------- Live Studio Kotlin Bird Companion ----------
  function initTechCompanion() {
    const pet = $("techCompanion");
    const toggleBtn = $("petToggle");
    if (!pet) return;

    let enabled = localStorage.getItem("sp_pet_enabled") !== "false";
    let mouseX = window.innerWidth - 96;
    let mouseY = window.innerHeight - 96;
    let petX = mouseX;
    let petY = mouseY;
    let rafId = null;

    function applyVisibility() {
      pet.classList.toggle("hidden-pet", !enabled);
      if (toggleBtn) {
        toggleBtn.style.opacity = enabled ? "1" : "0.45";
        toggleBtn.title = enabled ? "Hide cursor bird companion" : "Show cursor bird companion";
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        enabled = !enabled;
        localStorage.setItem("sp_pet_enabled", String(enabled));
        applyVisibility();
      });
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        const hovered = e.target && e.target.closest && e.target.closest("a, button, .item-card, .gallery-card");
        pet.classList.toggle("is-perked", Boolean(hovered));
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerdown",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!enabled) return;
        pet.classList.add("is-hopping");
        setTimeout(() => pet.classList.remove("is-hopping"), 220);
      },
      { passive: true }
    );

    function tick(now) {
      if (enabled) {
        const targetX = Math.min(window.innerWidth - 60, Math.max(12, mouseX + 24));
        const targetY = Math.min(window.innerHeight - 60, Math.max(12, mouseY + 24));

        const dx = targetX - petX;
        const dy = targetY - petY;
        petX += dx * 0.12;
        petY += dy * 0.12;

        const speed = Math.hypot(dx, dy);
        pet.classList.toggle("is-moving", speed > 2.2);

        const idleBob = speed < 1.5 ? Math.sin(now * 0.004) * 3 : 0;
        const tilt = Math.max(-18, Math.min(18, dx * 0.18));

        pet.style.transform = `translate3d(${petX.toFixed(1)}px, ${(petY + idleBob).toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    }

    applyVisibility();
    rafId = requestAnimationFrame(tick);
    window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId));
  }

  // ---------- Render Public Portfolio ----------
  function renderAll() {
    if (!state.data) return;
    renderProfile();
    renderEducationAndSkills();
    renderExperience();
    renderProjects();
    renderCertificates();
    renderAchievements();
    renderGallery();
    renderContact();
    updateAdminUI();
  }

  function renderProfile() {
    const p = state.data.profile;
    $("navName").textContent = p.name || "Sachin Sharma";
    $("heroName").textContent = p.name || "Sachin Sharma";
    $("heroHeadline").textContent = p.headline || "";
    $("heroTagline").textContent = p.tagline || "";
    $("heroRoleBadge").textContent = p.currentRole || "Management Trainee at OYU Green";
    $("heroCardRole").textContent = p.currentRole || "Management Trainee at OYU Green";
    $("heroLocation").textContent = p.location || "";
    $("heroJoining").textContent = p.joiningDate || "";
    $("aboutSummary").textContent = p.summary || "";
    if (!p.website) {
      p.website = "https://by-sachin.github.io/kotlin-studio/";
    }
    const websiteRow = $("aboutWebsiteRow");
    const websiteLink = $("aboutWebsiteLink");
    if (websiteRow && websiteLink) {
      if (p.website) {
        websiteLink.href = p.website;
        websiteLink.textContent = p.website.replace(/^https?:\/\//, "").replace(/\/$/, "") + " ↗";
        websiteRow.classList.remove("hidden");
      } else {
        websiteRow.classList.add("hidden");
      }
    }
    $("footerName").textContent = p.name || "Sachin Sharma";
    $("footerYear").textContent = new Date().getFullYear();

    $("statProjects").textContent = (state.data.projects || []).length;
    $("statCertificates").textContent = (state.data.certificates || []).length;
    $("statAchievements").textContent = (state.data.achievements || []).length;
    $("statGallery").textContent = (state.data.gallery || []).length;
  }

  function renderEducationAndSkills() {
    const eduEl = $("educationList");
    eduEl.innerHTML = (state.data.education || [])
      .map(
        (e) => `
        <div class="timeline-item">
          <h5>${escapeHtml(e.degree)}</h5>
          <p>${escapeHtml(e.institution)} · ${escapeHtml(e.period)}</p>
        </div>`
      )
      .join("");

    const skillsEl = $("skillsList");
    skillsEl.innerHTML = (state.data.skills || [])
      .map(
        (group) => `
        <div class="skill-group">
          <h4>${escapeHtml(group.category)}</h4>
          <div class="tag-cloud">
            ${(group.items || []).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("")}
          </div>
        </div>`
      )
      .join("");
  }

  function renderExperience() {
    const expEl = $("experienceList");
    expEl.innerHTML = (state.data.experience || [])
      .map(
        (exp) => `
        <article class="exp-card">
          <div class="exp-header">
            <div>
              <h3>${escapeHtml(exp.role)} — ${escapeHtml(exp.company)}</h3>
              <p class="section-sub">${escapeHtml(exp.overview)}</p>
            </div>
            <div class="exp-meta">
              <span class="badge badge-accent">${escapeHtml(exp.period)}</span>
              <div style="margin-top:0.35rem">${escapeHtml(exp.location)}</div>
            </div>
          </div>
          <div class="exp-pillars">
            ${(exp.pillars || [])
              .map(
                (pil) => `
                <div class="pillar-box">
                  <h4>${escapeHtml(pil.title)}</h4>
                  <ul>
                    ${(pil.items || []).map((li) => `<li>${escapeHtml(li)}</li>`).join("")}
                  </ul>
                </div>`
              )
              .join("")}
          </div>
        </article>`
      )
      .join("");
  }

  function renderProjects() {
    const projects = state.data.projects || [];
    const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category || "Other")))];
    if (!categories.includes(state.activeProjectFilter)) {
      state.activeProjectFilter = "All";
    }

    $("projectFilters").innerHTML = categories
      .map(
        (cat) => `
        <button class="filter-pill ${cat === state.activeProjectFilter ? "active" : ""}" data-proj-filter="${escapeHtml(cat)}" type="button">
          ${escapeHtml(cat)}
        </button>`
      )
      .join("");

    const filtered =
      state.activeProjectFilter === "All"
        ? projects
        : projects.filter((p) => (p.category || "Other") === state.activeProjectFilter);

    const isAdmin = Boolean(state.session);
    const grid = $("projectsGrid");
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card"><p class="card-desc">No projects found in this category.</p></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (p) => `
        <article class="item-card">
          ${
            p.image
              ? `<div class="card-media" data-view-project="${escapeHtml(p.id)}">
                   <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />
                 </div>`
              : ""
          }
          <div class="card-body">
            <div class="card-top-meta">
              <span class="badge badge-accent">${escapeHtml(p.category || "Project")}</span>
              <span class="card-date">${escapeHtml(p.date || "")}</span>
            </div>
            <h3>${escapeHtml(p.title)}</h3>
            <div class="card-role">${escapeHtml(p.role || "")}</div>
            <p class="card-desc">${escapeHtml(p.summary || "")}</p>
            <div class="tag-cloud" style="margin-bottom:0.9rem">
              ${(p.tags || []).slice(0, 4).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
            </div>
            <div class="card-footer-actions">
              <button class="btn btn-sm btn-outline" data-view-project="${escapeHtml(p.id)}" type="button">View Details</button>
              ${
                isAdmin
                  ? `<div class="admin-card-controls">
                      <button class="btn btn-sm btn-ghost" data-edit-item="projects:${escapeHtml(p.id)}" type="button">Edit</button>
                      <button class="btn btn-sm btn-danger" data-delete-item="projects:${escapeHtml(p.id)}" type="button">Delete</button>
                     </div>`
                  : ""
              }
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function renderCertificates() {
    const certs = state.data.certificates || [];
    const isAdmin = Boolean(state.session);
    const grid = $("certificatesGrid");

    if (certs.length === 0) {
      grid.innerHTML = `<div class="surface-card"><p class="card-desc">No certificates added yet.</p></div>`;
      return;
    }

    grid.innerHTML = certs
      .map(
        (c) => `
        <article class="item-card">
          ${
            c.image
              ? `<div class="card-media" data-lightbox="cert:${escapeHtml(c.id)}">
                   <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.title)}" loading="lazy" />
                 </div>`
              : ""
          }
          <div class="card-body">
            <div class="card-top-meta">
              <span class="badge badge-accent">${escapeHtml(c.issuer || "Training")}</span>
              <span class="card-date">${escapeHtml(c.date || "")}</span>
            </div>
            <h3>${escapeHtml(c.title)}</h3>
            ${c.credentialId ? `<div class="card-date" style="margin-bottom:0.4rem">Credential ID: ${escapeHtml(c.credentialId)}</div>` : ""}
            <p class="card-desc">${escapeHtml(c.description || "")}</p>
            <div class="card-footer-actions">
              ${
                c.verifyUrl
                  ? `<a class="btn btn-sm btn-outline" href="${escapeHtml(c.verifyUrl)}" target="_blank" rel="noopener noreferrer">Verify ↗</a>`
                  : c.image
                  ? `<button class="btn btn-sm btn-outline" data-lightbox="cert:${escapeHtml(c.id)}" type="button">View Certificate</button>`
                  : `<span class="card-date">Verified Program</span>`
              }
              ${
                isAdmin
                  ? `<div class="admin-card-controls">
                      <button class="btn btn-sm btn-ghost" data-edit-item="certificates:${escapeHtml(c.id)}" type="button">Edit</button>
                      <button class="btn btn-sm btn-danger" data-delete-item="certificates:${escapeHtml(c.id)}" type="button">Delete</button>
                     </div>`
                  : ""
              }
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function renderAchievements() {
    const list = state.data.achievements || [];
    const isAdmin = Boolean(state.session);
    const grid = $("achievementsGrid");

    if (list.length === 0) {
      grid.innerHTML = `<div class="surface-card"><p class="card-desc">No achievements added yet.</p></div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (a) => `
        <article class="item-card">
          ${
            a.image
              ? `<div class="card-media" data-lightbox="ach:${escapeHtml(a.id)}">
                   <img src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}" loading="lazy" />
                 </div>`
              : ""
          }
          <div class="card-body">
            <div class="card-top-meta">
              <span class="badge badge-accent">${escapeHtml(a.category || "Achievement")}</span>
              <span class="card-date">${escapeHtml(a.date || "")}</span>
            </div>
            <h3>${escapeHtml(a.title)}</h3>
            <div class="card-role">${escapeHtml(a.organization || "")}</div>
            <p class="card-desc">${escapeHtml(a.description || "")}</p>
            ${
              isAdmin
                ? `<div class="card-footer-actions">
                    <span></span>
                    <div class="admin-card-controls">
                      <button class="btn btn-sm btn-ghost" data-edit-item="achievements:${escapeHtml(a.id)}" type="button">Edit</button>
                      <button class="btn btn-sm btn-danger" data-delete-item="achievements:${escapeHtml(a.id)}" type="button">Delete</button>
                    </div>
                   </div>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
  }

  function renderGallery() {
    const items = state.data.gallery || [];
    const categories = ["All", ...Array.from(new Set(items.map((g) => g.category || "General")))];
    if (!categories.includes(state.activeGalleryFilter)) {
      state.activeGalleryFilter = "All";
    }

    $("galleryFilters").innerHTML = categories
      .map(
        (cat) => `
        <button class="filter-pill ${cat === state.activeGalleryFilter ? "active" : ""}" data-gal-filter="${escapeHtml(cat)}" type="button">
          ${escapeHtml(cat)}
        </button>`
      )
      .join("");

    const filtered =
      state.activeGalleryFilter === "All"
        ? items
        : items.filter((g) => (g.category || "General") === state.activeGalleryFilter);

    const isAdmin = Boolean(state.session);
    const grid = $("galleryGrid");
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card"><p class="card-desc">No photos in this category yet.</p></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (g) => `
        <article class="gallery-card">
          <div class="gallery-photo-wrap" data-lightbox="gal:${escapeHtml(g.id)}">
            ${
              g.image
                ? `<img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" loading="lazy" />`
                : `<div class="gallery-empty-frame">
                     <span>Upload a photo from Admin Studio</span>
                   </div>`
            }
            <div class="gallery-overlay-text">
              <span class="badge">${escapeHtml(g.category || "Gallery")}</span>
              <h3>${escapeHtml(g.title)}</h3>
            </div>
          </div>
          <div class="gallery-caption-body">
            <p>${escapeHtml(g.caption || "")}</p>
            <div class="gallery-meta">
              <span>${escapeHtml(g.location || "Field / Studio")}</span>
              <span>${escapeHtml(g.date || "")}</span>
            </div>
            ${
              isAdmin
                ? `<div class="card-footer-actions" style="margin-top:0.85rem">
                    <button class="btn btn-sm btn-outline" data-lightbox="gal:${escapeHtml(g.id)}" type="button">Zoom</button>
                    <div class="admin-card-controls">
                      <button class="btn btn-sm btn-ghost" data-edit-item="gallery:${escapeHtml(g.id)}" type="button">Edit</button>
                      <button class="btn btn-sm btn-danger" data-delete-item="gallery:${escapeHtml(g.id)}" type="button">Delete</button>
                    </div>
                   </div>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
  }

  function renderContact() {
    const p = state.data.profile;
    if (!p.email || p.email === "sachin.sharma@example.com") {
      p.email = "bystudiokotlin@gmail.com";
    }
    if (!p.linkedin || p.linkedin === "https://linkedin.com/") {
      p.linkedin = "https://www.linkedin.com/in/sachin-sharma-5a311a30b";
    }
    const links = [];
    if (p.email) {
      links.push(`<a class="btn btn-primary" href="mailto:${escapeHtml(p.email)}">${escapeHtml(p.email)}</a>`);
      links.push(
        `<button class="btn btn-outline" id="copyEmailBtn" data-email="${escapeHtml(p.email)}" type="button">Copy Email</button>`
      );
    }
    if (p.linkedin) {
      links.push(
        `<a class="btn btn-outline" href="${escapeHtml(p.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`
      );
    }
    if (p.github) {
      links.push(
        `<a class="btn btn-outline" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
      );
    }
    if (p.instagram) {
      links.push(
        `<a class="btn btn-outline" href="${escapeHtml(p.instagram)}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>`
      );
    }
    $("contactLinks").innerHTML = links.join("");
    const footerIg = $("footerInstagramLink");
    if (footerIg) {
      footerIg.href = p.instagram || "https://www.instagram.com/studiokotlin?hvrq=MTd6ZTJ3cG5zdjk0eQ%3D%3D";
      footerIg.classList.toggle("hidden", !p.instagram);
    }
  }

  // ---------- Modals: Project Detail & Lightbox ----------
  function showProjectDetail(id) {
    const p = (state.data.projects || []).find((item) => item.id === id);
    if (!p) return;

    $("projectDetailBody").innerHTML = `
      <span class="section-kicker">${escapeHtml(p.category || "Project")} · ${escapeHtml(p.date || "")}</span>
      <h2>${escapeHtml(p.title)}</h2>
      <div class="card-role" style="margin-bottom:1rem">${escapeHtml(p.role || "")}</div>
      ${p.image ? `<img class="preview-thumb" style="max-height:320px" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" />` : ""}
      <p style="color:var(--text-soft)">${escapeHtml(p.summary || "")}</p>
      ${
        p.features && p.features.length
          ? `<h4 style="margin-top:1rem;color:var(--primary)">Key Features</h4>
             <ul style="color:var(--text-muted);display:grid;gap:0.35rem;padding-left:1.2rem">
               ${p.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
             </ul>`
          : ""
      }
      <div class="tag-cloud" style="margin-top:1rem">
        ${(p.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
      </div>
      <div style="display:flex;gap:0.6rem;margin-top:1.25rem;flex-wrap:wrap">
        ${p.liveUrl ? `<a class="btn btn-primary" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>` : ""}
        ${p.repoUrl ? `<a class="btn btn-outline" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Source Code ↗</a>` : ""}
      </div>
    `;
    openModal("projectDetailModal");
  }

  function showLightbox(token) {
    const [kind, id] = token.split(":");
    let item = null;
    if (kind === "gal") item = (state.data.gallery || []).find((x) => x.id === id);
    if (kind === "cert") item = (state.data.certificates || []).find((x) => x.id === id);
    if (kind === "ach") item = (state.data.achievements || []).find((x) => x.id === id);
    if (!item) return;

    const title = item.title || "";
    const subtitle = item.caption || item.description || "";
    const meta = item.location || item.issuer || item.organization || "";

    $("lightboxBody").innerHTML = `
      <div class="lightbox-content">
        ${
          item.image
            ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(title)}" />`
            : `<div class="card" style="text-align:center;padding:3rem 1rem">
                 <span class="section-kicker">NO IMAGE UPLOADED YET</span>
                 <p class="card-desc">Log in as Admin to upload an image for this entry.</p>
               </div>`
        }
        <div>
          <span class="section-kicker">${escapeHtml(meta)} ${item.date ? "· " + escapeHtml(item.date) : ""}</span>
          <h3>${escapeHtml(title)}</h3>
          <p style="color:var(--text-soft);margin:0.35rem 0 0">${escapeHtml(subtitle)}</p>
        </div>
      </div>
    `;
    openModal("lightboxModal");
  }

  // ---------- Admin UI & Session State ----------
  function updateAdminUI() {
    const isAdmin = Boolean(state.session);
    const isGitHub = state.session && state.session.mode === "github";

    $("adminStatusDot").classList.toggle("online", isAdmin);
    $("adminEntryLabel").textContent = isAdmin ? "Studio" : "Admin";
    $("adminBanner").classList.toggle("hidden", !isAdmin);

    document.querySelectorAll(".admin-only").forEach((el) => {
      el.classList.toggle("hidden", !isAdmin);
    });

    if (isAdmin) {
      $("adminModePill").textContent = isGitHub
        ? `GitHub Live (${state.session.owner}/${state.session.repo})`
        : `Local Admin (${state.session.username})`;
      $("adminModeDesc").textContent = isGitHub
        ? "Changes publish directly to your live GitHub repository."
        : "Changes are saved locally in this browser.";
      $("quickPublishBtn").classList.toggle("hidden", !isGitHub);

      $("studioSyncStatus").textContent = isGitHub
        ? `Connected: ${state.session.owner}/${state.session.repo}`
        : "Local Browser Storage";
      $("studioPublishBtn").classList.toggle("hidden", !isGitHub);
    }
  }

  function openLoginModal() {
    const ghCfg = PortfolioStorage.getSavedGitHubConfig();
    $("ghOwner").value = ghCfg.owner || "";
    $("ghRepo").value = ghCfg.repo || "SachinSharmaPortfolio";
    $("ghBranch").value = ghCfg.branch || "main";
    $("ghBasePath").value = ghCfg.basePath ?? "docs";
    $("ghLoginError").classList.add("hidden");
    $("localLoginError").classList.add("hidden");

    const hasAccount = PortfolioStorage.hasLocalAdminAccount();
    $("localAuthCallout").innerHTML = hasAccount
      ? "<strong>Local Admin Sign-In:</strong> Enter your saved local admin username & password."
      : "<strong>First-Time Local Admin Setup:</strong> Create your local admin username & password (stored securely as a SHA-256 hash on this browser).";
    $("localLoginSubmit").textContent = hasAccount ? "Sign In Locally" : "Create Local Admin & Sign In";
    $("resetLocalCredsBtn").classList.toggle("hidden", !hasAccount);

    openModal("loginModal");
  }

  async function persistData(commitMsg, autoPublish = true) {
    await PortfolioStorage.saveLocalPortfolioData(state.data);
    renderAll();

    if (autoPublish && state.session && state.session.mode === "github") {
      try {
        toast("Publishing changes to GitHub...");
        state.data = await PortfolioStorage.publishToGitHub(state.data, commitMsg);
        renderAll();
        toast("Published live to GitHub! GitHub Pages will update in ~30–60s.");
      } catch (err) {
        toast("Saved locally, but GitHub publish failed: " + err.message, true);
      }
    } else {
      toast("Saved locally in browser.");
    }
  }

  // ---------- Admin Studio Rendering ----------
  function openStudio(tab = "projects", editId = null) {
    state.activeStudioTab = tab;
    state.editingId = editId;
    state.pendingImageDataUrl = null;
    renderStudio();
    openModal("studioModal");
  }

  function renderStudio() {
    document.querySelectorAll(".studio-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === state.activeStudioTab);
    });

    const body = $("studioBody");
    const tab = state.activeStudioTab;

    if (tab === "projects") return renderProjectsStudio(body);
    if (tab === "certificates") return renderCertificatesStudio(body);
    if (tab === "achievements") return renderAchievementsStudio(body);
    if (tab === "gallery") return renderGalleryStudio(body);
    if (tab === "profile") return renderProfileStudio(body);
    if (tab === "offline") return renderOfflineStudio(body);
  }

  function renderImageUploaderHtml(currentImage, label = "Upload Image (Optional)") {
    return `
      <div class="form-group">
        <label>${escapeHtml(label)}</label>
        <label class="upload-dropzone" id="studioDropzone">
          <input type="file" id="studioFileInput" accept="image/*" />
          <strong>Click to choose a photo</strong> or drag & drop (JPG/PNG/WEBP — auto-compressed)
        </label>
        <img id="studioImgPreview" class="preview-thumb ${currentImage ? "" : "hidden"}" src="${escapeHtml(currentImage || "")}" alt="Preview" />
        <div style="display:flex;gap:0.5rem;align-items:center">
          <input type="text" id="studioImgUrlInput" placeholder="Or paste an image URL..." value="${escapeHtml(currentImage && !currentImage.startsWith("data:") ? currentImage : "")}" />
          <button class="btn btn-sm btn-ghost" id="clearImgBtn" type="button">Clear</button>
        </div>
      </div>
    `;
  }

  function wireImageUploader(initialImage) {
    state.pendingImageDataUrl = initialImage || "";
    const dropzone = $("studioDropzone");
    const fileInput = $("studioFileInput");
    const preview = $("studioImgPreview");
    const urlInput = $("studioImgUrlInput");
    const clearBtn = $("clearImgBtn");

    async function handleSelectedFile(file) {
      if (!file) return;
      try {
        const compressed = await PortfolioStorage.compressImageFile(file);
        state.pendingImageDataUrl = compressed;
        preview.src = compressed;
        preview.classList.remove("hidden");
        urlInput.value = "";
        toast("Image ready for save/upload.");
      } catch (err) {
        toast(err.message, true);
      }
    }

    if (fileInput) {
      fileInput.addEventListener("change", (e) => handleSelectedFile(e.target.files[0]));
    }

    if (dropzone) {
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.style.background = "rgba(16, 185, 129, 0.14)";
      });
      dropzone.addEventListener("dragleave", () => {
        dropzone.style.background = "";
      });
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.style.background = "";
        const file = e.dataTransfer?.files?.[0];
        handleSelectedFile(file);
      });
    }

    if (urlInput) {
      urlInput.addEventListener("input", () => {
        const val = urlInput.value.trim();
        state.pendingImageDataUrl = val;
        if (val) {
          preview.src = val;
          preview.classList.remove("hidden");
        } else {
          preview.classList.add("hidden");
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.pendingImageDataUrl = "";
        urlInput.value = "";
        if (fileInput) fileInput.value = "";
        preview.src = "";
        preview.classList.add("hidden");
      });
    }
  }

  function renderProjectsStudio(container) {
    const list = state.data.projects || [];
    const editing = list.find((x) => x.id === state.editingId) || null;

    container.innerHTML = `
      <div class="studio-split">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem">
            <h3>Existing Projects (${list.length})</h3>
            <button class="btn btn-sm btn-primary" id="studioNewItemBtn" type="button">+ New Project</button>
          </div>
          <div class="studio-list">
            ${list
              .map(
                (p) => `
              <div class="studio-list-item">
                <div>
                  <strong>${escapeHtml(p.title)}</strong>
                  <small>${escapeHtml(p.category)} · ${escapeHtml(p.date || "")}</small>
                </div>
                <div class="admin-card-controls">
                  <button class="btn btn-sm btn-ghost" data-studio-edit="${escapeHtml(p.id)}" type="button">Edit</button>
                  <button class="btn btn-sm btn-danger" data-studio-del="projects:${escapeHtml(p.id)}" type="button">Del</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <form class="studio-form-card" id="projectForm">
          <h3>${editing ? "Edit Project" : "Add New Project"}</h3>
          <div class="form-group">
            <label for="projTitle">Project Title *</label>
            <input id="projTitle" required value="${escapeHtml(editing?.title || "")}" placeholder="e.g. Smart GIS Survey App" />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="projCategory">Category</label>
              <input id="projCategory" value="${escapeHtml(editing?.category || "Mobile App")}" placeholder="Mobile App / GIS & Web / Embedded / IoT" />
            </div>
            <div class="form-group">
              <label for="projDate">Year / Date</label>
              <input id="projDate" value="${escapeHtml(editing?.date || new Date().getFullYear().toString())}" />
            </div>
          </div>
          <div class="form-group">
            <label for="projRole">Your Role</label>
            <input id="projRole" value="${escapeHtml(editing?.role || "")}" placeholder="e.g. Independent Application Developer" />
          </div>
          <div class="form-group">
            <label for="projSummary">Project Summary *</label>
            <textarea id="projSummary" rows="3" required>${escapeHtml(editing?.summary || "")}</textarea>
          </div>
          <div class="form-group">
            <label for="projFeatures">Key Features (one per line)</label>
            <textarea id="projFeatures" rows="4">${escapeHtml((editing?.features || []).join("\n"))}</textarea>
          </div>
          <div class="form-group">
            <label for="projTags">Tags (comma separated)</label>
            <input id="projTags" value="${escapeHtml((editing?.tags || []).join(", "))}" placeholder="GIS, Android, Offline-First" />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="projLiveUrl">Live URL (optional)</label>
              <input id="projLiveUrl" value="${escapeHtml(editing?.liveUrl || "")}" placeholder="https://..." />
            </div>
            <div class="form-group">
              <label for="projRepoUrl">GitHub Repo URL (optional)</label>
              <input id="projRepoUrl" value="${escapeHtml(editing?.repoUrl || "")}" placeholder="https://github.com/..." />
            </div>
          </div>
          ${renderImageUploaderHtml(editing?.image || "", "Project Cover / Screenshot")}
          <button class="btn btn-primary btn-full" type="submit">${editing ? "Save Project Changes" : "Add Project"}</button>
        </form>
      </div>
    `;

    wireImageUploader(editing?.image || "");
    $("studioNewItemBtn").onclick = () => {
      state.editingId = null;
      renderStudio();
    };
    $("projectForm").onsubmit = async (e) => {
      e.preventDefault();
      const entry = {
        id: editing ? editing.id : uid("proj"),
        title: $("projTitle").value.trim(),
        category: $("projCategory").value.trim() || "Other",
        date: $("projDate").value.trim(),
        role: $("projRole").value.trim(),
        summary: $("projSummary").value.trim(),
        features: $("projFeatures")
          .value.split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        tags: $("projTags")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        liveUrl: $("projLiveUrl").value.trim(),
        repoUrl: $("projRepoUrl").value.trim(),
        image: state.pendingImageDataUrl || "",
        featured: true
      };
      if (editing) {
        const idx = state.data.projects.findIndex((x) => x.id === editing.id);
        state.data.projects[idx] = entry;
      } else {
        state.data.projects.unshift(entry);
      }
      state.editingId = null;
      await persistData(`${editing ? "Update" : "Add"} project: ${entry.title}`);
      renderStudio();
    };
  }

  function renderCertificatesStudio(container) {
    const list = state.data.certificates || [];
    const editing = list.find((x) => x.id === state.editingId) || null;

    container.innerHTML = `
      <div class="studio-split">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem">
            <h3>Certificates (${list.length})</h3>
            <button class="btn btn-sm btn-primary" id="studioNewItemBtn" type="button">+ New Certificate</button>
          </div>
          <div class="studio-list">
            ${list
              .map(
                (c) => `
              <div class="studio-list-item">
                <div>
                  <strong>${escapeHtml(c.title)}</strong>
                  <small>${escapeHtml(c.issuer)} · ${escapeHtml(c.date || "")}</small>
                </div>
                <div class="admin-card-controls">
                  <button class="btn btn-sm btn-ghost" data-studio-edit="${escapeHtml(c.id)}" type="button">Edit</button>
                  <button class="btn btn-sm btn-danger" data-studio-del="certificates:${escapeHtml(c.id)}" type="button">Del</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <form class="studio-form-card" id="certForm">
          <h3>${editing ? "Edit Certificate" : "Upload New Certificate"}</h3>
          <div class="form-group">
            <label for="certTitle">Certificate / Training Title *</label>
            <input id="certTitle" required value="${escapeHtml(editing?.title || "")}" placeholder="e.g. Geospatial Analysis Certification" />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="certIssuer">Issuing Organization *</label>
              <input id="certIssuer" required value="${escapeHtml(editing?.issuer || "")}" placeholder="e.g. RICR, Bhopal" />
            </div>
            <div class="form-group">
              <label for="certDate">Date / Duration</label>
              <input id="certDate" value="${escapeHtml(editing?.date || "")}" placeholder="e.g. 2025 · 1 Year" />
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="certCredId">Credential ID (optional)</label>
              <input id="certCredId" value="${escapeHtml(editing?.credentialId || "")}" />
            </div>
            <div class="form-group">
              <label for="certUrl">Verification Link (optional)</label>
              <input id="certUrl" value="${escapeHtml(editing?.verifyUrl || "")}" placeholder="https://..." />
            </div>
          </div>
          <div class="form-group">
            <label for="certDesc">Description</label>
            <textarea id="certDesc" rows="3">${escapeHtml(editing?.description || "")}</textarea>
          </div>
          ${renderImageUploaderHtml(editing?.image || "", "Upload Certificate Image / Scan")}
          <button class="btn btn-primary btn-full" type="submit">${editing ? "Save Certificate Changes" : "Add Certificate"}</button>
        </form>
      </div>
    `;

    wireImageUploader(editing?.image || "");
    $("studioNewItemBtn").onclick = () => {
      state.editingId = null;
      renderStudio();
    };
    $("certForm").onsubmit = async (e) => {
      e.preventDefault();
      const entry = {
        id: editing ? editing.id : uid("cert"),
        title: $("certTitle").value.trim(),
        issuer: $("certIssuer").value.trim(),
        date: $("certDate").value.trim(),
        credentialId: $("certCredId").value.trim(),
        verifyUrl: $("certUrl").value.trim(),
        description: $("certDesc").value.trim(),
        image: state.pendingImageDataUrl || ""
      };
      if (editing) {
        const idx = state.data.certificates.findIndex((x) => x.id === editing.id);
        state.data.certificates[idx] = entry;
      } else {
        state.data.certificates.unshift(entry);
      }
      state.editingId = null;
      await persistData(`${editing ? "Update" : "Add"} certificate: ${entry.title}`);
      renderStudio();
    };
  }

  function renderAchievementsStudio(container) {
    const list = state.data.achievements || [];
    const editing = list.find((x) => x.id === state.editingId) || null;

    container.innerHTML = `
      <div class="studio-split">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem">
            <h3>Achievements (${list.length})</h3>
            <button class="btn btn-sm btn-primary" id="studioNewItemBtn" type="button">+ New Achievement</button>
          </div>
          <div class="studio-list">
            ${list
              .map(
                (a) => `
              <div class="studio-list-item">
                <div>
                  <strong>${escapeHtml(a.title)}</strong>
                  <small>${escapeHtml(a.organization || "")} · ${escapeHtml(a.date || "")}</small>
                </div>
                <div class="admin-card-controls">
                  <button class="btn btn-sm btn-ghost" data-studio-edit="${escapeHtml(a.id)}" type="button">Edit</button>
                  <button class="btn btn-sm btn-danger" data-studio-del="achievements:${escapeHtml(a.id)}" type="button">Del</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <form class="studio-form-card" id="achForm">
          <h3>${editing ? "Edit Achievement" : "Add New Achievement"}</h3>
          <div class="form-group">
            <label for="achTitle">Achievement Title *</label>
            <input id="achTitle" required value="${escapeHtml(editing?.title || "")}" placeholder="e.g. Best Innovation Award" />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="achOrg">Organization / Event</label>
              <input id="achOrg" value="${escapeHtml(editing?.organization || "")}" placeholder="e.g. OYU Green / VNS Group" />
            </div>
            <div class="form-group">
              <label for="achDate">Year / Date</label>
              <input id="achDate" value="${escapeHtml(editing?.date || new Date().getFullYear().toString())}" />
            </div>
          </div>
          <div class="form-group">
            <label for="achCat">Category</label>
            <input id="achCat" value="${escapeHtml(editing?.category || "Milestone")}" placeholder="Innovation / Leadership / Academic" />
          </div>
          <div class="form-group">
            <label for="achDesc">Impact & Description *</label>
            <textarea id="achDesc" rows="4" required>${escapeHtml(editing?.description || "")}</textarea>
          </div>
          ${renderImageUploaderHtml(editing?.image || "", "Award / Badge Photo (Optional)")}
          <button class="btn btn-primary btn-full" type="submit">${editing ? "Save Achievement Changes" : "Add Achievement"}</button>
        </form>
      </div>
    `;

    wireImageUploader(editing?.image || "");
    $("studioNewItemBtn").onclick = () => {
      state.editingId = null;
      renderStudio();
    };
    $("achForm").onsubmit = async (e) => {
      e.preventDefault();
      const entry = {
        id: editing ? editing.id : uid("ach"),
        title: $("achTitle").value.trim(),
        organization: $("achOrg").value.trim(),
        date: $("achDate").value.trim(),
        category: $("achCat").value.trim() || "Achievement",
        description: $("achDesc").value.trim(),
        image: state.pendingImageDataUrl || ""
      };
      if (editing) {
        const idx = state.data.achievements.findIndex((x) => x.id === editing.id);
        state.data.achievements[idx] = entry;
      } else {
        state.data.achievements.unshift(entry);
      }
      state.editingId = null;
      await persistData(`${editing ? "Update" : "Add"} achievement: ${entry.title}`);
      renderStudio();
    };
  }

  function renderGalleryStudio(container) {
    const list = state.data.gallery || [];
    const editing = list.find((x) => x.id === state.editingId) || null;

    container.innerHTML = `
      <div class="studio-split">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem">
            <h3>Gallery Photos (${list.length})</h3>
            <button class="btn btn-sm btn-primary" id="studioNewItemBtn" type="button">+ Upload New Photo</button>
          </div>
          <div class="studio-list">
            ${list
              .map(
                (g) => `
              <div class="studio-list-item">
                <div>
                  <strong>${escapeHtml(g.title)}</strong>
                  <small>${escapeHtml(g.category || "Gallery")} · ${escapeHtml(g.date || "")}</small>
                </div>
                <div class="admin-card-controls">
                  <button class="btn btn-sm btn-ghost" data-studio-edit="${escapeHtml(g.id)}" type="button">Edit</button>
                  <button class="btn btn-sm btn-danger" data-studio-del="gallery:${escapeHtml(g.id)}" type="button">Del</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <form class="studio-form-card" id="galleryForm">
          <h3>${editing ? "Edit Photo & Text" : "Upload Photo with Overlay Text"}</h3>
          ${renderImageUploaderHtml(editing?.image || "", "Select Photo to Upload *")}
          <div class="form-group">
            <label for="galTitle">Overlay Title on Photo *</label>
            <input id="galTitle" required value="${escapeHtml(editing?.title || "")}" placeholder="e.g. Field Survey Team Training" />
          </div>
          <div class="form-group">
            <label for="galCaption">Caption / Story Text *</label>
            <textarea id="galCaption" rows="3" required placeholder="Write the description shown with this photo...">${escapeHtml(editing?.caption || "")}</textarea>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="galCategory">Category Tag</label>
              <input id="galCategory" value="${escapeHtml(editing?.category || "Fieldwork")}" placeholder="GIS & Fieldwork / Engineering / Events" />
            </div>
            <div class="form-group">
              <label for="galDate">Date / Year</label>
              <input id="galDate" value="${escapeHtml(editing?.date || new Date().getFullYear().toString())}" />
            </div>
          </div>
          <div class="form-group">
            <label for="galLocation">Location (optional)</label>
            <input id="galLocation" value="${escapeHtml(editing?.location || "")}" placeholder="e.g. Bhopal / South Africa" />
          </div>
          <button class="btn btn-primary btn-full" type="submit">${editing ? "Save Photo & Text" : "Publish Photo to Gallery"}</button>
        </form>
      </div>
    `;

    wireImageUploader(editing?.image || "");
    $("studioNewItemBtn").onclick = () => {
      state.editingId = null;
      renderStudio();
    };
    $("galleryForm").onsubmit = async (e) => {
      e.preventDefault();
      if (!state.pendingImageDataUrl && !editing?.image) {
        toast("Please upload a photo or paste an image URL.", true);
        return;
      }
      const entry = {
        id: editing ? editing.id : uid("gal"),
        title: $("galTitle").value.trim(),
        caption: $("galCaption").value.trim(),
        category: $("galCategory").value.trim() || "General",
        date: $("galDate").value.trim(),
        location: $("galLocation").value.trim(),
        image: state.pendingImageDataUrl || editing?.image || ""
      };
      if (editing) {
        const idx = state.data.gallery.findIndex((x) => x.id === editing.id);
        state.data.gallery[idx] = entry;
      } else {
        state.data.gallery.unshift(entry);
      }
      state.editingId = null;
      await persistData(`${editing ? "Update" : "Add"} gallery photo: ${entry.title}`);
      renderStudio();
    };
  }

  function renderProfileStudio(container) {
    const p = state.data.profile;
    container.innerHTML = `
      <div class="studio-split">
        <form class="studio-form-card" id="profileForm">
          <h3>Edit Profile & Contact Info</h3>
          <div class="form-row-2">
            <div class="form-group">
              <label for="profName">Full Name</label>
              <input id="profName" value="${escapeHtml(p.name || "")}" required />
            </div>
            <div class="form-group">
              <label for="profRole">Current Role Badge</label>
              <input id="profRole" value="${escapeHtml(p.currentRole || "")}" />
            </div>
          </div>
          <div class="form-group">
            <label for="profHeadline">Headline</label>
            <input id="profHeadline" value="${escapeHtml(p.headline || "")}" />
          </div>
          <div class="form-group">
            <label for="profTagline">Hero Tagline</label>
            <input id="profTagline" value="${escapeHtml(p.tagline || "")}" />
          </div>
          <div class="form-group">
            <label for="profSummary">Professional Summary</label>
            <textarea id="profSummary" rows="4">${escapeHtml(p.summary || "")}</textarea>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="profLocation">Location</label>
              <input id="profLocation" value="${escapeHtml(p.location || "")}" />
            </div>
            <div class="form-group">
              <label for="profEmail">Contact Email</label>
              <input id="profEmail" type="email" value="${escapeHtml(p.email || "")}" />
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="profGithub">GitHub Profile URL</label>
              <input id="profGithub" value="${escapeHtml(p.github || "")}" />
            </div>
            <div class="form-group">
              <label for="profLinkedin">LinkedIn Profile URL</label>
              <input id="profLinkedin" value="${escapeHtml(p.linkedin || "")}" />
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="profInstagram">Instagram URL</label>
              <input id="profInstagram" value="${escapeHtml(p.instagram || "")}" placeholder="https://www.instagram.com/..." />
            </div>
            <div class="form-group">
              <label for="profWebsite">Website URL (About)</label>
              <input id="profWebsite" value="${escapeHtml(p.website || "")}" placeholder="https://by-sachin.github.io/kotlin-studio/" />
            </div>
          </div>
          <button class="btn btn-primary btn-full" type="submit">Save Profile Details</button>
        </form>

        <div class="studio-form-card">
          <h3>Backup, Export & GitHub Sync</h3>
          <p class="card-desc">
            Export your portfolio data as <code>portfolio.json</code> anytime, import a saved backup, or reset back to your default profile report.
          </p>
          <div style="display:grid;gap:0.7rem;margin-top:1rem">
            <button class="btn btn-outline" id="exportJsonBtn" type="button">Download portfolio.json Backup</button>
            <label class="btn btn-outline" style="cursor:pointer">
              Import portfolio.json File
              <input type="file" id="importJsonInput" accept=".json,application/json" style="display:none" />
            </label>
            <button class="btn btn-danger" id="resetDefaultBtn" type="button">Reset Local Edits to Default Data</button>
          </div>
        </div>
      </div>
    `;

    $("profileForm").onsubmit = async (e) => {
      e.preventDefault();
      state.data.profile = {
        ...state.data.profile,
        name: $("profName").value.trim(),
        currentRole: $("profRole").value.trim(),
        headline: $("profHeadline").value.trim(),
        tagline: $("profTagline").value.trim(),
        summary: $("profSummary").value.trim(),
        location: $("profLocation").value.trim(),
        email: $("profEmail").value.trim(),
        github: $("profGithub").value.trim(),
        linkedin: $("profLinkedin").value.trim(),
        instagram: $("profInstagram").value.trim(),
        website: $("profWebsite").value.trim()
      };
      await persistData("Update profile details");
    };

    $("exportJsonBtn").onclick = () => {
      const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "portfolio.json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Downloaded portfolio.json");
    };

    $("importJsonInput").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed.profile) throw new Error("Invalid portfolio.json structure.");
        state.data = parsed;
        await persistData("Import portfolio backup", false);
        renderStudio();
        toast("Imported portfolio.json successfully.");
      } catch (err) {
        toast("Import failed: " + err.message, true);
      }
    };

    $("resetDefaultBtn").onclick = async () => {
      if (!confirm("Reset local browser edits back to the live repository data?")) return;
      state.data = await PortfolioStorage.resetLocalPortfolioData();
      renderAll();
      renderStudio();
      toast("Reset to default portfolio data.");
    };
  }

  // ---------- Offline / Unavailable Page Customizer Studio ----------
  function renderOfflineStudio(container) {
    if (!window.OfflinePageBuilder) {
      container.innerHTML = `<div class="info-callout">Offline template builder not loaded.</div>`;
      return;
    }

    const cfg = window.OfflinePageBuilder.mergeOfflineConfig(state.data.offlinePage);
    const presets = window.OfflinePageBuilder.OFFLINE_COLOR_PRESETS;

    container.innerHTML = `
      <div class="offline-studio-grid">
        <form class="studio-form-card" id="offlineStudioForm">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.85rem;flex-wrap:wrap">
            <h3 style="margin:0">Customize Offline / Unavailable Page</h3>
            <button class="btn btn-sm btn-ghost" id="offResetDefaultsBtn" type="button">Reset Defaults</button>
          </div>

          <div class="offline-section-box">
            <div class="offline-section-title">1. Background &amp; Colors</div>
            <div class="preset-row">
              ${Object.entries(presets)
                .map(
                  ([key, p]) =>
                    `<button class="btn btn-sm btn-outline" data-off-preset="${key}" type="button">${escapeHtml(p.label)}</button>`
                )
                .join("")}
            </div>
            <div class="form-group">
              <label for="offBgStyle">Background Style</label>
              <select id="offBgStyle">
                <option value="mesh" ${cfg.bgStyle === "mesh" ? "selected" : ""}>Ambient Glow Mesh</option>
                <option value="gradient" ${cfg.bgStyle === "gradient" ? "selected" : ""}>Smooth Linear Gradient</option>
                <option value="solid" ${cfg.bgStyle === "solid" ? "selected" : ""}>Clean Solid Color</option>
              </select>
            </div>
            <div class="color-row">
              <div class="form-group color-field">
                <label for="offBgColor">Background</label>
                <input id="offBgColor" type="color" value="${escapeHtml(cfg.bgColor)}" />
              </div>
              <div class="form-group color-field">
                <label for="offBgSecondary">Gradient / Glow</label>
                <input id="offBgSecondary" type="color" value="${escapeHtml(cfg.bgSecondary)}" />
              </div>
              <div class="form-group color-field">
                <label for="offCardBg">Card Surface</label>
                <input id="offCardBg" type="color" value="${escapeHtml(cfg.cardBg)}" />
              </div>
              <div class="form-group color-field">
                <label for="offTextColor">Heading &amp; Text</label>
                <input id="offTextColor" type="color" value="${escapeHtml(cfg.textColor)}" />
              </div>
              <div class="form-group color-field">
                <label for="offMutedColor">Muted Text</label>
                <input id="offMutedColor" type="color" value="${escapeHtml(cfg.mutedColor)}" />
              </div>
              <div class="form-group color-field">
                <label for="offAccentColor">Accent Color</label>
                <input id="offAccentColor" type="color" value="${escapeHtml(cfg.accentColor)}" />
              </div>
            </div>
          </div>

          <div class="offline-section-box">
            <div class="offline-section-title">2. Logo &amp; Brand Identity</div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offBrandName">Brand Name</label>
                <input id="offBrandName" value="${escapeHtml(cfg.brandName)}" required />
              </div>
              <div class="form-group">
                <label for="offBrandSub">Brand Subtitle</label>
                <input id="offBrandSub" value="${escapeHtml(cfg.brandSub)}" />
              </div>
            </div>
            <div class="form-group">
              <label for="offBadgeText">Status Pill Text</label>
              <input id="offBadgeText" value="${escapeHtml(cfg.badgeText)}" />
            </div>
            <div class="form-group">
              <label for="offLogoUrl">Custom Logo Image URL or Upload</label>
              <div style="display:flex;gap:0.5rem;align-items:center;margin-bottom:0.45rem">
                <input id="offLogoUrl" placeholder="Leave blank for built-in Studio Kotlin bird SVG" value="${escapeHtml(cfg.logoDataUrl && !cfg.logoDataUrl.startsWith("data:") ? cfg.logoDataUrl : "")}" />
                <label class="btn btn-sm btn-outline" style="cursor:pointer;white-space:nowrap">
                  Upload
                  <input type="file" id="offLogoFile" accept="image/*" style="display:none" />
                </label>
                <button class="btn btn-sm btn-ghost" id="offLogoClear" type="button">Default</button>
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offLogoShape">Logo Frame Shape</label>
                <select id="offLogoShape">
                  <option value="rounded" ${cfg.logoShape === "rounded" ? "selected" : ""}>Rounded</option>
                  <option value="circle" ${cfg.logoShape === "circle" ? "selected" : ""}>Circle</option>
                  <option value="square" ${cfg.logoShape === "square" ? "selected" : ""}>Square</option>
                </select>
              </div>
              <div class="form-group">
                <label for="offLogoSize">Logo Size (<span id="offLogoSizeVal">${cfg.logoSize}px</span>)</label>
                <input id="offLogoSize" type="range" min="36" max="88" value="${cfg.logoSize}" />
              </div>
            </div>
          </div>

          <div class="offline-section-box">
            <div class="offline-section-title">3. Heading, Description &amp; Typography</div>
            <div class="form-group">
              <label for="offHeading">Main Heading</label>
              <input id="offHeading" value="${escapeHtml(cfg.heading)}" required />
            </div>
            <div class="form-group">
              <label for="offDescription">Description</label>
              <textarea id="offDescription" rows="3">${escapeHtml(cfg.description)}</textarea>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offRetryLabel">Retry Button Text</label>
                <input id="offRetryLabel" value="${escapeHtml(cfg.retryLabel)}" />
              </div>
              <div class="form-group">
                <label for="offStatusNote">Health Monitor Note</label>
                <input id="offStatusNote" value="${escapeHtml(cfg.statusNote)}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offFontPreset">Typography Preset</label>
                <select id="offFontPreset">
                  <option value="space-inter" ${cfg.fontPreset === "space-inter" ? "selected" : ""}>Space Grotesk + Inter</option>
                  <option value="plus-jakarta" ${cfg.fontPreset === "plus-jakarta" ? "selected" : ""}>Plus Jakarta Sans</option>
                  <option value="poppins" ${cfg.fontPreset === "poppins" ? "selected" : ""}>Poppins</option>
                  <option value="jetbrains-mono" ${cfg.fontPreset === "jetbrains-mono" ? "selected" : ""}>JetBrains Mono + Inter</option>
                  <option value="system" ${cfg.fontPreset === "system" ? "selected" : ""}>System UI (Zero External Fonts)</option>
                </select>
              </div>
              <div class="form-group">
                <label for="offHeadingScale">Heading Size</label>
                <select id="offHeadingScale">
                  <option value="sm" ${cfg.headingScale === "sm" ? "selected" : ""}>Compact</option>
                  <option value="md" ${cfg.headingScale === "md" ? "selected" : ""}>Balanced</option>
                  <option value="lg" ${cfg.headingScale === "lg" ? "selected" : ""}>Bold Display</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label for="offCustomFont">Custom Google Font Name (Optional)</label>
              <input id="offCustomFont" placeholder="e.g. Outfit, DM Sans, Sora" value="${escapeHtml(cfg.customFontName || "")}" />
            </div>
          </div>

          <div class="offline-section-box">
            <div class="offline-section-title">4. Illustrations &amp; Animations</div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offIllustration">Illustration</label>
                <select id="offIllustration">
                  <option value="origami-bird" ${cfg.illustration === "origami-bird" ? "selected" : ""}>Studio Kotlin Origami Bird</option>
                  <option value="satellite-radar" ${cfg.illustration === "satellite-radar" ? "selected" : ""}>GIS Satellite Signal</option>
                  <option value="cloud-maintenance" ${cfg.illustration === "cloud-maintenance" ? "selected" : ""}>Cloud Sync Maintenance</option>
                  <option value="pulse-orb" ${cfg.illustration === "pulse-orb" ? "selected" : ""}>Minimal Pulse Beacon</option>
                  <option value="custom" ${cfg.illustration === "custom" ? "selected" : ""}>Custom Image URL</option>
                </select>
              </div>
              <div class="form-group">
                <label for="offCustomIllusUrl">Custom Illustration URL</label>
                <input id="offCustomIllusUrl" placeholder="https://..." value="${escapeHtml(cfg.customIllustrationUrl || "")}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offAnimStyle">Animation Style</label>
                <select id="offAnimStyle">
                  <option value="float" ${cfg.animationStyle === "float" ? "selected" : ""}>Smooth Float</option>
                  <option value="pulse" ${cfg.animationStyle === "pulse" ? "selected" : ""}>Soft Pulse</option>
                  <option value="orbit" ${cfg.animationStyle === "orbit" ? "selected" : ""}>Gentle Tilt Hover</option>
                  <option value="none" ${cfg.animationStyle === "none" ? "selected" : ""}>Static (No Motion)</option>
                </select>
              </div>
              <div class="form-group">
                <label for="offAnimSpeed">Animation Speed</label>
                <select id="offAnimSpeed">
                  <option value="slow" ${cfg.animationSpeed === "slow" ? "selected" : ""}>Slow &amp; Calm</option>
                  <option value="normal" ${cfg.animationSpeed === "normal" ? "selected" : ""}>Normal</option>
                  <option value="fast" ${cfg.animationSpeed === "fast" ? "selected" : ""}>Lively</option>
                </select>
              </div>
            </div>
          </div>

          <div class="offline-section-box">
            <div class="offline-section-title">5. Contact Info &amp; Social Links</div>
            <label class="checkbox-row">
              <input type="checkbox" id="offShowContact" ${cfg.showContact ? "checked" : ""} />
              <span>Show contact &amp; social links on offline page</span>
            </label>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offEmail">Email</label>
                <input id="offEmail" type="email" value="${escapeHtml(cfg.contactEmail || "")}" />
              </div>
              <div class="form-group">
                <label for="offPhone">Phone (Optional)</label>
                <input id="offPhone" value="${escapeHtml(cfg.contactPhone || "")}" placeholder="+91..." />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offWebsite">Website URL</label>
                <input id="offWebsite" value="${escapeHtml(cfg.websiteUrl || "")}" />
              </div>
              <div class="form-group">
                <label for="offGithub">GitHub URL</label>
                <input id="offGithub" value="${escapeHtml(cfg.githubUrl || "")}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offLinkedin">LinkedIn URL</label>
                <input id="offLinkedin" value="${escapeHtml(cfg.linkedinUrl || "")}" />
              </div>
              <div class="form-group">
                <label for="offInstagram">Instagram URL</label>
                <input id="offInstagram" value="${escapeHtml(cfg.instagramUrl || "")}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offCustomSocialLabel">Custom Link Label</label>
                <input id="offCustomSocialLabel" placeholder="e.g. Status Page" value="${escapeHtml(cfg.customSocialLabel || "")}" />
              </div>
              <div class="form-group">
                <label for="offCustomSocialUrl">Custom Link URL</label>
                <input id="offCustomSocialUrl" placeholder="https://..." value="${escapeHtml(cfg.customSocialUrl || "")}" />
              </div>
            </div>
          </div>

          <div class="offline-section-box">
            <div class="offline-section-title">6. Independent Hosting &amp; Auto-Recovery</div>
            <div class="info-callout" style="margin-bottom:0.75rem">
              <strong>Independent Fallback:</strong> Host the generated standalone page on Cloudflare Pages, Netlify, Vercel, or Surge (files in <code>offline-fallback/</code>) and paste its URL below so visitors seamlessly fail over even if GitHub Pages goes down.
            </div>
            <div class="form-group">
              <label for="offFallbackUrl">Independent Fallback Host URL (Optional)</label>
              <input id="offFallbackUrl" placeholder="https://your-fallback.pages.dev" value="${escapeHtml(cfg.fallbackUrl || "")}" />
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offPrimaryUrl">Primary Website URL</label>
                <input id="offPrimaryUrl" value="${escapeHtml(cfg.primaryUrl)}" />
              </div>
              <div class="form-group">
                <label for="offHealthUrl">Health Check JSON URL</label>
                <input id="offHealthUrl" value="${escapeHtml(cfg.healthCheckUrl)}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="offInterval">Auto-Check Interval (seconds)</label>
                <input id="offInterval" type="number" min="5" max="120" value="${cfg.checkIntervalSec}" />
              </div>
              <div class="form-group" style="display:flex;align-items:flex-end">
                <label class="checkbox-row" style="margin-bottom:0.55rem">
                  <input type="checkbox" id="offAutoRedirect" ${cfg.autoRedirect ? "checked" : ""} />
                  <span>Auto-redirect when online</span>
                </label>
              </div>
            </div>
          </div>

          <button class="btn btn-primary btn-full" type="submit">Save &amp; Sync Offline Page</button>
        </form>

        <div class="offline-preview-pane">
          <div class="preview-toolbar">
            <div class="viewport-switch" id="offViewportSwitch">
              <button class="viewport-btn active" data-vp="desktop" type="button">Desktop</button>
              <button class="viewport-btn" data-vp="tablet" type="button">Tablet</button>
              <button class="viewport-btn" data-vp="mobile" type="button">Mobile</button>
            </div>
            <button class="btn btn-sm btn-primary" id="offFullPreviewBtn" type="button">Preview Full Page ↗</button>
          </div>

          <div class="preview-frame-shell">
            <iframe class="preview-iframe" id="offPreviewFrame" title="Offline Page Live Preview" sandbox="allow-scripts allow-same-origin"></iframe>
          </div>

          <div class="offline-export-actions">
            <button class="btn btn-sm btn-outline" id="offDownloadHtmlBtn" type="button">Download Standalone index.html</button>
            <button class="btn btn-sm btn-outline" id="offCopyWorkerBtn" type="button">Copy Cloudflare Worker</button>
            <button class="btn btn-sm btn-ghost" id="offTestModeBtn" type="button">Test Outage Flow</button>
          </div>
        </div>
      </div>
    `;

    let pendingLogoDataUrl = cfg.logoDataUrl || "";

    function readDraftConfig() {
      const urlLogo = $("offLogoUrl").value.trim();
      return window.OfflinePageBuilder.mergeOfflineConfig({
        bgStyle: $("offBgStyle").value,
        bgColor: $("offBgColor").value,
        bgSecondary: $("offBgSecondary").value,
        cardBg: $("offCardBg").value,
        textColor: $("offTextColor").value,
        mutedColor: $("offMutedColor").value,
        accentColor: $("offAccentColor").value,
        brandName: $("offBrandName").value.trim() || "Studio Kotlin",
        brandSub: $("offBrandSub").value.trim(),
        badgeText: $("offBadgeText").value.trim() || "WEBSITE UNAVAILABLE",
        logoDataUrl: pendingLogoDataUrl.startsWith("data:") ? pendingLogoDataUrl : urlLogo || pendingLogoDataUrl,
        logoShape: $("offLogoShape").value,
        logoSize: Number($("offLogoSize").value) || 52,
        heading: $("offHeading").value.trim() || "We'll be right back online",
        description: $("offDescription").value.trim(),
        retryLabel: $("offRetryLabel").value.trim() || "Try Reconnecting",
        statusNote: $("offStatusNote").value.trim() || "Checking primary host availability",
        fontPreset: $("offFontPreset").value,
        headingScale: $("offHeadingScale").value,
        customFontName: $("offCustomFont").value.trim(),
        illustration: $("offIllustration").value,
        customIllustrationUrl: $("offCustomIllusUrl").value.trim(),
        animationStyle: $("offAnimStyle").value,
        animationSpeed: $("offAnimSpeed").value,
        showContact: $("offShowContact").checked,
        contactEmail: $("offEmail").value.trim(),
        contactPhone: $("offPhone").value.trim(),
        websiteUrl: $("offWebsite").value.trim(),
        githubUrl: $("offGithub").value.trim(),
        linkedinUrl: $("offLinkedin").value.trim(),
        instagramUrl: $("offInstagram").value.trim(),
        customSocialLabel: $("offCustomSocialLabel").value.trim(),
        customSocialUrl: $("offCustomSocialUrl").value.trim(),
        fallbackUrl: $("offFallbackUrl").value.trim(),
        primaryUrl: $("offPrimaryUrl").value.trim(),
        healthCheckUrl: $("offHealthUrl").value.trim(),
        checkIntervalSec: Number($("offInterval").value) || 10,
        autoRedirect: $("offAutoRedirect").checked
      });
    }

    function refreshLivePreview() {
      const draft = readDraftConfig();
      $("offLogoSizeVal").textContent = draft.logoSize + "px";
      const html = window.OfflinePageBuilder.buildStandaloneOfflineHtml(draft);
      const frame = $("offPreviewFrame");
      if (frame) {
        frame.srcdoc = html.replace(
          'const isPreview = params.get("preview") === "1";',
          "const isPreview = true;"
        );
      }
    }

    const form = $("offlineStudioForm");
    form.addEventListener("input", refreshLivePreview);
    form.addEventListener("change", refreshLivePreview);

    container.querySelectorAll("[data-off-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.dataset.offPreset];
        if (!p) return;
        $("offBgStyle").value = p.bgStyle;
        $("offBgColor").value = p.bgColor;
        $("offBgSecondary").value = p.bgSecondary;
        $("offCardBg").value = p.cardBg;
        $("offTextColor").value = p.textColor;
        $("offMutedColor").value = p.mutedColor;
        $("offAccentColor").value = p.accentColor;
        refreshLivePreview();
      });
    });

    $("offLogoFile").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        pendingLogoDataUrl = await PortfolioStorage.compressImageFile(file, 320, 0.9);
        $("offLogoUrl").value = "";
        refreshLivePreview();
        toast("Custom offline logo loaded.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("offLogoUrl").addEventListener("input", () => {
      pendingLogoDataUrl = $("offLogoUrl").value.trim();
      refreshLivePreview();
    });

    $("offLogoClear").addEventListener("click", () => {
      pendingLogoDataUrl = "";
      $("offLogoUrl").value = "";
      $("offLogoFile").value = "";
      refreshLivePreview();
    });

    $("offViewportSwitch").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vp]");
      if (!btn) return;
      $("offViewportSwitch").querySelectorAll(".viewport-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      const frame = $("offPreviewFrame");
      frame.classList.remove("vp-tablet", "vp-mobile");
      if (btn.dataset.vp === "tablet") frame.classList.add("vp-tablet");
      if (btn.dataset.vp === "mobile") frame.classList.add("vp-mobile");
    });

    $("offFullPreviewBtn").addEventListener("click", () => {
      const draft = readDraftConfig();
      const html = window.OfflinePageBuilder.buildStandaloneOfflineHtml(draft).replace(
        'const isPreview = params.get("preview") === "1";',
        "const isPreview = true;"
      );
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    });

    $("offDownloadHtmlBtn").addEventListener("click", () => {
      const draft = readDraftConfig();
      const html = window.OfflinePageBuilder.buildStandaloneOfflineHtml(draft);
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "index.html";
      a.click();
      URL.revokeObjectURL(url);
      toast("Downloaded standalone index.html for independent hosting.");
    });

    $("offCopyWorkerBtn").addEventListener("click", async () => {
      const draft = readDraftConfig();
      const script = window.OfflinePageBuilder.buildCloudflareWorkerScript(draft.fallbackUrl);
      await navigator.clipboard?.writeText(script);
      toast("Copied Cloudflare Worker failover script!");
    });

    $("offTestModeBtn").addEventListener("click", () => {
      const draft = readDraftConfig();
      const target = draft.fallbackUrl
        ? `${draft.fallbackUrl}${draft.fallbackUrl.includes("?") ? "&" : "?"}return=${encodeURIComponent(window.location.href)}`
        : `./offline.html?return=${encodeURIComponent(window.location.href)}`;
      window.open(target, "_blank", "noopener");
    });

    $("offResetDefaultsBtn").addEventListener("click", () => {
      state.data.offlinePage = { ...window.OfflinePageBuilder.DEFAULT_OFFLINE_CONFIG };
      renderStudio();
      toast("Reset offline page settings to defaults (save to apply).");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const draft = readDraftConfig();
      state.data.offlinePage = draft;
      localStorage.setItem("sp_offline_monitor_cfg", JSON.stringify(draft));
      PortfolioStorage.syncOfflineHtmlToServiceWorker(draft);
      await persistData("Update custom offline fallback page");
      toast("Offline page saved & synced to Service Worker cache!");
    });

    refreshLivePreview();
  }

  // ---------- Event Delegation & Initialization ----------
  function bindEvents() {
    // Mobile Menu
    $("mobileMenuBtn").addEventListener("click", () => {
      $("navLinks").classList.toggle("open");
    });

    document.querySelectorAll("#navLinks a").forEach((link) => {
      link.addEventListener("click", () => $("navLinks").classList.remove("open"));
    });

    // Admin Entry Buttons
    const handleAdminClick = () => {
      if (state.session) {
        openStudio("projects");
      } else {
        openLoginModal();
      }
    };
    $("adminEntryBtn").addEventListener("click", handleAdminClick);
    $("footerLoginLink").addEventListener("click", handleAdminClick);
    $("openStudioBtn").addEventListener("click", () => openStudio("projects"));

    if ($("lockSiteBtn")) {
      $("lockSiteBtn").addEventListener("click", () => {
        sessionStorage.removeItem("sp_site_unlock_v2");
        PortfolioStorage.logout();
        state.session = null;
        window.location.reload();
      });
    }

    $("logoutBtn").addEventListener("click", () => {
      PortfolioStorage.logout();
      state.session = null;
      closeModal("studioModal");
      renderAll();
      toast("Signed out of Admin mode.");
    });

    // Quick Add buttons inside sections
    $("addProjectQuickBtn").addEventListener("click", () => openStudio("projects"));
    $("addCertQuickBtn").addEventListener("click", () => openStudio("certificates"));
    $("addAchievementQuickBtn").addEventListener("click", () => openStudio("achievements"));
    $("addGalleryQuickBtn").addEventListener("click", () => openStudio("gallery"));

    // Quick Publish button
    const doPublishAll = async () => {
      try {
        toast("Publishing all portfolio updates & images to GitHub...");
        state.data = await PortfolioStorage.publishToGitHub(state.data, "Publish portfolio updates from Admin Studio");
        renderAll();
        toast("Published live to GitHub!");
      } catch (err) {
        toast("GitHub publish failed: " + err.message, true);
      }
    };
    $("quickPublishBtn").addEventListener("click", doPublishAll);
    $("studioPublishBtn").addEventListener("click", doPublishAll);

    // Close modals
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Auth Tab Switching
    document.querySelectorAll("[data-auth-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const target = tabBtn.dataset.authTab;
        document.querySelectorAll("[data-auth-tab]").forEach((b) =>
          b.classList.toggle("active", b.dataset.authTab === target)
        );
        $("githubLoginForm").classList.toggle("hidden", target !== "github");
        $("localLoginForm").classList.toggle("hidden", target !== "local");
      });
    });

    // GitHub Login Form
    $("githubLoginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = $("ghLoginError");
      errBox.classList.add("hidden");
      const btn = $("ghLoginSubmit");
      btn.disabled = true;
      btn.textContent = "Verifying with GitHub...";
      try {
        state.session = await PortfolioStorage.loginWithGitHub({
          owner: $("ghOwner").value,
          repo: $("ghRepo").value,
          branch: $("ghBranch").value,
          basePath: $("ghBasePath").value,
          token: $("ghToken").value,
          rememberToken: $("ghRemember").checked
        });
        $("ghToken").value = "";
        closeModal("loginModal");
        renderAll();
        openStudio("projects");
        toast(`Signed in via GitHub as ${state.session.username}`);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Connect & Open Admin Studio";
      }
    });

    // Local Login Form
    $("localLoginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = $("localLoginError");
      errBox.classList.add("hidden");
      try {
        const user = $("localUser").value;
        const pass = $("localPass").value;
        if (PortfolioStorage.hasLocalAdminAccount()) {
          state.session = await PortfolioStorage.loginLocalAdmin(user, pass);
        } else {
          state.session = await PortfolioStorage.registerLocalAdmin(user, pass);
        }
        $("localPass").value = "";
        closeModal("loginModal");
        renderAll();
        openStudio("projects");
        toast(`Signed in locally as ${state.session.username}`);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("hidden");
      }
    });

    $("resetLocalCredsBtn").addEventListener("click", () => {
      if (!confirm("Reset local browser admin username & password?")) return;
      PortfolioStorage.resetLocalAdminAccount();
      state.session = null;
      openLoginModal();
      toast("Local admin account cleared. You can set a new one.");
    });

    // Studio Tab Switching
    $("studioTabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".studio-tab");
      if (!btn) return;
      state.activeStudioTab = btn.dataset.tab;
      state.editingId = null;
      renderStudio();
    });

    // Dynamic Delegated Clicks (Filters, Lightbox, Project Detail, Admin Edit/Delete)
    document.addEventListener("click", async (e) => {
      const projFilter = e.target.closest("[data-proj-filter]");
      if (projFilter) {
        state.activeProjectFilter = projFilter.dataset.projFilter;
        renderProjects();
        return;
      }

      const galFilter = e.target.closest("[data-gal-filter]");
      if (galFilter) {
        state.activeGalleryFilter = galFilter.dataset.galFilter;
        renderGallery();
        return;
      }

      const viewProj = e.target.closest("[data-view-project]");
      if (viewProj) {
        showProjectDetail(viewProj.dataset.viewProject);
        return;
      }

      const lb = e.target.closest("[data-lightbox]");
      if (lb) {
        showLightbox(lb.dataset.lightbox);
        return;
      }

      const studioTabBtn = e.target.closest("[data-studio-tab]");
      if (studioTabBtn) {
        openStudio(studioTabBtn.dataset.studioTab);
        return;
      }

      const copyBtn = e.target.closest("#copyEmailBtn");
      if (copyBtn) {
        navigator.clipboard?.writeText(copyBtn.dataset.email || "");
        toast("Email copied to clipboard!");
        return;
      }

      const editItem = e.target.closest("[data-edit-item]");
      if (editItem) {
        const [tab, id] = editItem.dataset.editItem.split(":");
        openStudio(tab, id);
        return;
      }

      const delItem = e.target.closest("[data-delete-item]");
      if (delItem) {
        const [col, id] = delItem.dataset.deleteItem.split(":");
        if (!confirm("Delete this item from your portfolio?")) return;
        state.data[col] = (state.data[col] || []).filter((x) => x.id !== id);
        await persistData(`Delete ${col} item`);
        return;
      }

      const studioEdit = e.target.closest("[data-studio-edit]");
      if (studioEdit) {
        state.editingId = studioEdit.dataset.studioEdit;
        renderStudio();
        return;
      }

      const studioDel = e.target.closest("[data-studio-del]");
      if (studioDel) {
        const [col, id] = studioDel.dataset.studioDel.split(":");
        if (!confirm("Delete this item?")) return;
        state.data[col] = (state.data[col] || []).filter((x) => x.id !== id);
        if (state.editingId === id) state.editingId = null;
        await persistData(`Delete ${col} item`);
        renderStudio();
      }
    });
  }

  let appStarted = false;

  let monitorStarted = false;
  let consecutivePingFailures = 0;
  let outageRedirecting = false;

  function getMonitorConfig() {
    let raw = state.data && state.data.offlinePage ? state.data.offlinePage : null;
    if (!raw) {
      try {
        const cached = localStorage.getItem("sp_offline_monitor_cfg");
        if (cached) raw = JSON.parse(cached);
      } catch {}
    }
    return window.OfflinePageBuilder
      ? window.OfflinePageBuilder.mergeOfflineConfig(raw)
      : { fallbackUrl: "", checkIntervalSec: 12 };
  }

  function redirectToOfflineFallback(preferIndependentHost) {
    if (outageRedirecting) return;
    outageRedirecting = true;
    const cfg = getMonitorConfig();
    const returnUrl = encodeURIComponent(window.location.href);
    if (preferIndependentHost && cfg.fallbackUrl && navigator.onLine !== false) {
      const sep = cfg.fallbackUrl.includes("?") ? "&" : "?";
      window.location.replace(`${cfg.fallbackUrl}${sep}return=${returnUrl}`);
    } else {
      window.location.replace(`./offline.html?return=${returnUrl}`);
    }
  }

  function initAvailabilityMonitor() {
    if (monitorStarted || window.location.protocol === "file:") return;
    monitorStarted = true;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => {
          const cfg = getMonitorConfig();
          PortfolioStorage.syncOfflineHtmlToServiceWorker(cfg);
        })
        .catch(() => {});
    }

    let offlineTimer = null;
    window.addEventListener("offline", () => {
      clearTimeout(offlineTimer);
      offlineTimer = setTimeout(() => {
        if (navigator.onLine === false) {
          redirectToOfflineFallback(false);
        }
      }, 1200);
    });

    window.addEventListener("online", () => {
      clearTimeout(offlineTimer);
      consecutivePingFailures = 0;
    });

    async function checkHostHealth() {
      if (document.visibilityState !== "visible" || outageRedirecting) return;
      if (navigator.onLine === false) {
        redirectToOfflineFallback(false);
        return;
      }

      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
      try {
        const res = await fetch("./data/portfolio.json?ping=" + Date.now(), {
          method: "GET",
          cache: "no-store",
          signal: ctrl ? ctrl.signal : undefined
        });
        if (timer) clearTimeout(timer);
        if (res.status >= 500) {
          consecutivePingFailures += 1;
        } else {
          consecutivePingFailures = 0;
        }
      } catch {
        if (timer) clearTimeout(timer);
        consecutivePingFailures += 1;
      }

      if (consecutivePingFailures >= 2) {
        redirectToOfflineFallback(navigator.onLine !== false);
      }
    }

    const cfg = getMonitorConfig();
    const intervalMs = Math.max(10000, (Number(cfg.checkIntervalSec) || 15) * 1000);
    setInterval(checkHostHealth, intervalMs);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkHostHealth();
    });
  }

  async function startPortfolioApp() {
    if (appStarted) return;
    appStarted = true;
    document.documentElement.classList.remove("site-locked");
    bindEvents();
    state.session = PortfolioStorage.getSession();
    const loaded = await PortfolioStorage.loadPortfolioData();
    state.data = loaded.data;

    if (state.data && state.data.offlinePage) {
      try {
        localStorage.setItem("sp_offline_monitor_cfg", JSON.stringify(state.data.offlinePage));
      } catch {}
      PortfolioStorage.syncOfflineHtmlToServiceWorker(state.data.offlinePage);
    }

    renderAll();

    // Direct admin login shortcut via URL (#login or ?admin=1)
    if (window.location.hash === "#login" || window.location.hash === "#admin" || window.location.search.includes("admin=1")) {
      if (state.session) openStudio("projects");
      else openLoginModal();
    }
  }

  function initSiteLock() {
    const form = $("siteLockForm");
    const passInput = $("siteLockPass");
    const toggleBtn = $("siteLockTogglePass");
    const errBox = $("siteLockError");
    const submitBtn = $("siteLockSubmit");

    if (toggleBtn && passInput) {
      toggleBtn.addEventListener("click", () => {
        const isPass = passInput.type === "password";
        passInput.type = isPass ? "text" : "password";
        toggleBtn.textContent = isPass ? "Hide" : "Show";
      });
    }

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (errBox) errBox.classList.add("hidden");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Unlocking...";
        }
        try {
          await PortfolioStorage.verifySiteCredentials($("siteLockUser").value, passInput.value);
          sessionStorage.setItem("sp_site_unlock_v2", "1");
          passInput.value = "";
          await startPortfolioApp();
        } catch (err) {
          if (errBox) {
            errBox.textContent = err.message;
            errBox.classList.remove("hidden");
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Unlock Portfolio";
          }
        }
      });
    }
  }

  async function init() {
    initTheme();
    initTechCompanion();
    initSiteLock();
    initAvailabilityMonitor();

    const isUnlocked = sessionStorage.getItem("sp_site_unlock_v2") === "1";
    if (!isUnlocked) {
      document.documentElement.classList.add("site-locked");
      return;
    }

    await startPortfolioApp();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
