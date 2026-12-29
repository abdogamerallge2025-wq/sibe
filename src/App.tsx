import { useEffect, useMemo, useRef, useState } from 'react';
import { OrderPage, type ConfiguredOrderPayload } from './components/OrderPage.tsx';
import { OrdersDashboard } from './components/OrdersDashboard.tsx';
import {
  CATEGORY_KEYS,
  GALLERY_PHOTOS,
  HERO_IMAGE,
  NAV_SECTIONS,
  RESTAURANT,
  STORY_IMAGE,
  formatPrice,
  sanitizeImageUrl,
  translations,
  type Category,
  type Language,
  type Product,
  type TranslationKey,
} from './data/restaurant.ts';
import {
  ORDER_CONSTRAINTS,
  createRealOrder,
  normalizePhone,
  normalizeText,
  validateOrderFields,
  type FulfillmentType,
} from './lib/orders.ts';

interface CartItem {
  lineKey: string;
  id: string;
  quantity: number;
  unitPrice: number;
  sizeLabel?: string;
  extraLabels?: string[];
  note?: string;
}

type RouteState =
  | { view: 'home' }
  | { view: 'order'; productId: string }
  | { view: 'orders' };

function parseLocationPath(pathname: string): RouteState {
  if (pathname === '/orders' || pathname.startsWith('/orders/')) {
    return { view: 'orders' };
  }
  const orderMatch = pathname.match(/^\/order\/([^/]+)\/?$/);
  if (orderMatch) {
    return { view: 'order', productId: decodeURIComponent(orderMatch[1]) };
  }
  return { view: 'home' };
}

const CART_STORAGE_KEY = 'el_bahja_cart_v2';
const NOTES_STORAGE_KEY = 'el_bahja_notes_v1';
const LANG_STORAGE_KEY = 'el_bahja_lang_v1';

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as CartItem).lineKey === 'string' &&
        typeof (entry as CartItem).id === 'string' &&
        typeof (entry as CartItem).quantity === 'number' &&
        typeof (entry as CartItem).unitPrice === 'number' &&
        (entry as CartItem).quantity > 0
    );
  } catch {
    return [];
  }
}

