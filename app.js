/* ==========================================================================
   U-BOAT ARCHIV ATLANTIK - MOTOR PRINCIPAL (IndexedDB + CRUD + SIMULADORS)
   ========================================================================== */

const DB_NAME = 'UBoatArchivDB_v8';
const DB_STORE = 'archiveStore';
const DB_KEY = 'mainData';

let appData = null;
let currentSectionId = 'inici';
let currentHistoriaTab = 0;
let isEditMode = false;
let isRotlicht = false;

// Estat Wolfpack
let wpYear = 1943;
let wpVisibleRoutes = {};
let wpFullscreen = false;
let wpFocusedRoute = null;
let wpTdc = { targetSpd: 12, aob: 90, ownSpd: 3 };
let sonarAnimId = null;
let sonarSweepAngle = 0;
let sonarPingWave = 0;

// Estat Enigma M4
let enigmaState = { r1: 0, r2: 4, r3: 7, r4: 2, ref: 'C', input: 'U-BOOT VII' };

// Estat Periscopi
let periState = {
  filter: 'day',
  zoom: 1,
  bearing: 300,
  targetIdx: 0,
  mastHeight: 28,
  mils: 16,
  torpedo: 'G7a',
  targets: [
    { name: 'SC-122 Mercant Gran', type: 'Freighter 7.500 BRT', speed: 12, aob: 80, mast: 28, dist: 1250 },
    { name: 'Petrolier T2', type: 'T2 Tanker 10.400 BRT', speed: 14, aob: 65, mast: 32, dist: 1600 },
    { name: 'Destructor Escorta', type: 'Flower Class Corvette', speed: 18, aob: 45, mast: 22, dist: 950 }
  ]
};

// Estat Quiz
let quizState = { idx: 0, score: 0, answered: null };

// Estat Modal Editor Foto
let photoEditTarget = null;
let photoTempData = { src: '', height: 220, fit: 'cover', pos: 'center center' };

/* -------------------- 1. INDEXEDDB IL·LIMITAT -------------------- */
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadDataFromDB() {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const store = tx.objectStore(DB_STORE);
      const req = store.get(DB_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function saveDataToDB() {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      const store = tx.objectStore(DB_STORE);
      store.put(appData, DB_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (err) {
    console.error('Error guardant a IndexedDB:', err);
  }
}

/* -------------------- 2. ÀUDIO SONAR REAL (WEB AUDIO API) -------------------- */
function playSonarPing() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(1435, now + 0.9);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);

    // Eco submarí retardat
    const echo = ctx.createOscillator();
    const echoGain = ctx.createGain();
    echo.type = 'sine';
    echo.frequency.setValueAtTime(1440, now + 0.45);
    echoGain.gain.setValueAtTime(0.001, now + 0.45);
    echoGain.gain.linearRampToValueAtTime(0.09, now + 0.48);
    echoGain.gain.exponentialRampToValueAtTime(0.0005, now + 1.5);
    echo.connect(echoGain);
    echoGain.connect(ctx.destination);
    echo.start(now + 0.45);
    echo.stop(now + 1.55);
  } catch (e) {
    console.warn('Audio bloquejat pel navegador fins interacció:', e);
  }
}

/* -------------------- 3. INICIALITZACIÓ -------------------- */
window.addEventListener('DOMContentLoaded', async () => {
  const saved = await loadDataFromDB();
  appData = saved ? saved : JSON.parse(JSON.stringify(window.DEFAULT_ARCHIVE_DATA));

  appData.wolfpackRoutes.forEach(r => { wpVisibleRoutes[r.id] = true; });

  document.getElementById('btnEnterApp').addEventListener('click', () => {
    document.getElementById('splashScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    playSonarPing();
    renderAll();
  });

  document.getElementById('btnToggleEdit').addEventListener('click', () => {
    isEditMode = !isEditMode;
    document.getElementById('btnToggleEdit').classList.toggle('active-edit', isEditMode);
    document.getElementById('editModeLabel').textContent = isEditMode ? 'EDITANT' : 'LECTURA';
    document.getElementById('editSidebarTop').classList.toggle('hidden', !isEditMode);
    document.getElementById('editSidebarBottom').classList.toggle('hidden', !isEditMode);
    renderAll();
  });

  document.getElementById('btnSonarTop').addEventListener('click', playSonarPing);

  document.getElementById('btnRotlicht').addEventListener('click', () => {
    isRotlicht = !isRotlicht;
    document.body.classList.toggle('rotlicht', isRotlicht);
    document.getElementById('rotlichtLabel').textContent = isRotlicht ? 'NORMAL' : 'ROTLICHT';
  });

  document.getElementById('btnAddSection').addEventListener('click', addNewSection);
  document.getElementById('btnExportJson').addEventListener('click', exportJsonBackup);
  document.getElementById('inputImportJson').addEventListener('change', importJsonBackup);
  document.getElementById('btnResetDb').addEventListener('click', async () => {
    if (confirm('Vols restaurar tota la base de dades als valors inicials de fàbrica?')) {
      appData = JSON.parse(JSON.stringify(window.DEFAULT_ARCHIVE_DATA));
      await saveDataToDB();
      renderAll();
    }
  });

  setupPhotoModalEvents();
  document.getElementById('btnCloseLightbox').addEventListener('click', () => {
    document.getElementById('lightboxModal').classList.add('hidden');
  });
});

function renderAll() {
  document.getElementById('appMainTitle').textContent = appData.appTitle;
  document.getElementById('appSubTitle').textContent = appData.appSubtitle;
  renderSidebar();
  renderMainContent();
}

/* -------------------- 4. SIDEBAR -------------------- */
function renderSidebar() {
  const nav = document.getElementById('sidebarNav');
  const fixedItems = [
    { id: 'inici', name: 'INICI', icon: '✦' },
    { id: 'historia', name: 'HISTÒRIA', icon: '▤' }
  ];

  let html = fixedItems.map(item => `
    <button class="nav-item ${currentSectionId === item.id ? 'active' : ''}" data-sec="${item.id}">
      <span class="nav-item-left"><span>${item.icon}</span> <span>${item.name}</span></span>
      ${currentSectionId === item.id ? '<span>•</span>' : ''}
    </button>
  `).join('');

  html += appData.sections.map((sec, idx) => `
    <div style="display:flex; gap:4px; align-items:center;">
      <button class="nav-item ${currentSectionId === sec.id ? 'active' : ''}" data-sec="${sec.id}" style="flex:1;">
        <span class="nav-item-left"><span>${sec.icon || '◈'}</span> <span>${sec.name}</span></span>
        ${currentSectionId === sec.id ? '<span>•</span>' : ''}
      </button>
      ${isEditMode && sec.type === 'cards' ? `<button class="btn-card-action danger" title="Esborrar secció" onclick="deleteSection(${idx})">✕</button>` : ''}
    </div>
  `).join('');

  nav.innerHTML = html;
  nav.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      currentSectionId = btn.dataset.sec;
      renderAll();
    });
  });
}

