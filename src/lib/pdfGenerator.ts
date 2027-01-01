import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import { BRAND } from "@/config/brand";
import { CertificateRecord, Enrollment } from "./types";
import { formatReadableDate } from "./catalog";

export function getVerificationUrl(certId: string): string {
  const base =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || BRAND.websiteUrl;
  return `${base.replace(/\/$/, "")}/verify/${encodeURIComponent(certId.trim().toUpperCase())}`;
}

export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 240,
    margin: 1,
    color: {
      dark: "#0f172a",
      light: "#ffffff",
    },
  });
}

export async function downloadCertificatePdf(cert: CertificateRecord): Promise<void> {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth(); // 297
  const height = doc.internal.pageSize.getHeight(); // 210

  // Subtle off-white background
  doc.setFillColor(249, 250, 253);
  doc.rect(0, 0, width, height, "F");

  // Outer navy border
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(2.4);
  doc.rect(9, 9, width - 18, height - 18);

  // Inner indigo hairline border
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.7);
  doc.rect(13, 13, width - 26, height - 26);

  // Top decorative bar
  doc.setFillColor(15, 23, 42);
  doc.rect(13, 13, width - 26, 20, "F");
  doc.setFillColor(79, 70, 229);
  doc.rect(13, 33, width - 26, 1.8, "F");

  // Brand title in top bar
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text(BRAND.name.toUpperCase(), 24, 25.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    BRAND.cin ? `${BRAND.legalName} (CIN: ${BRAND.cin})` : BRAND.legalName,
    width - 24,
    25.5,
    { align: "right" }
  );

  // Certificate Title
  doc.setTextColor(79, 70, 229);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("VERIFIED VIRTUAL SOFTWARE INTERNSHIP", width / 2, 50, { align: "center" });

  doc.setTextColor(15, 23, 42);
  doc.setFont("times", "bold");
  doc.setFontSize(34);
  doc.text("Certificate of Completion", width / 2, 66, { align: "center" });

  // Accent divider
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.8);
  doc.line(width / 2 - 36, 72, width / 2 + 36, 72);

  // Recipient preamble
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105);
  doc.text("This is to certify that", width / 2, 84, { align: "center" });

  // Student Name
  doc.setFont("times", "bolditalic");
  doc.setFontSize(30);
  doc.setTextColor(15, 23, 42);
  doc.text(cert.studentName, width / 2, 99, { align: "center" });

  // Underline under name
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(width / 2 - 65, 103, width / 2 + 65, 103);

  // College subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(100, 116, 139);
  doc.text(cert.college || "Software Engineering Intern", width / 2, 110, {
    align: "center",
  });

  // Body description
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12.2);
  doc.setTextColor(51, 65, 85);
  const bodyLines = [
    `has successfully completed the ${cert.duration} internship program in`,
    `${cert.domainTitle} under the ${cert.tierName}`,
    `from ${formatReadableDate(cert.startDate)} to ${formatReadableDate(cert.endDate)}, completing the project:`,
  ];
  doc.text(bodyLines, width / 2, 121, { align: "center", lineHeightFactor: 1.45 });

  // Project Title Highlight Box
  doc.setFillColor(238, 242, 255);
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(width / 2 - 86, 141, 172, 12, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(55, 48, 163);
  doc.text(`"${cert.projectTitle}"  •  Grade: ${cert.grade}`, width / 2, 148.7, {
    align: "center",
  });

  // Bottom Left: QR Verification Code
  const verifyUrl = getVerificationUrl(cert.id);
  const qrData = await generateQrDataUrl(verifyUrl);
  doc.addImage(qrData, "PNG", 24, 158, 28, 28);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("SCAN TO VERIFY", 56, 167);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Certificate ID: ${cert.id}`, 56, 172.5);
  doc.text(`Issued On: ${formatReadableDate(cert.issueDate)}`, 56, 177.5);
  doc.text(`Verify at: /verify/${cert.id}`, 56, 182.5);

  // Bottom Right: Signature Block
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(width - 90, 174, width - 26, 174);
  doc.setFont("times", "italic");
  doc.setFontSize(15);
  doc.setTextColor(30, 41, 59);
  doc.text(BRAND.name, width - 58, 171, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(BRAND.signatoryName, width - 58, 179.5, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(BRAND.signatoryTitle, width - 58, 184, { align: "center" });

  // Center seal badge
  doc.setFillColor(16, 185, 129);
  doc.circle(width / 2 + 12, 174, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.text("VERIFIED", width / 2 + 12, 173.2, { align: "center" });
  doc.text("CREDENTIAL", width / 2 + 12, 176.2, { align: "center" });

  const safeName = cert.studentName.replace(/[^a-zA-Z0-9]+/g, "_");
  doc.save(`${BRAND.name}_Certificate_${safeName}_${cert.id}.pdf`);
}

export async function downloadOfferLetterPdf(enrollment: Enrollment): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth(); // 210
  const margin = 20;

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, width, 34, "F");
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 34, width, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(BRAND.name, margin, 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(BRAND.tagline, margin, 25.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(BRAND.legalName, width - margin, 16, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  if (BRAND.cin) {
    doc.text(`CIN: ${BRAND.cin}`, width - margin, 21.5, { align: "right" });
    doc.text(BRAND.email, width - margin, 26.5, { align: "right" });
  } else {
    doc.text(BRAND.email, width - margin, 21.5, { align: "right" });
    doc.text(BRAND.phone, width - margin, 26.5, { align: "right" });
  }

  // Reference & Date
  let y = 49;
  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(`Ref: ${enrollment.offerLetterId}`, margin, y);
  doc.text(`Date: ${formatReadableDate(enrollment.createdAt)}`, width - margin, y, {
    align: "right",
  });

  // Title
  y += 14;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("INTERNSHIP OFFER LETTER", width / 2, y, { align: "center" });
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.7);
  doc.line(width / 2 - 36, y + 3, width / 2 + 36, y + 3);

  // Addressee
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`Dear ${enrollment.studentName},`, margin, y);

  y += 9;
  const intro = doc.splitTextToSize(
    `We are pleased to offer you a Virtual Software Internship position in ${enrollment.domainTitle} at ${BRAND.name} (an initiative of ${BRAND.legalName}). Based on your registration, you have been selected to join our ${enrollment.tierName} cohort.`,
    width - margin * 2
  );
  doc.text(intro, margin, y, { lineHeightFactor: 1.5 });
  y += intro.length * 5.8 + 6;

  // Details Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, width - margin * 2, 50, 2, 2, "FD");

  const rows: [string, string][] = [
    ["Intern Name", enrollment.studentName],
    ["College / Institution", enrollment.college || "—"],
    ["Internship Domain", enrollment.domainTitle],
    ["Program Tier", enrollment.tierName],
    ["Duration & Schedule", `${enrollment.duration} (Remote / Virtual)`],
    ["Cohort Dates", `${formatReadableDate(enrollment.startDate)} to ${formatReadableDate(enrollment.endDate)}`],
    ["Assigned Project", enrollment.assignedProjectTitle],
  ];

  let ry = y + 8.5;
  rows.forEach(([label, val]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, margin + 6, ry);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(val, margin + 52, ry);
    ry += 6.2;
  });

  y += 61;

  // Expectations
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Program Expectations & Deliverables", margin, y);
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const bullets = [
    "Complete the assigned software project milestones and submit your GitHub repository / demo link via the PaidInternship Student Dashboard.",
    "Maintain original work, clean code documentation, and professional communication during mentorship sessions and reviews.",
    "Upon successful project review and completion, you will be issued a QR-verifiable Completion Certificate authenticated on our public verification portal.",
  ];
  bullets.forEach((item) => {
    const lines = doc.splitTextToSize(`•  ${item}`, width - margin * 2 - 4);
    doc.text(lines, margin + 2, y, { lineHeightFactor: 1.45 });
    y += lines.length * 5.2 + 2.5;
  });

  y += 6;
  const closing = doc.splitTextToSize(
    `We welcome you to the ${BRAND.name} developer community and look forward to helping you build practical, portfolio-worthy software skills.`,
    width - margin * 2
  );
  doc.text(closing, margin, y, { lineHeightFactor: 1.5 });

  // Signature + QR
  y += 28;
  const qrData = await generateQrDataUrl(`${typeof window !== "undefined" ? window.location.origin : BRAND.websiteUrl}/verify`);
  doc.addImage(qrData, "PNG", width - margin - 26, y - 4, 24, 24);
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Verification Portal", width - margin - 14, y + 23.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text("Sincerely,", margin, y);
  doc.setFont("times", "italic");
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text(BRAND.name, margin, y + 11);
  doc.setDrawColor(15, 23, 42);
  doc.line(margin, y + 13.5, margin + 56, y + 13.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(BRAND.signatoryName, margin, y + 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(BRAND.signatoryTitle, margin, y + 23.5);

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, 278, width - margin, 278);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `${BRAND.fullLegalLine}  •  ${BRAND.email}  •  ${BRAND.location}`,
    width / 2,
    284,
    { align: "center" }
  );

  const safeName = enrollment.studentName.replace(/[^a-zA-Z0-9]+/g, "_");
  doc.save(`${BRAND.name}_Offer_Letter_${safeName}_${enrollment.offerLetterId}.pdf`);
}
