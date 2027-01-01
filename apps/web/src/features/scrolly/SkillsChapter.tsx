import { useMemo } from 'react';
import { Server, Cpu, Layers } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { AiTypedText } from '../effects/AiPrimitives';
import { ScrollReveal } from './ScrollReveal';
import type { Project, Skill } from '../../types/portfolio';

function splitSkillTokens(name: string): string[] {
  // Preserve CI/CD and parenthesized expressions cleanly (no broken fragments)
  const protectedText = name
    .replace(/CI\s*\/\s*CD/gi, 'CI__SLASH__CD')
    .replace(/\([^)]*\)/g, (m) => m.replace(/[/,&]/g, '__KEEP__'));

  return protectedText
    .split(/[/,&]+/)
    .map((part) =>
      part
        .replace(/__SLASH__/g, '/')
        .replace(/\([^)]*\)/g, '')
        .replace(/__KEEP__/g, '')
        .trim(),
    )
    .filter((part) => part.length > 0 && part.length <= 26);
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const key = raw.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(raw);
    }
  }
  return out;
}

export function SkillsChapter({
  skills,
  projects,
}: {
  skills: Skill[];
  projects: Project[];
}) {
  const { t } = useI18n();

  const clusters = useMemo(() => {
    const projectStack = projects.flatMap((p) => p.techStack || []);
    const backendRaw = skills
      .filter((s) => s.category === 'TECHNICAL')
      .flatMap((s) => splitSkillTokens(s.name));
    const infraRaw = skills
      .filter((s) => s.category === 'DEVOPS')
      .flatMap((s) => splitSkillTokens(s.name));
    const metaRaw = skills
      .filter((s) => s.category === 'BA_SOFT' || s.category === 'LANGUAGE')
      .flatMap((s) => splitSkillTokens(s.name));

    const infraMatches = projectStack.filter((tk) =>
      /docker|cloud|linux|nginx|ci|cd|playwright/i.test(tk),
    );
    const coreMatches = projectStack.filter(
      (tk) => !infraMatches.includes(tk) && !/^github$/i.test(tk),
    );

    return [
      {
        id: 'backend',
        icon: <Cpu className="h-4 w-4 text-accent" />,
        title: t('Backend & Web Stack', 'Backend & Web'),
        tokens: dedupe([...backendRaw, ...coreMatches]).slice(0, 10),
      },
      {
        id: 'infra',
        icon: <Server className="h-4 w-4 text-verified" />,
        title: t('Server & DevOps', 'Server & DevOps'),
        tokens: dedupe([...infraRaw, ...infraMatches]).slice(0, 8),
      },
      {
        id: 'practice',
        icon: <Layers className="h-4 w-4 text-amber" />,
        title: t('Hệ thống & Nghiệp vụ', 'Systems & Analysis'),
        tokens: dedupe(metaRaw).slice(0, 6),
      },
    ];
  }, [skills, projects, t]);

  return (
    <section
      id="skills"
      className="w-full scroll-mt-16 px-4 py-20 sm:px-6 lg:px-10 lg:py-24 xl:px-14"
    >
      <div className="mb-10 flex items-baseline gap-3">
        <span className="font-mono text-xs font-medium text-accent">02</span>
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          <AiTypedText
            text={t('Tech Stack', 'Tech Stack')}
            startMs={5950}
            durationMs={580}
            targetId="stack-header"
            caretColor="#0284C7"
          />
        </h2>
      </div>

      <div
        data-ai-target="stack-pills"
        className="grid grid-cols-1 gap-6 md:grid-cols-3"
      >
        {clusters.map((cluster, idx) => (
          <ScrollReveal key={cluster.id} delayMs={idx * 70}>
            <div className="flex h-full flex-col rounded-2xl border border-line/80 bg-surface/65 p-6 backdrop-blur-sm transition-colors hover:border-accent/40">
              <div className="mb-5 flex items-center gap-2.5 text-sm font-semibold text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-canvas">
                  {cluster.icon}
                </span>
                {cluster.title}
              </div>

              <div className="flex flex-wrap gap-2">
                {cluster.tokens.map((token) => (
                  <span
                    key={token}
                    className="rounded-lg border border-line bg-canvas/85 px-3 py-1.5 font-mono text-xs font-medium text-ink/90 transition-colors hover:border-accent/50 hover:text-accent"
                  >
                    {token}
                  </span>
                ))}
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
