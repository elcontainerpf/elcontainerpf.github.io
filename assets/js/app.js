/* ==========================================================================
   El Container PF — motor de tienda (carrito, catálogo, WhatsApp, UI)
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.EC_CONFIG || {};
  var WA = (CFG.whatsapp || "56979961544").replace(/[^0-9]/g, "");
  var ENVIO_GRATIS = CFG.envioGratis || 30000;
  var KEY = "ec_carrito_v1";
  var FAV = "ec_favoritos_v1";

  /* ---------------- utilidades ---------------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var SIMBOLO = CFG.simbolo || "$";
  var TASA = CFG.tasaBCV || 36.5;
  var bs = function (n) { return "Bs " + (Math.round((n || 0) * TASA * 100) / 100).toFixed(2).replace(".", ","); };
  var money = function (n) {
    var v = Math.round((n || 0) * 100) / 100;
    if (Math.abs(v - Math.round(v)) < 0.005) return SIMBOLO + Math.round(v);
    return SIMBOLO + v.toFixed(2);
  };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var store = {
    get: function (k, fb) {
      try { return JSON.parse(localStorage.getItem(k)) || fb; } catch (e) { return fb; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------------- iconos ---------------- */
  var ICONS = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1s-.5-.1-.7.2-.8 1-1 1.2-.4.2-.7 0a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2.1c-.2-.3 0-.5.1-.6l.5-.6.3-.5v-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.4 3.4 0 0 0-1.1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.5.9 3.4.8a2.9 2.9 0 0 0 2-1.4 2.4 2.4 0 0 0 .2-1.4z"/><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="13" height="10" rx="1"/><path d="M14 9h4l3 3v4h-7z"/><circle cx="5.5" cy="18.5" r="1.5"/><circle cx="17.5" cy="18.5" r="1.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h8l-1 8 10-12h-8z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.1 0-3.5 0-4.7.1-1.1.1-1.7.2-2.1.3-.5.2-.9.4-1.2.7-.3.3-.6.7-.7 1.2-.1.4-.3 1-.3 2.1-.1 1.2-.1 1.6-.1 4.7s0 3.5.1 4.7c.1 1.1.2 1.7.3 2.1.2.5.4.9.7 1.2.3.3.7.6 1.2.7.4.1 1 .3 2.1.3 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1.1-.1 1.7-.2 2.1-.3.5-.2.9-.4 1.2-.7.3-.3.6-.7.7-1.2.1-.4.3-1 .3-2.1.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1.1-.2-1.7-.3-2.1-.2-.5-.4-.9-.7-1.2-.3-.3-.7-.6-1.2-.7-.4-.1-1-.3-2.1-.3-1.2-.1-1.6-.1-4.7-.1zm0 3.1a5 5 0 1 1 0 9.9 5 5 0 0 1 0-9.9zm0 8.1a3.2 3.2 0 1 0 0-6.3 3.2 3.2 0 0 0 0 6.3zm6.4-8.3a1.2 1.2 0 1 1-2.3 0 1.2 1.2 0 0 1 2.3 0z"/></svg>',
    twitch: '<svg viewBox="0 0 24 24"><path d="M4.3 2 2 6.5v13.4h5.2V22h2.9l2.9-2.9h4.6L21 13.9V2H4.3zm15.2 10.9-2.9 2.9h-4.6l-2.9 2.9v-2.9H5.6V3.6h13.9v9.3zM9.4 6.9v5.9h2.1V6.9H9.4zm6.1 0v5.9h2.1V6.9h-2.1z"/></svg>',
    mercado: '<svg viewBox="0 0 24 24"><path d="M12.1 2.3 3.4 7.2c-.3.2-.5.5-.5.8 0 .2.1.5.2.7l1.6 3.3c.2.4.6.6 1 .6h1.9l-1.3 8.1c-.1.4.2.8.6.8h2.2c.3 0 .5-.2.6-.4l1-3.7c0-.1.1-.2.2-.2h4.1c.3 0 .5-.1.6-.4l1-3.7c.1-.1.1-.2.2-.2h2c.4 0 .7-.3.9-.6l2-4c.1-.2.2-.5.2-.7 0-.3-.2-.6-.5-.8l-8.7-4.9c-.3-.2-.7-.2-1 0zm-.9 2.2 4.4 2.5c.1.1.1.2.1.3l-.1.2-4.4 1.6c-.3.1-.5-.1-.5-.3l-.1-4c0-.2.2-.4.4-.3h.2zm-4 2.4.1 4c0 .2-.2.4-.5.3L2.4 9.6c-.2-.1-.3-.3-.2-.5l.7-1.3c.1-.2.3-.3.5-.3h3.1c.2 0 .4.2.4.4zM6 22l1.2-7.5h1.7l1.2-7.2 5.7 5.2-1 1.2c-.1.1-.2.3-.2.5v7.8H12v-5.1l-1.1 1H9.9l-.5 1.5H6.6c-.4 0-.6-.4-.6-.9z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" width="14" height="14"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>'
  };

  /* ---------------- toast ---------------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<span class="ok">' + ICONS.check + "</span><span>" + esc(msg) + "</span>";
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2800);
  }

  /* ---------------- carrito ---------------- */
  function cart() { return store.get(KEY, []); }
  function saveCart(c) { store.set(KEY, c); renderCart(); }
  function refreshCheckout() {
    var waBtn = $("[data-cart-wa]");
    if (waBtn) waBtn.setAttribute("href", waLink(checkoutMessage()));
  }

  function addToCart(item) {
    var c = cart(), found = null;
    for (var i = 0; i < c.length; i++) {
      if (c[i].slug === item.slug && (c[i].variante || "") === (item.variante || "")) { found = c[i]; break; }
    }
    if (found) found.qty += (item.qty || 1);
    else c.push({ slug: item.slug, nombre: item.nombre, precio: item.precio, img: item.img || "", qty: item.qty || 1, variante: item.variante || "", url: item.url || ("/producto/" + item.slug + "/") });
    saveCart(c);
    toast((item.nombre || "Producto") + " agregado al carrito");
    openCart();
  }

  function cartCount() {
    return cart().reduce(function (a, i) { return a + i.qty; }, 0);
  }
  function cartTotal() {
    return cart().reduce(function (a, i) { return a + i.precio * i.qty; }, 0);
  }

  function estadoSel() {
    var sel = $("[data-cart-estado]");
    return sel && sel.value ? sel.value : "";
  }

  function estadoInfo() {
    var lista = CFG.estados || [];
    for (var i = 0; i < lista.length; i++) if (lista[i].estado === estadoSel()) return lista[i];
    return null;
  }

  function costoEnvio(total) {
    var e = estadoInfo();
    if (!e) return 0;
    if (e.tipo === "delivery" && total >= ENVIO_GRATIS) return 0;
    return e.tarifa || 0;
  }

  function renderCart() {
    var c = cart(), total = cartTotal();
    $$("[data-cart-count]").forEach(function (el) {
      el.textContent = cartCount();
      el.setAttribute("data-empty", cartCount() ? "0" : "1");
    });
    var wrap = $("[data-cart-items]");
    if (!wrap) return;
    if (!c.length) {
      wrap.innerHTML = '<div class="cart-empty">' + ICONS.cart + "<p><strong>Tu carrito está vacío</strong></p><p style='font-size:13px;margin-top:6px'>Agrega productos y te enviamos el pedido por WhatsApp en un clic.</p></div>";
    } else {
      wrap.innerHTML = c.map(function (i, idx) {
        return '<div class="cart-item">' +
          '<img src="' + esc(i.img || "/assets/img/placeholder.svg") + '" alt="' + esc(i.nombre) + '" loading="lazy">' +
          '<div><a class="ci-t" href="' + esc(i.url) + '">' + esc(i.nombre) + "</a>" +
          (i.variante ? '<div class="ci-m">Variante: ' + esc(i.variante) + "</div>" : "") +
          '<div class="ci-b"><div class="mini-qty">' +
          '<button data-qty="-1" data-idx="' + idx + '" aria-label="Quitar uno">−</button>' +
          "<span>" + i.qty + "</span>" +
          '<button data-qty="1" data-idx="' + idx + '" aria-label="Agregar uno">+</button>' +
          "</div>" +
          '<div class="ci-price">' + money(i.precio * i.qty) + "</div></div>" +
          '<div style="grid-column:1/-1;text-align:right"><button class="cart-remove" data-remove="' + idx + '">Quitar</button></div>' +
          "</div></div>";
      }).join("");
    }
    var envio = costoEnvio(total);
    var sub = $("[data-cart-subtotal]");
    if (sub) sub.textContent = money(total);
    var envioEl = $("[data-cart-envio]");
    var ei = estadoInfo();
    if (envioEl) envioEl.textContent = ei ? (envio === 0 ? "Gratis" : money(envio)) : "Por confirmar";
    var totalEl = $("[data-cart-total]");
    if (totalEl) totalEl.textContent = money(total + envio);
    var bsEl = $("[data-cart-bs]");
    if (bsEl) bsEl.textContent = bs(total + envio);
    var bsRow = $("[data-cart-bs-row]");
    if (bsRow) bsRow.style.display = CFG.mostrarBolivares ? "" : "none";
    var shipBox = $("[data-ship-box]");
    if (shipBox) {
      var faltan = ENVIO_GRATIS - total;
      if (ei && ei.tipo !== "delivery") {
        shipBox.innerHTML = "Envío por <strong>" + esc(ei.courier) + "</strong> a " + esc(ei.ciudad) +
          " · " + esc(ei.tiempo) + '<div class="sb-track"><div class="sb-fill" style="width:100%"></div></div>';
      } else {
        var pct = Math.min(100, Math.round((total / ENVIO_GRATIS) * 100));
        shipBox.innerHTML = faltan > 0
          ? 'Te faltan <strong>' + money(faltan) + "</strong> para el envío gratis" +
            '<div class="sb-track"><div class="sb-fill" style="width:' + pct + '%"></div></div>'
          : "<strong>¡Envío gratis conseguido!</strong><div class=\"sb-track\"><div class=\"sb-fill\" style=\"width:100%\"></div></div>";
      }
    }
    var waBtn = $("[data-cart-wa]");
    if (waBtn) waBtn.setAttribute("href", waLink(checkoutMessage()));
  }

  function waLink(text) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  }

  function checkoutMessage() {
    var c = cart(), lines = c.map(function (i) {
      return "• " + i.nombre + (i.variante ? " (" + i.variante + ")" : "") + " x" + i.qty + " — " + money(i.precio * i.qty);
    });
    var total = cartTotal();
    var ei = estadoInfo();
    var envio = costoEnvio(total);
    var zona = ei ? "\nZona de envío: " + ei.estado + " (" + ei.ciudad + ")" +
      "\nTransportista: " + ei.courier + " · tiempo estimado " + ei.tiempo : "\nZona de envío: por confirmar";
    return "Hola! Quiero hacer un pedido en El Container PF 🛒\n\n" +
      lines.join("\n") +
      "\n\nSubtotal: " + money(total) +
      "\nEnvío: " + (ei ? (envio === 0 ? "Gratis" : money(envio)) : "Por confirmar") +
      zona +
      "\nTotal: " + money(total + envio) +
      "\n\n¿Me pueden confirmar disponibilidad, forma de pago y tiempo de entrega?";
  }

  function openCart() {
    var d = $(".cart-drawer"), o = $(".overlay");
    if (d) d.classList.add("open");
    if (o) o.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    var d = $(".cart-drawer"), o = $(".overlay");
    if (d) d.classList.remove("open");
    if (o) o.classList.remove("open");
    document.body.style.overflow = "";
  }

  /* ---------------- catálogo ---------------- */
  var CATALOGO = null;

  function productCard(p) {
    var off = p.precio_ml && p.precio_ml > p.precio ? Math.round((1 - p.precio / p.precio_ml) * 100) : 0;
    var agotado = p.disponible !== "disponible";
    var img = (p.imgs && p.imgs[0]) ? "/assets/img/" + p.imgs[0] : null;
    var fav = (store.get(FAV, []) || []).indexOf(p.slug) > -1;
    return '<article class="card reveal in" data-slug="' + esc(p.slug) + '">' +
      '<div class="card-media"><a href="/producto/' + esc(p.slug) + '/" aria-label="' + esc(p.nombre) + '">' +
      '<img src="' + esc(img || "/assets/img/placeholder.svg") + '" alt="' + esc(p.nombre) + '" loading="lazy" width="400" height="400">' +
      "</a>" +
      (agotado ? '<span class="badge badge-agotado">Agotado</span>'
        : off >= 8 ? '<span class="badge badge-oferta">-' + off + "%</span>"
          : (p.flags || []).indexOf("regalo") > -1 ? '<span class="badge badge-nuevo">Ideal regalo</span>' : "") +
      '<button class="badge-fav' + (fav ? " on" : "") + '" data-fav="' + esc(p.slug) + '" aria-label="Guardar en favoritos">' + ICONS.heart + "</button>" +
      "</div>" +
      '<div class="card-body">' +
      '<span class="card-brand">' + esc(p.marca || "") + "</span>" +
      '<h3 class="card-title"><a href="/producto/' + esc(p.slug) + '/">' + esc(p.nombre) + "</a></h3>" +
      (p.rating ? '<div class="card-rating"><span class="stars">' + ICONS.star + "</span> " + esc(p.rating) +
        (p.opiniones ? " (" + p.opiniones + ")" : "") + "</div>" : "") +
      '<div class="card-price"><b>' + money(p.precio) + "</b>" +
      (p.precio_ml && p.precio_ml > p.precio ? "<s>" + money(p.precio_ml) + "</s>" : "") +
      (off >= 8 ? '<span class="off">-' + off + "%</span>" : "") + "</div>" +
      (agotado
        ? '<div class="card-actions"><a class="btn btn-ghost" href="/producto/' + esc(p.slug) + '/">Avísame cuando vuelva</a></div>'
        : '<div class="card-actions"><button class="btn btn-primary" data-add="' + esc(p.slug) + '">Agregar</button>' +
          '<a class="btn btn-ghost" href="/producto/' + esc(p.slug) + '/" aria-label="Ver detalle">Ver</a></div>') +
      "</div></article>";
  }

  function initCatalog() {
    var grid = $("[data-catalog-grid]");
    if (!grid) return;
    var base = $("[data-catalog-base]");
    var baseSlug = base ? base.getAttribute("data-catalog-base") : "";
    var baseBrand = $("[data-catalog-brand]");

    fetch("/data/catalogo.json")
      .then(function (r) { return r.json(); })
      .then(function (data) {
        CATALOGO = data;
        var items = data.productos.slice();
        if (baseSlug) items = items.filter(function (p) { return p.categoria === baseSlug; });
        if (baseBrand) items = items.filter(function (p) { return p.marca === baseBrand; });

        // catálogos de marca
        if (baseBrand) {
          var m = (data.marcas || []).filter(function (x) { return x.slug === baseBrand; })[0];
          if (m && m.productos) {
            var set = {}; m.productos.forEach(function (s) { set[s] = 1; });
            items = items.filter(function (p) { return set[p.slug]; });
          }
        }

        var state = { q: "", cats: [], marcas: [], min: 0, max: 0, sort: "destacados", page: 1, per: 24 };

        var contCats = $("[data-filter-cats]");
        var contMarcas = $("[data-filter-marcas]");

        function buildFilters() {
          if (contCats) {
            var cnt = {};
            items.forEach(function (p) { cnt[p.categoria] = (cnt[p.categoria] || 0) + 1; });
            contCats.innerHTML = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (k) {
              return '<label class="chk"><input type="checkbox" data-cat="' + esc(k) + '"><span>' + esc(k) + '</span><span class="fcount">' + cnt[k] + "</span></label>";
            }).join("");
          }
          if (contMarcas) {
            var cnt2 = {};
            items.forEach(function (p) { if (p.marca) cnt2[p.marca] = (cnt2[p.marca] || 0) + 1; });
            contMarcas.innerHTML = Object.keys(cnt2).sort().map(function (k) {
              return '<label class="chk"><input type="checkbox" data-marca="' + esc(k) + '"><span>' + esc(k) + '</span><span class="fcount">' + cnt2[k] + "</span></label>";
            }).join("");
          }
        }

        function apply() {
          var res = items.slice();
          if (state.q) {
            var q = state.q.toLowerCase();
            res = res.filter(function (p) {
              return (p.nombre + " " + p.marca + " " + p.categoria + " " + (p.descripcion || "")).toLowerCase().indexOf(q) > -1;
            });
          }
          if (state.cats.length) res = res.filter(function (p) { return state.cats.indexOf(p.categoria) > -1; });
          if (state.marcas.length) res = res.filter(function (p) { return state.marcas.indexOf(p.marca) > -1; });
          if (state.min) res = res.filter(function (p) { return p.precio >= state.min; });
          if (state.max) res = res.filter(function (p) { return p.precio <= state.max; });
          if (state.disponible) res = res.filter(function (p) { return p.disponible === "disponible"; });

          if (state.sort === "precio-asc") res.sort(function (a, b) { return a.precio - b.precio; });
          else if (state.sort === "precio-desc") res.sort(function (a, b) { return b.precio - a.precio; });
          else if (state.sort === "descuento") {
            res.sort(function (a, b) {
              var da = a.precio_ml ? 1 - a.precio / a.precio_ml : 0, db = b.precio_ml ? 1 - b.precio / b.precio_ml : 0;
              return db - da;
            });
          } else if (state.sort === "valorados") {
            res.sort(function (a, b) { return (b.opiniones || 0) - (a.opiniones || 0); });
          } else {
            res.sort(function (a, b) {
              var sa = (b.precio_ml ? 1 - b.precio / b.precio_ml : 0), sb = (a.precio_ml ? 1 - a.precio / a.precio_ml : 0);
              if (sa !== sb) return sa - sb;
              return (b.opiniones || 0) - (a.opiniones || 0);
            });
          }
          return res;
        }

        function render() {
          var res = apply();
          var pages = Math.max(1, Math.ceil(res.length / state.per));
          if (state.page > pages) state.page = pages;
          var slice = res.slice((state.page - 1) * state.per, state.page * state.per);
          grid.innerHTML = slice.length
            ? slice.map(productCard).join("")
            : '<div class="empty-state" style="grid-column:1/-1"><h3>No encontramos productos</h3><p>Prueba con otros filtros o escríbenos por WhatsApp y lo buscamos por ti.</p></div>';
          var cnt = $("[data-catalog-count]");
          if (cnt) cnt.textContent = res.length + (res.length === 1 ? " producto" : " productos");
          var pag = $("[data-pagination]");
          if (pag) {
            var h = "";
            for (var i = 1; i <= pages; i++) {
              if (pages > 7 && Math.abs(i - state.page) > 2 && i !== 1 && i !== pages) {
                if (Math.abs(i - state.page) === 3) h += '<button disabled>…</button>';
                continue;
              }
              h += '<button class="' + (i === state.page ? "active" : "") + '" data-page="' + i + '">' + i + "</button>";
            }
            pag.innerHTML = h;
          }
          var chips = $("[data-active-chips]");
          if (chips) {
            var list = [];
            state.cats.forEach(function (c) { list.push(["cat", c]); });
            state.marcas.forEach(function (c) { list.push(["marca", c]); });
            if (state.q) list.push(["q", state.q]);
            if (state.min || state.max) list.push(["precio", (state.min || 0) + "-" + (state.max || 0)]);
            chips.innerHTML = list.map(function (l) {
              return '<span class="chip">' + esc(l[1]) + '<button data-clear="' + esc(l[0]) + '" aria-label="Quitar filtro">×</button></span>';
            }).join("");
          }
          var waCta = $("[data-catalog-wa]");
          if (waCta) waCta.setAttribute("href", waLink("Hola! Busco estos productos en El Container PF: " + res.slice(0, 8).map(function (p) { return p.nombre; }).join(", ") + ". ¿Tienen stock?"));
        }

        buildFilters();

        document.addEventListener("change", function (e) {
          var t = e.target;
          if (t.matches("[data-cat]")) {
            var v = t.getAttribute("data-cat");
            var i = state.cats.indexOf(v);
            if (t.checked && i === -1) state.cats.push(v);
            if (!t.checked && i > -1) state.cats.splice(i, 1);
            state.page = 1; render();
          } else if (t.matches("[data-marca]")) {
            var v2 = t.getAttribute("data-marca");
            var i2 = state.marcas.indexOf(v2);
            if (t.checked && i2 === -1) state.marcas.push(v2);
            if (!t.checked && i2 > -1) state.marcas.splice(i2, 1);
            state.page = 1; render();
          } else if (t.matches("[data-sort]")) {
            state.sort = t.value; render();
          } else if (t.matches("[data-stock]")) {
            state.disponible = t.checked; state.page = 1; render();
          } else if (t.matches("[data-price-min]")) {
            state.min = parseInt(t.value || 0, 10); state.page = 1; render();
          } else if (t.matches("[data-price-max]")) {
            state.max = parseInt(t.value || 0, 10); state.page = 1; render();
          }
        });

        var searchTimer;
        document.addEventListener("input", function (e) {
          if (e.target.matches("[data-search]")) {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(function () {
              state.q = e.target.value.trim(); state.page = 1; render();
            }, 220);
          }
        });

        document.addEventListener("click", function (e) {
          var pg = e.target.closest("[data-page]");
          if (pg) { state.page = parseInt(pg.getAttribute("data-page"), 10); render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
          var cl = e.target.closest("[data-clear]");
          if (cl) {
            var k = cl.getAttribute("data-clear");
            if (k === "cat") { state.cats = []; $$("[data-cat]").forEach(function (i) { i.checked = false; }); }
            if (k === "marca") { state.marcas = []; $$("[data-marca]").forEach(function (i) { i.checked = false; }); }
            if (k === "q") { state.q = ""; $$("[data-search]").forEach(function (i) { i.value = ""; }); }
            if (k === "precio") { state.min = 0; state.max = 0; $$("[data-price-min],[data-price-max]").forEach(function (i) { i.value = ""; }); }
            render(); return;
          }
          var add = e.target.closest("[data-add]");
          if (add) {
            var slug = add.getAttribute("data-add");
            var p = items.filter(function (x) { return x.slug === slug; })[0];
            if (p) addToCart({ slug: p.slug, nombre: p.nombre, precio: p.precio, img: (p.imgs && p.imgs[0]) ? "/assets/img/" + p.imgs[0] : null, url: "/producto/" + p.slug + "/" });
          }
        });

        render();
      })
      .catch(function () {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>No pudimos cargar el catálogo</h3><p>Recarga la página o escríbenos por WhatsApp para que te ayudemos.</p></div>';
      });
  }

  /* ---------------- favoritos ---------------- */
  function initFavoritos() {
    var cont = $("[data-favoritos]");
    if (!cont) return;
    fetch("/data/catalogo.json").then(function (r) { return r.json(); }).then(function (data) {
      var favs = store.get(FAV, []) || [];
      var items = data.productos.filter(function (p) { return favs.indexOf(p.slug) > -1; });
      if (!items.length) {
        cont.innerHTML = '<div class="empty-state"><h3>Todavía no has guardado productos</h3>' +
          "<p>Toca el corazón de cualquier producto para guardarlo aquí y volver a verlo cuando quieras.</p>" +
          '<a class="btn btn-primary mt-2" href="/productos/">Ver catálogo</a></div>';
        return;
      }
      cont.innerHTML = '<div class="product-grid">' + items.map(productCard).join("") + "</div>";
    }).catch(function () {
      cont.innerHTML = '<div class="empty-state"><h3>No pudimos cargar tus guardados</h3></div>';
    });
  }

  /* ---------------- ficha de producto ---------------- */
  function initProduct() {
    var root = $("[data-product]");
    if (!root) return;
    var data;
    try { data = JSON.parse(root.getAttribute("data-product")); } catch (e) { return; }

    // galería
    var thumbs = $$(".thumb");
    var main = $("[data-gallery-main]");
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () {
        thumbs.forEach(function (x) { x.classList.remove("active"); });
        t.classList.add("active");
        if (main) { main.src = t.getAttribute("data-src"); main.alt = t.getAttribute("data-alt") || ""; }
      });
    });

    // cantidad
    var qtyInput = $("[data-qty-input]");
    $$("[data-qty-step]").forEach(function (b) {
      b.addEventListener("click", function () {
        var d = parseInt(b.getAttribute("data-qty-step"), 10);
        var v = parseInt(qtyInput.value || 1, 10) + d;
        qtyInput.value = Math.max(1, Math.min(99, v));
      });
    });

    // agregar
    var addBtn = $("[data-add-product]");
    function doAdd() {
      var variante = "";
      var checked = $("[data-variant]:checked");
      if (checked) variante = checked.getAttribute("data-variant");
      addToCart({
        slug: data.slug, nombre: data.nombre, precio: data.precio, img: data.imagen,
        variante: variante, url: "/producto/" + data.slug + "/", qty: parseInt(qtyInput ? qtyInput.value : 1, 10) || 1
      });
    }
    if (addBtn) addBtn.addEventListener("click", doAdd);
    $$("[data-add-and-wa]").forEach(function (b) {
      b.addEventListener("click", function () {
        var variante = "";
        var checked = $("[data-variant]:checked");
        if (checked) variante = checked.getAttribute("data-variant");
        var qty = parseInt(qtyInput ? qtyInput.value : 1, 10) || 1;
        var msg = "Hola! Quiero ordenar " + data.nombre + (variante ? " (" + variante + ")" : "") + " x" + qty +
          " por " + money(data.precio * qty) + "\n\n" + (data.url || "");
        window.open(waLink(msg), "_blank");
      });
    });

    // compartir
    var shareUrl = encodeURIComponent(location.href);
    var shareTxt = encodeURIComponent(data.nombre + " | El Container PF");
    var waShare = $("[data-share-wa]");
    if (waShare) waShare.setAttribute("href", "https://wa.me/?text=" + shareTxt + "%20" + shareUrl);
    var fbShare = $("[data-share-fb]");
    if (fbShare) fbShare.setAttribute("href", "https://www.facebook.com/sharer/sharer.php?u=" + shareUrl);
    var copy = $("[data-share-copy]");
    if (copy) copy.addEventListener("click", function () {
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { toast("Enlace copiado"); });
      else toast("Copia el enlace desde la barra del navegador");
    });

    // vistos recientemente
    try {
      var vistos = store.get("ec_vistos_v1", []) || [];
      vistos = vistos.filter(function (v) { return v.slug !== data.slug; });
      vistos.unshift({ slug: data.slug, nombre: data.nombre, precio: data.precio, img: data.imagen });
      store.set("ec_vistos_v1", vistos.slice(0, 8));
    } catch (e) {}
    var contVistos = $("[data-vistos]");
    if (contVistos) {
      var lista = (store.get("ec_vistos_v1", []) || []).filter(function (v) { return v.slug !== data.slug; }).slice(0, 6);
      if (lista.length) {
        contVistos.innerHTML = '<div class="section-head"><div><span class="eyebrow">Tu historial</span>' +
          "<h2>Vistos recientemente</h2></div></div>" +
          '<div class="product-grid">' + lista.map(function (v) {
            return '<article class="card reveal in"><div class="card-media">' +
              '<a href="/producto/' + esc(v.slug) + '/"><img src="' + esc(v.img || "/assets/img/placeholder.svg") + '" alt="' + esc(v.nombre) + '" loading="lazy" width="300" height="300"></a></div>' +
              '<div class="card-body"><h3 class="card-title"><a href="/producto/' + esc(v.slug) + '/">' + esc(v.nombre) + "</a></h3>" +
              '<div class="card-price"><b>' + money(v.precio) + "</b></div>" +
              '<div class="card-actions"><a class="btn btn-ghost" href="/producto/' + esc(v.slug) + '/">Ver</a></div></div></article>';
          }).join("") + "</div>";
      }
    }

    // favorito
    var fav = $("[data-fav-page]");
    if (fav) {
      var list = store.get(FAV, []) || [];
      var on = list.indexOf(data.slug) > -1;
      if (on) fav.classList.add("on");
      fav.addEventListener("click", function () {
        var l = store.get(FAV, []) || [];
        var i = l.indexOf(data.slug);
        if (i > -1) l.splice(i, 1); else l.push(data.slug);
        store.set(FAV, l);
        fav.classList.toggle("on");
        toast(i > -1 ? "Quitado de favoritos" : "Guardado en favoritos");
      });
    }
  }

  /* ---------------- formularios (newsletter, mayorista, contacto) ---------------- */
  function initForms() {
    $$("form[data-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var tipo = form.getAttribute("data-form");
        var data = {};
        new FormData(form).forEach(function (v, k) { data[k] = v; });
        var msg = "";
        if (tipo === "newsletter") {
          msg = "Hola! Quiero recibir ofertas y novedades de El Container PF.\nCorreo: " + (data.email || "");
        } else if (tipo === "mayorista") {
          msg = "Hola! Necesito una cotización por mayor / empresas.\n\n" +
            "Nombre: " + (data.nombre || "") + "\n" +
            "Empresa: " + (data.empresa || "") + "\n" +
            "Correo: " + (data.email || "") + "\n" +
            "Teléfono: " + (data.telefono || "") + "\n" +
            "Productos estimados: " + (data.productos || "") + "\n" +
            "Cantidad: " + (data.cantidad || "") + "\n" +
            "Comentario: " + (data.comentario || "");
        } else if (tipo === "contacto") {
          msg = "Hola! Escribo desde la web de El Container PF.\n\n" +
            "Nombre: " + (data.nombre || "") + "\n" +
            "Correo: " + (data.email || "") + "\n" +
            "Mensaje: " + (data.mensaje || "");
        }
        window.open(waLink(msg), "_blank");
        toast("Abriendo WhatsApp con tu solicitud…");
      });
    });
  }

  /* ---------------- UI general ---------------- */
  function initUI() {
    var drawer = $(".cart-drawer"), overlay = $(".overlay");
    $$("[data-open-cart]").forEach(function (b) { b.addEventListener("click", openCart); });
    $$("[data-close-cart]").forEach(function (b) { b.addEventListener("click", closeCart); });
    if (overlay) overlay.addEventListener("click", closeCart);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeCart(); var mn = $(".mobile-nav"); if (mn) mn.classList.remove("open"); }
    });

    // carrito: cantidades y eliminación
    document.addEventListener("click", function (e) {
      var q = e.target.closest("[data-qty]");
      if (q) {
        var idx = parseInt(q.getAttribute("data-idx"), 10);
        var d = parseInt(q.getAttribute("data-qty"), 10);
        var c = cart();
        if (c[idx]) {
          c[idx].qty += d;
          if (c[idx].qty <= 0) c.splice(idx, 1);
          saveCart(c);
        }
        return;
      }
      var rm = e.target.closest("[data-remove]");
      if (rm) {
        var i2 = parseInt(rm.getAttribute("data-remove"), 10);
        var c2 = cart();
        c2.splice(i2, 1);
        saveCart(c2);
        return;
      }
      var f = e.target.closest("[data-fav]");
      if (f) {
        var slug = f.getAttribute("data-fav");
        var l = store.get(FAV, []) || [];
        var k = l.indexOf(slug);
        if (k > -1) l.splice(k, 1); else l.push(slug);
        store.set(FAV, l);
        f.classList.toggle("on");
        toast(k > -1 ? "Quitado de favoritos" : "Guardado en favoritos");
      }
    });

    // búsqueda
    var sp = $(".search-panel");
    $$("[data-toggle-search]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        if (sp) { sp.classList.toggle("open"); if (sp.classList.contains("open")) { var i = $("input", sp); if (i) i.focus(); } }
      });
    });
    if (sp) {
      sp.addEventListener("click", function (e) { e.stopPropagation(); });
      document.addEventListener("click", function () { sp.classList.remove("open"); });
    }

    // menú móvil
    var mn = $(".mobile-nav");
    $$("[data-open-menu]").forEach(function (b) {
      b.addEventListener("click", function () { if (mn) { mn.classList.add("open"); document.body.style.overflow = "hidden"; } });
    });
    $$("[data-close-menu]").forEach(function (b) {
      b.addEventListener("click", function () { if (mn) { mn.classList.remove("open"); document.body.style.overflow = ""; } });
    });

    // formularios de búsqueda del header
    $$("form[data-search-form]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = $("input", f).value.trim();
        location.href = "/productos/?q=" + encodeURIComponent(q);
      });
    });

    // filtros plegables en pantallas pequeñas
    var filters = $(".filters");
    var fToggle = $("[data-toggle-filters]");
    if (filters && fToggle) {
      var mq = window.matchMedia("(max-width:900px)");
      var sync = function () { if (mq.matches) filters.classList.add("collapsed"); else filters.classList.remove("collapsed"); };
      sync();
      mq.addEventListener ? mq.addEventListener("change", sync) : mq.addListener(sync);
      fToggle.addEventListener("click", function () {
        filters.classList.toggle("collapsed");
        fToggle.textContent = filters.classList.contains("collapsed") ? "Mostrar filtros" : "Ocultar filtros";
      });
    }

    function copiarConArea(txt) {
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast("Resumen copiado al portapapeles"); }
      catch (err) { toast("Copia el resumen desde el chat de WhatsApp"); }
      document.body.removeChild(ta);
    }

    // copiar resumen del pedido
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-copy-order]");
      if (!b) return;
      var txt = checkoutMessage();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          toast("Resumen copiado al portapapeles");
        }).catch(function () { copiarConArea(txt); });
      } else { copiarConArea(txt); }
    });

    // zona de envío: recalcula el total del carrito en cualquier página
    document.addEventListener("change", function (e) {
      if (e.target.matches("[data-cart-estado]")) renderCart();
    });

    // reveal
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.08 });
      $$(".reveal").forEach(function (el) { io.observe(el); });
    } else {
      $$(".reveal").forEach(function (el) { el.classList.add("in"); });
    }

    // año en el pie
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

    // header con sombra al hacer scroll
    var header = $(".site-header");
    window.addEventListener("scroll", function () {
      if (header) header.classList.toggle("scrolled", window.scrollY > 10);
    }, { passive: true });
  }


  /* ---------------- comparativa de productos ---------------- */
  function initComparativa() {
    var selA = $("[data-cmp-select='a']"), selB = $("[data-cmp-select='b']");
    if (!selA || !selB) return;
    fetch("/data/catalogo.json").then(function (r) { return r.json(); }).then(function (d) {
      var byslug = {};
      (d.productos || []).forEach(function (p) { byslug[p.slug] = p; });
      function pinta() {
        [[selA, "a"], [selB, "b"]].forEach(function (par) {
          var sel = par[0], key = par[1], p = byslug[sel.value];
          var head = $("[data-cmp-head='" + key + "']");
          if (head) head.textContent = p ? p.nombre : "—";
          var map = {};
          ((p && p.specs) || []).forEach(function (s) { map[s[0]] = s[1]; });
          $$("[data-cmp='" + key + "']").forEach(function (td) {
            var th = td.parentNode.querySelector("th");
            var label = th ? th.textContent.trim() : "";
            td.textContent = map[label] || "—";
          });
        });
      }
      selA.addEventListener("change", pinta);
      selB.addEventListener("change", pinta);
      if (selB.options.length > 2) selB.selectedIndex = 2;
      pinta();
    }).catch(function () { /* sin datos: la tabla queda con guiones */ });
  }


  /* ---------------- selector de aceite ---------------- */
  function initSelector() {
    var root = $("[data-selector]");
    var res = $("[data-sel-result]");
    if (!root || !res) return;

    var FAMILIA = {
      gasolina: { api: "SN o SP", familia: "motor", filtro: "Filtro de aceite de cartucho o roscado. Antes de pedirlo mide el diámetro exterior, la altura y, si es roscado, el diámetro y el paso de la rosca." },
      diesel_liviano: { api: "CF/CL o SN", familia: "motor", filtro: "Filtro de aceite de cartucho. Mide diámetro exterior y altura del filtro viejo." },
      diesel_pesado: { api: "CF-4 / CL-4", familia: "motor", filtro: "Filtro de aceite blindado para motor diésel. Mide diámetro exterior, altura y rosca." },
      moto: { api: "TC (2 tiempos) o SL (4 tiempos)", familia: "moto", filtro: "Filtro de aceite de moto: mide diámetro exterior y altura." },
      maquinaria: { api: "CF / CL", familia: "hidraulico", filtro: "Filtro de aire y de aceite de la placa del equipo: anota el código antes de pedir." }
    };
    // por familia y cilindrada: [grado moderno, grado para clima cálido / alto kilometraje]
    var VISC = {
      motor: { c1: ["10W-30", "20W-50"], c2: ["15W-40", "20W-50"], c3: ["15W-40", "5W-30"], c4: ["5W-30", "10W-40"], c5: ["5W-30", "5W-40"] },
      moto: { m1: ["10W-30"], m2: ["10W-40", "20W-50"] },
      hidraulico: { q1: ["15W-40", "20W-50"], q2: ["15W-40"], q3: ["20W-50"] }
    };
    var INTERVALO = { "Mineral multigrado": [5000, 6], "Semisintético multigrado": [7500, 6], "Sintético": [10000, 12] };

    var catalogo = null;
    fetch("/data/catalogo.json").then(function (r) { return r.json(); }).then(function (d) { catalogo = d; })
      .catch(function () { catalogo = null; });

    function pinta() {
      var motor = $("[data-sel='motor']").value;
      var cc = $("[data-sel='cc']").value;
      var uso = $("[data-sel='uso']").value;
      var estado = $("[data-sel='estado']").value;
      var f = FAMILIA[motor];
      var grados = VISC[f.familia][cc] || ["15W-40"];
      var visc = grados[0];
      var tipo = "Semisintético multigrado";
      var notas = [];

      if (uso === "poco" && estado !== "nuevo") tipo = "Mineral multigrado";
      if (estado === "nuevo" && f.familia === "motor" && (cc === "c3" || cc === "c4" || cc === "c5")) tipo = "Sintético";
      if (estado === "alto") { if (grados.length > 1) visc = grados[1]; notas.push("Con alto kilometraje conviene subir un grado de viscosidad: el motor ya tiene holgura y el aceite más grueso mantiene la película de aceite."); }
      if (motor === "moto") { tipo = "Aceite de motor 4 tiempos"; notas.push("Para motos de 2 tiempos el producto es distinto: mineral pre-diluido 50:1. Escríbenos el modelo y te decimos cuál es."); }
      if (motor === "maquinaria") { tipo = "Aceite de motor y transmisión (multigrado)"; }

      var iv = INTERVALO[tipo] || [7500, 6];
      var km = iv[0], meses = iv[1];
      if (uso === "mucho") { km = Math.round(km * 0.7); notas.push("Con uso intensivo (taxi, flotas o carretera continua) acortamos el intervalo: el aceite envejece por temperatura, no solo por kilómetros."); }
      if (uso === "poco") { notas.push("Si das pocos kilómetros, manda el tiempo: el aceite se degrada por el tiempo aunque el carro no se mueva."); }
      if (estado === "alto") { km = Math.round(km * 0.8); notas.push("En motor con desgaste se recommends revisar el consumo de aceite entre cambios: si baja más de lo normal, puede haber Ringlado."); }

      res.hidden = false;
      $("[data-sel='viscosidad']").textContent = visc;
      $("[data-sel='api']").textContent = f.api;
      $("[data-sel='tipo']").textContent = tipo;
      $("[data-sel='intervalo']").textContent = km.toLocaleString("es-VE") + " km o " + meses + " meses";
      $("[data-sel-headline]").textContent = visc + " · " + tipo;

      var notasHTML = "<p><b>Además:</b> filtro — " + f.filtro + "</p>";
      if (notas.length) notasHTML += "<ul>" + notas.map(function (n) { return "<li>" + n + "</li>"; }).join("") + "</ul>";
      $("[data-sel-notes]").innerHTML = notasHTML;

      var cont = $("[data-sel-products]");
      if (!catalogo) { cont.innerHTML = ""; return; }
      var prods = (catalogo.productos || []).filter(function (p) {
        var n = (p.nombre + " " + p.categoria).toLowerCase();
        if (f.familia === "hidraulico") return /maquinaria|tractor|hidráulic/.test(n);
        if (f.familia === "moto") return /moto|cadena|2 tiempos/.test(n);
        return /aceite/.test(n) && n.indexOf(visc.toLowerCase()) >= 0;
      }).slice(0, 4);
      cont.innerHTML = prods.length
        ? "<h3 style='font-size:18px;margin:0 0 12px'>Referencias que encajan</h3><div class='sel-prod-grid'>" +
          prods.map(function (p) {
            return "<a class='sel-prod' href='/producto/" + p.slug + "/'><b>" + p.nombre + "</b>" +
              "<span>" + p.categoria + " · Código " + (p.sku || "") + "</span></a>";
          }).join("") + "</div>"
        : "<p class='ref-note'>No encontramos una referencia exacta con ese grado en el catálogo actual. Escríbenos y lo buscamos para ti.</p>";
    }
    $("[data-sel-run]").addEventListener("click", function () {
      pinta();
      res.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    ["motor", "cc", "uso", "estado"].forEach(function (k) {
      var el = $("[data-sel='" + k + "']");
      if (el) el.addEventListener("change", pinta);
    });
    pinta();
  }

  /* ---------------- ficha técnica imprimible ---------------- */
  function initPrintSheet() {
    var b = $("[data-print-sheet]");
    if (!b) return;
    b.addEventListener("click", function () {
      document.body.classList.add("print-sheet");
      window.print();
    });
    window.addEventListener("afterprint", function () {
      document.body.classList.remove("print-sheet");
    });
  }

  /* ---------------- arranque ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    renderCart();
    initUI();
    initForms();
    initProduct();
    initCatalog();
    initFavoritos();
    initComparativa();
    initSelector();
    initPrintSheet();
    // el botón de checkout se construye en vivo
    var waBtn = $("[data-cart-wa]");
    if (waBtn) waBtn.setAttribute("href", waLink(checkoutMessage()));
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-cart-wa]")) {
        var a = e.target.closest("[data-cart-wa]");
        if (!cart().length) { e.preventDefault(); toast("Agrega productos al carrito primero"); }
      }
    });
  });

  window.EC = { addToCart: addToCart, toast: toast, money: money, waLink: waLink, ICONS: ICONS };
})();
