import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAiIntro } from '../lib/ai-intro';
import { usePortfolio } from '../lib/portfolio-context';
import { ErrorState, PageSkeleton } from '../components/ui/StateFeedback';
import { AiElement } from '../features/effects/AiPrimitives';
import { HeroSection } from '../features/home/HeroSection';
import { ContactChapter } from '../features/scrolly/ContactChapter';
import { JourneyChapter } from '../features/scrolly/JourneyChapter';
import { SkillsChapter } from '../features/scrolly/SkillsChapter';
import {
  scrollToSection,
  useScrollStory,
} from '../features/scrolly/useScrollStory';
import { WorkChapter } from '../features/scrolly/WorkChapter';

export function HomePage() {
  const { data, loading, error, refresh } = usePortfolio();
  const { active: aiActive, skip: skipIntro } = useAiIntro();
  const { scrolled, scrollY } = useScrollStory(true);
  const location = useLocation();

  useEffect(() => {
    if (!location.hash || loading || !data) return;
    const id = location.hash.replace(/^#/, '');
    if (aiActive) skipIntro();
    const timer = window.setTimeout(() => scrollToSection(id), 80);
    return () => window.clearTimeout(timer);
  }, [location.hash, loading, data, aiActive, skipIntro]);

  if (loading) {
    return aiActive ? (
      <div className="min-h-screen w-full" />
    ) : (
      <PageSkeleton cards={4} />
    );
  }

  if (error || !data) {
    return <ErrorState onRetry={() => refresh()} />;
  }

  const hasVerifiedCredential = Boolean(
    data.achievements?.some(
      (a) => a.verificationStatus === 'VERIFIED' && a.signatureValid,
    ),
  );

  return (
    <div className="relative w-full">
      <HeroSection
        profile={data.profile}
        hasVerifiedCredential={hasVerifiedCredential}
        scrolled={scrolled}
        scrollY={scrollY}
      />

      <AiElement startMs={5850} buildMs={550} variant="wipe-x">
        <div aria-hidden="true" className="signal-divider" />
      </AiElement>
      <SkillsChapter skills={data.skills} projects={data.projects} />

      <AiElement startMs={7020} buildMs={550} variant="wipe-x">
        <div aria-hidden="true" className="signal-divider" />
      </AiElement>
      <WorkChapter projects={data.projects} />

      <AiElement startMs={8220} buildMs={550} variant="wipe-x">
        <div aria-hidden="true" className="signal-divider" />
      </AiElement>
      <JourneyChapter
        experiences={data.experiences}
        education={data.education}
        achievements={data.achievements}
      />

      <ContactChapter profile={data.profile} />
    </div>
  );
}
