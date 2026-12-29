/* Business data stays empty until confirmed by the restaurant. */
const RESTAURANT = {
  whatsapp: "",
  phone: "",
  products: []
};

const translations = {
  ar: {
    announcement: "نكهة تجمعنا في قلب بشار", city: "بشار، الجزائر", navHome: "الرئيسية", navMenu: "قائمة الطعام", navStory: "قصتنا", navGallery: "معرض الصور", navContact: "اتصل بنا", cart: "السلة", orderNow: "اطلب الآن",
    heroEyebrow: "من قلب بشار، بكل حب", heroTitle: "البهجة<br>في <em>كل لقمة.</em>", heroDescription: "مرحباً بكم في بيتزيريا البهجة. اكتشفوا أجواءنا ونكهاتنا، واجعلوا لحظاتكم ألذّ في قلب بشار.", discoverMenu: "اكتشف قائمة الطعام", findUs: "اعثر علينا", reviewCount: "من مراجعتين على Google", illustrativePhoto: "صورة توضيحية", scroll: "اكتشف المزيد",
    menuEyebrow: "اختيارات البهجة", menuTitle: "قائمة <em>الطعام</em>", menuIntro: "نحضّر قائمتنا بكل عناية. المنتجات والأسعار ستظهر هنا فور تأكيدها من المطعم.", allItems: "كل الأصناف", pizza: "بيتزا", burgers: "برغر", meals: "وجبات", drinks: "مشروبات", desserts: "حلويات", searchPlaceholder: "ابحث في القائمة...", menuEmptyTitle: "قائمتنا قيد التحضير", menuEmptyText: "نضيف الأصناف والأسعار بعد تأكيدها من فريق البهجة. تابعونا قريباً!", noResults: "لا توجد أصناف تطابق بحثك.",
    storyCaption: "الطعم يبدأ من التفاصيل", storyEyebrow: "حكاية بطعم البهجة", storyTitle: "مكان يجمعنا<br>حول <em>الطعم الحلو.</em>", storyDescription: "في بيتزيريا البهجة، نؤمن أن أجمل اللحظات تبدأ بمشاركة وجبة طيبة. نرحب بكم في بشار لتستمتعوا بأجواء المطعم وتتعرفوا على قائمتنا.", valueOneTitle: "اختيارات متنوعة", valueOneText: "اكتشفوا ما يناسب ذوقكم في قائمة البهجة.", valueTwoTitle: "أجواء ترحب بالجميع", valueTwoText: "مكان لطيف للقاء الأهل والأصدقاء.", valueThreeTitle: "لحظات تبقى", valueThreeText: "تجربة طعام بسيطة، دافئة ومليئة بالبهجة.", visitUs: "زورونا في بشار",
    galleryEyebrow: "لمحات من عالمنا", galleryTitle: "أجواء من <em>البهجة</em>", galleryIntro: "مساحة للنكهات واللحظات الجميلة. هذه الصور توضيحية إلى أن تتوفر صور المطعم.",
    reviewEyebrow: "كلام يفرحنا", reviewTitle: "تقييمكم <em>يسعدنا.</em>", readReviews: "شاهد التقييمات على Google", reviewDisclaimer: "التقييم وعدد المراجعات كما وردا في المعلومات المقدمة.",
    contactEyebrow: "نحن بانتظاركم", contactTitle: "تعالوا <em>للبهجة.</em>", contactDescription: "زورونا في بشار، أو افتحوا موقعنا على الخريطة للوصول إلينا بسهولة.", addressLabel: "العنوان", hoursLabel: "ساعات العمل", hoursPending: "سيتم الإعلان عنها قريباً", directions: "الاتجاهات على الخريطة", contactNote: "الهاتف والواتساب وساعات العمل ستُضاف بعد تأكيدها.",
    footerTagline: "البهجة في كل لقمة 🍕", backToTop: "العودة للأعلى ↑", yourOrder: "طلبكم", cartEmpty: "سلتكم فارغة حالياً.", browseMenu: "تصفح القائمة", orderNotes: "ملاحظات على الطلب", notesPlaceholder: "أي تفاصيل إضافية؟", total: "المجموع", sendWhatsApp: "إرسال عبر واتساب", checkoutPending: "الطلب عبر واتساب سيتاح بعد تأكيد رقم المطعم وإضافة القائمة.",
    addToCart: "أضف للسلة", remove: "حذف", itemAdded: "أُضيف إلى السلة", currency: "دج", quantity: "الكمية"
  },
  fr: {
    announcement: "Un goût qui nous rassemble au cœur de Béchar", city: "Béchar, Algérie", navHome: "Accueil", navMenu: "La carte", navStory: "Notre histoire", navGallery: "Galerie", navContact: "Contact", cart: "Panier", orderNow: "Commander",
    heroEyebrow: "Au cœur de Béchar, avec amour", heroTitle: "La joie<br>à <em>chaque bouchée.</em>", heroDescription: "Bienvenue chez Pizzeria El Bahja. Découvrez notre univers et savourez de beaux moments au cœur de Béchar.", discoverMenu: "Découvrir la carte", findUs: "Nous trouver", reviewCount: "D'après 2 avis Google", illustrativePhoto: "Photo d’illustration", scroll: "Découvrir",
    menuEyebrow: "Les choix El Bahja", menuTitle: "Notre <em>carte</em>", menuIntro: "Notre carte est en préparation. Les produits et les prix seront affichés dès leur confirmation par le restaurant.", allItems: "Tout", pizza: "Pizzas", burgers: "Burgers", meals: "Repas", drinks: "Boissons", desserts: "Desserts", searchPlaceholder: "Rechercher dans la carte...", menuEmptyTitle: "La carte arrive bientôt", menuEmptyText: "Les plats et les prix seront ajoutés après confirmation par l’équipe El Bahja. À très bientôt !", noResults: "Aucun plat ne correspond à votre recherche.",
    storyCaption: "Le goût est dans les détails", storyEyebrow: "Une histoire pleine de joie", storyTitle: "Un lieu pour se retrouver<br>autour du <em>bon goût.</em>", storyDescription: "Chez Pizzeria El Bahja, nous croyons que les plus beaux moments commencent autour d’un bon repas. Nous vous accueillons à Béchar pour profiter de notre ambiance et découvrir notre carte.", valueOneTitle: "Des choix variés", valueOneText: "Trouvez ce qui vous fait envie sur notre carte.", valueTwoTitle: "Un accueil chaleureux", valueTwoText: "Un endroit agréable pour se retrouver.", valueThreeTitle: "Des moments à partager", valueThreeText: "Une expérience simple, chaleureuse et joyeuse.", visitUs: "Rendez-nous visite à Béchar",
    galleryEyebrow: "Un aperçu de notre univers", galleryTitle: "Un air de <em>Bahja</em>", galleryIntro: "Un espace dédié aux saveurs et aux beaux moments. Ces photos sont illustratives, en attendant les photos du restaurant.",
    reviewEyebrow: "Vos mots nous touchent", reviewTitle: "Votre avis nous <em>réjouit.</em>", readReviews: "Voir les avis sur Google", reviewDisclaimer: "Note et nombre d’avis selon les informations communiquées.",
    contactEyebrow: "Nous vous attendons", contactTitle: "Venez partager <em>la joie.</em>", contactDescription: "Rendez-nous visite à Béchar ou ouvrez notre emplacement sur la carte pour nous trouver facilement.", addressLabel: "Adresse", hoursLabel: "Horaires", hoursPending: "À confirmer prochainement", directions: "Itinéraire sur la carte", contactNote: "Téléphone, WhatsApp et horaires seront ajoutés après confirmation.",
    footerTagline: "La joie à chaque bouchée 🍕", backToTop: "Retour en haut ↑", yourOrder: "Votre commande", cartEmpty: "Votre panier est vide pour le moment.", browseMenu: "Voir la carte", orderNotes: "Notes de commande", notesPlaceholder: "Une précision à ajouter ?", total: "Total", sendWhatsApp: "Envoyer par WhatsApp", checkoutPending: "La commande WhatsApp sera activée après confirmation du numéro et ajout de la carte.",
    addToCart: "Ajouter au panier", remove: "Supprimer", itemAdded: "Ajouté au panier", currency: "DA", quantity: "Quantité"
  }
};

