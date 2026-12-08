/**
 * Security Rules Verification Specification for MarketMate AI.
 * Each test case verifies one of the "Dirty Dozen" adversarial payloads
 * documented in security_spec.md against firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  actorUid: string | null;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Cross-Tenant Business Profile Read',
    operation: 'get',
    path: '/businesses/userA',
    actorUid: 'userB',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Blanket Businesses Collection List',
    operation: 'list',
    path: '/businesses',
    actorUid: 'userA',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Business Create',
    operation: 'create',
    path: '/businesses/userA',
    actorUid: 'userA',
    emailVerified: false,
    payload: { ownerId: 'userA', businessName: 'Cafe Luna' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity Spoofing on Campaign Create',
    operation: 'create',
    path: '/businesses/userA/campaigns/camp_01',
    actorUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userB', businessId: 'userA', name: 'Spoofed' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Orphaned Campaign Without Parent Business',
    operation: 'create',
    path: '/businesses/userNoBiz/campaigns/camp_01',
    actorUid: 'userNoBiz',
    emailVerified: true,
    payload: { ownerId: 'userNoBiz', businessId: 'userNoBiz', name: 'Orphan' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection (isAdmin)',
    operation: 'create',
    path: '/businesses/userA',
    actorUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', businessName: 'Shop', isAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable ownerId Mutation on Update',
    operation: 'update',
    path: '/businesses/userA/campaigns/camp_01',
    actorUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userB' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client Timestamp Forgery on Create',
    operation: 'create',
    path: '/businesses/userA',
    actorUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Terminal State Mutation on Completed Campaign',
    operation: 'update',
    path: '/businesses/userA/campaigns/camp_completed',
    actorUid: 'userA',
    emailVerified: true,
    payload: { status: 'Active' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path ID Poisoning',
    operation: 'create',
    path: '/businesses/userA/campaigns/' + 'a'.repeat(160),
    actorUid: 'userA',
    emailVerified: true,
    payload: { ownerId: 'userA', businessId: 'userA', name: 'Long ID' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Oversized Caption Value Poisoning',
    operation: 'update',
    path: '/businesses/userA/contentItems/content_01',
    actorUid: 'userA',
    emailVerified: true,
    payload: { caption: 'x'.repeat(5000) },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Invalid Platform Array Injection',
    operation: 'update',
    path: '/businesses/userA',
    actorUid: 'userA',
    emailVerified: true,
    payload: { preferredPlatforms: ['TikTok', 'UnknownPlatform'] },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
