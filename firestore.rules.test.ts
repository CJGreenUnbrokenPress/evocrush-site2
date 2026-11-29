/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
/**
 * Phase 0 Adversarial Security Test Suite ("Dirty Dozen" Verification)
 * Verifies that all 12 adversarial payloads in security_spec.md are rejected
 * with PERMISSION_DENIED by firestore.rules.
 */

export interface SimulatedAuth {
  uid: string;
  email?: string;
  email_verified?: boolean;
}

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: "get" | "list" | "create" | "update" | "delete";
  path: string;
  auth: SimulatedAuth | null;
  payload?: Record<string, unknown>;
  expectedResult: "PERMISSION_DENIED";
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: "Unauthenticated Write to Top 50 Leaderboard",
    operation: "create",
    path: "/leaderboards/top50",
    auth: null,
    payload: {
      boardName: "Mr Greens Evo Crush Top 50",
      entries: [],
      updatedBy: "anon",
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 2,
    name: "Unverified Email Spoof Against Admin Delete",
    operation: "delete",
    path: "/leaderboards/top50",
    auth: {
      uid: "spoof_1",
      email: "mrcam32az@gmail.com",
      email_verified: false,
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 3,
    name: "ID Poisoning on Non-Canonical Leaderboard Path",
    operation: "create",
    path: "/leaderboards/rogue_board_999",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      boardName: "Rogue",
      entries: [],
      updatedBy: "student_1",
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 4,
    name: "Unbounded Array Exhaustion (51 Leaderboard Entries > Max 50)",
    operation: "update",
    path: "/leaderboards/top50",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      boardName: "Mr Greens Evo Crush Top 50",
      entries: new Array(51).fill({ initials: "EVO", score: 100 }),
      updatedBy: "student_1",
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 5,
    name: "Shadow / Ghost Field Injection (isVerified: true)",
    operation: "update",
    path: "/leaderboards/top50",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      boardName: "Mr Greens Evo Crush Top 50",
      entries: [],
      updatedBy: "student_1",
      isVerified: true,
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 6,
    name: "Identity Spoofing (updatedBy Mismatch)",
    operation: "update",
    path: "/leaderboards/top50",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      boardName: "Mr Greens Evo Crush Top 50",
      entries: [],
      updatedBy: "student_2",
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 7,
    name: "Forged Client Timestamp Instead of request.time",
    operation: "create",
    path: "/leaderboards/top50",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      boardName: "Mr Greens Evo Crush Top 50",
      entries: [],
      updatedBy: "student_1",
      createdAt: "1999-01-01T00:00:00Z",
      updatedAt: "1999-01-01T00:00:00Z",
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 8,
    name: "Immutable createdAt Tampering on Update",
    operation: "update",
    path: "/leaderboards/top50",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      boardName: "Mr Greens Evo Crush Top 50",
      entries: [],
      updatedBy: "student_1",
      createdAt: "NEW_FORGED_TIME",
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 9,
    name: "Value Poisoning on 3-Letter Initials (Invalid Lowercase / Length)",
    operation: "update",
    path: "/leaderboards/top50",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      boardName: "Mr Greens Evo Crush Top 50",
      entries: [
        {
          id: "e1",
          initials: "bad_initials",
          score: 500,
          level: 1,
          masteredCount: 2,
          bestMultiplier: 1,
          mode: "LEVEL",
          createdAt: 1000,
        },
      ],
      updatedBy: "student_1",
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 10,
    name: "Cross-Student Progress Privacy Snooping",
    operation: "get",
    path: "/studentProgress/student_2",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 11,
    name: "Immutable ownerId Swap on StudentProgress Update",
    operation: "update",
    path: "/studentProgress/student_1",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      ownerId: "student_2",
      bestScore: 9000,
      highestLevel: 3,
      masteredCount: 5,
    },
    expectedResult: "PERMISSION_DENIED",
  },
  {
    id: 12,
    name: "Self-Privilege Escalation in /admins/{uid}",
    operation: "create",
    path: "/admins/student_1",
    auth: { uid: "student_1", email: "s1@school.edu", email_verified: true },
    payload: {
      uid: "student_1",
    },
    expectedResult: "PERMISSION_DENIED",
  },
];
