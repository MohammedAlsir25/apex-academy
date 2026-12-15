'use client';

import React, { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import {
  loadGuestBookmarks,
  loadLocalState,
  saveGuestBookmarks,
  saveLocalState,
} from '@/lib/storage';

interface CourseBookmarkButtonProps {
  courseId: string;
  courseTitle: string;
  variant?: 'default' | 'compact';
}

export function CourseBookmarkButton({
  courseId,
  courseTitle,
  variant = 'default',
}: CourseBookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const guest = loadGuestBookmarks();
      const local = loadLocalState();
      const merged = new Set([...guest, ...(local.bookmarkedCourseIds ?? [])]);
      setIsBookmarked(merged.has(courseId));
    });
    return () => {
      active = false;
    };
  }, [courseId]);

  const handleToggle = () => {
    const guest = loadGuestBookmarks();
    const local = loadLocalState();
    const current = Array.from(
      new Set([...guest, ...(local.bookmarkedCourseIds ?? [])])
    );
    const exists = current.includes(courseId);
    const next = exists
      ? current.filter((id) => id !== courseId)
      : [...current, courseId];

    saveGuestBookmarks(next);
    if (local.profile.userId) {
      saveLocalState({
        ...local,
        bookmarkedCourseIds: next,
      });
    }
    setIsBookmarked(!exists);
  };

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isBookmarked}
        aria-label={
          isBookmarked
            ? `Remove ${courseTitle} from saved courses`
            : `Save ${courseTitle} to bookmarks`
        }
        data-testid={`course-page-bookmark-mobile-${courseId}`}
        className={`tactile-press min-h-[44px] min-w-[44px] px-3 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
          isBookmarked
            ? 'bg-[#FFFBEB] border-[#F2A900] text-[#00205B]'
            : 'bg-[#F8FAFC] border-slate-300 text-[#334155]'
        }`}
      >
        <Bookmark
          className={`w-4 h-4 ${isBookmarked ? 'fill-[#D97706] text-[#D97706]' : ''}`}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isBookmarked}
      aria-label={
        isBookmarked
          ? `Saved — remove ${courseTitle} from saved courses`
          : `Save Course — save ${courseTitle} to bookmarks`
      }
      data-testid={`course-page-bookmark-${courseId}`}
      className={`tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-full border font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap ${
        isBookmarked
          ? 'bg-[#FFFBEB] border-[#F2A900] text-[#00205B]'
          : 'bg-white hover:bg-[#F8FAFC] border-slate-300 text-[#0F172A]'
      }`}
    >
      <Bookmark
        className={`w-4 h-4 shrink-0 ${
          isBookmarked ? 'fill-[#D97706] text-[#D97706]' : 'text-[#0056D2]'
        }`}
      />
      <span>{isBookmarked ? 'Saved' : 'Save Course'}</span>
    </button>
  );
}
