const STORAGE_KEY = "liquid_glass_bio_data_v1";
const PERMANENT_BACKUP_KEY = "liquid_glass_bio_permanent_v1";

const DEFAULT_DATA = {
  topHeaderLabel: "My space",
  badgeText: "Profil",
  avatar: "",
  name: "Fahmi Setiawan",
  handle: "@fahmisetiawan",
  emailLabel: "Gmail",
  emailValue: "fahmi.setiawan@gmail.com",
  phoneLabel: "No Handphone",
  phoneValue: "+6281234567890",
  bio: "Tech Enthusiast • UI/UX Designer • Photography Lover 📷",
  status: "Aktif • Terbuka untuk kolaborasi",
  socials: [
    { id: "ig", platform: "Instagram", icon: "instagram", url: "https://instagram.com" },
    { id: "fb", platform: "Facebook", icon: "facebook", url: "https://facebook.com" },
    { id: "x", platform: "X", icon: "x", url: "https://x.com" },
    { id: "tt", platform: "TikTok", icon: "tiktok", url: "https://tiktok.com" },
    { id: "pin", platform: "Pinterest", icon: "pinterest", url: "https://pinterest.com" },
    { id: "in", platform: "LinkedIn", icon: "linkedin", url: "https://linkedin.com" }
  ],
  stores: [
    {
      id: "shopee",
      name: "Shopee",
      brandIcon: "shopee",
      bagStyle: "glow-orange",
      description: "Belanja hemat, gratis ongkir, promo...",
      url: "https://shopee.co.id"
    },
    {
      id: "tiktok",
      name: "TikTok",
      brandIcon: "tiktok",
      bagStyle: "glass",
      description: "Live shopping, video seru, tren produk...",
      url: "https://www.tiktok.com/shop"
    },
    {
      id: "blibli",
      name: "Blibli",
      brandIcon: "blibli",
      bagStyle: "glass",
      description: "Belanja original, gratis ongkir, cicilan 0%...",
      url: "https://www.blibli.com"
    },
    {
      id: "lazada",
      name: "Lazada",
      brandIcon: "lazada",
      bagStyle: "glass",
      description: "Diskon terbesar, pengiriman cepat, voucher...",
      url: "https://www.lazada.co.id"
    }
  ],
  categories: [
    {
      id: "destinasi",
      label: "Destinasi Favorit",
      icon: "pin",
      links: [
        { title: "Gunung Rinjani, Lombok", subtitle: "Spot sunrise & trekking favorit", url: "https://maps.google.com/?q=Gunung+Rinjani" },
        { title: "Danau Toba, Sumatera Utara", subtitle: "Pemandangan danau vulkanik", url: "https://maps.google.com/?q=Danau+Toba" }
      ]
    },
    {
      id: "profil-saya",
      label: "Profil Saya",
      icon: "user",
      targetPage: "index.html",
      links: [
        { title: "Portofolio UI/UX & Desain", subtitle: "Kumpulan studi kasus & proyek", url: "https://dribbble.com" },
        { title: "Galeri Fotografi", subtitle: "Koleksi foto lanskap & alam", url: "https://unsplash.com" }
      ]
    },
    {
      id: "affiliate",
      label: "Affiliate Saya",
      icon: "bag",
      targetPage: "ecommerce.html",
      links: [
        { title: "Rekomendasi Gear Kamera & Tripod", subtitle: "Link afiliasi perlengkapan konten", url: "https://tokopedia.com" },
        { title: "Setup Desk & Meja Kerja", subtitle: "Rekomendasi aksesoris harian", url: "https://shopee.co.id" }
      ]
    }
  ],
  background: {
    type: "default",
    src: "",
    fit: "cover",
    position: "center center",
    overlay: 28
  },
  appearance: {
    glassBlur: 18,
    glassAlpha: 16,
    fontScale: 100,
    accentColor: "#c7d8ff",
    textColor: "#ffffff"
  }
};

let runtimeMedia = {
  avatarUrl: "",
  bgUrl: "",
  bgType: ""
};

let savedState = loadSavedState();
let draftState = cloneData(savedState);

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(PERMANENT_BACKUP_KEY);
    if (!raw) return cloneData(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return {
      ...cloneData(DEFAULT_DATA),
      ...parsed,
      stores: Array.isArray(parsed.stores) && parsed.stores.length ? parsed.stores : cloneData(DEFAULT_DATA.stores),
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : cloneData(DEFAULT_DATA.categories),
      background: { ...cloneData(DEFAULT_DATA.background), ...(parsed.background || {}) },
      appearance: { ...cloneData(DEFAULT_DATA.appearance), ...(parsed.appearance || {}) }
    };
  } catch (err) {
    console.warn("Gagal membaca localStorage:", err);
    return cloneData(DEFAULT_DATA);
  }
}


function persistState(data) {
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, serialized);
    try {
      localStorage.setItem(PERMANENT_BACKUP_KEY, serialized);
    } catch (_) {}
    if (window.LiquidGlassSupabaseAdmin && typeof window.LiquidGlassSupabaseAdmin.pushToSupabase === "function") {
      window.LiquidGlassSupabaseAdmin.pushToSupabase().catch(() => {});
    }
    return true;
  } catch (err) {
    try {
      const lite = cloneData(data);
      if (lite.avatar && lite.avatar.startsWith("data:")) lite.avatar = "";
      if (lite.background.src && lite.background.src.startsWith("data:")) lite.background.src = "";
      const liteSerialized = JSON.stringify(lite);
      localStorage.setItem(STORAGE_KEY, liteSerialized);
      try {
        localStorage.setItem(PERMANENT_BACKUP_KEY, liteSerialized);
      } catch (_) {}
      if (window.LiquidGlassSupabaseAdmin && typeof window.LiquidGlassSupabaseAdmin.pushToSupabase === "function") {
        window.LiquidGlassSupabaseAdmin.pushToSupabase().catch(() => {});
      }
      return "partial";
    } catch (_) {
      return false;
    }
  }
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

