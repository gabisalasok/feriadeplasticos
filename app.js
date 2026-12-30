(() => {
  "use strict";

  /* =========================================================================
     1. CIMIENTOS (ruva-web-pro §3.2 y §3.3)
     ========================================================================= */
  const d = document;
  const html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const safe = (fn) => { try { fn(); } catch (e) { console.warn("[mascardi]", e); } };

  // Tokens de movimiento de MASCARDI (firme, industrial y directo, sin rebote)
  const M = {
    ease: "power3.out",
    easeIO: "power2.inOut",
    pop: "power3.out",
    dur: 0.65,
    stagger: 0.055,
    dist: 18,
    lerp: 0.11
  };

  if (!hasGSAP) {
    html.classList.remove("js");
  } else {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* =========================================================================
     2. LENIS CONECTADO A SCROLLTRIGGER (ruva-web-pro §4)
     ========================================================================= */
  let lenis = null;
  if (hasGSAP && !RM && window.Lenis && M.lerp) {
    safe(() => {
      lenis = new Lenis({ lerp: M.lerp, smoothWheel: true, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    });
  }

  // Enlaces internos suaves (con o sin Lenis)
  d.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute("href");
    const el = hash.length > 1 && d.getElementById(hash.slice(1));
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.1 });
    else el.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
  });

  /* =========================================================================
     3. LÓGICA DEL CATÁLOGO Y PEDIDOS POR WHATSAPP (FUNCIONA SIEMPRE)
     ========================================================================= */
  const CONFIG = window.MASCARDI_CONFIG || {};
  const RAW_CATALOG = Array.isArray(window.MASCARDI_CATALOGO) ? window.MASCARDI_CATALOGO : [];
  // Mostrar únicamente productos con foto real cargada y que no estén marcados como ocultos
  const CATALOG = RAW_CATALOG.filter((item) => {
    if (!item || item.oculto === true) return false;
    const hasMainPhoto = Boolean(item.foto && String(item.foto).trim());
    const hasGallery = Array.isArray(item.fotos) && item.fotos.some((f) => f && f.src && String(f.src).trim());
    return hasMainPhoto || hasGallery;
  });
  const WA_NUMBER = String(CONFIG.whatsappNumber || "5493704515351").replace(/\D/g, "");

  const state = {
    activeCategory: "Todos",
    searchQuery: "",
    selectedVariantByProduct: {},
    activeModalProductId: null,
    activeModalPhotoIndex: 0,
    cart: new Map(),
    deliveryId: "",
    address: "",
    payment: (CONFIG.paymentOptions && CONFIG.paymentOptions[0]) || "Efectivo",
    customerName: "",
    orderCode: generateOrderCode(),
    lastSentMessage: "",
    lastSentUrl: ""
  };

  CATALOG.forEach((item) => {
    state.selectedVariantByProduct[item.id] = 0;
  });

  const els = {
    headerCartBtn: $("#header-cart-btn"),
    headerCartCount: $("#header-cart-count"),
    categoryChips: $("#category-chips"),
    searchInput: $("#search-input"),
    catalogCount: $("#catalog-count"),
    catalogGrid: $("#catalog-grid"),
    catalogEmpty: $("#catalog-empty"),
    resetFiltersBtn: $("#reset-filters-btn"),
    bottomBarCount: $("#bottom-bar-count"),
    bottomBarTotal: $("#bottom-bar-total"),
    openCartBtn: $("#open-cart-btn"),

    orderBackdrop: $("#order-backdrop"),
    orderDrawer: $("#order-drawer"),
    closeDrawerBtn: $("#close-drawer-btn"),
    drawerBodyMain: $("#drawer-body-main"),
    drawerEmptyState: $("#drawer-empty-state"),
    drawerBackCatalogBtn: $("#drawer-back-catalog-btn"),
    drawerContent: $("#drawer-content"),
    clearCartBtn: $("#clear-cart-btn"),
    cartLines: $("#cart-lines"),
    drawerTotalAmount: $("#drawer-total-amount"),
    deliveryOptions: $("#delivery-options"),
    deliveryError: $("#delivery-error"),
    addressGroup: $("#address-group"),
    customerAddress: $("#customer-address"),
    addressError: $("#address-error"),
    paymentOptions: $("#payment-options"),
    customerName: $("#customer-name"),
    orderCodePill: $("#order-code-pill"),
    waPreview: $("#wa-preview"),
    submitHelper: $("#submit-helper"),
    sendWhatsappBtn: $("#send-whatsapp-btn"),

    drawerSentState: $("#drawer-sent-state"),
    sentOrderCode: $("#sent-order-code"),
    reopenWaLink: $("#reopen-wa-link"),
    copyOrderBtn: $("#copy-order-btn"),
    editOrderBtn: $("#edit-order-btn"),
    newOrderBtn: $("#new-order-btn"),

    productBackdrop: $("#product-backdrop"),
    productModal: $("#product-modal"),
    closeProductModalBtn: $("#close-product-modal-btn"),
    productModalContent: $("#product-modal-content"),

    toast: $("#toast")
  };

  let toastTimer = null;

  function generateOrderCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "#";
    for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function formatARS(amount) {
    return "$" + (Number(amount) || 0).toLocaleString("es-AR");
  }

  function buildWhatsAppUrl(message) {
    if (!message) return `https://wa.me/${WA_NUMBER}`;
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2200);
  }

  /* ---------------- 22 ilustraciones técnicas SVG por producto ---------------- */
  function renderProductIllustration(product, variant) {
    const c = (variant && variant.hex) ? variant.hex : "#D6D8DC";
    const darkSet = new Set(["#202124", "#222326", "#242527", "#25272A", "#2A6B4A", "#295A96", "#2D5D9B", "#2B6CB0", "#5A6066", "#5C6268"]);
    const isDark = darkSet.has(c);
    const stroke = isDark ? "#111214" : "#3E3C37";
    const hi = isDark ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.62)";
    const labelColor = isDark ? "#FFFFFF" : "#32302C";
    const vName = variant ? variant.nombre : "";

    switch (product.ilustracion) {
      case "silla":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="60" ry="7" fill="#D9D5CB"/>
          <path d="M78 28c0-7 6-12 13-12h58c7 0 13 5 13 12l-5 58H83l-5-58Z" fill="${c}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="94" y="32" width="12" height="38" rx="6" fill="${hi}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="114" y="32" width="12" height="38" rx="6" fill="${hi}" stroke="${stroke}" stroke-width="1.4"/>
          <rect x="134" y="32" width="12" height="38" rx="6" fill="${hi}" stroke="${stroke}" stroke-width="1.4"/>
          <path d="M73 86h94c5 0 9 4 9 9v7H64v-7c0-5 4-9 9-9Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M74 102 68 156h12l7-54M166 102l6 54h-12l-7-54M94 102l-4 46h10l4-46M146 102l4 46h-10l-4-46" fill="${c}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        </svg>`;

      case "mesa":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="82" ry="8" fill="#D9D5CB"/>
          <path d="M52 72h136l14 14H38l14-14Z" fill="${c}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="38" y="86" width="164" height="12" rx="3" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <ellipse cx="120" cy="79" rx="7" ry="2.6" fill="${stroke}" opacity="0.45"/>
          <path d="M48 98h11l-4 58h-9l2-58ZM181 98h11l2 58h-9l-4-58ZM76 98h9l-2 46h-8l1-46ZM155 98h9l1 46h-8l-2-46Z" fill="${c}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        </svg>`;

      case "banqueta":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="52" ry="7" fill="#D9D5CB"/>
          <rect x="76" y="48" width="88" height="18" rx="7" fill="${c}" stroke="${stroke}" stroke-width="2.5"/>
          <rect x="108" y="54" width="24" height="6" rx="3" fill="${hi}" stroke="${stroke}" stroke-width="1.4"/>
          <path d="M84 66 74 154h13l9-88M156 66l10 88h-13l-9-88" fill="${c}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="86" y="116" width="68" height="9" rx="3" fill="${c}" stroke="${stroke}" stroke-width="2"/>
        </svg>`;

      case "sillon":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="72" ry="8" fill="#D9D5CB"/>
          <path d="M74 34c0-8 7-14 15-14h62c8 0 15 6 15 14l-6 58H80l-6-58Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M54 74h22v28H54a6 6 0 0 1-6-6V80a6 6 0 0 1 6-6ZM164 74h22a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6h-22V74Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="64" y="92" width="112" height="16" rx="6" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M68 108 60 156h13l7-48M172 108l8 48h-13l-7-48" fill="${c}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="96" y1="36" x2="96" y2="78" stroke="${hi}" stroke-width="5" stroke-linecap="round"/>
          <line x1="120" y1="34" x2="120" y2="78" stroke="${hi}" stroke-width="5" stroke-linecap="round"/>
          <line x1="144" y1="36" x2="144" y2="78" stroke="${hi}" stroke-width="5" stroke-linecap="round"/>
        </svg>`;

      case "caja": {
        const s = vName.startsWith("15") ? 0.84 : vName.startsWith("30") ? 0.92 : 1;
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="76" ry="8" fill="#D9D5CB"/>
          <g transform="translate(${120 * (1 - s)}, ${146 * (1 - s)}) scale(${s})">
            <path d="M46 64h148l-11 82c-1 5-5 8-10 8H67c-5 0-9-3-10-8L46 64Z" fill="#E8ECEF" stroke="#42464B" stroke-width="2.4"/>
            <path d="M62 74h116l-8 68H70l-8-68Z" fill="#FFFFFF" opacity="0.62"/>
            <rect x="40" y="48" width="160" height="17" rx="5" fill="#D5D9DE" stroke="#42464B" stroke-width="2.4"/>
            <rect x="43" y="57" width="18" height="22" rx="4" fill="#D91E18" stroke="#8C120E" stroke-width="2"/>
            <rect x="179" y="57" width="18" height="22" rx="4" fill="#D91E18" stroke="#8C120E" stroke-width="2"/>
            <text x="120" y="114" text-anchor="middle" fill="#323539" font-family="Archivo, sans-serif" font-weight="800" font-size="16">${escapeHtml(vName)}</text>
          </g>
        </svg>`;
      }

      case "cajonera":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="160" rx="54" ry="7" fill="#D9D5CB"/>
          <rect x="74" y="24" width="92" height="124" rx="6" fill="${c}" stroke="${stroke}" stroke-width="2.5"/>
          ${[34, 62, 90, 118].map((y) => `
            <rect x="82" y="${y}" width="76" height="22" rx="3" fill="${hi}" stroke="${stroke}" stroke-width="1.6"/>
            <rect x="108" y="${y + 8}" width="24" height="5" rx="2.5" fill="${stroke}"/>
          `).join("")}
          <circle cx="88" cy="153" r="6" fill="#202124"/>
          <circle cx="152" cy="153" r="6" fill="#202124"/>
        </svg>`;

      case "cesto":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="58" ry="8" fill="#D9D5CB"/>
          <path d="M74 44h92l-9 104c-.6 5-5 8-10 8H93c-5 0-9.4-3-10-8L74 44Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="69" y="32" width="102" height="14" rx="5" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="108" y="26" width="24" height="6" rx="3" fill="${stroke}"/>
          ${[62, 82, 102, 122].map((y) => `
            <rect x="90" y="${y}" width="16" height="8" rx="4" fill="${hi}" stroke="${stroke}" stroke-width="1.2"/>
            <rect x="112" y="${y}" width="16" height="8" rx="4" fill="${hi}" stroke="${stroke}" stroke-width="1.2"/>
            <rect x="134" y="${y}" width="16" height="8" rx="4" fill="${hi}" stroke="${stroke}" stroke-width="1.2"/>
          `).join("")}
        </svg>`;

      case "canasto": {
        const s = vName === "Chico" ? 0.8 : vName === "Mediano" ? 0.92 : 1.02;
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="74" ry="8" fill="#D9D5CB"/>
          <g transform="translate(${120 * (1 - s)}, ${138 * (1 - s)}) scale(${s})">
            <path d="M46 66h148l-14 74c-1 5-5 8-10 8H70c-5 0-9-3-10-8L46 66Z" fill="#ECEAE4" stroke="#3E3C37" stroke-width="2.4"/>
            <rect x="40" y="58" width="160" height="11" rx="5" fill="#DFDCD3" stroke="#3E3C37" stroke-width="2.4"/>
            ${[82, 102, 122].map((y) => `
              <rect x="70" y="${y}" width="22" height="9" rx="4.5" fill="#FFFFFF" stroke="#6E6A61" stroke-width="1.3"/>
              <rect x="109" y="${y}" width="22" height="9" rx="4.5" fill="#FFFFFF" stroke="#6E6A61" stroke-width="1.3"/>
              <rect x="148" y="${y}" width="22" height="9" rx="4.5" fill="#FFFFFF" stroke="#6E6A61" stroke-width="1.3"/>
            `).join("")}
          </g>
        </svg>`;
      }

      case "zapatero":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="78" ry="8" fill="#D9D5CB"/>
          <rect x="52" y="34" width="12" height="120" rx="4" fill="${c}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="176" y="34" width="12" height="120" rx="4" fill="${c}" stroke="${stroke}" stroke-width="2.2"/>
          ${[48, 86, 124].map((y) => `
            <rect x="64" y="${y}" width="112" height="10" rx="3" fill="${c}" stroke="${stroke}" stroke-width="2"/>
            <line x1="72" y1="${y + 5}" x2="168" y2="${y + 5}" stroke="${hi}" stroke-width="2"/>
          `).join("")}
        </svg>`;

      case "tuppers":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="76" ry="8" fill="#D9D5CB"/>
          <rect x="46" y="106" width="148" height="44" rx="8" fill="#EEF2F5" stroke="#42464B" stroke-width="2.2"/>
          <rect x="42" y="96" width="156" height="12" rx="4" fill="${c}" stroke="${stroke}" stroke-width="2"/>
          <rect x="62" y="68" width="116" height="30" rx="7" fill="#F4F7F9" stroke="#42464B" stroke-width="2.2"/>
          <rect x="58" y="59" width="124" height="11" rx="4" fill="${c}" stroke="${stroke}" stroke-width="2"/>
          <rect x="80" y="34" width="80" height="26" rx="6" fill="#FAFBFD" stroke="#42464B" stroke-width="2.2"/>
          <rect x="76" y="26" width="88" height="10" rx="4" fill="${c}" stroke="${stroke}" stroke-width="2"/>
        </svg>`;

      case "escurridor":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="84" ry="8" fill="#D9D5CB"/>
          <rect x="40" y="128" width="160" height="18" rx="6" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          ${[60, 78, 96, 114, 132].map((x) => `
            <path d="M${x} 128V76c0-10 8-18 16-18" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
            <path d="M${x} 128V76c0-10 8-18 16-18" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
          `).join("")}
          <rect x="158" y="76" width="34" height="52" rx="6" fill="${c}" stroke="${stroke}" stroke-width="2.2"/>
          <line x1="168" y1="76" x2="168" y2="54" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
          <line x1="180" y1="76" x2="180" y2="58" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
        </svg>`;

      case "jarra":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="52" ry="7" fill="#D9D5CB"/>
          <path d="M150 54h16c10 0 16 8 16 18v38c0 10-6 18-16 18h-14" stroke="${c}" stroke-width="10" stroke-linecap="round"/>
          <path d="M150 54h16c10 0 16 8 16 18v38c0 10-6 18-16 18h-14" stroke="${stroke}" stroke-width="2.2" fill="none"/>
          <path d="M74 44h78l-6 102c-.5 5-4 8-9 8H91c-5 0-8.5-3-9-8L74 44Z" fill="#EDF2F5" stroke="#42464B" stroke-width="2.4"/>
          <path d="M68 44h88v-8c0-4-3-7-7-7H80c-4 0-7 3-7 7l-5 8Z" fill="${c}" stroke="${stroke}" stroke-width="2.2"/>
          <line x1="92" y1="76" x2="112" y2="76" stroke="#42464B" stroke-width="1.8"/>
          <line x1="92" y1="98" x2="118" y2="98" stroke="#42464B" stroke-width="1.8"/>
          <line x1="92" y1="120" x2="112" y2="120" stroke="#42464B" stroke-width="1.8"/>
        </svg>`;

      case "vasos": {
        const cols = c === "#D91E18" ? ["#D91E18", "#295A96", "#2A6B4A", "#E5B43B"] : [c, c, c, c];
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="84" ry="8" fill="#D9D5CB"/>
          ${[48, 86, 124, 162].map((x, idx) => `
            <path d="M${x} 58h36l-5 88c-.3 3-3 5-6 5h-14c-3 0-5.7-2-6-5L${x} 58Z" fill="${cols[idx]}" stroke="#282828" stroke-width="2.2" opacity="0.92"/>
            <line x1="${x + 10}" y1="72" x2="${x + 13}" y2="132" stroke="rgba(255,255,255,0.42)" stroke-width="3.5" stroke-linecap="round"/>
          `).join("")}
        </svg>`;
      }

      case "baldes": {
        const cols = c === "#D91E18" ? ["#D91E18", "#2D5D9B", "#5C6268"] : [c, c, c];
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="84" ry="8" fill="#D9D5CB"/>
          ${[
            { x: 40, col: cols[1], s: 0.88, y: 12 },
            { x: 126, col: cols[2], s: 0.88, y: 12 },
            { x: 82, col: cols[0], s: 1, y: 0 }
          ].map((b) => `
            <g transform="translate(${b.x}, ${b.y}) scale(${b.s})">
              <path d="M12 58c0-20 12-32 27-32s27 12 27 32" stroke="#3E3C37" stroke-width="3" fill="none"/>
              <path d="M6 58h66l-8 84c-.5 4-4 7-8 7H22c-4 0-7.5-3-8-7L6 58Z" fill="${b.col}" stroke="#202124" stroke-width="2.3"/>
              <rect x="2" y="51" width="74" height="9" rx="4" fill="${b.col}" stroke="#202124" stroke-width="2.1"/>
              <line x1="20" y1="74" x2="24" y2="132" stroke="rgba(255,255,255,0.28)" stroke-width="4" stroke-linecap="round"/>
            </g>
          `).join("")}
        </svg>`;
      }

      case "palangana": {
        const w = vName.startsWith("20") ? 1 : 0.86;
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="74" ry="9" fill="#D9D5CB"/>
          <g transform="translate(${120 * (1 - w)}, ${128 * (1 - w)}) scale(${w})">
            <path d="M36 74h168l-20 62c-2 6-8 10-14 10H70c-6 0-12-4-14-10L36 74Z" fill="#D5D9DE" stroke="#42464B" stroke-width="2.4"/>
            <ellipse cx="120" cy="74" rx="84" ry="18" fill="#EAECEF" stroke="#42464B" stroke-width="2.4"/>
            <ellipse cx="120" cy="75" rx="68" ry="11" fill="#F8F9FA" stroke="#8C9298" stroke-width="1.4"/>
            <text x="120" y="124" text-anchor="middle" fill="#323539" font-family="Archivo, sans-serif" font-weight="800" font-size="15">${escapeHtml(vName)}</text>
          </g>
        </svg>`;
      }

      case "mopa":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="80" ry="8" fill="#D9D5CB"/>
          <line x1="154" y1="20" x2="132" y2="112" stroke="#3E3C37" stroke-width="5" stroke-linecap="round"/>
          <path d="M46 84h142l-10 64c-1 4-5 7-9 7H65c-4 0-8-3-9-7L46 84Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="42" y="76" width="150" height="12" rx="4" fill="#202124"/>
          <rect x="124" y="88" width="52" height="34" rx="5" fill="#E6E9EC" stroke="${stroke}" stroke-width="2"/>
          <line x1="136" y1="95" x2="136" y2="115" stroke="#6E7378" stroke-width="2"/>
          <line x1="150" y1="95" x2="150" y2="115" stroke="#6E7378" stroke-width="2"/>
          <line x1="164" y1="95" x2="164" y2="115" stroke="#6E7378" stroke-width="2"/>
        </svg>`;

      case "tacho":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="56" ry="7" fill="#D9D5CB"/>
          <path d="M78 46h84l-6 104c-.4 4-4 7-8 7H92c-4 0-7.6-3-8-7L78 46Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M74 44c0-9 7-16 16-16h60c9 0 16 7 16 16v4H74v-4Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="105" y="148" width="30" height="8" rx="3" fill="#D91E18" stroke="#7A110E" stroke-width="1.6"/>
          <line x1="94" y1="62" x2="96" y2="134" stroke="${hi}" stroke-width="4" stroke-linecap="round"/>
        </svg>`;

      case "bidon":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="56" ry="8" fill="#D9D5CB"/>
          <rect x="130" y="20" width="24" height="14" rx="4" fill="#D91E18" stroke="#7A110E" stroke-width="2"/>
          <path d="M78 46c0-8 6-14 14-14h62c8 0 14 6 14 14v98c0 8-6 14-14 14H92c-8 0-14-6-14-14V46Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="92" y="42" width="30" height="14" rx="7" fill="#EFECE5" stroke="${stroke}" stroke-width="2"/>
          <line x1="88" y1="84" x2="158" y2="84" stroke="${stroke}" stroke-width="2" opacity="0.32"/>
          <line x1="88" y1="112" x2="158" y2="112" stroke="${stroke}" stroke-width="2" opacity="0.32"/>
          <text x="123" y="103" text-anchor="middle" fill="${labelColor}" font-family="Archivo, sans-serif" font-weight="800" font-size="16">20 L</text>
        </svg>`;

      case "bidon_canilla":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="58" ry="8" fill="#D9D5CB"/>
          <rect x="104" y="24" width="32" height="13" rx="4" fill="#D91E18" stroke="#7A110E" stroke-width="2"/>
          <rect x="76" y="37" width="88" height="116" rx="14" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M164 126h18v12h-8v-6h-10v-6Z" fill="#D91E18" stroke="#7A110E" stroke-width="1.6"/>
          <line x1="86" y1="74" x2="154" y2="74" stroke="${stroke}" stroke-width="2" opacity="0.3"/>
          <text x="120" y="104" text-anchor="middle" fill="${labelColor}" font-family="Archivo, sans-serif" font-weight="800" font-size="16">10 L</text>
        </svg>`;

      case "tambor": {
        const s = vName.startsWith("60") ? 0.88 : 1;
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="58" ry="8" fill="#D9D5CB"/>
          <g transform="translate(${120 * (1 - s)}, ${154 * (1 - s)}) scale(${s})">
            <rect x="74" y="36" width="92" height="118" rx="10" fill="#2B6CB0" stroke="#183A61" stroke-width="2.5"/>
            <rect x="70" y="26" width="100" height="15" rx="4" fill="#202124" stroke="#111" stroke-width="2"/>
            <rect x="68" y="36" width="104" height="6" rx="2" fill="#C8CDD2" stroke="#42464B" stroke-width="1.5"/>
            <line x1="76" y1="74" x2="164" y2="74" stroke="rgba(255,255,255,0.28)" stroke-width="3"/>
            <line x1="76" y1="118" x2="164" y2="118" stroke="rgba(255,255,255,0.28)" stroke-width="3"/>
            <text x="120" y="102" text-anchor="middle" fill="#FFFFFF" font-family="Archivo, sans-serif" font-weight="800" font-size="16">${escapeHtml(vName)}</text>
          </g>
        </svg>`;
      }

      case "maceta": {
        const s = vName.includes("22") ? 0.8 : vName.includes("30") ? 0.92 : 1.02;
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="64" ry="8" fill="#D9D5CB"/>
          <g transform="translate(${120 * (1 - s)}, ${148 * (1 - s)}) scale(${s})">
            <path d="M68 54h104l-14 86c-1 5-5 8-10 8H92c-5 0-9-3-10-8L68 54Z" fill="#B85D3B" stroke="#5A2A18" stroke-width="2.4"/>
            <rect x="62" y="42" width="116" height="14" rx="4" fill="#C66B47" stroke="#5A2A18" stroke-width="2.4"/>
            <rect x="74" y="146" width="92" height="9" rx="4" fill="#A04E30" stroke="#5A2A18" stroke-width="2"/>
            <text x="120" y="104" text-anchor="middle" fill="#FFF7F4" font-family="Archivo, sans-serif" font-weight="800" font-size="16">${escapeHtml(vName)}</text>
          </g>
        </svg>`;
      }

      case "manguera":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="68" ry="8" fill="#D9D5CB"/>
          <circle cx="114" cy="92" r="52" stroke="#2A6B4A" stroke-width="14" fill="none"/>
          <circle cx="114" cy="92" r="52" stroke="#183F2B" stroke-width="2.2" fill="none"/>
          <circle cx="114" cy="92" r="38" stroke="#34825A" stroke-width="11" fill="none"/>
          <circle cx="114" cy="92" r="38" stroke="#183F2B" stroke-width="2" fill="none"/>
          <rect x="160" y="76" width="26" height="14" rx="4" fill="#D91E18" stroke="#7A110E" stroke-width="2"/>
          <rect x="186" y="79" width="14" height="8" rx="2" fill="#202124"/>
          <text x="114" y="97" text-anchor="middle" fill="#323539" font-family="Archivo, sans-serif" font-weight="800" font-size="14">${escapeHtml(vName)}</text>
        </svg>`;

      case "pulverizador":
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="48" ry="7" fill="#D9D5CB"/>
          <rect x="108" y="20" width="24" height="10" rx="4" fill="#202124"/>
          <rect x="116" y="30" width="8" height="14" fill="#202124"/>
          <path d="M98 44h44v16H98V44Z" fill="#202124"/>
          <path d="M142 50h22l4 4-4 4h-22v-8Z" fill="#D91E18" stroke="#7A110E" stroke-width="1.6"/>
          <path d="M98 54H82c-5 0-8 4-8 9v26c0 5 3 9 8 9h14" stroke="#202124" stroke-width="7" stroke-linecap="round" fill="none"/>
          <path d="M94 60h52l10 86c.5 5-3.5 9-8.5 9h-55c-5 0-9-4-8.5-9L94 60Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <line x1="104" y1="84" x2="102" y2="136" stroke="${hi}" stroke-width="4" stroke-linecap="round"/>
          <text x="120" y="114" text-anchor="middle" fill="${labelColor}" font-family="Archivo, sans-serif" font-weight="800" font-size="15">2 L</text>
        </svg>`;

      default: // regadera
        return `<svg class="product-card__svg" viewBox="0 0 240 180" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="74" ry="8" fill="#D9D5CB"/>
          <path d="M90 66c0-22 14-36 32-36 16 0 28 10 30 28" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>
          <path d="M90 66c0-22 14-36 32-36 16 0 28 10 30 28" stroke="${stroke}" stroke-width="2.2" fill="none"/>
          <path d="M148 114l44-42" stroke="${c}" stroke-width="12" stroke-linecap="round"/>
          <path d="M148 114l44-42" stroke="${stroke}" stroke-width="2.2"/>
          <ellipse cx="194" cy="68" rx="9" ry="15" transform="rotate(-40 194 68)" fill="#202124"/>
          <path d="M74 68h78l-6 78c-.5 5-4 8-9 8H89c-5 0-8.5-3-9-8L74 68Z" fill="${c}" stroke="${stroke}" stroke-width="2.4"/>
          <line x1="92" y1="84" x2="95" y2="134" stroke="${hi}" stroke-width="4" stroke-linecap="round"/>
        </svg>`;
    }
  }

  function getProductPhotos(product) {
    if (Array.isArray(product.fotos) && product.fotos.length) {
      return product.fotos;
    }
    if (product.foto) {
      return [{ src: product.foto, label: "Foto", mode: "contain" }];
    }
    return [];
  }

  function renderProductVisual(product, variant, photoIndex = 0) {
    const photos = getProductPhotos(product);
    if (photos.length) {
      const pic = photos[photoIndex] || photos[0];
      const coverClass = pic.mode === "cover" ? " product-card__img--cover" : "";
      return `<img src="${escapeHtml(pic.src)}" alt="${escapeHtml(product.producto)}" class="product-card__img${coverClass}" width="480" height="360" loading="lazy">`;
    }
    return renderProductIllustration(product, variant);
  }

  /* ---------------- Carrito y mensajes ---------------- */
  function getLineKey(productId, variantIndex) {
    return `${productId}__${variantIndex}`;
  }

  function getCartStats() {
    let totalQty = 0;
    let totalAmount = 0;
    state.cart.forEach((line) => {
      totalQty += line.qty;
      totalAmount += line.qty * line.unitPrice;
    });
    return { totalQty, totalAmount };
  }

  function addOrUpdateCart(productId, variantIndex, delta) {
    const product = CATALOG.find((p) => p.id === productId);
    if (!product) return;
    const variant = product.variantes[variantIndex] || product.variantes[0];
    const key = getLineKey(productId, variantIndex);
    const existing = state.cart.get(key);
    const nextQty = (existing ? existing.qty : 0) + delta;

    if (nextQty <= 0) {
      state.cart.delete(key);
    } else {
      state.cart.set(key, {
        key,
        productId: product.id,
        variantIndex,
        productName: product.producto,
        variantType: product.tipo_variante,
        variantName: variant.nombre,
        unitPrice: variant.precio ?? product.precio,
        qty: nextQty
      });
    }

    renderCatalog(false);
    renderCartIndicators();
    if (state.activeModalProductId) renderProductModal();
    if (!els.orderDrawer.hidden) renderDrawer();
  }

  function getOtherVariantsInCart(productId, currentVariantIndex) {
    const list = [];
    state.cart.forEach((line) => {
      if (line.productId === productId && line.variantIndex !== currentVariantIndex) {
        list.push(`${line.variantName} (${line.qty})`);
      }
    });
    return list;
  }

  function buildSingleProductInquiryMessage(product, variant) {
    const unitPrice = variant.precio ?? product.precio;
    return [
      "Hola, me interesa este producto de Feria de Plásticos:",
      `- 1 x ${product.producto}, ${product.tipo_variante}: ${variant.nombre} — ${formatARS(unitPrice)} (${product.aclaracion_precio})`,
      "",
      "¿Tienen stock disponible?"
    ].join("\n");
  }

  function buildOrderMessage() {
    const { totalAmount } = getCartStats();
    const lines = [`Hola, quiero hacer un pedido. Código: ${state.orderCode}`, ""];

    state.cart.forEach((line) => {
      const subtotal = line.qty * line.unitPrice;
      lines.push(
        `- ${line.qty} x ${line.productName}, ${line.variantType}: ${line.variantName}, ${formatARS(line.unitPrice)} c/u = ${formatARS(subtotal)}`
      );
    });

    lines.push("");
    lines.push(`TOTAL: ${formatARS(totalAmount)}`);

    const selectedDelivery = (CONFIG.deliveryOptions || []).find((opt) => opt.id === state.deliveryId);
    lines.push(`Entrega: ${selectedDelivery ? selectedDelivery.label : "[Elegir entrega]"}`);
    if (selectedDelivery && selectedDelivery.requiresAddress) {
      lines.push(`Dirección: ${state.address.trim() || "[Completar dirección]"}`);
    }
    lines.push(`Pago: ${state.payment}`);
    if (state.customerName.trim()) {
      lines.push(`Nombre: ${state.customerName.trim()}`);
    }
    return lines.join("\n");
  }

  function isOrderReady() {
    if (state.cart.size === 0 || !state.deliveryId) return false;
    const selectedDelivery = (CONFIG.deliveryOptions || []).find((opt) => opt.id === state.deliveryId);
    if (selectedDelivery && selectedDelivery.requiresAddress && !state.address.trim()) return false;
    return true;
  }

  /* ---------------- Renderizado ---------------- */
  function renderCategories() {
    const counts = { Todos: CATALOG.length };
    CATALOG.forEach((p) => { counts[p.categoria] = (counts[p.categoria] || 0) + 1; });
    const categories = ["Todos", ...new Set(CATALOG.map((p) => p.categoria))];

    els.categoryChips.innerHTML = categories.map((cat) => {
      const active = state.activeCategory === cat;
      return `
        <button type="button" class="chip-btn ${active ? "is-active" : ""}" role="tab" aria-selected="${active}" data-category="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)}</span>
          <span class="chip-btn__num">${counts[cat]}</span>
        </button>
      `;
    }).join("");
  }

  function renderCatalog(animateBatch = false) {
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = CATALOG.filter((item) => {
      const matchesCat = state.activeCategory === "Todos" || item.categoria === state.activeCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      const hay = `${item.producto} ${item.descripcion_corta} ${item.categoria} ${item.variantes.map((v) => v.nombre).join(" ")}`.toLowerCase();
      return hay.includes(query);
    });

    els.catalogCount.textContent = filtered.length === 1
      ? "1 producto"
      : `${filtered.length} productos${state.activeCategory !== "Todos" ? " · " + state.activeCategory : ""}`;

    els.catalogEmpty.hidden = filtered.length > 0;
    els.catalogGrid.innerHTML = filtered.map((product) => {
      const selectedIdx = state.selectedVariantByProduct[product.id] || 0;
      const variant = product.variantes[selectedIdx] || product.variantes[0];
      const currentPrice = variant.precio ?? product.precio;
      const key = getLineKey(product.id, selectedIdx);
      const cartLine = state.cart.get(key);
      const otherVariants = getOtherVariantsInCart(product.id, selectedIdx);
      const isPack = /pack|kit/i.test(product.unidad_o_pack);
      const inquiryUrl = buildWhatsAppUrl(buildSingleProductInquiryMessage(product, variant));

      const variantsHtml = product.variantes.map((v, idx) => {
        const selected = idx === selectedIdx;
        const swatch = v.hex ? `<span class="variant-swatch" style="background:${escapeHtml(v.hex)}"></span>` : "";
        return `
          <button type="button" class="variant-chip ${selected ? "is-selected" : ""}" data-action="select-variant" data-product="${escapeHtml(product.id)}" data-variant="${idx}" aria-pressed="${selected}">
            ${swatch}<span>${escapeHtml(v.nombre)}</span>
          </button>
        `;
      }).join("");

      const actionHtml = cartLine
        ? `
          <div class="qty-stepper" aria-label="Cantidad de ${escapeHtml(product.producto)}">
            <button type="button" class="qty-stepper__btn" data-action="dec" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}" aria-label="Quitar uno">−</button>
            <span class="qty-stepper__val">${cartLine.qty} en el pedido</span>
            <button type="button" class="qty-stepper__btn" data-action="inc" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}" aria-label="Sumar uno">+</button>
          </div>
        `
        : `
          <button type="button" class="btn-add" data-action="add" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
              <path d="M10 4v12M4 10h12"/>
            </svg>
            <span>Agregar</span>
          </button>
        `;

      const otherNoteHtml = otherVariants.length
        ? `<p class="variant-other-note">En el pedido: ${escapeHtml(otherVariants.join(", "))}</p>`
        : "";

      const detail = variant.detalle ? ` · ${escapeHtml(variant.detalle)}` : "";
      const photos = getProductPhotos(product);
      const hasPhotoClass = photos.length ? " has-photo" : "";
      const galleryBadge = photos.length > 1 ? `<span class="badge-gallery">${photos.length} fotos</span>` : "";

      return `
        <article class="product-card" data-product-card="${escapeHtml(product.id)}">
          <button type="button" class="product-card__media${hasPhotoClass}" data-action="open-detail" data-product="${escapeHtml(product.id)}" aria-label="Ver detalle de ${escapeHtml(product.producto)}">
            <div class="product-card__badges">
              <span class="badge-cat">${escapeHtml(product.categoria)}</span>
              ${isPack ? `<span class="badge-pack">${escapeHtml(product.unidad_o_pack)}</span>` : ""}
            </div>
            ${renderProductVisual(product, variant, 0)}
            ${galleryBadge}
            <span class="product-card__zoom" aria-hidden="true">
              <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12.5 3.5h4v4M7.5 16.5h-4v-4M16.5 3.5l-4.8 4.8M3.5 16.5l4.8-4.8"/>
              </svg>
            </span>
          </button>

          <div class="product-card__body">
            <div>
              <h2 class="product-card__title">
                <button type="button" class="product-card__title-btn" data-action="open-detail" data-product="${escapeHtml(product.id)}">${escapeHtml(product.producto)}</button>
              </h2>
              <p class="product-card__desc">${escapeHtml(product.descripcion_corta)}</p>
            </div>

            <div class="price-block">
              <span class="price-block__value">${formatARS(currentPrice)}</span>
              <span class="price-block__unit">${escapeHtml(product.aclaracion_precio)}</span>
            </div>

            <div class="variants-block">
              <div class="variants-block__label">${escapeHtml(product.tipo_variante)}: <strong>${escapeHtml(variant.nombre)}</strong>${detail}</div>
              <div class="variants-list">${variantsHtml}</div>
              ${otherNoteHtml}
            </div>

            <div class="product-card__actions">
              ${actionHtml}
              <a href="${escapeHtml(inquiryUrl)}" target="_blank" rel="noopener" class="btn-wa-interest" data-action="direct-interest">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.82 14.01c-.24.68-1.42 1.31-1.97 1.39-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.95-4.31-5.1-4.51-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.17-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.72-.16 1.4Z"/>
                </svg>
                <span>Me interesa</span>
              </a>
            </div>
          </div>
        </article>
      `;
    }).join("");

    if (animateBatch && hasGSAP && !RM) {
      safe(initCardScrollBatch);
    }
  }

  function renderCartIndicators() {
    const { totalQty, totalAmount } = getCartStats();
    els.bottomBarCount.textContent = totalQty === 1 ? "1 producto" : `${totalQty} productos`;
    els.bottomBarTotal.textContent = formatARS(totalAmount);
    els.openCartBtn.disabled = totalQty === 0;
    els.headerCartCount.textContent = String(totalQty);
    els.headerCartCount.classList.toggle("has-items", totalQty > 0);
  }

  function renderDrawer() {
    const { totalQty, totalAmount } = getCartStats();
    const isEmpty = totalQty === 0;
    els.drawerBodyMain.hidden = false;
    els.drawerSentState.hidden = true;
    els.drawerEmptyState.hidden = !isEmpty;
    els.drawerContent.hidden = isEmpty;
    if (isEmpty) return;

    const linesHtml = [];
    state.cart.forEach((line) => {
      const product = CATALOG.find((p) => p.id === line.productId);
      const variant = product ? product.variantes[line.variantIndex] : null;
      const subtotal = line.qty * line.unitPrice;
      const thumb = product ? renderProductVisual(product, variant) : "";

      linesHtml.push(`
        <li class="cart-line">
          <div class="cart-line__thumb">${thumb}</div>
          <div>
            <div class="cart-line__top">
              <div>
                <p class="cart-line__name">${escapeHtml(line.productName)}</p>
                <p class="cart-line__meta">${escapeHtml(line.variantType)}: ${escapeHtml(line.variantName)} · ${formatARS(line.unitPrice)} c/u</p>
              </div>
              <button type="button" class="cart-line__remove" data-drawer-action="remove" data-key="${escapeHtml(line.key)}" aria-label="Eliminar ${escapeHtml(line.productName)}">×</button>
            </div>
            <div class="cart-line__bottom">
              <div class="mini-stepper">
                <button type="button" data-drawer-action="dec" data-key="${escapeHtml(line.key)}" aria-label="Restar">−</button>
                <span>${line.qty}</span>
                <button type="button" data-drawer-action="inc" data-key="${escapeHtml(line.key)}" aria-label="Sumar">+</button>
              </div>
              <strong class="cart-line__subtotal">${formatARS(subtotal)}</strong>
            </div>
          </div>
        </li>
      `);
    });

    els.cartLines.innerHTML = linesHtml.join("");
    els.drawerTotalAmount.textContent = formatARS(totalAmount);

    els.deliveryOptions.innerHTML = (CONFIG.deliveryOptions || []).map((opt) => {
      const selected = state.deliveryId === opt.id;
      return `
        <button type="button" class="choice-card ${selected ? "is-selected" : ""}" data-delivery="${escapeHtml(opt.id)}" aria-pressed="${selected}">
          <span class="choice-card__radio" aria-hidden="true"></span>
          <div><strong>${escapeHtml(opt.label)}</strong><span>${escapeHtml(opt.hint)}</span></div>
        </button>
      `;
    }).join("");

    const selectedDelivery = (CONFIG.deliveryOptions || []).find((opt) => opt.id === state.deliveryId);
    els.addressGroup.hidden = !(selectedDelivery && selectedDelivery.requiresAddress);
    els.customerAddress.value = state.address;

    els.paymentOptions.innerHTML = (CONFIG.paymentOptions || []).map((pay) => {
      const selected = state.payment === pay;
      return `<button type="button" class="pill-option ${selected ? "is-selected" : ""}" data-payment="${escapeHtml(pay)}" aria-pressed="${selected}">${escapeHtml(pay)}</button>`;
    }).join("");

    els.customerName.value = state.customerName;
    updatePreviewAndSubmit();
  }

  function updatePreviewAndSubmit() {
    els.orderCodePill.textContent = state.orderCode;
    els.waPreview.textContent = buildOrderMessage();
    const ready = isOrderReady();
    els.sendWhatsappBtn.disabled = !ready;

    if (!state.deliveryId) {
      els.submitHelper.textContent = "Elegí retiro o envío para habilitar WhatsApp.";
    } else {
      const sel = (CONFIG.deliveryOptions || []).find((opt) => opt.id === state.deliveryId);
      if (sel && sel.requiresAddress && !state.address.trim()) {
        els.submitHelper.textContent = "Completá tu dirección para habilitar WhatsApp.";
      } else {
        els.submitHelper.textContent = "Listo para enviar al 3704 515351.";
      }
    }
  }

  /* ---------------- Pop-up de detalle de producto ---------------- */
  function renderProductModal() {
    const product = CATALOG.find((p) => p.id === state.activeModalProductId);
    if (!product) return;
    const selectedIdx = state.selectedVariantByProduct[product.id] || 0;
    const variant = product.variantes[selectedIdx] || product.variantes[0];
    const currentPrice = variant.precio ?? product.precio;
    const key = getLineKey(product.id, selectedIdx);
    const cartLine = state.cart.get(key);
    const otherVariants = getOtherVariantsInCart(product.id, selectedIdx);
    const isPack = /pack|kit/i.test(product.unidad_o_pack);
    const inquiryUrl = buildWhatsAppUrl(buildSingleProductInquiryMessage(product, variant));

    const variantsHtml = product.variantes.map((v, idx) => {
      const selected = idx === selectedIdx;
      const swatch = v.hex ? `<span class="variant-swatch" style="background:${escapeHtml(v.hex)}"></span>` : "";
      return `
        <button type="button" class="variant-chip ${selected ? "is-selected" : ""}" data-modal-action="select-variant" data-product="${escapeHtml(product.id)}" data-variant="${idx}" aria-pressed="${selected}">
          ${swatch}<span>${escapeHtml(v.nombre)}</span>
        </button>
      `;
    }).join("");

    const actionHtml = cartLine
      ? `
        <div class="qty-stepper" aria-label="Cantidad de ${escapeHtml(product.producto)}">
          <button type="button" class="qty-stepper__btn" data-modal-action="dec" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}" aria-label="Quitar uno">−</button>
          <span class="qty-stepper__val">${cartLine.qty} en el pedido</span>
          <button type="button" class="qty-stepper__btn" data-modal-action="inc" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}" aria-label="Sumar uno">+</button>
        </div>
      `
      : `
        <button type="button" class="btn-add" data-modal-action="add" data-product="${escapeHtml(product.id)}" data-variant="${selectedIdx}">
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path d="M10 4v12M4 10h12"/>
          </svg>
          <span>Agregar al pedido</span>
        </button>
      `;

    const otherNoteHtml = otherVariants.length
      ? `<p class="variant-other-note">En el pedido: ${escapeHtml(otherVariants.join(", "))}</p>`
      : "";

    const specs = [
      { label: "Presentación", value: product.unidad_o_pack },
      { label: "Categoría", value: product.categoria },
      { label: product.tipo_variante, value: variant.nombre },
      { label: variant.detalle ? "Medida" : "Entrega", value: variant.detalle || "Retiro o envío · Formosa" }
    ];

    const photos = getProductPhotos(product);
    const activePic = photos[state.activeModalPhotoIndex] || photos[0] || null;
    const stageClasses = [
      "product-modal__stage",
      photos.length ? "has-photo" : "",
      activePic && activePic.mode === "cover" ? "is-cover" : ""
    ].filter(Boolean).join(" ");

    const thumbsHtml = photos.length > 1
      ? `<div class="product-modal__thumbs" role="group" aria-label="Fotos del producto">
          ${photos.map((pic, idx) => `
            <button type="button" class="modal-thumb ${idx === state.activeModalPhotoIndex ? "is-active" : ""}" data-modal-action="select-photo" data-photo="${idx}" aria-pressed="${idx === state.activeModalPhotoIndex}">
              <img src="${escapeHtml(pic.src)}" alt="${escapeHtml(pic.label || "Foto")}" width="32" height="32">
              <span>${escapeHtml(pic.label || `Foto ${idx + 1}`)}</span>
            </button>
          `).join("")}
        </div>`
      : "";

    els.productModalContent.innerHTML = `
      <div class="${stageClasses}">
        <div class="product-card__badges">
          <span class="badge-cat">${escapeHtml(product.categoria)}</span>
          ${isPack ? `<span class="badge-pack">${escapeHtml(product.unidad_o_pack)}</span>` : ""}
        </div>
        <div class="product-modal__stage-main">
          ${renderProductVisual(product, variant, state.activeModalPhotoIndex)}
        </div>
        ${thumbsHtml}
      </div>

      <div class="product-modal__info">
        <h2 id="product-modal-title" class="product-modal__title">${escapeHtml(product.producto)}</h2>
        <p class="product-modal__desc">${escapeHtml(product.descripcion_corta)}</p>

        <div class="price-block">
          <span class="price-block__value">${formatARS(currentPrice)}</span>
          <span class="price-block__unit">${escapeHtml(product.aclaracion_precio)}</span>
        </div>

        <div class="variants-block">
          <div class="variants-block__label">${escapeHtml(product.tipo_variante)}: <strong>${escapeHtml(variant.nombre)}</strong>${variant.detalle ? ` · ${escapeHtml(variant.detalle)}` : ""}</div>
          <div class="variants-list">${variantsHtml}</div>
          ${otherNoteHtml}
        </div>

        <ul class="product-modal__specs">
          ${specs.map((s) => `<li><span>${escapeHtml(s.label)}</span><strong>${escapeHtml(s.value)}</strong></li>`).join("")}
        </ul>

        <div class="product-modal__actions">
          ${actionHtml}
          <a href="${escapeHtml(inquiryUrl)}" target="_blank" rel="noopener" class="btn-wa-primary">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.82 14.01c-.24.68-1.42 1.31-1.97 1.39-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.95-4.31-5.1-4.51-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.17-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.72-.16 1.4Z"/>
            </svg>
            <span>Me interesa por WhatsApp</span>
          </a>
        </div>
      </div>
    `;
  }

  function openProductModal(productId) {
    state.activeModalProductId = productId;
    state.activeModalPhotoIndex = 0;
    renderProductModal();
    els.productBackdrop.hidden = false;
    els.productModal.hidden = false;
    d.body.style.overflow = "hidden";
    if (lenis) lenis.stop();
    els.closeProductModalBtn.focus();
  }

  function closeProductModal() {
    state.activeModalProductId = null;
    els.productBackdrop.hidden = true;
    els.productModal.hidden = true;
    if (els.orderDrawer.hidden) {
      d.body.style.overflow = "";
      if (lenis) lenis.start();
    }
  }

  function openDrawer() {
    if (!els.productModal.hidden) closeProductModal();
    renderDrawer();
    els.orderBackdrop.hidden = false;
    els.orderDrawer.hidden = false;
    d.body.style.overflow = "hidden";
    if (lenis) lenis.stop();
    els.closeDrawerBtn.focus();
  }

  function closeDrawer() {
    els.orderBackdrop.hidden = true;
    els.orderDrawer.hidden = true;
    d.body.style.overflow = "";
    if (lenis) lenis.start();
  }

  /* ---------------- Eventos ---------------- */
  els.categoryChips.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    renderCategories();
    renderCatalog(false);
    if (hasGSAP) ScrollTrigger.refresh();
  });

  els.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderCatalog(false);
    if (hasGSAP) ScrollTrigger.refresh();
  });

  els.resetFiltersBtn.addEventListener("click", () => {
    state.activeCategory = "Todos";
    state.searchQuery = "";
    els.searchInput.value = "";
    renderCategories();
    renderCatalog(false);
    if (hasGSAP) ScrollTrigger.refresh();
  });

  els.catalogGrid.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    if (action === "direct-interest") return;
    const productId = target.dataset.product;
    const variantIdx = Number(target.dataset.variant);

    if (action === "open-detail") {
      openProductModal(productId);
    } else if (action === "select-variant") {
      state.selectedVariantByProduct[productId] = variantIdx;
      renderCatalog(false);
    } else if (action === "add" || action === "inc") {
      addOrUpdateCart(productId, variantIdx, 1);
      if (action === "add") showToast("Sumado al pedido");
    } else if (action === "dec") {
      addOrUpdateCart(productId, variantIdx, -1);
    }
  });

  els.productModalContent.addEventListener("click", (e) => {
    const target = e.target.closest("[data-modal-action]");
    if (!target) return;
    const action = target.dataset.modalAction;
    const productId = target.dataset.product;
    const variantIdx = Number(target.dataset.variant);

    if (action === "select-photo") {
      state.activeModalPhotoIndex = Number(target.dataset.photo) || 0;
      renderProductModal();
    } else if (action === "select-variant") {
      state.selectedVariantByProduct[productId] = variantIdx;
      renderCatalog(false);
      renderProductModal();
    } else if (action === "add" || action === "inc") {
      addOrUpdateCart(productId, variantIdx, 1);
      if (action === "add") showToast("Sumado al pedido");
    } else if (action === "dec") {
      addOrUpdateCart(productId, variantIdx, -1);
    }
  });

  els.closeProductModalBtn.addEventListener("click", closeProductModal);
  els.productBackdrop.addEventListener("click", closeProductModal);

  els.openCartBtn.addEventListener("click", openDrawer);
  els.headerCartBtn.addEventListener("click", openDrawer);
  els.closeDrawerBtn.addEventListener("click", closeDrawer);
  els.orderBackdrop.addEventListener("click", closeDrawer);
  els.drawerBackCatalogBtn.addEventListener("click", closeDrawer);

  els.clearCartBtn.addEventListener("click", () => {
    state.cart.clear();
    state.orderCode = generateOrderCode();
    renderCatalog(false);
    renderCartIndicators();
    renderDrawer();
    showToast("Pedido vaciado");
  });

  els.cartLines.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-drawer-action]");
    if (!btn) return;
    const line = state.cart.get(btn.dataset.key);
    if (!line) return;
    const action = btn.dataset.drawerAction;
    if (action === "inc") addOrUpdateCart(line.productId, line.variantIndex, 1);
    else if (action === "dec") addOrUpdateCart(line.productId, line.variantIndex, -1);
    else if (action === "remove") addOrUpdateCart(line.productId, line.variantIndex, -line.qty);
  });

  els.deliveryOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-delivery]");
    if (!btn) return;
    state.deliveryId = btn.dataset.delivery;
    els.deliveryError.hidden = true;
    els.addressError.hidden = true;
    renderDrawer();
    const sel = (CONFIG.deliveryOptions || []).find((opt) => opt.id === state.deliveryId);
    if (sel && sel.requiresAddress) els.customerAddress.focus();
  });

  els.customerAddress.addEventListener("input", (e) => {
    state.address = e.target.value;
    if (state.address.trim()) els.addressError.hidden = true;
    updatePreviewAndSubmit();
  });

  els.paymentOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-payment]");
    if (!btn) return;
    state.payment = btn.dataset.payment;
    renderDrawer();
  });

  els.customerName.addEventListener("input", (e) => {
    state.customerName = e.target.value;
    updatePreviewAndSubmit();
  });

  els.sendWhatsappBtn.addEventListener("click", () => {
    if (!state.deliveryId) {
      els.deliveryError.hidden = false;
      return;
    }
    const sel = (CONFIG.deliveryOptions || []).find((opt) => opt.id === state.deliveryId);
    if (sel && sel.requiresAddress && !state.address.trim()) {
      els.addressError.hidden = false;
      els.customerAddress.focus();
      return;
    }

    const message = buildOrderMessage();
    const url = buildWhatsAppUrl(message);
    state.lastSentMessage = message;
    state.lastSentUrl = url;

    window.open(url, "_blank", "noopener");

    els.sentOrderCode.textContent = state.orderCode;
    els.reopenWaLink.href = url;
    els.drawerBodyMain.hidden = true;
    els.drawerSentState.hidden = false;
  });

  els.copyOrderBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(state.lastSentMessage || buildOrderMessage());
      showToast("Pedido copiado");
    } catch (_) {
      showToast("No se pudo copiar");
    }
  });

  els.editOrderBtn.addEventListener("click", () => {
    els.drawerSentState.hidden = true;
    els.drawerBodyMain.hidden = false;
  });

  els.newOrderBtn.addEventListener("click", () => {
    state.cart.clear();
    state.deliveryId = "";
    state.address = "";
    state.orderCode = generateOrderCode();
    renderCatalog(false);
    renderCartIndicators();
    closeDrawer();
    showToast("Listo para otro pedido");
  });

  d.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.productModal.hidden) closeProductModal();
      else if (!els.orderDrawer.hidden) closeDrawer();
    }
  });

  // Render inicial inmediato del catálogo y contadores
  renderCategories();
  renderCatalog(false);
  renderCartIndicators();

  /* =========================================================================
     4. COREOGRAFÍA DE MARCA CON GSAP 3.13.0 (ruva-web-pro §6–§9 y §16–§17)
     ========================================================================= */
  if (!hasGSAP || RM) return;

  function initCardScrollBatch() {
    const cards = $$(".product-card");
    if (!cards.length) return;
    // Las primeras 4 tarjetas (above the fold) permanecen visibles de entrada
    const belowFold = cards.slice(4);
    if (!belowFold.length) return;
    gsap.set(belowFold, { y: M.dist, opacity: 0 });
    ScrollTrigger.batch(belowFold, {
      start: "top 92%",
      once: true,
      onEnter: (batch) => gsap.to(batch, {
        y: 0,
        opacity: 1,
        duration: M.dur,
        ease: M.ease,
        stagger: Math.min(M.stagger, 0.3 / batch.length),
        overwrite: true
      })
    });
  }

  function runBrandSignature() {
    // Firma MASCARDI en la cabecera: bloque de inyección + línea roja estructural
    gsap.set("[data-firma-logo]", { clipPath: "inset(0 100% 0 0)" });
    gsap.set("[data-firma-rule]", { scaleX: 0 });

    gsap.timeline({ defaults: { ease: M.ease } })
      .to("[data-firma-logo]", { clipPath: "inset(0 0% 0 0)", duration: M.dur * 0.95 }, 0)
      .from("[data-firma-text] > *", { y: 12, opacity: 0, duration: M.dur * 0.8, stagger: 0.07 }, 0.14)
      .from("[data-firma-meta]", { opacity: 0, y: 8, duration: M.dur * 0.75 }, 0.2)
      .to("[data-firma-rule]", { scaleX: 1, duration: M.dur * 1.15, ease: M.easeIO }, 0.08);

    // Rima en el footer: la línea estructural roja se traza con el scroll
    const footerRule = $("[data-footer-rule]");
    if (footerRule) {
      gsap.fromTo(footerRule, { scaleX: 0 }, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: ".site-footer", start: "top 95%", end: "top 65%", scrub: true }
      });
    }

    initCardScrollBatch();
    ScrollTrigger.refresh();
  }

  Promise.race([
    d.fonts ? d.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 1000))
  ]).then(() => safe(runBrandSignature));

  window.addEventListener("load", () => { if (hasGSAP) ScrollTrigger.refresh(); });
})();
