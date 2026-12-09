(() => {
  const STORAGE_KEY = "liquid_glass_bio_data_v1";
  const DEFAULT_PRODUCTS = [
    {id:"daily",category:"Daily",kicker:"Complex",name:"Daily Formula",price:35.99,color:"#f5a623",light:"#ffe0a3",dark:"#a85c13",url:"",image:""},
    {id:"gut",category:"Gut",kicker:"Digestive health",name:"Gut Health",price:23.99,color:"#39b86b",light:"#b7f2d0",dark:"#08743d",url:"",image:""},
    {id:"joint",category:"Energy",kicker:"Joint care",name:"Joint Support",price:43.99,color:"#a99bc9",light:"#e5ddfa",dark:"#55446f",url:"",image:""},
    {id:"eye",category:"Focus",kicker:"Vision care",name:"Eye Health",price:18.99,color:"#35b9df",light:"#b9efff",dark:"#126080",url:"",image:""},
    {id:"brain",category:"Focus",kicker:"Cognitive health",name:"Brain Health",price:35.99,color:"#9aa9d2",light:"#e2e9ff",dark:"#4b5b89",url:"",image:""},
    {id:"heart",category:"Heart",kicker:"Cardiovascular health",name:"Heart Health",price:18.99,color:"#e75c9c",light:"#ffc6e0",dark:"#8f2454",url:"",image:""}
  ];
  const readData = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch (_) { return {}; } };
  let data = readData();
  const params = new URLSearchParams(location.search);
  const requested = params.get("store") || "";
  const stores = Array.isArray(data.stores) ? data.stores : [];
  const store = stores.find(s => String(s.id) === requested) || stores.find(s => String(s.name).toLowerCase() === requested.toLowerCase()) || null;
  const storeId = store?.id || requested || "default";
  const storeName = store?.name || requested.replace(/[-_]/g," ").replace(/\b\w/g,c=>c.toUpperCase()) || "Shop";
  document.title = `${storeName} — Shop`;
  document.getElementById("shopTitle").textContent = storeName;
  document.getElementById("shopSubtitle").textContent = "Rekomendasi produk pilihan";

  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyState");
  const tabs = document.getElementById("categoryTabs");
  const search = document.getElementById("productSearch");
  const editorToggle = document.getElementById("shopEditorToggle");
  const editor = document.getElementById("shopEditor");
  const productForm = document.getElementById("productForm");
  const productList = document.getElementById("productAdminList");
  const categoryList = document.getElementById("categoryAdminList");
  const categoryForm = document.getElementById("categoryForm");
  const categoryName = document.getElementById("categoryName");
  const categorySelect = document.getElementById("productCategory");
  const imageFile = document.getElementById("productImageFile");
  const imagePreviewWrap = document.getElementById("imagePreviewWrap");
  const imagePreview = document.getElementById("imagePreview");
  let uploadedImage = "";
  // Produk harus diinisialisasi sebelum kategori dibaca dari daftar produk.
  // Urutan sebelumnya memicu ReferenceError dan menghentikan seluruh interaksi Shop.
  let products = Array.isArray(data.productsByStore?.[storeId])
    ? data.productsByStore[storeId]
    : DEFAULT_PRODUCTS.map(p => ({...p}));
  let categories = Array.isArray(data.categoriesByStore?.[storeId])
    ? data.categoriesByStore[storeId]
    : [...new Set(products.map(p => (p.category || "Lainnya").trim()).filter(Boolean))];
  let activeCategory = "All";
  let editingId = null;

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const safeUrl = value => { try { const u = new URL(String(value || "")); return ["http:","https:"].includes(u.protocol) ? u.href : ""; } catch (_) { return ""; } };
  const money = n => new Intl.NumberFormat("id-ID", {style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(n)||0);
  const safeImage = value => { const v=String(value||""); return /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(v) ? v : safeUrl(v); };
  function saveProducts() {
    data = readData();
    data.productsByStore = data.productsByStore || {};
    data.productsByStore[storeId] = products;
    data.categoriesByStore = data.categoriesByStore || {};
    data.categoriesByStore[storeId] = categories;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); showToast("Produk berhasil disimpan di perangkat ini."); }
    catch (_) { alert("Penyimpanan penuh. Coba gunakan URL gambar, bukan file gambar berukuran besar."); }
  }
  function showToast(message) {
    let toast = document.getElementById("shopToast");
    if (!toast) { toast = document.createElement("div"); toast.id="shopToast"; toast.className="shop-toast"; document.body.appendChild(toast); }
    toast.textContent = message; toast.classList.add("show"); clearTimeout(showToast.timer); showToast.timer = setTimeout(()=>toast.classList.remove("show"),2200);
  }
  function renderTabs() {
    const visibleCategories = ["All", ...categories];
    if (!visibleCategories.includes(activeCategory)) activeCategory = "All";
    tabs.innerHTML = "";
    visibleCategories.forEach(cat => {
      const b = document.createElement("button"); b.type="button"; b.className="category-tab"+(cat===activeCategory?" active":""); b.textContent=cat;
      b.addEventListener("click",()=>{activeCategory=cat;renderTabs();renderProducts();grid.classList.remove("panel-anim-enter");void grid.offsetWidth;grid.classList.add("panel-anim-enter");}); tabs.appendChild(b);
    });
  }
  function renderProducts() {
    const term=(search.value||"").trim().toLowerCase();
    const items=products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&(`${p.name} ${p.kicker||""} ${p.category||""}`).toLowerCase().includes(term));
    grid.innerHTML=""; empty.hidden=items.length>0;
    items.forEach(p=>{
      const href=safeUrl(p.url);
      const card=document.createElement("a"); card.className="product-card product-card-link"; card.href=href||"#"; card.target="_blank"; card.rel="noopener noreferrer";
      card.setAttribute("aria-label",`Buka produk ${p.name}`);
      const photo=safeImage(p.image);
      const art=photo
        ? `<div class="product-art product-photo"><img src="${escapeHTML(photo)}" alt="${escapeHTML(p.name)}" loading="lazy"></div>`
        : `<div class="product-art"><div class="bottle" style="--bottle-color:${escapeHTML(p.color||"#8da8d8")};--bottle-light:${escapeHTML(p.light||"#e2eaff")};--bottle-dark:${escapeHTML(p.dark||"#40557c")}"><span class="bottle-number">✦</span><span class="bottle-label">${escapeHTML(p.name)}</span></div></div>`;
      card.innerHTML=`<div class="product-copy"><p class="product-kicker">${escapeHTML(p.kicker||p.category||"Produk pilihan")}</p><h2 class="product-name">${escapeHTML(p.name)}</h2></div>${art}`;
      if (!href) { card.removeAttribute("href"); card.addEventListener("click",e=>{e.preventDefault();showToast("Tambahkan link produk melalui mode Edit Shop.");}); }
      grid.appendChild(card);
    });
  }
  function renderAdminList() {
    productList.innerHTML="";
    if (!products.length) productList.innerHTML='<p class="admin-empty">Belum ada produk. Tambahkan produk pertama kamu.</p>';
    products.forEach(p=>{
      const row=document.createElement("div"); row.className="admin-product-row";
      row.innerHTML=`<div class="admin-product-info"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.category||"Tanpa kategori")}</small></div><div class="admin-product-actions"><button type="button" class="mini-btn" data-edit="${escapeHTML(p.id)}">Edit</button><button type="button" class="mini-btn danger" data-delete="${escapeHTML(p.id)}">Hapus</button></div>`;
      productList.appendChild(row);
    });
    productList.querySelectorAll("[data-edit]").forEach(btn=>btn.addEventListener("click",()=>fillForm(btn.dataset.edit)));
    productList.querySelectorAll("[data-delete]").forEach(btn=>btn.addEventListener("click",()=>{
      const p=products.find(x=>String(x.id)===btn.dataset.delete); if(!p)return;
      if(!confirm(`Hapus produk “${p.name}”?`))return;
      products=products.filter(x=>String(x.id)!==btn.dataset.delete); if(editingId===btn.dataset.delete)resetForm(); saveProducts(); renderAll();
    }));
  }
  function fillForm(id) {
    const p=products.find(x=>String(x.id)===String(id)); if(!p)return;
    editingId=p.id;
    ["name","category","kicker","price","url","image","color","light","dark"].forEach(k=>{const el=productForm.elements[k]; if(el)el.value=p[k]??"";});
    uploadedImage = p.image || ""; updateImagePreview(uploadedImage);
    document.getElementById("productFormTitle").textContent="Edit Produk";
    document.getElementById("saveProductBtn").textContent="Simpan Perubahan";
    productForm.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function resetForm() { editingId=null; uploadedImage=""; productForm.reset(); updateImagePreview(""); populateCategorySelect(); document.getElementById("productFormTitle").textContent="Tambah Produk"; document.getElementById("saveProductBtn").textContent="Tambah Produk"; }
  function populateCategorySelect(selected="") {
    categorySelect.innerHTML='<option value="">Pilih kategori</option>'+categories.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
    if(selected) categorySelect.value=selected;
  }
  function updateImagePreview(src) { const image=safeImage(src); imagePreviewWrap.hidden=!image; if(image) imagePreview.src=image; else imagePreview.removeAttribute("src"); }
  function compressImage(file) { return new Promise((resolve,reject)=>{ const reader=new FileReader(); reader.onerror=reject; reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{const scale=Math.min(1,1000/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",0.78));};img.src=reader.result;};reader.readAsDataURL(file);}); }
  imageFile.addEventListener("change",async()=>{const file=imageFile.files?.[0];if(!file)return;if(!file.type.startsWith("image/")){alert("Pilih file gambar.");return;}try{uploadedImage=await compressImage(file);productForm.elements.image.value="";updateImagePreview(uploadedImage);}catch(_){alert("Foto tidak dapat dibaca. Coba file gambar lain.");}});
  productForm.elements.image.addEventListener("input",()=>{uploadedImage="";updateImagePreview(productForm.elements.image.value);});
  document.getElementById("removeProductImage").addEventListener("click",()=>{uploadedImage="";productForm.elements.image.value="";imageFile.value="";updateImagePreview("");});
  categoryForm.addEventListener("submit",e=>{e.preventDefault();const name=categoryName.value.trim();if(!name)return;if(categories.some(c=>c.toLowerCase()===name.toLowerCase())){alert("Kategori tersebut sudah ada.");return;}categories.push(name);categoryName.value="";saveProducts();renderAll();});
  function renderCategoriesAdmin(){categoryList.innerHTML="";if(!categories.length){categoryList.innerHTML='<p class="admin-empty">Belum ada kategori.</p>';return;}categories.forEach(cat=>{const row=document.createElement("div");row.className="admin-product-row";row.innerHTML=`<div class="admin-product-info"><strong>${escapeHTML(cat)}</strong><small>${products.filter(p=>p.category===cat).length} produk</small></div><div class="admin-product-actions"><button type="button" class="mini-btn" data-category-edit="${escapeHTML(cat)}">Ubah</button><button type="button" class="mini-btn danger" data-category-delete="${escapeHTML(cat)}">Hapus</button></div>`;categoryList.appendChild(row);});categoryList.querySelectorAll("[data-category-edit]").forEach(btn=>btn.addEventListener("click",()=>{const old=btn.dataset.categoryEdit;const next=prompt("Nama kategori baru:",old)?.trim();if(!next||next===old)return;if(categories.some(c=>c.toLowerCase()===next.toLowerCase())){alert("Nama kategori sudah digunakan.");return;}categories=categories.map(c=>c===old?next:c);products=products.map(p=>p.category===old?{...p,category:next}:p);if(activeCategory===old)activeCategory=next;saveProducts();renderAll();}));categoryList.querySelectorAll("[data-category-delete]").forEach(btn=>btn.addEventListener("click",()=>{const cat=btn.dataset.categoryDelete;const count=products.filter(p=>p.category===cat).length;if(!confirm(`Hapus kategori “${cat}”? ${count?`Produk terkait (${count}) akan dipindahkan ke kategori Lainnya.`:""}`))return;categories=categories.filter(c=>c!==cat);products=products.map(p=>p.category===cat?{...p,category:"Lainnya"}:p);if(products.some(p=>p.category==="Lainnya")&&!categories.includes("Lainnya"))categories.push("Lainnya");if(activeCategory===cat)activeCategory="All";saveProducts();renderAll();}));}
  productForm.addEventListener("submit",async e=>{
    e.preventDefault(); const f=new FormData(productForm);
    const name=String(f.get("name")||"").trim(), url=safeUrl(f.get("url"));
    if(!name){alert("Nama produk wajib diisi.");return;} if(!url){alert("Masukkan link produk yang valid (diawali https:// atau http://).");return;}
    const category=String(f.get("category")||"").trim();if(!category||!categories.includes(category)){alert("Pilih kategori yang sudah dibuat di bagian Kelola Kategori.");return;}
    const item={id:editingId||`product-${Date.now()}`,name,category,kicker:String(f.get("kicker")||"").trim(),price:Number(f.get("price")||0),url,image:uploadedImage||safeUrl(f.get("image")),color:f.get("color")||"#8da8d8",light:f.get("light")||"#e2eaff",dark:f.get("dark")||"#40557c"};
    if(editingId){products=products.map(p=>String(p.id)===String(editingId)?item:p);}else products.push(item);
    saveProducts(); resetForm(); renderAll();
  });
  document.getElementById("cancelEditBtn").addEventListener("click",resetForm);
  function openShopEditor() {
    editor.hidden = false;
    document.body.classList.add("shop-editor-open");
    editorToggle.setAttribute("aria-expanded", "true");
    renderAll();
    document.getElementById("closeShopEditor").focus();
  }
  function closeShopEditor() {
    editor.hidden = true;
    document.body.classList.remove("shop-editor-open");
    editorToggle.setAttribute("aria-expanded", "false");
    editorToggle.focus();
  }
  editorToggle.addEventListener("click", openShopEditor);
  document.getElementById("closeShopEditor").addEventListener("click", closeShopEditor);
  editor.addEventListener("click", event => { if (event.target === editor) closeShopEditor(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !editor.hidden) closeShopEditor();
  });
  document.getElementById("searchToggle").addEventListener("click",()=>{const row=document.getElementById("searchRow");row.hidden=!row.hidden;if(!row.hidden)search.focus();});
  search.addEventListener("input",renderProducts);
  function renderAll(){renderTabs();renderProducts();renderAdminList();renderCategoriesAdmin();populateCategorySelect(editingId?productForm.elements.category.value:"");}
  renderAll();
})();
