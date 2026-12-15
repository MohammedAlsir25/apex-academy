'use client';

import React from 'react';
import Image, { type StaticImageData } from 'next/image';
import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  Briefcase,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  Kanban,
  Layers,
  Megaphone,
  Share2,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { DisciplineTrack } from '@/lib/curriculum-types';

interface CourseCoverImageProps {
  src?: StaticImageData | string | null;
  alt: string;
  courseId?: string;
  track?: DisciplineTrack | string;
  sizes?: string;
  priority?: boolean;
  loading?: 'eager' | 'lazy';
  variant?: 'card' | 'hero' | 'compact';
  className?: string;
  /** Cover sits inside a link/button that already names the course:
      keep the designed-cover title visible, hide the image from AT. */
  decorative?: boolean;
}

interface CourseVisualMeta {
  code: string;
  trackShort: string;
  gradient: string;
  accentHex: string;
  iconKey:
    | 'terminal'
    | 'sparkles'
    | 'brain'
    | 'code'
    | 'briefcase'
    | 'database'
    | 'chart'
    | 'shield'
    | 'sheet'
    | 'cpu'
    | 'layers'
    | 'kanban'
    | 'megaphone'
    | 'share'
    | 'book';
}

const VISUAL_BY_COURSE_ID: Record<string, CourseVisualMeta> = {
  'python-programming-mastery': {
    code: 'PY',
    trackShort: 'PYTHON',
    gradient: 'linear-gradient(135deg, #0D47A1 0%, #0056D2 55%, #1D6FE8 100%)',
    accentHex: '#FFE264',
    iconKey: 'terminal',
  },
  'prompt-engineering-systems': {
    code: 'AI',
    trackShort: 'PROMPTS',
    gradient: 'linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 55%, #0284C7 100%)',
    accentHex: '#FFE264',
    iconKey: 'sparkles',
  },
  'machine-learning-engineering': {
    code: 'ML',
    trackShort: 'ML LABS',
    gradient: 'linear-gradient(135deg, #0F3D91 0%, #0056D2 55%, #2563EB 100%)',
    accentHex: '#FFE264',
    iconKey: 'brain',
  },
  'fullstack-web-typescript': {
    code: 'TS',
    trackShort: 'FULL-STACK',
    gradient: 'linear-gradient(135deg, #0B4FBF 0%, #0056D2 52%, #0284C7 100%)',
    accentHex: '#FFE264',
    iconKey: 'code',
  },
  'ai-for-business-leaders': {
    code: 'AI·BIZ',
    trackShort: 'STRATEGY',
    gradient: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 55%, #3B82F6 100%)',
    accentHex: '#FFE264',
    iconKey: 'briefcase',
  },
  'sql-relational-mastery': {
    code: 'SQL',
    trackShort: 'DATABASES',
    gradient: 'linear-gradient(135deg, #035388 0%, #026AA7 55%, #0056D2 100%)',
    accentHex: '#BAE6FD',
    iconKey: 'database',
  },
  'data-analyst-bi-track': {
    code: 'BI',
    trackShort: 'ANALYTICS',
    gradient: 'linear-gradient(135deg, #075985 0%, #0284C7 55%, #2563EB 100%)',
    accentHex: '#FFE264',
    iconKey: 'chart',
  },
  'cybersecurity-analyst-defense': {
    code: 'SEC',
    trackShort: 'SECURITY',
    gradient: 'linear-gradient(135deg, #0D3B86 0%, #1D4ED8 55%, #0369A1 100%)',
    accentHex: '#FFE264',
    iconKey: 'shield',
  },
  'excel-financial-modeling': {
    code: 'XLS',
    trackShort: 'FINANCE',
    gradient: 'linear-gradient(135deg, #065F46 0%, #047857 52%, #0284C7 100%)',
    accentHex: '#FDE68A',
    iconKey: 'sheet',
  },
  'computer-support-specialist': {
    code: 'IT',
    trackShort: 'IT SUPPORT',
    gradient: 'linear-gradient(135deg, #0369A1 0%, #0056D2 55%, #1D4ED8 100%)',
    accentHex: '#BAE6FD',
    iconKey: 'cpu',
  },
  'ui-ux-product-designer': {
    code: 'UX',
    trackShort: 'PRODUCT UX',
    gradient: 'linear-gradient(135deg, #3730A3 0%, #2563EB 55%, #0284C7 100%)',
    accentHex: '#FDE68A',
    iconKey: 'layers',
  },
  'agile-project-management': {
    code: 'PM',
    trackShort: 'AGILE PM',
    gradient: 'linear-gradient(135deg, #1E3A8A 0%, #0056D2 55%, #0284C7 100%)',
    accentHex: '#FFE264',
    iconKey: 'kanban',
  },
  'digital-marketing-specialist': {
    code: 'MKT',
    trackShort: 'MARKETING',
    gradient: 'linear-gradient(135deg, #1D4ED8 0%, #0284C7 55%, #0E7490 100%)',
    accentHex: '#FFE264',
    iconKey: 'megaphone',
  },
  'social-media-specialist': {
    code: 'SOC',
    trackShort: 'SOCIAL',
    gradient: 'linear-gradient(135deg, #312E81 0%, #1D4ED8 55%, #0284C7 100%)',
    accentHex: '#FDE68A',
    iconKey: 'share',
  },
};


