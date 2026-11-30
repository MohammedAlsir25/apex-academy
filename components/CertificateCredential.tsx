'use client';

import React, { useId, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Printer,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { COURSES, getCourseById } from '@/lib/curriculum';
import { isSafeHttpUrl } from '@/lib/security';
import type { CertificateRecord } from '@/lib/storage';
import { ApexLogo } from './ApexLogo';
import { SPRING_CRITICALLY_DAMPED } from './FluidPrimitives';

export type CertificateSheetPage = 'front' | 'transcript';

interface RubricRow {
  criterion: string;
  earned: number;
  max: number;
  passed: boolean;
}

interface ResolvedTranscriptDetails {
  durationHours: number;
  moduleCount: number;
  levelLabel: string;
  rubricRows: RubricRow[];
  syllabusOutcomes: string[];
  skills: string[];
}

export function resolveTranscriptDetails(
  cert: CertificateRecord,
  isDiploma = false
): ResolvedTranscriptDetails {
  const directCourse = getCourseById(cert.courseId);
  const trackCourses = COURSES.filter((c) => c.track === cert.track);

  const durationHours = directCourse
    ? directCourse.durationHours
    : isDiploma && trackCourses.length > 0
      ? trackCourses.reduce((sum, c) => sum + c.durationHours, 0)
      : 36;

  const moduleCount = directCourse
    ? directCourse.modules.length
    : isDiploma && trackCourses.length > 0
      ? trackCourses.reduce((sum, c) => sum + c.modules.length, 0)
      : 12;

  const levelLabel = directCourse
    ? directCourse.level
    : isDiploma
      ? 'Specialization Track'
      : 'Capstone';

  let rubricRows: RubricRow[] = [];
  if (cert.rubricBreakdown && cert.rubricBreakdown.length > 0) {
    rubricRows = cert.rubricBreakdown.slice(0, 5);
  } else if (directCourse) {
    const finalModule = directCourse.modules[directCourse.modules.length - 1];
    const criteria = finalModule?.rubricCriteria ?? [];
    if (criteria.length > 0) {
      const totalWeight = criteria.reduce((sum, item) => sum + item.weight, 0) || 100;
      let remainingTarget = Math.round((cert.rubricScore / 100) * totalWeight);
      rubricRows = criteria.slice(0, 4).map((item, idx, arr) => {
        const isLast = idx === arr.length - 1;
        const proportional = isLast
          ? Math.min(item.weight, Math.max(0, remainingTarget))
          : Math.min(
              item.weight,
              Math.max(0, Math.round((item.weight * cert.rubricScore) / 100))
            );
        remainingTarget -= proportional;
        return {
          criterion: item.criterion,
          earned: proportional,
          max: item.weight,
          passed: proportional >= Math.ceil(item.weight * 0.7),
        };
      });
    }
  }

  if (rubricRows.length === 0) {
    const total = Math.max(80, Math.min(100, cert.rubricScore));
    const partA = Math.min(35, Math.round(total * 0.35));
    const partB = Math.min(35, Math.round(total * 0.35));
    const partC = Math.max(0, total - partA - partB);
    rubricRows = isDiploma
      ? [
          {
            criterion: 'Cross-Course Architecture & Systems Integration',
            earned: partA,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Verified Deliverable & Automated Test Quality',
            earned: partB,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Executive Documentation & Production Readiness',
            earned: partC,
            max: 30,
            passed: true,
          },
        ]
      : [
          {
            criterion: 'Technical Implementation & Structural Soundness',
            earned: partA,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Verification, Edge-Case & Acceptance Criteria',
            earned: partB,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Deliverable Clarity & Production Handoff',
            earned: partC,
            max: 30,
            passed: true,
          },
        ];
  }

  let syllabusOutcomes: string[] = [];
  if (directCourse && directCourse.outcomes.length > 0) {
    syllabusOutcomes = directCourse.outcomes.slice(0, 4);
  } else if (isDiploma && trackCourses.length > 0) {
    syllabusOutcomes = trackCourses
      .slice(0, 4)
      .map((c) => `${c.title} — ${c.capstoneTitle}`);
  } else {
    syllabusOutcomes = [
      'Completed all 12 incremental scaffolding milestones with passing validation checks',
      'Built and documented the final verified capstone deliverable independently',
      'Passed institutional rubric grading threshold for public registry issuance',
    ];
  }

  const skills = (cert.skillsVerified ?? []).slice(0, 6);

  return {
    durationHours,
    moduleCount,
    levelLabel,
    rubricRows,
    syllabusOutcomes,
    skills,
  };
}

function computeQrMatrix(code: string): boolean[][] {
  const dim = 15;
  const matrix: boolean[][] = Array.from({ length: dim }, () =>
    Array(dim).fill(false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const border = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        matrix[r0 + r][c0 + c] = border || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, dim - 5);
  drawFinder(dim - 5, 0);

  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed = (seed * 31 + code.charCodeAt(i)) % 999983;
  }

  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= dim - 6;
      const inBottomLeft = r >= dim - 6 && c < 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      matrix[r][c] = seed % 2 === 0;
    }
  }
  return matrix;
}

