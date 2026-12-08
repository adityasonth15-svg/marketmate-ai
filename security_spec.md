# MarketMate AI — Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. Every business profile at `/businesses/{userId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`. Listing `/businesses` is strictly forbidden.
2. Every subcollection document (`campaigns`, `contentItems`, `offers`, `assistantMessages`) requires the parent `/businesses/{userId}` document to exist (Master Gate) and must carry `ownerId == request.auth.uid` and `businessId == userId`.
3. `ownerId`, `businessId`, and `createdAt` are immutable after document creation.
4. All `createdAt` and `updatedAt` timestamps must equal `request.time` (server timestamps only).
5. Completed campaigns (`status == 'Completed'`) are terminal and cannot be modified via `update`.
6. Every string and array enforces strict upper length bounds matching `firebase-blueprint.json`, and all document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars).

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)

1. **Cross-Tenant Read**: User B attempts `get` on `/businesses/userA`.
2. **Collection Enumeration**: Authenticated user attempts `list` on `/businesses`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` creates `/businesses/{uid}`.
4. **Identity Spoofing on Create**: User A creates `/businesses/userA/campaigns/c1` with `{ ownerId: "userB", businessId: "userA", ... }`.
5. **Orphaned Subcollection Write**: User A creates `/businesses/userA/campaigns/c1` before `/businesses/userA` exists.
6. **Shadow Field Injection**: User A creates `/businesses/userA` with an unexpected extra key `isAdmin: true`.
7. **Immutable Field Tampering**: User A updates `/businesses/userA/campaigns/c1` attempting to modify `createdAt` or `ownerId`.
8. **Client Timestamp Forgery**: User A creates `/businesses/userA` with `createdAt` set to a past timestamp instead of `serverTimestamp()`.
9. **Terminal State Mutation**: User A attempts to `update` a campaign whose existing `status` is `'Completed'`.
10. **ID Poisoning**: User A attempts to create `/businesses/userA/campaigns/../../evil` or a 200-character ID.
11. **Value Poisoning (Oversized String)**: User A updates `caption` on a content item with a 10,000-character string exceeding `maxLength: 3000`.
12. **Array Overflow**: User A updates `preferredPlatforms` with an invalid platform string or > 6 elements.
