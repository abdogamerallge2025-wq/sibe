# Security Specification — Pizzeria El Bahja Orders

## Data Invariants
1. Every document under `/orders/{orderId}` must have a valid document ID (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
2. Orders may be created by real customers (either signed in with matching `ownerId == request.auth.uid`, or guests with `ownerId == null`).
3. Every order MUST start with `status == 'new'`, `createdAt == request.time`, and `updatedAt == request.time`.
4. Customer PII (`customerPhone`, `address`) is NEVER readable by anonymous users or other customers. Only verified admins (`abdogamerallge2025@gmail.com` with `email_verified == true` or a document in `/admins/{uid}`) or the authenticated owner (`resource.data.ownerId == request.auth.uid`) may `get` or `list` an order.
5. `items` is strictly bounded (`1..20`) and validated so the first element is a map with allowed keys only.
6. Only verified admins can update an order, and only `status` and `updatedAt` may change (preserving `createdAt`, `ownerId`, `totalDzd`, `items`, and customer details as immutable).
7. `/admins/{adminId}` is read-only for clients (`allow write: if false`).

## The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow field on create**: `{ ..., isPaid: true }` — rejected by `keys().hasOnly(...)`.
2. **Pre-approved status on create**: `{ ..., status: 'delivered' }` — rejected by `status == 'new'`.
3. **Spoofed ownerId on create (signed in as A, claims B)**: `{ ..., ownerId: 'user-B' }` — rejected by `ownerId == request.auth.uid`.
4. **Spoofed ownerId on create (guest sets non-null UID)**: `{ ..., ownerId: 'user-A' }` — rejected by guest `ownerId == null`.
5. **Forged client timestamp**: `{ ..., createdAt: Timestamp.fromDate(new Date('2020-01-01')) }` — rejected by `createdAt == request.time`.
6. **Invalid Algerian phone number**: `{ ..., customerPhone: '12345' }` — rejected by regex `^(\+213|0)[567][0-9]{8}$`.
7. **Empty address on delivery order**: `{ ..., fulfillment: 'delivery', address: '' }` — rejected by delivery address size check.
8. **Oversized string poisoning**: `{ ..., notes: 'x'.repeat(2000) }` — rejected by `notes.size() <= 400`.
9. **Unbounded items array**: `{ ..., items: Array(25).fill(...) }` — rejected by `items.size() <= 20`.
10. **Blanket list query by anonymous or non-owner**: `getDocs(collection(db, 'orders'))` without owner scope — rejected by `allow list`.
11. **Admin email spoof without verification**: `email: 'abdogamerallge2025@gmail.com', email_verified: false` — rejected by `email_verified == true`.
12. **Tampering totalDzd or immutable fields on update**: `updateDoc(orderRef, { totalDzd: 1, updatedAt: serverTimestamp() })` — rejected by `affectedKeys().hasOnly(['status', 'updatedAt'])`.
