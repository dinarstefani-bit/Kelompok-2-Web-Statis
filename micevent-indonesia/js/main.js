/* ==========================================================================
   MICEvent Indonesia — Main Application Script
   Fitur: Search & Filter, Event Directory, Event Detail, Add Event,
          Update Event (localStorage), Event News Reader, SDGs Filter, Drawer
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "micevent_indonesia_events_v1";

  const MONTHS_ID = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember"
  ];

  // Application State
  const state = {
    events: [],
    news: Array.isArray(window.MICEVENT_NEWS) ? window.MICEVENT_NEWS : [],
    showAllEvents: false,
    showAllNews: false,
    filters: {
      query: "",
      date: "",
      location: "",
      type: "",
      scale: "",
      sdg: ""
    }
  };

  // DOM References
  const dom = {
    menuToggle: document.getElementById("menu-toggle"),
    drawer: document.getElementById("nav-drawer"),
    drawerBackdrop: document.getElementById("drawer-backdrop"),
    drawerClose: document.getElementById("drawer-close"),
    drawerEventCount: document.getElementById("drawer-event-count"),

    searchForm: document.getElementById("search-form"),
    searchInput: document.getElementById("search-input"),
    filterDate: document.getElementById("filter-date"),
    filterLocation: document.getElementById("filter-location"),
    filterType: document.getElementById("filter-type"),
    filterScale: document.getElementById("filter-scale"),

    activeFilterBar: document.getElementById("active-filter-bar"),
    activeFilterText: document.getElementById("active-filter-text"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),

    eventsGrid: document.getElementById("events-grid"),
    eventsEmpty: document.getElementById("events-empty"),
    toggleAllEventsBtn: document.getElementById("toggle-all-events"),

    newsGrid: document.getElementById("news-grid"),
    toggleAllNewsBtn: document.getElementById("toggle-all-news"),

    addEventForm: document.getElementById("add-event-form"),
    formError: document.getElementById("form-error"),

    eventModal: document.getElementById("event-modal"),
    eventModalKicker: document.getElementById("event-modal-kicker"),
    eventModalBody: document.getElementById("event-modal-body"),

    newsModal: document.getElementById("news-modal"),
    newsModalKicker: document.getElementById("news-modal-kicker"),
    newsModalBody: document.getElementById("news-modal-body"),

    infoModal: document.getElementById("info-modal"),
    infoModalBody: document.getElementById("info-modal-body"),

    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Storage Helpers
     ------------------------------------------------------------------------ */
  function loadEvents() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Gagal membaca localStorage, menggunakan data bawaan.", err);
    }
    return JSON.parse(JSON.stringify(window.MICEVENT_SEED_EVENTS || []));
  }

  function saveEvents() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.events));
    } catch (err) {
      console.warn("Gagal menyimpan ke localStorage.", err);
    }
  }

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateID(isoDate) {
    if (!isoDate) return "-";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    const year = parts[0];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    if (Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) return isoDate;
    return `${day} ${MONTHS_ID[monthIdx]} ${year}`;
  }

  function extractCity(locationText) {
    const cleaned = String(locationText || "").trim();
    if (!cleaned) return "Indonesia";
    const segments = cleaned.split(",").map((s) => s.trim()).filter(Boolean);
    return segments[segments.length - 1] || cleaned;
  }

  function normalizeSocialUrl(rawSocial) {
    const val = String(rawSocial || "").trim();
    if (!val) return "https://instagram.com";
    if (/^https?:\/\//i.test(val)) return val;
    if (val.startsWith("@")) {
      return `https://instagram.com/${encodeURIComponent(val.slice(1))}`;
    }
    if (val.includes(".")) {
      return `https://${val}`;
    }
    return `https://instagram.com/${encodeURIComponent(val)}`;
  }

  function pickFallbackImage(type, sdg) {
    if (sdg === "Lingkungan") return "assets/images/event-bali-tourism.jpg";
    if (type === "Festival & Forum") return "assets/images/event-ekonomi-kreatif.jpg";
    if (type === "Exhibition") return "assets/images/news-ekonomi-lokal.jpg";
    if (type === "Meeting") return "assets/images/news-mice-2027.jpg";
    return "assets/images/event-mice-summit.jpg";
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 3600);
  }

  function hasActiveFilters() {
    const f = state.filters;
    return Boolean(f.query || f.date || f.location || f.type || f.scale || f.sdg);
  }

  /* ------------------------------------------------------------------------
     Location Filter Sync
     ------------------------------------------------------------------------ */
  function populateLocationOptions() {
    const current = dom.filterLocation.value;
    const cities = Array.from(
      new Set(state.events.map((ev) => ev.city || extractCity(ev.location)).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "id"));

    dom.filterLocation.innerHTML =
      '<option value="">Semua lokasi</option>' +
      cities.map((city) => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`).join("");

    if (cities.includes(current)) {
      dom.filterLocation.value = current;
    }
  }

  /* ------------------------------------------------------------------------
     Filtering & Rendering Events
     ------------------------------------------------------------------------ */
  function getFilteredEvents() {
    const { query, date, location, type, scale, sdg } = state.filters;
    const q = query.trim().toLowerCase();

    return state.events.filter((ev) => {
      if (q) {
        const haystack = [
          ev.name,
          ev.location,
          ev.city,
          ev.organizer,
          ev.type,
          ev.scale,
          ev.sdg,
          ev.description
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (date) {
        if (date === "Sedang Berlangsung" || date === "Akan Datang") {
          if (ev.status !== date) return false;
        } else if (!String(ev.date || "").startsWith(date)) {
          return false;
        }
      }

      if (location) {
        const evCity = (ev.city || extractCity(ev.location)).toLowerCase();
        if (evCity !== location.toLowerCase() && !ev.location.toLowerCase().includes(location.toLowerCase())) {
          return false;
        }
      }

      if (type && ev.type !== type) return false;
      if (scale && ev.scale !== scale) return false;
      if (sdg && ev.sdg !== sdg) return false;

      return true;
    });
  }

  function renderEvents() {
    const filtered = getFilteredEvents();
    const filtering = hasActiveFilters();

    if (dom.drawerEventCount) {
      dom.drawerEventCount.textContent = String(state.events.length);
    }

    // Active filter summary banner
    if (filtering) {
      const parts = [];
      if (state.filters.query) parts.push(`"${escapeHtml(state.filters.query)}"`);
      if (state.filters.date) parts.push(`Tanggal: ${escapeHtml(state.filters.date)}`);
      if (state.filters.location) parts.push(`Lokasi: ${escapeHtml(state.filters.location)}`);
      if (state.filters.type) parts.push(`Jenis: ${escapeHtml(state.filters.type)}`);
      if (state.filters.scale) parts.push(`Skala: ${escapeHtml(state.filters.scale)}`);
      if (state.filters.sdg) parts.push(`SDGs: ${escapeHtml(state.filters.sdg)}`);

      dom.activeFilterText.innerHTML =
        `Menampilkan <strong>${filtered.length}</strong> event untuk ${parts.join(" • ")}`;
      dom.activeFilterBar.hidden = false;
    } else {
      dom.activeFilterBar.hidden = true;
    }

    if (filtered.length === 0) {
      dom.eventsGrid.innerHTML = "";
      dom.eventsEmpty.hidden = false;
      dom.toggleAllEventsBtn.hidden = true;
      return;
    }

    dom.eventsEmpty.hidden = true;

    const visibleEvents = filtering || state.showAllEvents ? filtered : filtered.slice(0, 3);

    dom.eventsGrid.innerHTML = visibleEvents
      .map(
        (ev) => `
      <article class="card event-card">
        <div class="card-media">
          <img
            src="${escapeHtml(ev.image || pickFallbackImage(ev.type, ev.sdg))}"
            alt="${escapeHtml(ev.name)}"
            loading="lazy"
          >
        </div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(ev.name)}</h3>
          <p class="card-meta">${escapeHtml(formatDateID(ev.date))}</p>
          <p class="card-meta card-meta-last">${escapeHtml(ev.location)}</p>
          <div class="card-footer-row">
            <span class="card-price">${escapeHtml(ev.price)}</span>
            <button
              type="button"
              class="btn btn-outline"
              data-open-event="${escapeHtml(ev.id)}"
            >Lihat detail</button>
          </div>
        </div>
      </article>
    `
      )
      .join("");

    // Toggle "Lihat semua event" button
    if (filtering || filtered.length <= 3) {
      dom.toggleAllEventsBtn.hidden = true;
    } else {
      dom.toggleAllEventsBtn.hidden = false;
      dom.toggleAllEventsBtn.innerHTML = state.showAllEvents
        ? "Tampilkan lebih sedikit &uarr;"
        : `Lihat semua event (${filtered.length}) &rarr;`;
      if (!state.showAllEvents && filtered.length === 6) {
        dom.toggleAllEventsBtn.innerHTML = "Lihat semua event &rarr;";
      }
    }
  }

  /* ------------------------------------------------------------------------
     Rendering Event News
     ------------------------------------------------------------------------ */
  function renderNews() {
    const visibleNews = state.showAllNews ? state.news : state.news.slice(0, 3);

    dom.newsGrid.innerHTML = visibleNews
      .map(
        (item) => `
      <article class="card news-card">
        <div class="card-media">
          <img
            src="${escapeHtml(item.image)}"
            alt="${escapeHtml(item.title)}"
            loading="lazy"
          >
        </div>
        <div class="card-body">
          <p class="news-date">${escapeHtml(item.date)}</p>
          <h3 class="card-title">${escapeHtml(item.title)}</h3>
          <p class="news-excerpt">${escapeHtml(item.excerpt)}</p>
          <button
            type="button"
            class="text-link"
            data-open-news="${escapeHtml(item.id)}"
          >Baca selengkapnya &rarr;</button>
        </div>
      </article>
    `
      )
      .join("");

    if (state.news.length <= 3) {
      dom.toggleAllNewsBtn.hidden = true;
    } else {
      dom.toggleAllNewsBtn.hidden = false;
      dom.toggleAllNewsBtn.innerHTML = state.showAllNews
        ? "Tampilkan lebih sedikit &uarr;"
        : "Lihat semua berita &rarr;";
    }
  }

  /* ------------------------------------------------------------------------
     Modal Management
     ------------------------------------------------------------------------ */
  function openModal(modalEl) {
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
    const anyOpen =
      !dom.eventModal.hidden || !dom.newsModal.hidden || !dom.infoModal.hidden || dom.drawer.classList.contains("is-open");
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  function openEventDetail(eventId) {
    const ev = state.events.find((item) => item.id === eventId);
    if (!ev) return;

    dom.eventModalKicker.textContent = "Detail Event";
    const socialUrl = ev.socialUrl || normalizeSocialUrl(ev.social);

    dom.eventModalBody.innerHTML = `
      <img
        class="modal-hero-img"
        src="${escapeHtml(ev.image || pickFallbackImage(ev.type, ev.sdg))}"
        alt="${escapeHtml(ev.name)}"
      >
      <div class="badge-row">
        <span class="badge badge-dark">${escapeHtml(ev.status || "Akan Datang")}</span>
        <span class="badge">${escapeHtml(ev.type || "Convention")}</span>
        <span class="badge">Skala ${escapeHtml(ev.scale || "Menengah")}</span>
        <span class="badge">SDGs: ${escapeHtml(ev.sdg || "Ekonomi")}</span>
      </div>
      <h3 class="modal-title" id="event-modal-title">${escapeHtml(ev.name)}</h3>

      <div class="detail-meta-grid">
        <div class="detail-meta-item">
          <span class="detail-meta-label">Tanggal Pelaksanaan</span>
          <span class="detail-meta-value">${escapeHtml(formatDateID(ev.date))}</span>
        </div>
        <div class="detail-meta-item">
          <span class="detail-meta-label">Harga Tiket</span>
          <span class="detail-meta-value">${escapeHtml(ev.price)}</span>
        </div>
        <div class="detail-meta-item">
          <span class="detail-meta-label">Lokasi</span>
          <span class="detail-meta-value">${escapeHtml(ev.location)}</span>
        </div>
        <div class="detail-meta-item">
          <span class="detail-meta-label">Penyelenggara</span>
          <span class="detail-meta-value">${escapeHtml(ev.organizer)}</span>
        </div>
      </div>

      <div class="detail-block">
        <h4>Deskripsi Acara</h4>
        <p>${escapeHtml(ev.description || "Informasi lengkap agenda dan jadwal pelaksanaan tersedia melalui media sosial resmi penyelenggara.")}</p>
      </div>

      <div class="detail-block">
        <h4>Informasi Tambahan</h4>
        <p>${escapeHtml(ev.extraInfo || "Mendukung penyelenggaraan event MICE yang informatif, inklusif, dan ramah lingkungan.")}</p>
      </div>

      <div class="modal-actions">
        <a
          href="${escapeHtml(socialUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="social-pill"
        >
          <span>Media Sosial: ${escapeHtml(ev.social)}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="7" y1="17" x2="17" y2="7"></line>
            <polyline points="7 7 17 7 17 17"></polyline>
          </svg>
        </a>

        <div class="modal-actions-group">
          ${
            ev.isUserAdded
              ? `<button type="button" class="btn btn-danger-outline" data-delete-event="${escapeHtml(ev.id)}">Hapus</button>`
              : ""
          }
          <button type="button" class="btn btn-primary" data-edit-event="${escapeHtml(ev.id)}">
            Update Event
          </button>
        </div>
      </div>
    `;

    openModal(dom.eventModal);
  }

  function openEventEditForm(eventId) {
    const ev = state.events.find((item) => item.id === eventId);
    if (!ev) return;

    dom.eventModalKicker.textContent = "Update Event";
    dom.eventModalBody.innerHTML = `
      <h3 class="modal-title" id="event-modal-title">Perbarui Informasi Event</h3>
      <form id="update-event-form" data-event-id="${escapeHtml(ev.id)}">
        <div class="form-group">
          <label for="edit-name" class="field-label">Nama acara</label>
          <input type="text" id="edit-name" name="name" class="form-control" value="${escapeHtml(ev.name)}" required>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="edit-date" class="field-label">Tanggal pelaksanaan</label>
            <input type="date" id="edit-date" name="date" class="form-control" value="${escapeHtml(ev.date)}" required>
          </div>
          <div class="form-group">
            <label for="edit-price" class="field-label">Harga tiket</label>
            <input type="text" id="edit-price" name="price" class="form-control" value="${escapeHtml(ev.price)}" required>
          </div>
        </div>

        <div class="form-group">
          <label for="edit-location" class="field-label">Lokasi</label>
          <input type="text" id="edit-location" name="location" class="form-control" value="${escapeHtml(ev.location)}" required>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="edit-organizer" class="field-label">Penyelenggara</label>
            <input type="text" id="edit-organizer" name="organizer" class="form-control" value="${escapeHtml(ev.organizer)}" required>
          </div>
          <div class="form-group">
            <label for="edit-social" class="field-label">Akun media sosial</label>
            <input type="text" id="edit-social" name="social" class="form-control" value="${escapeHtml(ev.social)}" required>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="edit-type" class="field-label">Jenis event</label>
            <div class="select-wrapper">
              <select id="edit-type" name="type" class="form-control form-select">
                ${["Meeting", "Incentive", "Convention", "Exhibition", "Festival & Forum"]
                  .map(
                    (opt) =>
                      `<option value="${opt}" ${ev.type === opt ? "selected" : ""}>${opt}</option>`
                  )
                  .join("")}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="edit-scale" class="field-label">Skala event</label>
            <div class="select-wrapper">
              <select id="edit-scale" name="scale" class="form-control form-select">
                ${["Kecil", "Menengah", "Besar"]
                  .map(
                    (opt) =>
                      `<option value="${opt}" ${ev.scale === opt ? "selected" : ""}>${opt}</option>`
                  )
                  .join("")}
              </select>
            </div>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="edit-status" class="field-label">Status event</label>
            <div class="select-wrapper">
              <select id="edit-status" name="status" class="form-control form-select">
                ${["Akan Datang", "Sedang Berlangsung"]
                  .map(
                    (opt) =>
                      `<option value="${opt}" ${ev.status === opt ? "selected" : ""}>${opt}</option>`
                  )
                  .join("")}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="edit-sdg" class="field-label">Pilar SDGs</label>
            <div class="select-wrapper">
              <select id="edit-sdg" name="sdg" class="form-control form-select">
                ${["Ekonomi", "Sosial", "Lingkungan"]
                  .map(
                    (opt) =>
                      `<option value="${opt}" ${ev.sdg === opt ? "selected" : ""}>${opt}</option>`
                  )
                  .join("")}
              </select>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label for="edit-description" class="field-label">Deskripsi acara</label>
          <textarea id="edit-description" name="description" class="form-control form-textarea" rows="3">${escapeHtml(ev.description || "")}</textarea>
        </div>

        <div class="form-group">
          <label for="edit-extra" class="field-label">Informasi tambahan terkait event</label>
          <input type="text" id="edit-extra" name="extraInfo" class="form-control" value="${escapeHtml(ev.extraInfo || "")}">
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-outline" data-open-event="${escapeHtml(ev.id)}">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
        </div>
      </form>
    `;
  }

  function openNewsArticle(newsId) {
    const item = state.news.find((n) => n.id === newsId);
    if (!item) return;

    dom.newsModalKicker.textContent = item.category || "Event News";
    dom.newsModalBody.innerHTML = `
      <img class="modal-hero-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">
      <h3 class="modal-title" id="news-modal-title">${escapeHtml(item.title)}</h3>
      <p class="article-meta">${escapeHtml(item.date)} &bull; Oleh ${escapeHtml(item.author || "Redaksi MICEvent Indonesia")}</p>
      <div class="article-content">
        ${(item.paragraphs || [item.excerpt]).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>
    `;

    openModal(dom.newsModal);
  }

  function openInfoModal(kind) {
    const contentMap = {
      about: {
        title: "Tentang MICEvent Indonesia",
        paragraphs: [
          "MICEvent Indonesia adalah pusat informasi dan pendataan event Meeting, Incentive, Convention, and Exhibition (MICE) di seluruh Indonesia, mulai dari event komunitas dan UMKM berskala kecil hingga konferensi nasional dan internasional.",
          "Platform ini dirancang dengan mengintegrasikan prinsip Sustainable Development Goals (SDGs) pada tiga pilar utama: Ekonomi (promosi UMKM & industri kreatif), Sosial (akses informasi yang inklusif), dan Lingkungan (mendorong penyelenggaraan event ramah lingkungan)."
        ]
      },
      privacy: {
        title: "Kebijakan Privasi",
        paragraphs: [
          "Data event yang dikirimkan melalui formulir Add Events pada versi web statis ini disimpan secara lokal di perangkat Anda (browser localStorage) sehingga memudahkan simulasi pendataan dan pembaruan event secara langsung.",
          "MICEvent Indonesia menghormati privasi penyelenggara dan pengunjung, serta hanya menampilkan informasi publik terkait kegiatan MICE yang dicantumkan."
        ]
      },
      terms: {
        title: "Syarat dan Ketentuan",
        paragraphs: [
          "Penyelenggara bertanggung jawab atas kebenaran informasi acara yang didaftarkan, termasuk tanggal pelaksanaan, lokasi, harga tiket, dan tautan media sosial resmi.",
          "Jika terjadi perubahan jadwal atau detail acara, penyelenggara dapat langsung menggunakan fitur Update Event pada halaman detail acara agar informasi tetap relevan dan akurat."
        ]
      }
    };

    const info = contentMap[kind] || contentMap.about;
    dom.infoModalBody.innerHTML = `
      <h3 class="modal-title" id="info-modal-title">${escapeHtml(info.title)}</h3>
      <div class="article-content">
        ${info.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>
    `;
    openModal(dom.infoModal);
  }

  /* ------------------------------------------------------------------------
     Navigation Drawer
     ------------------------------------------------------------------------ */
  function openDrawer() {
    dom.drawerBackdrop.hidden = false;
    dom.drawer.classList.add("is-open");
    dom.drawer.setAttribute("aria-hidden", "false");
    dom.menuToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    dom.drawer.classList.remove("is-open");
    dom.drawer.setAttribute("aria-hidden", "true");
    dom.menuToggle.setAttribute("aria-expanded", "false");
    dom.drawerBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------------------
     Filter Reset
     ------------------------------------------------------------------------ */
  function resetFilters() {
    state.filters = {
      query: "",
      date: "",
      location: "",
      type: "",
      scale: "",
      sdg: ""
    };
    dom.searchInput.value = "";
    dom.filterDate.value = "";
    dom.filterLocation.value = "";
    dom.filterType.value = "";
    dom.filterScale.value = "";
    renderEvents();
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Drawer toggle
    dom.menuToggle.addEventListener("click", openDrawer);
    dom.drawerClose.addEventListener("click", closeDrawer);
    dom.drawerBackdrop.addEventListener("click", closeDrawer);

    dom.drawer.addEventListener("click", (e) => {
      const link = e.target.closest(".drawer-link");
      if (!link) return;
      const action = link.dataset.action;
      if (action === "show-all-events") {
        resetFilters();
        state.showAllEvents = true;
        renderEvents();
      } else if (action === "show-upcoming") {
        resetFilters();
        state.showAllEvents = false;
        renderEvents();
      }
      closeDrawer();
    });

    // Search & Filter controls
    dom.searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.filters.query = dom.searchInput.value.trim();
      renderEvents();
      document.getElementById("upcoming-events").scrollIntoView({ behavior: "smooth" });
    });

    dom.searchInput.addEventListener("input", () => {
      state.filters.query = dom.searchInput.value.trim();
      renderEvents();
    });

    dom.filterDate.addEventListener("change", () => {
      state.filters.date = dom.filterDate.value;
      renderEvents();
    });

    dom.filterLocation.addEventListener("change", () => {
      state.filters.location = dom.filterLocation.value;
      renderEvents();
    });

    dom.filterType.addEventListener("change", () => {
      state.filters.type = dom.filterType.value;
      renderEvents();
    });

    dom.filterScale.addEventListener("change", () => {
      state.filters.scale = dom.filterScale.value;
      renderEvents();
    });

    dom.resetFiltersBtn.addEventListener("click", () => {
      resetFilters();
      showToast("Filter pencarian telah direset.");
    });

    dom.emptyResetBtn.addEventListener("click", () => {
      resetFilters();
      state.showAllEvents = true;
      renderEvents();
    });

    // Toggle All Events & All News
    dom.toggleAllEventsBtn.addEventListener("click", () => {
      state.showAllEvents = !state.showAllEvents;
      renderEvents();
    });

    dom.toggleAllNewsBtn.addEventListener("click", () => {
      state.showAllNews = !state.showAllNews;
      renderNews();
    });

    // SDGs Cards Filter
    document.querySelectorAll(".sdg-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pillar = btn.dataset.sdg;
        resetFilters();
        state.filters.sdg = pillar;
        renderEvents();
        document.getElementById("upcoming-events").scrollIntoView({ behavior: "smooth" });
        showToast(`Menampilkan event dengan pilar SDGs: ${pillar}`);
      });
    });

    // Global delegated clicks for Event Detail, Edit, Delete, News, Info, Modal Close
    document.addEventListener("click", (e) => {
      const openEvBtn = e.target.closest("[data-open-event]");
      if (openEvBtn) {
        openEventDetail(openEvBtn.dataset.openEvent);
        return;
      }

      const editEvBtn = e.target.closest("[data-edit-event]");
      if (editEvBtn) {
        openEventEditForm(editEvBtn.dataset.editEvent);
        return;
      }

      const deleteEvBtn = e.target.closest("[data-delete-event]");
      if (deleteEvBtn) {
        const id = deleteEvBtn.dataset.deleteEvent;
        state.events = state.events.filter((ev) => ev.id !== id);
        saveEvents();
        populateLocationOptions();
        renderEvents();
        closeModal(dom.eventModal);
        showToast("Event berhasil dihapus dari daftar.");
        return;
      }

      const openNewsBtn = e.target.closest("[data-open-news]");
      if (openNewsBtn) {
        openNewsArticle(openNewsBtn.dataset.openNews);
        return;
      }

      const infoBtn = e.target.closest("[data-info]");
      if (infoBtn) {
        openInfoModal(infoBtn.dataset.info);
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        const targetModal = document.getElementById(closeBtn.dataset.closeModal);
        if (targetModal) closeModal(targetModal);
        return;
      }

      if (e.target.classList.contains("modal-backdrop")) {
        closeModal(e.target);
      }
    });

    // ESC key closes open modal or drawer
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!dom.eventModal.hidden) closeModal(dom.eventModal);
      else if (!dom.newsModal.hidden) closeModal(dom.newsModal);
      else if (!dom.infoModal.hidden) closeModal(dom.infoModal);
      else if (dom.drawer.classList.contains("is-open")) closeDrawer();
    });

    // Update Event form submit (delegated inside event modal)
    dom.eventModalBody.addEventListener("submit", (e) => {
      const form = e.target.closest("#update-event-form");
      if (!form) return;
      e.preventDefault();

      const id = form.dataset.eventId;
      const idx = state.events.findIndex((ev) => ev.id === id);
      if (idx === -1) return;

      const fd = new FormData(form);
      const location = String(fd.get("location") || "").trim();
      const social = String(fd.get("social") || "").trim();

      state.events[idx] = {
        ...state.events[idx],
        name: String(fd.get("name") || "").trim(),
        date: String(fd.get("date") || "").trim(),
        location,
        city: extractCity(location),
        price: String(fd.get("price") || "").trim(),
        organizer: String(fd.get("organizer") || "").trim(),
        social,
        socialUrl: normalizeSocialUrl(social),
        type: String(fd.get("type") || "Convention"),
        scale: String(fd.get("scale") || "Menengah"),
        status: String(fd.get("status") || "Akan Datang"),
        sdg: String(fd.get("sdg") || "Ekonomi"),
        description: String(fd.get("description") || "").trim(),
        extraInfo: String(fd.get("extraInfo") || "").trim()
      };

      saveEvents();
      populateLocationOptions();
      renderEvents();
      openEventDetail(id);
      showToast("Informasi event berhasil diperbarui.");
    });

    // Add Event form submit
    dom.addEventForm.addEventListener("submit", (e) => {
      e.preventDefault();
      dom.formError.hidden = true;

      const fd = new FormData(dom.addEventForm);
      const name = String(fd.get("name") || "").trim();
      const date = String(fd.get("date") || "").trim();
      const location = String(fd.get("location") || "").trim();
      const price = String(fd.get("price") || "").trim();
      const organizer = String(fd.get("organizer") || "").trim();
      const social = String(fd.get("social") || "").trim();
      const type = String(fd.get("type") || "Convention");
      const scale = String(fd.get("scale") || "Menengah");
      const status = String(fd.get("status") || "Akan Datang");
      const sdg = String(fd.get("sdg") || "Ekonomi");
      const description = String(fd.get("description") || "").trim();
      const extraInfo = String(fd.get("extraInfo") || "").trim();

      if (!name || !date || !location || !price || !organizer || !social) {
        dom.formError.textContent =
          "Mohon lengkapi semua kolom wajib (Nama event, Tanggal, Lokasi, Harga, Penyelenggara, dan Media sosial).";
        dom.formError.hidden = false;
        return;
      }

      const newEvent = {
        id: `evt-user-${Date.now()}`,
        name,
        date,
        location,
        city: extractCity(location),
        price,
        organizer,
        social,
        socialUrl: normalizeSocialUrl(social),
        type,
        scale,
        status,
        sdg,
        image: pickFallbackImage(type, sdg),
        description:
          description ||
          `${name} diselenggarakan oleh ${organizer} di ${location}. Terbuka untuk masyarakat, komunitas, dan pelaku industri MICE.`,
        extraInfo:
          extraInfo ||
          "Event didaftarkan secara mandiri oleh penyelenggara melalui MICEvent Indonesia.",
        isUserAdded: true
      };

      state.events.unshift(newEvent);
      saveEvents();
      populateLocationOptions();
      resetFilters();
      state.showAllEvents = true;
      renderEvents();

      dom.addEventForm.reset();
      showToast(`Event "${name}" berhasil ditambahkan ke Event Directory!`);
      document.getElementById("upcoming-events").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    state.events = loadEvents();
    populateLocationOptions();
    renderEvents();
    renderNews();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
