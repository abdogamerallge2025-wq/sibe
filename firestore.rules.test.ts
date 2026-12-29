/**
 * Security test specification for Pizzeria El Bahja Firestore rules.
 * Mirrors the "Dirty Dozen" payloads documented in security_spec.md.
 * Run with @firebase/rules-unit-testing against the Firestore emulator.
 */

export const VALID_ALGERIAN_PHONE_REGEX = /^(\+213|0)[567][0-9]{8}$/;
export const ORDER_CODE_REGEX = /^[A-Z0-9-]+$/;

export const DIRTY_DOZEN_CASES = [
  { name: '1. Shadow field on create (isPaid: true)', expected: 'PERMISSION_DENIED' },
  { name: '2. Pre-approved status on create (delivered)', expected: 'PERMISSION_DENIED' },
  { name: '3. Spoofed ownerId on create (signed-in mismatch)', expected: 'PERMISSION_DENIED' },
  { name: '4. Guest sets non-null ownerId on create', expected: 'PERMISSION_DENIED' },
  { name: '5. Forged client timestamp on create', expected: 'PERMISSION_DENIED' },
  { name: '6. Invalid Algerian phone number', expected: 'PERMISSION_DENIED' },
  { name: '7. Empty address on delivery order', expected: 'PERMISSION_DENIED' },
  { name: '8. Oversized notes string (> 400 chars)', expected: 'PERMISSION_DENIED' },
  { name: '9. Unbounded items array (> 20 items)', expected: 'PERMISSION_DENIED' },
  { name: '10. Blanket list query by anonymous/non-owner', expected: 'PERMISSION_DENIED' },
  { name: '11. Admin email spoof with email_verified: false', expected: 'PERMISSION_DENIED' },
  { name: '12. Update tampering totalDzd or immutable fields', expected: 'PERMISSION_DENIED' },
] as const;
