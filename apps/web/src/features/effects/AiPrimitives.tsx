import React from 'react';
import { useAiIntro, useAiPhase, useAiTyped } from '../../lib/ai-intro';

export function AiTypedText({
  text,
  startMs,
  durationMs,
  targetId,
  caretColor = '#2563EB',
  className = '',
}: {
  text: string;
  startMs: number;
  durationMs: number;
  targetId?: string;
  caretColor?: string;
  className?: string;
}) {
  const { active } = useAiIntro();
  const { visible, remaining, activeTyping } = useAiTyped(
    text,
    startMs,
    durationMs,
  );

  if (!active) {
    return className ? (
      <span data-ai-target={targetId} className={className}>
        {text}
      </span>
    ) : (
      <>{text}</>
    );
  }

  return (
    <span data-ai-target={targetId} className={className}>
      <span>{visible}</span>
      {activeTyping && (
        <span
          aria-hidden="true"
          className="relative inline-block w-0 align-baseline"
        >
          <span
            className="ai-caret absolute -top-[0.82em] left-0 h-[1.05em] w-[2px] rounded-full"
            style={{ backgroundColor: caretColor }}
          />
        </span>
      )}
      {remaining && (
        <span aria-hidden="true" className="select-none opacity-0">
          {remaining}
        </span>
      )}
    </span>
  );
}

export type AiVariant = 'fade-up' | 'pop' | 'frame' | 'wipe-x';

export function AiElement({
  startMs,
  buildMs = 450,
  targetId,
  accentColor = '#2563EB',
  sizeTag,
  variant = 'fade-up',
  className = '',
  as = 'div',
  children,
}: {
  startMs: number;
  buildMs?: number;
  targetId?: string;
  accentColor?: string;
  sizeTag?: string;
  variant?: AiVariant;
  className?: string;
  as?: 'div' | 'span';
  children: React.ReactNode;
}) {
  const { active } = useAiIntro();
  const phase = useAiPhase(startMs, buildMs);

  const Tag = as;

  if (!active) {
    return (
      <Tag data-ai-target={targetId} className={className}>
        {children}
      </Tag>
    );
  }

  let stateClass = '';
  let inlineStyle: React.CSSProperties | undefined;

  if (variant === 'frame') {
    stateClass =
      phase === 'hidden'
        ? 'relative opacity-0 scale-[0.985] transition-all duration-200 ease-out pointer-events-none'
        : 'relative opacity-100 scale-100 transition-all duration-200 ease-out';
    if (phase === 'building') {
      inlineStyle = {
        boxShadow: `0 0 0 1.5px ${accentColor}99`,
      };
    }
  } else if (variant === 'pop') {
    stateClass =
      phase === 'hidden'
        ? 'opacity-0 scale-90 translate-y-1 transition-all duration-200 ease-out pointer-events-none'
        : 'opacity-100 scale-100 translate-y-0 transition-all duration-200 ease-out';
  } else if (variant === 'wipe-x') {
    stateClass =
      phase === 'hidden'
        ? 'origin-left opacity-0 scale-x-0 transition-all duration-500 ease-out'
        : 'origin-left opacity-100 scale-x-100 transition-all duration-500 ease-out';
  } else {
    stateClass =
      phase === 'hidden'
        ? 'opacity-0 translate-y-2 transition-all duration-300 ease-out pointer-events-none'
        : 'opacity-100 translate-y-0 transition-all duration-300 ease-out';
  }

  const showHandles = variant === 'frame' && phase === 'building';

  return (
    <Tag
      data-ai-target={targetId}
      className={`${stateClass} ${className}`.trim()}
      style={inlineStyle}
    >
      {children}
      {showHandles && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[3px] -top-[3px] z-20 h-[5px] w-[5px] border bg-surface"
            style={{ borderColor: accentColor }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[3px] -top-[3px] z-20 h-[5px] w-[5px] border bg-surface"
            style={{ borderColor: accentColor }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[3px] -left-[3px] z-20 h-[5px] w-[5px] border bg-surface"
            style={{ borderColor: accentColor }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[3px] -right-[3px] z-20 h-[5px] w-[5px] border bg-surface"
            style={{ borderColor: accentColor }}
          />
          {sizeTag && (
            <span
              aria-hidden="true"
              style={{ backgroundColor: accentColor }}
              className="pointer-events-none absolute -bottom-5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-px font-mono text-[9px] font-medium leading-tight text-white shadow-sm"
            >
              {sizeTag}
            </span>
          )}
        </>
      )}
    </Tag>
  );
}
