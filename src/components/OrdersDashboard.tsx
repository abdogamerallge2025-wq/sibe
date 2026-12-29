import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { formatPrice, translations, type Language, type TranslationKey } from '../data/restaurant.ts';
import { auth, signInWithGoogle, signOutUser } from '../lib/firebase.ts';
import {
  checkIsAdminUser,
  deleteOrder,
  subscribeToOrders,
  updateOrderStatus,
  type OrderStatus,
  type StoredOrder,
} from '../lib/orders.ts';

interface OrdersDashboardProps {
  language: Language;
  onBackToMenu: () => void;
}

const STATUS_LIST: OrderStatus[] = ['new', 'preparing', 'ready', 'delivered', 'cancelled'];

function statusLabelKey(status: OrderStatus): TranslationKey {
  switch (status) {
    case 'new':
      return 'statusNew';
    case 'preparing':
      return 'statusPreparing';
    case 'ready':
      return 'statusReady';
    case 'delivered':
      return 'statusDelivered';
    case 'cancelled':
      return 'statusCancelled';
  }
}

export function OrdersDashboard({ language, onBackToMenu }: OrdersDashboardProps) {
  const t = (key: TranslationKey): string => translations[language][key];

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const adminFlag = await checkIsAdminUser();
          setIsAdmin(adminFlag);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
        setOrders([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    setLoadingOrders(true);
    setErrorText(null);
    const unsub = subscribeToOrders(
      { isAdmin, uid },
      (list) => {
        setOrders(list);
        setLoadingOrders(false);
      },
      () => {
        setErrorText(t('errSaveOrder'));
        setLoadingOrders(false);
      }
    );
    return unsub;
  }, [authReady, isAdmin, uid]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  const formatTimestamp = (order: StoredOrder): string => {
    const ts = order.createdAt;
    if (!ts || typeof ts.toDate !== 'function') return '—';
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-DZ' : 'fr-DZ', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(ts.toDate());
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setBusyOrderId(orderId);
    try {
      await updateOrderStatus(orderId, status);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDelete = async (orderId: string) => {
    setBusyOrderId(orderId);
    try {
      await deleteOrder(orderId);
      setConfirmDeleteId(null);
    } finally {
      setBusyOrderId(null);
    }
  };

  return (
    <section className="order-page section-pad" aria-labelledby="orders-dashboard-title">
      <div className="order-page-top">
        <button className="back-link" type="button" onClick={onBackToMenu}>
          <span className="dir-arrow" aria-hidden="true">
            →
          </span>
          <span>{t('backToMenu')}</span>
        </button>

        {user && (
          <div className="orders-user-bar">
            <span className="demo-badge">
              {isAdmin ? t('ordersAdminBadge') : t('ordersCustomerBadge')}
            </span>
            <button className="back-link" type="button" onClick={() => void signOutUser()}>
              {t('signOut')}
            </button>
          </div>
        )}
      </div>

      <div className="orders-header">
        <p className="eyebrow">
          <span className="eyebrow-line" aria-hidden="true" />
          <span>{t('ordersPageEyebrow')}</span>
        </p>
        <h1 id="orders-dashboard-title">{t('ordersPageTitle')}</h1>
      </div>

      {!authReady ? (
        <div className="menu-empty">
          <p>{t('loadingOrders')}</p>
        </div>
      ) : !user ? (
        <div className="auth-card">
          <span className="empty-icon" aria-hidden="true">
            ✳
          </span>
          <h2>{t('signInPromptTitle')}</h2>
          <p>{t('signInPromptText')}</p>
          <button
            className="button button-red"
            type="button"
            onClick={() => void signInWithGoogle()}
          >
            {t('signInGoogle')}
          </button>
        </div>
      ) : (
        <>
          <div className="category-list orders-filter-bar" role="group">
            <button
              type="button"
              className={`category-chip${statusFilter === 'all' ? ' selected' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              {t('filterAllOrders')} ({orders.length})
            </button>
            {STATUS_LIST.map((st) => {
              const count = orders.filter((o) => o.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  className={`category-chip${statusFilter === st ? ' selected' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {t(statusLabelKey(st))} ({count})
                </button>
              );
            })}
          </div>

          {errorText && (
            <p className="order-error" role="alert">
              {errorText}
            </p>
          )}

          {loadingOrders ? (
            <div className="menu-empty">
              <p>{t('loadingOrders')}</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="menu-empty">
              <span className="empty-icon" aria-hidden="true">
                ✳
              </span>
              <p>{t('noOrdersYet')}</p>
            </div>
          ) : (
            <div className="orders-list">
              {filteredOrders.map((order) => (
                <article className="order-card-admin" key={order.id}>
                  <div className="order-card-top">
                    <div>
                      <strong className="order-code" dir="ltr">
                        #{order.orderCode}
                      </strong>
                      <small className="order-date">{formatTimestamp(order)}</small>
                    </div>
                    <span className={`status-badge status-${order.status}`}>
                      {t(statusLabelKey(order.status))}
                    </span>
                  </div>

                  <div className="order-card-meta">
                    <span>
                      <strong>{order.customerName}</strong>
                    </span>
                    <a dir="ltr" href={`tel:${order.customerPhone}`} className="order-phone-link">
                      {order.customerPhone}
                    </a>
                    <span>
                      {order.fulfillment === 'delivery'
                        ? `${t('deliveryOption')}: ${order.address}`
                        : t('pickupOption')}
                    </span>
                  </div>

                  <ul className="order-card-items">
                    {order.items.map((item, idx) => (
                      <li key={`${order.id}-${idx}`}>
                        <span>
                          {item.name}
                          {item.sizeLabel ? ` (${item.sizeLabel})` : ''} × {item.quantity}
                          {item.extraLabels && item.extraLabels.length > 0
                            ? ` — ${item.extraLabels.join('، ')}`
                            : ''}
                        </span>
                        <strong>
                          {formatPrice(item.unitPriceDzd * item.quantity, language)} {t('currency')}
                        </strong>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <p className="order-card-notes">
                      <strong>{t('orderNotes')}:</strong> {order.notes}
                    </p>
                  )}

                  <div className="order-card-footer">
                    <div className="order-card-total">
                      <span>{t('total')}</span>
                      <strong>
                        {formatPrice(order.totalDzd, language)} {t('currency')}
                      </strong>
                    </div>

                    {isAdmin && (
                      <div className="status-actions">
                        <select
                          aria-label={t('ordersPageTitle')}
                          value={order.status}
                          disabled={busyOrderId === order.id}
                          onChange={(e) =>
                            void handleStatusChange(order.id, e.target.value as OrderStatus)
                          }
                        >
                          {STATUS_LIST.map((st) => (
                            <option key={st} value={st}>
                              {t(statusLabelKey(st))}
                            </option>
                          ))}
                        </select>

                        {confirmDeleteId === order.id ? (
                          <>
                            <button
                              type="button"
                              className="cart-remove"
                              disabled={busyOrderId === order.id}
                              onClick={() => void handleDelete(order.id)}
                            >
                              {t('confirmDeleteBtn')}
                            </button>
                            <button
                              type="button"
                              className="cancel-inline-btn"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              {t('cancelBtn')}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="cart-remove"
                            onClick={() => setConfirmDeleteId(order.id)}
                          >
                            {t('deleteOrderBtn')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