let currentLanguage = "ar";
let activeCategory = "all";
let searchTerm = "";
let cart = [];
let lightboxIndex = 0;
const productGrid = document.querySelector(".product-grid");
const cartDrawer = document.querySelector(".cart-drawer");
const cartOverlay = document.querySelector(".cart-overlay");

function t(key) {
  return translations[currentLanguage][key] || key;
}

function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = t(element.dataset.i18n);
    if (value.includes("<")) element.innerHTML = value;
    else element.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll(".language-switch").forEach((button) => {
    button.innerHTML = language === "ar" ? "FR <span>/</span> AR" : "AR <span>/</span> FR";
    button.setAttribute("aria-label", language === "ar" ? "Passer en français" : "Switch to Arabic");
  });
  document.querySelector(".menu-toggle").setAttribute("aria-label", language === "ar" ? "فتح قائمة التنقل" : "Open navigation");
  document.querySelector(".cart-drawer").setAttribute("aria-label", t("yourOrder"));
  document.querySelector(".cart-drawer").setAttribute("dir", language === "ar" ? "rtl" : "ltr");
  document.querySelector(".order-notes textarea").setAttribute("aria-label", t("orderNotes"));
  document.querySelector(".menu-search input").setAttribute("aria-label", t("searchPlaceholder"));
  renderProducts();
  renderCart();
}

