/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import {
  doc,
  getDocFromServer,
  getFirestore,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  getDoc,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";
import { LeaderboardEntry } from "./types/game";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Validation constants synced verbatim with firebase-blueprint.json
export const BOARD_NAME_PATTERN = /^[a-zA-Z0-9 '\-]+$/;
export const BOARD_NAME_MAX_LENGTH = 64;
export const SAFE_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const SAFE_ID_MAX_LENGTH = 128;
export const INITIALS_PATTERN = /^[A-Z]{3}$/;
export const MAX_LEADERBOARD_ENTRIES = 50;

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Mandatory startup connectivity check
async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
void testConnection();

export async function signInWithGooglePopup(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export function sanitizeLeaderboardEntry(
  raw: LeaderboardEntry
): LeaderboardEntry {
  const safeId = raw.id
    .replace(/[^a-zA-Z0-9_\-]/g, "")
    .slice(0, 64) || `entry_${Date.now()}`;
  const safeInitials = raw.initials
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .padEnd(3, "A")
    .slice(0, 3);
  const safeScore = Math.max(
    0,
    Math.min(100000000, Math.floor(Number(raw.score) || 0))
  );
  const safeLevel = Math.max(
    1,
    Math.min(999, Math.floor(Number(raw.level) || 1))
  );
  const safeMastered = Math.max(
    0,
    Math.min(10, Math.floor(Number(raw.masteredCount) || 0))
  );
  const safeMult = Math.max(
    1,
    Math.min(10, Math.floor(Number(raw.bestMultiplier) || 1))
  );
  const safeMode = raw.mode === "FREE" ? "FREE" : "LEVEL";
  const safeCreatedAt = Math.max(0, Math.floor(Number(raw.createdAt) || Date.now()));

  return {
    id: safeId,
    initials: INITIALS_PATTERN.test(safeInitials) ? safeInitials : "EVO",
    score: safeScore,
    level: safeLevel,
    masteredCount: safeMastered,
    bestMultiplier: safeMult,
    mode: safeMode,
    createdAt: safeCreatedAt,
  };
}

export async function submitEntryToCloudTop50(
  entry: LeaderboardEntry,
  uid: string
): Promise<LeaderboardEntry[]> {
  if (!SAFE_ID_PATTERN.test(uid) || uid.length > SAFE_ID_MAX_LENGTH) {
    throw new Error("Invalid authenticated user identifier.");
  }

  const cleanEntry = sanitizeLeaderboardEntry(entry);
  const boardPath = "leaderboards/top50";
  const boardRef = doc(db, "leaderboards", "top50");

  try {
    const nextList = await runTransaction(db, async (tx) => {
      const snap = await tx.get(boardRef);
      const boardName = "Mr Greens Evo Crush Top 50";
      if (!BOARD_NAME_PATTERN.test(boardName) || boardName.length > BOARD_NAME_MAX_LENGTH) {
        throw new Error("Invalid boardName.");
      }

      if (!snap.exists()) {
        const initialEntries = [cleanEntry];
        tx.set(boardRef, {
          boardName,
          entries: initialEntries,
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return initialEntries;
      }

      const data = snap.data();
      const existingRaw: LeaderboardEntry[] = Array.isArray(data.entries)
        ? data.entries.map(sanitizeLeaderboardEntry)
        : [];

      const merged = [...existingRaw, cleanEntry]
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_LEADERBOARD_ENTRIES);

      tx.update(boardRef, {
        entries: merged,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });

      return merged;
    });

    return nextList;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, boardPath);
  }
}

export async function syncStudentCloudProgress(
  uid: string,
  bestScore: number,
  highestLevel: number,
  masteredCount: number
): Promise<void> {
  if (!SAFE_ID_PATTERN.test(uid) || uid.length > SAFE_ID_MAX_LENGTH) return;
  const path = `studentProgress/${uid}`;
  const docRef = doc(db, "studentProgress", uid);

  const safeBest = Math.max(0, Math.min(100000000, Math.floor(bestScore)));
  const safeLvl = Math.max(1, Math.min(999, Math.floor(highestLevel)));
  const safeMastered = Math.max(0, Math.min(10, Math.floor(masteredCount)));

  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      await setDoc(docRef, {
        ownerId: uid,
        bestScore: safeBest,
        highestLevel: safeLvl,
        masteredCount: safeMastered,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prev = snap.data();
      const mergedBest = Math.max(Number(prev.bestScore) || 0, safeBest);
      const mergedLvl = Math.max(Number(prev.highestLevel) || 1, safeLvl);
      const mergedMas = Math.max(Number(prev.masteredCount) || 0, safeMastered);
      await updateDoc(docRef, {
        bestScore: mergedBest,
        highestLevel: mergedLvl,
        masteredCount: mergedMas,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
