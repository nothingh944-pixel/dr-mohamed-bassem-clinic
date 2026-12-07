import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { LUXURY_EASE } from './MotionPrimitives';

export interface AccordionItemData {
  question: string;
  answer: string;
}

export const Accordion: React.FC<{ items: AccordionItemData[] }> = ({ items }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const shouldReduce = useReducedMotion();

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={index}
            className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
              isOpen
                ? 'border-silver-400 dark:border-dark-primary/50 bg-surface-50 dark:bg-dark-elevated shadow-sm'
                : 'border-silver-200 dark:border-dark-border bg-white dark:bg-dark-card hover:border-silver-400 dark:hover:border-dark-primary/40'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start font-bold text-navy-900 dark:text-dark-text text-sm sm:text-base cursor-pointer"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`w-5 h-5 text-steel-600 dark:text-dark-muted shrink-0 transition-transform duration-300 ${
                  isOpen ? 'rotate-180 text-navy-900 dark:text-dark-primary' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={shouldReduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={shouldReduce ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 text-sm sm:text-base text-steel-600 dark:text-dark-muted leading-relaxed border-t border-silver-200/70 dark:border-dark-border pt-3">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
