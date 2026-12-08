import React from 'react';
import { RevealText } from './MotionPrimitives';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'start';
  light?: boolean;
  as?: 'h1' | 'h2';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  light = false,
  as = 'h2',
}) => {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-start';
  const HeadingTag = as;
  return (
    <RevealText className={`max-w-2xl ${alignment}`}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide mb-3 ${
            light
              ? 'bg-white/10 text-silver-200 border border-silver-400/25'
              : 'bg-surface-50 dark:bg-dark-elevated text-steel-600 dark:text-dark-silver border border-silver-300/70 dark:border-dark-border'
          }`}
        >
          {eyebrow}
        </span>
      )}
      <HeadingTag
        className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight ${
          light ? 'text-white' : 'text-navy-900 dark:text-dark-text'
        }`}
      >
        {title}
      </HeadingTag>
      {subtitle && (
        <p
          className={`mt-3 text-base sm:text-lg leading-relaxed ${
            light ? 'text-silver-300' : 'text-steel-600 dark:text-dark-muted'
          }`}
        >
          {subtitle}
        </p>
      )}
    </RevealText>
  );
};
