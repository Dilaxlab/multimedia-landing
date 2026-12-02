'use client';

import React from 'react';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
  trailingSlot?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      leadingIcon,
      trailingSlot,
      containerClassName = '',
      className = '',
      ...rest
    },
    ref
  ) {
    return (
      <div className={`relative w-full ${containerClassName}`}>
        {leadingIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant dark:text-neutral-400 pointer-events-none">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          className={`w-full min-h-[44px] py-2.5 bg-surface-container-lowest dark:bg-[#111114] border border-outline-variant/50 dark:border-white/15 focus:border-[#8c5d12] dark:focus:border-[#d4af37] text-sm text-on-surface dark:text-white placeholder:text-on-surface-variant/65 dark:placeholder:text-neutral-500 focus:outline-none transition-colors ${
            leadingIcon ? 'pl-10' : 'pl-3.5'
          } ${trailingSlot ? 'pr-10' : 'pr-3.5'} ${className}`}
          {...rest}
        />
        {trailingSlot && (
          <span className="absolute right-2 top-1/2 -translate-y-1/2">
            {trailingSlot}
          </span>
        )}
      </div>
    );
  }
);
