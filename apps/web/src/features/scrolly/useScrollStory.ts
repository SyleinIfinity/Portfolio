import { useEffect, useState } from 'react';

export const STORY_SECTIONS = [
  'about',
  'skills',
  'work',
  'journey',
  'contact',
] as const;

export type StorySection = (typeof STORY_SECTIONS)[number];

export const NAV_SECTIONS = ['about', 'skills', 'work', 'contact'] as const;
export type NavSection = (typeof NAV_SECTIONS)[number];

export function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function useScrollStory(enabled = true): {
  progress: number;
  scrolled: boolean;
  activeSection: StorySection;
  scrollY: number;
} {
  const [state, setState] = useState<{
    progress: number;
    scrolled: boolean;
    activeSection: StorySection;
    scrollY: number;
  }>({
    progress: 0,
    scrolled: false,
    activeSection: 'about',
    scrollY: 0,
  });

  useEffect(() => {
    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      const scrolled = scrollY > 24;

      let activeSection: StorySection = 'about';
      if (enabled) {
        const probe = scrollY + window.innerHeight * 0.35;
        for (const id of STORY_SECTIONS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top + scrollY;
          if (probe >= top) {
            activeSection = id;
          }
        }
        if (progress > 0.96) {
          activeSection = 'contact';
        }
      }

      setState((prev) => {
        if (
          Math.abs(prev.progress - progress) < 0.002 &&
          prev.scrolled === scrolled &&
          prev.activeSection === activeSection &&
          Math.abs(prev.scrollY - scrollY) < 4
        ) {
          return prev;
        }
        return { progress, scrolled, activeSection, scrollY };
      });
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [enabled]);

  return state;
}
