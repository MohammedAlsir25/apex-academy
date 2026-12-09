'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';

const subscribeNoop = () => () => {};
import {
  Check,
  Copy,
  Download,
  FileText,
  Printer,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type { CertificateRecord } from '@/lib/storage';
import {
  CertificateDisplay,
  resolveTranscriptDetails,
  type CertificateSheetPage,
} from './CertificateDisplay';
import { SPRING_CRITICALLY_DAMPED, useSafeReducedMotion } from './FluidPrimitives';

function drawCanvasRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWhiteParchmentSealOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  topLabel: string,
  bottomLabel: string,
  withGuillocheTicks = false
) {
  ctx.save();
  // Outer Navy & White ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = withGuillocheTicks ? 2.5 : 2.5;
  ctx.strokeStyle = withGuillocheTicks ? '#F2A900' : 'rgba(0,32,91,0.85)';
  ctx.stroke();

  // Inner brushed gold / navy architectural ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 7, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = withGuillocheTicks ? 1.5 : 3;
  ctx.strokeStyle = withGuillocheTicks ? 'rgba(0,32,91,0.32)' : '#F2A900';
  ctx.stroke();

  if (withGuillocheTicks) {
    ctx.strokeStyle = '#F2A900';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const rOuter = radius - 3;
      const rInner = radius - 8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
      ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
      ctx.stroke();
    }
  }

  // Core subtle slate medallion circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 22, 0, Math.PI * 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(0,32,91,0.25)';
  ctx.stroke();

  // Geometric Navy & Gold Apex Emblem
  ctx.fillStyle = '#00205B';
  ctx.fillRect(cx - 14, cy - 14, 28, 8);
  ctx.fillRect(cx - 14, cy - 14, 8, 28);
  ctx.fillRect(cx - 14, cy + 6, 17, 8);
  ctx.fillStyle = '#F2A900';
  ctx.fillRect(cx + 6, cy + 6, 8, 8);

  ctx.fillStyle = '#00205B';
  ctx.font = '700 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(topLabel, cx, cy - radius + 19);
  ctx.fillStyle = '#003087';
  ctx.fillText(bottomLabel, cx, cy + radius - 12);
  ctx.restore();
}