/**
 * Focal point per course picture. Originals are 1200x896 (4:3) and card/hero
 * frames are 16:9, so object-cover crops the top/bottom; these positions keep
 * the subject (not empty backdrop) in frame at every width.
 */
const FOCAL_POINT_BY_COURSE_ID: Record<string, string> = {
  'python-programming-mastery': '50% 38%',
  'prompt-engineering-systems': '50% 45%',
  'machine-learning-engineering': '50% 45%',
  'fullstack-web-typescript': '50% 45%',
  'ai-for-business-leaders': '50% 42%',
  'sql-relational-mastery': '50% 45%',
  'data-analyst-bi-track': '50% 40%',
  'cybersecurity-analyst-defense': '50% 48%',
  'excel-financial-modeling': '50% 45%',
  'computer-support-specialist': '50% 45%',
  'ui-ux-product-designer': '50% 42%',
  'agile-project-management': '50% 45%',
  'digital-marketing-specialist': '50% 42%',
  'social-media-specialist': '50% 45%',
};

function resolveVisualMeta(courseId?: string, track?: string): CourseVisualMeta {
  if (courseId && VISUAL_BY_COURSE_ID[courseId]) {
    return VISUAL_BY_COURSE_ID[courseId];
  }
  if (track?.includes('Data') || track?.includes('SQL')) {
    return {
      code: 'DATA',
      trackShort: track,
      gradient: 'linear-gradient(135deg, #035388 0%, #026AA7 55%, #0056D2 100%)',
      accentHex: '#BAE6FD',
      iconKey: 'database',
    };
  }
  if (track?.includes('Design') || track?.includes('Growth')) {
    return {
      code: 'UX',
      trackShort: track,
      gradient: 'linear-gradient(135deg, #3730A3 0%, #2563EB 55%, #0284C7 100%)',
      accentHex: '#FDE68A',
      iconKey: 'layers',
    };
  }
  if (track?.includes('Engineering') || track?.includes('AI')) {
    return {
      code: 'ENG',
      trackShort: track,
      gradient: 'linear-gradient(135deg, #0D47A1 0%, #0056D2 55%, #1D6FE8 100%)',
      accentHex: '#FFE264',
      iconKey: 'code',
    };
  }
  return {
    code: 'APEX',
    trackShort: track || 'Project pathway',
    gradient: 'linear-gradient(135deg, #0D47A1 0%, #0056D2 55%, #1D6FE8 100%)',
    accentHex: '#FFE264',
    iconKey: 'book',
  };
}

function CoverIcon({
  iconKey,
  className,
}: {
  iconKey: CourseVisualMeta['iconKey'];
  className: string;
}) {
  switch (iconKey) {
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'brain':
      return <BrainCircuit className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'database':
      return <Database className={className} aria-hidden="true" />;
    case 'chart':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'sheet':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'kanban':
      return <Kanban className={className} aria-hidden="true" />;
    case 'megaphone':
      return <Megaphone className={className} aria-hidden="true" />;
    case 'share':
      return <Share2 className={className} aria-hidden="true" />;
    default:
      return <BookOpen className={className} aria-hidden="true" />;
  }
}