async function addNewSection() {
  const name = prompt('1/2 • Nom de la nova secció (ex: DECORACIONS, FLOTILLES):');
  if (!name || !name.trim()) return;
  const cleanName = name.trim().toUpperCase();

  // Llistat numerat de les seccions actuals per triar la posició
  const menuList = appData.sections
    .map((s, i) => `${i + 1}. Després de ${s.name}`)
    .join('\n');

  const posInput = prompt(
    `2/2 • Després de quina secció vols col·locar "${cleanName}"?\n` +
    `(Escriu el número o deixa-ho en blanc per posar-la al final):\n\n` +
    `0. Al principi de tot (després d'HISTÒRIA)\n` +
    menuList
  );

  const id = 'sec-' + Date.now();
  const newSectionObj = {
    id,
    name: cleanName,
    icon: '◈',
    title: cleanName,
    subtitle: 'NOVA SECCIÓ PERSONALITZADA',
    type: 'cards',
    items: [
      {
        id: 'item-' + Date.now(),
        badge: 'EXEMPLE',
        pill: 'FITXA INICIAL',
        rightStat: '1943',
        title: 'Nou registre de ' + cleanName,
        specs: 'Dades tècniques • Clica per editar',
        desc: 'Descripció editable en mode edició (ull superior). Pots canviar la foto i ajustar-ne la mida individualment.',
        photo: {
          src: makeBlueprintSvg(cleanName, 'ARXIU PERSONALITZAT', 'uboat'),
          height: 220,
          fit: 'cover',
          pos: 'center center'
        }
      }
    ]
  };

  const parsedIndex = posInput !== null && posInput.trim() !== '' ? Number(posInput) : NaN;
  if (!Number.isNaN(parsedIndex) && parsedIndex >= 0 && parsedIndex <= appData.sections.length) {
    appData.sections.splice(parsedIndex, 0, newSectionObj);
  } else {
    appData.sections.push(newSectionObj);
  }

  currentSectionId = id;
  await saveDataToDB();
  renderAll();
}


async function deleteSection(idx) {
  if (!confirm('Segur que vols esborrar aquesta secció sencera?')) return;
  appData.sections.splice(idx, 1);
  currentSectionId = 'inici';
  await saveDataToDB();
  renderAll();
}
/* -------------------- 5. RENDERITZAT PRINCIPAL -------------------- */
function renderMainContent() {
  const main = document.getElementById('mainContent');
  if (currentSectionId === 'inici') {
    main.innerHTML = renderInici();
    bindInlineEdits();
    return;
  }
  if (currentSectionId === 'historia') {
    main.innerHTML = renderHistoria();
    bindHistoriaEvents();
    bindInlineEdits();
    return;
  }

  const secIndex = appData.sections.findIndex(s => s.id === currentSectionId);
  if (secIndex === -1) return;
  const sec = appData.sections[secIndex];

  if (sec.type === 'wolfpack') {
    main.innerHTML = renderWolfpack(sec, secIndex);
    bindWolfpackEvents();
  } else if (sec.type === 'vida') {
    main.innerHTML = renderVida(sec, secIndex);
  } else if (sec.type === 'enigma') {
    main.innerHTML = renderEnigma(sec, secIndex);
    bindEnigmaEvents();
  } else if (sec.type === 'periscopi') {
    main.innerHTML = renderPeriscopi(sec, secIndex);
    bindPeriscopiEvents();
  } else if (sec.type === 'quiz') {
    main.innerHTML = renderQuiz(sec, secIndex);
    bindQuizEvents();
  } else {
    main.innerHTML = renderCardsSection(sec, secIndex);
  }
  bindInlineEdits();
}

function editableAttr(path) {
  return isEditMode ? `contenteditable="true" data-path="${path}"` : '';
}

function bindInlineEdits() {
  if (!isEditMode) return;
  document.querySelectorAll('[contenteditable="true"][data-path]').forEach(el => {
    el.addEventListener('blur', async () => {
      const path = el.dataset.path;
      setByPath(appData, path, el.innerText.trim());
      await saveDataToDB();
      if (path.endsWith('.name') || path.endsWith('.tabName')) renderSidebar();
    });
  });
}

function setByPath(obj, path, value) {
  const parts = path.split('.');
  let ref = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    ref = ref[parts[i]];
  }
  ref[parts[parts.length - 1]] = value;
}

function getByPath(obj, path) {
  return path.split('.').reduce((acc, k) => acc[k], obj);
}

/* -------------------- 6. SECCIÓ INICI -------------------- */
function renderInici() {
  const d = appData.inici;
  return `
    <div class="hero-grid">
      <div>
        <h1 class="hero-big-title" ${editableAttr('inici.title')}>${d.title}</h1>
        <div class="kpi-row">
          ${d.kpis.map((k, i) => `
            <div class="kpi-box">
              <div class="kpi-num" ${editableAttr(`inici.kpis.${i}.value`)}>${k.value}</div>
              <div class="kpi-label" ${editableAttr(`inici.kpis.${i}.label`)}>${k.label}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-img-wrap" style="height:${d.mainPhoto.height}px;" onclick="handlePhotoClick('inici.mainPhoto', '${d.title}')">
          <img src="${d.mainPhoto.src}" style="object-fit:${d.mainPhoto.fit}; object-position:${d.mainPhoto.pos};" alt="U-Boat Hero" />
          <span class="card-badge-top">U-BOOT ARCHIV • 1943</span>
        </div>
        ${isEditMode ? `
          <div class="card-body" style="padding:12px;">
            <button class="btn-gold-full" onclick="openPhotoEditor('inici.mainPhoto', '${d.title}')">✎ CANVIAR / AJUSTAR FOTO PORTADA</button>
          </div>
        ` : ''}
      </div>
    </div>

    <div class="panel-box">
      <div class="pill-tag" ${editableAttr('inici.badge')}>${d.badge}</div>
      <p class="prose-text" ${editableAttr('inici.description')}>${d.description}</p>
    </div>
  `;
}

/* -------------------- 7. SECCIÓ HISTÒRIA (5 SUBPESTANYES EDITABLES) -------------------- */
function renderHistoria() {
  const tabs = appData.historiaTabs;
  const active = tabs[currentHistoriaTab] || tabs[0];
  return `
    <div class="section-header">
      <div>
        <h2 class="section-title">HISTÒRIA</h2>
        <div class="section-subtitle">CRONOLOGIA NAVAL • 5 SUBSECCIONS EDITABLES</div>
      </div>
      <div class="tabs-bar">
        ${tabs.map((t, idx) => `
          <button class="subtab-btn ${idx === currentHistoriaTab ? 'active' : ''}" data-htab="${idx}">
            <span ${editableAttr(`historiaTabs.${idx}.tabName`)}>${t.tabName}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="historia-grid">
      <div class="panel-box">
        <div class="pill-tag" ${editableAttr(`historiaTabs.${currentHistoriaTab}.eraTag`)}>${active.eraTag}</div>
        <p class="prose-text" ${editableAttr(`historiaTabs.${currentHistoriaTab}.body`)}>${active.body}</p>
      </div>

      <div>
        <div class="card" style="margin-bottom:18px;">
          <div class="card-img-wrap" style="height:${active.photo.height}px;" onclick="handlePhotoClick('historiaTabs.${currentHistoriaTab}.photo', '${active.tabName}')">
            <img src="${active.photo.src}" style="object-fit:${active.photo.fit}; object-position:${active.photo.pos};" alt="${active.tabName}" />
          </div>
          ${isEditMode ? `
            <div class="card-body" style="padding:12px;">
              <button class="btn-gold-full" onclick="openPhotoEditor('historiaTabs.${currentHistoriaTab}.photo', '${active.tabName}')">✎ CANVIAR / AJUSTAR FOTO D'ÈPOCA</button>
            </div>
          ` : ''}
        </div>

        <div class="panel-box">
          <div class="edit-box-title">DADES CLAU (CLICA PER EDITAR EN MODE EDICIÓ)</div>
          <div class="facts-grid">
            ${active.facts.map((f, fi) => `
              <div ${editableAttr(`historiaTabs.${currentHistoriaTab}.facts.${fi}`)}>• ${f}</div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function bindHistoriaEvents() {
  document.querySelectorAll('[data-htab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (isEditMode && e.target.getAttribute('contenteditable') === 'true') return;
      currentHistoriaTab = Number(btn.dataset.htab);
      renderMainContent();
    });
  });
}

