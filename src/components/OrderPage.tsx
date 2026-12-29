import { useMemo, useRef, useState } from 'react';
import {
  RESTAURANT,
  formatPrice,
  sanitizeImageUrl,
  translations,
  type Language,
  type Product,
  type TranslationKey,
} from '../data/restaurant.ts';
import {
  ORDER_CONSTRAINTS,
  createRealOrder,
  normalizePhone,
  normalizeText,
  validateOrderFields,
  type FulfillmentType,
  type OrderValidationErrors,
} from '../lib/orders.ts';

export interface ConfiguredOrderPayload {
  product: Product;
  sizeId?: string;
  sizeLabel?: string;
  extraIds: string[];
  extraLabels: string[];
  unitPrice: number;
  quantity: number;
  note: string;
}

interface OrderPageProps {
  product: Product;
  language: Language;
  onBack: () => void;
  onGoToOrders: () => void;
  onAddToCart: (payload: ConfiguredOrderPayload) => void;
}

type FieldKey = 'name' | 'phone' | 'address';

export function OrderPage({
  product,
  language,
  onBack,
  onGoToOrders,
  onAddToCart,
}: OrderPageProps) {
  const t = (key: TranslationKey): string => translations[language][key];

  const defaultSize = product.sizes?.[1] ?? product.sizes?.[0];
  const [selectedSizeId, setSelectedSizeId] = useState<string | undefined>(defaultSize?.id);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentType>('delivery');
  const [address, setAddress] = useState('');
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const addressInputRef = useRef<HTMLInputElement | null>(null);

  const selectedSize = useMemo(
    () => product.sizes?.find((s) => s.id === selectedSizeId) ?? defaultSize,
    [defaultSize, product.sizes, selectedSizeId]
  );

  const activeExtras = useMemo(
    () => (product.extras ?? []).filter((extra) => selectedExtras.includes(extra.id)),
    [product.extras, selectedExtras]
  );

  const unitPrice = useMemo(() => {
    const base = selectedSize ? selectedSize.priceDzd : product.priceDzd;
    const extrasSum = activeExtras.reduce((sum, extra) => sum + extra.priceDzd, 0);
    return base + extrasSum;
  }, [activeExtras, product.priceDzd, selectedSize]);

  const fieldErrors: OrderValidationErrors = useMemo(
    () =>
      validateOrderFields({
        customerName,
        customerPhone,
        fulfillment,
        address,
      }),
    [address, customerName, customerPhone, fulfillment]
  );

  const totalPrice = unitPrice * quantity;
  const safeImg = sanitizeImageUrl(product.image);
  const productName = product.name[language] || product.name.ar || product.name.fr;
  const productDesc =
    (product.description &&
      (product.description[language] || product.description.ar || product.description.fr)) ||
    '';
  const currency = t('currency');
  const hasWhatsapp = /^\d{8,15}$/.test(RESTAURANT.whatsapp);

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const markTouched = (field: FieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleAddClick = () => {
    onAddToCart({
      product,
      sizeId: selectedSize?.id,
      sizeLabel: selectedSize?.label[language],
      extraIds: activeExtras.map((e) => e.id),
      extraLabels: activeExtras.map((e) => e.label[language]),
      unitPrice,
      quantity,
      note: note.trim(),
    });
  };

  const handleConfirm = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setTouched({ name: true, phone: true, address: true });

    if (fieldErrors.name) {
      nameInputRef.current?.focus();
      return;
    }
    if (fieldErrors.phone) {
      phoneInputRef.current?.focus();
      return;
    }
    if (fulfillment === 'delivery' && fieldErrors.address) {
      addressInputRef.current?.focus();
      return;
    }

    const trimmedName = normalizeText(customerName);
    const cleanedPhone = normalizePhone(customerPhone);
    const trimmedAddress = fulfillment === 'delivery' ? normalizeText(address) : '';

    setIsSubmitting(true);
    try {
      const saved = await createRealOrder({
        customerName: trimmedName,
        customerPhone: cleanedPhone,
        fulfillment,
        address: trimmedAddress,
        notes: note.trim(),
        items: [
          {
            productId: product.id,
            name: productName,
            sizeLabel: selectedSize?.label[language],
            extraLabels: activeExtras.map((e) => e.label[language]),
            unitPriceDzd: unitPrice,
            quantity,
            note: note.trim() || undefined,
          },
        ],
        totalDzd: totalPrice,
        language,
      });

      setConfirmedRef(saved.orderCode);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (hasWhatsapp) {
        const lines = [
          `${t('whatsappHeader')} #${saved.orderCode}`,
          '',
          `- ${productName}${selectedSize ? ` (${selectedSize.label[language]})` : ''} × ${quantity}`,
        ];
        if (activeExtras.length > 0) {
          lines.push(
            `${t('extrasTitle')}: ${activeExtras.map((e) => e.label[language]).join('، ')}`
          );
        }
        lines.push(`${t('total')}: ${formatPrice(totalPrice, language)} ${currency}`);
        lines.push(
          `${t('fulfillmentLabel')}: ${
            fulfillment === 'delivery' ? t('deliveryOption') : t('pickupOption')
          }`
        );
        lines.push(`${t('customerName')}: ${trimmedName}`);
        lines.push(`${t('customerPhone')}: ${cleanedPhone}`);
        if (fulfillment === 'delivery') lines.push(`${t('deliveryAddress')}: ${trimmedAddress}`);
        if (note.trim()) lines.push(`${t('orderNotes')}: ${note.trim()}`);

        const link = document.createElement('a');
        link.href = `https://wa.me/${RESTAURANT.whatsapp}?text=${encodeURIComponent(
          lines.join('\n')
        )}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.click();
      }
    } catch {
      setErrorMsg(t('errSaveOrder'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="order-page section-pad" aria-labelledby="order-page-title">
      <div className="order-page-top">
        <button className="back-link" type="button" onClick={onBack}>
          <span className="dir-arrow" aria-hidden="true">
            →
          </span>
          <span>{t('backToMenu')}</span>
        </button>
        <button className="back-link" type="button" onClick={onGoToOrders}>
          <span>{t('navOrders')}</span>
        </button>
      </div>

      {confirmedRef ? (
        <div className="order-confirmation" role="status" aria-live="polite">
          <span className="confirm-icon" aria-hidden="true">
            ✓
          </span>
          <h2>{t('demoConfirmedTitle')}</h2>
          <p className="confirm-ref">
            {t('orderRefLabel')}: <strong dir="ltr">#{confirmedRef}</strong>
          </p>
          <p className="confirm-text">{t('demoConfirmedText')}</p>

          <dl className="confirm-summary">
            <div>
              <dt>{productName}</dt>
              <dd>
                {selectedSize ? `${selectedSize.label[language]} · ` : ''}× {quantity}
              </dd>
            </div>
            {activeExtras.length > 0 && (
              <div>
                <dt>{t('extrasTitle')}</dt>
                <dd>{activeExtras.map((e) => e.label[language]).join('، ')}</dd>
              </div>
            )}
            <div>
              <dt>{t('fulfillmentLabel')}</dt>
              <dd>{fulfillment === 'delivery' ? t('deliveryOption') : t('pickupOption')}</dd>
            </div>
            <div>
              <dt>{t('customerName')}</dt>
              <dd>{normalizeText(customerName)}</dd>
            </div>
            <div>
              <dt>{t('customerPhone')}</dt>
              <dd dir="ltr">{normalizePhone(customerPhone)}</dd>
            </div>
            {fulfillment === 'delivery' && address.trim() && (
              <div>
                <dt>{t('deliveryAddress')}</dt>
                <dd>{normalizeText(address)}</dd>
              </div>
            )}
            {note.trim() && (
              <div>
                <dt>{t('orderNotes')}</dt>
                <dd>{note.trim()}</dd>
              </div>
            )}
            <div className="confirm-total">
              <dt>{t('total')}</dt>
              <dd>
                {formatPrice(totalPrice, language)} {currency}
              </dd>
            </div>
          </dl>

          <div className="confirm-actions">
            <button
              className="button button-gold"
              type="button"
              onClick={() => {
                setConfirmedRef(null);
                setErrorMsg(null);
                setTouched({});
              }}
            >
              {t('newOrderBtn')}
            </button>
            <button className="button button-red" type="button" onClick={onGoToOrders}>
              {t('viewMyOrders')}
            </button>
            <button className="button button-outline-dark" type="button" onClick={onBack}>
              {t('backToMenu')}
            </button>
          </div>
        </div>
      ) : (
        <div className="order-layout">
          <div className="order-media">
            <div className="order-image-frame">
              {safeImg ? (
                <img src={safeImg} alt={productName} />
              ) : (
                <span aria-hidden="true">✳</span>
              )}
              <span className="image-note">{t('illustrativePhoto')}</span>
            </div>
            <p className="order-demo-notice">{t('demoNotice')}</p>
          </div>

          <form className="order-form" onSubmit={handleConfirm} noValidate>
            <div className="order-head">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>{t('orderPageEyebrow')}</span>
              </p>
              <h1 id="order-page-title">{productName}</h1>
              <p className="order-desc">{productDesc}</p>
              <p className="order-subtitle">{t('orderPageSubtitle')}</p>
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <fieldset className="order-fieldset">
                <legend>{t('chooseSize')}</legend>
                <div className="size-options">
                  {product.sizes.map((size) => {
                    const selected = size.id === selectedSize?.id;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        className={`size-option${selected ? ' selected' : ''}`}
                        aria-pressed={selected}
                        onClick={() => setSelectedSizeId(size.id)}
                      >
                        <span>{size.label[language]}</span>
                        <strong>
                          {formatPrice(size.priceDzd, language)} {currency}
                        </strong>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {product.extras && product.extras.length > 0 && (
              <fieldset className="order-fieldset">
                <legend>{t('extrasTitle')}</legend>
                <div className="extras-list">
                  {product.extras.map((extra) => {
                    const checked = selectedExtras.includes(extra.id);
                    return (
                      <label key={extra.id} className={`extra-option${checked ? ' selected' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExtra(extra.id)}
                        />
                        <span>{extra.label[language]}</span>
                        <strong>
                          {extra.priceDzd > 0
                            ? `+${formatPrice(extra.priceDzd, language)} ${currency}`
                            : t('freeLabel')}
                        </strong>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="order-fieldset">
              <span className="order-label">{t('quantity')}</span>
              <div className="order-qty-row">
                <div className="quantity-control order-qty" role="group" aria-label={t('quantity')}>
                  <button
                    type="button"
                    aria-label={t('decreaseQty')}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label={t('increaseQty')}
                    onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  >
                    +
                  </button>
                </div>
                <span className="order-unit-price">
                  {t('unitPriceLabel')}:{' '}
                  <strong>
                    {formatPrice(unitPrice, language)} {currency}
                  </strong>
                </span>
              </div>
            </div>

            <fieldset className="order-fieldset">
              <legend>{t('customerInfoTitle')}</legend>
              <div className="fulfillment-toggle" role="group" aria-label={t('fulfillmentLabel')}>
                <button
                  type="button"
                  className={fulfillment === 'delivery' ? 'selected' : ''}
                  aria-pressed={fulfillment === 'delivery'}
                  onClick={() => setFulfillment('delivery')}
                >
                  {t('deliveryOption')}
                </button>
                <button
                  type="button"
                  className={fulfillment === 'pickup' ? 'selected' : ''}
                  aria-pressed={fulfillment === 'pickup'}
                  onClick={() => setFulfillment('pickup')}
                >
                  {t('pickupOption')}
                </button>
              </div>

              <div className="order-fields-grid">
                <label className="order-field">
                  <span>{t('customerName')} *</span>
                  <input
                    ref={nameInputRef}
                    type="text"
                    required
                    maxLength={ORDER_CONSTRAINTS.NAME_MAX}
                    value={customerName}
                    aria-invalid={Boolean(touched.name && fieldErrors.name)}
                    className={touched.name && fieldErrors.name ? 'is-invalid' : undefined}
                    placeholder={t('customerNamePlaceholder')}
                    onBlur={() => markTouched('name')}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                  {touched.name && fieldErrors.name && (
                    <span className="field-error" role="alert">
                      {t(fieldErrors.name)}
                    </span>
                  )}
                </label>

                <label className="order-field">
                  <span>{t('customerPhone')} *</span>
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    required
                    dir="ltr"
                    maxLength={18}
                    value={customerPhone}
                    aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                    className={touched.phone && fieldErrors.phone ? 'is-invalid' : undefined}
                    placeholder={t('customerPhonePlaceholder')}
                    onBlur={() => markTouched('phone')}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                  {touched.phone && fieldErrors.phone ? (
                    <span className="field-error" role="alert">
                      {t(fieldErrors.phone)}
                    </span>
                  ) : (
                    <span className="field-hint">{t('phoneHint')}</span>
                  )}
                </label>
              </div>

              {fulfillment === 'delivery' && (
                <label className="order-field">
                  <span>{t('deliveryAddress')} *</span>
                  <input
                    ref={addressInputRef}
                    type="text"
                    required
                    maxLength={ORDER_CONSTRAINTS.ADDRESS_MAX}
                    value={address}
                    aria-invalid={Boolean(touched.address && fieldErrors.address)}
                    className={touched.address && fieldErrors.address ? 'is-invalid' : undefined}
                    placeholder={t('deliveryAddressPlaceholder')}
                    onBlur={() => markTouched('address')}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                  {touched.address && fieldErrors.address ? (
                    <span className="field-error" role="alert">
                      {t(fieldErrors.address)}
                    </span>
                  ) : (
                    <span className="field-hint">{t('addressHint')}</span>
                  )}
                </label>
              )}

              <label className="order-field">
                <span>{t('orderNotes')}</span>
                <textarea
                  rows={3}
                  maxLength={ORDER_CONSTRAINTS.NOTES_MAX}
                  value={note}
                  placeholder={t('notesPlaceholder')}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
            </fieldset>

            {errorMsg && (
              <p className="order-error" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="order-summary-bar">
              <div className="order-total-box">
                <span>{t('itemTotal')}</span>
                <strong>
                  {formatPrice(totalPrice, language)} <small>{currency}</small>
                </strong>
              </div>
              <div className="order-cta-group">
                <button
                  className="button button-gold"
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleAddClick}
                >
                  ＋ {t('addToCart')}
                </button>
                <button className="button button-red" type="submit" disabled={isSubmitting}>
                  <span>
                    {isSubmitting
                      ? t('submittingOrder')
                      : hasWhatsapp
                      ? t('confirmOrderWhatsApp')
                      : t('confirmOrderDemo')}
                  </span>
                  {!isSubmitting && (
                    <span className="button-arrow" aria-hidden="true">
                      ↗
                    </span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
