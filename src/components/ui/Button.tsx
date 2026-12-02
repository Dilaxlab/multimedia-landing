'use client';

import React from 'react';
import Link from 'next/link';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'ghost'
  | 'pill'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-on-surface text-surface dark:bg-[#f5f3ee] dark:text-[#09090b] hover:opacity-90 font-semibold border border-transparent',
  secondary:
    'bg-transparent border border-outline-variant/60 dark:border-white/20 hover:border-on-surface/50 dark:hover:border-white/40 text-on-surface dark:text-[#f5f3ee] font-medium',
  accent:
    'border border-[#8c5d12]/45 dark:border-[#d4af37]/45 bg-[#8c5d12]/[0.06] dark:bg-[#d4af37]/[0.08] text-[#8c5d12] dark:text-[#d4af37] hover:bg-[#8c5d12]/12 dark:hover:bg-[#d4af37]/15 font-medium',
  ghost:
    'bg-transparent border border-transparent text-on-surface-variant dark:text-neutral-300 hover:text-on-surface dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] font-medium',
  pill:
    'rounded-full bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white/15 dark:hover:bg-white/25 dark:text-white border border-transparent dark:border-white/20 font-medium',
  danger:
    'bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-300 border border-red-500/25 font-medium',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3.5 py-1.5 text-xs gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-[48px] px-6 py-3 text-sm gap-2',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center leading-none whitespace-nowrap transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8c5d12] dark:focus-visible:ring-[#d4af37] disabled:opacity-50 disabled:cursor-not-allowed';

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  href,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