/* -------------------- 8. TARGETES ESTÀNDARD (TIPUS, TECNOLOGIA, ARMES, COMANDANTS, ETC.) -------------------- */
function renderCardsSection(sec, secIndex) {
  return `
    <div class="section-header">
      <div>
        <h2 class="section-title" ${editableAttr(`sections.${secIndex}.title`)}>${sec.title}</h2>
        <div class="section-subtitle" ${editableAttr(`sections.${secIndex}.subtitle`)}>${sec.subtitle}</div>
      </div>
      ${isEditMode ? `<button class="btn-gold-box" onclick="addCardItem(${secIndex})">+ AFEGIR NOVA FITXA</button>` : ''}
    </div>

    <div class="cards-grid">
      ${sec.items.map((item, idx) => renderSingleCard(item, `sections.${secIndex}.items.${idx}`, secIndex, idx)).join('')}
    </div>
  `;
}

function renderSingleCard(item, basePath, secIndex, idx) {
  return `
    <article class="card">
      <div class="card-img-wrap" style="height:${item.photo.height}px;" onclick="handlePhotoClick('${basePath}.photo', '${item.title.replace(/'/g, "\\'")}')">
        <img src="${item.photo.src}" style="object-fit:${item.photo.fit}; object-position:${item.photo.pos};" alt="${item.title}" />
        <span class="card-badge-top" ${editableAttr(`${basePath}.badge`)}>${item.badge}</span>
      </div>
      <div class="card-body">
        <div class="card-meta-row">
          <span class="card-pill" ${editableAttr(`${basePath}.pill`)}>${item.pill}</span>
          <span class="card-right-stat" ${editableAttr(`${basePath}.rightStat`)}>${item.rightStat}</span>
        </div>
        <h3 class="card-title" ${editableAttr(`${basePath}.title`)}>${item.title}</h3>
        <div class="card-specs" ${editableAttr(`${basePath}.specs`)}>${item.specs}</div>
        <p class="card-desc" ${editableAttr(`${basePath}.desc`)}>${item.desc}</p>

        ${isEditMode ? `
          <div class="card-edit-actions">
            <button class="btn-card-action" onclick="openPhotoEditor('${basePath}.photo', '${item.title.replace(/'/g, "\\'")}')">✎ CANVIAR FOTO (${item.photo.height}px)</button>
            <button class="btn-card-action danger" onclick="deleteCardItem(${secIndex}, ${idx})">✕ ESBORRAR FITXA</button>
          </div>
        ` : ''}
      </div>
    </article>
  `;
}

async function addCardItem(secIndex) {
  const sec = appData.sections[secIndex];
  sec.items.push({
    id: 'item-' + Date.now(),
    badge: 'NOU REGISTRE',
    pill: 'ETIQ. TÈCNICA',
    rightStat: '1943',
    title: 'Nova Fitxa (' + sec.name + ')',
    specs: 'Especificacions tècniques • Clica per editar',
    desc: 'Escriu aquí la descripció completa. Amb el botó Canviar Foto pots importar qualsevol imatge des del teu dispositiu.',
    photo: {
      src: makeBlueprintSvg(sec.name, 'NOVA FITXA • ARXIU', 'uboat'),
      height: 220,
      fit: 'cover',
      pos: 'center center'
    }
  });
  await saveDataToDB();
  renderMainContent();
}

async function deleteCardItem(secIndex, itemIndex) {
  if (!confirm('Vols esborrar aquesta fitxa?')) return;
  appData.sections[secIndex].items.splice(itemIndex, 1);
  await saveDataToDB();
  renderMainContent();
}

/* -------------------- 9. VIDA A BORD (ESQUEMA 9 COMPARTIMENTS + FITXES) -------------------- */
function renderVida(sec, secIndex) {
  return `
    <div class="section-header">
      <div>
        <h2 class="section-title" ${editableAttr(`sections.${secIndex}.title`)}>${sec.title}</h2>
        <div class="section-subtitle" ${editableAttr(`sections.${secIndex}.subtitle`)}>${sec.subtitle}</div>
      </div>
      ${isEditMode ? `<button class="btn-gold-box" onclick="addCardItem(${secIndex})">+ AFEGIR COMPARTIMENT</button>` : ''}
    </div>

    <div class="panel-box">
      <div class="edit-box-title">SECCIÓ LONGITUDINAL U-BOOT TYP VIIC (DE PROA A POPA)</div>
      <svg viewBox="0 0 900 135" style="width:100%; max-height:140px; margin:10px 0;">
        <path d="M25 80 Q95 38 190 38 L720 38 Q825 38 875 75 Q825 108 720 108 L190 108 Q95 108 25 80 Z" fill="#0d1d36" stroke="#c9a86a" stroke-width="2.5"/>
        <rect x="420" y="12" width="75" height="26" rx="4" fill="#132542" stroke="#c9a86a" stroke-width="2"/>
        ${[1,2,3,4,5,6,7,8,9].map((n, i) => {
          const x = 95 + i * 82;
          return `
            <line x1="${x}" y1="38" x2="${x}" y2="108" stroke="#c9a86a" stroke-opacity="0.45" stroke-dasharray="4 3"/>
            <circle cx="${x + 36}" cy="73" r="14" fill="#c9a86a"/>
            <text x="${x + 36}" y="78" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="13" fill="#081220">${n}</text>
          `;
        }).join('')}
      </svg>
      <div class="facts-grid" style="grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));">
        ${sec.compartments.map((c, ci) => `
          <div><strong style="color:var(--gold);">${c.name}:</strong> <span ${editableAttr(`sections.${secIndex}.compartments.${ci}.summary`)}>${c.summary}</span></div>
        `).join('')}
      </div>
    </div>

    <div class="cards-grid">
      ${sec.items.map((item, idx) => renderSingleCard(item, `sections.${secIndex}.items.${idx}`, secIndex, idx)).join('')}
    </div>
  `;
}

