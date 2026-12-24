"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Loader2,
  Video,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getCertificateById,
  listEnrollmentsByUser,
  listLiveSessions,
  updateEnrollment,
} from "@/lib/dataService";
import { downloadCertificatePdf, downloadOfferLetterPdf } from "@/lib/pdfGenerator";
import { CertificateRecord, Enrollment, LiveSession } from "@/lib/types";
import { formatReadableDate } from "@/lib/catalog";

const STATUS_BADGE: Record<Enrollment["status"], string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-indigo-50 text-indigo-700 border-indigo-200",
  submitted: "bg-violet-50 text-violet-700 border-violet-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function StudentDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [certsById, setCertsById] = useState<Record<string, CertificateRecord>>({});
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<
    Record<string, { githubRepoUrl: string; liveDemoUrl: string; submissionNotes: string }>
  >({});
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [enrs, live] = await Promise.all([
        listEnrollmentsByUser(user.email, user.uid),
        listLiveSessions(),
      ]);
      setEnrollments(enrs);
      setSessions(live);

      const forms: Record<
        string,
        { githubRepoUrl: string; liveDemoUrl: string; submissionNotes: string }
      > = {};
      const certMap: Record<string, CertificateRecord> = {};
      for (const e of enrs) {
        forms[e.id] = {
          githubRepoUrl: e.githubRepoUrl || "",
          liveDemoUrl: e.liveDemoUrl || "",
          submissionNotes: e.submissionNotes || "",
        };
        if (e.certificateId) {
          const c = await getCertificateById(e.certificateId);
          if (c) certMap[c.id] = c;
        }
      }
      setFormState(forms);
      setCertsById(certMap);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    const id = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(id);
  }, [authLoading, loadData]);

  const handleProjectSubmit = async (enrollment: Enrollment) => {
    const f = formState[enrollment.id];
    if (!f?.githubRepoUrl.trim()) {
      setNotice("Please enter your GitHub repository URL before submitting.");
      return;
    }
    setSubmittingId(enrollment.id);
    setNotice("");
    try {
      await updateEnrollment(enrollment.id, {
        githubRepoUrl: f.githubRepoUrl.trim(),
        liveDemoUrl: f.liveDemoUrl.trim(),
        submissionNotes: f.submissionNotes.trim(),
        submittedAt: new Date().toISOString(),
        status: "submitted",
      });
      setNotice(`Project submitted for ${enrollment.domainTitle}! Mentors will review it shortly.`);
      await loadData();
    } finally {
      setSubmittingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-slate-50 py-20 px-4">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-extrabold text-slate-900">Student Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in using the email you registered with to access your Offer Letter,
            live sessions, project submission form, and certificates.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/login"
              className="rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition"
            >
              Sign In / Create Account
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Apply for a New Internship
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-slate-900 p-6 sm:p-8 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Student Portal
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Welcome, {user.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">{user.email}</p>
          </div>
          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-400 transition"
          >
            + Enroll in Another Track
          </Link>
        </div>

        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {notice}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Enrollments Column */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              My Internships ({enrollments.length})
            </h2>

            {enrollments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <FolderGit2 className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-bold text-slate-800">
                  No internships linked to {user.email} yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Register for a software domain using this email to track projects and download your Offer Letter.
                </p>
                <Link
                  href="/register"
                  className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Apply Now
                </Link>
              </div>
            ) : (
              enrollments.map((enr) => {
                const cert = enr.certificateId ? certsById[enr.certificateId] : undefined;
                const f = formState[enr.id] || {
                  githubRepoUrl: "",
                  liveDemoUrl: "",
                  submissionNotes: "",
                };
                return (
                  <div
                    key={enr.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-400">
                            {enr.id}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                              STATUS_BADGE[enr.status]
                            }`}
                          >
                            {enr.status.replace("_", " ")}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-xl font-bold text-slate-900">
                          {enr.domainTitle}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {enr.tierName} • {enr.duration} • {formatReadableDate(enr.startDate)} –{" "}
                          {formatReadableDate(enr.endDate)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => downloadOfferLetterPdf(enr)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                        >
                          <FileText className="h-3.5 w-3.5 text-indigo-600" />
                          Offer Letter PDF
                        </button>
                        {cert && (
                          <button
                            onClick={() => downloadCertificatePdf(cert)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Certificate PDF
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-sm">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Assigned Project
                      </p>
                      <p className="mt-1 font-bold text-slate-900">{enr.assignedProjectTitle}</p>
                      {enr.mentorFeedback && (
                        <div className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-900">
                          <strong>Mentor Feedback:</strong> {enr.mentorFeedback}
                        </div>
                      )}
                    </div>

                    {/* Certificate Verified Card if issued */}
                    {cert && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                        <div className="flex items-center gap-3">
                          <Award className="h-6 w-6 text-emerald-600" />
                          <div>
                            <p className="text-xs font-bold text-emerald-900">
                              Certificate Issued • Grade {cert.grade}
                            </p>
                            <p className="font-mono text-xs text-emerald-700">{cert.id}</p>
                          </div>
                        </div>
                        <Link
                          href={`/verify/${cert.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline"
                        >
                          View Public Verification <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}

                    {/* Project Submission Form */}
                    {enr.status !== "completed" && enr.status !== "rejected" && (
                      <div className="space-y-3 border-t border-slate-100 pt-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Submit Your Project for Review
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="url"
                            placeholder="GitHub Repo URL (https://github.com/...)"
                            value={f.githubRepoUrl}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                [enr.id]: { ...f, githubRepoUrl: e.target.value },
                              }))
                            }
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                          />
                          <input
                            type="url"
                            placeholder="Live Demo URL (optional)"
                            value={f.liveDemoUrl}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                [enr.id]: { ...f, liveDemoUrl: e.target.value },
                              }))
                            }
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Short notes about features built, tech stack, or questions for mentor..."
                          value={f.submissionNotes}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              [enr.id]: { ...f, submissionNotes: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                        />
                        <button
                          onClick={() => handleProjectSubmit(enr)}
                          disabled={submittingId === enr.id}
                          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition disabled:opacity-60"
                        >
                          {submittingId === enr.id && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          {enr.status === "submitted" ? "Update Submission" : "Submit Project"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Live Classes Schedule Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Video className="h-5 w-5 text-indigo-600" />
              Live Classes &amp; Clinics
            </h2>
            <div className="space-y-3">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                      {sess.type}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">
                      {sess.domainLabel}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{sess.title}</h3>
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {sess.scheduledAt} ({sess.durationMinutes} min)
                  </p>
                  <a
                    href={sess.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline pt-1"
                  >
                    Join Session Link <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
