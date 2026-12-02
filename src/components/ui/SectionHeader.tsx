import React from 'react';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  rightSlot,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  if (align === 'center') {
    return (
      <div
        className={`flex flex-col items-center text-center max-w-2xl mx-auto mb-8 sm:mb-10 ${className}`}
      >
        {eyebrow && (
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#8c5d12] dark:text-[#d4af37] mb-2">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-[clamp(24px,3.2vw,40px)] font-semibold tracking-[-0.02em] leading-[1.15] text-on-surface dark:text-white [text-wrap:balance]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2.5 text-sm sm:text-base text-on-surface-variant dark:text-neutral-300 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-outline-variant/40 dark:border-white/10 mb-8 ${className}`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#8c5d12] dark:text-[#d4af37] mb-2">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-[clamp(24px,3.2vw,40px)] font-semibold tracking-[-0.02em] leading-[1.15] text-on-surface dark:text-white [text-wrap:balance]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2.5 text-sm sm:text-base text-on-surface-variant dark:text-neutral-300 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
