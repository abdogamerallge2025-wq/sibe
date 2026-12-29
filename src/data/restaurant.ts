export type Language = 'ar' | 'fr';

export type Category = 'pizza' | 'sandwiches' | 'drinks';

export interface LocalizedText {
  ar: string;
  fr: string;
}

export interface ProductSize {
  id: string;
  label: LocalizedText;
  priceDzd: number;
}

export interface ProductExtra {
  id: string;
  label: LocalizedText;
  priceDzd: number;
}

export interface Product {
  id: string;
  category: Category;
  name: LocalizedText;
  description?: LocalizedText;
  priceDzd: number;
  image?: string;
  isDemo?: boolean;
  sizes?: ProductSize[];
  extras?: ProductExtra[];
}

export interface RestaurantConfig {
  whatsapp: string;
  phone: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  products: Product[];
}

/* Business data stays empty until confirmed by the restaurant. */
export const RESTAURANT: RestaurantConfig = {
  whatsapp: '',
  phone: '',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=HQGV%2B77M%2C+B%C3%A9char%2C+Algeria',
  mapsEmbedUrl: 'https://maps.google.com/maps?q=HQGV%2B77M%2C%20B%C3%A9char%2C%20Algeria&output=embed',
  products: [
    {
      id: 'margherita',
      category: 'pizza',
      name: {
        ar: 'بيتزا مارغريتا',
        fr: 'Pizza Margherita',
      },
      description: {
        ar: 'صوص طماطم طبيعي، جبن موزاريلا، وزيتون أسود — اختر الحجم والإضافات وأرسل طلبك مباشرة.',
        fr: 'Sauce tomate naturelle, mozzarella et olives noires — choisissez la taille et commandez directement.',
      },
      priceDzd: 600,
      image:
        'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
      sizes: [
        { id: 'small', label: { ar: 'صغيرة', fr: 'Petite' }, priceDzd: 450 },
        { id: 'medium', label: { ar: 'متوسطة', fr: 'Moyenne' }, priceDzd: 600 },
        { id: 'large', label: { ar: 'كبيرة', fr: 'Grande' }, priceDzd: 800 },
      ],
      extras: [
        { id: 'extra-cheese', label: { ar: 'جبن إضافي', fr: 'Fromage en plus' }, priceDzd: 100 },
        { id: 'olives', label: { ar: 'زيتون أسود', fr: 'Olives noires' }, priceDzd: 50 },
        { id: 'spicy', label: { ar: 'فلفل حار', fr: 'Sauce piquante' }, priceDzd: 0 },
      ],
    },
  ],
};

export interface GalleryPhoto {
  id: string;
  thumb: string;
  full: string;
  alt: LocalizedText;
  large?: boolean;
}

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=1100&q=85';

export const STORY_IMAGE =
  'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=85';

/* 3 distinct photos so none duplicate the hero image. */
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gallery-1',
    thumb: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=85',
    full: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=90',
    alt: {
      ar: 'بيتزا ساخنة بالجبن والأعشاب — صورة توضيحية',
      fr: 'Pizza chaude au fromage et herbes — photo d’illustration',
    },
    large: true,
  },
  {
    id: 'gallery-2',
    thumb: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=85',
    full: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=90',
    alt: {
      ar: 'أجواء داخلية دافئة للمطعم — صورة توضيحية',
      fr: 'Ambiance intérieure chaleureuse du restaurant — photo d’illustration',
    },
  },
  {
    id: 'gallery-3',
    thumb: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=85',
    full: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=90',
    alt: {
      ar: 'مائدة مطعم جاهزة لاستقبال الضيوف — صورة توضيحية',
      fr: 'Table de restaurant prête à accueillir les clients — photo d’illustration',
    },
  },
];

export const CATEGORY_KEYS: Category[] = ['pizza', 'sandwiches', 'drinks'];

export const NAV_SECTIONS = [
  { id: 'home', key: 'navHome' },
  { id: 'menu', key: 'navMenu' },
  { id: 'story', key: 'navStory' },
  { id: 'gallery', key: 'navGallery' },
  { id: 'contact', key: 'navContact' },
] as const;

