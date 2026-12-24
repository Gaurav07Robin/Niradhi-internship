"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  Plus,
  Shield,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  createCertificate,
  deleteLiveSession,
  listCertificates,
  listContactMessages,
  listEnrollments,
  listLiveSessions,
  saveLiveSession,
  updateCertificateStatus,
  updateContactMessageStatus,
  updateEnrollment,
} from "@/lib/dataService";
import {
  INTERNSHIP_DOMAINS,
  PRICING_TIERS,
  computeEndDate,
  formatReadableDate,
  generateCertificateId,
  generateOfferLetterId,
  getDomainBySlug,
} from "@/lib/catalog";
import { downloadCertificatePdf, downloadOfferLetterPdf } from "@/lib/pdfGenerator";
import {
  CertificateRecord,
  ContactMessage,
  DurationOption,
  Enrollment,
  EnrollmentStatus,
  LiveSession,
} from "@/lib/types";
import { BRAND } from "@/config/brand";

type AdminTab = "enrollments" | "generator" | "certificates" | "sessions" | "messages";

export default function AdminDashboardPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<AdminTab>("enrollments");
  const [loading, setLoading] = useState(true);

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [toast, setToast] = useState("");

  // Generator form state
  const [genMode, setGenMode] = useState<"certificate" | "offer">("certificate");
  const [genName, setGenName] = useState("");
  const [genEmail, setGenEmail] = useState("");
  const [genCollege, setGenCollege] = useState("");
  const [genDomainSlug, setGenDomainSlug] = useState(INTERNSHIP_DOMAINS[0].slug);
  const [genTierName, setGenTierName] = useState(PRICING_TIERS[1].name);
  const [genDuration, setGenDuration] = useState<DurationOption>("1 Month");
  const [genProjectTitle, setGenProjectTitle] = useState(
    INTERNSHIP_DOMAINS[0].projects[2].title
  );
  const [genStartDate, setGenStartDate] = useState("");
  const [genGrade, setGenGrade] = useState("A+");
  const [genBusy, setGenBusy] = useState(false);

  // Live session form state
  const [sessTitle, setSessTitle] = useState("");
  const [sessDomain, setSessDomain] = useState("all");
  const [sessMentor, setSessMentor] = useState("Niradhi Mentor Team");
  const [sessTime, setSessTime] = useState("Saturday, 6:00 PM IST");
  const [sessLink, setSessLink] = useState("https://meet.google.com/");
  const [sessType, setSessType] = useState<LiveSession["type"]>("Live Class");

  // Feedback inputs map
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadAll = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [e, c, s, m] = await Promise.all([
        listEnrollments(),
        listCertificates(),
        listLiveSessions(),
        listContactMessages(),
      ]);
      setEnrollments(e);
      setCertificates(c);
      setSessions(s);
      setMessages(m);
      const fMap: Record<string, string> = {};
      e.forEach((item) => {
        fMap[item.id] = item.mentorFeedback || "";
      });
      setFeedbackMap(fMap);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    const id = setTimeout(() => {
      setGenStartDate((prev) => prev || new Date().toISOString().slice(0, 10));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    const id = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(id);
  }, [authLoading, loadAll]);

  const handleStatusChange = async (id: string, status: EnrollmentStatus) => {
    await updateEnrollment(id, {
      status,
      mentorFeedback: feedbackMap[id] ?? "",
    });
    flash(`Updated enrollment ${id} to ${status.replace("_", " ")}`);
    await loadAll();
  };

  const handleIssueFromEnrollment = async (enr: Enrollment) => {
    const certId = enr.certificateId || generateCertificateId();
    const cert: CertificateRecord = {
      id: certId,
      enrollmentId: enr.id,
      studentName: enr.studentName,
      email: enr.email,
      college: enr.college,
      domainSlug: enr.domainSlug,
      domainTitle: enr.domainTitle,
      projectTitle: enr.assignedProjectTitle,
      duration: enr.duration,
      tierName: enr.tierName,
      startDate: enr.startDate,
      endDate: enr.endDate,
      issueDate: new Date().toISOString().slice(0, 10),
      grade: "A+",
      status: "valid",
      issuedBy: `${BRAND.name} (${BRAND.legalName})`,
      createdAt: new Date().toISOString(),
    };
    await createCertificate(cert);
    await updateEnrollment(enr.id, {
      certificateId: cert.id,
      status: "completed",
      mentorFeedback: feedbackMap[enr.id] || "Project approved. Certificate issued!",
    });
    await downloadCertificatePdf(cert);
    flash(`Certificate ${cert.id} issued & downloaded for ${enr.studentName}!`);
    await loadAll();
  };

  const handleStandaloneGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genName.trim()) return;
    setGenBusy(true);
    try {
      const domain = getDomainBySlug(genDomainSlug) ?? INTERNSHIP_DOMAINS[0];
      const endDate = computeEndDate(genStartDate, genDuration);
      if (genMode === "certificate") {
        const cert: CertificateRecord = {
          id: generateCertificateId(),
          studentName: genName.trim(),
          email: genEmail.trim().toLowerCase() || "student@niradhi.in",
          college: genCollege.trim() || "—",
          domainSlug: domain.slug,
          domainTitle: domain.title,
          projectTitle: genProjectTitle.trim() || domain.projects[0].title,
          duration: genDuration,
          tierName: genTierName,
          startDate: genStartDate,
          endDate,
          issueDate: new Date().toISOString().slice(0, 10),
          grade: genGrade,
          status: "valid",
          issuedBy: `${BRAND.name} (${BRAND.legalName})`,
          createdAt: new Date().toISOString(),
        };
        await createCertificate(cert);
        await downloadCertificatePdf(cert);
        flash(`Saved & downloaded Certificate ${cert.id} (now live on /verify/${cert.id})`);
        await loadAll();
      } else {
        const offer: Enrollment = {
          id: `DIRECT-${Date.now().toString(36).toUpperCase()}`,
          studentName: genName.trim(),
          email: genEmail.trim().toLowerCase() || "student@niradhi.in",
          phone: "—",
          college: genCollege.trim() || "—",
          degree: "—",
          domainSlug: domain.slug,
          domainTitle: domain.title,
          tierId: "project",
          tierName: genTierName,
          duration: genDuration,
          priceQuoted: 499,
          startDate: genStartDate,
          endDate,
          status: "approved",
          paymentNote: "Issued directly from Admin Generator",
          offerLetterId: generateOfferLetterId(),
          assignedProjectTitle: genProjectTitle.trim() || domain.projects[0].title,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await downloadOfferLetterPdf(offer);
        flash(`Offer Letter ${offer.offerLetterId} downloaded for ${offer.studentName}`);
      }
    } finally {
      setGenBusy(false);
    }
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessTitle.trim()) return;
    const domainLabel =
      sessDomain === "all"
        ? "All Domains"
        : getDomainBySlug(sessDomain)?.shortTitle || sessDomain;
    await saveLiveSession({
      id: `sess-${Date.now().toString(36)}`,
      title: sessTitle.trim(),
      domainSlug: sessDomain,
      domainLabel,
      mentorName: sessMentor.trim(),
      scheduledAt: sessTime.trim(),
      durationMinutes: 60,
      meetLink: sessLink.trim(),
      type: sessType,
    });
    setSessTitle("");
    flash("Live session added to schedule.");
    await loadAll();
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="bg-slate-50 py-20 px-4">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Shield className="mx-auto h-10 w-10 text-slate-400" />
          <h1 className="mt-4 text-xl font-extrabold text-slate-900">Admin Access Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with an admin account listed in{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">NEXT_PUBLIC_ADMIN_EMAILS</code>{" "}
            (or click Demo Admin on the login page in Preview Mode).
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              {BRAND.name} Admin Console
            </p>
            <h1 className="mt-1 text-2xl font-extrabold">Operations &amp; Document Generator</h1>
            <p className="text-xs text-slate-300 mt-1">Signed in as {user.email}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-slate-800 px-4 py-2.5">
              <p className="text-lg font-extrabold">{enrollments.length}</p>
              <p className="text-[10px] text-slate-400">Enrollments</p>
            </div>
            <div className="rounded-xl bg-slate-800 px-4 py-2.5">
              <p className="text-lg font-extrabold text-emerald-400">{certificates.length}</p>
              <p className="text-[10px] text-slate-400">Certificates</p>
            </div>
            <div className="rounded-xl bg-slate-800 px-4 py-2.5">
              <p className="text-lg font-extrabold text-indigo-300">
                {messages.filter((m) => m.status === "new").length}
              </p>
              <p className="text-[10px] text-slate-400">New Inquiries</p>
            </div>
          </div>
        </div>

        {toast && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {toast}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "enrollments", label: "Enrollments & Reviews", icon: Users },
              { id: "generator", label: "Certificate / Offer Letter Generator", icon: FileText },
              { id: "certificates", label: "Issued Certificates", icon: Award },
              { id: "sessions", label: "Live Classes", icon: Video },
              { id: "messages", label: "Inquiries", icon: Mail },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab: Enrollments */}
        {tab === "enrollments" && (
          <div className="space-y-4">
            {enrollments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                No registrations yet. Submit one on{" "}
                <Link href="/register" className="font-bold text-indigo-600 hover:underline">
                  /register
                </Link>{" "}
                to test the full workflow.
              </div>
            ) : (
              enrollments.map((enr) => (
                <div
                  key={enr.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          {enr.id}
                        </span>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 capitalize">
                          {enr.status.replace("_", " ")}
                        </span>
                        <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                          ₹{enr.priceQuoted} • No online payment
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900">
                        {enr.studentName} — {enr.domainTitle}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {enr.email} • {enr.phone} • {enr.college} ({enr.duration}, {enr.tierName})
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => downloadOfferLetterPdf(enr)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Offer Letter PDF
                      </button>
                      <button
                        onClick={() => handleIssueFromEnrollment(enr)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Award className="h-3.5 w-3.5" />
                        {enr.certificateId ? "Re-download Cert" : "Issue Certificate"}
                      </button>
                    </div>
                  </div>

                  {enr.githubRepoUrl && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs flex flex-wrap items-center gap-4">
                      <a
                        href={enr.githubRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
                      >
                        GitHub Repo <ExternalLink className="h-3 w-3" />
                      </a>
                      {enr.liveDemoUrl && (
                        <a
                          href={enr.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                        >
                          Live Demo <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {enr.submissionNotes && (
                        <span className="text-slate-600">Note: {enr.submissionNotes}</span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-2 border-t border-slate-100">
                    <input
                      value={feedbackMap[enr.id] ?? ""}
                      onChange={(e) =>
                        setFeedbackMap((prev) => ({ ...prev, [enr.id]: e.target.value }))
                      }
                      placeholder="Mentor feedback / onboarding note..."
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(["approved", "in_progress", "completed", "rejected"] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => handleStatusChange(enr.id, st)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold capitalize text-slate-700 hover:bg-slate-100"
                        >
                          {st.replace("_", " ")}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab: Standalone Generator */}
        {tab === "generator" && (
          <form
            onSubmit={handleStandaloneGenerate}
            className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 text-xs font-bold w-fit">
              <button
                type="button"
                onClick={() => setGenMode("certificate")}
                className={`rounded-lg px-4 py-2 transition ${
                  genMode === "certificate"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500"
                }`}
              >
                QR Completion Certificate
              </button>
              <button
                type="button"
                onClick={() => setGenMode("offer")}
                className={`rounded-lg px-4 py-2 transition ${
                  genMode === "offer" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                }`}
              >
                Internship Offer Letter
              </button>
            </div>

            <p className="text-xs text-slate-500">
              {genMode === "certificate"
                ? "Generates a downloadable PDF with QR code AND immediately saves it to the live verification database (/verify/ID)."
                : "Generates an official signed PDF Offer Letter with a unique reference number."}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Student Name *</label>
                <input
                  required
                  value={genName}
                  onChange={(e) => setGenName(e.target.value)}
                  placeholder="Riya Mehta"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  value={genEmail}
                  onChange={(e) => setGenEmail(e.target.value)}
                  placeholder="riya@college.edu"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">College / University</label>
                <input
                  value={genCollege}
                  onChange={(e) => setGenCollege(e.target.value)}
                  placeholder="Institute Name"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Domain</label>
                <select
                  value={genDomainSlug}
                  onChange={(e) => {
                    const slug = e.target.value;
                    setGenDomainSlug(slug);
                    const d = getDomainBySlug(slug);
                    if (d?.projects[d.projects.length - 1]) {
                      setGenProjectTitle(d.projects[d.projects.length - 1].title);
                    }
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                >
                  {INTERNSHIP_DOMAINS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Package Tier</label>
                <select
                  value={genTierName}
                  onChange={(e) => setGenTierName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                >
                  {PRICING_TIERS.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Duration</label>
                <select
                  value={genDuration}
                  onChange={(e) => setGenDuration(e.target.value as DurationOption)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                >
                  <option value="15 Days">15 Days</option>
                  <option value="1 Month">1 Month</option>
                  <option value="2 Months">2 Months</option>
                  <option value="3 Months">3 Months</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Start Date</label>
                <input
                  type="date"
                  value={genStartDate}
                  onChange={(e) => setGenStartDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              {genMode === "certificate" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Grade</label>
                  <select
                    value={genGrade}
                    onChange={(e) => setGenGrade(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  >
                    <option value="A+">A+ (Outstanding)</option>
                    <option value="A">A (Excellent)</option>
                    <option value="B+">B+ (Very Good)</option>
                    <option value="B">B (Completed)</option>
                  </select>
                </div>
              )}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">Project Title</label>
                <input
                  value={genProjectTitle}
                  onChange={(e) => setGenProjectTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={genBusy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60"
            >
              {genBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {genMode === "certificate"
                ? "Issue, Save & Download Certificate PDF"
                : "Generate & Download Offer Letter PDF"}
            </button>
          </form>
        )}

        {/* Tab: Certificates */}
        {tab === "certificates" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-bold">Certificate ID</th>
                  <th className="px-4 py-3 font-bold">Student</th>
                  <th className="px-4 py-3 font-bold">Domain</th>
                  <th className="px-4 py-3 font-bold">Issued</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-700">
                      <Link href={`/verify/${cert.id}`} className="hover:underline">
                        {cert.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {cert.studentName}
                      <span className="block font-normal text-slate-500">{cert.college}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {cert.domainTitle} ({cert.grade})
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatReadableDate(cert.issueDate)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          cert.status === "valid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {cert.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => downloadCertificatePdf(cert)}
                        className="font-bold text-indigo-600 hover:underline"
                      >
                        PDF
                      </button>
                      <button
                        onClick={async () => {
                          await updateCertificateStatus(
                            cert.id,
                            cert.status === "valid" ? "revoked" : "valid"
                          );
                          flash(`Certificate ${cert.id} updated.`);
                          await loadAll();
                        }}
                        className="font-bold text-slate-600 hover:text-rose-600"
                      >
                        {cert.status === "valid" ? "Revoke" : "Restore"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab: Live Sessions */}
        {tab === "sessions" && (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <form
              onSubmit={handleAddSession}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
            >
              <h2 className="text-sm font-bold text-slate-900">Add Live Class / Clinic</h2>
              <input
                required
                value={sessTitle}
                onChange={(e) => setSessTitle(e.target.value)}
                placeholder="Session title"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={sessType}
                  onChange={(e) => setSessType(e.target.value as LiveSession["type"])}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <option>Live Class</option>
                  <option>Doubt Clearing</option>
                  <option>Code Review</option>
                  <option>Workshop</option>
                </select>
                <select
                  value={sessDomain}
                  onChange={(e) => setSessDomain(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <option value="all">All Domains</option>
                  {INTERNSHIP_DOMAINS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.shortTitle}
                    </option>
                  ))}
                </select>
              </div>
              <input
                value={sessMentor}
                onChange={(e) => setSessMentor(e.target.value)}
                placeholder="Mentor name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
              <input
                value={sessTime}
                onChange={(e) => setSessTime(e.target.value)}
                placeholder="Schedule (e.g. Wed 7:30 PM IST)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
              <input
                value={sessLink}
                onChange={(e) => setSessLink(e.target.value)}
                placeholder="Google Meet / Zoom URL"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add Session
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div>
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                      {s.type} • {s.domainLabel}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">{s.title}</h3>
                    <p className="text-xs text-slate-500">
                      {s.mentorName} — {s.scheduledAt}
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      await deleteLiveSession(s.id);
                      flash("Session removed.");
                      await loadAll();
                    }}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete session"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Messages */}
        {tab === "messages" && (
          <div className="space-y-3">
            {messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                No contact inquiries received yet.
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-900">{m.subject}</span>
                      <span className="ml-2 text-xs text-slate-500">
                        from {m.name} ({m.email})
                      </span>
                    </div>
                    <button
                      onClick={async () => {
                        await updateContactMessageStatus(
                          m.id,
                          m.status === "new" ? "resolved" : "new"
                        );
                        await loadAll();
                      }}
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                        m.status === "new"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {m.status === "new" ? "Mark Resolved" : "Resolved"}
                    </button>
                  </div>
                  <p className="text-sm text-slate-600">{m.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
