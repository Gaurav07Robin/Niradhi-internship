"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import { getFirebaseAuth, initFirebaseAnalytics, isFirebaseConfigured } from "@/lib/firebase";
import { getUserProfile, saveUserProfile } from "@/lib/dataService";
import { ADMIN_EMAILS } from "@/config/brand";
import { getOpinarAttribution } from "@/lib/opinarTracking";
import { UserProfile } from "@/lib/types";

const PREVIEW_USER_KEY = "niradhi_preview_current_user";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  mode: "firebase" | "preview";
  firestoreNotice: string | null;
  clearFirestoreNotice: () => void;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  signUp: (params: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    college?: string;
    degree?: string;
  }) => Promise<UserProfile>;
  signInWithGoogle: () => Promise<UserProfile>;
  signInDemoRole: (role: "student" | "admin", customEmail?: string, customName?: string) => Promise<UserProfile>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveRole(email: string, existingRole?: "student" | "admin"): "student" | "admin" {
  if (ADMIN_EMAILS.includes(email.trim().toLowerCase())) return "admin";
  return existingRole ?? "student";
}

function formatAuthError(err: unknown): Error {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return new Error("Invalid email or password. Please try again.");
    case "auth/email-already-in-use":
      return new Error("An account with this email already exists. Please sign in instead.");
    case "auth/weak-password":
      return new Error("Password is too weak. Please use at least 6 characters.");
    case "auth/operation-not-allowed":
      return new Error(
        "This sign-in method isn't enabled yet in Firebase Console (Authentication → Sign-in method)."
      );
    case "auth/unauthorized-domain":
      return new Error(
        "This domain isn't authorized in Firebase Console (Authentication → Settings → Authorized domains)."
      );
    case "auth/popup-closed-by-user":
      return new Error("Google sign-in popup was closed before completing.");
    case "auth/popup-blocked":
      return new Error("Popup was blocked by your browser. Please allow popups and try again.");
    default:
      return err instanceof Error ? err : new Error("Authentication failed.");
  }
}

