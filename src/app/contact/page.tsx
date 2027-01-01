"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { BRAND } from "@/config/brand";
import { createContactMessage } from "@/lib/dataService";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Internship Inquiry");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setBusy(true);
    try {
      await createContactMessage({
        id: `MSG-${Date.now().toString(36).toUpperCase()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
        status: "new",
        createdAt: new Date().toISOString(),
      });
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-slate-50 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Contact {BRAND.name}
          </h1>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Mail className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Email Support
                </p>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="block text-sm font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {BRAND.email}
                </a>
                <a
                  href={`mailto:${BRAND.secondaryEmail}`}
                  className="block text-sm font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {BRAND.secondaryEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Phone className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Phone / WhatsApp
                </p>
                <a
                  href={`https://wa.me/${BRAND.whatsappNumber}`}
                  className="block text-sm font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {BRAND.phone}
                </a>
                <a
                  href={`https://wa.me/${BRAND.secondaryWhatsappNumber}`}
                  className="block text-sm font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {BRAND.secondaryPhone}
                </a>
              </div>
            </div>

            {[
              { icon: MapPin, label: "Operations", value: BRAND.location },
              { icon: MessageSquare, label: "Owner / Entity", value: BRAND.fullLegalLine },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            {sent ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h2 className="text-xl font-extrabold text-slate-900">Message Received!</h2>
                <p className="text-sm text-slate-600">
                  Thank you for reaching out. Our team will respond shortly via email or WhatsApp.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="mt-3 text-sm font-bold text-indigo-600 hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Your Name *</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Email *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Phone</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91..."
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Subject</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                    >
                      <option>Internship Inquiry</option>
                      <option>Certificate Verification Help</option>
                      <option>College / Bulk Partnership</option>
                      <option>Mentor Support</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Message *</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help you?"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
