import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  deleteDoc,
} from "firebase/firestore";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";
import {
  ContactMessage,
  CertificateRecord,
  Enrollment,
  LiveSession,
  OpinarAdEvent,
  Referrer,
  UserProfile,
} from "./types";
import { INITIAL_LIVE_SESSIONS, SAMPLE_CERTIFICATES } from "./catalog";

const STORAGE_KEYS = {
  enrollments: "niradhi_preview_enrollments",
  certificates: "niradhi_preview_certificates",
  sessions: "niradhi_preview_sessions",
  messages: "niradhi_preview_messages",
  profiles: "niradhi_preview_profiles",
  referrers: "niradhi_preview_referrers",
};

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function getPreviewCertificates(): CertificateRecord[] {
  const existing = readLocal<CertificateRecord[]>(STORAGE_KEYS.certificates, []);
  if (existing.length === 0) {
    writeLocal(STORAGE_KEYS.certificates, SAMPLE_CERTIFICATES);
    return SAMPLE_CERTIFICATES;
  }
  return existing;
}

function getPreviewSessions(): LiveSession[] {
  const existing = readLocal<LiveSession[]>(STORAGE_KEYS.sessions, []);
  if (existing.length === 0) {
    writeLocal(STORAGE_KEYS.sessions, INITIAL_LIVE_SESSIONS);
    return INITIAL_LIVE_SESSIONS;
  }
  return existing;
}

// ---------------- User Profiles ----------------

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    await setDoc(doc(db, "users", profile.uid), profile, { merge: true });
    return;
  }
  const list = readLocal<UserProfile[]>(STORAGE_KEYS.profiles, []);
  const idx = list.findIndex((p) => p.uid === profile.uid);
  if (idx >= 0) list[idx] = { ...list[idx], ...profile };
  else list.push(profile);
  writeLocal(STORAGE_KEYS.profiles, list);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getFirebaseDb();
  if (db) {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  }
  const list = readLocal<UserProfile[]>(STORAGE_KEYS.profiles, []);
  return list.find((p) => p.uid === uid) ?? null;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

// ---------------- Enrollments ----------------

export async function createEnrollment(enrollment: Enrollment): Promise<Enrollment> {
  const db = getFirebaseDb();
  if (db) {
    await setDoc(doc(db, "enrollments", enrollment.id), stripUndefined(enrollment as unknown as Record<string, unknown>));
    return enrollment;
  }
  const list = readLocal<Enrollment[]>(STORAGE_KEYS.enrollments, []);
  list.unshift(enrollment);
  writeLocal(STORAGE_KEYS.enrollments, list);
  return enrollment;
}

export async function getEnrollmentById(id: string): Promise<Enrollment | null> {
  if (!id) return null;
  const db = getFirebaseDb();
  if (db) {
    const snap = await getDoc(doc(db, "enrollments", id));
    return snap.exists() ? (snap.data() as Enrollment) : null;
  }
  const list = readLocal<Enrollment[]>(STORAGE_KEYS.enrollments, []);
  return list.find((e) => e.id === id) ?? null;
}

