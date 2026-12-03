/* ============================================================
   SWAG BİLGİSAYAR — etkileşim katmanı
   ============================================================ */
(function () {
  "use strict";

  var R = document.body.dataset.r || "";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var PRODUCTS = window.PRODUCTS || [];
  var BUILD = window.BUILD || {};
  var byId = {};
  PRODUCTS.forEach(function (p) { byId[p.id] = p; });

  function money(n) { return Number(n).toLocaleString("tr-TR") + " TL"; }
  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function img(p) { return R + (p.img || "img/products/k-rog.jpg"); }

  /* ---------------- toast ---------------- */
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2800);
  }

  /* ---------------- user ---------------- */
  var user = store("swag_user") || null;

  /* ---------------- cart ---------------- */
  var cart = store("swag_cart") || [];

  function cartCount() { return cart.reduce(function (a, i) { return a + i.qty; }, 0); }
  function cartTotal() { return cart.reduce(function (a, i) { return a + i.price * i.qty; }, 0); }

  function saveCart() { store("swag_cart", cart); renderCart(); }

  function addToCart(id, qty, custom) {
    var item;
    if (custom) {
      item = custom;
    } else {
      var p = byId[id];
      if (!p) return;
      item = { id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 };
    }
    var found = null;
    if (item.id) found = cart.filter(function (i) { return i.id === item.id; })[0];
    if (found) found.qty += (qty || 1);
    else { item.qty = qty || 1; cart.push(item); }
    saveCart();
    toast(item.name + " sepete eklendi.");
  }

  function renderCart() {
    var box = $("#cartItems"), total = $("#cartTotal"), count = $("#cartCount");
    if (count) count.textContent = cartCount();
    if (count) { count.classList.add("bump"); setTimeout(function () { count.classList.remove("bump"); }, 350); }
    if (!box) return;
    if (!cart.length) {
      box.innerHTML = '<div class="cart-empty">' + iconCart() + "<b>Sepetin boş</b><p>Beğendiğin bir ürünü sepete ekleyerek başla.</p></div>";
    } else {
      box.innerHTML = cart.map(function (i, idx) {
        return '<div class="cart-item">' +
          '<div class="ci-img"><img src="' + R + (i.img || "img/products/k-rog.jpg") + '" alt=""></div>' +
          '<div class="ci-info"><b>' + esc(i.name) + '</b><small>' + (i.custom ? "Özel yapılandırma" : "Stokta · 48 saat içinde kargo") + '</small>' +
          '<div class="qty"><button data-qty="-1" data-i="' + idx + '" aria-label="Azalt">−</button><span>' + i.qty + '</span><button data-qty="1" data-i="' + idx + '" aria-label="Arttır">+</button></div></div>' +
          '<div class="ci-right"><b>' + money(i.price * i.qty) + '</b><button class="ci-remove" data-remove="' + idx + '" aria-label="Kaldır">' + iconTrash() + '</button></div>' +
          '</div>';
      }).join("");
    }
    if (total) total.textContent = money(cartTotal());
  }

  function iconCart() { return '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 3.5h2.3l2.6 11.6h11.2l2-8.2H6.1"/><circle cx="9.4" cy="19.5" r="1.5"/><circle cx="17.9" cy="19.5" r="1.5"/></svg>'; }
  function iconTrash() { return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l1 13h9l1-13"/></svg>'; }

  /* ---------------- overlay / drawers ---------------- */
  var overlay = $("#overlay");
  var cartDrawer = $("#cartDrawer");
  var openLayers = 0;

  function lockBody() {
    openLayers++;
    document.body.classList.add("no-scroll");
    if (overlay) overlay.classList.add("is-open");
  }
  function unlockBody() {
    openLayers = Math.max(0, openLayers - 1);
    if (!openLayers) {
      document.body.classList.remove("no-scroll");
      if (overlay) overlay.classList.remove("is-open");
    }
  }
  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    lockBody();
  }
  function closeCart() {
    if (!cartDrawer || !cartDrawer.classList.contains("is-open")) return;
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    unlockBody();
  }
  function openModal(id) {
    var m = document.getElementById(id);
    if (!m) return;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    lockBody();
  }
  function closeModal(id) {
    var m = document.getElementById(id);
    if (!m || !m.classList.contains("is-open")) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
    unlockBody();
  }
  function closeAll() {
    closeCart(); closeModal("loginModal"); closeModal("quickModal");
    var nav = $("#mobileNav"); if (nav) nav.classList.remove("is-open");
    var chat = $("#chatPanel"); if (chat) chat.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    openLayers = 0;
  }

  if (overlay) overlay.addEventListener("click", function () {
    var nav = $("#mobileNav");
    if (nav && nav.classList.contains("is-open")) { nav.classList.remove("is-open"); unlockBody(); return; }
    closeAll();
  });

  var cartBtn = $("#cartBtn");
  if (cartBtn) cartBtn.addEventListener("click", openCart);
  var cartClose = $("#cartClose");
  if (cartClose) cartClose.addEventListener("click", closeCart);
  var cartContinue = $("#cartContinue");
  if (cartContinue) cartContinue.addEventListener("click", closeCart);

  if (cartDrawer) cartDrawer.addEventListener("click", function (e) {
    var q = e.target.closest("[data-qty]");
    var r = e.target.closest("[data-remove]");
    if (q) {
      var i = +q.dataset.i, d = +q.dataset.qty;
      cart[i].qty += d;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      saveCart();
    }
    if (r) { cart.splice(+r.dataset.remove, 1); saveCart(); }
  });

  /* ---------------- login ---------------- */
  var loginModal = $("#loginModal");
  function openLogin(msg) {
    var sub = $("#loginSub");
    if (sub) sub.textContent = msg || "Siparişi tamamlamak için giriş yap.";
    openModal("loginModal");
    setTimeout(function () { var e = $("#loginEmail"); if (e) e.focus(); }, 120);
  }
  var loginForm = $("#loginForm");
  if (loginForm) loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var em = $("#loginEmail").value.trim();
    var pw = $("#loginPass").value;
    var err = $("#loginErr");
    if (!/^\S+@\S+\.\S+$/.test(em) || pw.length < 6) {
      err.textContent = "Geçerli bir e-posta ve en az 6 karakterli şifre girin.";
      return;
    }
    err.textContent = "";
    user = { email: em, name: em.split("@")[0] };
    store("swag_user", user);
    updateAccount();
    closeModal("loginModal");
    loginForm.reset();
    toast("Hoş geldin, " + user.name + "!");
    if (pendingCheckout) { pendingCheckout = false; checkout(); }
  });

  var accountBtn = $("#accountBtn");
  var accountTxt = $("#accountTxt");
  var accountPop = null;
  function updateAccount() {
    if (accountTxt) accountTxt.textContent = user ? user.name.slice(0, 10) : "Giriş";
    if (accountBtn) accountBtn.setAttribute("aria-label", user ? "Hesabım: " + user.name : "Giriş yap");
  }
  if (accountBtn) accountBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (!user) { openLogin(); return; }
    if (accountPop) { accountPop.remove(); accountPop = null; return; }
    accountPop = document.createElement("div");
    accountPop.className = "account-pop";
    var favs = store("swag_favs") || [];
    accountPop.innerHTML = '<span class="ap-kicker">HESABIM</span><b>' + esc(user.name) + '</b><small>' + esc(user.email) + '</small>' +
      '<div class="ap-row"><span>Favoriler</span><b>' + favs.length + ' ürün</b></div>' +
      '<div class="ap-row"><span>Sepet</span><b>' + cartCount() + ' ürün</b></div>' +
      '<button id="logoutBtn">Çıkış yap</button>';
    accountBtn.parentNode.appendChild(accountPop);
    $("#logoutBtn").addEventListener("click", function () {
      user = null; store("swag_user", null); updateAccount();
      if (accountPop) { accountPop.remove(); accountPop = null; }
      toast("Çıkış yapıldı.");
    });
  });
  document.addEventListener("click", function () { if (accountPop) { accountPop.remove(); accountPop = null; } });

  var pendingCheckout = false;
  var checkoutBtn = $("#checkoutBtn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", function () {
    if (!cart.length) { toast("Sepetin boş."); return; }
    if (!user) { pendingCheckout = true; openLogin("Siparişi tamamlamak için giriş yap."); return; }
    checkout();
  });
  function checkout() {
    toast("Demo mağaza: ödeme alınmıyor. Sipariş talebin alındı, teşekkürler!");
    cart = []; saveCart();
    closeCart();
  }

  /* ---------------- favorites ---------------- */
  var favs = store("swag_favs") || [];
  function syncFavs() {
    $$("[data-fav]").forEach(function (b) {
      var on = favs.indexOf(+b.dataset.fav) > -1;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* ---------------- quick view ---------------- */
  function openQuick(id) {
    var p = byId[id];
    if (!p) return;
    var box = $("#qvContent");
    var old = p.old ? '<s>' + money(p.old) + '</s>' : "";
    var setup = (p.slot && p.slot !== "monitor") ? '<button class="btn btn-line" data-setup="' + p.id + '">Sisteme ekle</button>' : "";
    box.innerHTML = '<div class="qv">' +
      '<div class="qv-media">' + (p.badge ? '<span class="pbadge">' + esc(p.badge) + '</span>' : '') + '<img src="' + img(p) + '" alt="' + esc(p.name) + '"></div>' +
      '<div class="qv-body"><span class="qv-brand">' + esc(p.brand) + ' · ' + p.typeLabel + '</span><h2>' + esc(p.name) + '</h2>' +
      '<div class="qv-rate"><span class="stars">' + stars(p.rating) + '</span> ' + p.rating + ' <span>(' + p.reviews + ' değerlendirme)</span></div>' +
      '<p class="qv-desc">' + esc(p.desc) + '</p>' +
      '<ul class="qv-specs">' + p.specs.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ul>' +
      '<div class="qv-price"><b>' + money(p.price) + '</b>' + old + '</div>' +
      '<div class="qv-actions"><button class="btn btn-red" data-add="' + p.id + '">Sepete ekle</button>' + setup + '</div>' +
      '<div class="qv-stock"><i></i> Stokta · 48 saat içinde kargo · 2 yıl garanti</div>' +
      '<button class="qv-ask" data-ask="' + esc(p.name) + ' ürününü kimler için önerirsin?">Bu ürünü asistana sor →</button></div></div>';
    openModal("quickModal");
  }
  function stars(r) {
    var n = Math.round(r), s = "";
    for (var i = 0; i < 5; i++) s += '<span class="st' + (i < n ? " on" : "") + '">★</span>';
    return s;
  }

  /* ---------------- global delegated actions ---------------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-add]");
    if (a) { addToCart(+a.dataset.add); return; }
    var q = e.target.closest("[data-quick]");
    if (q) { e.preventDefault(); openQuick(+q.dataset.quick); return; }
    var f = e.target.closest("[data-fav]");
    if (f) {
      var id = +f.dataset.fav, p = byId[id];
      var k = favs.indexOf(id);
      if (k > -1) { favs.splice(k, 1); toast("Favorilerden çıkarıldı."); }
      else { favs.push(id); toast((p ? p.name : "Ürün") + " favorilere eklendi."); }
      store("swag_favs", favs); syncFavs(); return;
    }
    var s = e.target.closest("[data-setup]");
    if (s) {
      var pr = byId[+s.dataset.setup];
      if (pr && pr.slot) {
        var st = store("swag_setup") || {};
        st[pr.slot] = String(pr.id);
        store("swag_setup", st);
        location.href = R + "sistem-topla/index.html?parca=" + pr.slot;
      }
      return;
    }
    var ask = e.target.closest("[data-ask]");
    if (ask) { openChat(ask.dataset.ask); return; }
    var cl = e.target.closest("[data-close]");
    if (cl) { closeModal(cl.dataset.close); return; }
    if (e.target.classList && e.target.classList.contains("modal")) closeAll();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAll();
  });

  /* ---------------- mobile menu ---------------- */
  var menuBtn = $("#menuBtn"), mobileNav = $("#mobileNav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      mobileNav.classList.add("is-open");
      menuBtn.setAttribute("aria-expanded", "true");
      if (overlay) overlay.classList.add("is-open");
      document.body.classList.add("no-scroll");
      openLayers = Math.max(openLayers, 1);
    });
    var mc = $("#menuClose");
    if (mc) mc.addEventListener("click", function () {
      mobileNav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
      if (overlay) overlay.classList.remove("is-open");
      openLayers = 0;
    });
  }

  /* ---------------- filters + sort ---------------- */
  var chips = $("#filterChips");
  var grid = $("#featuredGrid") || $("#pcGrid") || $("#partGrid");
  function applyFilter(key) {
    if (!grid) return;
    var shown = 0;
    $$(".pcard", grid).forEach(function (c) {
      var ok = key === "all" || c.dataset.cat === key || c.dataset.type === key || c.dataset.slot === key;
      c.classList.toggle("is-hidden", !ok);
      if (ok) shown++;
    });
    var empty = $("#emptyState");
    if (empty) empty.hidden = shown !== 0;
    var rc = $("#resultCount");
    if (rc) rc.textContent = shown + " ürün";
  }
  if (chips) chips.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    $$(".chip", chips).forEach(function (x) { x.classList.remove("is-active"); });
    b.classList.add("is-active");
    applyFilter(b.dataset.filter);
  });
  var emptyReset = $("#emptyReset");
  if (emptyReset) emptyReset.addEventListener("click", function () {
    var first = $(".chip", chips); if (first) first.click();
  });

  var sortSel = $("#sortSelect");
  if (sortSel && grid) sortSel.addEventListener("change", function () {
    var v = sortSel.value;
    var cards = $$(".pcard", grid);
    cards.sort(function (a, b) {
      if (v === "asc") return +a.dataset.price - +b.dataset.price;
      if (v === "desc") return +b.dataset.price - +a.dataset.price;
      if (v === "new") return (+b.dataset.new) - (+a.dataset.new) || +a.dataset.id - +b.dataset.id;
      return +a.dataset.id - +b.dataset.id;
    });
    cards.forEach(function (c) { grid.appendChild(c); });
  });

  // parçalar sayfası ?tur= filtresi
  if (grid && grid.id === "partGrid") {
    var tur = new URLSearchParams(location.search).get("tur");
    if (tur) {
      var chip = $('.chip[data-filter="' + tur + '"]', chips);
      if (chip) chip.click();
    }
  }

  // ana sayfa sekmeleri
  var homeTabs = $("#homeTabs");
  if (homeTabs) homeTabs.addEventListener("click", function (e) {
    var t = e.target.closest(".tab");
    if (!t) return;
    $$(".tab", homeTabs).forEach(function (x) { x.classList.remove("is-active"); });
    t.classList.add("is-active");
    $$(".pcard", $("#featuredGrid")).forEach(function (c) {
      c.classList.toggle("is-hidden", t.dataset.filter !== "all" && c.dataset.type !== t.dataset.filter);
    });
  });

  /* ---------------- search ---------------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m]; }); }

  function searchProducts(q) {
    var words = q.toLocaleLowerCase("tr").split(/\s+/).filter(Boolean);
    return PRODUCTS.filter(function (p) {
      var t = (p.name + " " + p.brand + " " + p.typeLabel + " " + p.specs.join(" ") + " " + p.cat).toLocaleLowerCase("tr");
      return words.every(function (w) { return t.indexOf(w) > -1; });
    });
  }

  var searchInput = $("#searchInput"), suggest = $("#suggest");
  if (searchInput && suggest) {
    searchInput.addEventListener("input", function () {
      var q = searchInput.value.trim();
      if (q.length < 2) { suggest.hidden = true; suggest.innerHTML = ""; return; }
      var res = searchProducts(q).slice(0, 6);
      if (!res.length) {
        suggest.innerHTML = '<div class="sg-empty">Sonuç bulunamadı. Asistana sormayı dene.</div>';
      } else {
        suggest.innerHTML = res.map(function (p) {
          return '<a href="#" data-quick="' + p.id + '"><img src="' + img(p) + '" alt=""><span class="sg-info"><b>' + esc(p.name) + '</b><small>' + esc(p.specs[0]) + '</small></span><span class="sg-price">' + money(p.price) + '</span></a>';
        }).join("") + '<a class="sg-all" href="' + R + 'arama/index.html?q=' + encodeURIComponent(q) + '">Tüm sonuçları gör →</a>';
      }
      suggest.hidden = false;
    });
    searchInput.addEventListener("focus", function () { if (searchInput.value.trim().length >= 2) suggest.hidden = false; });
    document.addEventListener("click", function (e) { if (!e.target.closest(".search")) suggest.hidden = true; });
    suggest.addEventListener("click", function (e) {
      if (e.target.closest("[data-quick]")) { suggest.hidden = true; }
    });
  }

  function cardHTML(p) {
    var badge = p.badge ? '<span class="pbadge">' + esc(p.badge) + '</span>' : "";
    var old = p.old ? "<s>" + money(p.old) + "</s>" : "";
    return '<article class="pcard" data-id="' + p.id + '" data-cat="' + p.cat + '" data-type="' + p.type + '" data-slot="' + (p.slot || "") + '" data-price="' + p.price + '">' +
      '<div class="pmedia"><button class="pimg" data-quick="' + p.id + '"><img src="' + img(p) + '" alt="' + esc(p.name) + '" loading="lazy"></button>' + badge +
      '<button class="fav" data-fav="' + p.id + '" aria-label="Favorilere ekle">' + heartSVG() + '</button>' +
      '<button class="pquick" data-quick="' + p.id + '">Hızlı bak →</button></div>' +
      '<div class="pbody"><span class="pbrand">' + esc(p.brand) + ' <i></i> ' + p.typeLabel.toUpperCase() + '</span>' +
      '<h3><button data-quick="' + p.id + '">' + esc(p.name) + '</button></h3>' +
      '<ul class="pspecs">' + p.specs.slice(0, 3).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ul>' +
      '<div class="prate"><span class="stars">' + stars(p.rating) + '</span><span class="prate-n">' + p.rating + ' <em>(' + p.reviews + ')</em></span></div>' +
      '<div class="pfoot"><div class="pprice"><b>' + money(p.price) + '</b>' + old + '</div>' +
      '<button class="padd" data-add="' + p.id + '">' + cartSVG() + '<span>Ekle</span></button></div></div></article>';
  }
  function heartSVG() { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 20.3S4.6 15.9 4.6 10.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.4 3c0 5.3-7.4 9.7-7.4 9.7Z"/></svg>'; }
  function cartSVG() { return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2.5 3.5h2.3l2.6 11.6h11.2l2-8.2H6.1"/><circle cx="9.4" cy="19.5" r="1.5"/><circle cx="17.9" cy="19.5" r="1.5"/></svg>'; }

  var searchGrid = $("#searchGrid");
  if (searchGrid) {
    var q = new URLSearchParams(location.search).get("q") || "";
    var pageInput = $("#searchPageInput");
    if (pageInput) pageInput.value = q;
    var res = q ? searchProducts(q) : PRODUCTS.slice();
    var title = $("#searchTitle"), cnt = $("#searchCount");
    if (title) title.textContent = q ? '“' + q + '” için sonuçlar' : "Tüm ürünler";
    if (cnt) cnt.textContent = res.length + " ürün bulundu";
    searchGrid.innerHTML = res.map(cardHTML).join("");
    var se = $("#searchEmpty");
    if (se) se.hidden = res.length > 0;
    syncFavs();
  }

  /* ---------------- spotlight carousel ---------------- */
  var spots = $$(".spot"), thumbs = $$(".spot-thumb"), prog = $$("#spotProgress i");
  var spotIdx = 0, spotTimer, progTimer;
  function showSpot(i) {
    if (!spots.length) return;
    spotIdx = (i + spots.length) % spots.length;
    spots.forEach(function (s, k) { s.classList.toggle("is-active", k === spotIdx); });
    thumbs.forEach(function (t, k) { t.classList.toggle("is-active", k === spotIdx); });
    prog.forEach(function (p, k) {
      p.classList.remove("is-on");
      void p.offsetWidth;
      if (k === spotIdx) p.classList.add("is-on");
    });
    clearTimeout(spotTimer);
    spotTimer = setTimeout(function () { showSpot(spotIdx + 1); }, 6000);
  }
  if (spots.length) {
    showSpot(0);
    $("#spotNext").addEventListener("click", function () { showSpot(spotIdx + 1); });
    $("#spotPrev").addEventListener("click", function () { showSpot(spotIdx - 1); });
    thumbs.forEach(function (t) { t.addEventListener("click", function () { showSpot(+t.dataset.go); }); });
    var stage = $("#spotStage");
    if (stage) {
      stage.addEventListener("mouseenter", function () { clearTimeout(spotTimer); });
      stage.addEventListener("mouseleave", function () { clearTimeout(spotTimer); spotTimer = setTimeout(function () { showSpot(spotIdx + 1); }, 2500); });
    }
    var sx = null;
    if (stage) {
      stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        if (sx === null) return;
        var dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 50) showSpot(spotIdx + (dx < 0 ? 1 : -1));
        sx = null;
      }, { passive: true });
    }
  }

  /* ---------------- countdown ---------------- */
  var cd = $("#countdown");
  if (cd) {
    var end = new Date();
    end.setDate(end.getDate() + ((7 - end.getDay()) % 7 || 7));
    end.setHours(23, 59, 59, 999);
    function tick() {
      var d = Math.max(0, end - Date.now());
      var days = Math.floor(d / 864e5), h = Math.floor(d % 864e5 / 36e5), m = Math.floor(d % 36e5 / 6e4), s = Math.floor(d % 6e4 / 1e3);
      $("#cdDays").textContent = String(days).padStart(2, "0");
      $("#cdHours").textContent = String(h).padStart(2, "0");
      $("#cdMins").textContent = String(m).padStart(2, "0");
      $("#cdSecs").textContent = String(s).padStart(2, "0");
    }
    tick(); setInterval(tick, 1000);
  }

  /* ---------------- builder ---------------- */
  var slotsBox = $("#builderSlots");
  if (slotsBox) {
    var sel = store("swag_setup") || {};
    var order = ["cpu", "mb", "gpu", "ram", "ssd", "psu", "kasa"];
    var presets = {
      oyun: { cpu: "17", mb: "38", gpu: "20", ram: "26", ssd: "28", psu: "psu750", kasa: "34" },
      ofis: { cpu: "19", mb: "b760", gpu: "igpu", ram: "26", ssd: "29", psu: "psu550", kasa: "35" },
      tasarim: { cpu: "18", mb: "b760", gpu: "24", ram: "ram32", ssd: "28", psu: "psu750", kasa: "33" }
    };

    function itemOf(slot, id) {
      if (!BUILD[slot]) return null;
      return BUILD[slot].items.filter(function (i) { return String(i.id) === String(id); })[0] || null;
    }

    function buildSlots() {
      slotsBox.innerHTML = order.map(function (slot, n) {
        var b = BUILD[slot]; if (!b) return "";
        var cur = itemOf(slot, sel[slot]);
        var opts = '<option value="">Seçiniz</option>' + b.items.map(function (i) {
          return '<option value="' + i.id + '"' + (cur && String(cur.id) === String(i.id) ? " selected" : "") + '>' + esc(i.name) + (i.price ? " — " + money(i.price) : " — dahil") + '</option>';
        }).join("");
        var thumb = cur && cur.img ? '<img src="' + R + cur.img + '" alt="">' : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/></svg>';
        return '<div class="bslot' + (cur ? " is-filled" : "") + '" data-slotbox="' + slot + '">' +
          '<span class="bslot-num">0' + (n + 1) + '</span>' +
          '<div class="bslot-main"><label>' + b.label + '</label><select data-slot="' + slot + '">' + opts + '</select></div>' +
          '<div class="bslot-img">' + thumb + '</div>' +
          '<div class="bslot-price">' + (cur ? money(cur.price) : "—") + (cur ? "<small>seçildi</small>" : "") + '</div>' +
          '</div>';
      }).join("");
      $$("select[data-slot]", slotsBox).forEach(function (s) {
        s.addEventListener("change", function () {
          if (s.value) sel[s.dataset.slot] = s.value; else delete sel[s.dataset.slot];
          store("swag_setup", sel);
          buildSlots(); summary();
        });
      });
    }

    function selectedItems() {
      return order.map(function (slot) {
        var it = itemOf(slot, sel[slot]);
        return it ? { slot: slot, label: BUILD[slot].label, item: it } : null;
      }).filter(Boolean);
    }

    function summary() {
      var list = $("#summaryList"), total = 0;
      var items = selectedItems();
      items.forEach(function (x) { total += x.item.price; });
      if (!items.length) {
        list.innerHTML = '<p class="bsum-empty">Henüz parça seçmedin. Soldan başla veya bir hazır şablon seç.</p>';
      } else {
        list.innerHTML = items.map(function (x) {
          var thumb = x.item.img ? '<img src="' + R + x.item.img + '" alt="">' : '<span class="bsum-ico">' + boltSVG() + '</span>';
          return '<div class="bsum-item">' + thumb + '<div><small>' + x.label + '</small><b>' + esc(x.item.name) + '</b></div><em>' + (x.item.price ? money(x.item.price) : "0 TL") + '</em></div>';
        }).join("");
      }
      $("#summaryTotal").textContent = money(total);
      $("#sumCount").textContent = items.length + " parça";
      $("#compat").innerHTML = compat();
      // preset highlight
      $$(".preset").forEach(function (b) { b.classList.remove("is-active"); });
    }

    function compat() {
      var msgs = [];
      var cpu = itemOf("cpu", sel.cpu), mb = itemOf("mb", sel.mb), gpu = itemOf("gpu", sel.gpu), psu = itemOf("psu", sel.psu);
      if (cpu && mb && cpu.socket && mb.socket && cpu.socket !== mb.socket) msgs.push(["bad", "Uyumsuz soket: işlemci " + cpu.socket + ", anakart " + mb.socket + " soketli."]);
      if (cpu && String(cpu.id) === "19" && gpu && String(gpu.id) === "igpu") msgs.push(["bad", "Core i5-14400F'in dahili grafiği yok. Ayrı bir ekran kartı seç."]);
      if (psu && cpu) {
        var need = Math.round((cpu.power + (gpu ? gpu.power : 0) + 100) * 1.3);
        if (psu.power < need) msgs.push(["bad", "Güç yetersiz olabilir: bu setup için yaklaşık " + need + " W önerilir."]);
      }
      var n = selectedItems().length;
      if (!msgs.length) {
        if (n === 7) msgs.push(["good", "Tüm parçalar seçildi. Uyumluluk sorunu görünmüyor."]);
        else if (n > 0) msgs.push(["good", "Seçimlerin uyumlu görünüyor. " + (7 - n) + " parça eksik."]);
      }
      return msgs.map(function (m) { return '<div class="wn ' + m[0] + '">' + m[1] + "</div>"; }).join("");
    }

    function applyPreset(name) {
      if (name === "clear") sel = {};
      else sel = Object.assign({}, presets[name]);
      store("swag_setup", sel);
      buildSlots(); summary();
      if (name !== "clear") toast("Hazır şablon uygulandı: " + name.charAt(0).toUpperCase() + name.slice(1));
    }

    buildSlots(); summary();

    var parca = new URLSearchParams(location.search).get("parca");
    if (parca) { buildSlots(); summary(); }

    $$(".preset").forEach(function (b) {
      b.addEventListener("click", function () { applyPreset(b.dataset.preset); });
    });
    $("#builderClear").addEventListener("click", function () { applyPreset("clear"); });

    $("#builderAdd").addEventListener("click", function () {
      var items = selectedItems();
      if (!items.length) { toast("Önce en az bir parça seç."); return; }
      var total = items.reduce(function (a, x) { return a + x.item.price; }, 0);
      addToCart(null, 1, { name: "Özel sistem (" + items.length + " parça)", price: total, img: "img/products/k-rog.jpg", custom: true });
      openCart();
    });

    $("#builderAsk").addEventListener("click", function () {
      var items = selectedItems();
      var txt = items.length ? items.map(function (x) { return x.label + ": " + x.item.name; }).join(", ") : "Henüz parça seçmedim";
      openChat("Şu setup'ı uyumluluk, performans ve hangi iş için uygun olduğu açısından değerlendir: " + txt);
    });
  }

  function boltSVG() { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13.5 2.8 5 13.4h5.6l-1.1 7.8 8.5-10.6h-5.6l1.1-7.8Z"/></svg>'; }

  /* ---------------- assistant ---------------- */
  var chatPanel = $("#chatPanel"), chatLog = $("#chatLog"), chatForm = $("#chatForm"), chatInput = $("#chatInput");
  var chatStarted = false;

  function openChat(msg) {
    if (!chatPanel) return;
    chatPanel.classList.add("is-open");
    chatPanel.setAttribute("aria-hidden", "false");
    var fab = $("#chatFab"); if (fab) fab.setAttribute("aria-expanded", "true");
    if (!chatStarted) {
      chatStarted = true;
      var name = user ? user.name : "hoş geldin";
      botSay("Merhaba " + name + "! Ben SWAG Asistan. Sistem önerisi, parça uyumluluğu, kurulum veya sorun giderme konusunda yardımcı olabilirim.\n\nKullanım amacını ve bütçeni yazarsan sana uygun sistemi birlikte seçelim.");
    }
    if (msg) setTimeout(function () { ask(msg); }, 250);
    setTimeout(function () { if (chatInput) chatInput.focus(); }, 300);
  }
  function closeChat() {
    if (!chatPanel) return;
    chatPanel.classList.remove("is-open");
    chatPanel.setAttribute("aria-hidden", "true");
    var fab = $("#chatFab"); if (fab) fab.setAttribute("aria-expanded", "false");
  }
  var fab = $("#chatFab");
  if (fab) fab.addEventListener("click", function () {
    if (chatPanel.classList.contains("is-open")) closeChat(); else openChat();
  });
  var chatClose = $("#chatClose");
  if (chatClose) chatClose.addEventListener("click", closeChat);

  function addMsg(cls, text) {
    var d = document.createElement("div");
    d.className = "msg " + cls;
    d.textContent = text;
    chatLog.appendChild(d);
    chatLog.scrollTop = chatLog.scrollHeight;
    return d;
  }
  function botSay(text, prods) {
    var d = addMsg("bot", text);
    if (prods && prods.length) {
      var box = document.createElement("div");
      box.className = "chat-prods";
      prods.forEach(function (p) {
        var b = document.createElement("button");
        b.className = "chat-prod";
        b.dataset.quick = p.id;
        b.innerHTML = '<img src="' + img(p) + '" alt=""><div><b>' + esc(p.name) + '</b><small>' + money(p.price) + '</small></div><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4.5 12h15M13.5 6l6 6-6 6"/></svg>';
        box.appendChild(b);
      });
      d.appendChild(box);
      chatLog.scrollTop = chatLog.scrollHeight;
    }
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    addMsg("user", q);
    var typing = addMsg("bot typing", "Yazıyor…");
    setTimeout(function () {
      typing.remove();
      var r = respond(q);
      botSay(r.text, r.prods);
    }, 620);
  }
  if (chatForm) chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = chatInput.value; chatInput.value = "";
    ask(v);
  });
  $$("#chatQuick button").forEach(function (b) {
    b.addEventListener("click", function () { ask(b.textContent); });
  });

  function parseBudget(t) {
    var m = t.match(/(\d{1,3})[.\s](\d{3})/);
    if (m) return parseInt(m[1] + m[2], 10);
    m = t.match(/(\d+)\s*bin/);
    if (m) return parseInt(m[1], 10) * 1000;
    m = t.match(/(\d{5,6})/);
    if (m) return parseInt(m[1], 10);
    return 0;
  }
  function pick(list, budget) {
    if (!budget) return list.slice(0, 2);
    var ok = list.filter(function (p) { return p.price <= budget * 1.02; }).sort(function (a, b) { return b.price - a.price; });
    return (ok.length ? ok : list.sort(function (a, b) { return a.price - b.price; })).slice(0, 2);
  }
  function respond(q) {
    var t = q.toLocaleLowerCase("tr");
    var budget = parseBudget(t);
    if (/merhaba|selam|hey/.test(t)) return { text: "Merhaba! Ne için bir bilgisayar arıyorsun: oyun, ofis/okul, tasarım/video? Bütçeni de yazarsan net öneri verebilirim." };
    if (/yavaş|donuyor|kasıyor|performans|fps düş/.test(t)) {
      return { text: "Yavaşlama için şu sırayla ilerle:\n\n1. Görev Yöneticisi'nde CPU/disk kullanan uygulamaları kapat.\n2. Başlangıç programlarını azalt.\n3. SSD doluluk oranını %85'in altında tut.\n4. Sürücüleri ve BIOS'u güncelle.\n5. RAM 8 GB ise 16 GB'a yükseltmeyi düşün.\n\nSorun devam ederse hangi işlem sırasında olduğunu yaz, birlikte bakalım." };
    }
    if (/oyun|gaming|fps/.test(t)) {
      var pcs = PRODUCTS.filter(function (p) { return p.type === "pc" && p.cat === "oyun"; });
      var chosen = pick(pcs, budget);
      var extra = budget ? " " + money(budget) + " bütçen için " : " ";
      return { text: "Oyun için" + extra + "şu sistemlere bakmanı öneririm. 1440p hedefliyorsan RTX 4070, 1080p için RTX 4060 yeterli olur. İstersen bütçene göre parça parça da toplayabiliriz.", prods: chosen };
    }
    if (/tasarım|video|render|kurgu|3b|photoshop|premiere/.test(t)) {
      var ds = PRODUCTS.filter(function (p) { return p.type === "pc" && p.cat === "tasarim"; });
      return { text: "Tasarım ve video için öncelik: güçlü işlemci, 32 GB RAM ve yeterli VRAM. Şu sistemler işini görür:\n\n• Render ağırlıklıysa Ryzen 7 / i7 sınıfı işlemci seç.\n• 4K kurgu için en az 12 GB VRAM öneririm.\n• 1 TB NVMe + yedek HDD iyi bir kombinasyon.", prods: pick(ds, budget) };
    }
    if (/ofis|okul|ders|günlük|ev/.test(t)) {
      var os = PRODUCTS.filter(function (p) { return p.type === "pc" && p.cat === "ofis"; });
      return { text: "Ofis ve okul için sessiz, verimli ve taşınabilir çözümler öne çıkıyor. Günlük işler için 16 GB RAM ve SSD yeterli; ağır iş yapmıyorsan ekran kartına fazla bütçe ayırmana gerek yok.", prods: pick(os, budget) };
    }
    if (/uyum|soket|anakart|parça seç|setup/.test(t)) {
      return { text: "Uyumlulukta üç şeye bak:\n\n1. Soket: AM5 işlemci AM5 anakart ister; Intel 1700 için LGA1700 anakart gerekir.\n2. Güç: işlemci + ekran kartı gücünün yaklaşık 1,3 katı kadar PSU seç (RTX 4070 için 750 W iyi bir tercih).\n3. RAM: DDR5 anakarta DDR5, DDR4 anakarta DDR4 bellek gerekir.\n\nSistem Topla sayfasında seçimlerini yaparsan uyumsuzlukları anında gösteririm." };
    }
    if (/kargo|teslimat|ne zaman/.test(t)) return { text: "Stoktaki ürünlerde 14.00'a kadar verilen siparişler aynı gün kargoya verilir; teslimat genellikle 1–3 iş günü sürer. 1.500 TL üzeri siparişlerde kargo ücretsizdir." };
    if (/garanti|iade|geri/.test(t)) return { text: "Hazır sistemlerde 2 yıl garanti sunuyoruz; bileşenlerde üretici garantisi geçerli (genellikle 2–5 yıl). Ürünü teslim aldıktan sonra 14 gün içinde, orijinal ambalajıyla iade edebilirsin. Detaylar İletişim sayfasındaki SSS bölümünde." };
    if (/montaj|kurulum|windows/.test(t)) return { text: "Montaj, BIOS güncellemesi ve 48 saat stres testi ücretsiz. Windows kurulumu talep üzerine yapılır; lisansı senin sağlaman gerekir. Parçaları bizden alman yeterli." };
    if (/taksit|ödeme|fiyat/.test(t)) return { text: "Tüm banka kartlarına vade farksız 6 ve 12 taksit imkânı var. 25.000 TL üzeri alışverişlerde 18 taksit bankaya göre değişebilir. Fiyatlar KDV dahildir." };
    if (/ssd|depolama|disk/.test(t)) return { text: "Depolamada öncelik NVMe SSD olmalı. 1 TB, oyun ve günlük kullanım için tatlı nokta; video arşivi için 2 TB veya ek HDD düşünebilirsin. Samsung 990 PRO hız, Lexar NQ780 fiyat/performans dengesi sunar.", prods: pick(PRODUCTS.filter(function (p) { return p.slot === "ssd"; }), budget) };
    if (/ram|bellek/.test(t)) return { text: "Günlük kullanım ve oyun için 16 GB yeterli; video kurgu, 3B ve ağır çoklu görev için 32 GB öneririm. DDR5 sisteme DDR4 bellek takılamaz. Hız kadar çift kanal (2×8 veya 2×16) kullanmak da önemli." };
    if (/ekran kartı|gpu|rtx|radeon/.test(t)) return { text: "1080p için RTX 4060, 1440p için RTX 4070, 4K ve ağır render için RTX 4070 Ti SUPER sınıfı uygun. Güç kaynağının yeterliliğini mutlaka kontrol et: RTX 4070 için 750 W öneririm.", prods: pick(PRODUCTS.filter(function (p) { return p.slot === "gpu"; }), budget) };
    if (/işlemci|cpu|ryzen|intel/.test(t)) return { text: "Oyun için yüksek frekanslı 6–8 çekirdek yeterli; render için çok çekirdek öne çıkar. Ryzen 7 7700 dengeli bir seçim, i7-14700K ise ağır üretkenlikte daha güçlü. Soket uyumunu unutma.", prods: pick(PRODUCTS.filter(function (p) { return p.slot === "cpu"; }), budget) };
    if (/indirim|kampanya|fırsat/.test(t)) return { text: "Bu hafta seçili ekran kartları, SSD'ler ve hazır sistemlerde indirim var. Kampanyalar sayfasında tüm fırsatları ve geri sayımı görebilirsin.", prods: PRODUCTS.filter(function (p) { return p.old; }).slice(0, 2) };
    if (/kimsin|asistan|nasıl çalış/.test(t)) return { text: "Ben SWAG Asistan: mağazanın ürün verisiyle çalışan bir demo danışmanım. Sistem önerisi, uyumluluk, kurulum ve sorun giderme konularında yardımcı olurum. Gerçek bir yapay zekâ servisine bağlı değilim; yanıtlar bu site için hazırlanmıştır." };
    return { text: "Bunu birlikte netleştirelim. Kullanım amacın (oyun, ofis, tasarım) ve bütçen nedir? İstersen “40.000 TL oyun” veya “video kurgu 60.000 TL” gibi yazabilirsin; uygun sistemleri listeleyeyim." };
  }

  /* ---------------- contact + newsletter ---------------- */
  var contactForm = $("#contactForm");
  if (contactForm) contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = contactForm;
    var name = f.name.value.trim(), email = f.email.value.trim(), subject = f.subject.value, msg = f.message.value.trim();
    var err = $("#contactErr");
    if (name.length < 2) { err.textContent = "Adını ve soyadını yaz."; return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = "Geçerli bir e-posta adresi gir."; return; }
    if (!subject) { err.textContent = "Bir konu seç."; return; }
    if (msg.length < 10) { err.textContent = "Mesajın en az 10 karakter olmalı."; return; }
    if (!f.kvkk.checked) { err.textContent = "Devam etmek için veri işleme onayını işaretle."; return; }
    err.textContent = "";
    contactForm.hidden = true;
    $("#contactOk").hidden = false;
    toast("Mesajın alındı, teşekkürler!");
  });
  var contactAgain = $("#contactAgain");
  if (contactAgain) contactAgain.addEventListener("click", function () {
    contactForm.reset(); contactForm.hidden = false; $("#contactOk").hidden = true;
  });

  var newsForm = $("#newsForm");
  if (newsForm) newsForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = newsForm.querySelector("input").value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { toast("Geçerli bir e-posta adresi gir."); return; }
    newsForm.reset();
    toast("Bültene kaydoldun. İlk haberi sen alacaksın!");
  });

  /* ---------------- ana sayfa reklam carousel ---------------- */
  var promoCarousel = $("[data-promo-carousel]");
  if (promoCarousel) {
    var promoTrack = $(`[data-promo-track]`, promoCarousel);
    var promoSlides = promoTrack ? $$(".promo", promoTrack) : [];
    var promoDots = $(`[data-promo-dots]`, promoCarousel);
    var promoIndex = 0, promoTimer, promoDragging = false, promoStartX = 0, promoStartScroll = 0;

    function promoSet(index, smooth) {
      if (!promoTrack || !promoSlides.length) return;
      promoIndex = (index + promoSlides.length) % promoSlides.length;
      promoTrack.scrollTo({ left: promoSlides[promoIndex].offsetLeft, behavior: smooth === false ? "auto" : "smooth" });
      $$(".promo-dot", promoCarousel).forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === promoIndex);
        dot.setAttribute("aria-current", i === promoIndex ? "true" : "false");
      });
    }
    function promoAdvance() { promoSet(promoIndex + 1); }
    function promoRestart() {
      clearInterval(promoTimer);
      promoTimer = setInterval(promoAdvance, 5500);
    }
    if (promoDots) {
      promoSlides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button"; dot.className = "promo-dot";
        dot.setAttribute("aria-label", (i + 1) + ". reklama");
        dot.addEventListener("click", function () { promoSet(i); promoRestart(); });
        promoDots.appendChild(dot);
      });
    }
    var promoPrev = $("[data-promo-prev]", promoCarousel), promoNext = $("[data-promo-next]", promoCarousel);
    if (promoPrev) promoPrev.addEventListener("click", function () { promoSet(promoIndex - 1); promoRestart(); });
    if (promoNext) promoNext.addEventListener("click", function () { promoAdvance(); promoRestart(); });
    if (promoTrack) {
      promoTrack.addEventListener("scroll", function () {
        if (promoDragging) return;
        var nearest = 0, distance = Infinity;
        promoSlides.forEach(function (slide, i) {
          var d = Math.abs(promoTrack.scrollLeft - slide.offsetLeft);
          if (d < distance) { distance = d; nearest = i; }
        });
        promoIndex = nearest;
        $$(".promo-dot", promoCarousel).forEach(function (dot, i) { dot.classList.toggle("is-active", i === promoIndex); });
      }, { passive: true });
      promoTrack.addEventListener("mouseenter", function () { clearInterval(promoTimer); });
      promoTrack.addEventListener("mouseleave", promoRestart);
      promoTrack.addEventListener("mousedown", function (e) {
        promoDragging = true; promoStartX = e.pageX; promoStartScroll = promoTrack.scrollLeft;
        promoTrack.classList.add("is-dragging");
      });
      window.addEventListener("mousemove", function (e) {
        if (promoDragging) promoTrack.scrollLeft = promoStartScroll - (e.pageX - promoStartX);
      });
      window.addEventListener("mouseup", function () {
        if (!promoDragging) return;
        promoDragging = false; promoTrack.classList.remove("is-dragging");
        var nearest = 0, distance = Infinity;
        promoSlides.forEach(function (slide, i) {
          var d = Math.abs(promoTrack.scrollLeft - slide.offsetLeft);
          if (d < distance) { distance = d; nearest = i; }
        });
        promoSet(nearest); promoRestart();
      });
    }
    promoSet(0, false); promoRestart();
  }

  /* ---------------- to top ---------------- */
  var toTop = $("#toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("is-show", window.scrollY > 700);
    }, { passive: true });
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------------- init ---------------- */
  renderCart();
  updateAccount();
  syncFavs();
})();