/**
 * Designed gradient cover (APEX-07). Kept as the loading/error fallback behind
 * the real course picture (APEX-30) so a slow or failed image never renders
 * as a black/grey block.
 */
function DesignedCover({
  alt,
  meta,
  variant,
}: {
  alt: string;
  meta: CourseVisualMeta;
  variant: 'card' | 'hero' | 'compact';
}) {
  if (variant === 'compact') {
    return (
      <div
        aria-hidden="true"
        style={{ backgroundColor: '#0056D2', backgroundImage: meta.gradient }}
        className="absolute inset-0 [color-scheme:light] flex flex-col items-center justify-center gap-1 p-2 overflow-hidden select-none"
      >
        <CoverIcon iconKey={meta.iconKey} className="w-4 h-4 text-[#FFE264]" />
        <span className="text-[10px] font-extrabold tracking-wider text-white leading-none">
          {meta.code}
        </span>
      </div>
    );
  }

  const isHero = variant === 'hero';

  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: '#0056D2', backgroundImage: meta.gradient }}
      className="absolute inset-0 [color-scheme:light] overflow-hidden select-none"
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/12 border border-white/15" />
      <div className="absolute -left-6 -bottom-10 w-28 h-28 rounded-full bg-[#FFE264]/15" />
      <div
        className={`relative z-10 h-full w-full flex flex-col justify-end ${
          isHero ? 'pt-10 pb-12 px-6 sm:px-8' : 'pt-11 pb-3.5 px-4'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`shrink-0 rounded-lg bg-white/18 border border-white/30 flex items-center justify-center shadow-xs ${
              isHero ? 'w-10 h-10' : 'w-7 h-7'
            }`}
          >
            <CoverIcon
              iconKey={meta.iconKey}
              className={isHero ? 'w-5 h-5 text-[#FFE264]' : 'w-4 h-4 text-[#FFE264]'}
            />
          </span>
          <span
            style={{ color: meta.accentHex }}
            className={`font-extrabold uppercase tracking-[0.06em] leading-tight ${
              isHero ? 'text-xs sm:text-sm' : 'text-[10px] sm:text-[11px]'
            }`}
          >
            {meta.code} · {meta.trackShort}
          </span>
        </div>
        <p
          className={`mt-1.5 font-extrabold tracking-[-0.015em] leading-snug text-white break-words ${
            isHero ? 'text-xl sm:text-2xl max-w-md' : 'text-[13px] sm:text-[15px]'
          }`}
        >
          {alt}
        </p>
      </div>
    </div>
  );
}

export function CourseCoverImage({
  src,
  alt,
  courseId,
  track,
  sizes,
  priority,
  loading,
  variant = 'card',
  className,
  decorative = false,
}: CourseCoverImageProps) {
  const meta = resolveVisualMeta(courseId, track);
  const [imageFailed, setImageFailed] = React.useState(false);
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const showPhoto = Boolean(src) && !imageFailed;

  return (
    <div className={`absolute inset-0 overflow-hidden bg-[#0056D2] ${className ?? ''}`}>
      {/* Gradient/design cover: visible while the photo loads and on error */}
      <DesignedCover alt={alt} meta={meta} variant={variant} />
      {showPhoto && src ? (
        <Image
          src={src}
          alt={decorative ? '' : alt}
          fill
          sizes={sizes ?? '(max-width: 768px) 100vw, 400px'}
          priority={priority}
          loading={priority ? undefined : loading ?? 'lazy'}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageFailed(true)}
          style={{
            objectPosition:
              (courseId && FOCAL_POINT_BY_COURSE_ID[courseId]) || '50% 45%',
          }}
          className={`z-10 object-cover transition-opacity duration-300 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : decorative ? null : (
        <span role="img" aria-label={alt} className="sr-only" />
      )}
    </div>
  );
}