export async function listEnrollments(): Promise<Enrollment[]> {
  const db = getFirebaseDb();
  if (db) {
    const q = query(collection(db, "enrollments"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Enrollment);
  }
  return readLocal<Enrollment[]>(STORAGE_KEYS.enrollments, []).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function listEnrollmentsByUser(email: string, userId?: string): Promise<Enrollment[]> {
  const db = getFirebaseDb();
  if (db) {
    const results = new Map<string, Enrollment>();
    if (userId) {
      const q1 = query(collection(db, "enrollments"), where("userId", "==", userId));
      const s1 = await getDocs(q1);
      s1.docs.forEach((d) => results.set(d.id, d.data() as Enrollment));
    }
    const q2 = query(
      collection(db, "enrollments"),
      where("email", "==", email.toLowerCase())
    );
    const s2 = await getDocs(q2);
    s2.docs.forEach((d) => results.set(d.id, d.data() as Enrollment));
    return Array.from(results.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }
  const lower = email.toLowerCase();
  return readLocal<Enrollment[]>(STORAGE_KEYS.enrollments, [])
    .filter((e) => e.email.toLowerCase() === lower || (userId && e.userId === userId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateEnrollment(
  id: string,
  patch: Partial<Enrollment>
): Promise<void> {
  const payload = { ...patch, updatedAt: new Date().toISOString() };
  const db = getFirebaseDb();
  if (db) {
    await updateDoc(doc(db, "enrollments", id), payload);
    return;
  }
  const list = readLocal<Enrollment[]>(STORAGE_KEYS.enrollments, []);
  const idx = list.findIndex((e) => e.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...payload };
    writeLocal(STORAGE_KEYS.enrollments, list);
  }
}

// ---------------- Certificates ----------------

export async function createCertificate(cert: CertificateRecord): Promise<CertificateRecord> {
  const normalized: CertificateRecord = {
    ...cert,
    id: cert.id.trim().toUpperCase(),
  };
  const db = getFirebaseDb();
  if (db) {
    await setDoc(doc(db, "certificates", normalized.id), normalized);
    return normalized;
  }
  const list = getPreviewCertificates();
  const idx = list.findIndex((c) => c.id.toUpperCase() === normalized.id);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  writeLocal(STORAGE_KEYS.certificates, list);
  return normalized;
}

export async function getCertificateById(rawId: string): Promise<CertificateRecord | null> {
  const id = rawId.trim().toUpperCase();
  if (!id) return null;
  const db = getFirebaseDb();
  if (db) {
    const snap = await getDoc(doc(db, "certificates", id));
    if (snap.exists()) return snap.data() as CertificateRecord;
    // Allow demo certificate IDs to be shown only when Firebase is not yet configured
    return null;
  }
  const list = getPreviewCertificates();
  return list.find((c) => c.id.toUpperCase() === id) ?? null;
}

export async function listCertificates(): Promise<CertificateRecord[]> {
  const db = getFirebaseDb();
  if (db) {
    const q = query(collection(db, "certificates"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CertificateRecord);
  }
  return getPreviewCertificates().sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function updateCertificateStatus(
  id: string,
  status: "valid" | "revoked"
): Promise<void> {
  const normalized = id.trim().toUpperCase();
  const db = getFirebaseDb();
  if (db) {
    await updateDoc(doc(db, "certificates", normalized), { status });
    return;
  }
  const list = getPreviewCertificates();
  const idx = list.findIndex((c) => c.id.toUpperCase() === normalized);
  if (idx >= 0) {
    list[idx] = { ...list[idx], status };
    writeLocal(STORAGE_KEYS.certificates, list);
  }
}

// ---------------- Live Sessions ----------------

export async function listLiveSessions(): Promise<LiveSession[]> {
  const db = getFirebaseDb();
  if (db) {
    const snap = await getDocs(collection(db, "liveSessions"));
    if (snap.empty) return INITIAL_LIVE_SESSIONS;
    return snap.docs.map((d) => d.data() as LiveSession);
  }
  return getPreviewSessions();
}

export async function saveLiveSession(session: LiveSession): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    await setDoc(doc(db, "liveSessions", session.id), session);
    return;
  }
  const list = getPreviewSessions();
  const idx = list.findIndex((s) => s.id === session.id);
  if (idx >= 0) list[idx] = session;
  else list.unshift(session);
  writeLocal(STORAGE_KEYS.sessions, list);
}

export async function deleteLiveSession(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    await deleteDoc(doc(db, "liveSessions", id));
    return;
  }
  const list = getPreviewSessions().filter((s) => s.id !== id);
  writeLocal(STORAGE_KEYS.sessions, list);
}

// ---------------- Contact Messages ----------------

export async function createContactMessage(msg: ContactMessage): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    await setDoc(doc(db, "contactMessages", msg.id), msg);
    return;
  }
  const list = readLocal<ContactMessage[]>(STORAGE_KEYS.messages, []);
  list.unshift(msg);
  writeLocal(STORAGE_KEYS.messages, list);
}

export async function listContactMessages(): Promise<ContactMessage[]> {
  const db = getFirebaseDb();
  if (db) {
    const q = query(collection(db, "contactMessages"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ContactMessage);
  }
  return readLocal<ContactMessage[]>(STORAGE_KEYS.messages, []).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function updateContactMessageStatus(
  id: string,
  status: "new" | "resolved"
): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    await updateDoc(doc(db, "contactMessages", id), { status });
    return;
  }
  const list = readLocal<ContactMessage[]>(STORAGE_KEYS.messages, []);
  const idx = list.findIndex((m) => m.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], status };
    writeLocal(STORAGE_KEYS.messages, list);
  }
}