export function downloadCertificatePng(
  cert: CertificateRecord,
  isDiploma = false,
  page: CertificateSheetPage = 'front'
): void {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const details = resolveTranscriptDetails(cert, isDiploma);
  const formattedDate = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

  // 1. All-White Archival Gallery Paper Canvas
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle architectural outer hairline + inset brushed-gold rule
  ctx.strokeStyle = 'rgba(0,32,91,0.18)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.strokeStyle = 'rgba(242,169,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

  // 2. Enhanced Architectural Light-Silk Vertical Ribbon with Dual Navy & Gold Vertical Rails
  const ribbonX = 64;
  const ribbonW = 160;
  const ribbonGrad = ctx.createLinearGradient(ribbonX, 24, ribbonX, canvas.height - 24);
  ribbonGrad.addColorStop(0, '#F6F8FC');
  ribbonGrad.addColorStop(0.5, '#E8EEF6');
  ribbonGrad.addColorStop(1, '#F6F8FC');
  ctx.fillStyle = ribbonGrad;
  ctx.fillRect(ribbonX, 24, ribbonW, canvas.height - 48);

  // Navy outer rail + subtle inset shadow hairline
  ctx.fillStyle = '#00205B';
  ctx.fillRect(ribbonX, 24, 4, canvas.height - 48);
  ctx.fillStyle = 'rgba(0,32,91,0.08)';
  ctx.fillRect(ribbonX + 4, 24, 3, canvas.height - 48);

  // Gold inner edge rail + subtle inset glow hairline
  ctx.fillStyle = 'rgba(242,169,0,0.18)';
  ctx.fillRect(ribbonX + ribbonW - 6, 24, 3, canvas.height - 48);
  ctx.fillStyle = '#F2A900';
  ctx.fillRect(ribbonX + ribbonW - 3, 24, 3, canvas.height - 48);

  ctx.fillStyle = '#003087';
  ctx.font = '700 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('APEX · 26', ribbonX + ribbonW / 2, 92);

  ctx.fillStyle = 'rgba(0,32,91,0.75)';
  ctx.font = '700 15px sans-serif';
  ctx.fillText(
    page === 'transcript' ? 'PAGE 02' : isDiploma ? 'DIPLOMA' : 'COURSE',
    ribbonX + ribbonW / 2,
    canvas.height - 78
  );
  ctx.textAlign = 'left';

  const contentX = 290;
  const contentRight = 1520;
  const contentW = contentRight - contentX;

  if (page === 'front') {
    // Ribbon Mastery Medallion with guilloche engraving ticks
    drawWhiteParchmentSealOnCanvas(
      ctx,
      ribbonX + ribbonW / 2,
      320,
      68,
      isDiploma ? 'TRACK' : 'COURSE',
      isDiploma ? 'DIPLOMA' : 'MASTERY',
      true
    );

    // Top Header Bar
    ctx.fillStyle = '#F2A900';
    ctx.fillRect(contentX, 88, 28, 8);
    ctx.fillRect(contentX, 88, 9, 34);
    ctx.fillRect(contentX, 113, 18, 9);
    ctx.fillRect(contentX + 21, 113, 8, 9);

    ctx.fillStyle = '#00205B';
    ctx.font = 'italic 800 32px sans-serif';
    ctx.fillText('APEX', contentX + 44, 114);
    ctx.font = '700 13px sans-serif';
    ctx.fillText('ACADEMY', contentX + 44, 130);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#003087';
    ctx.font = '700 18px sans-serif';
    ctx.fillText(
      isDiploma ? 'TRACK SPECIALIZATION DIPLOMA' : 'VERIFIED CAPSTONE CREDENTIAL',
      contentRight,
      106
    );
    ctx.fillStyle = '#475569';
    ctx.font = '600 17px monospace';
    ctx.fillText(`ID: ${cert.verificationCode}`, contentRight, 132);
    ctx.textAlign = 'left';

    // Hairline divider
    ctx.strokeStyle = 'rgba(0,32,91,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(contentX, 168);
    ctx.lineTo(contentRight, 168);
    ctx.stroke();

    // Main Dedication
    ctx.fillStyle = '#003087';
    ctx.font = '700 18px sans-serif';
    ctx.fillText('THIS CERTIFIES THAT', contentX, 250);

    ctx.fillStyle = '#00205B';
    ctx.font = 'italic 700 72px Georgia, serif';
    ctx.fillText(cert.learnerName, contentX, 336, contentW);

    ctx.fillStyle = '#334155';
    ctx.font = '400 25px sans-serif';
    ctx.fillText(
      isDiploma
        ? `has completed every capstone course in the ${cert.track} track:`
        : `has completed all ${details.moduleCount} incremental milestones and passed capstone evaluation for:`,
      contentX,
      405,
      contentW
    );

    ctx.fillStyle = '#00205B';
    ctx.font = '800 40px sans-serif';
    ctx.fillText(cert.courseTitle, contentX, 476, contentW);

    ctx.fillStyle = '#003087';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(`Capstone: ${cert.capstoneTitle}`, contentX, 526, contentW);

    ctx.fillStyle = '#475569';
    ctx.font = '400 21px sans-serif';
    ctx.fillText(cert.capstoneSummary.slice(0, 128), contentX, 578, contentW);

    // Unboxed metadata line
    ctx.fillStyle = '#00205B';
    ctx.font = '700 20px sans-serif';
    ctx.fillText(
      `Completed ${formattedDate}   ·   ${details.durationHours} Study Hours   ·   Rubric Score ${cert.rubricScore} / 100`,
      contentX,
      654,
      contentW
    );

    if (details.skills.length > 0) {
      ctx.fillStyle = '#475569';
      ctx.font = '600 17px sans-serif';
      ctx.fillText(
        `VERIFIED SKILLS:  ${details.skills.slice(0, 4).join('  ·  ')}`,
        contentX,
        702,
        contentW
      );
    }

    // Bottom Divider
    ctx.strokeStyle = 'rgba(0,32,91,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(contentX, 785);
    ctx.lineTo(contentRight, 785);
    ctx.stroke();

    // Footer Left: Official Apex Academic Board Title
    ctx.fillStyle = '#00205B';
    ctx.font = '800 24px sans-serif';
    ctx.fillText('Apex Academic Board', contentX, 896);
    ctx.fillStyle = '#475569';
    ctx.font = '600 17px sans-serif';
    ctx.fillText('Curriculum Review Council · Apex Academy', contentX, 928);

    // Footer Right: Cryptographic Registry Stamp + Engraved Board Seal (No QR)
    const sealCenterX = contentRight - 64;
    const stampWidth = 370;
    const stampX = sealCenterX - 78 - stampWidth;

    drawCanvasRoundedRect(ctx, stampX, 848, stampWidth, 110, 12);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,32,91,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#003087';
    ctx.font = '700 14px sans-serif';
    ctx.fillText('APEX VERIFIED REGISTRY', stampX + 24, 882);
    ctx.fillStyle = '#00205B';
    ctx.font = '700 17px monospace';
    ctx.fillText(`ID: ${cert.verificationCode}`, stampX + 24, 912);
    ctx.fillStyle = '#475569';
    ctx.font = '500 15px sans-serif';
    ctx.fillText(`Issued ${formattedDate}`, stampX + 24, 940);

    drawWhiteParchmentSealOnCanvas(
      ctx,
      sealCenterX,
      903,
      62,
      'ACADEMIC BOARD',
      isDiploma ? 'DIPLOMA SEAL' : 'OFFICIAL SEAL'
    );
  } else {
    // PAGE 2: ALL-WHITE OFFICIAL RUBRIC & SYLLABUS TRANSCRIPT PNG
    const dialCx = ribbonX + ribbonW / 2;
    const dialCy = 290;
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, 56, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,32,91,0.2)';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(
      dialCx,
      dialCy,
      56,
      -Math.PI / 2,
      -Math.PI / 2 + (Math.PI * 2 * Math.min(100, cert.rubricScore)) / 100
    );
    ctx.strokeStyle = '#F2A900';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#00205B';
    ctx.font = '800 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${cert.rubricScore}%`, dialCx, dialCy + 8);
    ctx.fillStyle = '#003087';
    ctx.font = '700 11px sans-serif';
    ctx.fillText('RUBRIC', dialCx, dialCy + 28);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#003087';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('OFFICIAL ACADEMIC & RUBRIC TRANSCRIPT', contentX, 96);
    ctx.fillStyle = '#00205B';
    ctx.font = '800 34px sans-serif';
    ctx.fillText(`${cert.learnerName} · ${cert.courseTitle}`, contentX, 140, 880);
    ctx.fillStyle = '#475569';
    ctx.font = '600 16px monospace';
    ctx.fillText(
      `ID: ${cert.verificationCode}  ·  ${details.durationHours} Hours  ·  ${details.moduleCount} Lessons`,
      contentX,
      172
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#00205B';
    ctx.font = '800 38px sans-serif';
    ctx.fillText(`${cert.rubricScore} / 100`, contentRight, 134);
    ctx.fillStyle = '#003087';
    ctx.font = '700 15px sans-serif';
    ctx.fillText('OVERALL SCORE (PASS >= 80)', contentRight, 162);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(0,32,91,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(contentX, 206);
    ctx.lineTo(contentRight, 206);
    ctx.stroke();

    // Left Column: Rubric Breakdown
    ctx.fillStyle = '#003087';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('CAPSTONE RUBRIC BREAKDOWN', contentX, 258);
    ctx.fillStyle = '#00205B';
    ctx.font = '700 22px sans-serif';
    ctx.fillText(cert.capstoneTitle, contentX, 294, 580);

    let ry = 354;
    details.rubricRows.forEach((row) => {
      ctx.fillStyle = '#1E293B';
      ctx.font = '600 19px sans-serif';
      ctx.fillText(row.criterion, contentX, ry, 470);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#00205B';
      ctx.font = '700 19px monospace';
      ctx.fillText(`${row.earned} / ${row.max}`, contentX + 580, ry);
      ctx.textAlign = 'left';

      ctx.strokeStyle = 'rgba(0,32,91,0.1)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(contentX, ry + 18);
      ctx.lineTo(contentX + 580, ry + 18);
      ctx.stroke();
      ry += 64;
    });

    // Right Column: Syllabus & Verified Competencies
    const rightColX = contentX + 640;
    const rightColW = contentRight - rightColX;
    ctx.fillStyle = '#003087';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('SYLLABUS & LEARNING OUTCOMES', rightColX, 258);

    let sy = 304;
    details.syllabusOutcomes.slice(0, 4).forEach((outcome, index) => {
      ctx.fillStyle = '#00205B';
      ctx.font = '700 17px monospace';
      ctx.fillText(`0${index + 1}.`, rightColX, sy);
      ctx.fillStyle = '#334155';
      ctx.font = '500 18px sans-serif';
      ctx.fillText(outcome.slice(0, 56), rightColX + 42, sy, rightColW - 42);
      sy += 48;
    });

    if (details.skills.length > 0) {
      ctx.fillStyle = '#003087';
      ctx.font = '700 16px sans-serif';
      ctx.fillText('VERIFIED COMPETENCIES', rightColX, 550);
      ctx.fillStyle = '#00205B';
      ctx.font = '600 18px sans-serif';
      ctx.fillText(details.skills.slice(0, 4).join('  ·  '), rightColX, 588, rightColW);
    }

    // Footer with Cryptographic Stamp + Engraved Board Seal (No QR)
    ctx.strokeStyle = 'rgba(0,32,91,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(contentX, 858);
    ctx.lineTo(contentRight, 858);
    ctx.stroke();

    ctx.fillStyle = '#00205B';
    ctx.font = '700 19px sans-serif';
    ctx.fillText('Apex Academic Board · Curriculum Review Council', contentX, 922);
    ctx.fillStyle = '#475569';
    ctx.font = '500 17px sans-serif';
    ctx.fillText(
      `Issued ${formattedDate} · Public Lookup: /?verify=${cert.verificationCode}`,
      contentX,
      954
    );

    const tSealX = contentRight - 56;
    const tStampW = 320;
    const tStampX = tSealX - 68 - tStampW;

    drawCanvasRoundedRect(ctx, tStampX, 886, tStampW, 92, 10);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,32,91,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#003087';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('VERIFIED TRANSCRIPT', tStampX + 20, 920);
    ctx.fillStyle = '#00205B';
    ctx.font = '700 16px monospace';
    ctx.fillText(cert.verificationCode, tStampX + 20, 952);

    drawWhiteParchmentSealOnCanvas(
      ctx,
      tSealX,
      932,
      54,
      'ACADEMIC BOARD',
      'VERIFIED RECORD'
    );
  }

  const link = document.createElement('a');
  link.download =
    page === 'transcript'
      ? `${cert.verificationCode}-transcript.png`
      : `${cert.verificationCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

interface CertificateCardProps {
  cert: CertificateRecord;
  fallbackLearnerName: string;
  isDiploma?: boolean;
}

export function CertificateCard({
  cert,
  fallbackLearnerName,
  isDiploma = false,
}: CertificateCardProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const [activePage, setActivePage] = useState<CertificateSheetPage>('front');
  const [copied, setCopied] = useState(false);
  const siteOrigin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => 'https://apex-academy.vercel.app'
  );

  const handleCopyVerifyLink = async () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/?verify=${encodeURIComponent(
      cert.verificationCode
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored safely
    }
  };

  const issuedDate = new Date(cert.issuedAt);
  const issueYear = Number.isNaN(issuedDate.getTime()) ? 2026 : issuedDate.getUTCFullYear();
  const issueMonth = Number.isNaN(issuedDate.getTime()) ? 11 : issuedDate.getUTCMonth() + 1;

  const verifyUrl = `${siteOrigin}/?verify=${encodeURIComponent(cert.verificationCode)}`;

  const linkedInAddUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    isDiploma
      ? `${cert.track} Specialization Diploma`
      : `${cert.courseTitle} — ${cert.capstoneTitle}`
  )}&organizationName=${encodeURIComponent('Apex Academy')}&issueYear=${issueYear}&issueMonth=${issueMonth}&certUrl=${encodeURIComponent(
    verifyUrl
  )}&certId=${encodeURIComponent(cert.verificationCode)}`;

  return (
    <div className="space-y-4">
      {/* Segmented Page Switcher & Action Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div
          role="tablist"
          aria-label="Certificate page view"
          className="inline-flex items-center p-1 rounded-xl bg-[#00153D] border border-white/15 self-start"
        >
          {(
            [
              { id: 'front', label: 'Page 1 · Certificate', icon: ShieldCheck },
              { id: 'transcript', label: 'Page 2 · Rubric Transcript', icon: FileText },
            ] as const
          ).map((tab) => {
            const active = activePage === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActivePage(tab.id)}
                className={`tactile-press relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  active ? 'text-[#00205B]' : 'text-white/75 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`cert-page-tab-${cert.courseId}`}
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-lg bg-[#F2A900]"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={linkedInAddUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A66C2] hover:bg-[#004182] text-xs font-bold text-white cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Add to LinkedIn</span>
          </a>

          <button
            type="button"
            onClick={handleCopyVerifyLink}
            className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00153D] border border-white/20 hover:border-[#F2A900] text-xs font-bold text-white cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#F2A900]" />
                <span>Verification Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Verification Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadCertificatePng(cert, isDiploma, activePage)}
            className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#003087] hover:bg-[#307FE2] text-xs font-bold text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {activePage === 'transcript'
                ? 'Download Transcript PNG'
                : 'Download Certificate PNG'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="tactile-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2A900] hover:bg-[#FFE264] text-[#00205B] text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save 2-Page PDF</span>
          </button>
        </div>
      </div>

      {/* Both sheets stay mounted for seamless 2-Page Landscape PDF print output */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0.96 }}
        animate={{ opacity: 1 }}
        transition={SPRING_CRITICALLY_DAMPED}
        className="space-y-6"
      >
        <div
          className={
            activePage === 'front'
              ? 'block print-certificate-sheet'
              : 'hidden print:block print-certificate-sheet'
          }
        >
          <CertificateDisplay
            cert={cert}
            fallbackLearnerName={fallbackLearnerName}
            isDiploma={isDiploma}
            page="front"
          />
        </div>

        <div
          className={
            activePage === 'transcript'
              ? 'block print-transcript-sheet'
              : 'hidden print:block print-transcript-sheet'
          }
        >
          <CertificateDisplay
            cert={cert}
            fallbackLearnerName={fallbackLearnerName}
            isDiploma={isDiploma}
            page="transcript"
          />
        </div>
      </motion.div>
    </div>
  );
}