/* -------------------- 10. WOLFPACK MAPA ANIMAT + FULLSCREEN -------------------- */
const WP_ROUTE_META = {
  HX:  { yearsTag: '39-45', desc: 'Halifax → Liverpool (Fast)', lx: 345, ly: 132, path: 'M 175 172 Q 340 112 510 142' },
  SC:  { yearsTag: '40-45', desc: 'Sydney/Halifax → UK (Slow)', lx: 365, ly: 150, path: 'M 175 178 Q 345 132 515 152' },
  ON:  { yearsTag: '40-45', desc: 'UK → North America Outbound', lx: 330, ly: 112, path: 'M 515 136 Q 345 94 175 164' },
  ONS: { yearsTag: '41-45', desc: 'UK → North America Slow Out', lx: 310, ly: 125, path: 'M 518 148 Q 345 118 175 170' },
  UC:  { yearsTag: '42-45', desc: 'Curaçao/NY → UK Tankers', lx: 340, ly: 186, path: 'M 148 224 Q 345 176 520 156' },
  CU:  { yearsTag: '42-45', desc: 'UK → Curaçao Outbound', lx: 370, ly: 200, path: 'M 520 162 Q 345 192 148 232' },
  OS:  { yearsTag: '40-45', desc: 'Liverpool → Freetown South', lx: 482, ly: 256, path: 'M 515 162 Q 465 252 470 324' },
  SL:  { yearsTag: '39-45', desc: 'Freetown → UK Sierra Leone', lx: 440, ly: 250, path: 'M 470 324 Q 425 242 512 164' },
  HG:  { yearsTag: '39-44', desc: 'Gibraltar → UK Homeward', lx: 476, ly: 188, path: 'M 492 232 Q 465 194 512 158' },
  OG:  { yearsTag: '39-44', desc: 'UK → Gibraltar Outbound', lx: 448, ly: 202, path: 'M 512 158 Q 448 196 492 232' }
};