function renderBrandBadgeIcon(iconKey, titleText) {
  const key = (iconKey || titleText || "").trim().toLowerCase();
  if (key.includes("shopee")) {
    return `<svg viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#ee4d2d"/><path d="M16 7.5c-2.2 0-4 1.8-4 4h-3v13.5h14V11.5h-3c0-2.2-1.8-4-4-4zm0 1.8c1.2 0 2.2 1 2.2 2.2h-4.4c0-1.2 1-2.2 2.2-2.2zm2.4 7.5c0-1.1-1-1.8-2.4-1.8-1.3 0-2.2.6-2.2 1.5 0 .9.8 1.3 2.1 1.6 1.6.3 2.7.9 2.7 2.3 0 1.4-1.2 2.4-2.8 2.4-1.5 0-2.7-.7-3.1-1.7l1.2-.8c.3.6.9 1 1.9 1 1 0 1.5-.4 1.5-1 0-.7-.6-1.1-2-1.4-1.5-.3-2.6-.9-2.6-2.4 0-1.3 1.2-2.3 2.8-2.3 1.3 0 2.4.5 2.9 1.4l-1.2.7z" fill="#fff"/></svg>`;
  }
  if (key.includes("tiktok")) {
    return `<svg viewBox="0 0 32 32"><path d="M21.8 6.2c.7 2.3 2.2 4 4.5 4.6v3.6c-1.7 0-3.2-.5-4.5-1.4v8a7.3 7.3 0 1 1-7.3-7.3c.5 0 1 .1 1.5.2v3.7a3.7 3.7 0 1 0 2.3 3.4V6.2h3.6z" fill="#111827" stroke="#ffffff" stroke-width="1.2"/></svg>`;
  }
  if (key.includes("blibli")) {
    return `<svg viewBox="0 0 32 32"><rect x="4" y="9" width="24" height="19" rx="5" fill="#0095da"/><path d="M11.5 9a4.5 4.5 0 0 1 9 0" fill="none" stroke="#ffcb05" stroke-width="2.4" stroke-linecap="round"/><circle cx="12.5" cy="18.5" r="1.4" fill="#fff"/><circle cx="19.5" cy="18.5" r="1.4" fill="#fff"/><path d="M12.5 22c1 1.2 2.2 1.7 3.5 1.7s2.5-.5 3.5-1.7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="6.5" r="2" fill="#ed1c24"/><circle cx="22" cy="6.5" r="2" fill="#8cc63f"/></svg>`;
  }
  if (key.includes("lazada")) {
    return `<svg viewBox="0 0 32 32"><path d="M16 27.5C9.5 23 4 17.5 4 11.5 4 7.9 6.8 5 10.3 5c2.3 0 4.4 1.2 5.7 3.1C17.3 6.2 19.4 5 21.7 5 25.2 5 28 7.9 28 11.5c0 6-5.5 11.5-12 16z" fill="url(#lazGrad)"/><defs><linearGradient id="lazGrad" x1="4" y1="5" x2="28" y2="27" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ff5a26"/><stop offset="55%" stop-color="#ff1e7a"/><stop offset="100%" stop-color="#7c2ae8"/></linearGradient></defs></svg>`;
  }
  if (key.trim().startsWith("<svg")) return key;
  return `<span>${escapeHtml(iconKey || "🛍️")}</span>`;
}

function renderSocialIcon(iconKey) {
  const key = (iconKey || "").trim().toLowerCase();
  const svgs = {
    instagram: `<svg viewBox="0 0 24 24"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25zM12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,
    facebook: `<svg viewBox="0 0 24 24"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.2h2.8V22h3.2z"/></svg>`,
    x: `<svg viewBox="0 0 24 24"><path d="M17.5 3h2.9l-6.3 7.2L21.5 21h-5.8l-4.5-5.9L6 21H3.1l6.8-7.8L2.8 3h5.9l4.1 5.4L17.5 3zm-1 16.2h1.6L7.9 4.7H6.2l10.3 14.5z"/></svg>`,
    twitter: `<svg viewBox="0 0 24 24"><path d="M17.5 3h2.9l-6.3 7.2L21.5 21h-5.8l-4.5-5.9L6 21H3.1l6.8-7.8L2.8 3h5.9l4.1 5.4L17.5 3zm-1 16.2h1.6L7.9 4.7H6.2l10.3 14.5z"/></svg>`,
    tiktok: `<svg viewBox="0 0 24 24"><path d="M16.6 3c.5 1.8 1.6 3.1 3.4 3.6v2.8c-1.3 0-2.5-.4-3.5-1.1v6.2a5.7 5.7 0 1 1-5.7-5.7c.4 0 .8 0 1.2.1v2.9a2.9 2.9 0 1 0 1.8 2.7V3h2.8z"/></svg>`,
    pinterest: `<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.6 19.3c0-.8 0-1.8.2-2.7l1.3-5.4s-.3-.7-.3-1.7c0-1.6.9-2.8 2.1-2.8 1 0 1.5.7 1.5 1.6 0 1-.6 2.5-1 3.9-.3 1.2.6 2.1 1.7 2.1 2.1 0 3.7-2.2 3.7-5.3 0-2.8-2-4.7-4.8-4.7-3.3 0-5.2 2.5-5.2 5 0 1 .4 2 .9 2.6.1.1.1.2.1.4l-.3 1.4c-.1.2-.2.3-.4.2-1.5-.7-2.4-2.9-2.4-4.7 0-3.8 2.8-7.3 8-7.3 4.2 0 7.5 3 7.5 7 0 4.2-2.6 7.5-6.3 7.5-1.2 0-2.4-.6-2.8-1.4l-.8 2.9c-.3 1.1-1 2.4-1.5 3.2A10 10 0 1 0 12 2z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24"><path d="M6.9 8.5H3.8V19h3.1V8.5zM5.3 4a1.8 1.8 0 1 0 0 3.6A1.8 1.8 0 0 0 5.3 4zM20.2 13c0-2.9-1.5-4.7-4.1-4.7-1.9 0-2.8 1-3.3 1.8V8.5h-3.1V19h3.1v-5.5c0-1.5.3-2.9 2.1-2.9s1.9 1.6 1.9 3V19h3.1V13z"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5.7 14.1c-.2.7-1.4 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-.9-.3-1.6-.6-2.8-1.2-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.2.6.9 2.2 1 2.3.1.2.1.4 0 .6-.1.2-.2.3-.3.5l-.5.5c-.2.2-.3.4-.1.7.2.3.9 1.5 1.9 2.4 1.3 1.2 2.4 1.5 2.7 1.7.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.9.9 2.2 1.1.3.1.5.2.6.4.1.2.1.9-.1 1.5z"/></svg>`,
    telegram: `<svg viewBox="0 0 24 24"><path d="M21.2 4.4L2.9 11.5c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 10.9-6.9c.5-.3 1-.1.6.2l-8.8 8-.3 4.8c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.2-.4-1.8-1.5-1.3z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.9 2.9 0 0 0-2-2.1C17.8 4.6 12 4.6 12 4.6s-5.8 0-7.6.5a2.9 2.9 0 0 0-2 2.1A30 30 0 0 0 2 12a30 30 0 0 0 .4 4.8 2.9 2.9 0 0 0 2 2.1c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.9 2.9 0 0 0 2-2.1A30 30 0 0 0 22 12a30 30 0 0 0-.4-4.8zM10 15.1V8.9l5.3 3.1-5.3 3.1z"/></svg>`,
    github: `<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>`
  };

  if (svgs[key]) return svgs[key];
  if (key.trim().startsWith("<svg")) return key;
  return `<span>${escapeHtml(iconKey || "🔗")}</span>`;
}