function readStoredString(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function BrandLogo() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <path
          d="M8 11.5 40 7 28 40 8 11.5Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="m8 11.5 32-4.5M18 14l14 3M22 23l10 3M17 16l2.2 2.2M27 29l2.2 2.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="23" cy="15" r="1.7" fill="currentColor" />
        <circle cx="29" cy="25" r="1.7" fill="currentColor" />
      </svg>
    </span>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = readStoredString(LANG_STORAGE_KEY);
    return saved === 'fr' ? 'fr' : 'ar';
  });
  const [route, setRoute] = useState<RouteState>(() => parseLocationPath(window.location.pathname));
  const [activeCategory, setActiveCategory] = useState<Category>('pizza');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [notes, setNotes] = useState(() => readStoredString(NOTES_STORAGE_KEY));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [revealedSections, setRevealedSections] = useState<Record<string, boolean>>({});

  /* Inline cart real checkout state */
  const [cartShowCheckout, setCartShowCheckout] = useState(false);
  const [cartName, setCartName] = useState('');
  const [cartPhone, setCartPhone] = useState('');
  const [cartFulfillment, setCartFulfillment] = useState<FulfillmentType>('delivery');
  const [cartAddress, setCartAddress] = useState('');
  const [cartError, setCartError] = useState<string | null>(null);
  const [cartTouched, setCartTouched] = useState<{
    name?: boolean;
    phone?: boolean;
    address?: boolean;
  }>({});
  const [cartSubmitting, setCartSubmitting] = useState(false);
  const [cartOrderRef, setCartOrderRef] = useState<string | null>(null);

  const cartFieldErrors = useMemo(
    () =>
      validateOrderFields({
        customerName: cartName,
        customerPhone: cartPhone,
        fulfillment: cartFulfillment,
        address: cartAddress,
      }),
    [cartAddress, cartFulfillment, cartName, cartPhone]
  );

  const cartCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const galleryRef = useRef<HTMLElement | null>(null);
  const reviewRef = useRef<HTMLElement | null>(null);
  const contactRef = useRef<HTMLElement | null>(null);

  const hasProducts = RESTAURANT.products.length > 0;
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const t = (key: TranslationKey): string => translations[language][key];

  const selectedProduct = useMemo(() => {
    if (route.view !== 'order') return null;
    return RESTAURANT.products.find((p) => p.id === route.productId) ?? null;
  }, [route]);

  /* Sync browser back/forward history */
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseLocationPath(window.location.pathname));
      setIsMobileNavOpen(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateRoute = (path: string, nextRoute: RouteState, scrollToHash?: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(nextRoute);
    setIsMobileNavOpen(false);
    if (scrollToHash) {
      window.setTimeout(() => {
        document.getElementById(scrollToHash)?.scrollIntoView({ behavior: 'smooth' });
      }, 45);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /* Persist language and sync HTML metadata (lang, dir, title, meta tags) */
  useEffect(() => {
    const copy = translations[language];
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = copy.pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', copy.metaDescription);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', copy.ogTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', copy.metaDescription);

    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      /* Ignore storage quota/privacy errors */
    }
  }, [language]);

  /* Persist cart and order notes safely in localStorage */
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* Ignore storage errors */
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, notes);
    } catch {
      /* Ignore storage errors */
    }
  }, [notes]);

  /* Prevent body scroll when cart or lightbox is open */
  useEffect(() => {
    const shouldLock = isCartOpen || lightboxIndex !== null;
    document.body.classList.toggle('no-scroll', shouldLock);
    return () => {
      document.body.classList.remove('no-scroll');
    };
  }, [isCartOpen, lightboxIndex]);

  /* Back-to-top visibility + active nav section tracking on scroll */
  useEffect(() => {
    const sectionIds = NAV_SECTIONS.map((s) => s.id);

    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 360);
      if (route.view !== 'home') return;

      const probe = window.scrollY + 140;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probe) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [route.view]);

  /* Safe scroll-reveal with low threshold so tall mobile sections never stay hidden */
  useEffect(() => {
    if (route.view !== 'home') return;

    const entries: Array<{ key: string; el: HTMLElement | null }> = [
      { key: 'gallery', el: galleryRef.current },
      { key: 'review', el: reviewRef.current },
      { key: 'contact', el: contactRef.current },
    ];

    if (!('IntersectionObserver' in window)) {
      setRevealedSections({ gallery: true, review: true, contact: true });
      return;
    }

    const observer = new IntersectionObserver(
      (observed) => {
        observed.forEach((item) => {
          const id = (item.target as HTMLElement).dataset.revealId;
          if (!id) return;
          if (item.isIntersecting || item.boundingClientRect.top < window.innerHeight) {
            setRevealedSections((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            observer.unobserve(item.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );

    entries.forEach(({ key, el }) => {
      if (!el) return;
      el.dataset.revealId = key;
      if (el.getBoundingClientRect().top < window.innerHeight) {
        setRevealedSections((prev) => ({ ...prev, [key]: true }));
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [route.view]);

  /* Keyboard handling */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (lightboxIndex !== null) {
          closeLightbox();
        } else if (isCartOpen) {
          closeCart();
        } else if (isMobileNavOpen) {
          setIsMobileNavOpen(false);
        }
      } else if (
        lightboxIndex !== null &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      ) {
        const isRtl = language === 'ar';
        const step = event.key === 'ArrowRight' ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + step + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        );
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, isMobileNavOpen, lightboxIndex, language]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const openOrderPage = (product: Product) => {
    setActiveSection('menu');
    navigateRoute(`/order/${encodeURIComponent(product.id)}`, {
      view: 'order',
      productId: product.id,
    });
  };

  const openOrdersPage = () => {
    navigateRoute('/orders', { view: 'orders' });
  };

  const openCart = (trigger?: HTMLElement | null) => {
    if (trigger) lastTriggerRef.current = trigger;
    setIsMobileNavOpen(false);
    setCartOrderRef(null);
    setCartError(null);
    setIsCartOpen(true);
    window.setTimeout(() => cartCloseRef.current?.focus(), 0);
  };

  const closeCart = () => {
    setIsCartOpen(false);
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    window.setTimeout(() => trigger?.focus(), 0);
  };

  const openLightbox = (index: number, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    setLightboxIndex(index);
    window.setTimeout(() => lightboxCloseRef.current?.focus(), 0);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    window.setTimeout(() => trigger?.focus(), 0);
  };

  const navigateToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    setIsMobileNavOpen(false);
    if (route.view !== 'home') {
      navigateRoute('/', { view: 'home' }, sectionId);
    }
  };

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    return RESTAURANT.products.filter((product) => {
      const matchesCategory = product.category === activeCategory;
      const name = product.name[language] || product.name.ar || product.name.fr || '';
      const desc =
        (product.description &&
          (product.description[language] || product.description.ar || product.description.fr)) ||
        '';
      const matchesSearch = !query || `${name} ${desc}`.toLocaleLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, language, searchTerm]);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3500);
  };

  const addConfiguredOrderToCart = (payload: ConfiguredOrderPayload) => {
    const extrasKey = [...payload.extraIds].sort().join(',');
    const lineKey = `${payload.product.id}|${payload.sizeId ?? 'default'}|${extrasKey}|${payload.note}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.lineKey === lineKey);
      if (existing) {
        return prev.map((item) =>
          item.lineKey === lineKey
            ? { ...item, quantity: item.quantity + payload.quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          lineKey,
          id: payload.product.id,
          quantity: payload.quantity,
          unitPrice: payload.unitPrice,
          sizeLabel: payload.sizeLabel,
          extraLabels: payload.extraLabels,
          note: payload.note || undefined,
        },
      ];
    });

    const name = payload.product.name[language] || payload.product.name.ar;
    showToast(`${name} — ${t('itemAdded')}`);
  };

  const changeQuantity = (lineKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.lineKey === lineKey ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const removeFromCart = (lineKey: string) => {
    setCart((prev) => prev.filter((entry) => entry.lineKey !== lineKey));
  };

  const cartDetails = useMemo(() => {
    return cart
      .map((entry) => {
        const product = RESTAURANT.products.find((item) => item.id === entry.id);
        if (!product) return null;
        return { product, entry };
      })
      .filter(
        (
          item
        ): item is { product: (typeof RESTAURANT.products)[number]; entry: CartItem } =>
          item !== null
      );
  }, [cart]);

  const cartCount = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.entry.quantity, 0),
    [cartDetails]
  );

  const cartTotal = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.entry.unitPrice * item.entry.quantity, 0),
    [cartDetails]
  );

  const handleCartRealCheckout = async (event: React.FormEvent) => {
    event.preventDefault();
    if (cartDetails.length === 0) return;
    setCartError(null);
    setCartTouched({ name: true, phone: true, address: true });

    if (cartFieldErrors.name || cartFieldErrors.phone || cartFieldErrors.address) {
      return;
    }

    const trimmedName = normalizeText(cartName);
    const cleanedPhone = normalizePhone(cartPhone);
    const trimmedAddress = cartFulfillment === 'delivery' ? normalizeText(cartAddress) : '';

    setCartSubmitting(true);
    try {
      const saved = await createRealOrder({
        customerName: trimmedName,
        customerPhone: cleanedPhone,
        fulfillment: cartFulfillment,
        address: cartFulfillment === 'delivery' ? trimmedAddress : '',
        notes: notes.trim(),
        items: cartDetails.map(({ product, entry }) => ({
          productId: product.id,
          name: product.name[language] || product.name.ar || product.name.fr,
          sizeLabel: entry.sizeLabel,
          extraLabels: entry.extraLabels,
          unitPriceDzd: entry.unitPrice,
          quantity: entry.quantity,
          note: entry.note,
        })),
        totalDzd: cartTotal,
        language,
      });

      setCartOrderRef(saved.orderCode);
      setCart([]);
      setCartShowCheckout(false);
    } catch {
      setCartError(t('errSaveOrder'));
    } finally {
      setCartSubmitting(false);
    }
  };

  const toggleLanguage = () => setLanguage((prev) => (prev === 'ar' ? 'fr' : 'ar'));
  const activePhoto = lightboxIndex !== null ? GALLERY_PHOTOS[lightboxIndex] : null;

  return (
    <>
      <div className="announcement">
        <span className="announcement-dot" aria-hidden="true" />
        <span>{t('announcement')}</span>
        <span className="announcement-place">{t('city')}</span>
      </div>

      <header className="site-header" id="top">
        <a
          className="brand"
          href="/"
          aria-label="Pizzeria El Bahja"
          onClick={(e) => {
            e.preventDefault();
            navigateRoute('/', { view: 'home' }, 'home');
          }}
        >
          <BrandLogo />
          <span className="brand-copy" dir="ltr">
            <strong>EL BAHJA</strong>
            <small>PIZZERIA · BÉCHAR</small>
          </span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={t('openNavAria')}
          aria-expanded={isMobileNavOpen}
          aria-controls="primary-nav"
          onClick={() => setIsMobileNavOpen((prev) => !prev)}
        >
          <span />
          <span />
        </button>

        <nav
          className={`primary-nav${isMobileNavOpen ? ' nav-open' : ''}`}
          id="primary-nav"
          aria-label={t('mainNavAria')}
        >
          {NAV_SECTIONS.map((section) => (
            <a
              key={section.id}
              className={`nav-link${
                route.view === 'home' && activeSection === section.id ? ' active' : ''
              }`}
              href={`#${section.id}`}
              onClick={(e) => {
                if (route.view !== 'home') {
                  e.preventDefault();
                }
                navigateToSection(section.id);
              }}
            >
              {t(section.key)}
            </a>
          ))}
          <a
            className={`nav-link${route.view === 'orders' ? ' active' : ''}`}
            href="/orders"
            onClick={(e) => {
              e.preventDefault();
              openOrdersPage();
            }}
          >
            {t('navOrders')}
          </a>
          <div className="mobile-actions">
            <button
              className="language-switch"
              type="button"
              aria-label={t('switchLangAria')}
              onClick={toggleLanguage}
            >
              {language === 'ar' ? (
                <>
                  FR <span>/</span> AR
                </>
              ) : (
                <>
                  AR <span>/</span> FR
                </>
              )}
            </button>
            <button
              className="cart-button mobile-cart"
              type="button"
              aria-label={t('openCartAria')}
              onClick={(e) => openCart(e.currentTarget)}
            >
              <span>{t('cart')}</span>
              <span className="cart-count">{cartCount}</span>
            </button>
          </div>
        </nav>

        <div className="header-actions">
          <button
            className="language-switch"
            type="button"
            aria-label={t('switchLangAria')}
            onClick={toggleLanguage}
          >
            {language === 'ar' ? (
              <>
                FR <span>/</span> AR
              </>
            ) : (
              <>
                AR <span>/</span> FR
              </>
            )}
          </button>
          <button
            className="cart-button"
            type="button"
            aria-label={t('openCartAria')}
            onClick={(e) => openCart(e.currentTarget)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.4L21 8H6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9.5" cy="19.5" r="1.2" fill="currentColor" />
              <circle cx="18" cy="19.5" r="1.2" fill="currentColor" />
            </svg>
            <span>{t('cart')}</span>
            <span className="cart-count">{cartCount}</span>
          </button>
          <a
            className="button button-red header-order"
            href="#menu"
            onClick={(e) => {
              if (route.view !== 'home') e.preventDefault();
              navigateToSection('menu');
            }}
          >
            {t('orderNow')}
          </a>
        </div>
      </header>

      <main>
        {route.view === 'orders' ? (
          <OrdersDashboard
            language={language}
            onBackToMenu={() => navigateRoute('/', { view: 'home' }, 'menu')}
          />
        ) : route.view === 'order' && selectedProduct ? (
          <OrderPage
            product={selectedProduct}
            language={language}
            onBack={() => navigateRoute('/', { view: 'home' }, 'menu')}
            onGoToOrders={openOrdersPage}
            onAddToCart={addConfiguredOrderToCart}
          />
        ) : (
          <>
            <section className="hero" id="home">
              <div className="hero-backdrop" aria-hidden="true" />
              <div className="hero-content">
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  <span>{t('heroEyebrow')}</span>
                </p>
                <h1>
                  {t('heroTitleTop')}
                  <br />
                  {t('heroTitleBottom')} <em>{t('heroTitleEm')}</em>
                </h1>
                <p className="hero-description">{t('heroDescription')}</p>
                <div className="hero-buttons">
                  <a className="button button-gold" href="#menu">
                    <span>{t('discoverMenu')}</span>
                    <span className="button-arrow dir-arrow" aria-hidden="true">
                      ↙
                    </span>
                  </a>
                  <a className="text-link" href="#contact">
                    <span className="play-icon" aria-hidden="true">
                      ↗
                    </span>
                    <span>{t('findUs')}</span>
                  </a>
                </div>
                <div className="hero-proof">
                  <div className="rating-stars" aria-label={t('ratingAria')}>
                    ★★★★★
                  </div>
                  <div>
                    <strong>
                      5.0 <span>/ 5</span>
                    </strong>
                    <small>{t('reviewCount')}</small>
                  </div>
                  <a
                    href={RESTAURANT.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('mapsReviewsAria')}
                  >
                    ↗
                  </a>
                </div>
              </div>

              <div className="hero-visual">
                <div className="hero-image-wrap">
                  <img
                    className="hero-image"
                    src={HERO_IMAGE}
                    alt={t('heroImageAlt')}
                    fetchPriority="high"
                  />
                  <span className="image-note">{t('illustrativePhoto')}</span>
                </div>
                <div className="hero-stamp" aria-hidden="true">
                  <svg viewBox="0 0 120 120">
                    <defs>
                      <path
                        id="stamp-circle"
                        d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
                      />
                    </defs>
                    <text>
                      <textPath href="#stamp-circle">EL BAHJA · MADE WITH JOY · EL BAHJA · </textPath>
                    </text>
                    <path d="M60 39v42M39 60h42" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>

              <a className="scroll-cue" href="#menu">
                <span aria-hidden="true" />
                <small>{t('scroll')}</small>
              </a>
            </section>

            <section className="menu-section section-pad" id="menu">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow-line" aria-hidden="true" />
                    <span>{t('menuEyebrow')}</span>
                  </p>
                  <h2>
                    {t('menuTitleMain')} <em>{t('menuTitleEm')}</em>
                  </h2>
                </div>
                <p className="section-intro">{t('menuIntro')}</p>
              </div>

              <div className={`menu-toolbar${hasProducts ? '' : ' is-disabled'}`}>
                <div className="category-list" role="group" aria-label={t('filterGroupAria')}>
                  {CATEGORY_KEYS.map((category) => (
                    <button
                      key={category}
                      className={`category-chip${activeCategory === category ? ' selected' : ''}`}
                      type="button"
                      disabled={!hasProducts}
                      onClick={() => setActiveCategory(category)}
                    >
                      {t(category)}
                    </button>
                  ))}
                </div>
                <label className="menu-search">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle
                      cx="10.8"
                      cy="10.8"
                      r="6.8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="m16 16 4.3 4.3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    type="search"
                    disabled={!hasProducts}
                    value={searchTerm}
                    placeholder={t('searchPlaceholder')}
                    aria-label={t('searchPlaceholder')}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </label>
              </div>

              {hasProducts ? (
                filteredProducts.length > 0 ? (
                  <div className="product-grid" aria-live="polite">
                    {filteredProducts.map((product) => {
                      const name = product.name[language] || product.name.ar || product.name.fr;
                      const description =
                        (product.description &&
                          (product.description[language] ||
                            product.description.ar ||
                            product.description.fr)) ||
                        '';
                      const safeImg = sanitizeImageUrl(product.image);
                      return (
                        <article
                          className="product-card"
                          key={product.id}
                          onClick={() => openOrderPage(product)}
                        >
                          <div className="product-image">
                            {safeImg ? (
                              <img src={safeImg} alt={name} loading="lazy" />
                            ) : (
                              <span aria-hidden="true">✳</span>
                            )}
                          </div>
                          <div className="product-info">
                            <div className="product-title">
                              <h3>{name}</h3>
                              <strong>
                                {formatPrice(product.priceDzd, language)}{' '}
                                <small>{t('currency')}</small>
                              </strong>
                            </div>
                            <p>{description}</p>
                            <a
                              className="add-product"
                              href={`/order/${encodeURIComponent(product.id)}`}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                openOrderPage(product);
                              }}
                            >
                              {t('orderItem')}{' '}
                              <span className="dir-arrow" aria-hidden="true">
                                ↙
                              </span>
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : searchTerm.trim() ? (
                  <p className="menu-no-results">{t('noResults')}</p>
                ) : (
                  <div className="menu-empty">
                    <span className="empty-icon" aria-hidden="true">
                      ✳
                    </span>
                    <h3>{t('menuEmptyTitle')}</h3>
                    <p>{t('menuEmptyText')}</p>
                  </div>
                )
              ) : (
                <div className="menu-empty">
                  <span className="empty-icon" aria-hidden="true">
                    ✳
                  </span>
                  <h3>{t('menuEmptyTitle')}</h3>
                  <p>{t('menuEmptyText')}</p>
                </div>
              )}
            </section>

            <section className="story-section section-pad" id="story">
              <div className="story-image">
                <img src={STORY_IMAGE} alt={t('storyImageAlt')} loading="lazy" />
                <span className="image-note">{t('illustrativePhoto')}</span>
                <div className="story-image-caption">
                  <span className="caption-rule" aria-hidden="true" />
                  <span>{t('storyCaption')}</span>
                </div>
              </div>

              <div className="story-copy">
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  <span>{t('storyEyebrow')}</span>
                </p>
                <h2>
                  {t('storyTitleTop')}
                  <br />
                  {t('storyTitleBottom')} <em>{t('storyTitleEm')}</em>
                </h2>
                <p className="story-description">{t('storyDescription')}</p>
                <div className="values-list">
                  <article className="value-item">
                    <span className="value-number">01</span>
                    <div>
                      <h3>{t('valueOneTitle')}</h3>
                      <p>{t('valueOneText')}</p>
                    </div>
                    <span className="value-spark" aria-hidden="true">
                      ✳
                    </span>
                  </article>
                  <article className="value-item">
                    <span className="value-number">02</span>
                    <div>
                      <h3>{t('valueTwoTitle')}</h3>
                      <p>{t('valueTwoText')}</p>
                    </div>
                    <span className="value-spark" aria-hidden="true">
                      ✳
                    </span>
                  </article>
                  <article className="value-item">
                    <span className="value-number">03</span>
                    <div>
                      <h3>{t('valueThreeTitle')}</h3>
                      <p>{t('valueThreeText')}</p>
                    </div>
                    <span className="value-spark" aria-hidden="true">
                      ✳
                    </span>
                  </article>
                </div>
                <a className="inline-link" href="#contact">
                  <span>{t('visitUs')}</span>
                  <span className="dir-arrow" aria-hidden="true">
                    ↙
                  </span>
                </a>
              </div>
            </section>

            <section
              ref={galleryRef}
              className={`gallery-section section-pad scroll-reveal${
                revealedSections.gallery ? ' is-visible' : ''
              }`}
              id="gallery"
            >
              <div className="section-heading gallery-heading">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow-line" aria-hidden="true" />
                    <span>{t('galleryEyebrow')}</span>
                  </p>
                  <h2>
                    {t('galleryTitleMain')} <em>{t('galleryTitleEm')}</em>
                  </h2>
                </div>
                <p className="section-intro">{t('galleryIntro')}</p>
              </div>

              <div className="gallery-grid">
                {GALLERY_PHOTOS.map((photo, index) => (
                  <button
                    key={photo.id}
                    className={`gallery-tile${photo.large ? ' gallery-large' : ''}`}
                    type="button"
                    aria-label={`${t('openImageAria')}: ${photo.alt[language]}`}
                    onClick={(e) => openLightbox(index, e.currentTarget)}
                  >
                    <img src={photo.thumb} alt={photo.alt[language]} loading="lazy" />
                    <span className="gallery-open" aria-hidden="true">
                      ↗
                    </span>
                    <span className="image-note">{t('illustrativePhoto')}</span>
                  </button>
                ))}
              </div>
            </section>

            <section
              ref={reviewRef}
              className={`review-section scroll-reveal${
                revealedSections.review ? ' is-visible' : ''
              }`}
            >
              <div className="review-pattern" aria-hidden="true">
                ✳
              </div>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>{t('reviewEyebrow')}</span>
              </p>
              <h2>
                {t('reviewTitleMain')} <em>{t('reviewTitleEm')}</em>
              </h2>
              <div className="review-score">
                <strong>5.0</strong>
                <span className="review-stars" aria-label={t('ratingAria')}>
                  ★★★★★
                </span>
              </div>
              <p className="review-source">{t('reviewCount')}</p>
              <a
                className="button button-outline"
                href={RESTAURANT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{t('readReviews')}</span>
                <span className="button-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
              <p className="review-disclaimer">{t('reviewDisclaimer')}</p>
            </section>

            <section
              ref={contactRef}
              className={`contact-section section-pad scroll-reveal${
                revealedSections.contact ? ' is-visible' : ''
              }`}
              id="contact"
            >
              <div className="contact-copy">
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  <span>{t('contactEyebrow')}</span>
                </p>
                <h2>
                  {t('contactTitleMain')} <em>{t('contactTitleEm')}</em>
                </h2>
                <p className="contact-description">{t('contactDescription')}</p>

                <div className="contact-detail">
                  <span className="detail-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path
                        d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                      <circle
                        cx="12"
                        cy="10"
                        r="2.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                    </svg>
                  </span>
                  <div>
                    <small>{t('addressLabel')}</small>
                    <strong dir="ltr">HQGV+77M, Béchar, Algeria</strong>
                  </div>
                </div>

                <div className="contact-detail">
                  <span className="detail-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                      <path
                        d="M12 7v5l3 2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <div>
                    <small>{t('hoursLabel')}</small>
                    <strong>{t('hoursPending')}</strong>
                  </div>
                </div>

                <div className="contact-actions">
                  <a
                    className="button button-red"
                    href={RESTAURANT.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{t('directions')}</span>
                    <span className="button-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </div>
                <p className="contact-note">{t('contactNote')}</p>
              </div>

              <div className="map-card">
                <iframe
                  title={t('mapTitle')}
                  src={RESTAURANT.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  className="map-label"
                  href={RESTAURANT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="map-pin" aria-hidden="true">
                    ⌖
                  </span>
                  <span>
                    <strong>Pizzeria El Bahja</strong>
                    <small>Béchar, Algeria</small>
                  </span>
                  <span className="map-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <a
          className="brand footer-brand"
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateRoute('/', { view: 'home' }, 'home');
          }}
        >
          <BrandLogo />
          <span className="brand-copy" dir="ltr">
            <strong>EL BAHJA</strong>
            <small>PIZZERIA · BÉCHAR</small>
          </span>
        </a>
        <p>{t('footerTagline')}</p>
        <div className="footer-bottom">
          <span>© {currentYear} Pizzeria El Bahja</span>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {t('backToTop')}
          </a>
        </div>
      </footer>

      {isCartOpen && <div className="cart-overlay" onClick={closeCart} aria-hidden="true" />}

      <aside
        className={`cart-drawer${isCartOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal={isCartOpen}
        aria-label={t('yourOrder')}
        aria-hidden={!isCartOpen}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
      >
        <div className="cart-header">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              <span>{t('yourOrder')}</span>
            </p>
            <h2>{t('cart')}</h2>
          </div>
          <button
            ref={cartCloseRef}
            className="cart-close"
            type="button"
            aria-label={t('closeCartAria')}
            onClick={closeCart}
          >
            ×
          </button>
        </div>

        {cartOrderRef ? (
          <div className="cart-empty">
            <span className="confirm-icon" aria-hidden="true">
              ✓
            </span>
            <p>
              <strong>{t('demoConfirmedTitle')}</strong>
            </p>
            <p dir="ltr">#{cartOrderRef}</p>
            <button
              className="button button-red"
              type="button"
              style={{ marginTop: '14px' }}
              onClick={() => {
                closeCart();
                openOrdersPage();
              }}
            >
              {t('viewMyOrders')}
            </button>
          </div>
        ) : cartDetails.length > 0 ? (
          <>
            <div className="cart-items">
              {cartDetails.map(({ product, entry }) => {
                const name = product.name[language] || product.name.ar || product.name.fr;
                const optionsSummary = [
                  entry.sizeLabel,
                  entry.extraLabels && entry.extraLabels.length > 0
                    ? entry.extraLabels.join('، ')
                    : '',
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <article className="cart-item" key={entry.lineKey}>
                    <div className="cart-item-info">
                      <strong>{name}</strong>
                      {optionsSummary && <small>{optionsSummary}</small>}
                      {entry.note && <small>{entry.note}</small>}
                      <small>
                        {formatPrice(entry.unitPrice, language)} {t('currency')}
                      </small>
                    </div>
                    <div className="cart-item-actions">
                      <div className="quantity-control" role="group" aria-label={t('quantity')}>
                        <button
                          type="button"
                          aria-label={t('decreaseQty')}
                          onClick={() => changeQuantity(entry.lineKey, -1)}
                        >
                          −
                        </button>
                        <span>{entry.quantity}</span>
                        <button
                          type="button"
                          aria-label={t('increaseQty')}
                          onClick={() => changeQuantity(entry.lineKey, 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => removeFromCart(entry.lineKey)}
                      >
                        {t('remove')}
                      </button>
                    </div>
                  </article>
                );
              })}

              {cartShowCheckout && (
                <form
                  id="cart-checkout-form"
                  className="cart-checkout-form"
                  onSubmit={handleCartRealCheckout}
                  noValidate
                >
                  <div className="fulfillment-toggle">
                    <button
                      type="button"
                      className={cartFulfillment === 'delivery' ? 'selected' : ''}
                      onClick={() => setCartFulfillment('delivery')}
                    >
                      {t('deliveryOption')}
                    </button>
                    <button
                      type="button"
                      className={cartFulfillment === 'pickup' ? 'selected' : ''}
                      onClick={() => setCartFulfillment('pickup')}
                    >
                      {t('pickupOption')}
                    </button>
                  </div>
                  <label className="order-field">
                    <span>{t('customerName')} *</span>
                    <input
                      type="text"
                      value={cartName}
                      maxLength={ORDER_CONSTRAINTS.NAME_MAX}
                      aria-invalid={Boolean(cartTouched.name && cartFieldErrors.name)}
                      className={cartTouched.name && cartFieldErrors.name ? 'is-invalid' : undefined}
                      placeholder={t('customerNamePlaceholder')}
                      onBlur={() => setCartTouched((prev) => ({ ...prev, name: true }))}
                      onChange={(e) => setCartName(e.target.value)}
                    />
                    {cartTouched.name && cartFieldErrors.name && (
                      <span className="field-error" role="alert">
                        {t(cartFieldErrors.name)}
                      </span>
                    )}
                  </label>
                  <label className="order-field">
                    <span>{t('customerPhone')} *</span>
                    <input
                      type="tel"
                      dir="ltr"
                      value={cartPhone}
                      maxLength={18}
                      aria-invalid={Boolean(cartTouched.phone && cartFieldErrors.phone)}
                      className={
                        cartTouched.phone && cartFieldErrors.phone ? 'is-invalid' : undefined
                      }
                      placeholder={t('customerPhonePlaceholder')}
                      onBlur={() => setCartTouched((prev) => ({ ...prev, phone: true }))}
                      onChange={(e) => setCartPhone(e.target.value)}
                    />
                    {cartTouched.phone && cartFieldErrors.phone ? (
                      <span className="field-error" role="alert">
                        {t(cartFieldErrors.phone)}
                      </span>
                    ) : (
                      <span className="field-hint">{t('phoneHint')}</span>
                    )}
                  </label>
                  {cartFulfillment === 'delivery' && (
                    <label className="order-field">
                      <span>{t('deliveryAddress')} *</span>
                      <input
                        type="text"
                        value={cartAddress}
                        maxLength={ORDER_CONSTRAINTS.ADDRESS_MAX}
                        aria-invalid={Boolean(cartTouched.address && cartFieldErrors.address)}
                        className={
                          cartTouched.address && cartFieldErrors.address ? 'is-invalid' : undefined
                        }
                        placeholder={t('deliveryAddressPlaceholder')}
                        onBlur={() => setCartTouched((prev) => ({ ...prev, address: true }))}
                        onChange={(e) => setCartAddress(e.target.value)}
                      />
                      {cartTouched.address && cartFieldErrors.address ? (
                        <span className="field-error" role="alert">
                          {t(cartFieldErrors.address)}
                        </span>
                      ) : (
                        <span className="field-hint">{t('addressHint')}</span>
                      )}
                    </label>
                  )}
                  <label className="order-notes">
                    <span>{t('orderNotes')}</span>
                    <textarea
                      rows={2}
                      value={notes}
                      maxLength={ORDER_CONSTRAINTS.NOTES_MAX}
                      placeholder={t('notesPlaceholder')}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </label>
                  {cartError && (
                    <p className="order-error" role="alert">
                      {cartError}
                    </p>
                  )}
                </form>
              )}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>{t('total')}</span>
                <strong>
                  {formatPrice(cartTotal, language)} <small>{t('currency')}</small>
                </strong>
              </div>
              {cartShowCheckout ? (
                <button
                  className="button button-red checkout-button"
                  type="submit"
                  form="cart-checkout-form"
                  disabled={cartSubmitting}
                >
                  <span>{cartSubmitting ? t('submittingOrder') : t('confirmOrderDemo')}</span>
                </button>
              ) : (
                <button
                  className="button button-red checkout-button"
                  type="button"
                  onClick={() => setCartShowCheckout(true)}
                >
                  <span>{t('completeCartOrder')}</span>
                  <span className="button-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="cart-empty">
            <span aria-hidden="true">✳</span>
            <p>{t('cartEmpty')}</p>
            <button
              className="inline-link"
              type="button"
              onClick={() => {
                closeCart();
                navigateToSection('menu');
              }}
            >
              <span>{t('browseMenu')}</span>
              <span className="dir-arrow" aria-hidden="true">
                ↙
              </span>
            </button>
          </div>
        )}
      </aside>

      {activePhoto && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t('lightboxAria')}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <button
            ref={lightboxCloseRef}
            className="lightbox-close"
            type="button"
            aria-label={t('closeImageAria')}
            onClick={closeLightbox}
          >
            ×
          </button>
          <button
            className="lightbox-prev"
            type="button"
            aria-label={t('prevImageAria')}
            onClick={() =>
              setLightboxIndex((prev) =>
                prev === null ? null : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
              )
            }
          >
            ‹
          </button>
          <img src={activePhoto.full} alt={activePhoto.alt[language]} />
          <button
            className="lightbox-next"
            type="button"
            aria-label={t('nextImageAria')}
            onClick={() =>
              setLightboxIndex((prev) =>
                prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length
              )
            }
          >
            ›
          </button>
        </div>
      )}

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toastMessage}</span>
          <button type="button" onClick={(e) => openCart(e.currentTarget)}>
            {t('viewCart')}
          </button>
        </div>
      )}

      <a
        className={`back-to-top${showBackToTop ? ' visible' : ''}`}
        href="#top"
        aria-label={t('backToTopAria')}
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        ↑
      </a>
    </>
  );
}
