import React from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'pill';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'border border-outline-variant/40 dark:border-white/15 bg-surface dark:bg-[#111114] text-on-surface-variant dark:text-neutral-300',
  accent:
    'border border-[#8c5d12]/35 dark:border-[#d4af37]/35 bg-[#8c5d12]/10 dark:bg-[#d4af37]/10 text-[#8c5d12] dark:text-[#d4af37]',
  pill:
    'rounded-full border border-amber-500/25 bg-amber-500/15 text-[#8c5d12] dark:text-amber-300',
};

export interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
