export type DurationOption =
  | "15 Days"
  | "1 Month"
  | "2 Months"
  | "3 Months"
  | "45 Days"
  | "60 Days";

export type TierId = "certificate" | "project" | "comprehensive";

export interface PricingTier {
  id: TierId;
  name: string;
  badge?: string;
  tagline: string;
  originalPrice: number;
  price: number;
  highlighted?: boolean;
  includesMentorship: boolean;
  includesLiveClasses: boolean;
  includesReportKit: boolean;
  includesLor: boolean;
  features: string[];
  ctaLabel: string;
}

export interface InternshipModule {
  week: string;
  title: string;
  topics: string[];
}

export interface InternshipDomain {
  slug: string;
  title: string;
  shortTitle: string;
  category:
    | "Web Development"
    | "Data & AI"
    | "Mobile & App"
    | "Backend & Cloud"
    | "Security & QA"
    | "Design";
  level: "Beginner" | "Beginner to Intermediate" | "Intermediate";
  badge?: string;
  summary: string;
  description: string;
  skills: string[];
  tools: string[];
  durations: DurationOption[];
  projects: {
    title: string;
    description: string;
    difficulty: "Starter" | "Core" | "Capstone";
  }[];
  syllabus: InternshipModule[];
  liveSessionsCount: number;
  enrolledCount: number;
  accentColor: string;
  iconName: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  college?: string;
  degree?: string;
  role: "student" | "admin";
  opinar_click_id?: string;
  opinar_campaign?: string;
  createdAt: string;
}

export type EnrollmentStatus =
  | "pending"
  | "approved"
  | "in_progress"
  | "submitted"
  | "completed"
  | "rejected";

export interface Enrollment {
  id: string;
  userId?: string;
  studentName: string;
  email: string;
  phone: string;
  college: string;
  degree: string;
  semester?: string;
  domainSlug: string;
  domainTitle: string;
  tierId: TierId;
  tierName: string;
  duration: DurationOption;
  priceQuoted: number;
  startDate: string;
  endDate: string;
  status: EnrollmentStatus;
  paymentNote: string; // e.g. "Paid via Cashfree" or "Payment pending"
  paymentStatus?: "pending" | "paid" | "failed" | "skipped";
  cashfreeOrderId?: string;
  paidAt?: string;
  offerLetterId: string;
  assignedProjectTitle: string;
  githubRepoUrl?: string;
  liveDemoUrl?: string;
  submissionNotes?: string;
  submittedAt?: string;
  mentorFeedback?: string;
  certificateId?: string;
  referralCode?: string;
  opinar_click_id?: string;
  opinar_campaign?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OpinarAdEvent {
  id: string;
  event: "impression" | "click";
  clickId: string;
  source: string;
  medium: string;
  campaign: string;
  variant: "referral" | "certificate";
  lang: "en" | "hi";
  page: string;
  referrer?: string;
  device: "mobile" | "tablet" | "desktop";
  timestamp: string;
  ipHash?: string;
  createdAt: string;
}

export interface Referrer {
  id: string; // normalized uppercase code
  code: string;
  name: string;
  role: string;
  ownerUid?: string;
  email?: string;
  phone?: string;
  bonusPerReferral: number; // INR bonus per successful PAID referral
  clicks: number;
  shares: number;
  totalReferrals?: number; // synced from enrollments for minimal referral view
  successfulReferrals?: number; // synced count of paid enrollments
  active: boolean;
  createdAt: string;
}

export interface CertificateRecord {
  id: string; // e.g., NRD-2026-482190
  enrollmentId?: string;
  studentName: string;
  email: string;
  college: string;
  domainSlug: string;
  domainTitle: string;
  projectTitle: string;
  duration: DurationOption;
  tierName: string;
  startDate: string;
  endDate: string;
  issueDate: string;
  grade: string;
  status: "valid" | "revoked";
  issuedBy: string;
  createdAt: string;
}

export interface LiveSession {
  id: string;
  title: string;
  domainSlug: string; // "all" or specific slug
  domainLabel: string;
  mentorName: string;
  scheduledAt: string; // ISO string or readable datetime
  durationMinutes: number;
  meetLink: string;
  type: "Live Class" | "Doubt Clearing" | "Code Review" | "Workshop";
  recordingUrl?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "new" | "resolved";
  createdAt: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
