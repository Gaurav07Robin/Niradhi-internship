import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { BRAND } from "@/config/brand";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                {BRAND.name}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Practical, project-based virtual software internships backed by live classes,
              mentor code reviews, official offer letters, and QR-verifiable certificates.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                {BRAND.cin
                  ? `${BRAND.legalName} (CIN: ${BRAND.cin})`
                  : `Owned & Operated by ${BRAND.ownerName}`}
              </span>
            </div>
          </div>

          {/* Programs */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Popular Tracks
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link href="/internships/full-stack-web-development" className="hover:text-white transition">Full Stack Web Dev</Link></li>
              <li><Link href="/internships/python-programming" className="hover:text-white transition">Python Programming</Link></li>
              <li><Link href="/internships/ai-machine-learning" className="hover:text-white transition">AI &amp; Machine Learning</Link></li>
              <li><Link href="/internships/data-science-analytics" className="hover:text-white transition">Data Science &amp; Analytics</Link></li>
              <li><Link href="/internships/mobile-app-development" className="hover:text-white transition">Mobile App Development</Link></li>
              <li><Link href="/internships/cybersecurity-fundamentals" className="hover:text-white transition">Cybersecurity Basics</Link></li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link href="/internships" className="hover:text-white transition">All Internships</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition">Packages &amp; Pricing</Link></li>
              <li><Link href="/register" className="hover:text-white transition">Register for Cohort</Link></li>
              <li><Link href="/verify" className="hover:text-white transition">Verify Certificate</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition">Student Dashboard</Link></li>
              <li><Link href="/refer" className="hover:text-white transition">Employee Referral Hub</Link></li>
              <li><Link href="/about" className="hover:text-white transition">About Us</Link></li>
            </ul>
          </div>

          {/* Contact & Legal */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Support &amp; Legal
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
                <div className="flex flex-col gap-1">
                  <a href={`mailto:${BRAND.email}`} className="hover:text-white transition">{BRAND.email}</a>
                  <a href={`mailto:${BRAND.secondaryEmail}`} className="hover:text-white transition">{BRAND.secondaryEmail}</a>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
                <div className="flex flex-col gap-1">
                  <span>{BRAND.phone}</span>
                  <span>{BRAND.secondaryPhone}</span>
                </div>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>{BRAND.location}</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
              <Link href="/terms" className="hover:text-slate-200 transition">Terms &amp; Conditions</Link>
              <Link href="/privacy" className="hover:text-slate-200 transition">Privacy Policy</Link>
              <Link href="/refund" className="hover:text-slate-200 transition">Refunds &amp; Cancellations</Link>
              <Link href="/contact" className="hover:text-slate-200 transition">Contact Us</Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 {BRAND.fullLegalLine}. All rights reserved.</p>
          <p>All internship packages are priced in INR (₹) • Secured by Cashfree Payments.</p>
        </div>
      </div>
    </footer>
  );
}