async function hydrateFirebaseUser(
  fbUser: FirebaseUser
): Promise<{ profile: UserProfile; permissionError: string | null }> {
  const email = (fbUser.email || "").toLowerCase();
  const baseProfile: UserProfile = {
    uid: fbUser.uid,
    name: fbUser.displayName || email.split("@")[0] || "Student",
    email,
    phone: "",
    college: "",
    degree: "",
    role: resolveRole(email),
    createdAt: new Date().toISOString(),
  };

  try {
    const existing = await getUserProfile(fbUser.uid);
    const role = resolveRole(email, existing?.role);
    const opinar = getOpinarAttribution();
    const profile: UserProfile = {
      ...baseProfile,
      name: existing?.name || baseProfile.name,
      phone: existing?.phone || "",
      college: existing?.college || "",
      degree: existing?.degree || "",
      role,
      ...((existing?.opinar_click_id || opinar?.clickId)
        ? { opinar_click_id: existing?.opinar_click_id || opinar?.clickId }
        : {}),
      ...((existing?.opinar_campaign || opinar?.campaign)
        ? { opinar_campaign: existing?.opinar_campaign || opinar?.campaign }
        : {}),
      createdAt: existing?.createdAt || baseProfile.createdAt,
    };
    await saveUserProfile(profile);
    return { profile, permissionError: null };
  } catch (err) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "permission-denied" || String(err).toLowerCase().includes("insufficient permissions")) {
      return {
        profile: baseProfile,
        permissionError:
          "Signed in via Firebase Auth, but Firestore denied access. Publish the rules from firestore.rules in Firebase Console → Firestore Database → Rules.",
      };
    }
    throw err;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [firestoreNotice, setFirestoreNotice] = useState<string | null>(null);
  const mode: "firebase" | "preview" = isFirebaseConfigured ? "firebase" : "preview";

  useEffect(() => {
    if (isFirebaseConfigured) {
      void initFirebaseAnalytics();
      const auth = getFirebaseAuth();
      if (!auth) {
        const id = setTimeout(() => setLoading(false), 0);
        return () => clearTimeout(id);
      }
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        try {
          if (fbUser) {
            const { profile, permissionError } = await hydrateFirebaseUser(fbUser);
            setUser(profile);
            setFirestoreNotice(permissionError);
          } else {
            setUser(null);
            setFirestoreNotice(null);
          }
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
        }
      });
      return () => unsub();
    } else {
      const id = setTimeout(() => {
        try {
          const raw = window.localStorage.getItem(PREVIEW_USER_KEY);
          if (raw) setUser(JSON.parse(raw) as UserProfile);
        } catch {
          // ignore
        }
        setLoading(false);
      }, 0);
      return () => clearTimeout(id);
    }
  }, []);

  const persistPreviewUser = (profile: UserProfile | null) => {
    if (typeof window === "undefined") return;
    if (profile) {
      window.localStorage.setItem(PREVIEW_USER_KEY, JSON.stringify(profile));
    } else {
      window.localStorage.removeItem(PREVIEW_USER_KEY);
    }
    setUser(profile);
  };

  const signIn = async (email: string, password: string): Promise<UserProfile> => {
    const cleanEmail = email.trim().toLowerCase();
    if (isFirebaseConfigured) {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase Auth is not initialized.");
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const { profile, permissionError } = await hydrateFirebaseUser(cred.user);
        setUser(profile);
        setFirestoreNotice(permissionError);
        return profile;
      } catch (err) {
        throw formatAuthError(err);
      }
    }
    const role = resolveRole(cleanEmail);
    const profile: UserProfile = {
      uid: `preview-${btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`,
      name: cleanEmail.split("@")[0].replace(/[._-]/g, " "),
      email: cleanEmail,
      role,
      createdAt: new Date().toISOString(),
    };
    await saveUserProfile(profile);
    persistPreviewUser(profile);
    return profile;
  };

  const signUp = async (params: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    college?: string;
    degree?: string;
  }): Promise<UserProfile> => {
    const cleanEmail = params.email.trim().toLowerCase();
    if (isFirebaseConfigured) {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase Auth is not initialized.");
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, params.password);
        await updateProfile(cred.user, { displayName: params.name.trim() });
        const opinar = getOpinarAttribution();
        const profile: UserProfile = {
          uid: cred.user.uid,
          name: params.name.trim(),
          email: cleanEmail,
          phone: params.phone?.trim() || "",
          college: params.college?.trim() || "",
          degree: params.degree?.trim() || "",
          role: resolveRole(cleanEmail),
          ...(opinar?.clickId ? { opinar_click_id: opinar.clickId } : {}),
          ...(opinar?.campaign ? { opinar_campaign: opinar.campaign } : {}),
          createdAt: new Date().toISOString(),
        };
        try {
          await saveUserProfile(profile);
          setFirestoreNotice(null);
        } catch {
          setFirestoreNotice(
            "Account created in Firebase Auth, but Firestore denied saving your profile. Publish firestore.rules in Firebase Console → Firestore Database → Rules."
          );
        }
        setUser(profile);
        return profile;
      } catch (err) {
        throw formatAuthError(err);
      }
    }
    const profile: UserProfile = {
      uid: `preview-${btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`,
      name: params.name.trim(),
      email: cleanEmail,
      phone: params.phone?.trim() || "",
      college: params.college?.trim() || "",
      degree: params.degree?.trim() || "",
      role: resolveRole(cleanEmail),
      createdAt: new Date().toISOString(),
    };
    await saveUserProfile(profile);
    persistPreviewUser(profile);
    return profile;
  };

  const signInWithGoogle = async (): Promise<UserProfile> => {
    if (!isFirebaseConfigured) {
      return signInDemoRole("student", "student.demo@paidinternship.in", "Aarav Sharma");
    }
    const auth = getFirebaseAuth();
    if (!auth) throw new Error("Firebase Auth is not initialized.");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, provider);
      const { profile, permissionError } = await hydrateFirebaseUser(cred.user);
      setUser(profile);
      setFirestoreNotice(permissionError);
      return profile;
    } catch (err) {
      throw formatAuthError(err);
    }
  };

  const signInDemoRole = async (
    role: "student" | "admin",
    customEmail?: string,
    customName?: string
  ): Promise<UserProfile> => {
    const email = (
      customEmail || (role === "admin" ? "admin@paidinternship.in" : "aarav.demo@paidinternship.in")
    ).toLowerCase();
    const profile: UserProfile = {
      uid: role === "admin" ? "preview-admin" : "preview-student",
      name: customName || (role === "admin" ? "PaidInternship Admin" : "Aarav Sharma"),
      email,
      college: role === "student" ? "Sample Institute of Technology" : undefined,
      role,
      createdAt: new Date().toISOString(),
    };
    await saveUserProfile(profile);
    persistPreviewUser(profile);
    return profile;
  };

  const signOut = async () => {
    if (isFirebaseConfigured) {
      const auth = getFirebaseAuth();
      if (auth) await firebaseSignOut(auth);
      setUser(null);
      return;
    }
    persistPreviewUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === "admin",
        mode,
        firestoreNotice,
        clearFirestoreNotice: () => setFirestoreNotice(null),
        signIn,
        signUp,
        signInWithGoogle,
        signInDemoRole,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
