/**
 * Phase 0 Payload-First Security Test Specification for OLIVIA Firestore Rules.
 * Documents the 12 adversarial "Dirty Dozen" payloads verified against DRAFT_firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actorUid: string | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Privilege Escalation on Create',
    collection: 'users/attacker_uid',
    operation: 'create',
    actorUid: 'attacker_uid',
    payload: { role: 'admin', userId: '24180001' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Role Update',
    collection: 'users/member_uid',
    operation: 'update',
    actorUid: 'member_uid',
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Admin Demotes Super Admin',
    collection: 'users/vPdAZAu0WZcvv3miSOAuu6jK1UO2',
    operation: 'update',
    actorUid: 'normal_admin_uid',
    payload: { role: 'member' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Normal Admin Promotes Member',
    collection: 'users/member_uid',
    operation: 'update',
    actorUid: 'normal_admin_uid',
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'User ID Tampering',
    collection: 'users/member_uid',
    operation: 'update',
    actorUid: 'member_uid',
    payload: { userId: '24180099' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'PII Read Leak',
    collection: 'users/victim_uid',
    operation: 'get',
    actorUid: 'attacker_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Blanket User List Scraping',
    collection: 'users',
    operation: 'list',
    actorUid: 'member_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Private Cat Access',
    collection: 'cats/24180001',
    operation: 'get',
    actorUid: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Cat Owner Spoofing',
    collection: 'cats/24180002',
    operation: 'create',
    actorUid: 'attacker_uid',
    payload: { catId: '24180002', ownerUid: 'victim_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Cat ID Mutation',
    collection: 'cats/24180001',
    operation: 'update',
    actorUid: 'owner_uid',
    payload: { catId: '24180088' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Counter Reset / Arbitrary Write',
    collection: 'counters/catIds',
    operation: 'update',
    actorUid: 'attacker_uid',
    payload: { lastSequence: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Shadow Ghost Field Injection',
    collection: 'cats/24180003',
    operation: 'create',
    actorUid: 'owner_uid',
    payload: { catId: '24180003', isVerifiedByOlivia: true },
    expected: 'PERMISSION_DENIED',
  },
];
