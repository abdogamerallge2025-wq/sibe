import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase.ts';
import type { Language } from '../data/restaurant.ts';

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
export type FulfillmentType = 'delivery' | 'pickup';

export interface OrderItemInput {
  productId: string;
  name: string;
  sizeLabel?: string;
  extraLabels?: string[];
  unitPriceDzd: number;
  quantity: number;
  note?: string;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  address: string;
  notes: string;
  items: OrderItemInput[];
  totalDzd: number;
  language: Language;
}

export interface StoredOrder {
  id: string;
  orderCode: string;
  ownerId: string | null;
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  address: string;
  notes: string;
  items: OrderItemInput[];
  totalDzd: number;
  status: OrderStatus;
  language: Language;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

/* Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules */
export const ORDER_CONSTRAINTS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  PHONE_REGEX: /^(\+213|0)[567][0-9]{8}$/,
  ADDRESS_MIN_DELIVERY: 5,
  ADDRESS_MAX: 240,
  NOTES_MAX: 400,
  MAX_ITEMS: 20,
} as const;

export type OrderValidationErrors = {
  name?: 'errNameRequired' | 'errNameFormat';
  phone?: 'errPhoneInvalid' | 'errPhoneFake';
  address?: 'errAddressRequired' | 'errAddressQuality';
};

export function normalizePhone(raw: string): string {
  const withAsciiDigits = raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  const compact = withAsciiDigits.replace(/[\s\-().]/g, '');
  if (compact.startsWith('00213')) {
    return `+213${compact.slice(5)}`;
  }
  if (compact.startsWith('213') && compact.length === 12) {
    return `+${compact}`;
  }
  return compact;
}