function filteredProducts() {
  return RESTAURANT.products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const name = product.name[currentLanguage] || product.name.ar || product.name.fr || "";
    const description = product.description && (product.description[currentLanguage] || product.description.ar || product.description.fr) || "";
    const matchesSearch = `${name} ${description}`.toLocaleLowerCase().includes(searchTerm.toLocaleLowerCase());
    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const products = filteredProducts();
  const empty = document.querySelector(".menu-empty");
  const noResults = document.querySelector(".menu-no-results");
  empty.hidden = RESTAURANT.products.length > 0;
  noResults.hidden = products.length > 0 || RESTAURANT.products.length === 0;
  productGrid.innerHTML = products.map((product) => {
    const name = product.name[currentLanguage] || product.name.ar || product.name.fr;
    const description = product.description && (product.description[currentLanguage] || product.description.ar || product.description.fr) || "";
    return `<article class="product-card">
      <div class="product-image">${product.image ? `<img src="${escapeHtml(product.image)}" alt="" loading="lazy">` : '<span aria-hidden="true">✳</span>'}</div>
      <div class="product-info"><div class="product-title"><h3>${escapeHtml(name)}</h3><strong>${formatPrice(product.priceDzd)} <small>${t("currency")}</small></strong></div>
      <p>${escapeHtml(description)}</p><button class="add-product" type="button" data-product-id="${escapeHtml(product.id)}">＋ ${t("addToCart")}</button></div>
    </article>`;
  }).join("");
  productGrid.querySelectorAll(".add-product").forEach((button) => {
    button.addEventListener("click", () => addToCart(button.dataset.productId));
  });
}

function formatPrice(price) {
  return new Intl.NumberFormat(currentLanguage === "ar" ? "ar-DZ" : "fr-DZ", { maximumFractionDigits: 0 }).format(price);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function addToCart(productId) {
  const product = RESTAURANT.products.find((item) => item.id === productId);
  if (!product) return;
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  renderCart();
  openCart();
}

function changeQuantity(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== productId);
  renderCart();
}