function renderCategoryIcon(iconKey) {
  const key = (iconKey || "").trim().toLowerCase();
  if (key === "pin" || key === "location" || key === "map") {
    return `<svg viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`;
  }
  if (key === "user" || key === "profile" || key === "person") {
    return `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.6 3.6-6 8-6s8 2.4 8 6"/></svg>`;
  }
  if (key === "bag" || key === "shop" || key === "store" || key === "affiliate") {
    return `<svg viewBox="0 0 24 24"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>`;
  }
  return `<span>${escapeHtml(iconKey || "✨")}</span>`;
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizeUrl(url) {
  const trimmed = (url || "").trim();
  if (!trimmed) return "#";
  if (/^(https?:\/\/|mailto:|tel:|#|\.\/|[a-zA-Z0-9_-]+\.html)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isAffiliateCategory(cat) {
  const id = (cat.id || "").toLowerCase();
  const label = (cat.label || "").toLowerCase();
  return cat.targetPage === "ecommerce.html" || id.includes("affiliate") || label.includes("affiliate");
}

function isProfileCategory(cat) {
  const id = (cat.id || "").toLowerCase();
  const label = (cat.label || "").toLowerCase();
  return cat.targetPage === "index.html" || id.includes("profil-saya") || label.includes("profil saya");
}

function renderSharedBackgroundAndAppearance(data) {
  const root = document.documentElement;
  root.style.setProperty("--glass-blur", `${data.appearance.glassBlur}px`);
  root.style.setProperty("--glass-alpha", (data.appearance.glassAlpha / 100).toFixed(2));
  root.style.setProperty("--font-scale", (data.appearance.fontScale / 100).toFixed(2));
  root.style.setProperty("--accent-color", data.appearance.accentColor);
  root.style.setProperty("--text-color", data.appearance.textColor);

  const bgImg = document.getElementById("bgImage");
  const bgVideo = document.getElementById("bgVideo");
  const bgStage = document.getElementById("bgStage");
  const bgOverlay = document.getElementById("bgOverlay");

  root.style.setProperty("--bg-fit", data.background.fit || "cover");
  root.style.setProperty("--bg-pos", data.background.position || "center center");
  if (bgOverlay) {
    bgOverlay.style.background = `rgba(8, 14, 28, ${(data.background.overlay / 100).toFixed(2)})`;
  }

  const activeBgSrc = runtimeMedia.bgUrl || data.background.src;
  const activeBgType = runtimeMedia.bgUrl ? runtimeMedia.bgType : data.background.type;

  if (bgImg && bgVideo && bgStage) {
    bgImg.classList.remove("active");
    bgVideo.classList.remove("active");
    bgVideo.removeAttribute("src");

    if (activeBgType === "video" && activeBgSrc) {
      bgVideo.src = activeBgSrc;
      bgVideo.classList.add("active");
      bgStage.style.setProperty("--default-mountain-opacity", "0");
    } else if (activeBgType === "image" && activeBgSrc) {
      bgImg.src = activeBgSrc;
      bgImg.classList.add("active");
      bgStage.style.setProperty("--default-mountain-opacity", "0");
    } else {
      bgStage.style.setProperty("--default-mountain-opacity", "0.55");
    }
  }

  const bottomNav = document.getElementById("bottomNav");
  if (bottomNav) {
    bottomNav.innerHTML = "";
    const cats = data.categories || [];
    bottomNav.style.gridTemplateColumns = `repeat(${Math.max(cats.length, 1)}, minmax(0, 1fr))`;

    cats.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bottom-nav-item";
      btn.innerHTML = `
        <span class="bottom-nav-icon">${renderCategoryIcon(cat.icon)}</span>
        <span class="bottom-nav-label">${escapeHtml(cat.label || "Menu")}</span>
      `;
      btn.addEventListener("click", () => {
        if (isAffiliateCategory(cat)) {
          navigateWithMenuAnim("ecommerce.html", btn);
          return;
        }
        const catId = (cat.id || "").toLowerCase();
        const catLabel = (cat.label || "").toLowerCase();
        if (catId.includes("destinasi") || catLabel.includes("destinasi")) {
          navigateWithMenuAnim("destinations.html", btn);
          return;
        }
        if (isProfileCategory(cat) && document.body.dataset.page !== "profile") {
          navigateWithMenuAnim("index.html", btn);
          return;
        }
        btn.classList.remove("is-nav-switching");
        void btn.offsetWidth;
        btn.classList.add("is-nav-switching");
        openCategoryModal(cat);
      });
      bottomNav.appendChild(btn);
    });
  }
}


function navigateWithMenuAnim(targetUrl, sourceEl) {
  if (sourceEl) {
    sourceEl.classList.remove("is-nav-switching");
    void sourceEl.offsetWidth;
    sourceEl.classList.add("is-nav-switching");
  }
  const currentNorm = (window.location.pathname.split("/").pop() || "index.html").split("?")[0];
  const targetNorm = String(targetUrl || "").split("?")[0];
  if (targetNorm && targetNorm === currentNorm && !targetUrl.includes("?")) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const mainContainer = document.querySelector(".app-shell, .ecom-app, .destination-app, .city-app, .shop-shell");
  if (mainContainer) {
    mainContainer.style.transition = "opacity 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)";
    mainContainer.style.opacity = "0";
    mainContainer.style.transform = "translateY(-5px)";
  }
  setTimeout(() => {
    window.location.href = targetUrl;
  }, 150);
}

function renderEcommerceUI(data) {
  document.title = `E-Commerce — ${data.topHeaderLabel || "My space"}`;
  const topTitle = document.getElementById("ecomTopTitle");
  if (topTitle) topTitle.textContent = data.topHeaderLabel || "My space";

  const grid = document.getElementById("ecomGrid");
  if (!grid) return;
  grid.innerHTML = "";

  (data.stores || []).forEach((store) => {
    const card = document.createElement("article");
    card.className = "ecom-card";
    card.style.cursor = "pointer";
    const shopHref = `shop.html?store=${encodeURIComponent(store.id || store.name || "store")}`;
    card.setAttribute("role", "link");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Buka Shop ${store.name || "Store"}`);

    card.innerHTML = `
      <div>
        <div class="ecom-card-top">
          <span class="ecom-brand-badge">${renderBrandBadgeIcon(store.brandIcon, store.name)}</span>
          <h2 class="ecom-card-title">${escapeHtml(store.name || "Store")}</h2>
        </div>
        <p class="ecom-card-desc">${escapeHtml(store.description || "")}</p>
      </div>
      <div class="ecom-card-bottom">
        <a class="ecom-more-link" href="${shopHref}">
          <span>BUKA SHOP</span>
          <span>↗</span>
        </a>
      </div>
    `;

    card.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      window.location.href = shopHref;
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        window.location.href = shopHref;
      }
    });

    grid.appendChild(card);
  });
}
function renderBioUI(data) {
  renderSharedBackgroundAndAppearance(data);

  if (document.body.dataset.page === "ecommerce") {
    renderEcommerceUI(data);
    return;
  }

  document.title = `${data.badgeText || "Profil"} — ${data.name || "Pengguna"}`;
  const badgeEl = document.getElementById("topBadgeText");
  if (badgeEl) badgeEl.textContent = data.badgeText || "Profil";

  const avatarImg = document.getElementById("profileAvatar");
  if (avatarImg) {
    const activeAvatar = runtimeMedia.avatarUrl || data.avatar;
    if (activeAvatar) {
      avatarImg.src = activeAvatar;
    } else {
      avatarImg.src =
        "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23e5e7eb'/%3E%3Cstop offset='100%25' stop-color='%239ca3af'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23g)'/%3E%3Ccircle cx='200' cy='150' r='68' fill='%23374151'/%3E%3Cpath d='M78 358c12-66 62-104 122-104s110 38 122 104' fill='%23374151'/%3E%3C/svg%3E";
    }
  }

  const nameEl = document.getElementById("profileName");
  const handleEl = document.getElementById("profileHandle");
  if (nameEl) nameEl.textContent = data.name || "";
  if (handleEl) handleEl.textContent = data.handle || "";

  const emailBtn = document.getElementById("emailBtn");
  const emailLabel = document.getElementById("emailBtnLabel");
  if (emailBtn && emailLabel) {
    emailLabel.textContent = data.emailLabel || "Gmail";
    const cleanEmail = (data.emailValue || "").trim();
    emailBtn.href = cleanEmail ? `mailto:${cleanEmail}` : "#";
  }

  const phoneBtn = document.getElementById("phoneBtn");
  const phoneLabel = document.getElementById("phoneBtnLabel");
  if (phoneBtn && phoneLabel) {
    phoneLabel.textContent = data.phoneLabel || "No Handphone";
    const cleanPhone = (data.phoneValue || "").replace(/[^\d+]/g, "");
    phoneBtn.href = cleanPhone ? `tel:${cleanPhone}` : "#";
  }

  const bioEl = document.getElementById("profileBio");
  if (bioEl) {
    const bioText = [data.bio, data.status].filter(Boolean).join(" • ");
    bioEl.textContent = bioText;
  }

  const socialRow = document.getElementById("socialRow");
  if (socialRow) {
    socialRow.innerHTML = "";
    (data.socials || []).forEach((item) => {
      const a = document.createElement("a");
      a.className = "glass-pill social-btn";
      a.href = normalizeUrl(item.url);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.title = item.platform || "Link";
      a.setAttribute("aria-label", item.platform || "Link");
      a.innerHTML = renderSocialIcon(item.icon || item.platform);
      socialRow.appendChild(a);
    });
  }
}

function openCategoryModal(category) {
  const backdrop = document.getElementById("infoModalBackdrop");
  if (!backdrop) return;
  document.getElementById("infoModalTitle").textContent = category.label || "Daftar Link";
  document.getElementById("infoModalSubtitle").textContent = `${(category.links || []).length} tautan tersedia`;

  const body = document.getElementById("infoModalBody");
  body.innerHTML = "";

  if (!category.links || category.links.length === 0) {
    body.innerHTML = `<p class="hint-text">Belum ada link di kategori ini. Buka panel Edit untuk menambah link.</p>`;
  } else {
    category.links.forEach((lnk) => {
      const a = document.createElement("a");
      a.className = "link-item-card";
      a.href = normalizeUrl(lnk.url);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = `
        <div>
          <div class="link-item-title">${escapeHtml(lnk.title || "Tautan")}</div>
          ${lnk.subtitle ? `<div class="link-item-desc">${escapeHtml(lnk.subtitle)}</div>` : ""}
        </div>
        <span>↗</span>
      `;
      body.appendChild(a);
    });
  }

  backdrop.hidden = false;
}

const closeInfoModalBtn = document.getElementById("closeInfoModalBtn");
if (closeInfoModalBtn) {
  closeInfoModalBtn.addEventListener("click", () => {
    document.getElementById("infoModalBackdrop").hidden = true;
  });
}

const infoModalBackdrop = document.getElementById("infoModalBackdrop");
if (infoModalBackdrop) {
  infoModalBackdrop.addEventListener("click", (e) => {
    if (e.target.id === "infoModalBackdrop") {
      e.currentTarget.hidden = true;
    }
  });
}

const editorDrawer = document.getElementById("editorDrawer");

function syncFormFromDraft() {
  document.getElementById("inputTopHeaderLabel").value = draftState.topHeaderLabel || "My space";
  document.getElementById("inputBadgeText").value = draftState.badgeText || "";
  document.getElementById("inputName").value = draftState.name || "";
  document.getElementById("inputUsername").value = draftState.handle || "";
  document.getElementById("inputEmailLabel").value = draftState.emailLabel || "";
  document.getElementById("inputEmailValue").value = draftState.emailValue || "";
  document.getElementById("inputPhoneLabel").value = draftState.phoneLabel || "";
  document.getElementById("inputPhoneValue").value = draftState.phoneValue || "";
  document.getElementById("inputBio").value = draftState.bio || "";
  document.getElementById("inputStatus").value = draftState.status || "";

  document.getElementById("selectBgFit").value = draftState.background.fit || "cover";
  document.getElementById("selectBgPos").value = draftState.background.position || "center center";
  document.getElementById("rangeBgOverlay").value = draftState.background.overlay ?? 28;
  document.getElementById("bgOverlayVal").textContent = `${draftState.background.overlay ?? 28}%`;

  document.getElementById("rangeGlassBlur").value = draftState.appearance.glassBlur ?? 18;
  document.getElementById("glassBlurVal").textContent = `${draftState.appearance.glassBlur ?? 18}px`;

  document.getElementById("rangeGlassAlpha").value = draftState.appearance.glassAlpha ?? 16;
  document.getElementById("glassAlphaVal").textContent = `${draftState.appearance.glassAlpha ?? 16}%`;

  document.getElementById("rangeFontScale").value = draftState.appearance.fontScale ?? 100;
  document.getElementById("fontScaleVal").textContent = `${draftState.appearance.fontScale ?? 100}%`;

  document.getElementById("colorAccent").value = draftState.appearance.accentColor || "#c7d8ff";
  document.getElementById("colorText").value = draftState.appearance.textColor || "#ffffff";

  renderSocialEditorList();
  renderStoreEditorList();
  renderCategoryEditorList();
}

function renderStoreEditorList() {
  const wrap = document.getElementById("storeListEditor");
  if (!wrap) return;
  wrap.innerHTML = "";

  (draftState.stores || []).forEach((st, idx) => {
    const card = document.createElement("div");
    card.className = "sub-card";
    card.innerHTML = `
      <div class="sub-card-top">
        <span class="sub-card-title">Store #${idx + 1}: ${escapeHtml(st.name || "Store")}</span>
        <div class="order-btns">
          <button type="button" class="mini-btn" data-move-st="${idx}" data-dir="-1">↑</button>
          <button type="button" class="mini-btn" data-move-st="${idx}" data-dir="1">↓</button>
          <button type="button" class="mini-btn danger" data-del-st="${idx}">Hapus</button>
        </div>
      </div>
      <div class="field-grid-2">
        <div class="field-group">
          <label>Nama Platform</label>
          <input type="text" data-st-field="name" data-idx="${idx}" value="${escapeHtml(st.name)}" />
        </div>
        <div class="field-group">
          <label>Ikon (shopee/tiktok/blibli/lazada/emoji)</label>
          <input type="text" data-st-field="brandIcon" data-idx="${idx}" value="${escapeHtml(st.brandIcon || st.name)}" />
        </div>
      </div>
      <div class="field-grid-2">
        <div class="field-group">
          <label>Deskripsi Singkat</label>
          <input type="text" data-st-field="description" data-idx="${idx}" value="${escapeHtml(st.description)}" />
        </div>
        <div class="field-group">
          <label>Gaya Tombol Tas</label>
          <select data-st-field="bagStyle" data-idx="${idx}">
            <option value="glow-orange" ${st.bagStyle === "glow-orange" ? "selected" : ""}>Oranye Menyala</option>
            <option value="glass" ${st.bagStyle !== "glow-orange" ? "selected" : ""}>Kaca Transparan</option>
          </select>
        </div>
      </div>
      <div class="field-group">
        <label>URL Affiliate / Toko</label>
        <input type="url" data-st-field="url" data-idx="${idx}" value="${escapeHtml(st.url)}" />
      </div>
    `;
    wrap.appendChild(card);
  });

  wrap.querySelectorAll("[data-st-field]").forEach((inp) => {
    const evt = inp.tagName === "SELECT" ? "change" : "input";
    inp.addEventListener(evt, (e) => {
      const i = Number(e.target.dataset.idx);
      const field = e.target.dataset.stField;
      draftState.stores[i][field] = e.target.value;
      renderBioUI(draftState);
    });
  });

  wrap.querySelectorAll("[data-move-st]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.moveSt);
      const dir = Number(btn.dataset.dir);
      const target = i + dir;
      if (target < 0 || target >= draftState.stores.length) return;
      [draftState.stores[i], draftState.stores[target]] = [draftState.stores[target], draftState.stores[i]];
      renderStoreEditorList();
      renderBioUI(draftState);
    });
  });

  wrap.querySelectorAll("[data-del-st]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.delSt);
      draftState.stores.splice(i, 1);
      renderStoreEditorList();
      renderBioUI(draftState);
      showToast("Kartu e-commerce dihapus dari draft");
    });
  });
}

function renderSocialEditorList() {
  const wrap = document.getElementById("socialListEditor");
  if (!wrap) return;
  wrap.innerHTML = "";

  draftState.socials.forEach((soc, idx) => {
    const card = document.createElement("div");
    card.className = "sub-card";
    card.innerHTML = `
      <div class="sub-card-top">
        <span class="sub-card-title">#${idx + 1} ${escapeHtml(soc.platform || "Sosmed")}</span>
        <div class="order-btns">
          <button type="button" class="mini-btn" data-move-soc="${idx}" data-dir="-1">↑</button>
          <button type="button" class="mini-btn" data-move-soc="${idx}" data-dir="1">↓</button>
          <button type="button" class="mini-btn danger" data-del-soc="${idx}">Hapus</button>
        </div>
      </div>
      <div class="field-grid-2">
        <div class="field-group">
          <label>Nama Platform</label>
          <input type="text" data-soc-field="platform" data-idx="${idx}" value="${escapeHtml(soc.platform)}" />
        </div>
        <div class="field-group">
          <label>Ikon (instagram/tiktok/wa/tg/emoji)</label>
          <input type="text" data-soc-field="icon" data-idx="${idx}" value="${escapeHtml(soc.icon)}" />
        </div>
      </div>
      <div class="field-group">
        <label>URL / Link Tujuan</label>
        <input type="url" data-soc-field="url" data-idx="${idx}" value="${escapeHtml(soc.url)}" />
      </div>
    `;
    wrap.appendChild(card);
  });

  wrap.querySelectorAll("[data-soc-field]").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const i = Number(e.target.dataset.idx);
      const field = e.target.dataset.socField;
      draftState.socials[i][field] = e.target.value;
      renderBioUI(draftState);
    });
  });

  wrap.querySelectorAll("[data-move-soc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.moveSoc);
      const dir = Number(btn.dataset.dir);
      const target = i + dir;
      if (target < 0 || target >= draftState.socials.length) return;
      [draftState.socials[i], draftState.socials[target]] = [draftState.socials[target], draftState.socials[i]];
      renderSocialEditorList();
      renderBioUI(draftState);
    });
  });

  wrap.querySelectorAll("[data-del-soc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.delSoc);
      draftState.socials.splice(i, 1);
      renderSocialEditorList();
      renderBioUI(draftState);
      showToast("Media sosial dihapus dari draft");
    });
  });
}

function renderCategoryEditorList() {
  const wrap = document.getElementById("categoryListEditor");
  if (!wrap) return;
  wrap.innerHTML = "";

  draftState.categories.forEach((cat, cIdx) => {
    const card = document.createElement("div");
    card.className = "sub-card";

    const linksHtml = (cat.links || [])
      .map(
        (lnk, lIdx) => `
        <div class="sub-card" style="background: rgba(0,0,0,0.22); margin-top:0.35rem;">
          <div class="sub-card-top">
            <span class="sub-card-title">Link ${lIdx + 1}</span>
            <button type="button" class="mini-btn danger" data-del-link="${cIdx}:${lIdx}">Hapus Link</button>
          </div>
          <div class="field-grid-2">
            <input type="text" placeholder="Judul tombol" data-lnk-field="title" data-c="${cIdx}" data-l="${lIdx}" value="${escapeHtml(lnk.title)}" />
            <input type="url" placeholder="https://..." data-lnk-field="url" data-c="${cIdx}" data-l="${lIdx}" value="${escapeHtml(lnk.url)}" />
          </div>
          <input type="text" placeholder="Keterangan singkat (opsional)" data-lnk-field="subtitle" data-c="${cIdx}" data-l="${lIdx}" value="${escapeHtml(lnk.subtitle || "")}" />
        </div>
      `
      )
      .join("");

    card.innerHTML = `
      <div class="sub-card-top">
        <span class="sub-card-title">Kolom #${cIdx + 1}: ${escapeHtml(cat.label || "Menu")}</span>
        <div class="order-btns">
          <button type="button" class="mini-btn" data-move-cat="${cIdx}" data-dir="-1">↑</button>
          <button type="button" class="mini-btn" data-move-cat="${cIdx}" data-dir="1">↓</button>
          <button type="button" class="mini-btn danger" data-del-cat="${cIdx}">Hapus</button>
        </div>
      </div>
      <div class="field-grid-2">
        <div class="field-group">
          <label>Label Kolom</label>
          <input type="text" data-cat-field="label" data-c="${cIdx}" value="${escapeHtml(cat.label)}" />
        </div>
        <div class="field-group">
          <label>Ikon (pin / user / bag / emoji)</label>
          <input type="text" data-cat-field="icon" data-c="${cIdx}" value="${escapeHtml(cat.icon)}" />
        </div>
      </div>
      <div>
        <div class="section-head-row">
          <span class="hint-text"><strong>Isi Tombol Link</strong></span>
          <button type="button" class="mini-btn primary" data-add-link="${cIdx}">+ Tambah Link</button>
        </div>
        ${linksHtml}
      </div>
    `;
    wrap.appendChild(card);
  });

  wrap.querySelectorAll("[data-cat-field]").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const c = Number(e.target.dataset.c);
      const field = e.target.dataset.catField;
      draftState.categories[c][field] = e.target.value;
      renderBioUI(draftState);
    });
  });

  wrap.querySelectorAll("[data-lnk-field]").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const c = Number(e.target.dataset.c);
      const l = Number(e.target.dataset.l);
      const field = e.target.dataset.lnkField;
      draftState.categories[c].links[l][field] = e.target.value;
    });
  });

  wrap.querySelectorAll("[data-add-link]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = Number(btn.dataset.addLink);
      draftState.categories[c].links = draftState.categories[c].links || [];
      draftState.categories[c].links.push({
        title: "Link Baru",
        subtitle: "Deskripsi singkat link",
        url: "https://example.com"
      });
      renderCategoryEditorList();
    });
  });

  wrap.querySelectorAll("[data-del-link]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [c, l] = btn.dataset.delLink.split(":").map(Number);
      draftState.categories[c].links.splice(l, 1);
      renderCategoryEditorList();
    });
  });

  wrap.querySelectorAll("[data-move-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = Number(btn.dataset.moveCat);
      const dir = Number(btn.dataset.dir);
      const target = c + dir;
      if (target < 0 || target >= draftState.categories.length) return;
      [draftState.categories[c], draftState.categories[target]] = [
        draftState.categories[target],
        draftState.categories[c]
      ];
      renderCategoryEditorList();
      renderBioUI(draftState);
    });
  });

  wrap.querySelectorAll("[data-del-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = Number(btn.dataset.delCat);
      draftState.categories.splice(c, 1);
      renderCategoryEditorList();
      renderBioUI(draftState);
    });
  });
}

const textBindings = [
  ["inputTopHeaderLabel", "topHeaderLabel"],
  ["inputBadgeText", "badgeText"],
  ["inputName", "name"],
  ["inputUsername", "handle"],
  ["inputEmailLabel", "emailLabel"],
  ["inputEmailValue", "emailValue"],
  ["inputPhoneLabel", "phoneLabel"],
  ["inputPhoneValue", "phoneValue"],
  ["inputBio", "bio"],
  ["inputStatus", "status"]
];

textBindings.forEach(([elId, key]) => {
  const el = document.getElementById(elId);
  if (el) {
    el.addEventListener("input", (e) => {
      draftState[key] = e.target.value;
      renderBioUI(draftState);
    });
  }
});

const inputAvatarFile = document.getElementById("inputAvatarFile");
if (inputAvatarFile) {
  inputAvatarFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    runtimeMedia.avatarUrl = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onload = () => {
      draftState.avatar = reader.result;
      renderBioUI(draftState);
    };
    reader.readAsDataURL(file);
    showToast("Foto profil diperbarui pada pratinjau");
  });
}

const removeAvatarBtn = document.getElementById("removeAvatarBtn");
if (removeAvatarBtn) {
  removeAvatarBtn.addEventListener("click", () => {
    runtimeMedia.avatarUrl = "";
    draftState.avatar = "";
    if (inputAvatarFile) inputAvatarFile.value = "";
    renderBioUI(draftState);
    showToast("Foto profil dihapus");
  });
}

const inputBgImage = document.getElementById("inputBgImage");
if (inputBgImage) {
  inputBgImage.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 2 MB agar tersimpan dan tampil di semua halaman");
      inputBgImage.value = "";
      return;
    }
    runtimeMedia.bgUrl = URL.createObjectURL(file);
    runtimeMedia.bgType = "image";
    draftState.background.type = "image";
    const reader = new FileReader();
    reader.onload = () => {
      draftState.background.src = reader.result;
      renderBioUI(draftState);
    };
    reader.readAsDataURL(file);
    showToast("Foto background diterapkan");
  });
}

const inputBgVideo = document.getElementById("inputBgVideo");
if (inputBgVideo) {
  inputBgVideo.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Ukuran video maksimal 2 MB agar tersimpan dan tampil di semua halaman");
      inputBgVideo.value = "";
      return;
    }
    runtimeMedia.bgUrl = URL.createObjectURL(file);
    runtimeMedia.bgType = "video";
    draftState.background.type = "video";
    const reader = new FileReader();
    reader.onload = () => {
      draftState.background.src = reader.result;
      renderBioUI(draftState);
    };
    reader.readAsDataURL(file);
    renderBioUI(draftState);
    showToast("Video background diterapkan ke pratinjau semua halaman");
  });
}

const clearBgBtn = document.getElementById("clearBgBtn");
if (clearBgBtn) {
  clearBgBtn.addEventListener("click", () => {
    runtimeMedia.bgUrl = "";
    runtimeMedia.bgType = "";
    draftState.background.type = "default";
    draftState.background.src = "";
    if (inputBgImage) inputBgImage.value = "";
    if (inputBgVideo) inputBgVideo.value = "";
    renderBioUI(draftState);
    showToast("Background dikembalikan ke bawaan");
  });
}

const selectBgFit = document.getElementById("selectBgFit");
if (selectBgFit) {
  selectBgFit.addEventListener("change", (e) => {
    draftState.background.fit = e.target.value;
    renderBioUI(draftState);
  });
}

const selectBgPos = document.getElementById("selectBgPos");
if (selectBgPos) {
  selectBgPos.addEventListener("change", (e) => {
    draftState.background.position = e.target.value;
    renderBioUI(draftState);
  });
}

const rangeBgOverlay = document.getElementById("rangeBgOverlay");
if (rangeBgOverlay) {
  rangeBgOverlay.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    draftState.background.overlay = val;
    document.getElementById("bgOverlayVal").textContent = `${val}%`;
    renderBioUI(draftState);
  });
}

const rangeGlassBlur = document.getElementById("rangeGlassBlur");
if (rangeGlassBlur) {
  rangeGlassBlur.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    draftState.appearance.glassBlur = val;
    document.getElementById("glassBlurVal").textContent = `${val}px`;
    renderBioUI(draftState);
  });
}

const rangeGlassAlpha = document.getElementById("rangeGlassAlpha");
if (rangeGlassAlpha) {
  rangeGlassAlpha.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    draftState.appearance.glassAlpha = val;
    document.getElementById("glassAlphaVal").textContent = `${val}%`;
    renderBioUI(draftState);
  });
}

const rangeFontScale = document.getElementById("rangeFontScale");
if (rangeFontScale) {
  rangeFontScale.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    draftState.appearance.fontScale = val;
    document.getElementById("fontScaleVal").textContent = `${val}%`;
    renderBioUI(draftState);
  });
}

const colorAccent = document.getElementById("colorAccent");
if (colorAccent) {
  colorAccent.addEventListener("input", (e) => {
    draftState.appearance.accentColor = e.target.value;
    renderBioUI(draftState);
  });
}

const colorText = document.getElementById("colorText");
if (colorText) {
  colorText.addEventListener("input", (e) => {
    draftState.appearance.textColor = e.target.value;
    renderBioUI(draftState);
  });
}

const addStoreBtn = document.getElementById("addStoreBtn");
if (addStoreBtn) {
  addStoreBtn.addEventListener("click", () => {
    draftState.stores.push({
      id: `store-${Date.now()}`,
      name: "Tokopedia",
      brandIcon: "🛍️",
      bagStyle: "glass",
      description: "Promo pilihan, belanja aman, cashback...",
      url: "https://www.tokopedia.com"
    });
    renderStoreEditorList();
    renderBioUI(draftState);
    showToast("Kartu e-commerce baru ditambahkan");
  });
}

const addSocialBtn = document.getElementById("addSocialBtn");
if (addSocialBtn) {
  addSocialBtn.addEventListener("click", () => {
    draftState.socials.push({
      id: `soc-${Date.now()}`,
      platform: "Website",
      icon: "🌐",
      url: "https://example.com"
    });
    renderSocialEditorList();
    renderBioUI(draftState);
    showToast("Media sosial baru ditambahkan");
  });
}

const addCategoryBtn = document.getElementById("addCategoryBtn");
if (addCategoryBtn) {
  addCategoryBtn.addEventListener("click", () => {
    draftState.categories.push({
      id: `cat-${Date.now()}`,
      label: "Link Baru",
      icon: "✨",
      links: [{ title: "Contoh Link", subtitle: "Keterangan link", url: "https://example.com" }]
    });
    renderCategoryEditorList();
    renderBioUI(draftState);
    showToast("Kolom menu baru ditambahkan");
  });
}

document.querySelectorAll(".editor-tab").forEach((tabBtn) => {
  tabBtn.addEventListener("click", () => {
    const target = tabBtn.dataset.tab;
    document.querySelectorAll(".editor-tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
    tabBtn.classList.add("active");
    document.getElementById(`tab-${target}`).classList.add("active");
  });
});

const openEditorBtn = document.getElementById("openEditorBtn");
if (openEditorBtn) {
  openEditorBtn.addEventListener("click", () => {
    draftState = cloneData(savedState);
    syncFormFromDraft();
    editorDrawer.hidden = false;
  });
}

const closeEditorBtn = document.getElementById("closeEditorBtn");
if (closeEditorBtn) {
  closeEditorBtn.addEventListener("click", () => {
    renderBioUI(savedState);
    editorDrawer.hidden = true;
  });
}

const previewBtn = document.getElementById("previewBtn");
if (previewBtn) {
  previewBtn.addEventListener("click", () => {
    renderBioUI(draftState);
    editorDrawer.hidden = true;
    showToast("Mode pratinjau aktif — klik Edit untuk kembali");
  });
}

const saveBtn = document.getElementById("saveBtn");
if (saveBtn) {
  saveBtn.addEventListener("click", () => {
    savedState = cloneData(draftState);
    const status = persistState(savedState);
    renderBioUI(savedState);
    if (status === true) {
      showToast("Perubahan berhasil disimpan ke LocalStorage");
    } else if (status === "partial") {
      showToast("Data disimpan (media besar aktif di sesi ini)");
    } else {
      showToast("Perubahan diterapkan di sesi ini");
    }
  });
}

const resetBtn = document.getElementById("resetBtn");
if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    savedState = cloneData(DEFAULT_DATA);
    draftState = cloneData(DEFAULT_DATA);
    runtimeMedia = { avatarUrl: "", bgUrl: "", bgType: "" };
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PERMANENT_BACKUP_KEY);
    if (window.LiquidGlassSupabaseAdmin && typeof window.LiquidGlassSupabaseAdmin.pushToSupabase === "function") {
      window.LiquidGlassSupabaseAdmin.pushToSupabase().catch(() => {});
    }
    syncFormFromDraft();
    renderBioUI(savedState);
    showToast("Semua data telah direset ke pengaturan awal");
  });
}

renderBioUI(savedState);