export function normalizeText(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function validateCustomerName(raw: string): 'errNameRequired' | 'errNameFormat' | undefined {
  const cleaned = normalizeText(raw);
  if (cleaned.length < ORDER_CONSTRAINTS.NAME_MIN) return 'errNameRequired';
  if (cleaned.length > ORDER_CONSTRAINTS.NAME_MAX) return 'errNameFormat';
  if (!/^[\p{L}\s'-]+$/u.test(cleaned)) return 'errNameFormat';
  const letters = cleaned.match(/[\p{L}]/gu) ?? [];
  if (letters.length < 2) return 'errNameFormat';
  /* Reject repeated single-letter junk like "aaaa" or "ببب" */
  const uniqueLetters = new Set(letters.map((ch) => ch.toLocaleLowerCase()));
  if (letters.length >= 3 && uniqueLetters.size < 2) return 'errNameFormat';
  return undefined;
}

export function validateAlgerianPhone(raw: string): 'errPhoneInvalid' | 'errPhoneFake' | undefined {
  const cleaned = normalizePhone(raw);
  if (!ORDER_CONSTRAINTS.PHONE_REGEX.test(cleaned)) return 'errPhoneInvalid';
  /* Extract the last 8 subscriber digits to catch obvious fake/dummy numbers */
  const subscriber = cleaned.slice(-8);
  const uniqueDigits = new Set(subscriber.split(''));
  if (uniqueDigits.size <= 1) return 'errPhoneFake';
  if (
    subscriber === '12345678' ||
    subscriber === '87654321' ||
    subscriber === '01234567' ||
    subscriber === '98765432' ||
    subscriber === '12341234' ||
    subscriber === '00001111'
  ) {
    return 'errPhoneFake';
  }
  return undefined;
}

export function validateDeliveryAddress(
  raw: string
): 'errAddressRequired' | 'errAddressQuality' | undefined {
  const cleaned = normalizeText(raw);
  if (cleaned.length < ORDER_CONSTRAINTS.ADDRESS_MIN_DELIVERY) return 'errAddressRequired';
  if (cleaned.length > ORDER_CONSTRAINTS.ADDRESS_MAX) return 'errAddressQuality';
  const letters = cleaned.match(/[\p{L}]/gu) ?? [];
  if (letters.length < 4) return 'errAddressQuality';
  const uniqueLetters = new Set(letters.map((ch) => ch.toLocaleLowerCase()));
  if (uniqueLetters.size < 3) return 'errAddressQuality';
  return undefined;
}

export function isValidDeliveryAddress(raw: string): boolean {
  return validateDeliveryAddress(raw) === undefined;
}

export function validateOrderFields(fields: {
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  address: string;
}): OrderValidationErrors {
  const errors: OrderValidationErrors = {};
  const nameErr = validateCustomerName(fields.customerName);
  if (nameErr) errors.name = nameErr;

  const phoneErr = validateAlgerianPhone(fields.customerPhone);
  if (phoneErr) errors.phone = phoneErr;

  if (fields.fulfillment === 'delivery') {
    const addrErr = validateDeliveryAddress(fields.address);
    if (addrErr) errors.address = addrErr;
  }
  return errors;
}

export function generateOrderCode(): string {
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  const timePart = Date.now().toString(36).slice(-3).toUpperCase();
  return `EB-${timePart}${randomPart}`;
}

export async function checkIsAdminUser(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
  }
}

export async function createRealOrder(input: CreateOrderInput): Promise<{
  id: string;
  orderCode: string;
}> {
  const validationErrors = validateOrderFields(input);
  if (validationErrors.name || validationErrors.phone || validationErrors.address) {
    throw new Error('INVALID_ORDER_FIELDS');
  }

  const cleanedPhone = normalizePhone(input.customerPhone);
  const trimmedName = normalizeText(input.customerName).slice(0, ORDER_CONSTRAINTS.NAME_MAX);
  const trimmedAddress =
    input.fulfillment === 'delivery'
      ? normalizeText(input.address).slice(0, ORDER_CONSTRAINTS.ADDRESS_MAX)
      : '';
  const trimmedNotes = input.notes.trim().slice(0, ORDER_CONSTRAINTS.NOTES_MAX);

  const sanitizedItems = input.items.slice(0, ORDER_CONSTRAINTS.MAX_ITEMS).map((item) => {
    const clean: OrderItemInput = {
      productId: item.productId.slice(0, 80),
      name: item.name.slice(0, 120),
      unitPriceDzd: Math.round(item.unitPriceDzd),
      quantity: Math.min(50, Math.max(1, Math.round(item.quantity))),
    };
    if (item.sizeLabel) clean.sizeLabel = item.sizeLabel.slice(0, 40);
    if (item.extraLabels && item.extraLabels.length > 0) {
      clean.extraLabels = item.extraLabels.slice(0, 10).map((label) => label.slice(0, 60));
    }
    if (item.note && item.note.trim()) clean.note = item.note.trim().slice(0, 240);
    return clean;
  });

  const orderCode = generateOrderCode();
  const payload = {
    orderCode,
    ownerId: auth.currentUser ? auth.currentUser.uid : null,
    customerName: trimmedName,
    customerPhone: cleanedPhone,
    fulfillment: input.fulfillment,
    address: trimmedAddress,
    notes: trimmedNotes,
    items: sanitizedItems,
    totalDzd: Math.round(input.totalDzd),
    status: 'new' as OrderStatus,
    language: input.language,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, 'orders'), payload);
    return { id: ref.id, orderCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'orders');
  }
}

export function subscribeToOrders(
  options: { isAdmin: boolean; uid: string },
  onData: (orders: StoredOrder[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'orders';
  const baseQuery = options.isAdmin
    ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(50))
    : query(
        collection(db, path),
        where('ownerId', '==', options.uid),
        orderBy('createdAt', 'desc'),
        limit(30)
      );

  return onSnapshot(
    baseQuery,
    (snapshot) => {
      const orders: StoredOrder[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          orderCode: String(data.orderCode ?? ''),
          ownerId: typeof data.ownerId === 'string' ? data.ownerId : null,
          customerName: String(data.customerName ?? ''),
          customerPhone: String(data.customerPhone ?? ''),
          fulfillment: data.fulfillment === 'pickup' ? 'pickup' : 'delivery',
          address: String(data.address ?? ''),
          notes: String(data.notes ?? ''),
          items: Array.isArray(data.items) ? (data.items as OrderItemInput[]) : [],
          totalDzd: Number(data.totalDzd ?? 0),
          status: (data.status as OrderStatus) ?? 'new',
          language: data.language === 'fr' ? 'fr' : 'ar',
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });
      onData(orders);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
