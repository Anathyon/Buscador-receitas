import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { FaCheck, FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useTimers } from '../../hooks/useTimers';
import { useWakeLock } from '../../hooks/useWakeLock';
import { TimerBar, TimerSuggestions } from './StepTimers';

interface Props {
  title: string;
  steps: string[];
  ingredients: Array<{ name: string; measure: string }>;
  onClose: () => void;
}

/** Passo a passo em tela cheia: texto grande, navegação por setas e tela sempre ligada. */
export const CookMode = ({ title, steps, ingredients, onClose }: Props) => {
  const intl = useIntl();
  const [index, setIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const finished = index >= steps.length;
  useWakeLock(true);
  const { timers, start, cancel } = useTimers();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, steps.length));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, steps.length]);

  const progress = Math.min(index / steps.length, 1) * 100;

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={intl.formatMessage({ id: 'recipe.cookMode' })}
      className="fixed inset-0 z-[120] flex flex-col bg-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="h-1.5 w-full bg-surface-2">
        <m.div className="h-full bg-brand" animate={{ width: `${progress}%` }} />
      </div>

      <header className="flex items-center justify-between gap-4 px-5 py-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold uppercase tracking-wider text-brand">{title}</p>
          <p className="text-xs text-muted">{intl.formatMessage({ id: 'cook.keepAwake' })}</p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn btn-ghost !px-3 !py-2 text-sm"
            onClick={() => setShowIngredients((s) => !s)}
            aria-expanded={showIngredients}
          >
            {intl.formatMessage({ id: 'cook.ingredients' })}
          </button>
          <button
            className="btn btn-ghost !p-2.5"
            onClick={onClose}
            aria-label={intl.formatMessage({ id: 'cook.exit' })}
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showIngredients && (
          <m.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mx-5 grid max-h-48 grid-cols-1 gap-1 overflow-y-auto rounded-2xl bg-surface-2 px-4 text-sm sm:grid-cols-2"
          >
            {ingredients.map((i) => (
              <li
                key={i.name}
                className="flex justify-between gap-3 py-1.5 first:mt-3 last:mb-3 sm:[&:nth-child(2)]:mt-3"
              >
                <span className="font-medium">{i.name}</span>
                <span className="font-bold text-brand">{i.measure}</span>
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>

      <div className="flex grow items-center justify-center overflow-y-auto px-6 py-8">
        <AnimatePresence mode="wait">
          <m.div
            key={index}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.2 }}
            className="mx-auto max-w-3xl text-center"
            aria-live="polite"
          >
            {finished ? (
              <>
                <h2 className="text-4xl font-black sm:text-6xl">{intl.formatMessage({ id: 'cook.done' })}</h2>
                <p className="mt-4 text-lg text-muted">{intl.formatMessage({ id: 'cook.doneHint' })}</p>
              </>
            ) : (
              <>
                <p className="mb-5 text-sm font-bold uppercase tracking-widest text-brand">
                  {intl.formatMessage({ id: 'cook.step' }, { current: index + 1, total: steps.length })}
                </p>
                <p className="text-2xl font-semibold leading-relaxed sm:text-4xl sm:leading-snug">{steps[index]}</p>
                <TimerSuggestions step={steps[index]} onStart={start} />
              </>
            )}
          </m.div>
        </AnimatePresence>
      </div>

      <TimerBar timers={timers} onCancel={cancel} />

      <footer className="flex gap-3 border-t border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button className="btn btn-ghost flex-1 !py-4" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
          <FaChevronLeft aria-hidden="true" /> {intl.formatMessage({ id: 'cook.prev' })}
        </button>
        {finished ? (
          <button className="btn btn-primary flex-1 !py-4" onClick={onClose}>
            <FaCheck aria-hidden="true" /> {intl.formatMessage({ id: 'cook.exit' })}
          </button>
        ) : (
          <button className="btn btn-primary flex-1 !py-4" onClick={() => setIndex((i) => i + 1)}>
            {intl.formatMessage({ id: index === steps.length - 1 ? 'cook.finish' : 'cook.next' })}
            <FaChevronRight aria-hidden="true" />
          </button>
        )}
      </footer>
    </m.div>
  );
};
