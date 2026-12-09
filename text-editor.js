(() => {
  const TEXT_STORAGE_KEY = "liquid_glass_manual_texts_v1";
  const pageKey = (document.body?.dataset?.page || location.pathname.split("/").pop() || "page").toLowerCase();
  const pageScope = `${location.pathname.split("/").pop() || pageKey}::${location.search || ""}`;

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(TEXT_STORAGE_KEY) || "null");
      if (raw && typeof raw === "object") return raw;
    } catch (e) {}
    return { scopes: {} };
  }

  let store = loadStore();
  if (!store.scopes || typeof store.scopes !== "object") store.scopes = {};
  if (!store.scopes[pageScope] || typeof store.scopes[pageScope] !== "object") {
    store.scopes[pageScope] = {};
  }

  function saveStore() {
    try {
      localStorage.setItem(TEXT_STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.warn("Gagal menyimpan teks manual:", e);
    }
  }

  function getScopeMap() {
    return store.scopes[pageScope] || {};
  }

  let isEditMode = false;
  let activeEditingEl = null;
  let originalTextBeforeEdit = "";
  let observer = null;
  let applying = false;

  const IGNORED_CONTAINERS_SELECTOR = [
    "#editorDrawer",
    "#destinationEditor",
    "#cityEditorModal",
    "#shopEditor",
    "#infoModalBackdrop",
    "#manualTextBar",
    "#manualTextModal",
    "#mteFloatingWrap",
    "#mteModalBackdrop",
    "#mteToast",
    "script",
    "style",
    "svg",
    "path",
    "circle",
    "rect",
    "line",
    "polygon",
    "polyline",
    "ellipse",
    "input",
    "textarea",
    "select",
    "option",
    "video",
    "img",
    "canvas",
    "iframe"
  ].join(",");

  function isInsideIgnored(el) {
    return !el || Boolean(el.closest(IGNORED_CONTAINERS_SELECTOR));
  }

  function getElementPathKey(el) {
    if (el.id && !el.id.startsWith("mte-")) {
      return `#${el.id}`;
    }
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur.tagName !== "BODY" && cur.tagName !== "HTML") {
      const tag = cur.tagName.toLowerCase();
      const parent = cur.parentElement;
      if (!parent) break;
      const siblings = Array.from(parent.children).filter(c => c.tagName === cur.tagName);
      const idx = siblings.indexOf(cur);
      parts.unshift(`${tag}:nth-of-type(${idx + 1})`);
      cur = parent;
    }
    return `body > ${parts.join(" > ")}`;
  }

  function hasDirectTextContent(el) {
    if (!el || el.nodeType !== 1) return false;
    if (isInsideIgnored(el)) return false;
    const childElements = Array.from(el.children).filter(c => !isInsideIgnored(c));
    let directText = "";
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) {
        directText += n.nodeValue || "";
      }
    });
    const trimmedDirect = directText.trim();
    if (trimmedDirect.length > 0 && childElements.length === 0) {
      return true;
    }
    const fullText = (el.textContent || "").trim();
    if (!fullText) return false;
    if (childElements.length === 0) return true;
    const nonIconChildren = childElements.filter(c => !["svg", "i"].includes(c.tagName.toLowerCase()));
    if (nonIconChildren.length === 0 && fullText.length > 0 && fullText.length <= 160) {
      return true;
    }
    return false;
  }

  function getEditableCandidates() {
    const all = Array.from(document.body.querySelectorAll("*"));
    return all.filter(el => hasDirectTextContent(el));
  }

  function applySavedTexts() {
    if (applying || activeEditingEl) return;
    applying = true;
    try {
      const map = getScopeMap();
      const keys = Object.keys(map);
      if (!keys.length) return;

      const candidates = getEditableCandidates();
      candidates.forEach(el => {
        if (el === activeEditingEl) return;
        const key = getElementPathKey(el);
        if (Object.prototype.hasOwnProperty.call(map, key)) {
          const desired = map[key];
          if (typeof desired === "string" && el.textContent !== desired) {
            el.textContent = desired;
          }
        }
      });
    } finally {
      applying = false;
    }
  }

  function setSavedText(key, value) {
    store.scopes[pageScope][key] = value;
    saveStore();
  }

  function clearPageTexts() {
    delete store.scopes[pageScope];
    store.scopes[pageScope] = {};
    saveStore();
    location.reload();
  }

  function clearAllTexts() {
    store.scopes = {};
    saveStore();
    location.reload();
  }

  function placeCaretAtPoint(el, clientX, clientY) {
    try {
      if (document.caretRangeFromPoint) {
        const range = document.caretRangeFromPoint(clientX, clientY);
        if (range && el.contains(range.startContainer)) {
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          return;
        }
      } else if (document.caretPositionFromPoint) {
        const pos = document.caretPositionFromPoint(clientX, clientY);
        if (pos && el.contains(pos.offsetNode)) {
          const range = document.createRange();
          range.setStart(pos.offsetNode, pos.offset);
          range.collapse(true);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          return;
        }
      }
    } catch (e) {}

    // Fallback: tempatkan kursor di akhir teks tanpa memblokir semua huruf
    try {
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById("mteStyles")) return;
    const style = document.createElement("style");
    style.id = "mteStyles";
    style.textContent = `
      .mte-floating-wrap {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 2147483000;
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      }
      .mte-btn {
        appearance: none;
        border: 1px solid rgba(255,255,255,0.48);
        background: rgba(15, 25, 48, 0.78);
        color: #ffffff;
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border-radius: 999px;
        padding: 9px 14px;
        font-size: 12.5px;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
        transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
      }
      .mte-btn:hover {
        transform: translateY(-1px);
        background: rgba(24, 39, 72, 0.92);
      }
      .mte-btn.is-active {
        background: #2563eb;
        border-color: rgba(191, 219, 254, 0.9);
      }
      .mte-btn.mte-danger {
        background: rgba(153, 27, 27, 0.85);
      }
      body.mte-edit-active [data-mte-editable="true"] {
        outline: 1.5px dashed rgba(147, 197, 253, 0.85) !important;
        outline-offset: 2px;
        border-radius: 6px;
        cursor: text !important;
        user-select: text !important;
        -webkit-user-select: text !important;
      }
      body.mte-edit-active [data-mte-editable="true"]:hover {
        outline: 2px solid #60a5fa !important;
        background: rgba(59, 130, 246, 0.14);
      }
      [data-mte-editing="true"] {
        outline: 2px solid #38bdf8 !important;
        outline-offset: 3px;
        background: rgba(15, 23, 42, 0.85) !important;
        color: #ffffff !important;
        border-radius: 6px;
        min-width: 24px;
        cursor: text !important;
        user-select: text !important;
        -webkit-user-select: text !important;
      }
      .mte-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2147483100;
        background: rgba(4, 10, 24, 0.68);
        backdrop-filter: blur(8px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      }
      .mte-modal-backdrop.open {
        display: flex;
      }
      .mte-modal-card {
        width: min(100%, 660px);
        max-height: 85dvh;
        display: flex;
        flex-direction: column;
        background: #0f1b33;
        color: #f8fafc;
        border: 1px solid rgba(255,255,255,0.22);
        border-radius: 20px;
        box-shadow: 0 24px 70px rgba(0,0,0,0.5);
        overflow: hidden;
      }
      .mte-modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 16px 20px;
        border-bottom: 1px solid rgba(255,255,255,0.12);
      }
      .mte-modal-head h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
      }
      .mte-modal-head p {
        margin: 4px 0 0;
        font-size: 12px;
        color: #94a3b8;
      }
      .mte-modal-body {
        padding: 16px 20px;
        overflow-y: auto;
        display: grid;
        gap: 12px;
      }
      .mte-item {
        display: grid;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.1);
      }
      .mte-item label {
        font-size: 11px;
        color: #93c5fd;
        word-break: break-all;
      }
      .mte-item input, .mte-item textarea {
        width: 100%;
        box-sizing: border-box;
        border-radius: 8px;
        border: 1px solid rgba(255,255,255,0.2);
        background: rgba(15, 23, 42, 0.9);
        color: #fff;
        padding: 8px 10px;
        font: inherit;
        font-size: 13px;
      }
      .mte-char-picker {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
      }
      .mte-char-chip {
        appearance: none;
        min-width: 26px;
        height: 28px;
        padding: 0 6px;
        border-radius: 6px;
        border: 1px solid rgba(147, 197, 253, 0.35);
        background: rgba(30, 41, 59, 0.9);
        color: #f8fafc;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .mte-char-chip:hover, .mte-char-chip.selected {
        background: #2563eb;
        border-color: #93c5fd;
      }
      .mte-char-edit-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
        flex-wrap: wrap;
      }
      .mte-char-edit-bar input {
        width: 84px !important;
        text-align: center;
        font-weight: 700;
      }
      .mte-modal-foot {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 8px;
        padding: 14px 20px;
        border-top: 1px solid rgba(255,255,255,0.12);
        background: rgba(8, 15, 30, 0.5);
      }
      .mte-toast {
        position: fixed;
        left: 50%;
        bottom: 64px;
        transform: translateX(-50%);
        z-index: 2147483200;
        background: rgba(15, 23, 42, 0.92);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.25);
        padding: 8px 14px;
        border-radius: 999px;
        font-size: 12.5px;
        font-family: "Plus Jakarta Sans", system-ui, sans-serif;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease;
      }
      .mte-toast.show {
        opacity: 1;
      }
    `;
    document.head.appendChild(style);
  }

  let toastTimer = null;
  function showMteToast(msg) {
    let toast = document.getElementById("mteToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "mteToast";
      toast.className = "mte-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function finishInlineEdit(commit) {
    if (!activeEditingEl) return;
    const el = activeEditingEl;
    const key = el.dataset.mteKey;
    activeEditingEl = null;

    el.removeAttribute("contenteditable");
    el.removeAttribute("data-mte-editing");

    if (commit) {
      const nextVal = el.textContent ?? "";
      setSavedText(key, nextVal);
      showMteToast("Teks tersimpan");
    } else {
      el.textContent = originalTextBeforeEdit;
      showMteToast("Edit teks dibatalkan");
    }
    originalTextBeforeEdit = "";
    applySavedTexts();
  }

  function startInlineEdit(el, clientX, clientY) {
    if (activeEditingEl === el) {
      return;
    }
    if (activeEditingEl && activeEditingEl !== el) {
      finishInlineEdit(true);
    }
    activeEditingEl = el;
    originalTextBeforeEdit = el.textContent ?? "";
    el.dataset.mteKey = getElementPathKey(el);
    el.setAttribute("contenteditable", "true");
    el.setAttribute("data-mte-editing", "true");
    el.focus();

    if (typeof clientX === "number" && typeof clientY === "number") {
      placeCaretAtPoint(el, clientX, clientY);
    }
  }

  function refreshEditableMarkers() {
    const candidates = getEditableCandidates();
    document.querySelectorAll('[data-mte-editable="true"]').forEach(el => {
      if (!candidates.includes(el)) {
        el.removeAttribute("data-mte-editable");
      }
    });
    candidates.forEach(el => {
      el.setAttribute("data-mte-editable", "true");
      if (!el.dataset.mteKey) {
        el.dataset.mteKey = getElementPathKey(el);
      }
    });
  }

  function isAuthenticatedAdminForTextEdit() {
    try {
      if (window.LiquidGlassSupabaseAdmin && typeof window.LiquidGlassSupabaseAdmin.isAdminAuthenticated === "function") {
        return Boolean(window.LiquidGlassSupabaseAdmin.isAdminAuthenticated());
      }
      const rawSess = JSON.parse(localStorage.getItem("liquid_glass_sb_session_v1") || "null");
      return Boolean(rawSess && rawSess.access_token);
    } catch (e) {
      return false;
    }
  }

  function syncTextEditorAccess() {
    const isAdmin = isAuthenticatedAdminForTextEdit();
    const wrap = document.getElementById("mteFloatingWrap");
    if (wrap) {
      wrap.style.display = isAdmin ? "" : "none";
      wrap.setAttribute("aria-hidden", isAdmin ? "false" : "true");
    }
    if (!isAdmin) {
      if (isEditMode) {
        isEditMode = false;
        document.body.classList.remove("mte-edit-active");
        const toggleBtn = document.getElementById("mteToggleBtn");
        const listBtn = document.getElementById("mteListBtn");
        if (toggleBtn) {
          toggleBtn.classList.remove("is-active");
          toggleBtn.textContent = "✎ Edit Teks";
        }
        if (listBtn) {
          listBtn.style.display = "none";
        }
      }
      if (activeEditingEl) {
        finishInlineEdit(false);
      }
      const backdrop = document.getElementById("mteModalBackdrop");
      if (backdrop && backdrop.classList.contains("open")) {
        backdrop.classList.remove("open");
      }
    }
  }

  function setEditMode(enabled) {
    if (!isAuthenticatedAdminForTextEdit()) {
      isEditMode = false;
      document.body.classList.remove("mte-edit-active");
      return;
    }
    isEditMode = Boolean(enabled);
    document.body.classList.toggle("mte-edit-active", isEditMode);

    const toggleBtn = document.getElementById("mteToggleBtn");
    const listBtn = document.getElementById("mteListBtn");
    if (toggleBtn) {
      toggleBtn.classList.toggle("is-active", isEditMode);
      toggleBtn.textContent = isEditMode ? "✓ Selesai Edit Teks" : "✎ Edit Teks";
    }
    if (listBtn) {
      listBtn.style.display = isEditMode ? "inline-flex" : "none";
    }

    if (isEditMode) {
      refreshEditableMarkers();
      showMteToast("Mode Edit Teks aktif: klik huruf mana pun untuk mengedit");
    } else if (activeEditingEl) {
      finishInlineEdit(true);
    }
  }

  function renderLetterChipsForItem(container, textInput) {
    const chars = Array.from(textInput.value || "");
    const picker = container.querySelector(".mte-char-picker");
    const bar = container.querySelector(".mte-char-edit-bar");
    if (!picker || !bar) return;

    picker.innerHTML = "";
    bar.innerHTML = "";

    if (!chars.length) {
      picker.innerHTML = `<span style="font-size:11px;color:#94a3b8;">Teks kosong</span>`;
      return;
    }

    let selectedIndex = 0;
    const singleCharInput = document.createElement("input");
    singleCharInput.type = "text";
    singleCharInput.maxLength = 2;
    singleCharInput.title = "Ganti huruf terpilih";

    const delCharBtn = document.createElement("button");
    delCharBtn.type = "button";
    delCharBtn.className = "mte-btn mte-danger";
    delCharBtn.textContent = "Hapus Huruf";

    const infoLabel = document.createElement("span");
    infoLabel.style.fontSize = "11.5px";
    infoLabel.style.color = "#cbd5e1";

    const chips = chars.map((ch, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mte-char-chip" + (idx === 0 ? " selected" : "");
      btn.textContent = ch === " " ? "␣" : ch;
      btn.title = `Huruf ke-${idx + 1}: "${ch}"`;
      btn.addEventListener("click", () => {
        selectedIndex = idx;
        chips.forEach((c, i) => c.classList.toggle("selected", i === selectedIndex));
        const curChars = Array.from(textInput.value || "");
        singleCharInput.value = curChars[selectedIndex] ?? "";
        infoLabel.textContent = `Huruf #${selectedIndex + 1}`;
        singleCharInput.focus();
      });
      picker.appendChild(btn);
      return btn;
    });

    singleCharInput.value = chars[0] ?? "";
    infoLabel.textContent = `Huruf #1`;

    singleCharInput.addEventListener("input", () => {
      const curChars = Array.from(textInput.value || "");
      if (selectedIndex < 0 || selectedIndex >= curChars.length) return;
      const replacement = singleCharInput.value;
      if (replacement.length === 0) return;
      curChars[selectedIndex] = replacement.slice(-1);
      textInput.value = curChars.join("");
      renderLetterChipsForItem(container, textInput);
    });

    delCharBtn.addEventListener("click", () => {
      const curChars = Array.from(textInput.value || "");
      if (selectedIndex < 0 || selectedIndex >= curChars.length) return;
      curChars.splice(selectedIndex, 1);
      textInput.value = curChars.join("");
      renderLetterChipsForItem(container, textInput);
    });

    bar.appendChild(infoLabel);
    bar.appendChild(singleCharInput);
    bar.appendChild(delCharBtn);
  }

  function openAllTextsModal() {
    if (!isAuthenticatedAdminForTextEdit()) return;
    let backdrop = document.getElementById("mteModalBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "mteModalBackdrop";
      backdrop.className = "mte-modal-backdrop";
      backdrop.innerHTML = `
        <div class="mte-modal-card" role="dialog" aria-modal="true" aria-labelledby="mteModalTitle">
          <div class="mte-modal-head">
            <div>
              <h3 id="mteModalTitle">Daftar Semua Teks &amp; Huruf di Halaman Ini</h3>
              <p>Klik huruf tertentu untuk mengganti/menghapus per huruf, atau ubah teks langsung</p>
            </div>
            <button type="button" class="mte-btn" id="mteCloseModalBtn">✕</button>
          </div>
          <div class="mte-modal-body" id="mteModalBody"></div>
          <div class="mte-modal-foot">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="mte-btn mte-danger" id="mteResetPageBtn">Reset Halaman Ini</button>
              <button type="button" class="mte-btn mte-danger" id="mteResetAllBtn">Reset Semua Teks</button>
            </div>
            <button type="button" class="mte-btn is-active" id="mteSaveModalBtn">Simpan Semua</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);

      backdrop.addEventListener("click", e => {
        if (e.target === backdrop || e.target.id === "mteCloseModalBtn") {
          backdrop.classList.remove("open");
        }
      });

      document.getElementById("mteResetPageBtn").addEventListener("click", () => {
        if (confirm("Kembalikan semua teks manual di halaman ini ke bawaan?")) {
          clearPageTexts();
        }
      });

      document.getElementById("mteResetAllBtn").addEventListener("click", () => {
        if (confirm("Kembalikan semua teks manual di seluruh halaman website ke bawaan?")) {
          clearAllTexts();
        }
      });

      document.getElementById("mteSaveModalBtn").addEventListener("click", () => {
        const rows = backdrop.querySelectorAll("[data-mte-edit-key]");
        rows.forEach(input => {
          const key = input.getAttribute("data-mte-edit-key");
          setSavedText(key, input.value);
        });
        applySavedTexts();
        refreshEditableMarkers();
        backdrop.classList.remove("open");
        showMteToast("Semua teks halaman disimpan");
      });
    }

    const body = document.getElementById("mteModalBody");
    body.innerHTML = "";
    const candidates = getEditableCandidates();
    const seenKeys = new Set();

    candidates.forEach(el => {
      const key = getElementPathKey(el);
      if (seenKeys.has(key)) return;
      seenKeys.add(key);

      const currentVal = el.textContent ?? "";
      const isLong = currentVal.length > 60 || currentVal.includes("\n");

      const item = document.createElement("div");
      item.className = "mte-item";

      const lbl = document.createElement("label");
      lbl.textContent = key;

      const field = isLong ? document.createElement("textarea") : document.createElement("input");
      if (!isLong) field.type = "text";
      else field.rows = 2;
      field.value = currentVal;
      field.setAttribute("data-mte-edit-key", key);

      const picker = document.createElement("div");
      picker.className = "mte-char-picker";

      const bar = document.createElement("div");
      bar.className = "mte-char-edit-bar";

      field.addEventListener("input", () => {
        renderLetterChipsForItem(item, field);
      });

      item.appendChild(lbl);
      item.appendChild(field);
      item.appendChild(picker);
      item.appendChild(bar);
      body.appendChild(item);

      renderLetterChipsForItem(item, field);
    });

    if (!body.children.length) {
      body.innerHTML = "<p>Tidak ada teks yang dapat diedit pada halaman ini.</p>";
    }

    backdrop.classList.add("open");
  }

  function buildFloatingControls() {
    if (document.getElementById("mteFloatingWrap")) return;
    const wrap = document.createElement("div");
    wrap.id = "mteFloatingWrap";
    wrap.className = "mte-floating-wrap";
    wrap.innerHTML = `
      <button type="button" class="mte-btn" id="mteListBtn" style="display:none;" title="Edit daftar teks & huruf halaman ini">☰ Semua Teks</button>
      <button type="button" class="mte-btn" id="mteToggleBtn" title="Aktifkan/nonaktifkan edit teks manual (Alt+E)">✎ Edit Teks</button>
    `;
    document.body.appendChild(wrap);

    document.getElementById("mteToggleBtn").addEventListener("click", () => {
      setEditMode(!isEditMode);
    });

    document.getElementById("mteListBtn").addEventListener("click", () => {
      openAllTextsModal();
    });
  }

  function bindGlobalEvents() {
    document.addEventListener("mousedown", e => {
      if (!isEditMode || !isAuthenticatedAdminForTextEdit()) return;
      if (e.target.closest("#mteFloatingWrap") || e.target.closest("#mteModalBackdrop")) {
        return;
      }

      if (activeEditingEl && activeEditingEl.contains(e.target)) {
        // Biarkan browser menempatkan kursor tepat pada huruf yang diklik
        return;
      }

      const editableEl = e.target.closest('[data-mte-editable="true"]');
      if (editableEl && !isInsideIgnored(editableEl)) {
        e.preventDefault();
        e.stopPropagation();
        startInlineEdit(editableEl, e.clientX, e.clientY);
      }
    }, true);

    document.addEventListener("click", e => {
      if (e.target.closest("#mteFloatingWrap") || e.target.closest("#mteModalBackdrop")) {
        return;
      }

      if (!isEditMode || !isAuthenticatedAdminForTextEdit()) return;

      if (activeEditingEl && activeEditingEl.contains(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const editableEl = e.target.closest('[data-mte-editable="true"]');
      if (editableEl && !isInsideIgnored(editableEl)) {
        e.preventDefault();
        e.stopPropagation();
        if (activeEditingEl !== editableEl) {
          startInlineEdit(editableEl, e.clientX, e.clientY);
        }
        return;
      }

      if (activeEditingEl && !activeEditingEl.contains(e.target)) {
        finishInlineEdit(true);
      }
    }, true);

    document.addEventListener("keydown", e => {
      if (e.altKey && e.key.toLowerCase() === "e") {
        if (!isAuthenticatedAdminForTextEdit()) return;
        e.preventDefault();
        setEditMode(!isEditMode);
        return;
      }

      if (activeEditingEl) {
        if (e.key === "Escape") {
          e.preventDefault();
          finishInlineEdit(false);
        } else if (e.key === "Enter" && !e.shiftKey) {
          const tag = activeEditingEl.tagName.toLowerCase();
          if (tag !== "p" && tag !== "div") {
            e.preventDefault();
            finishInlineEdit(true);
          }
        }
      }
    });

    document.addEventListener("focusout", e => {
      if (activeEditingEl && e.target === activeEditingEl) {
        setTimeout(() => {
          if (activeEditingEl === e.target) {
            finishInlineEdit(true);
          }
        }, 140);
      }
    });
  }

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver(() => {
      if (applying || activeEditingEl) return;
      applySavedTexts();
      if (isEditMode) {
        refreshEditableMarkers();
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  function init() {
    injectStyles();
    buildFloatingControls();
    bindGlobalEvents();
    applySavedTexts();
    syncTextEditorAccess();
    startObserver();
    window.addEventListener("storage", syncTextEditorAccess);
    setInterval(syncTextEditorAccess, 600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
