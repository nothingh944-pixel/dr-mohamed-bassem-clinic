import React, { useRef, useState } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  alt: string;
  heightClass?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeUrl,
  afterUrl,
  alt,
  heightClass = 'h-64 sm:h-80',
}) => {
  const { lang } = useLanguage();
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const sameSource = beforeUrl === afterUrl;

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(5, Math.min(95, Math.round(pct))));
  };

  return (
    <div
      ref={containerRef}
      dir="ltr"
      role="slider"
      tabIndex={0}
      aria-label={lang === 'ar' ? 'مقارنة قبل وبعد التفاعلية' : 'Interactive Before & After comparison'}
      aria-valuemin={5}
      aria-valuemax={95}
      aria-valuenow={position}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPosition((p) => Math.max(5, p - 5));
        if (e.key === 'ArrowRight') setPosition((p) => Math.min(95, p + 5));
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className={`relative w-full ${heightClass} overflow-hidden select-none touch-none cursor-ew-resize bg-navy-950`}
    >
      {/* After Image (Right / Base) */}
      <img
        src={afterUrl}
        alt={alt}
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Before Image (Left / Clipped) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt={alt}
          draggable={false}
          className={`w-full h-full object-cover object-center ${
            sameSource ? 'brightness-[0.88] saturate-[0.82] sepia-[0.2]' : ''
          }`}
        />
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-steel-600/90 text-white backdrop-blur-xs shadow-sm">
        {lang === 'ar' ? 'قبل (توضيحي)' : 'Before (Sample)'}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-navy-900/90 text-white backdrop-blur-xs shadow-sm border border-silver-400/30">
        {lang === 'ar' ? 'بعد (توضيحي)' : 'After (Sample)'}
      </span>

      {/* Divider Line & Draggable Handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-silver-200 shadow-[0_0_8px_rgba(0,0,0,0.6)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-navy-900 dark:bg-dark-primary text-white border-2 border-silver-200 shadow-lg flex items-center justify-center">
          <ChevronsLeftRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
