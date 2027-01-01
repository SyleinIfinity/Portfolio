import { useEffect, useRef, useState } from 'react';
import { useCursorMode } from '../../lib/cursor';

type CursorVariant = 'default' | 'pointer' | 'text';

export function CustomCursor() {
  const { cursorMode } = useCursorMode();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [label, setLabel] = useState<string | null>(null);

  const dotRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (cursorMode !== 'custom') {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(finePointer && !reduced);
  }, [cursorMode]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      return;
    }
    document.documentElement.classList.add('custom-cursor-active');

    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      setVisible((prev) => (prev ? prev : true));

      const el = e.target as HTMLElement | null;
      if (!el) return;

      const textEl = el.closest('input, textarea, select');
      const interactiveEl = el.closest(
        'a, button, [role="button"], label, [data-cursor]',
      ) as HTMLElement | null;

      if (textEl) {
        setVariant('text');
        setLabel(null);
      } else if (interactiveEl) {
        setVariant('pointer');
        setLabel(interactiveEl.getAttribute('data-cursor'));
      } else {
        setVariant('default');
        setLabel(null);
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.3;
      current.current.y += (target.current.y - current.current.y) * 0.3;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.current.x}px, ${target.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('pointerleave', handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isPointer = variant === 'pointer';
  const boxSize = isPointer
    ? pressed
      ? 'h-8 w-8'
      : 'h-10 w-10'
    : pressed
      ? 'h-5 w-5'
      : 'h-[26px] w-[26px]';
  const bracketColor = isPointer ? 'border-accent' : 'border-ink/50';
  const bracketLen = isPointer ? 'h-2.5 w-2.5' : 'h-1.5 w-1.5';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[100] transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Scientific precision corner-bracket reticle */}
      <div
        ref={reticleRef}
        className="fixed left-0 top-0 will-change-transform"
      >
        {variant === 'text' ? (
          <div className="h-6 w-[2px] rounded-full bg-accent shadow-[0_0_8px_rgb(var(--accent-rgb)/0.65)]" />
        ) : (
          <div
            className={`relative flex items-center justify-center rounded-md transition-[width,height,background-color,box-shadow] duration-150 ease-out ${boxSize} ${
              isPointer
                ? 'bg-accent/10 shadow-[0_0_16px_rgb(var(--accent-rgb)/0.25)]'
                : 'bg-transparent'
            }`}
          >
            {/* 4 optical viewfinder corner brackets */}
            <span className={`absolute left-0 top-0 rounded-tl-[2px] border-l-[1.5px] border-t-[1.5px] transition-all duration-150 ${bracketLen} ${bracketColor}`} />
            <span className={`absolute right-0 top-0 rounded-tr-[2px] border-r-[1.5px] border-t-[1.5px] transition-all duration-150 ${bracketLen} ${bracketColor}`} />
            <span className={`absolute bottom-0 left-0 rounded-bl-[2px] border-b-[1.5px] border-l-[1.5px] transition-all duration-150 ${bracketLen} ${bracketColor}`} />
            <span className={`absolute bottom-0 right-0 rounded-br-[2px] border-b-[1.5px] border-r-[1.5px] transition-all duration-150 ${bracketLen} ${bracketColor}`} />

            {label && (
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-accent/40 bg-surface/95 px-1.5 py-px font-mono text-[9px] font-medium uppercase tracking-wider text-accent shadow-sm backdrop-blur-sm">
                {label}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Instant center pinpoint dot */}
      {variant !== 'text' && (
        <div
          ref={dotRef}
          className={`fixed left-0 top-0 rounded-full will-change-transform transition-[width,height,background-color,box-shadow] duration-100 ${
            isPointer
              ? 'h-1.5 w-1.5 bg-accent shadow-[0_0_8px_rgb(var(--accent-rgb)/0.9)]'
              : 'h-1 w-1 bg-accent/85'
          }`}
        />
      )}
    </div>
  );
}
