import { FaBell, FaStopwatch, FaTimes } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import type { Timer } from '../../hooks/useTimers';
import { detectDurations, formatClock } from '../../utils/duration';

interface SuggestProps {
  step: string;
  onStart: (label: string, seconds: number) => void;
}

/** Botões "iniciar cronômetro" para cada duração encontrada no passo atual. */
export const TimerSuggestions = ({ step, onStart }: SuggestProps) => {
  const intl = useIntl();
  const durations = detectDurations(step);
  if (!durations.length) return null;
  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      {durations.map((d) => (
        <button
          key={d.seconds}
          className="btn btn-ghost !py-3 text-base"
          onClick={() => onStart(d.label, d.seconds)}
          aria-label={intl.formatMessage({ id: 'timers.start' }, { label: d.label })}
        >
          <FaStopwatch className="text-brand" aria-hidden="true" /> {d.label} · {formatClock(d.seconds)}
        </button>
      ))}
    </div>
  );
};

interface BarProps {
  timers: Timer[];
  onCancel: (id: number) => void;
}

export const TimerBar = ({ timers, onCancel }: BarProps) => {
  const intl = useIntl();
  if (!timers.length) return null;
  return (
    <ul
      className="flex flex-wrap gap-2 border-t border-line bg-surface-2 px-4 py-2"
      aria-label={intl.formatMessage({ id: 'timers.active' })}
    >
      {timers.map((t) => (
        <li
          key={t.id}
          role={t.done ? 'alert' : undefined}
          className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums ${
            t.done ? 'animate-pulse bg-red-500 text-white' : 'bg-brand-soft text-brand-on-soft'
          }`}
        >
          {t.done ? <FaBell aria-hidden="true" /> : <FaStopwatch aria-hidden="true" />}
          <span>
            {t.done ? intl.formatMessage({ id: 'timers.done' }, { label: t.label }) : formatClock(t.remaining)}
          </span>
          {!t.done && <span className="max-w-32 truncate text-xs font-medium opacity-70">{t.label}</span>}
          <button
            onClick={() => onCancel(t.id)}
            aria-label={intl.formatMessage({ id: 'timers.cancel' })}
            className="opacity-70 hover:opacity-100"
          >
            <FaTimes size={12} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
};
