"use client";

import { useState } from "react";
import { AlertTriangle, Info, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function PreviewModeBanner() {
  const { mode, firestoreNotice, clearFirestoreNotice } = useAuth();
  const [dismissed, setDismissed] = useState(false);

  if (firestoreNotice) {
    return (
      <div className="no-print bg-amber-600 text-white text-xs px-4 py-2 border-b border-amber-700">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{firestoreNotice}</span>
          </div>
          <button
            onClick={clearFirestoreNotice}
            aria-label="Dismiss Firestore notice"
            className="rounded p-0.5 text-amber-100 hover:bg-amber-700 hover:text-white transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (mode === "firebase" || dismissed) return null;

  return (
    <div className="no-print bg-indigo-950 text-indigo-100 text-xs px-4 py-2 border-b border-indigo-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
          <span>
            <strong className="text-white">Preview Mode:</strong> Running with local browser storage.
            Add your Firebase keys to <code className="rounded bg-indigo-900/80 px-1.5 py-0.5 font-mono text-[11px]">.env.local</code>{" "}
            (see <code className="rounded bg-indigo-900/80 px-1.5 py-0.5 font-mono text-[11px]">FIREBASE_SETUP.md</code>) to connect live Auth &amp; Firestore.
          </span>
        </div>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss preview notice"
          className="rounded p-0.5 text-indigo-300 hover:bg-indigo-900 hover:text-white transition"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
