'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumb trail: Home / Courses / Course / Lesson 1. Last crumb is current page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="bg-white border-b border-slate-200 no-print">
      <ol className="max-w-[1280px] mx-auto px-4 sm:px-6 py-1 flex flex-wrap items-center gap-x-1 text-xs text-[#475569]">
        {items.map((item, idx) => {
          const last = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-1 min-w-0">
              {idx > 0 && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
              )}
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center px-1 font-semibold hover:text-[#0056D2] rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0056D2]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className="inline-flex min-h-[44px] items-center px-1 font-bold text-[#0F172A] truncate max-w-[60vw]"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