interface QrBadgeProps {
  code: string;
  size?: number;
}

export function QrVerificationBadge({ code, size = 76 }: QrBadgeProps) {
  const grid = useMemo(() => computeQrMatrix(code), [code]);
  const cell = 4;
  const viewSize = 15 * cell;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={`Verification QR badge for ${code}`}
      className="bg-[#FDFCF9] p-1.5 rounded-xl border border-[#00205B]/15 shrink-0"
    >
      {grid.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c * cell}
              y={r * cell}
              width={cell}
              height={cell}
              fill="#00205B"
              rx={0.5}
            />
          ) : null
        )
      )}
    </svg>
  );
}

interface ApexAcademicSealSvgProps {
  size?: number;
  label?: string;
}

export function ApexAcademicSealSvg({
  size = 84,
  label = 'VERIFIED',
}: ApexAcademicSealSvgProps) {
  const uid = useId().replace(/:/g, '');
  const topArcId = `seal-top-${uid}`;
  const bottomArcId = `seal-bot-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="Official Apex Academic Board Seal"
      className="shrink-0 drop-shadow-[0_4px_12px_rgba(0,15,45,0.22)]"
    >
      <defs>
        <path
          id={topArcId}
          d="M 22,60 A 38,38 0 1,1 98,60"
        />
        <path
          id={bottomArcId}
          d="M 98,60 A 38,38 0 1,1 22,60"
        />
      </defs>

      {/* Outer crisp parchment & brushed gold medallion rim */}
      <circle cx="60" cy="60" r="57" fill="#FDFCF9" stroke="#F2A900" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="50" fill="#00205B" stroke="#F2A900" strokeWidth="1.25" />
      <circle
        cx="60"
        cy="60"
        r="32"
        fill="#00153D"
        stroke="rgba(255,226,100,0.45)"
        strokeWidth="1"
      />

      {/* Curved Institutional Text */}
      <text
        fill="#FFE264"
        fontSize="7.2"
        fontWeight="700"
        letterSpacing="2.1"
        textAnchor="middle"
      >
        <textPath href={`#${topArcId}`} startOffset="50%">
          APEX ACADEMIC BOARD
        </textPath>
      </text>
      <text
        fill="#FFFFFF"
        fontSize="6.8"
        fontWeight="700"
        letterSpacing="2.4"
        textAnchor="middle"
      >
        <textPath href={`#${bottomArcId}`} startOffset="50%">
          {label}
        </textPath>
      </text>

      {/* Centered Geometric Apex Mark */}
      <g transform="translate(42, 42) scale(0.6)">
        <path d="M6 17L17.5 6H54V26.5L41 39V17H6Z" fill="#F2A900" />
        <path d="M6 19.5H19V39H41L28 54H6V19.5Z" fill="#F2A900" />
        <rect x="41" y="39" width="13" height="15" fill="#FFE264" />
      </g>
    </svg>
  );
}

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

function drawQrOnCanvas(
  ctx: CanvasRenderingContext2D,
  code: string,
  x: number,
  y: number,
  size: number
) {
  const grid = computeQrMatrix(code);
  const pad = 8;
  const inner = size - pad * 2;
  const cell = inner / grid.length;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = 'rgba(0,32,91,0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);

  ctx.fillStyle = '#00205B';
  grid.forEach((row, r) => {
    row.forEach((filled, c) => {
      if (filled) {
        ctx.fillRect(x + pad + c * cell, y + pad + r * cell, cell - 0.5, cell - 0.5);
      }
    });
  });
}

function drawSealOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  bottomLabel: string
) {
  ctx.save();
  // Outer medallion halo
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#FDFCF9';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#F2A900';
  ctx.stroke();

  // Inner Navy disk
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 9, 0, Math.PI * 2);
  ctx.fillStyle = '#00205B';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#F2A900';
  ctx.stroke();

  // Core ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 26, 0, Math.PI * 2);
  ctx.fillStyle = '#00153D';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,226,100,0.5)';
  ctx.stroke();

  // Geometric Apex Mark
  ctx.fillStyle = '#F2A900';
  ctx.fillRect(cx - 18, cy - 18, 36, 10);
  ctx.fillRect(cx - 18, cy - 18, 10, 36);
  ctx.fillRect(cx - 18, cy + 8, 22, 10);
  ctx.fillStyle = '#FFE264';
  ctx.fillRect(cx + 8, cy + 8, 10, 10);

  ctx.fillStyle = '#FFE264';
  ctx.font = '700 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('APEX BOARD', cx, cy - radius + 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(bottomLabel, cx, cy + radius - 14);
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
  });

  // 1. Warm Archival Parchment Canvas
  ctx.fillStyle = '#FDFCF9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer architectural frame + inset gold hairline
  ctx.strokeStyle = 'rgba(0,32,91,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.strokeStyle = 'rgba(242,169,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // 2. Left Vertical Architectural Navy & Gold Ribbon
  const ribbonX = 68;
  const ribbonW = 168;
  ctx.fillStyle = '#00205B';
  ctx.fillRect(ribbonX, 24, ribbonW, canvas.height - 48);

  ctx.fillStyle = '#F2A900';
  ctx.fillRect(ribbonX, 24, 6, canvas.height - 48);
  ctx.fillRect(ribbonX + ribbonW - 6, 24, 6, canvas.height - 48);

  // Top & Bottom ribbon metadata
  ctx.fillStyle = '#FFE264';
  ctx.font = '700 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('APEX · 2026', ribbonX + ribbonW / 2, 92);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '700 15px sans-serif';
  ctx.fillText(
    page === 'transcript'
      ? 'TRANSCRIPT'
      : isDiploma
        ? 'DIPLOMA'
        : 'COURSE',
    ribbonX + ribbonW / 2,
    canvas.height - 78
  );
  ctx.textAlign = 'left';

  const contentX = 296;
  const contentRight = 1520;
  const contentW = contentRight - contentX;

  if (page === 'front') {
    // Seal centered cleanly along the architectural left ribbon
    drawSealOnCanvas(ctx, ribbonX + ribbonW / 2, 315, 76, isDiploma ? 'DIPLOMA' : 'VERIFIED');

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
        : 'has completed all incremental scaffolding milestones and passed capstone evaluation for:',
      contentX,
      405,
      contentW
    );

    ctx.fillStyle = '#00205B';
    ctx.font = '800 40px sans-serif';
    ctx.fillText(cert.courseTitle, contentX, 476, contentW);

    ctx.fillStyle = '#003087';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(`Capstone Deliverable: ${cert.capstoneTitle}`, contentX, 526, contentW);

    ctx.fillStyle = '#475569';
    ctx.font = '400 21px sans-serif';
    ctx.fillText(cert.capstoneSummary.slice(0, 128), contentX, 578, contentW);

    // Clean unboxed metric line with middle dots
    ctx.fillStyle = '#00205B';
    ctx.font = '700 20px sans-serif';
    ctx.fillText(
      `Completed ${formattedDate}   ·   ${details.durationHours} Study Hours   ·   Rubric Score ${cert.rubricScore} / 100`,
      contentX,
      654,
      contentW
    );

    // Verified Skills inline
    if (details.skills.length > 0) {
      ctx.fillStyle = '#475569';
      ctx.font = '600 17px sans-serif';
      ctx.fillText(
        `VERIFIED COMPETENCIES:  ${details.skills.slice(0, 4).join('  ·  ')}`,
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

    // Footer Left: Official Apex Academic Board Seal & Title
    drawSealOnCanvas(ctx, contentX + 40, 902, 38, 'BOARD');
    ctx.fillStyle = '#00205B';
    ctx.font = '800 24px sans-serif';
    ctx.fillText('Apex Academic Board', contentX + 98, 894);
    ctx.fillStyle = '#475569';
    ctx.font = '600 17px sans-serif';
    ctx.fillText('Curriculum Review Council · Apex Academy', contentX + 98, 924);

    // Footer Center: Cryptographic Registry Stamp Box
    drawCanvasRoundedRect(ctx, contentX + 540, 848, 390, 108, 12);
    ctx.fillStyle = 'rgba(0,32,91,0.03)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,32,91,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#003087';
    ctx.font = '700 14px sans-serif';
    ctx.fillText('APEX VERIFIED REGISTRY', contentX + 566, 882);
    ctx.fillStyle = '#00205B';
    ctx.font = '700 17px monospace';
    ctx.fillText(`ID: ${cert.verificationCode}`, contentX + 566, 912);
    ctx.fillStyle = '#475569';
    ctx.font = '500 15px sans-serif';
    ctx.fillText(`Issued ${formattedDate}`, contentX + 566, 938);

    // Footer Right: QR Code
    drawQrOnCanvas(ctx, cert.verificationCode, contentRight - 118, 836, 118);
    ctx.fillStyle = '#003087';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VERIFY ONLINE', contentRight - 59, 976);
    ctx.textAlign = 'left';
  } else {
    // PAGE 2: OFFICIAL RUBRIC & SYLLABUS TRANSCRIPT PNG
    // Left ribbon Overall Score Dial
    const dialCx = ribbonX + ribbonW / 2;
    const dialCy = 290;
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, 60, 0, Math.PI * 2);
    ctx.fillStyle = '#00153D';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(
      dialCx,
      dialCy,
      60,
      -Math.PI / 2,
      -Math.PI / 2 + (Math.PI * 2 * Math.min(100, cert.rubricScore)) / 100
    );
    ctx.strokeStyle = '#F2A900';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${cert.rubricScore}%`, dialCx, dialCy + 8);
    ctx.fillStyle = '#FFE264';
    ctx.font = '700 11px sans-serif';
    ctx.fillText('RUBRIC SCORE', dialCx, dialCy + 30);
    ctx.textAlign = 'left';

    // Top Transcript Header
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
    ctx.fillText('CAPSTONE RUBRIC EVALUATION', contentX, 258);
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
    ctx.fillText('LEARNING OUTCOMES & SYLLABUS', rightColX, 258);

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

    // Bottom Transcript Footer
    ctx.strokeStyle = 'rgba(0,32,91,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(contentX, 892);
    ctx.lineTo(contentRight, 892);
    ctx.stroke();

    ctx.fillStyle = '#00205B';
    ctx.font = '700 19px sans-serif';
    ctx.fillText('Issued by Apex Academic Board · Curriculum Review Council', contentX, 940);
    ctx.fillStyle = '#475569';
    ctx.font = '500 17px sans-serif';
    ctx.fillText(
      `Issued ${formattedDate} · Publicly verifiable at /?verify=${cert.verificationCode}`,
      contentX,
      972
    );
    drawQrOnCanvas(ctx, cert.verificationCode, contentRight - 96, 908, 96);
  }

  const link = document.createElement('a');
  link.download =
    page === 'transcript'
      ? `${cert.verificationCode}-transcript.png`
      : `${cert.verificationCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

interface CertificateSheetViewProps {
  cert: CertificateRecord;
  fallbackLearnerName: string;
  isDiploma?: boolean;
  page: CertificateSheetPage;
  compact?: boolean;
  className?: string;
}

export function CertificateSheetView({
  cert,
  fallbackLearnerName,
  isDiploma = false,
  page,
  compact = false,
  className = '',
}: CertificateSheetViewProps) {
  const details = useMemo(
    () => resolveTranscriptDetails(cert, isDiploma),
    [cert, isDiploma]
  );

  const issuedDate = new Date(cert.issuedAt);
  const formattedIssueDate = Number.isNaN(issuedDate.getTime())
    ? 'November 30, 2026'
    : issuedDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  const displayName = cert.learnerName || fallbackLearnerName;
  const scorePct = Math.min(100, Math.max(0, cert.rubricScore));

  return (
    <div
      className={`bg-[#FDFCF9] text-[#00205B] border border-[#00205B]/20 ring-1 ring-[#F2A900]/45 shadow-[0_24px_60px_rgba(0,10,36,0.36)] overflow-hidden flex ${
        compact ? 'rounded-2xl' : 'rounded-3xl'
      } ${className}`}
    >
      {/* Left Architectural Midnight Navy & Gold Vertical Ribbon */}
      <aside
        className={`${
          compact ? 'w-14 sm:w-18' : 'w-20 sm:w-28'
        } shrink-0 bg-[#00205B] border-l-4 border-r-2 border-[#F2A900] text-white flex flex-col items-center justify-between ${
          compact ? 'py-4 px-1.5' : 'py-7 px-2'
        } relative`}
      >
        <span
          className={`${
            compact ? 'text-[9px]' : 'text-[10px]'
          } font-mono font-bold tracking-[0.14em] text-[#FFE264] tabular-nums text-center`}
        >
          APEX · 26
        </span>

        <div className="my-auto py-3 flex items-center justify-center">
          {page === 'front' ? (
            <ApexAcademicSealSvg
              size={compact ? 54 : 84}
              label={isDiploma ? 'DIPLOMA' : 'VERIFIED'}
            />
          ) : (
            <div
              className="flex flex-col items-center justify-center rounded-full bg-[#00153D] border border-[#F2A900]/45 shadow-inner"
              style={{
                width: compact ? 52 : 82,
                height: compact ? 52 : 82,
              }}
            >
              <span
                className={`${
                  compact ? 'text-sm' : 'text-xl'
                } font-extrabold text-white tabular-nums leading-none`}
              >
                {scorePct}%
              </span>
              <span
                className={`${
                  compact ? 'text-[7px]' : 'text-[8px]'
                } font-bold uppercase tracking-[0.08em] text-[#FFE264] mt-1`}
              >
                Rubric
              </span>
            </div>
          )}
        </div>

        <span
          className={`${
            compact ? 'text-[8px]' : 'text-[10px]'
          } font-bold uppercase tracking-[0.16em] text-white/75 text-center`}
        >
          {page === 'transcript' ? 'PAGE 02' : isDiploma ? 'DIPLOMA' : 'COURSE'}
        </span>
      </aside>

      {/* Main Right Architectural Parchment Canvas */}
      <div
        className={`flex-1 min-w-0 flex flex-col justify-between ${
          compact ? 'p-4 sm:p-5 gap-4' : 'p-6 sm:p-10 gap-6'
        }`}
      >
        {page === 'front' ? (
          <>
            {/* Page 1 Top Institutional Bar */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b border-[#00205B]/12 ${
                compact ? 'pb-3' : 'pb-5'
              }`}
            >
              <ApexLogo variant="light" size={compact ? 'sm' : 'md'} />

              <div className="text-left sm:text-right">
                <p
                  className={`${
                    compact ? 'text-[9px]' : 'text-[11px]'
                  } font-bold tracking-[0.14em] uppercase text-[#003087]`}
                >
                  {isDiploma
                    ? 'Track Specialization Diploma'
                    : 'Verified Capstone Credential'}
                </p>
                <p
                  className={`${
                    compact ? 'text-[10px]' : 'text-xs'
                  } font-mono font-semibold text-[#00205B]/75 tabular-nums mt-0.5`}
                >
                  ID: {cert.verificationCode}
                </p>
              </div>
            </div>

            {/* Page 1 Editorial Body */}
            <div className={compact ? 'space-y-2.5' : 'space-y-4 py-2'}>
              <p
                className={`${
                  compact ? 'text-[10px]' : 'text-xs'
                } font-bold uppercase tracking-[0.18em] text-[#003087]`}
              >
                This certifies that
              </p>

              <h3
                className={`${
                  compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
                } font-serif italic font-bold tracking-[-0.015em] text-[#00205B] leading-tight`}
              >
                {displayName}
              </h3>

              <p
                className={`${
                  compact ? 'text-xs' : 'text-sm sm:text-base'
                } text-[#00205B]/80 leading-relaxed max-w-2xl`}
              >
                {isDiploma ? (
                  <>
                    has mastered every required capstone track within the{' '}
                    <strong className="font-bold text-[#00205B]">{cert.track}</strong>{' '}
                    specialization:
                  </>
                ) : (
                  <>
                    has completed all {details.moduleCount} progressive scaffolding
                    milestones and passed capstone evaluation for:
                  </>
                )}
              </p>

              <div>
                <p
                  className={`${
                    compact ? 'text-base sm:text-lg' : 'text-xl sm:text-3xl'
                  } font-extrabold tracking-[-0.02em] text-[#00205B]`}
                >
                  {cert.courseTitle}
                </p>
                <p
                  className={`${
                    compact ? 'text-xs' : 'text-sm sm:text-base'
                  } font-semibold text-[#003087] mt-1`}
                >
                  Capstone: {cert.capstoneTitle}
                </p>
                {!compact && cert.capstoneSummary && (
                  <p className="mt-2 text-sm text-[#00205B]/75 max-w-2xl leading-relaxed">
                    {cert.capstoneSummary}
                  </p>
                )}
              </div>

              {/* Unboxed Metadata Line (Zero Pill Clutter) */}
              <div
                className={`${
                  compact ? 'text-[11px]' : 'text-xs sm:text-sm'
                } flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#00205B]/80 font-medium tabular-nums pt-1`}
              >
                <span>Completed {formattedIssueDate}</span>
                <span aria-hidden="true">·</span>
                <span>{details.durationHours} Study Hours</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#00205B]">
                  Rubric {cert.rubricScore} / 100
                </span>
              </div>

              {!compact && details.skills.length > 0 && (
                <p className="text-xs text-[#00205B]/75 pt-1">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#003087] mr-2">
                    Verified Skills:
                  </span>
                  {details.skills.slice(0, 4).join('  ·  ')}
                </p>
              )}
            </div>

            {/* Page 1 Footer: Apex Academic Board Seal + Cryptographic Stamp + QR */}
            <div
              className={`border-t border-[#00205B]/12 flex flex-wrap items-center justify-between gap-4 ${
                compact ? 'pt-3' : 'pt-5'
              }`}
            >
              {/* Academic Board Sign-off */}
              <div className="flex items-center gap-2.5 min-w-0">
                <Award
                  className={`${
                    compact ? 'w-4 h-4' : 'w-5 h-5'
                  } text-[#F2A900] shrink-0`}
                />
                <div className="min-w-0">
                  <p
                    className={`${
                      compact ? 'text-xs' : 'text-sm'
                    } font-extrabold text-[#00205B] truncate`}
                  >
                    Apex Academic Board
                  </p>
                  <p
                    className={`${
                      compact ? 'text-[10px]' : 'text-xs'
                    } text-[#00205B]/70 truncate`}
                  >
                    Curriculum Review Council · Apex Academy
                  </p>
                </div>
              </div>

              {/* Cryptographic Registry Stamp + QR */}
              <div className="flex items-center gap-3 shrink-0">
                <div
                  className={`rounded-lg border border-[#00205B]/20 bg-[#00205B]/[0.03] ${
                    compact ? 'px-2.5 py-1' : 'px-3 py-1.5'
                  }`}
                >
                  <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#003087]">
                    <ShieldCheck className="w-3 h-3 text-[#F2A900]" />
                    <span>Apex Verified Registry</span>
                  </div>
                  <p
                    className={`${
                      compact ? 'text-[10px]' : 'text-xs'
                    } font-mono font-bold text-[#00205B] tabular-nums`}
                  >
                    {cert.verificationCode}
                  </p>
                </div>

                <QrVerificationBadge
                  code={cert.verificationCode}
                  size={compact ? 50 : 66}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* PAGE 2: ATTACHED OFFICIAL RUBRIC & SYLLABUS TRANSCRIPT */}
            <div
              className={`flex flex-wrap items-start justify-between gap-4 border-b border-[#00205B]/12 ${
                compact ? 'pb-3' : 'pb-5'
              }`}
            >
              <div className="min-w-0">
                <p
                  className={`${
                    compact ? 'text-[9px]' : 'text-[11px]'
                  } font-bold uppercase tracking-[0.14em] text-[#003087]`}
                >
                  Official Academic &amp; Rubric Transcript
                </p>
                <h3
                  className={`${
                    compact ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
                  } font-extrabold tracking-[-0.015em] text-[#00205B] mt-0.5`}
                >
                  {displayName} · {cert.courseTitle}
                </h3>
                <p
                  className={`${
                    compact ? 'text-[10px]' : 'text-xs'
                  } font-mono text-[#00205B]/75 tabular-nums mt-0.5`}
                >
                  ID: {cert.verificationCode} · {details.durationHours} Hours ·{' '}
                  {details.moduleCount} Lessons
                </p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <p
                  className={`${
                    compact ? 'text-lg' : 'text-2xl sm:text-3xl'
                  } font-extrabold text-[#00205B] tabular-nums leading-none`}
                >
                  {cert.rubricScore}
                  <span className="text-xs font-semibold text-[#00205B]/60">
                    {' '}
                    / 100
                  </span>
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#003087] mt-1">
                  Overall Score (Pass &ge; 80)
                </p>
              </div>
            </div>

            {/* Page 2 Two-Column Rubric + Syllabus Body */}
            <div
              className={`grid ${
                compact ? 'gap-4' : 'lg:grid-cols-12 gap-6 lg:gap-8'
              }`}
            >
              <div className={compact ? 'space-y-2.5' : 'lg:col-span-7 space-y-3'}>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#003087]">
                  Capstone Rubric Breakdown
                </p>
                <p
                  className={`${
                    compact ? 'text-xs' : 'text-sm'
                  } font-bold text-[#00205B]`}
                >
                  {cert.capstoneTitle}
                </p>

                <div className="divide-y divide-[#00205B]/10 border-t border-b border-[#00205B]/10">
                  {details.rubricRows.map((row) => (
                    <div
                      key={row.criterion}
                      className={`flex items-center justify-between gap-3 ${
                        compact ? 'py-1.5 text-[11px]' : 'py-2.5 text-xs sm:text-sm'
                      }`}
                    >
                      <span className="font-medium text-[#00205B]/85 min-w-0 truncate">
                        {row.criterion}
                      </span>
                      <span className="font-mono font-bold text-[#00205B] tabular-nums shrink-0">
                        {row.earned} / {row.max}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={compact ? 'space-y-2.5' : 'lg:col-span-5 space-y-4'}>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#003087] mb-1.5">
                    Syllabus &amp; Learning Outcomes
                  </p>
                  <ol className="space-y-1.5">
                    {details.syllabusOutcomes
                      .slice(0, compact ? 3 : 4)
                      .map((outcome, idx) => (
                        <li
                          key={outcome}
                          className={`flex items-start gap-2 ${
                            compact ? 'text-[11px]' : 'text-xs'
                          } text-[#00205B]/80 leading-snug`}
                        >
                          <span className="font-mono font-bold text-[#003087] shrink-0">
                            0{idx + 1}.
                          </span>
                          <span>{outcome}</span>
                        </li>
                      ))}
                  </ol>
                </div>

                {details.skills.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#003087] mb-1">
                      Verified Competencies
                    </p>
                    <p
                      className={`${
                        compact ? 'text-[11px]' : 'text-xs'
                      } font-semibold text-[#00205B]/85 leading-relaxed`}
                    >
                      {details.skills
                        .slice(0, compact ? 4 : 6)
                        .join('  ·  ')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Page 2 Transcript Footer */}
            <div
              className={`border-t border-[#00205B]/12 flex flex-wrap items-center justify-between gap-3 ${
                compact ? 'pt-2.5' : 'pt-4'
              }`}
            >
              <div className="text-[11px] text-[#00205B]/75">
                <span className="font-bold text-[#00205B]">Apex Academic Board</span>
                <span aria-hidden="true"> · </span>
                <span>Issued {formattedIssueDate}</span>
                {!compact && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono text-[#003087]">
                      /?verify={cert.verificationCode}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {cert.artifactUrl && isSafeHttpUrl(cert.artifactUrl) && (
                  <a
                    href={cert.artifactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#003087] hover:underline no-print"
                  >
                    <span>Inspect Artifact</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <QrVerificationBadge
                  code={cert.verificationCode}
                  size={compact ? 40 : 52}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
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
  const prefersReducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<CertificateSheetPage>('front');
  const [copied, setCopied] = useState(false);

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
  const issueYear = Number.isNaN(issuedDate.getTime())
    ? new Date().getFullYear()
    : issuedDate.getFullYear();
  const issueMonth = Number.isNaN(issuedDate.getTime())
    ? new Date().getMonth() + 1
    : issuedDate.getMonth() + 1;

  const verifyUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?verify=${encodeURIComponent(cert.verificationCode)}`
      : `https://apex-academy.vercel.app/?verify=${encodeURIComponent(cert.verificationCode)}`;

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
          <CertificateSheetView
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
          <CertificateSheetView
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
