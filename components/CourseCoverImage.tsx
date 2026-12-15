'use client';

import React, { useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { BookOpen, Code2, Compass, Database } from 'lucide-react';
import type { DisciplineTrack } from '@/lib/curriculum-types';

interface CourseCoverImageProps {
  src?: StaticImageData | string | null;
  alt: string;
  track?: DisciplineTrack | string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

function TrackIcon({ track }: { track?: string }) {
  if (track?.includes('Data') || track?.includes('SQL')) {
    return <Database className="w-7 h-7 text-[#FFE264]" aria-hidden="true" />;
  }
  if (track?.includes('Design') || track?.includes('Growth')) {
    return <Compass className="w-7 h-7 text-[#FFE264]" aria-hidden="true" />;
  }
  if (track?.includes('Engineering') || track?.includes('AI')) {
    return <Code2 className="w-7 h-7 text-[#FFE264]" aria-hidden="true" />;
  }
  return <BookOpen className="w-7 h-7 text-[#FFE264]" aria-hidden="true" />;
}

export function CourseCoverImage({
  src,
  alt,
  track,
  sizes,
  priority = false,
  className = 'object-cover',
}: CourseCoverImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 bg-gradient-to-br from-[#00205B] via-[#003087] to-[#0056D2] flex flex-col items-center justify-center p-4 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -left-4 -top-4 w-16 h-16 rounded-full bg-[#F2A900]/15"
        />
        <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center shadow-sm">
          <TrackIcon track={track} />
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
