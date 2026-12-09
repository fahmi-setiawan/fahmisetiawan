(() => {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const city = (params.get("city") || "Medan").trim();
  const province = (params.get("province") || "Sumatera Utara").trim();

  const abbreviations = {
    "Sumatera Utara": "Sumut", "Sumatera Barat": "Sumbar", "Sumatera Selatan": "Sumsel",
    "Jawa Barat": "Jabar", "Jawa Tengah": "Jateng", "Jawa Timur": "Jatim",
    "Kalimantan Timur": "Kaltim", "Kalimantan Barat": "Kalbar", "Kalimantan Selatan": "Kalsel",
    "Sulawesi Selatan": "Sulsel", "Sulawesi Utara": "Sulut", "DKI Jakarta": "DKI Jakarta",
    "DI Yogyakarta": "DIY", "Bali": "Bali", "Banten": "Banten"
  };

  const shortProvince = abbreviations[province] || province;
  $("cityLocation").textContent = `${city}, ${shortProvince}`;
  $("cityEditorCityName").textContent = city;
  document.title = `${city} — Temukan Tempat Wisata & Cafe`;

  const KEY = "liquid_glass_bio_data_v1";
  const PLACES_STORAGE_KEY = "liquid_glass_city_places_v1";
  const CATEGORIES_STORAGE_KEY = "liquid_glass_city_categories_by_city_v1";
  const LEGACY_CATEGORIES_STORAGE_KEY = "liquid_glass_city_categories_v1";
  const DEFAULT_CATEGORIES = [
    "Wisata Alam",
    "Cafe & Kuliner",
    "Wisata Budaya",
    "Spot Foto",
    "Wisata Pantai",
    "Lainnya"
  ];
  const FALLBACK_IMG = "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900";

  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "null");
    const bg = data?.background || {};
    if (bg.overlay != null) $("bgOverlay").style.background = `rgba(8,14,28,${Number(bg.overlay) / 100})`;
    if (bg.src && bg.type === "image") {
      $("bgImage").src = bg.src;
      $("bgImage").style.display = "block";
      $("bgImage").style.objectFit = bg.fit || "cover";
      $("bgImage").style.objectPosition = bg.position || "center center";
      $("bgStage").style.setProperty("--default-mountain-opacity", "0");
    }
    if (bg.src && bg.type === "video") {
      $("bgVideo").src = bg.src;
      $("bgVideo").style.display = "block";
      $("bgStage").style.setProperty("--default-mountain-opacity", "0");
    }
  } catch (e) {}

  const defaultPlacesByCity = {
    "Medan": [
      { id: "medan-1", name: "Istana Maimun", category: "Wisata Budaya", rating: 4.8, description: "Bangunan bersejarah Kesultanan Deli dengan arsitektur ikonik.", image: "https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=900", map: "" },
      { id: "medan-2", name: "Tjong A Fie Mansion", category: "Wisata Budaya", rating: 4.8, description: "Rumah bersejarah dan warisan budaya multikultural di pusat Medan.", image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900", map: "" },
      { id: "medan-3", name: "Merdeka Walk", category: "Cafe & Kuliner", rating: 4.6, description: "Kawasan nongkrong, cafe, dan kuliner malam di pusat kota.", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900", map: "" },
      { id: "medan-4", name: "Ucok Durian", category: "Cafe & Kuliner", rating: 4.7, description: "Spot kuliner durian legendaris yang wajib dicoba di Medan.", image: "https://images.unsplash.com/photo-1551024506-0cc94a3f8b4a?w=900", map: "" },
      { id: "medan-5", name: "Rahmat International Wildlife Museum", category: "Lainnya", rating: 4.8, description: "Museum satwa dan edukasi dengan koleksi lengkap.", image: "https://images.unsplash.com/photo-1535338454770-8be927b5a00b?w=900", map: "" }
    ],
    "Bandung": [
      { id: "bdg-1", name: "Kawah Putih", category: "Wisata Alam", rating: 4.8, description: "Danau kawah vulkanik dengan pemandangan kabut yang khas.", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900", map: "" },
      { id: "bdg-2", name: "Tangkuban Perahu", category: "Wisata Alam", rating: 4.7, description: "Wisata gunung dan kawah aktif dengan udara sejuk.", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900", map: "" },
      { id: "bdg-3", name: "Jalan Braga", category: "Cafe & Kuliner", rating: 4.8, description: "Jalan ikonik penuh cafe estetik dan bangunan bergaya klasik.", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900", map: "" },
      { id: "bdg-4", name: "Tebing Keraton", category: "Spot Foto", rating: 4.7, description: "Pemandangan lautan hutan pinus dari ketinggian.", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900", map: "" }
    ],
    "Pematang Siantar": [
      { id: "siantar-1", name: "Taman Hewan Pematang Siantar", category: "Wisata Alam", rating: 4.6, description: "Kebun binatang dan ruang rekreasi keluarga.", image: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900", map: "" },
      { id: "siantar-2", name: "Vihara Avalokitesvara", category: "Wisata Budaya", rating: 4.8, description: "Destinasi religi dan budaya dengan patung Dewi Kwan Im raksasa.", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900", map: "" },
      { id: "siantar-3", name: "Kawasan Kuliner & Kopi Siantar", category: "Cafe & Kuliner", rating: 4.7, description: "Nikmati kopi klasik, roti ganda, dan kuliner khas kota.", image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900", map: "" }
    ],
    "Samosir": [
      { id: "samosir-1", name: "Bukit Holbung", category: "Wisata Alam", rating: 4.9, description: "Bukit hijau dengan panorama Danau Toba 360 derajat.", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900", map: "" },
      { id: "samosir-2", name: "Pantai Parbaba", category: "Wisata Pantai", rating: 4.7, description: "Pantai pasir putih air tawar di tepi Danau Toba.", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900", map: "" },
      { id: "samosir-3", name: "Desa Tomok", category: "Wisata Budaya", rating: 4.7, description: "Desa wisata sejarah dan budaya Batak Toba.", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900", map: "" },
      { id: "samosir-4", name: "Menara Pandang Tele", category: "Spot Foto", rating: 4.8, description: "Spot foto terbaik melihat Danau Toba dari ketinggian.", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900", map: "" }
    ]
  };

  function getCityKey(cityName) {
    return cityName.trim().toLowerCase();
  }

  function getDefaultForCity(cityName) {
    const matchedKey = Object.keys(defaultPlacesByCity).find(
      k => k.toLowerCase() === cityName.trim().toLowerCase()
    );
    if (matchedKey) {
      return defaultPlacesByCity[matchedKey].map(item => ({ ...item }));
    }
    return [
      {
        id: `custom-${Date.now()}-1`,
        name: `Wisata Alam ${cityName}`,
        category: "Wisata Alam",
        rating: 4.8,
        description: `Temukan pemandangan dan destinasi populer di sekitar ${cityName}.`,
        image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
        map: ""
      },
      {
        id: `custom-${Date.now()}-2`,
        name: `Cafe & Kuliner ${cityName}`,
        category: "Cafe & Kuliner",
        rating: 4.7,
        description: `Nikmati kopi santai dan kuliner favorit di ${cityName}.`,
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900",
        map: ""
      }
    ];
  }

  function loadAllCityPlaces() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PLACES_STORAGE_KEY) || "null");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    } catch (e) {}
    return {};
  }

  let allCityPlaces = loadAllCityPlaces();
  const cityKey = getCityKey(city);

  if (!Array.isArray(allCityPlaces[cityKey])) {
    allCityPlaces[cityKey] = getDefaultForCity(city);
  }

  let places = allCityPlaces[cityKey];

  function saveAllPlaces() {
    allCityPlaces[cityKey] = places;
    try {
      localStorage.setItem(PLACES_STORAGE_KEY, JSON.stringify(allCityPlaces));
    } catch (e) {
      console.warn("Gagal menyimpan ke localStorage:", e);
    }
  }

  saveAllPlaces();

  // --- Helper Multi-Video Sosial Media & Video Wisata ---
  function normalizePlaceVideos(item) {
    const rawList = [];
    if (Array.isArray(item?.videos)) rawList.push(...item.videos);
    if (item?.video) rawList.push(item.video);
    const seen = new Set();
    const result = [];
    rawList.forEach(u => {
      const clean = safeUrl(u);
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        result.push(clean);
      }
    });
    return result;
  }

  function parseSocialVideoUrl(rawUrl) {
    const clean = safeUrl(rawUrl);
    if (!clean) return null;
    try {
      const u = new URL(clean);
      const host = u.hostname.replace(/^www\./, "").toLowerCase();
      const path = u.pathname;

      if (host === "youtu.be") {
        const vid = path.replace(/^\//, "").split("/")[0];
        if (vid) return { platform: "YouTube", embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1`, watchUrl: clean };
      }
      if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
        let vid = u.searchParams.get("v");
        if (!vid) {
          const m = path.match(/\/(?:shorts|embed|v|live)\/([^/?#]+)/);
          if (m) vid = m[1];
        }
        if (vid) return { platform: "YouTube", embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1`, watchUrl: clean };
      }

      if (host.endsWith("tiktok.com")) {
        const m = path.match(/\/video\/(\d+)/);
        if (m) return { platform: "TikTok", embedUrl: `https://www.tiktok.com/embed/v2/${m[1]}`, watchUrl: clean };
        return { platform: "TikTok", embedUrl: "", watchUrl: clean };
      }

      if (host === "instagram.com" || host.endsWith(".instagram.com")) {
        const m = path.match(/\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
        if (m) return { platform: "Instagram", embedUrl: `https://www.instagram.com/p/${m[1]}/embed/`, watchUrl: clean };
        return { platform: "Instagram", embedUrl: "", watchUrl: clean };
      }

      if (host === "facebook.com" || host.endsWith(".facebook.com") || host === "fb.watch") {
        return {
          platform: "Facebook",
          embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(clean)}&show_text=false&autoplay=true`,
          watchUrl: clean
        };
      }

      if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(path)) {
        return { platform: "Video", directUrl: clean, watchUrl: clean };
      }

      return { platform: "Sosial Media", embedUrl: "", watchUrl: clean };
    } catch {
      return null;
    }
  }

  let draftVideos = [];

  function renderDraftVideoList() {
    const listEl = $("placeVideoList");
    if (!listEl) return;
    if (!draftVideos.length) {
      listEl.innerHTML = "";
      return;
    }
    listEl.innerHTML = draftVideos.map((url, idx) => {
      const info = parseSocialVideoUrl(url);
      const badge = info?.platform || "Video";
      return `
        <div class="city-video-chip">
          <div class="city-video-chip-main">
            <span class="city-video-chip-badge">#${idx + 1} ${escapeHTML(badge)}</span>
            <span class="city-video-chip-url" title="${escapeHTML(url)}">${escapeHTML(url)}</span>
          </div>
          <button type="button" class="city-video-chip-remove" data-remove-draft-video="${idx}" aria-label="Hapus link video ${idx + 1}">×</button>
        </div>
      `;
    }).join("");
  }

  function addDraftVideoFromText(rawText) {
    const parts = String(rawText || "")
      .split(/[\n,\s]+/)
      .map(s => s.trim())
      .filter(Boolean);
    let added = 0;
    let invalid = false;
    parts.forEach(part => {
      const valid = safeUrl(part);
      if (!valid) {
        invalid = true;
        return;
      }
      if (!draftVideos.includes(valid)) {
        draftVideos.push(valid);
        added++;
      }
    });
    renderDraftVideoList();
    return { added, invalid };
  }

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const safeUrl = value => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    if (raw.startsWith("data:image/")) return raw;
    try {
      const u = new URL(raw);
      return ["http:", "https:"].includes(u.protocol) ? u.href : "";
    } catch {
      return "";
    }
  };

  function sanitizeCategoryList(list) {
    if (!Array.isArray(list)) return [];
    const cleaned = [];
    list.forEach(c => {
      const val = String(c || "").trim().replace(/\s+/g, " ");
      if (val && val.toLowerCase() !== "semua" && !cleaned.some(x => x.toLowerCase() === val.toLowerCase())) {
        cleaned.push(val);
      }
    });
    return cleaned;
  }

  function loadAllCityCategories() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CATEGORIES_STORAGE_KEY) || "null");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {}
    return {};
  }

  let allCityCategories = loadAllCityCategories();

  if (!Array.isArray(allCityCategories[cityKey])) {
    let initialCats = [...DEFAULT_CATEGORIES];
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_CATEGORIES_STORAGE_KEY) || "null");
      const cleanedLegacy = sanitizeCategoryList(legacy);
      if (cleanedLegacy.length) {
        initialCats = cleanedLegacy;
      }
    } catch (e) {}
    allCityCategories[cityKey] = initialCats;
  }

  let categories = sanitizeCategoryList(allCityCategories[cityKey]);
  if (!categories.length) {
    categories = [...DEFAULT_CATEGORIES];
  }

  // Pastikan kategori dari tempat yang ada di kota ini saja yang ikut terdaftar
  places.forEach(p => {
    const c = String(p.category || "").trim().replace(/\s+/g, " ");
    if (c && c.toLowerCase() !== "semua" && !categories.some(x => x.toLowerCase() === c.toLowerCase())) {
      categories.push(c);
    }
  });

  function saveCategories() {
    allCityCategories[cityKey] = categories;
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(allCityCategories));
    } catch (e) {
      console.warn("Gagal menyimpan kategori ke localStorage:", e);
    }
  }

  saveCategories();

  let category = "Semua";
  const grid = $("cityPlaces");
  const manageList = $("cityManageList");

  function syncCategoryUI(selectedFormValue = "") {
    if (!categories.includes(category) && category !== "Semua") {
      category = "Semua";
    }

    const nav = $("cityCategories");
    nav.innerHTML = [
      `<button type="button" class="${category === "Semua" ? "active" : ""}" data-category="Semua">Semua</button>`,
      ...categories.map(cat =>
        `<button type="button" class="${category === cat ? "active" : ""}" data-category="${escapeHTML(cat)}">${escapeHTML(cat)}</button>`
      )
    ].join("");

    const select = $("placeCategory");
    const targetVal = selectedFormValue || (categories.includes("Cafe & Kuliner") ? "Cafe & Kuliner" : categories[0] || "Lainnya");
    select.innerHTML = categories.map(cat =>
      `<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`
    ).join("");
    if (categories.includes(targetVal)) {
      select.value = targetVal;
    }

    $("cityCategoryCount").textContent = `${categories.length} kategori`;
    const catListEl = $("cityCategoryList");
    catListEl.innerHTML = categories.map(cat => `
      <span class="city-category-chip">
        <span>${escapeHTML(cat)}</span>
        <button type="button" data-delete-category="${escapeHTML(cat)}" title="Hapus kategori ${escapeHTML(cat)}" aria-label="Hapus kategori ${escapeHTML(cat)}">×</button>
      </span>
    `).join("");
  }

  function render() {
    const q = $("citySearch").value.trim().toLowerCase();
    const filtered = places.filter(p => {
      const matchCat = category === "Semua" || p.category === category;
      const haystack = `${p.name} ${p.category} ${p.description}`.toLowerCase();
      return matchCat && haystack.includes(q);
    });

    $("cityResultCount").textContent = `${filtered.length} tempat`;
    $("cityManageCount").textContent = `${places.length} tempat tersimpan`;

    grid.innerHTML = filtered.length
      ? filtered.map(p => {
          const imgSrc = safeUrl(p.image) || FALLBACK_IMG;
          const mapHref = safeUrl(p.map) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + " " + city)}`;
          const ratingBadge = p.rating ? `<span class="city-place-rating">★ ${Number(p.rating).toFixed(1)}</span>` : "";

          return `
            <article class="city-place-card" data-id="${escapeHTML(p.id)}">
              <div class="city-card-quick-actions">
                <button type="button" class="city-card-edit-btn" data-edit-place="${escapeHTML(p.id)}" title="Edit tempat ini">✎ Edit</button>
                <button type="button" class="city-card-del-btn" data-delete-place="${escapeHTML(p.id)}" title="Hapus tempat ini">Hapus</button>
              </div>
              <a class="city-place-media" target="_blank" rel="noopener noreferrer" href="${escapeHTML(mapHref)}">
                <img loading="lazy" src="${escapeHTML(imgSrc)}" alt="${escapeHTML(p.name)}" onerror="this.src='${FALLBACK_IMG}'" />
                ${ratingBadge}
                ${(() => {
                  const vids = normalizePlaceVideos(p);
                  if (!vids.length) return "";
                  const label = vids.length > 1 ? `▶ ${vids.length} Video Wisata` : `▶ Video ${parseSocialVideoUrl(vids[0])?.platform || "Wisata"}`;
                  return `<span class="city-video-badge">${escapeHTML(label)}</span>`;
                })()}
              </a>
              <div class="city-place-info">
                <small>${escapeHTML(p.category)}</small>
                <h3><a target="_blank" rel="noopener noreferrer" href="${escapeHTML(mapHref)}">${escapeHTML(p.name)}</a></h3>
                <p>${escapeHTML(p.description)}</p>
                <div class="city-place-card-footer">
                  <div class="city-card-actions-row">
                    ${(() => {
                      const vids = normalizePlaceVideos(p);
                      if (!vids.length) return "";
                      const btnText = vids.length > 1 ? `▶ Tonton Video (${vids.length})` : "▶ Tonton Video";
                      return `<button type="button" class="city-watch-video-btn" data-watch-video="${escapeHTML(p.id)}">${escapeHTML(btnText)}</button>`;
                    })()}
                    <a class="city-map-cta" target="_blank" rel="noopener noreferrer" href="${escapeHTML(mapHref)}">Lihat di Maps ↗</a>
                  </div>
                </div>
              </div>
            </article>
          `;
        }).join("")
      : '<p class="city-empty">Belum ada tempat wisata atau cafe yang cocok. Klik <strong>+ Tambah Tempat</strong> untuk menambah baru.</p>';

    manageList.innerHTML = places.length
      ? places.map(p => {
          const imgSrc = safeUrl(p.image) || FALLBACK_IMG;
          return `
            <div class="city-manage-item">
              <div class="city-manage-item-info">
                <img class="city-manage-thumb" src="${escapeHTML(imgSrc)}" alt="${escapeHTML(p.name)}" onerror="this.src='${FALLBACK_IMG}'" />
                <div class="city-manage-text">
                  <strong>${escapeHTML(p.name)}</strong>
                  <small>${escapeHTML(p.category)}${p.rating ? ` • ★ ${Number(p.rating).toFixed(1)}` : ""}</small>
                  <span>${escapeHTML(p.description)}</span>
                </div>
              </div>
              <div class="city-manage-actions">
                <button type="button" data-edit-place="${escapeHTML(p.id)}">Edit</button>
                <button type="button" data-delete-place="${escapeHTML(p.id)}">Hapus</button>
              </div>
            </div>
          `;
        }).join("")
      : '<p class="city-empty" style="color:#173052">Daftar masih kosong. Klik tab <strong>+ Tambah Tempat</strong> untuk menambahkan tempat wisata atau cafe.</p>';
  }

  // Modal & Form Logic
  const modal = $("cityEditorModal");
  const form = $("cityPlaceForm");
  const previewWrap = $("placeImagePreviewWrap");
  const previewImg = $("placeImagePreview");

  function updateImagePreview(src) {
    const valid = safeUrl(src);
    if (valid) {
      previewImg.src = valid;
      previewWrap.hidden = false;
    } else {
      previewImg.removeAttribute("src");
      previewWrap.hidden = true;
    }
  }

  function showTab(tab) {
    document.querySelectorAll("[data-city-tab]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.cityTab === tab);
    });
    $("cityListPanel").hidden = tab !== "list";
    $("cityFormPanel").hidden = tab !== "form";
    $("cityCategoriesPanel").hidden = tab !== "categories";
  }

  function resetForm() {
    form.reset();
    $("placeId").value = "";
    $("placeRating").value = "4.8";
    draftVideos = [];
    if ($("placeVideoInput")) $("placeVideoInput").value = "";
    renderDraftVideoList();
    $("cityFormTabBtn").textContent = "+ Tambah Tempat";
    $("saveCityPlaceBtn").textContent = "Simpan Tempat";
    syncCategoryUI();
    updateImagePreview("");
  }

  function openModal(tab = "list") {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("city-modal-open");
    if (tab === "form") resetForm();
    showTab(tab);
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("city-modal-open");
  }

  function startEditPlace(id) {
    const item = places.find(p => p.id === id);
    if (!item) return;

    const itemCat = item.category || "Cafe & Kuliner";
    if (!categories.some(c => c.toLowerCase() === itemCat.toLowerCase())) {
      categories.push(itemCat);
      saveCategories();
    }

    openModal("form");
    syncCategoryUI(itemCat);
    $("placeId").value = item.id;
    $("placeName").value = item.name;
    $("placeCategory").value = itemCat;
    $("placeRating").value = item.rating ?? 4.8;
    $("placeDescription").value = item.description || "";
    $("placeImageUrl").value = item.image || "";
    draftVideos = normalizePlaceVideos(item);
    if ($("placeVideoInput")) $("placeVideoInput").value = "";
    renderDraftVideoList();
    $("placeMapUrl").value = item.map || "";
    $("cityFormTabBtn").textContent = "✎ Edit Tempat";
    $("saveCityPlaceBtn").textContent = "Simpan Perubahan";
    updateImagePreview(item.image || "");
    $("placeName").focus();
  }

  function deletePlace(id) {
    const item = places.find(p => p.id === id);
    if (!item) return;
    if (confirm(`Yakin ingin menghapus "${item.name}"?`)) {
      places = places.filter(p => p.id !== id);
      saveAllPlaces();
      render();
    }
  }

  $("openCityEditor")?.addEventListener("click", () => openModal("list"));
  $("quickAddPlaceBtn").addEventListener("click", () => openModal("form"));
  $("closeCityEditor").addEventListener("click", closeModal);
  $("cancelCityForm").addEventListener("click", () => {
    resetForm();
    showTab("list");
  });

  modal.addEventListener("click", e => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  document.querySelectorAll("[data-city-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.cityTab === "form") resetForm();
      showTab(btn.dataset.cityTab);
    });
  });

  // Delegasi klik Edit & Hapus di grid utama maupun di daftar modal
  document.addEventListener("click", e => {
    const editBtn = e.target.closest("[data-edit-place]");
    if (editBtn) {
      e.preventDefault();
      e.stopPropagation();
      startEditPlace(editBtn.dataset.editPlace);
      return;
    }
    const delBtn = e.target.closest("[data-delete-place]");
    if (delBtn) {
      e.preventDefault();
      e.stopPropagation();
      deletePlace(delBtn.dataset.deletePlace);
    }
  });

  // Preview URL / Upload file foto
  $("placeImageUrl").addEventListener("input", e => {
    updateImagePreview(e.target.value);
  });

  function compressPlaceImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const maxDim = 900;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  $("placeImageFile").addEventListener("change", async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressPlaceImage(file);
      $("placeImageUrl").value = compressed;
      updateImagePreview(compressed);
    } catch (err) {
      alert("Gagal memproses foto. Coba pilih file gambar lain.");
    }
  });

  $("clearPlaceImageBtn").addEventListener("click", () => {
    $("placeImageUrl").value = "";
    $("placeImageFile").value = "";
    updateImagePreview("");
  });

  // Simpan Tambah / Edit
  form.addEventListener("submit", e => {
    e.preventDefault();
    const id = $("placeId").value || `place-${Date.now()}`;
    const name = $("placeName").value.trim();
    const cat = $("placeCategory").value;
    const ratingRaw = parseFloat($("placeRating").value);
    const rating = Number.isFinite(ratingRaw) ? Math.min(5, Math.max(1, ratingRaw)) : 4.8;
    const description = $("placeDescription").value.trim();
    const imageRaw = $("placeImageUrl").value.trim();
    const pendingVideoRaw = ($("placeVideoInput")?.value || "").trim();
    if (pendingVideoRaw) {
      const res = addDraftVideoFromText(pendingVideoRaw);
      if (res.invalid && !res.added) {
        alert("Link video harus diawali http:// atau https://");
        return;
      }
      if ($("placeVideoInput")) $("placeVideoInput").value = "";
    }
    const mapRaw = $("placeMapUrl").value.trim();

    if (!name || !description) {
      alert("Nama tempat dan deskripsi wajib diisi.");
      return;
    }

    if (mapRaw && !safeUrl(mapRaw)) {
      alert("Link Google Maps harus diawali http:// atau https://");
      return;
    }

    const videosClean = [...draftVideos];

    const newItem = {
      id,
      name,
      category: cat,
      rating,
      description,
      image: safeUrl(imageRaw) || FALLBACK_IMG,
      videos: videosClean,
      video: videosClean[0] || "",
      map: safeUrl(mapRaw)
    };

    const existingIdx = places.findIndex(p => p.id === id);
    if (existingIdx >= 0) {
      places[existingIdx] = newItem;
    } else {
      places.unshift(newItem);
    }

    saveAllPlaces();
    render();
    resetForm();
    showTab("list");
  });

  $("resetCityPlacesBtn").addEventListener("click", () => {
    if (confirm(`Kembalikan daftar tempat khusus di ${city} ke pengaturan awal? (Kota lain tidak berubah)`)) {
      places = getDefaultForCity(city);
      saveAllPlaces();
      render();
    }
  });

  $("citySearch").addEventListener("input", render);
  $("cityCategories").addEventListener("click", e => {
    const b = e.target.closest("button[data-category]");
    if (!b) return;
    category = b.dataset.category;
    document.querySelectorAll("[data-category]").forEach(x => x.classList.toggle("active", x === b));
    render();
    if (grid) {
      grid.classList.remove("panel-anim-enter");
      void grid.offsetWidth;
      grid.classList.add("panel-anim-enter");
    }
  });
  $("cityFilter").addEventListener("click", () => {
    $("cityCategories").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("cityCategoryForm").addEventListener("submit", e => {
    e.preventDefault();
    const rawName = $("newCategoryName").value.trim().replace(/\s+/g, " ");
    if (!rawName) return;
    if (rawName.toLowerCase() === "semua") {
      alert('Nama "Semua" sudah dipakai sebagai filter semua kategori.');
      return;
    }
    const exists = categories.some(c => c.toLowerCase() === rawName.toLowerCase());
    if (exists) {
      alert("Kategori tersebut sudah ada.");
      return;
    }
    categories.push(rawName);
    saveCategories();
    $("newCategoryName").value = "";
    syncCategoryUI();
    render();
  });

  $("cityCategoryList").addEventListener("click", e => {
    const delCatBtn = e.target.closest("[data-delete-category]");
    if (!delCatBtn) return;
    const catName = delCatBtn.dataset.deleteCategory;
    if (categories.length <= 1) {
      alert("Minimal harus ada 1 kategori.");
      return;
    }
    if (!confirm(`Hapus kategori "${catName}"?`)) return;
    categories = categories.filter(c => c !== catName);
    saveCategories();
    if (category === catName) category = "Semua";
    syncCategoryUI();
    render();
  });

  $("resetCityCategoriesBtn").addEventListener("click", () => {
    if (!confirm(`Kembalikan daftar kategori di ${city} ke pengaturan bawaan? (Kota lain tidak berubah)`)) return;
    categories = [...DEFAULT_CATEGORIES];
    places.forEach(p => {
      const c = String(p.category || "").trim();
      if (c && !categories.some(x => x.toLowerCase() === c.toLowerCase())) {
        categories.push(c);
      }
    });
    saveCategories();
    syncCategoryUI();
    render();
  });


  // --- Event List Link Video di Form ---
  $("addPlaceVideoBtn")?.addEventListener("click", () => {
    const inputEl = $("placeVideoInput");
    if (!inputEl) return;
    const raw = inputEl.value.trim();
    if (!raw) {
      alert("Tempel atau ketik link video terlebih dahulu.");
      inputEl.focus();
      return;
    }
    const res = addDraftVideoFromText(raw);
    if (res.invalid && !res.added) {
      alert("Link video tidak valid. Pastikan diawali http:// atau https://");
      return;
    }
    inputEl.value = "";
    inputEl.focus();
  });

  $("placeVideoInput")?.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("addPlaceVideoBtn")?.click();
    }
  });

  $("placeVideoList")?.addEventListener("click", e => {
    const rmBtn = e.target.closest("[data-remove-draft-video]");
    if (!rmBtn) return;
    const idx = Number(rmBtn.dataset.removeDraftVideo);
    if (Number.isInteger(idx) && idx >= 0 && idx < draftVideos.length) {
      draftVideos.splice(idx, 1);
      renderDraftVideoList();
    }
  });

  // --- Modal Pemutar Multi-Video Wisata ---
  const videoModal = $("cityVideoModal");
  const videoStage = $("cityVideoStage");
  const videoSwitcher = $("cityVideoSwitcher");
  let activeModalVideos = [];
  let activeModalPlace = null;

  function renderVideoSlide(index) {
    if (!activeModalPlace || !activeModalVideos.length || !videoStage) return;
    const safeIdx = Math.max(0, Math.min(index, activeModalVideos.length - 1));
    const currentUrl = activeModalVideos[safeIdx];
    const info = parseSocialVideoUrl(currentUrl);
    const platformLabel = (info?.platform || "SOSIAL MEDIA").toUpperCase();

    $("cityVideoPlatform").textContent = activeModalVideos.length > 1
      ? `VIDEO ${safeIdx + 1}/${activeModalVideos.length} • ${platformLabel}`
      : `VIDEO ${platformLabel}`;
    $("cityVideoTitle").textContent = activeModalPlace.name;
    $("cityVideoCaption").textContent = activeModalPlace.description || "";

    const extLink = $("cityVideoExternalLink");
    extLink.href = safeUrl(currentUrl);
    extLink.textContent = `Buka Video #${safeIdx + 1} di ${info?.platform || "Sosmed"} ↗`;

    if (videoSwitcher) {
      if (activeModalVideos.length > 1) {
        videoSwitcher.hidden = false;
        videoSwitcher.innerHTML = activeModalVideos.map((u, i) => {
          const pName = parseSocialVideoUrl(u)?.platform || "Video";
          return `<button type="button" class="city-video-tab-btn ${i === safeIdx ? "active" : ""}" data-video-slide="${i}">Video ${i + 1} (${escapeHTML(pName)})</button>`;
        }).join("");
      } else {
        videoSwitcher.hidden = true;
        videoSwitcher.innerHTML = "";
      }
    }

    if (info?.directUrl) {
      videoStage.innerHTML = `<video src="${escapeHTML(info.directUrl)}" controls autoplay playsinline></video>`;
    } else if (info?.embedUrl) {
      videoStage.innerHTML = `<iframe src="${escapeHTML(info.embedUrl)}" title="${escapeHTML(activeModalPlace.name)} - Video ${safeIdx + 1}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    } else {
      videoStage.innerHTML = `
        <div class="city-video-fallback">
          <p>Tautan dari <strong>${escapeHTML(info?.platform || "sosial media")}</strong> memblokir pemutaran langsung di dalam halaman (embed). Klik tombol di bawah untuk menonton videonya langsung di aplikasi/situs aslinya.</p>
          <a class="city-video-open-btn" href="${escapeHTML(safeUrl(currentUrl))}" target="_blank" rel="noopener noreferrer">Tonton Video di ${escapeHTML(info?.platform || "Sosmed")} ↗</a>
        </div>
      `;
    }
  }

  function openPlaceVideo(placeId) {
    const item = places.find(p => p.id === placeId);
    const vids = normalizePlaceVideos(item);
    if (!item || !vids.length || !videoModal || !videoStage) return;

    activeModalPlace = item;
    activeModalVideos = vids;
    renderVideoSlide(0);

    videoModal.classList.add("open");
    videoModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("city-modal-open");
  }

  function closePlaceVideo() {
    if (!videoModal || !videoStage) return;
    videoModal.classList.remove("open");
    videoModal.setAttribute("aria-hidden", "true");
    videoStage.innerHTML = "";
    activeModalPlace = null;
    activeModalVideos = [];
    if (!modal.classList.contains("open")) {
      document.body.classList.remove("city-modal-open");
    }
  }

  document.addEventListener("click", e => {
    const watchBtn = e.target.closest("[data-watch-video]");
    if (watchBtn) {
      e.preventDefault();
      e.stopPropagation();
      openPlaceVideo(watchBtn.dataset.watchVideo);
      return;
    }
    const slideBtn = e.target.closest("[data-video-slide]");
    if (slideBtn) {
      e.preventDefault();
      renderVideoSlide(Number(slideBtn.dataset.videoSlide));
    }
  });

  $("closeCityVideoModal")?.addEventListener("click", closePlaceVideo);
  videoModal?.addEventListener("click", e => {
    if (e.target === videoModal) closePlaceVideo();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && videoModal?.classList.contains("open")) closePlaceVideo();
  });

  syncCategoryUI();
  render();
})();