// ---------------- Referrers ----------------

export async function listReferrers(): Promise<Referrer[]> {
  const db = getFirebaseDb();
  if (db) {
    const q = query(collection(db, "referrers"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Referrer);
  }
  return readLocal<Referrer[]>(STORAGE_KEYS.referrers, []).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function getReferrerByCode(rawCode: string): Promise<Referrer | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  const db = getFirebaseDb();
  if (db) {
    const snap = await getDoc(doc(db, "referrers", code));
    return snap.exists() ? (snap.data() as Referrer) : null;
  }
  const list = readLocal<Referrer[]>(STORAGE_KEYS.referrers, []);
  return list.find((r) => r.code.toUpperCase() === code) ?? null;
}

export async function saveReferrer(referrer: Referrer): Promise<Referrer> {
  const normalized: Referrer = {
    ...referrer,
    id: referrer.code.trim().toUpperCase(),
    code: referrer.code.trim().toUpperCase(),
  };
  const db = getFirebaseDb();
  if (db) {
    await setDoc(
      doc(db, "referrers", normalized.id),
      stripUndefined(normalized as unknown as Record<string, unknown>)
    );
    return normalized;
  }
  const list = readLocal<Referrer[]>(STORAGE_KEYS.referrers, []);
  const idx = list.findIndex((r) => r.id === normalized.id);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  writeLocal(STORAGE_KEYS.referrers, list);
  return normalized;
}

export async function updateReferrer(
  code: string,
  patch: Partial<Referrer>
): Promise<void> {
  const id = code.trim().toUpperCase();
  if (!id) return;
  const db = getFirebaseDb();
  if (db) {
    await updateDoc(
      doc(db, "referrers", id),
      stripUndefined(patch as unknown as Record<string, unknown>)
    );
    return;
  }
  const list = readLocal<Referrer[]>(STORAGE_KEYS.referrers, []);
  const idx = list.findIndex((r) => r.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...patch };
    writeLocal(STORAGE_KEYS.referrers, list);
  }
}

export async function deleteReferrer(code: string): Promise<void> {
  const id = code.trim().toUpperCase();
  if (!id) return;
  const db = getFirebaseDb();
  if (db) {
    await deleteDoc(doc(db, "referrers", id));
    return;
  }
  const list = readLocal<Referrer[]>(STORAGE_KEYS.referrers, []).filter((r) => r.id !== id);
  writeLocal(STORAGE_KEYS.referrers, list);
}

export async function incrementReferrerCounter(
  rawCode: string,
  field: "clicks" | "shares"
): Promise<void> {
  const id = rawCode.trim().toUpperCase();
  if (!id) return;
  const db = getFirebaseDb();
  if (db) {
    await updateDoc(doc(db, "referrers", id), { [field]: increment(1) });
    return;
  }
  const list = readLocal<Referrer[]>(STORAGE_KEYS.referrers, []);
  const idx = list.findIndex((r) => r.id === id);
  if (idx >= 0 && list[idx].active) {
    list[idx] = { ...list[idx], [field]: (list[idx][field] || 0) + 1 };
    writeLocal(STORAGE_KEYS.referrers, list);
  }
}

// ---------------- Opinar Ad Tracking ----------------

export async function listOpinarAdEvents(): Promise<OpinarAdEvent[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const q = query(collection(db, "opinarAdEvents"), orderBy("timestamp", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as OpinarAdEvent);
}

export function getDataMode(): "firebase" | "preview" {
  return isFirebaseConfigured ? "firebase" : "preview";
}