export const translations = {
  ar: {
    pageTitle: 'Pizzeria El Bahja | بيتزيريا البهجة — بشار',
    metaDescription: 'بيتزيريا البهجة في بشار — اكتشفوا أجواءنا ونكهاتنا، وتواصلوا معنا للوصول إلى المطعم.',
    ogTitle: 'Pizzeria El Bahja — البهجة في كل لقمة',
    announcement: 'نكهة تجمعنا في قلب بشار',
    city: 'بشار، الجزائر',
    navHome: 'الرئيسية',
    navMenu: 'قائمة الطعام',
    navStory: 'قصتنا',
    navGallery: 'معرض الصور',
    navContact: 'اتصل بنا',
    cart: 'السلة',
    orderNow: 'اطلب الآن',
    heroEyebrow: 'من قلب بشار، بكل حب',
    heroTitleTop: 'البهجة',
    heroTitleBottom: 'في',
    heroTitleEm: 'كل لقمة.',
    heroDescription: 'مرحباً بكم في بيتزيريا البهجة. اكتشفوا أجواءنا ونكهاتنا، واجعلوا لحظاتكم ألذّ في قلب بشار.',
    heroImageAlt: 'بيتزا طازجة مخبوزة — صورة توضيحية',
    discoverMenu: 'اكتشف قائمة الطعام',
    findUs: 'اعثر علينا',
    reviewCount: 'من مراجعتين على Google',
    ratingAria: 'تقييم 5 من 5 نجوم',
    mapsReviewsAria: 'عرض التقييمات على خرائط Google',
    illustrativePhoto: 'صورة توضيحية',
    scroll: 'اكتشف المزيد',
    menuEyebrow: 'اختيارات البهجة',
    menuTitleMain: 'قائمة',
    menuTitleEm: 'الطعام',
    menuIntro: 'نحضّر قائمتنا بكل عناية. المنتجات والأسعار ستظهر هنا فور تأكيدها من المطعم.',
    filterGroupAria: 'تصفية أصناف القائمة',
    pizza: 'البيتزا',
    sandwiches: 'السندويتشات',
    drinks: 'المشروبات',
    searchPlaceholder: 'ابحث في القائمة...',
    menuEmptyTitle: 'قائمتنا قيد التحضير',
    menuEmptyText: 'نضيف الأصناف والأسعار بعد تأكيدها من فريق البهجة. تابعونا قريباً!',
    noResults: 'لا توجد أصناف تطابق بحثك.',
    storyImageAlt: 'تحضير البيتزا يدوياً — صورة توضيحية',
    storyCaption: 'الطعم يبدأ من التفاصيل',
    storyEyebrow: 'حكاية بطعم البهجة',
    storyTitleTop: 'مكان يجمعنا',
    storyTitleBottom: 'حول',
    storyTitleEm: 'الطعم الحلو.',
    storyDescription: 'في بيتزيريا البهجة، نؤمن أن أجمل اللحظات تبدأ بمشاركة وجبة طيبة. نرحب بكم في بشار لتستمتعوا بأجواء المطعم وتتعرفوا على قائمتنا.',
    valueOneTitle: 'اختيارات متنوعة',
    valueOneText: 'اكتشفوا ما يناسب ذوقكم في قائمة البهجة.',
    valueTwoTitle: 'أجواء ترحب بالجميع',
    valueTwoText: 'مكان لطيف للقاء الأهل والأصدقاء.',
    valueThreeTitle: 'لحظات تبقى',
    valueThreeText: 'تجربة طعام بسيطة، دافئة ومليئة بالبهجة.',
    visitUs: 'زورونا في بشار',
    galleryEyebrow: 'لمحات من عالمنا',
    galleryTitleMain: 'أجواء من',
    galleryTitleEm: 'البهجة',
    galleryIntro: 'مساحة للنكهات واللحظات الجميلة. هذه الصور توضيحية إلى أن تتوفر صور المطعم.',
    openImageAria: 'تكبير الصورة',
    lightboxAria: 'عرض صورة من المعرض',
    closeImageAria: 'إغلاق الصورة',
    prevImageAria: 'الصورة السابقة',
    nextImageAria: 'الصورة التالية',
    reviewEyebrow: 'كلام يفرحنا',
    reviewTitleMain: 'تقييمكم',
    reviewTitleEm: 'يسعدنا.',
    readReviews: 'شاهد التقييمات على Google',
    reviewDisclaimer: 'التقييم وعدد المراجعات كما وردا في المعلومات المقدمة.',
    contactEyebrow: 'نحن بانتظاركم',
    contactTitleMain: 'تعالوا',
    contactTitleEm: 'للبهجة.',
    contactDescription: 'زورونا في بشار، أو افتحوا موقعنا على الخريطة للوصول إلينا بسهولة.',
    addressLabel: 'العنوان',
    hoursLabel: 'ساعات العمل',
    hoursPending: 'سيتم الإعلان عنها قريباً',
    directions: 'الاتجاهات على الخريطة',
    contactNote: 'الهاتف والواتساب وساعات العمل ستُضاف بعد تأكيدها.',
    mapTitle: 'موقع بيتزيريا البهجة في بشار',
    footerTagline: 'البهجة في كل لقمة 🍕',
    backToTop: 'العودة للأعلى ↑',
    backToTopAria: 'العودة إلى أعلى الصفحة',
    yourOrder: 'طلبكم',
    openCartAria: 'فتح السلة',
    closeCartAria: 'إغلاق السلة',
    openNavAria: 'فتح قائمة التنقل',
    mainNavAria: 'التنقل الرئيسي',
    switchLangAria: 'Passer en français',
    cartEmpty: 'سلتكم فارغة حالياً.',
    browseMenu: 'تصفح القائمة',
    orderNotes: 'ملاحظات على الطلب',
    notesPlaceholder: 'أي تفاصيل إضافية؟',
    total: 'المجموع',
    sendWhatsApp: 'إرسال عبر واتساب',
    checkoutPending: 'الطلب عبر واتساب سيتاح بعد تأكيد رقم المطعم وإضافة القائمة.',
    addToCart: 'أضف للسلة',
    navOrders: 'الطلبات',
    orderItem: 'اطلب الآن',
    demoBadge: 'تجريبي للاختبار',
    backToMenu: 'العودة إلى القائمة',
    orderPageEyebrow: 'صفحة الطلب',
    orderPageSubtitle: 'اختر الحجم والإضافات وأدخل بياناتك لإرسال طلب حقيقي.',
    demoNotice: 'صنف جاهز للطلب المباشر — تُحفظ جميع الطلبات في قاعدة البيانات فوراً.',
    chooseSize: 'اختر الحجم',
    extrasTitle: 'إضافات اختيارية',
    freeLabel: 'مجاني',
    customerInfoTitle: 'معلومات الزبون والاستلام',
    customerName: 'الاسم الكامل',
    customerNamePlaceholder: 'مثال: محمد أمين',
    customerPhone: 'رقم الهاتف',
    customerPhonePlaceholder: '0661234567',
    fulfillmentLabel: 'طريقة الاستلام',
    deliveryOption: 'توصيل للمنزل',
    pickupOption: 'استلام من المحل',
    deliveryAddress: 'عنوان التوصيل',
    deliveryAddressPlaceholder: 'الحي، الشارع، علامة قريبة...',
    itemTotal: 'المجموع الإجمالي',
    confirmOrderDemo: 'تأكيد وإرسال الطلب',
    confirmOrderWhatsApp: 'تأكيد الطلب وإرساله',
    submittingOrder: 'جاري حفظ الطلب...',
    demoConfirmedTitle: 'تم استلام طلبك بنجاح',
    demoConfirmedText: 'تم حفظ طلبك فعلياً في قاعدة البيانات وسيقوم فريق بيتزيريا البهجة بالتواصل معك قريباً.',
    orderRefLabel: 'رقم الطلب',
    newOrderBtn: 'إرسال طلب آخر',
    viewMyOrders: 'متابعة الطلبات',
    errNameRequired: 'يرجى إدخال الاسم الكامل (حرفان على الأقل).',
    errNameFormat: 'الاسم يجب أن يحتوي على حروف حقيقية فقط بدون أرقام أو رموز مكررة.',
    errPhoneInvalid: 'رقم غير صحيح: أدخل رقم هاتف جزائري يبدأ بـ 05 أو 06 أو 07 (10 أرقام).',
    errPhoneFake: 'هذا الرقم يبدو غير حقيقي أو مكرراً. يرجى إدخال رقم هاتفك الفعلي.',
    errAddressRequired: 'يرجى إدخال عنوان التوصيل.',
    errAddressQuality: 'يرجى كتابة عنوان واضح (الحي، الشارع أو علامة قريبة — 4 أحرف حقيقية على الأقل).',
    phoneHint: 'مثال: 0661234567 أو +213661234567',
    addressHint: 'اكتب الحي، الشارع، أو أقرب علامة واضحة في بشار.',
    errSaveOrder: 'تعذر حفظ الطلب حالياً. يرجى المحاولة مرة أخرى.',
    unitPriceLabel: 'سعر الوحدة',
    ordersPageEyebrow: 'نظام إدارة الطلبات',
    ordersPageTitle: 'الطلبات الواردة',
    ordersAdminBadge: 'لوحة المدير',
    ordersCustomerBadge: 'طلباتي',
    signInPromptTitle: 'تسجيل الدخول لعرض الطلبات',
    signInPromptText: 'سجّل الدخول بحساب Google لإدارة الطلبات الواردة (للمطعم) أو متابعة طلباتك الخاصة.',
    signInGoogle: 'تسجيل الدخول بحساب Google',
    signOut: 'تسجيل الخروج',
    loadingOrders: 'جاري تحميل الطلبات...',
    noOrdersYet: 'لا توجد طلبات مسجلة حالياً.',
    filterAllOrders: 'الكل',
    statusNew: 'جديد',
    statusPreparing: 'قيد التحضير',
    statusReady: 'جاهز',
    statusDelivered: 'تم التسليم',
    statusCancelled: 'ملغى',
    deleteOrderBtn: 'حذف',
    confirmDeleteBtn: 'تأكيد الحذف',
    cancelBtn: 'إلغاء',
    remove: 'حذف',
    itemAdded: 'أُضيف إلى السلة',
    viewCart: 'عرض السلة',
    currency: 'دج',
    quantity: 'الكمية',
    decreaseQty: 'تقليل الكمية',
    increaseQty: 'زيادة الكمية',
    whatsappHeader: 'طلب جديد من موقع بيتزيريا البهجة:',
    completeCartOrder: 'إتمام الطلب الآن',
  },
  fr: {
    pageTitle: 'Pizzeria El Bahja — La joie à chaque bouchée | Béchar',
    metaDescription: 'Pizzeria El Bahja à Béchar — découvrez notre univers et retrouvez notre adresse sur la carte.',
    ogTitle: 'Pizzeria El Bahja — La joie à chaque bouchée',
    announcement: 'Un goût qui nous rassemble au cœur de Béchar',
    city: 'Béchar, Algérie',
    navHome: 'Accueil',
    navMenu: 'La carte',
    navStory: 'Notre histoire',
    navGallery: 'Galerie',
    navContact: 'Contact',
    cart: 'Panier',
    orderNow: 'Commander',
    heroEyebrow: 'Au cœur de Béchar, avec amour',
    heroTitleTop: 'La joie',
    heroTitleBottom: 'à',
    heroTitleEm: 'chaque bouchée.',
    heroDescription: 'Bienvenue chez Pizzeria El Bahja. Découvrez notre univers et savourez de beaux moments au cœur de Béchar.',
    heroImageAlt: 'Pizza fraîchement cuite — photo d’illustration',
    discoverMenu: 'Découvrir la carte',
    findUs: 'Nous trouver',
    reviewCount: "D'après 2 avis Google",
    ratingAria: 'Note de 5 sur 5 étoiles',
    mapsReviewsAria: 'Voir les avis sur Google Maps',
    illustrativePhoto: 'Photo d’illustration',
    scroll: 'Découvrir',
    menuEyebrow: 'Les choix El Bahja',
    menuTitleMain: 'Notre',
    menuTitleEm: 'carte',
    menuIntro: 'Notre carte est en préparation. Les produits et les prix seront affichés dès leur confirmation par le restaurant.',
    filterGroupAria: 'Filtrer la catégorie du menu',
    pizza: 'Pizzas',
    sandwiches: 'Sandwichs',
    drinks: 'Boissons',
    searchPlaceholder: 'Rechercher dans la carte...',
    menuEmptyTitle: 'La carte arrive bientôt',
    menuEmptyText: 'Les plats et les prix seront ajoutés après confirmation par l’équipe El Bahja. À très bientôt !',
    noResults: 'Aucun plat ne correspond à votre recherche.',
    storyImageAlt: 'Préparation artisanale de pizza — photo d’illustration',
    storyCaption: 'Le goût est dans les détails',
    storyEyebrow: 'Une histoire pleine de joie',
    storyTitleTop: 'Un lieu pour se retrouver',
    storyTitleBottom: 'autour du',
    storyTitleEm: 'bon goût.',
    storyDescription: 'Chez Pizzeria El Bahja, nous croyons que les plus beaux moments commencent autour d’un bon repas. Nous vous accueillons à Béchar pour profiter de notre ambiance et découvrir notre carte.',
    valueOneTitle: 'Des choix variés',
    valueOneText: 'Trouvez ce qui vous fait envie sur notre carte.',
    valueTwoTitle: 'Un accueil chaleureux',
    valueTwoText: 'Un endroit agréable pour se retrouver.',
    valueThreeTitle: 'Des moments à partager',
    valueThreeText: 'Une expérience simple, chaleureuse et joyeuse.',
    visitUs: 'Rendez-nous visite à Béchar',
    galleryEyebrow: 'Un aperçu de notre univers',
    galleryTitleMain: 'Un air de',
    galleryTitleEm: 'Bahja',
    galleryIntro: 'Un espace dédié aux saveurs et aux beaux moments. Ces photos sont illustratives, en attendant les photos du restaurant.',
    openImageAria: 'Agrandir la photo',
    lightboxAria: 'Visionneuse de la galerie',
    closeImageAria: 'Fermer la photo',
    prevImageAria: 'Photo précédente',
    nextImageAria: 'Photo suivante',
    reviewEyebrow: 'Vos mots nous touchent',
    reviewTitleMain: 'Votre avis nous',
    reviewTitleEm: 'réjouit.',
    readReviews: 'Voir les avis sur Google',
    reviewDisclaimer: 'Note et nombre d’avis selon les informations communiquées.',
    contactEyebrow: 'Nous vous attendons',
    contactTitleMain: 'Venez partager',
    contactTitleEm: 'la joie.',
    contactDescription: 'Rendez-nous visite à Béchar ou ouvrez notre emplacement sur la carte pour nous trouver facilement.',
    addressLabel: 'Adresse',
    hoursLabel: 'Horaires',
    hoursPending: 'À confirmer prochainement',
    directions: 'Itinéraire sur la carte',
    contactNote: 'Téléphone, WhatsApp et horaires seront ajoutés après confirmation.',
    mapTitle: 'Emplacement de Pizzeria El Bahja à Béchar',
    footerTagline: 'La joie à chaque bouchée 🍕',
    backToTop: 'Retour en haut ↑',
    backToTopAria: 'Retourner en haut de la page',
    yourOrder: 'Votre commande',
    openCartAria: 'Ouvrir le panier',
    closeCartAria: 'Fermer le panier',
    openNavAria: 'Ouvrir la navigation',
    mainNavAria: 'Navigation principale',
    switchLangAria: 'التبديل إلى العربية',
    cartEmpty: 'Votre panier est vide pour le moment.',
    browseMenu: 'Voir la carte',
    orderNotes: 'Notes de commande',
    notesPlaceholder: 'Une précision à ajouter ?',
    total: 'Total',
    sendWhatsApp: 'Envoyer par WhatsApp',
    checkoutPending: 'La commande WhatsApp sera activée après confirmation du numéro et ajout de la carte.',
    addToCart: 'Ajouter au panier',
    navOrders: 'Commandes',
    orderItem: 'Commander',
    demoBadge: 'Test / Démo',
    backToMenu: 'Retour à la carte',
    orderPageEyebrow: 'Page de commande',
    orderPageSubtitle: 'Choisissez la taille, les suppléments et envoyez une vraie commande.',
    demoNotice: 'Article prêt à la commande directe — toutes les commandes sont enregistrées dans la base de données.',
    chooseSize: 'Choisir la taille',
    extrasTitle: 'Suppléments au choix',
    freeLabel: 'Gratuit',
    customerInfoTitle: 'Vos coordonnées et réception',
    customerName: 'Nom complet',
    customerNamePlaceholder: 'Ex : Mohamed Amine',
    customerPhone: 'Téléphone',
    customerPhonePlaceholder: '0661234567',
    fulfillmentLabel: 'Mode de réception',
    deliveryOption: 'Livraison',
    pickupOption: 'À emporter',
    deliveryAddress: 'Adresse de livraison',
    deliveryAddressPlaceholder: 'Quartier, rue, repère...',
    itemTotal: 'Total',
    confirmOrderDemo: 'Confirmer et envoyer la commande',
    confirmOrderWhatsApp: 'Confirmer et envoyer',
    submittingOrder: 'Enregistrement de la commande...',
    demoConfirmedTitle: 'Commande enregistrée avec succès',
    demoConfirmedText: 'Votre commande a bien été sauvegardée. L’équipe Pizzeria El Bahja vous contactera très bientôt.',
    orderRefLabel: 'Numéro de commande',
    newOrderBtn: 'Passer une autre commande',
    viewMyOrders: 'Suivre les commandes',
    errNameRequired: 'Veuillez saisir votre nom complet (minimum 2 caractères).',
    errNameFormat: 'Le nom doit contenir de vraies lettres sans chiffres ni répétitions.',
    errPhoneInvalid: 'Numéro invalide : saisissez un mobile algérien commençant par 05, 06 ou 07 (10 chiffres).',
    errPhoneFake: 'Ce numéro semble fictif ou répétitif. Veuillez saisir votre vrai numéro.',
    errAddressRequired: 'Veuillez saisir une adresse de livraison.',
    errAddressQuality: 'Veuillez indiquer une adresse précise (quartier, rue ou repère — au moins 4 lettres).',
    phoneHint: 'Ex : 0661234567 ou +213661234567',
    addressHint: 'Indiquez le quartier, la rue ou un repère proche à Béchar.',
    errSaveOrder: 'Impossible d’enregistrer la commande pour le moment. Veuillez réessayer.',
    unitPriceLabel: 'Prix unitaire',
    ordersPageEyebrow: 'Gestion des commandes',
    ordersPageTitle: 'Commandes reçues',
    ordersAdminBadge: 'Espace gérant',
    ordersCustomerBadge: 'Mes commandes',
    signInPromptTitle: 'Connexion requise',
    signInPromptText: 'Connectez-vous avec Google pour gérer les commandes reçues (gérant) ou suivre vos commandes.',
    signInGoogle: 'Se connecter avec Google',
    signOut: 'Se déconnecter',
    loadingOrders: 'Chargement des commandes...',
    noOrdersYet: 'Aucune commande enregistrée pour le moment.',
    filterAllOrders: 'Toutes',
    statusNew: 'Nouvelle',
    statusPreparing: 'En préparation',
    statusReady: 'Prête',
    statusDelivered: 'Livrée',
    statusCancelled: 'Annulée',
    deleteOrderBtn: 'Supprimer',
    confirmDeleteBtn: 'Confirmer',
    cancelBtn: 'Annuler',
    remove: 'Supprimer',
    itemAdded: 'Ajouté au panier',
    viewCart: 'Voir le panier',
    currency: 'DA',
    quantity: 'Quantité',
    decreaseQty: 'Diminuer la quantité',
    increaseQty: 'Augmenter la quantité',
    whatsappHeader: 'Nouvelle commande depuis le site Pizzeria El Bahja :',
    completeCartOrder: 'Valider la commande',
  },
} as const;

export type TranslationKey = keyof typeof translations.ar;

/** Allows only http(s) or root-relative image paths to prevent unsafe URL schemes. */
export function sanitizeImageUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function formatPrice(price: number, language: Language): string {
  return new Intl.NumberFormat(language === 'ar' ? 'ar-DZ' : 'fr-DZ', {
    maximumFractionDigits: 0,
  }).format(price);
}
