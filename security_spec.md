# Phase 0: Payload-First Security Specification (`Mr. Green's Evo Crush`)

## 1. Data Invariants

1. **Default-Deny Catch-All**: Every path not explicitly matched (`/leaderboards/{boardId}`, `/studentProgress/{userId}`, `/admins/{adminId}`) is denied for both reads and writes.
2. **Verified Authentication Gate**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Leaderboard Singleton & Boundedness (`/leaderboards/{boardId}`)**:
   - Only `boardId == 'top50'` may be accessed (`get`, `create`, `update`). `list` and `delete` (except verified teacher admin) are denied.
   - `entries` must be a `list` with `.size() <= 50`. If non-empty, `entries[0]` is validated as a bounded map with 3-letter uppercase initials (`^[A-Z]{3}$`), non-negative integer `score`, `level`, `masteredCount` (`0..10`), `bestMultiplier` (`1..10`), and `mode` (`'LEVEL'` or `'FREE'`).
   - `updatedBy` must equal `request.auth.uid`.
   - `createdAt` must equal `request.time` on `create` and remain strictly immutable (`incoming().createdAt == existing().createdAt`) on `update`.
   - `updatedAt` must equal `request.time` on both `create` and `update`.
   - Zero PII is stored in `/leaderboards/top50` (only 3-letter arcade initials).
4. **Student Progress Isolation (`/studentProgress/{userId}`)**:
   - Strictly isolated to the owner (`request.auth.uid == userId`) or verified teacher admin.
   - `ownerId` must equal `request.auth.uid` on `create` and remain immutable on `update`.
   - No `list` queries permitted.
5. **Admin Registry Protection (`/admins/{adminId}`)**:
   - Client writes (`create`, `update`, `delete`) to `/admins/{adminId}` are unconditionally denied (`false`) to prevent self-assigned privilege escalation. Bootstrapped teacher admin (`mrcam32az@gmail.com`) additionally requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated Write**: `auth = null` attempting `setDoc('/leaderboards/top50', ...)` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `auth = { uid: 'u1', token: { email: 'mrcam32az@gmail.com', email_verified: false } }` attempting admin delete or score write -> `PERMISSION_DENIED`.
3. **ID Poisoning on Leaderboard**: Authenticated user writing to `/leaderboards/ rogue_board_id_123` -> `PERMISSION_DENIED` (`boardId == 'top50'` enforced).
4. **Unbounded Array Exhaustion (Denial of Wallet)**: `entries` array with 51 items (`size() > 50`) -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Payload containing `{ boardName, entries, updatedBy, createdAt, updatedAt, isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects unknown keys).
6. **Identity Spoofing (`updatedBy`)**: `auth.uid = 'userA'` writing `updatedBy: 'userB'` -> `PERMISSION_DENIED`.
7. **Forged Client Timestamp**: `createdAt` or `updatedAt` set to past/future timestamp instead of `request.time` -> `PERMISSION_DENIED`.
8. **Immutable `createdAt` Tampering on Update**: Modifying `createdAt` during an update to `/leaderboards/top50` -> `PERMISSION_DENIED`.
9. **Malformed Initials / Value Poisoning**: `entries[0].initials = 'TOOLONG'` or lowercase `'abc'` -> `PERMISSION_DENIED` (`matches('^[A-Z]{3}$')` enforced).
10. **Cross-Student Progress Snooping (PII / Privacy Leak)**: `auth.uid = 'userA'` attempting `getDoc('/studentProgress/userB')` -> `PERMISSION_DENIED`.
11. **Student Progress Owner Swap**: Updating `ownerId` in `/studentProgress/userA` to `'userB'` -> `PERMISSION_DENIED`.
12. **Self-Privilege Escalation**: `auth.uid = 'userA'` attempting `setDoc('/admins/userA', { uid: 'userA' })` -> `PERMISSION_DENIED`.
