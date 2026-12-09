(() => {
  const SUPABASE_CONFIG_KEY = "liquid_glass_supabase_cfg_v1";
  const STATE_ROW_ID = "main";
  const DEFAULT_CFG = {
    url: (window.SUPABASE_URL || "").trim(),
    anonKey: (window.SUPABASE_ANON_KEY || "").trim()
  };

  function getCfg() {
    try {
      const saved = JSON.parse(localStorage.getItem(SUPABASE_CONFIG_KEY) || "null");
      if (saved && typeof saved === "object") {
        return {
          url: (saved.url || DEFAULT_CFG.url || "").trim().replace(/\/+$/, ""),
          anonKey: (saved.anonKey || DEFAULT_CFG.anonKey || "").trim()
        };
      }
    } catch (e) {}
    return DEFAULT_CFG;
  }

  function saveCfg(cfg) {
    try {
      localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({
        url: String(cfg.url || "").trim().replace(/\/+$/, ""),
        anonKey: String(cfg.anonKey || "").trim()
      }));
    } catch (e) {}
  }

  function hasSupabaseCfg() {
    const cfg = getCfg();
    return Boolean(cfg.url && cfg.anonKey);
  }

  // Minimal Supabase Auth + PostgREST client via Fetch API (zero external bundler issues)
  const AUTH_SESSION_KEY = "liquid_glass_sb_session_v1";

  function loadSession() {
    try {
      const raw = JSON.parse(localStorage.getItem(AUTH_SESSION_KEY) || "null");
      if (raw && raw.access_token) return raw;
    } catch (e) {}
    return null;
  }

  function saveSession(sess) {
    try {
      if (sess && sess.access_token) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sess));
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch (e) {}
  }

  let currentSession = loadSession();

  async function sbSignInWithEmail(email, password) {
    const cfg = getCfg();
    if (!cfg.url || !cfg.anonKey) {
      throw new Error("Supabase URL dan Anon Key belum diatur. Klik tombol Pengaturan Supabase dulu.");
    }
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": cfg.anonKey,
        "Authorization": `Bearer ${cfg.anonKey}`
      },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.msg || data.error_description || data.message || "Email atau password admin salah.");
    }
    currentSession = data;
    saveSession(data);
    return data;
  }

  async function sbSignOut() {
    const cfg = getCfg();
    if (cfg.url && cfg.anonKey && currentSession?.access_token) {
      try {
        await fetch(`${cfg.url}/auth/v1/logout`, {
          method: "POST",
          headers: {
            "apikey": cfg.anonKey,
            "Authorization": `Bearer ${currentSession.access_token}`
          }
        });
      } catch (e) {}
    }
    currentSession = null;
    saveSession(null);
  }

  async function sbRefreshOrVerifySession() {
    const cfg = getCfg();
    if (!cfg.url || !cfg.anonKey || !currentSession?.access_token) return false;
    try {
      const res = await fetch(`${cfg.url}/auth/v1/user`, {
        headers: {
          "apikey": cfg.anonKey,
          "Authorization": `Bearer ${currentSession.access_token}`
        }
      });
      if (res.ok) {
        const user = await res.json();
        currentSession.user = user;
        saveSession(currentSession);
        return true;
      }
      if (currentSession.refresh_token) {
        const rRes = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": cfg.anonKey,
            "Authorization": `Bearer ${cfg.anonKey}`
          },
          body: JSON.stringify({ refresh_token: currentSession.refresh_token })
        });
        if (rRes.ok) {
          const refreshed = await rRes.json();
          currentSession = refreshed;
          saveSession(refreshed);
          return true;
        }
      }
    } catch (e) {}
    currentSession = null;
    saveSession(null);
    return false;
  }

  function isAdminAuthenticated() {
    return Boolean(currentSession && currentSession.access_token);
  }

  function collectLocalSnapshot() {
    const safeJson = (k, fallback) => {
      try {
        const v = JSON.parse(localStorage.getItem(k) || "null");
        return v !== null ? v : fallback;
      } catch (e) {
        return fallback;
      }
    };
    const bioMain = safeJson("liquid_glass_bio_data_v1", null);
    const bioBackup = safeJson("liquid_glass_bio_permanent_v1", {});
    return {
      bio_data: (bioMain && typeof bioMain === "object" && Object.keys(bioMain).length > 0) ? bioMain : bioBackup,
      destinations: safeJson("liquid_glass_destinations_v1", []),
      city_places: safeJson("liquid_glass_city_places_v1", {}),
      city_categories: safeJson("liquid_glass_city_categories_by_city_v1", {}),
      manual_texts: safeJson("liquid_glass_manual_texts_v1", { scopes: {} })
    };
  }

  function applyRemoteSnapshotToLocal(row) {
    if (!row || typeof row !== "object") return false;
    let changed = false;
    try {
      if (row.bio_data && typeof row.bio_data === "object" && Object.keys(row.bio_data).length > 0) {
        const serializedBio = JSON.stringify(row.bio_data);
        localStorage.setItem("liquid_glass_bio_data_v1", serializedBio);
        localStorage.setItem("liquid_glass_bio_permanent_v1", serializedBio);
        changed = true;
      }
      if (Array.isArray(row.destinations) && row.destinations.length > 0) {
        localStorage.setItem("liquid_glass_destinations_v1", JSON.stringify(row.destinations));
        changed = true;
      }
      if (row.city_places && typeof row.city_places === "object" && Object.keys(row.city_places).length > 0) {
        localStorage.setItem("liquid_glass_city_places_v1", JSON.stringify(row.city_places));
        changed = true;
      }
      if (row.city_categories && typeof row.city_categories === "object" && Object.keys(row.city_categories).length > 0) {
        localStorage.setItem("liquid_glass_city_categories_by_city_v1", JSON.stringify(row.city_categories));
        changed = true;
      }
      if (row.manual_texts && typeof row.manual_texts === "object") {
        localStorage.setItem("liquid_glass_manual_texts_v1", JSON.stringify(row.manual_texts));
        changed = true;
      }
    } catch (e) {}
    return changed;
  }

  async function pullFromSupabase() {
    const cfg = getCfg();
    if (!cfg.url || !cfg.anonKey) return null;
    try {
      const res = await fetch(
        `${cfg.url}/rest/v1/bio_site_state?id=eq.${encodeURIComponent(STATE_ROW_ID)}&select=id,bio_data,destinations,city_places,city_categories,manual_texts,updated_at`,
        {
          headers: {
            "apikey": cfg.anonKey,
            "Authorization": `Bearer ${currentSession?.access_token || cfg.anonKey}`
          }
        }
      );
      if (!res.ok) return null;
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        return rows[0];
      }
    } catch (e) {}
    return null;
  }

  async function pushToSupabase() {
    const cfg = getCfg();
    if (!cfg.url || !cfg.anonKey) return { ok: false, reason: "no_cfg" };
    if (!isAdminAuthenticated()) {
      return { ok: false, reason: "not_admin" };
    }
    const snap = collectLocalSnapshot();
    const payload = {
      id: STATE_ROW_ID,
      bio_data: snap.bio_data,
      destinations: snap.destinations,
      city_places: snap.city_places,
      city_categories: snap.city_categories,
      manual_texts: snap.manual_texts,
      updated_at: new Date().toISOString(),
      updated_by: currentSession?.user?.id || null
    };

    const res = await fetch(`${cfg.url}/rest/v1/bio_site_state?on_conflict=id`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": cfg.anonKey,
        "Authorization": `Bearer ${currentSession.access_token}`,
        "Prefer": "resolution=merge-duplicates,return=representation"
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      return { ok: false, reason: "db_error", message: errBody || `HTTP ${res.status}` };
    }
    return { ok: true };
  }

  const ADMIN_EDIT_SELECTORS = [
    "#openEditorBtn",
    "#editorDrawer",
    ".quick-edit-btn",
    ".ecom-editor-trigger",
    "#openDestinationEditor",
    "#destinationEditor",
    ".destination-edit-trigger",
    "#quickAddPlaceBtn",
    "#openCityEditor",
    "#cityEditorModal",
    ".city-card-quick-actions",
    "#shopEditorToggle",
    "#shopEditor",
    "#lgTextEditFab",
    "#lgTextEditBar",
    "#lgOwnerBadgeWrap"
  ].join(", ");

  function syncAdminView() {
    const authed = isAdminAuthenticated();
    document.body.classList.toggle("lg-admin-authenticated", authed);
    document.body.classList.toggle("lg-visitor-view", !authed);

    document.querySelectorAll(ADMIN_EDIT_SELECTORS).forEach((el) => {
      if (!authed) {
        el.setAttribute("data-admin-locked", "1");
        if (el.id === "editorDrawer" || el.id === "shopEditor") {
          el.hidden = true;
        }
        if (el.id === "destinationEditor" || el.id === "cityEditorModal") {
          el.classList.remove("open");
          el.setAttribute("aria-hidden", "true");
        }
      } else {
        el.removeAttribute("data-admin-locked");
      }
    });

    if (!authed) {
      document.body.classList.remove("destination-modal-open", "city-modal-open", "shop-editor-open");
    }

    placeAdminSlotNextToTopPill();
    const dotsBtn = document.getElementById("lgThreeDotsBtn");
    if (dotsBtn) {
      dotsBtn.classList.toggle("is-authed", authed);
    }
    const loginBtn = document.getElementById("lgAdminLoginTriggerBtn");
    if (loginBtn) {
      if (authed) {
        const email = currentSession?.user?.email || "Admin";
        loginBtn.textContent = `Keluar (${email})`;
        loginBtn.title = "Klik untuk keluar dari sesi admin";
      } else {
        loginBtn.textContent = "Login Admin";
        loginBtn.title = "Masuk sebagai admin menggunakan Gmail dan Password";
      }
    }
  }

  function injectAdminStyles() {
    if (document.getElementById("lgSupabaseAdminStyle")) return;
    const style = document.createElement("style");
    style.id = "lgSupabaseAdminStyle";
    style.textContent = `
      body.lg-visitor-view [data-admin-locked="1"] {
        display: none !important;
      }
      .lg-top-admin-slot {
        display: inline-flex;
        align-items: center;
        position: relative;
        margin-left: 8px;
        vertical-align: middle;
        z-index: 30;
        font-family: "Plus Jakarta Sans", Arial, sans-serif;
      }
      .lg-dots-btn {
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.55);
        background: rgba(255, 255, 255, 0.22);
        color: var(--text-color, #ffffff);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(10, 20, 42, 0.16);
        transition: transform 0.2s ease, background-color 0.2s ease;
        padding: 0;
      }
      .lg-dots-btn:hover {
        transform: translateY(-1px) scale(1.04);
        background: rgba(255, 255, 255, 0.34);
      }
      .lg-dots-btn.is-authed {
        border-color: rgba(145, 255, 198, 0.8);
        box-shadow: 0 0 0 2px rgba(145, 255, 198, 0.22), 0 6px 18px rgba(10, 20, 42, 0.2);
      }
      .lg-dots-popover {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        min-width: 196px;
        padding: 6px;
        border-radius: 16px;
        border: 1px solid rgba(255, 255, 255, 0.55);
        background: rgba(13, 27, 54, 0.88);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35);
        display: none;
        flex-direction: column;
        gap: 4px;
        z-index: 1500;
      }
      .lg-dots-popover.open {
        display: flex;
      }
      .lg-dots-menu-item {
        width: 100%;
        border: 0;
        border-radius: 11px;
        padding: 9px 12px;
        background: transparent;
        color: #ffffff;
        text-align: left;
        font: 600 0.8rem/1.2 "Plus Jakarta Sans", Arial, sans-serif;
        cursor: pointer;
        transition: background-color 0.18s ease;
      }
      .lg-dots-menu-item:hover {
        background: rgba(255, 255, 255, 0.16);
      }
      .lg-dots-menu-item.accent {
        color: #ffe8a3;
      }
      .lg-sb-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2200;
        display: none;
        pointer-events: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(4, 10, 24, 0.72);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        font-family: "Plus Jakarta Sans", Arial, sans-serif;
      }
      .lg-sb-modal-backdrop.open {
        display: flex;
        pointer-events: auto;
      }
      .lg-sb-modal {
        width: min(100%, 420px);
        border: 1px solid rgba(255, 255, 255, 0.58);
        border-radius: 22px;
        padding: 22px;
        background: linear-gradient(155deg, rgba(228, 240, 255, 0.96), rgba(122, 156, 212, 0.93));
        color: #102342;
        box-shadow: 0 24px 68px rgba(0, 0, 0, 0.5);
      }
      .lg-sb-modal h3 {
        margin: 0 0 6px;
        font-size: 1.2rem;
      }
      .lg-sb-modal p {
        margin: 0 0 14px;
        font-size: 0.82rem;
        line-height: 1.45;
        opacity: 0.86;
      }
      .lg-sb-field {
        display: grid;
        gap: 5px;
        margin-bottom: 11px;
        font-size: 0.8rem;
        font-weight: 700;
      }
      .lg-sb-field input {
        width: 100%;
        box-sizing: border-box;
        border: 1px solid rgba(16, 35, 66, 0.25);
        border-radius: 12px;
        padding: 10px 12px;
        background: rgba(255, 255, 255, 0.94);
        color: #102342;
        font: 600 0.88rem/1.2 "Plus Jakarta Sans", Arial, sans-serif;
        outline: none;
      }
      .lg-sb-status {
        font-size: 0.78rem;
        font-weight: 600;
        color: #9a2828;
        min-height: 18px;
        margin-bottom: 10px;
      }
      .lg-sb-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
      .lg-sb-actions button {
        border: 0;
        border-radius: 999px;
        padding: 9px 15px;
        font: 700 0.82rem/1 "Plus Jakarta Sans", Arial, sans-serif;
        cursor: pointer;
      }
      .lg-sb-cancel {
        background: rgba(255, 255, 255, 0.82);
        color: #102342;
      }
      .lg-sb-submit {
        background: #173d70;
        color: #ffffff;
      }
    `;
    document.head.appendChild(style);
  }

  function placeAdminSlotNextToTopPill() {
    // Menu login admin hanya ditampilkan pada halaman Profil.
    if (document.body?.dataset?.page !== "profile") return;
    const slot = document.getElementById("lgTopAdminSlot");
    if (!slot) return;

    const topPill = document.querySelector(".top-badge-wrap .top-badge");

    if (topPill && topPill.parentNode) {
      if (topPill.classList && topPill.classList.contains("top-badge")) {
        if (topPill.nextElementSibling !== slot) {
          topPill.insertAdjacentElement("afterend", slot);
        }
      } else if (slot.parentNode !== topPill) {
        topPill.appendChild(slot);
      }
    } else if (!slot.parentNode) {
      document.body.appendChild(slot);
    }
  }

  function buildAdminUI() {
    // Jangan membuat tombol tiga titik maupun modal login pada halaman selain Profil.
    if (document.body?.dataset?.page !== "profile") return;
    placeAdminSlotNextToTopPill();

    let slot = document.getElementById("lgTopAdminSlot");
    if (!slot) {
      slot = document.createElement("div");
      slot.id = "lgTopAdminSlot";
      slot.className = "lg-top-admin-slot";
      slot.innerHTML = `
        <button type="button" id="lgThreeDotsBtn" class="lg-dots-btn" aria-label="Menu Admin" aria-expanded="false" title="Menu Admin">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="2.1"></circle>
            <circle cx="12" cy="12" r="2.1"></circle>
            <circle cx="12" cy="19" r="2.1"></circle>
          </svg>
        </button>
        <div id="lgDotsPopover" class="lg-dots-popover" role="menu">
          <button type="button" id="lgAdminLoginTriggerBtn" class="lg-dots-menu-item" role="menuitem">Login Admin</button>
        </div>
      `;
      document.body.appendChild(slot);
      placeAdminSlotNextToTopPill();
    }

    let backdrop = document.getElementById("lgSbModalBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "lgSbModalBackdrop";
      backdrop.className = "lg-sb-modal-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      backdrop.innerHTML = `
        <div class="lg-sb-modal" role="dialog" aria-modal="true" aria-labelledby="lgSbModalTitle">
          <h3 id="lgSbModalTitle">Login Admin</h3>
          <p id="lgSbModalDesc">Masuk menggunakan Gmail dan Password yang terdaftar di Supabase Auth.</p>
          <div id="lgSbLoginFields">
            <label class="lg-sb-field">
              Email Gmail Admin
              <input type="email" id="lgAdminEmailInput" autocomplete="username" placeholder="nama@gmail.com" />
            </label>
            <label class="lg-sb-field">
              Password Admin
              <input type="password" id="lgAdminPasswordInput" autocomplete="current-password" placeholder="Masukkan password..." />
            </label>
          </div>
          <div class="lg-sb-status" id="lgSbStatusMsg"></div>
          <div class="lg-sb-actions">
            <button type="button" class="lg-sb-cancel" id="lgSbCancelBtn">Batal</button>
            <button type="button" class="lg-sb-submit" id="lgSbSubmitBtn">Masuk</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
    }

    if (slot.dataset.bound === "1") return;
    slot.dataset.bound = "1";

    const dotsBtn = document.getElementById("lgThreeDotsBtn");
    const popover = document.getElementById("lgDotsPopover");
    const loginBtn = document.getElementById("lgAdminLoginTriggerBtn");
    const cfgBtn = document.getElementById("lgSupabaseCfgTriggerBtn");

    let mode = "login"; // "login" | "config"

    function closePopover() {
      popover.classList.remove("open");
      dotsBtn.setAttribute("aria-expanded", "false");
    }

    function openModal() {
      closePopover();
      mode = "login";
      const titleEl = document.getElementById("lgSbModalTitle");
      const descEl = document.getElementById("lgSbModalDesc");
      const loginFields = document.getElementById("lgSbLoginFields");
      const statusEl = document.getElementById("lgSbStatusMsg");
      const submitBtn = document.getElementById("lgSbSubmitBtn");
      statusEl.textContent = "";
      titleEl.textContent = "Login Admin";
      descEl.textContent = "Masuk menggunakan Gmail dan Password yang terdaftar di Supabase Auth.";
      if (loginFields) loginFields.hidden = false;
      document.getElementById("lgAdminEmailInput").value = "";
      document.getElementById("lgAdminPasswordInput").value = "";
      submitBtn.textContent = "Masuk";
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      setTimeout(() => document.getElementById("lgAdminEmailInput")?.focus(), 40);
    }

    function closeModal() {
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
    }

    dotsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !popover.classList.contains("open");
      popover.classList.toggle("open", willOpen);
      dotsBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#lgTopAdminSlot")) {
        closePopover();
      }
    });

    loginBtn.addEventListener("click", async () => {
      closePopover();
      if (isAdminAuthenticated()) {
        await sbSignOut();
        syncAdminView();
        return;
      }
      openModal("login");
    });

    document.getElementById("lgSbCancelBtn").addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });

    async function submitModal() {
      const statusEl = document.getElementById("lgSbStatusMsg");
      const submitBtn = document.getElementById("lgSbSubmitBtn");
      statusEl.textContent = "";

      const email = (document.getElementById("lgAdminEmailInput").value || "").trim();
      const password = document.getElementById("lgAdminPasswordInput").value || "";
      if (!email || !password) {
        statusEl.textContent = "Isi Gmail dan password admin terlebih dahulu.";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Memeriksa...";
      try {
        await sbSignInWithEmail(email, password);
        syncAdminView();
        closeModal();
      } catch (err) {
        statusEl.textContent = err?.message || "Gagal login admin.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Masuk";
      }
    }

    document.getElementById("lgSbSubmitBtn").addEventListener("click", submitModal);
    backdrop.addEventListener("keydown", (e) => {
      if (!backdrop.classList.contains("open")) return;
      if (e.key === "Enter" && e.target && e.target.tagName === "INPUT") {
        e.preventDefault();
        submitModal();
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      }
    });
  }


  // Block any edit trigger if not authenticated as admin
  document.addEventListener("click", (e) => {
    if (isAdminAuthenticated()) return;
    const editTrigger = e.target.closest(
      "#openEditorBtn, .quick-edit-btn, #editorDrawer, #openDestinationEditor, .destination-edit-trigger, #destinationEditor, #quickAddPlaceBtn, #openCityEditor, #cityEditorModal, .city-card-quick-actions button, #shopEditorToggle, #shopEditor, #lgTextEditFab, #lgTextEditBar"
    );
    if (editTrigger) {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById("lgAdminLoginTriggerBtn")?.click();
    }
  }, true);

  // Sync changes to Supabase automatically when localStorage updates by authenticated admin
  let syncTimer = null;
  function scheduleSupabaseSync() {
    if (!isAdminAuthenticated() || !hasSupabaseCfg()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      const res = await pushToSupabase();
      if (!res.ok && res.reason === "db_error") {
        console.warn("Gagal sinkron ke Supabase:", res.message);
      }
    }, 350);
  }

  const origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (key, value) {
    origSetItem(key, value);
    if (
      key === "liquid_glass_bio_data_v1" ||
      key === "liquid_glass_destinations_v1" ||
      key === "liquid_glass_city_places_v1" ||
      key === "liquid_glass_city_categories_by_city_v1" ||
      key === "liquid_glass_manual_texts_v1"
    ) {
      scheduleSupabaseSync();
    }
  };

  window.LiquidGlassSupabaseAdmin = {
    isAdminAuthenticated,
    pullFromSupabase,
    pushToSupabase,
    getCfg,
    saveCfg
  };

  async function init() {
    injectAdminStyles();
    buildAdminUI();
    syncAdminView();

    if (hasSupabaseCfg()) {
      await sbRefreshOrVerifySession();
      syncAdminView();
      const remoteRow = await pullFromSupabase();
      if (remoteRow) {
        const sig = JSON.stringify(remoteRow.updated_at || "") + "::" + String((remoteRow.bio_data?.name || "")) + "::" + String((remoteRow.bio_data?.bio || "")).length;
        const alreadyApplied = sessionStorage.getItem("lg_last_remote_sig") === sig;
        const localHasBio = Boolean(localStorage.getItem("liquid_glass_bio_data_v1") || localStorage.getItem("liquid_glass_bio_permanent_v1"));
        if (applyRemoteSnapshotToLocal(remoteRow) && !alreadyApplied && !localHasBio) {
          sessionStorage.setItem("lg_last_remote_sig", sig);
          location.reload();
          return;
        }
        sessionStorage.setItem("lg_last_remote_sig", sig);
      }
    }

    // Lepas lapisan anti-flash setelah status sesi diverifikasi dan seluruh kontrol disinkronkan.
    document.documentElement.classList.remove("lg-admin-pending");
    syncAdminView();

    const observer = new MutationObserver((mutations) => {
      const onlyOwnNodes = mutations.every((m) => {
        const target = m.target;
        if (!target) return true;
        const el = target.nodeType === 1 ? target : target.parentElement;
        if (!el) return true;
        return Boolean(el.closest && el.closest("#lgTopAdminSlot, #lgSbModalBackdrop"));
      });
      if (onlyOwnNodes) return;
      syncAdminView();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