function renderCart() {
  const container = document.querySelector(".cart-items");
  const emptyState = document.querySelector(".cart-empty");
  const items = cart.map((entry) => {
    const product = RESTAURANT.products.find((item) => item.id === entry.id);
    if (!product) return "";
    const name = product.name[currentLanguage] || product.name.ar || product.name.fr;
    return `<article class="cart-item"><div><strong>${escapeHtml(name)}</strong><small>${formatPrice(product.priceDzd)} ${t("currency")}</small></div>
      <div class="quantity-control"><button type="button" data-change="-1" data-id="${escapeHtml(entry.id)}" aria-label="−">−</button><span>${entry.quantity}</span><button type="button" data-change="1" data-id="${escapeHtml(entry.id)}" aria-label="+">+</button></div></article>`;
  }).join("");
  container.innerHTML = items;
  const isEmpty = cart.length === 0;
  emptyState.hidden = !isEmpty;
  container.hidden = isEmpty;
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = String(cart.reduce((sum, item) => sum + item.quantity, 0));
  });
  const total = cart.reduce((sum, entry) => {
    const product = RESTAURANT.products.find((item) => item.id === entry.id);
    return sum + (product ? product.priceDzd * entry.quantity : 0);
  }, 0);
  document.querySelector(".cart-total-value").textContent = formatPrice(total);
  const canCheckout = cart.length > 0 && /^\d{8,15}$/.test(RESTAURANT.whatsapp);
  document.querySelector(".checkout-button").disabled = !canCheckout;
  document.querySelector(".checkout-note").hidden = canCheckout;
  container.querySelectorAll("[data-change]").forEach((button) => {
    button.addEventListener("click", () => changeQuantity(button.dataset.id, Number(button.dataset.change)));
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
  document.body.classList.add("no-scroll");
  document.querySelector(".cart-close").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
  document.body.classList.remove("no-scroll");
}

document.querySelectorAll(".language-switch").forEach((button) => {
  button.addEventListener("click", () => setLanguage(currentLanguage === "ar" ? "fr" : "ar"));
});

document.querySelectorAll(".cart-button").forEach((button) => button.addEventListener("click", openCart));
document.querySelector(".cart-close").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.querySelector(".cart-browse").addEventListener("click", () => {
  closeCart();
  document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
});
document.querySelector(".checkout-button").addEventListener("click", () => {
  if (!cart.length || !/^\d{8,15}$/.test(RESTAURANT.whatsapp)) return;
  const lines = cart.map((entry) => {
    const product = RESTAURANT.products.find((item) => item.id === entry.id);
    return `${product.name[currentLanguage] || product.name.ar || product.name.fr} × ${entry.quantity}`;
  });
  const notes = document.querySelector(".order-notes textarea").value.trim();
  if (notes) lines.push(`${t("orderNotes")}: ${notes}`);
  window.open(`https://wa.me/${RESTAURANT.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
});

document.querySelectorAll(".category-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".category-chip").forEach((chip) => chip.classList.toggle("selected", chip === button));
    renderProducts();
  });
});
document.querySelector(".menu-search input").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim();
  renderProducts();
});

const menuToggle = document.querySelector(".menu-toggle");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  document.querySelector(".primary-nav").classList.toggle("nav-open", !expanded);
});
document.querySelectorAll(".primary-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".primary-nav").classList.remove("nav-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const galleryButtons = [...document.querySelectorAll(".gallery-tile")];
const lightbox = document.querySelector(".lightbox");
function showLightbox(index) {
  lightboxIndex = (index + galleryButtons.length) % galleryButtons.length;
  const button = galleryButtons[lightboxIndex];
  const image = lightbox.querySelector("img");
  image.src = button.dataset.image;
  image.alt = button.dataset.alt;
  lightbox.hidden = false;
  document.body.classList.add("no-scroll");
  lightbox.querySelector(".lightbox-close").focus();
}
function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove("no-scroll");
}
galleryButtons.forEach((button, index) => button.addEventListener("click", () => showLightbox(index)));
lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showLightbox(lightboxIndex - 1));
lightbox.querySelector(".lightbox-next").addEventListener("click", () => showLightbox(lightboxIndex + 1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    if (!lightbox.hidden) closeLightbox();
  }
});

function observeSectionTransitions() {
  if (!("IntersectionObserver" in window)) return;

  const sections = [
    document.querySelector("#gallery"),
    document.querySelector(".review-section"),
    document.querySelector("#contact")
  ].filter(Boolean);
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -36px 0px" });

  sections.forEach((section) => {
    section.classList.add("scroll-reveal");
    observer.observe(section);
  });
}

observeSectionTransitions();
document.getElementById("current-year").textContent = String(new Date().getFullYear());
setLanguage("ar");
