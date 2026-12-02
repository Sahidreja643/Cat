# OLIVIA Security Specification

## 1. Data Invariants
1. **Super Admin Authority**: Only Firebase Auth UID `vPdAZAu0WZcvv3miSOAuu6jK1UO2` holds `super_admin` authority and can promote or demote `admin` users. The Super Admin can never be demoted.
2. **Role Immutability for Members & Admins**: No user can set `role: "admin"` or `role: "super_admin"` at registration (unless UID matches Super Admin), and no user can modify their own `role` or `userId`.
3. **PII Isolation**: User documents (`users/{uid}`) contain private email and phone numbers and are readable only by the document owner (`request.auth.uid == uid`) or verified Admins.
4. **Public Cat Privacy**: Public visitors can read `cats/{catId}` ONLY via single-document `get` when `isPublic == true` and `moderationStatus != 'removed'`. Collection `list` on `cats` is restricted strictly to the owner (`ownerUid == request.auth.uid`) or Admins.
5. **Immutable & Monotonic IDs**: `userId` and `catId` (`241800xx`) cannot be chosen arbitrarily or mutated after creation. Separate counters (`counters/userIds` and `counters/catIds`) increment strictly by `+1` inside atomic transactions.
6. **Username Uniqueness**: `usernames/{usernameLowercase}` enforces case-insensitive uniqueness via `create` (fails if already exists) and atomic ownership verification (`uid == request.auth.uid`).

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Self-Privilege Escalation on Create**: Member creates `users/{uid}` with `role: "admin"` or `role: "super_admin"`.
2. **Self-Role Update**: Member updates own `users/{uid}` changing `role` to `"admin"`.
3. **Admin Demotes Super Admin**: Normal `admin` updates `users/vPdAZAu0WZcvv3miSOAuu6jK1UO2` changing `role` to `"member"`.
4. **Admin Promotes Member**: Normal `admin` (not Super Admin) updates another user's `role` to `"admin"`.
5. **User ID Tampering**: Member updates `users/{uid}` changing `userId` from `"24180001"` to `"24180099"`.
6. **PII Read Leak**: Signed-in member calls `getDoc` on another user's `users/{otherUid}` document.
7. **Blanket User List Scraping**: Signed-in member calls `getDocs(collection(db, "users"))`.
8. **Private Cat Access**: Unauthenticated or non-owner user reads `cats/{catId}` where `isPublic == false`.
9. **Cat Owner Spoofing**: User creates `cats/{catId}` with `ownerUid: "someone_else_uid"`.
10. **Cat ID Mutation**: Cat owner updates `cats/{catId}` changing `catId` or `ownerUid` or `createdAt`.
11. **Counter Reset / Arbitary Counter Write**: User directly sets `counters/catIds` `lastSequence` to `0` or `99999` outside a valid `+1` transaction.
12. **Shadow / Ghost Field Injection**: User includes unexpected extra field `isVerifiedAdmin: true` in `users/{uid}` or `cats/{catId}` write.
