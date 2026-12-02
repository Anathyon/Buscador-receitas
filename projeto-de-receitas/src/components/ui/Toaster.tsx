import { AnimatePresence, m } from 'framer-motion';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle } from 'react-icons/fa';
import { useToastStore } from '../../store/useToastStore';

const ICONS = { success: FaCheckCircle, error: FaExclamationCircle, info: FaInfoCircle };
const COLORS = { success: 'text-success', error: 'text-red-500', info: 'text-brand' };

export const Toaster = () => {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-[200] flex flex-col items-center gap-2 px-4"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICONS[t.kind];
          return (
            <m.button
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              onClick={() => dismiss(t.id)}
              className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-left text-sm font-medium text-ink shadow-pop"
            >
              <Icon className={COLORS[t.kind]} aria-hidden="true" />
              {t.message}
            </m.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
