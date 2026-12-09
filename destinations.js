(() => {
  const STORAGE_KEY = "liquid_glass_bio_data_v1";
  const DEST_KEY = "liquid_glass_destinations_v1";
  const defaults = [
    {id:"medan",name:"Medan",province:"Sumatera Utara",description:"Kota kuliner, Istana Maimun, budaya & sejarah...",map:"https://www.google.com/maps/search/?api=1&query=Medan"},
    {id:"bandung",name:"Bandung",province:"Jawa Barat",description:"Kota kembang, wisata alam Tangkuban Perahu...",map:"https://www.google.com/maps/search/?api=1&query=Bandung"},
    {id:"siantar",name:"Pematang Siantar",province:"Sumatera Utara",description:"Kota roti ganda, kuliner, & transit Danau Toba...",map:"https://www.google.com/maps/search/?api=1&query=Pematang+Siantar"},
    {id:"samosir",name:"Samosir",province:"Sumatera Utara",description:"Pulau indah di tengah Danau Toba, budaya Batak...",map:"https://www.google.com/maps/search/?api=1&query=Samosir"}
  ];
  const $ = id => document.getElementById(id);
  let data = {topHeaderLabel:"My space",background:{type:"default",src:"",fit:"cover",position:"center center",overlay:28},categories:[{id:"destinasi",label:"Destinasi Favorit",icon:"pin"},{id:"profil-saya",label:"Profil Saya",icon:"user"},{id:"affiliate",label:"Affiliate Saya",icon:"bag"}]};
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved) data = {...data,...saved,background:{...data.background,...(saved.background||{})},categories:Array.isArray(saved.categories)?saved.categories:data.categories};
  } catch(e) {}
  let destinations = defaults;
  try {
    const savedDest = JSON.parse(localStorage.getItem(DEST_KEY) || "null");
    if (Array.isArray(savedDest)) destinations = savedDest;
  } catch(e) {}
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeUrl = value => {
    try { const u = new URL(value); return ["http:","https:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
  };
  const save = () => localStorage.setItem(DEST_KEY, JSON.stringify(destinations));
  function guessProvince(name){
    const n=String(name||"").toLowerCase();
    if(/medan|siantar|samosir|berastagi|binjai|perbaungan|deli/.test(n)) return "Sumatera Utara";
    if(/bandung|bogor|bekasi|garut|tasik|cirebon/.test(n)) return "Jawa Barat";
    if(/jakarta/.test(n)) return "DKI Jakarta";
    if(/yogyakarta|jogja/.test(n)) return "DI Yogyakarta";
    if(/surabaya|malang/.test(n)) return "Jawa Timur";
    return "";
  }
  $("destinationTopTitle").textContent = data.topHeaderLabel || "My space";
  const bg = data.background || {}, stage = $("bgStage");
  if ($("bgOverlay")) $("bgOverlay").style.background = `rgba(8,14,28,${(Number(bg.overlay ?? 28)/100).toFixed(2)})`;
  if (bg.src && bg.type === "image") { const img=$("bgImage"); img.src=bg.src; img.style.display="block"; img.style.objectFit=bg.fit||"cover"; img.style.objectPosition=bg.position||"center center"; stage.style.setProperty("--default-mountain-opacity","0"); }
  if (bg.src && bg.type === "video") { const video=$("bgVideo"); video.src=bg.src; video.style.display="block"; stage.style.setProperty("--default-mountain-opacity","0"); }
  const grid=$("destinationGrid"), manage=$("destinationManageList");
  const pinSvg='<svg viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  function render() {
    grid.innerHTML = destinations.length ? destinations.map((d,i)=>{
      const province=d.province||guessProvince(d.name);
      const cityLink=`city.html?city=${encodeURIComponent(d.name)}&province=${encodeURIComponent(province)}`;
      return `<article class="destination-card destination-card-clickable" data-city-link="${escapeHTML(cityLink)}" tabindex="0" role="link" aria-label="Jelajahi ${escapeHTML(d.name)}"><div class="destination-card-heading"><h2>${escapeHTML(d.name)}</h2></div><p>${escapeHTML(d.description)}</p><a class="destination-more" href="${escapeHTML(cityLink)}">JELAJAHI ↗</a></article>`;
    }).join("") : '<p class="destination-empty">Belum ada destinasi. Tambahkan destinasi melalui tombol Kelola Destinasi.</p>';
    manage.innerHTML = destinations.length ? destinations.map(d=>`<div class="destination-manage-item"><div><strong>${escapeHTML(d.name)}</strong><span>${escapeHTML(d.description)}</span></div><div class="destination-manage-actions"><button type="button" data-edit="${escapeHTML(d.id)}">Edit</button><button type="button" data-delete="${escapeHTML(d.id)}">Hapus</button></div></div>`).join("") : '<p class="destination-empty">Belum ada destinasi tersimpan.</p>';
  }
  render();
  grid.addEventListener("click",e=>{
    if(e.target.closest("a")) return;
    const card=e.target.closest("[data-city-link]");
    if(card) location.href=card.dataset.cityLink;
  });
  grid.addEventListener("keydown",e=>{
    if((e.key==="Enter"||e.key===" ") && e.target.matches("[data-city-link]")){e.preventDefault();location.href=e.target.dataset.cityLink;}
  });
  const modal=$("destinationEditor"), form=$("destinationForm");
  function openModal(){modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.classList.add("destination-modal-open");showTab("list");}
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.classList.remove("destination-modal-open");}
  function showTab(tab){
    document.querySelectorAll("[data-dest-tab]").forEach(b=>b.classList.toggle("active",b.dataset.destTab===tab));
    $("destinationListPanel").hidden=tab!=="list"; $("destinationFormPanel").hidden=tab!=="form";
  }
  function resetForm(){form.reset();$("destinationId").value="";$("destinationForm").querySelector('[type="submit"]').textContent="Simpan Destinasi";}
  $("openDestinationEditor").addEventListener("click",openModal);
  $("closeDestinationEditor").addEventListener("click",closeModal);
  $("cancelDestinationForm").addEventListener("click",()=>{resetForm();showTab("list");});
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeModal();});
  document.querySelectorAll("[data-dest-tab]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.destTab==="form")resetForm();showTab(b.dataset.destTab);}));
  manage.addEventListener("click",e=>{
    const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
    if(edit){const d=destinations.find(x=>x.id===edit.dataset.edit);if(!d)return;$("destinationId").value=d.id;$("destinationName").value=d.name;$("destinationDescription").value=d.description;$("destinationProvince").value=d.province||guessProvince(d.name);$("destinationForm").querySelector('[type="submit"]').textContent="Simpan Perubahan";showTab("form");}
    if(del){const d=destinations.find(x=>x.id===del.dataset.delete);if(!d)return;if(confirm(`Hapus destinasi "${d.name}"?`)){destinations=destinations.filter(x=>x.id!==d.id);save();render();}}
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const id=$("destinationId").value || `dest-${Date.now()}`;
    const name=$("destinationName").value.trim(), province=$("destinationProvince").value.trim(), description=$("destinationDescription").value.trim();
    if(!name||!description){alert("Isi nama dan deskripsi destinasi.");return;}
    const item={id,name,province:province||guessProvince(name),description};
    const index=destinations.findIndex(x=>x.id===id);
    if(index>=0)destinations[index]=item;else destinations.push(item);
    save();render();resetForm();showTab("list");
  });
  const nav=$("destinationBottomNav");
  const icon={pin:pinSvg,user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.6 3.6-6 8-6s8 2.4 8 6"/></svg>',bag:'<svg viewBox="0 0 24 24"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>'};
  (data.categories||[]).forEach(cat=>{const b=document.createElement("button");b.type="button";b.className="destination-nav-item";b.innerHTML=(icon[(cat.icon||"").toLowerCase()]||icon.pin)+`<span>${escapeHTML(cat.label||"Menu")}</span>`;b.addEventListener("click",()=>{b.classList.remove("is-nav-switching");void b.offsetWidth;b.classList.add("is-nav-switching");const id=(cat.id||"").toLowerCase(),label=(cat.label||"").toLowerCase();const go=url=>{const app=document.querySelector(".destination-app");if(app){app.style.transition="opacity .18s ease,transform .2s cubic-bezier(.22,1,.36,1)";app.style.opacity="0";app.style.transform="translateY(-5px)";}setTimeout(()=>{location.href=url;},150);};if(id.includes("destinasi")||label.includes("destinasi")){window.scrollTo({top:0,behavior:"smooth"});return;}if(cat.targetPage==="ecommerce.html"||id.includes("affiliate")||label.includes("affiliate"))go("ecommerce.html");else go("index.html");});nav.appendChild(b);});
})();