function renderWolfpack(sec, secIndex) {
  const activeRoutes = appData.wolfpackRoutes.filter(r => wpYear >= r.years[0] && wpYear <= r.years[1]);
  const visibleCount = activeRoutes.filter(r => wpVisibleRoutes[r.id]).length;

  // Càlcul Vorhaltrechner (Disc Atac)
  const torpSpd = 30;
  const sinLead = (wpTdc.targetSpd * Math.sin((wpTdc.aob * Math.PI) / 180)) / torpSpd;
  const leadAngle = (Math.asin(Math.max(-0.98, Math.min(0.98, sinLead))) * 180) / Math.PI;
  const gyroAngle = (90 + leadAngle).toFixed(1);

  return `
    <div id="wolfpackContainer" class="${wpFullscreen ? 'fullscreen-mode' : ''}">
      <div class="section-header">
        <div>
          <h2 class="section-title" ${editableAttr(`sections.${secIndex}.title`)}>${sec.title}</h2>
          <div class="section-subtitle" ${editableAttr(`sections.${secIndex}.subtitle`)}>${sec.subtitle}</div>
        </div>
      </div>

      <!-- BARRA CONTROLS SUPERIOR -->
      <div class="wolfpack-toolbar">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span class="pill-tag" style="margin:0;">ANY: <strong id="wpYearVal">${wpYear}</strong></span>
          <input type="range" id="wpYearSlider" min="1939" max="1945" value="${wpYear}" style="accent-color:var(--gold);" />
          <button id="btnBlackMay" class="btn-card-action">BLACK MAY • PUNT ÀLGID</button>
        </div>

        <button id="btnToggleWpFull" class="btn-gold-box" style="padding:9px 18px;">
          ${wpFullscreen ? '✕ TANCAR PANTALLA COMPLETA' : '⛶ AMPLIAR MAPA PANTALLA COMPLETA'}
        </button>

        <div style="display:flex; align-items:center; gap:8px;">
          <span class="wp-status-pill gold">TOTES 10 RUTES</span>
          <span style="font-family:var(--font-mono);font-size:10px;color:var(--text-muted);">Slider any + checkboxes llegenda + clica per focus</span>
        </div>
      </div>

      <!-- GRAELLA PRINCIPAL (ESQUERRA MAPA+LLEGENDA+SONAR / DRETA RUDELTAKTIK+15 PUNTS+TDC) -->
      <div class="wp-main-layout">
        <div class="wp-left-col">
          <!-- MAPA ATLÀNTIC SVG -->
          <div class="wp-map-card">
                        <svg viewBox="0 0 720 350" style="width:100%; height:auto; display:block; background:#051021; border-radius:8px;">
              <!-- Graella de coordenades -->
              <g stroke="#c9a86a" stroke-opacity="0.1" stroke-width="1">
                <line x1="0" y1="60" x2="720" y2="60"/><line x1="0" y1="120" x2="720" y2="120"/>
                <line x1="0" y1="180" x2="720" y2="180"/><line x1="0" y1="240" x2="720" y2="240"/>
                <line x1="0" y1="300" x2="720" y2="300"/><line x1="144" y1="0" x2="144" y2="350"/>
                <line x1="288" y1="0" x2="288" y2="350"/><line x1="432" y1="0" x2="432" y2="350"/>
                <line x1="576" y1="0" x2="576" y2="350"/>
              </g>

              <!-- Groenlàndia -->
              <path d="M215 16 L295 12 L312 44 L256 72 L220 52 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.45" stroke-width="1.2"/>
              <!-- Islàndia -->
              <path d="M330 68 L368 64 L376 80 L338 84 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.55" stroke-width="1.2"/>
              <!-- Amèrica del Nord (Canadà / Halifax / New York) -->
              <path d="M12 75 L155 88 L202 132 L178 174 L145 226 L82 282 L12 292 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.45" stroke-width="1.2"/>
              <!-- Regne Unit i Irlanda -->
              <path d="M472 104 L504 95 L518 135 L485 142 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.55" stroke-width="1.2"/>
              <path d="M450 120 L468 116 L470 135 L450 137 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.5"/>
              <!-- Escandinàvia (Noruega / Bergen / Trondheim) -->
              <path d="M534 28 L612 18 L630 72 L575 98 L540 86 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.45" stroke-width="1.2"/>
              <!-- Europa Continental (Alemanya / França / Espanya) -->
              <path d="M530 116 L668 102 L704 168 L598 202 L516 224 L495 212 L526 172 L516 148 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.45" stroke-width="1.2"/>
              <!-- Àfrica Occidental (Gibraltar / Freetown) -->
              <path d="M488 234 L615 230 L668 335 L475 335 L455 298 Z" fill="#162844" stroke="#c9a86a" stroke-opacity="0.45" stroke-width="1.2"/>

              <!-- Zona AIR GAP / BLACK PIT -->
              <ellipse cx="352" cy="122" rx="82" ry="24" fill="rgba(239,68,68,0.08)" stroke="#ef4444" stroke-opacity="0.5" stroke-dasharray="4 3"/>
              <text x="352" y="125" text-anchor="middle" fill="#ff8a8a" font-family="monospace" font-size="9" letter-spacing="1.2">AIR GAP • BLACK PIT</text>

              <!-- 10 RUTES ANIMADES + ETIQUETA CENTRAL -->
              ${activeRoutes.map(r => {
                if (!wpVisibleRoutes[r.id]) return '';
                const meta = WP_ROUTE_META[r.id] || { lx: 350, ly: 165, path: r.path };
                const dimmed = wpFocusedRoute && wpFocusedRoute !== r.id;
                return `
                  <g opacity="${dimmed ? '0.2' : '1'}">
                    <path d="${meta.path}" fill="none" stroke="${r.color}" stroke-width="${wpFocusedRoute === r.id ? '3.6' : '2.3'}" class="route-path-anim"/>
                    <rect x="${meta.lx - 15}" y="${meta.ly - 8}" width="30" height="13" rx="3" fill="#061021" stroke="${r.color}" stroke-width="1"/>
                    <text x="${meta.lx}" y="${meta.ly + 1.5}" text-anchor="middle" fill="${r.color}" font-family="monospace" font-size="8.5" font-weight="bold">${r.id}</text>
                  </g>
                `;
              }).join('')}

              <!-- 15 PORTS I BASES -->
              <g font-family="monospace" font-size="9.5" fill="#e6edf7">
                <circle cx="350" cy="74" r="3.5" fill="#e6edf7"/><text x="358" y="76">Reykjavik</text>
                <circle cx="566" cy="50" r="3.5" fill="#e6edf7"/><text x="574" y="52">Trondheim</text>
                <circle cx="548" cy="74" r="3.5" fill="#e6edf7"/><text x="556" y="76">Bergen</text>
                <circle cx="498" cy="102" r="3.5" fill="#e6edf7"/><text x="434" y="102">Scapa Flow</text>
                <circle cx="586" cy="112" r="3.5" fill="#c9a86a"/><text x="594" y="114">Kiel</text>
                <circle cx="580" cy="126" r="3.5" fill="#c9a86a"/><text x="588" y="129">Hamburg</text>
                <circle cx="176" cy="170" r="4" fill="#ef4444"/><text x="124" y="169">Halifax</text>
                <circle cx="146" cy="224" r="4" fill="#3b82f6"/><text x="88" y="226">New York</text>
                <circle cx="518" cy="150" r="4" fill="#ef4444"/><text x="526" y="150">Brest</text>
                <circle cx="523" cy="161" r="4.5" fill="#ef4444"/><text x="532" y="162" fill="#ff8a8a" font-weight="bold">Lorient</text>
                <circle cx="527" cy="172" r="3.5" fill="#c9a86a"/><text x="535" y="174">La Pallice</text>
                <circle cx="525" cy="183" r="3.5" fill="#c9a86a"/><text x="533" y="185">St Nazaire</text>
                <circle cx="528" cy="195" r="3.5" fill="#c9a86a"/><text x="536" y="198">Bordeaux</text>
                <circle cx="492" cy="230" r="4" fill="#f472b6"/><text x="501" y="233">Gibraltar</text>
                <circle cx="472" cy="322" r="4" fill="#eab308"/><text x="481" y="325">Freetown</text>
              </g>
            </svg>

            </svg>

            <div class="wp-status-strip">
              <span class="wp-status-pill gold">• Lorient/Brest 120 U-Boots ACTIUS</span>
              <span class="wp-status-pill">• 10 RUTES AMB DASHARRAY • LABEL • CHECKBOX LLEGENDA</span>
              <span class="wp-status-pill gold">• ${wpYear} • 15 PUNTS • ${visibleCount}/${activeRoutes.length} VISIBLES</span>
            </div>
          </div>

          <!-- LLEGENDA 10 RUTES (GRAELLA 5x2) -->
          <div class="wp-legend-box">
            <div class="wp-legend-header">
              <span class="edit-box-title" style="margin:0;">LLEGENDA • 10 RUTES • CHECKBOXES PER MOSTRAR/AMAGAR • CLICA PER FOCUS</span>
              <div style="display:flex; gap:6px;">
                <button id="btnWpShowAll" class="btn-card-action">MOSTRAR TOTES</button>
                <button id="btnWpHideAll" class="btn-card-action">AMAGAR TOTES</button>
              </div>
            </div>

            <div class="wp-legend-grid-5">
              ${appData.wolfpackRoutes.map(r => {
                const meta = WP_ROUTE_META[r.id] || { yearsTag: '39-45', desc: r.name };
                const isFoc = wpFocusedRoute === r.id;
                return `
                  <div class="wp-route-tile ${isFoc ? 'focused' : ''}" data-focus-route="${r.id}">
                    <div class="wp-route-tile-top">
                      <label style="display:flex;align-items:center;gap:5px;cursor:pointer;" onclick="event.stopPropagation()">
                        <input type="checkbox" data-route="${r.id}" ${wpVisibleRoutes[r.id] ? 'checked' : ''} style="accent-color:${r.color};" />
                        <span style="color:${r.color};">${r.id}</span>
                      </label>
                      <span class="wp-year-badge">${meta.yearsTag}</span>
                    </div>
                    <div style="border-top:2px dashed ${r.color}; margin:2px 0;"></div>
                    <div class="wp-route-sub" title="${meta.desc}">${meta.desc}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- SONAR CANVAS FUNCIONAL -->
          <div id="sonarPingSection" class="sonar-canvas-box wp-bottom-modules">
            <canvas id="wpSonarCanvas" width="760" height="270"></canvas>
            <div class="sonar-canvas-footer">
              <span>SONAR CANVAS FUNCIONAL • GHG / SU APPARAT • MOVIMENT CONTINU • SWEEP + PING</span>
              <button id="btnCanvasPing" class="btn-gold-box" style="padding:7px 16px; font-size:11px;">PING TEST</button>
            </div>
          </div>
        </div>

        <!-- COLUMNA DRETA -->
        <div class="wp-right-col">
          <div class="panel-box" style="margin-bottom:0;">
            <div class="edit-box-title">RUDELTAKTIK • ${wpYear} • COLORS OFICIALS</div>
            <p style="font-size:12.5px; line-height:1.55; color:var(--text-muted);">
              Un U-Boot troba comboi HX/SC, no ataca. Transmet Kurzsignal Enigma: posició, rumb, velocitat. BdU coordina 6-20 U-Boots des de Lorient Keroman. Ataquen de nit en superfície (més ràpids, silueta baixa).
            </p>

            <div class="wp-stat-pair">
              <div class="wp-stat-mini">
                <strong style="color:var(--gold);">ANY ${wpYear} • BASES FR ACTIVES</strong><br/>
                • SLIDER 1939-1945
              </div>
              <div class="wp-stat-mini">
                <strong style="color:var(--gold);">RUTES ACTIVES ANY: ${activeRoutes.length}/10</strong><br/>
                • VISIBLES CHECKBOX: ${visibleCount}/10
              </div>
            </div>

            <div class="edit-box-title" style="margin-top:14px;">15 PUNTS CLAU •</div>
            <div class="wp-points-list">
              ${appData.wolfpackPoints.map((pt, pi) => {
                const cleanText = pt.replace(/^\d+\.\s*/, '');
                return `
                  <div class="wp-point-item">
                    <span class="wp-point-num">${pi + 1}</span>
                    <span ${editableAttr(`wolfpackPoints.${pi}`)}>${cleanText}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- DISC ATAC VORHALTRECHNER -->
          <div class="panel-box wp-bottom-modules" style="margin-bottom:0;">
            <div class="edit-box-title">DISC ATAC • VORHALTRECHNER</div>

            <div class="tdc-slider-group">
              <div class="tdc-slider-label">
                <span>Vel Objectiu ${wpTdc.targetSpd} kn</span>
              </div>
              <input type="range" id="tdcTargetSpd" min="4" max="24" value="${wpTdc.targetSpd}" />
            </div>

            <div class="tdc-slider-group">
              <div class="tdc-slider-label">
                <span>AoB ${wpTdc.aob}°</span>
              </div>
              <input type="range" id="tdcAob" min="0" max="180" value="${wpTdc.aob}" />
            </div>

            <div class="tdc-slider-group">
              <div class="tdc-slider-label">
                <span>Vel pròpia ${wpTdc.ownSpd} kn</span>
              </div>
              <input type="range" id="tdcOwnSpd" min="0" max="18" value="${wpTdc.ownSpd}" />
            </div>

            <div class="tdc-readout">
              Lead angle: <strong>${leadAngle.toFixed(1)}°</strong><br/>
              Gyro angle: <strong>${gyroAngle}°</strong><br/>
              <span style="color:var(--text-muted); font-size:11px;">Torpedo G7a 30kn • Dist 1800m</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function startSonarCanvasLoop() {
  if (sonarAnimId) cancelAnimationFrame(sonarAnimId);
  const canvas = document.getElementById('wpSonarCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function draw() {
    if (!document.getElementById('wpSonarCanvas')) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(cx, cy) - 16;

    ctx.fillStyle = isRotlicht ? '#120202' : '#050d1a';
    ctx.fillRect(0, 0, w, h);

    const primaryColor = isRotlicht ? '#ff5c5c' : '#c9a86a';
    const sweepColor = isRotlicht ? 'rgba(255, 77, 77, 0.25)' : 'rgba(16, 185, 129, 0.22)';

    // Anells de distància
    ctx.strokeStyle = isRotlicht ? 'rgba(255,92,92,0.22)' : 'rgba(201,168,106,0.2)';
    ctx.lineWidth = 1;
    [0.33, 0.66, 1].forEach(f => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Eixos
    ctx.beginPath();
    ctx.moveTo(cx - maxR, cy); ctx.lineTo(cx + maxR, cy);
    ctx.moveTo(cx, cy - maxR); ctx.lineTo(cx, cy + maxR);
    ctx.stroke();

    // Escombrat radar continu
    sonarSweepAngle = (sonarSweepAngle + 0.025) % (Math.PI * 2);
    ctx.fillStyle = sweepColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, sonarSweepAngle - 0.45, sonarSweepAngle);
    ctx.closePath();
    ctx.fill();

    // Línia capçal escombrat
    ctx.strokeStyle = isRotlicht ? '#ff5c5c' : '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sonarSweepAngle) * maxR, cy + Math.sin(sonarSweepAngle) * maxR);
    ctx.stroke();

    // Contactes de comboi simulats
    const blips = [
      { ang: 0.9, dist: 0.55, label: 'CONVOY HX' },
      { ang: 2.4, dist: 0.72, label: 'ESCORT' },
      { ang: 4.8, dist: 0.42, label: 'TANKER' }
    ];
    blips.forEach(b => {
      const bx = cx + Math.cos(b.ang) * maxR * b.dist;
      const by = cy + Math.sin(b.ang) * maxR * b.dist;
      const diff = Math.abs(((sonarSweepAngle - b.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const alpha = diff < 0.7 ? 1 : 0.28;
      ctx.fillStyle = isRotlicht ? `rgba(255,100,100,${alpha})` : `rgba(52,211,153,${alpha})`;
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
      if (alpha > 0.6) {
        ctx.font = '10px monospace';
        ctx.fillText(b.label, bx + 8, by + 3);
      }
    });

    // Ona expansiva del botó PING TEST
    if (sonarPingWave > 0) {
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, sonarPingWave, 0, Math.PI * 2);
      ctx.stroke();
      sonarPingWave += 4.5;
      if (sonarPingWave > maxR) sonarPingWave = 0;
    }

    sonarAnimId = requestAnimationFrame(draw);
  }
  draw();
}

function bindWolfpackEvents() {
  document.getElementById('wpYearSlider').addEventListener('input', (e) => {
    wpYear = Number(e.target.value);
    renderMainContent();
  });
  document.getElementById('btnBlackMay').addEventListener('click', () => {
    wpYear = 1943;
    renderMainContent();
  });
  document.getElementById('btnToggleWpFull').addEventListener('click', () => {
    wpFullscreen = !wpFullscreen;
    renderMainContent();
  });
  document.getElementById('btnWpShowAll').addEventListener('click', () => {
    appData.wolfpackRoutes.forEach(r => { wpVisibleRoutes[r.id] = true; });
    wpFocusedRoute = null;
    renderMainContent();
  });
  document.getElementById('btnWpHideAll').addEventListener('click', () => {
    appData.wolfpackRoutes.forEach(r => { wpVisibleRoutes[r.id] = false; });
    wpFocusedRoute = null;
    renderMainContent();
  });
  document.querySelectorAll('[data-route]').forEach(chk => {
    chk.addEventListener('change', (e) => {
      wpVisibleRoutes[e.target.dataset.route] = e.target.checked;
      renderMainContent();
    });
  });
  document.querySelectorAll('[data-focus-route]').forEach(tile => {
    tile.addEventListener('click', () => {
      const rid = tile.dataset.focusRoute;
      wpFocusedRoute = wpFocusedRoute === rid ? null : rid;
      renderMainContent();
    });
  });

  const btnPing = document.getElementById('btnCanvasPing');
  if (btnPing) {
    btnPing.addEventListener('click', () => {
      sonarPingWave = 8;
      playSonarPing();
    });
  }

  const s1 = document.getElementById('tdcTargetSpd');
  const s2 = document.getElementById('tdcAob');
  const s3 = document.getElementById('tdcOwnSpd');
  if (s1 && s2 && s3) {
    s1.addEventListener('input', (e) => { wpTdc.targetSpd = Number(e.target.value); renderMainContent(); });
    s2.addEventListener('input', (e) => { wpTdc.aob = Number(e.target.value); renderMainContent(); });
    s3.addEventListener('input', (e) => { wpTdc.ownSpd = Number(e.target.value); renderMainContent(); });
  }

  startSonarCanvasLoop();
}


/* -------------------- 11. SIMULADOR ENIGMA M4 -------------------- */
function runEnigmaM4(text, r1, r2, r3, r4) {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const rotors = [
    'EKMFLGDQVZNTOWYHXUSPAIBRCJ',
    'AJDKSIRUXBLHWTMCQGZNPYFVOE',
    'BDFHJLCPRTXVZNYEIWGAKMUSQO',
    'ESOVPZJAYQUIRHXLNFTGKDCMWB'
  ];
  const reflector = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';
  let pos = [r1, r2, r3, r4];

  return text.toUpperCase().split('').map(ch => {
    const idx = alpha.indexOf(ch);
    if (idx === -1) return ch;
    pos[3] = (pos[3] + 1) % 26;
    if (pos[3] === 0) pos[2] = (pos[2] + 1) % 26;

    let c = idx;
    for (let i = 3; i >= 0; i--) {
      const shifted = (c + pos[i]) % 26;
      c = (alpha.indexOf(rotors[i][shifted]) - pos[i] + 26) % 26;
    }
    c = alpha.indexOf(reflector[c]);
    for (let i = 0; i < 4; i++) {
      const shifted = (c + pos[i]) % 26;
      c = (rotors[i].indexOf(alpha[shifted]) - pos[i] + 26) % 26;
    }
    return alpha[c];
  }).join('');
}

function renderEnigma(sec, secIndex) {
  const cipher = runEnigmaM4(enigmaState.input, enigmaState.r1, enigmaState.r2, enigmaState.r3, enigmaState.r4);
  return `
    <div class="section-header">
      <div>
        <h2 class="section-title" ${editableAttr(`sections.${secIndex}.title`)}>${sec.title}</h2>
        <div class="section-subtitle" ${editableAttr(`sections.${secIndex}.subtitle`)}>${sec.subtitle}</div>
      </div>
    </div>

    <div class="sim-grid">
      <div class="card">
        <div class="card-img-wrap" style="height:${sec.photo.height}px;" onclick="handlePhotoClick('sections.${secIndex}.photo', 'Enigma M4')">
          <img src="${sec.photo.src}" style="object-fit:${sec.photo.fit}; object-position:${sec.photo.pos};" alt="Enigma M4" />
        </div>
        <div class="card-body">
          <h3 class="card-title">Màquina Naval M4 (4 Rotors)</h3>
          <p class="card-desc">Introduïda l'1 de febrer de 1942 per a la xarxa Triton dels U-Boots. El quart rotor addicional (Beta/Gamma) multiplicava per 26 les combinacions possibles.</p>
          ${isEditMode ? `<button class="btn-gold-full" style="margin-top:12px;" onclick="openPhotoEditor('sections.${secIndex}.photo', 'Enigma M4')">✎ CANVIAR FOTO ENIGMA</button>` : ''}
        </div>
      </div>

      <div class="panel-box">
        <div class="edit-box-title">SIMULADOR INTERACTIU ENIGMA M4</div>
        <div class="rotors-row">
          ${['r1','r2','r3','r4'].map((rk, i) => `
            <div>
              <label style="font-family:var(--font-mono);font-size:10px;color:var(--text-muted);">ROTOR ${i+1}</label>
              <select class="naval-select" data-rotor="${rk}">
                ${Array.from({length:26}, (_, n) => `<option value="${n}" ${enigmaState[rk] === n ? 'selected' : ''}>${String.fromCharCode(65+n)} (${n+1})</option>`).join('')}
              </select>
            </div>
          `).join('')}
        </div>

        <label style="font-family:var(--font-mono);font-size:11px;color:var(--gold);">TEXT CLAR (ENTRADA):</label>
        <input id="enigmaInput" class="naval-input" style="margin:6px 0 14px;" value="${enigmaState.input}" />

        <label style="font-family:var(--font-mono);font-size:11px;color:var(--gold);">KURZSIGNAL XIFRAT (SORTIDA):</label>
        <div class="panel-box" style="margin-top:6px; font-family:var(--font-mono); font-size:20px; letter-spacing:4px; color:var(--gold-bright);">
          ${cipher || '---'}
        </div>
      </div>
    </div>
  `;
}

function bindEnigmaEvents() {
  document.querySelectorAll('[data-rotor]').forEach(sel => {
    sel.addEventListener('change', (e) => {
      enigmaState[e.target.dataset.rotor] = Number(e.target.value);
      renderMainContent();
    });
  });
  document.getElementById('enigmaInput').addEventListener('input', (e) => {
    enigmaState.input = e.target.value;
    renderMainContent();
  });
}

/* -------------------- 12. PERISCOPI MEGA + VORHALTRECHNER -------------------- */
function renderPeriscopi(sec, secIndex) {
  const tgt = periState.targets[periState.targetIdx];
  const calcDist = Math.round((periState.mastHeight / Math.max(1, periState.mils)) * 1000);
  const torpSpeed = periState.torpedo === 'G7a' ? 44 : 30;
  const leadAngle = (Math.asin(Math.min(0.95, (tgt.speed * Math.sin(tgt.aob * Math.PI / 180)) / torpSpeed)) * 180 / Math.PI).toFixed(1);

  return `
    <div class="section-header">
      <div>
        <h2 class="section-title" ${editableAttr(`sections.${secIndex}.title`)}>${sec.title}</h2>
        <div class="section-subtitle" ${editableAttr(`sections.${secIndex}.subtitle`)}>${sec.subtitle}</div>
      </div>
    </div>

    <div class="sim-grid">
      <div class="panel-box" style="text-align:center;">
        <div class="periscope-scope ${periState.filter === 'night' ? 'night' : periState.filter === 'rotlicht' ? 'rotlicht-filter' : ''}">
          <!-- Retícula òptica Zeiss -->
          <svg viewBox="0 0 300 300" style="width:100%; height:100%;">
            <line x1="0" y1="150" x2="300" y2="150" stroke="#c9a86a" stroke-opacity="0.7" stroke-width="1"/>
            <line x1="150" y1="0" x2="150" y2="300" stroke="#c9a86a" stroke-opacity="0.7" stroke-width="1"/>
            <!-- Silueta objectiu escalada per zoom -->
            <g transform="translate(150,145) scale(${periState.zoom})">
              <path d="M-55 5 L-45 -5 L-15 -5 L-10 -18 L12 -18 L16 -5 L48 -5 L58 5 Z" fill="#0b1524" stroke="#c9a86a" stroke-width="1.2"/>
              <line x1="-22" y1="-5" x2="-22" y2="-28" stroke="#c9a86a" stroke-width="1.2"/>
              <line x1="24" y1="-5" x2="24" y2="-26" stroke="#c9a86a" stroke-width="1.2"/>
            </g>
            <text x="150" y="26" text-anchor="middle" fill="#c9a86a" font-family="monospace" font-size="12">BRG ${String(periState.bearing).padStart(3,'0')}° • ${periState.zoom}x</text>
          </svg>
        </div>

        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
          <button class="btn-card-action" onclick="setPeriFilter('day')">☀ DIA</button>
          <button class="btn-card-action" onclick="setPeriFilter('night')">☾ NIT</button>
          <button class="btn-card-action" onclick="setPeriFilter('rotlicht')">● ROTLICHT</button>
          <button class="btn-card-action" onclick="togglePeriZoom()">🔍 ZOOM ${periState.zoom}x</button>
        </div>

        <button class="btn-danger-full" style="font-size:13px; padding:12px;" onclick="fireTorpedo()">🚀 TORPEDO LOS! (${periState.torpedo})</button>
        <div id="torpedoResult" style="font-family:var(--font-mono); font-size:12px; color:var(--gold); margin-top:6px;"></div>
      </div>

      <div>
        <div class="panel-box">
          <div class="edit-box-title">OBJECTIUS COMBOI DETECTATS</div>
          ${periState.targets.map((t, i) => `
            <button class="quiz-option-btn ${periState.targetIdx === i ? 'correct' : ''}" onclick="selectPeriTarget(${i})">
              <strong>${t.name}</strong> — ${t.type} (${t.speed} kn • AOB ${t.aob}°)
            </button>
          `).join('')}
        </div>

        <div class="panel-box">
          <div class="edit-box-title">STADIMETER + VORHALTRECHNER (TDC)</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
            <div>
              <label style="font-family:var(--font-mono);font-size:10px;">ALÇADA PAL (m):</label>
              <input type="number" id="periMastInput" class="naval-input" value="${periState.mastHeight}" />
            </div>
            <div>
              <label style="font-family:var(--font-mono);font-size:10px;">LECTURA MILS:</label>
              <input type="number" id="periMilsInput" class="naval-input" value="${periState.mils}" />
            </div>
          </div>
          <div class="kpi-row">
            <div class="kpi-box"><div class="kpi-num">${calcDist}m</div><div class="kpi-label">DISTÀNCIA</div></div>
            <div class="kpi-box"><div class="kpi-num">${leadAngle}°</div><div class="kpi-label">ANGLE LEAD</div></div>
            <div class="kpi-box"><div class="kpi-num">${torpSpeed}kn</div><div class="kpi-label">VEL. ${periState.torpedo}</div></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function setPeriFilter(f) { periState.filter = f; renderMainContent(); }
function togglePeriZoom() { periState.zoom = periState.zoom === 1 ? 2.2 : 1; renderMainContent(); }
function selectPeriTarget(i) { periState.targetIdx = i; periState.mastHeight = periState.targets[i].mast; renderMainContent(); }
function fireTorpedo() {
  playSonarPing();
  const el = document.getElementById('torpedoResult');
  if (el) el.textContent = `✓ TORPEDE ${periState.torpedo} LLANÇAT! TRAJECTÒRIA CALCULADA CAP A ${periState.targets[periState.targetIdx].name.toUpperCase()}.`;
}

function bindPeriscopiEvents() {
  document.getElementById('periMastInput').addEventListener('change', (e) => {
    periState.mastHeight = Number(e.target.value) || 28;
    renderMainContent();
  });
  document.getElementById('periMilsInput').addEventListener('change', (e) => {
    periState.mils = Number(e.target.value) || 16;
    renderMainContent();
  });
}

/* -------------------- 13. QUIZ BdU PRÜFUNG -------------------- */
function renderQuiz(sec, secIndex) {
  const qs = appData.quizQuestions;
  const q = qs[quizState.idx] || qs[0];
  return `
    <div class="section-header">
      <div>
        <h2 class="section-title" ${editableAttr(`sections.${secIndex}.title`)}>${sec.title}</h2>
        <div class="section-subtitle">PREGUNTA ${quizState.idx + 1} DE ${qs.length} • ENCERTS: ${quizState.score}</div>
      </div>
      ${isEditMode ? `<button class="btn-gold-box" onclick="addQuizQuestion()">+ AFEGIR PREGUNTA AL QUIZ</button>` : ''}
    </div>

    <div class="panel-box" style="max-width:780px;">
      <h3 class="card-title" style="margin-bottom:18px;" ${editableAttr(`quizQuestions.${quizState.idx}.q`)}>${q.q}</h3>
      ${q.options.map((opt, oi) => {
        let cls = '';
        if (quizState.answered !== null) {
          if (oi === q.answer) cls = 'correct';
          else if (oi === quizState.answered) cls = 'wrong';
        }
        return `<button class="quiz-option-btn ${cls}" onclick="answerQuiz(${oi})">${opt}</button>`;
      }).join('')}

      <div style="display:flex; gap:10px; margin-top:16px;">
        <button class="btn-gold-box" onclick="nextQuizQuestion()">SEGÜENT PREGUNTA ➔</button>
      </div>
    </div>
  `;
}

function answerQuiz(oi) {
  if (quizState.answered !== null) return;
  quizState.answered = oi;
  if (oi === appData.quizQuestions[quizState.idx].answer) quizState.score++;
  renderMainContent();
}

function nextQuizQuestion() {
  quizState.answered = null;
  quizState.idx = (quizState.idx + 1) % appData.quizQuestions.length;
  renderMainContent();
}

async function addQuizQuestion() {
  const qText = prompt('Escriu la nova pregunta:');
  if (!qText) return;
  const optA = prompt('Opció A (Correcta):', 'Resposta correcta');
  const optB = prompt('Opció B:', 'Resposta incorrecta 1');
  const optC = prompt('Opció C:', 'Resposta incorrecta 2');
  appData.quizQuestions.push({
    q: qText,
    options: ['A. ' + (optA || ''), 'B. ' + (optB || ''), 'C. ' + (optC || '')],
    answer: 0
  });
  quizState.idx = appData.quizQuestions.length - 1;
  quizState.answered = null;
  await saveDataToDB();
  renderMainContent();
}

function bindQuizEvents() {}

/* -------------------- 14. EDITOR INDIVIDUAL DE FOTOS I LIGHTBOX -------------------- */
function handlePhotoClick(photoPath, title) {
  const photoObj = getByPath(appData, photoPath);
  if (isEditMode) {
    openPhotoEditor(photoPath, title);
  } else {
    document.getElementById('lightboxImg').src = photoObj.src;
    document.getElementById('lightboxCaption').textContent = title;
    document.getElementById('lightboxModal').classList.remove('hidden');
  }
}

function openPhotoEditor(photoPath, title) {
  photoEditTarget = photoPath;
  const current = getByPath(appData, photoPath);
  photoTempData = { ...current };

  document.getElementById('photoPreviewTitle').textContent = title;
  updatePhotoPreviewUI();
  document.getElementById('photoEditorModal').classList.remove('hidden');
}

function updatePhotoPreviewUI() {
  const wrap = document.getElementById('photoPreviewWrap');
  const img = document.getElementById('photoPreviewImg');
  wrap.style.height = photoTempData.height + 'px';
  img.src = photoTempData.src;
  img.style.objectFit = photoTempData.fit;
  img.style.objectPosition = photoTempData.pos;

  document.getElementById('photoHeightSlider').value = photoTempData.height;
  document.getElementById('photoHeightVal').textContent = photoTempData.height + 'px';
  document.getElementById('photoFitSelect').value = photoTempData.fit;
  document.getElementById('photoPosSelect').value = photoTempData.pos;
}

function setupPhotoModalEvents() {
  document.getElementById('photoFileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      photoTempData.src = ev.target.result;
      updatePhotoPreviewUI();
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('photoHeightSlider').addEventListener('input', (e) => {
    photoTempData.height = Number(e.target.value);
    updatePhotoPreviewUI();
  });

  document.querySelectorAll('.btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      photoTempData.height = Number(btn.dataset.h);
      updatePhotoPreviewUI();
    });
  });

  document.getElementById('photoFitSelect').addEventListener('change', (e) => {
    photoTempData.fit = e.target.value;
    updatePhotoPreviewUI();
  });

  document.getElementById('photoPosSelect').addEventListener('change', (e) => {
    photoTempData.pos = e.target.value;
    updatePhotoPreviewUI();
  });

  document.getElementById('btnCancelPhoto').addEventListener('click', () => {
    document.getElementById('photoEditorModal').classList.add('hidden');
  });

  document.getElementById('btnSavePhoto').addEventListener('click', async () => {
    if (photoEditTarget) {
      setByPath(appData, photoEditTarget, { ...photoTempData });
      await saveDataToDB();
    }
    document.getElementById('photoEditorModal').classList.add('hidden');
    renderMainContent();
  });
}

/* -------------------- 15. EXPORTAR / IMPORTAR JSON -------------------- */
function exportJsonBackup() {
  const blob = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `uboat-archiv-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importJsonBackup(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      if (parsed && parsed.sections && parsed.historiaTabs) {
        appData = parsed;
        await saveDataToDB();
        renderAll();
        alert('✓ Còpia JSON importada i guardada a IndexedDB correctament.');
      } else {
        alert('El fitxer JSON no té el format vàlid de U-Boat Archiv.');
      }
    } catch {
      alert('Error llegint el fitxer JSON.');
    }
  };
  reader.readAsText(file);
}
