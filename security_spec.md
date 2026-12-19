# Kar Işığı · Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` deny all reads and writes.
2. **Owner-Only Isolation**: A user can only `get`, `create`, `update`, or `delete` `/users/{userId}` and `/users/{userId}/presets/{presetId}` when `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.uid == userId`.
3. **Master Gate on Subcollections**: Every preset under `/users/{userId}/presets/{presetId}` requires parent `/users/{userId}` to exist and belong to `request.auth.uid`.
4. **Immutable Ownership & Timestamps**: `ownerId` must equal `request.auth.uid` on create and remain immutable on update; `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on every write.
5. **Strict Key & Size Guards**: No shadow/ghost fields (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), strict ID regex (`^[a-zA-Z0-9_\-]+$`, `<= 128`), and strict `.size()` limits on every string and map.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read of `/users/u1`**: `auth = null`, `get(/users/u1)` -> DENIED.
2. **Cross-user read of `/users/u2`**: `auth.uid = 'u1'`, `get(/users/u2)` -> DENIED.
3. **Unverified email write**: `auth.uid = 'u1'`, `email_verified = false`, `create(/users/u1)` -> DENIED.
4. **Identity spoofing on create**: `auth.uid = 'u1'`, `create(/users/u1, { ownerId: 'u2', ... })` -> DENIED.
5. **Shadow / ghost field injection**: `create(/users/u1, { ownerId: 'u1', language: 'tr', snow: true, createdAt: serverTimestamp, updatedAt: serverTimestamp, isAdmin: true })` -> DENIED.
6. **ID poisoning (oversized or invalid path ID)**: `create(/users/u1/presets/../../bad$id)` -> DENIED.
7. **Forged client timestamp**: `create(/users/u1, { ..., createdAt: Timestamp(2020-01-01) })` -> DENIED.
8. **Mutating immutable `createdAt` or `ownerId` on update**: `update(/users/u1, { ownerId: 'u2' })` -> DENIED.
9. **Value poisoning (`language` > 20 chars or non-string)**: `update(/users/u1, { language: 'a'.repeat(500), updatedAt: serverTimestamp })` -> DENIED.
10. **Orphaned preset write (parent `/users/u1` does not exist)**: `create(/users/u1/presets/p1)` without parent -> DENIED.
11. **Oversized preset `name` (> 64 chars) or invalid `tone` map (> 24 keys)**: `create(/users/u1/presets/p1, { name: 'x'.repeat(200), ... })` -> DENIED.
12. **Blanket list query across another user's presets**: `auth.uid = 'u1'`, `list(/users/u2/presets)` -> DENIED.
