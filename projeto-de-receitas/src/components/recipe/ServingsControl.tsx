import { FaMinus, FaPlus } from 'react-icons/fa';
import { useIntl } from 'react-intl';

interface Props {
  value: number;
  onChange: (n: number) => void;
}

export const ServingsControl = ({ value, onChange }: Props) => {
  const intl = useIntl();
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 p-1">
      <button
        className="rounded-full p-2.5 text-muted transition-colors hover:bg-brand-soft hover:text-brand disabled:opacity-40"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label={intl.formatMessage({ id: 'recipe.decrease' })}
      >
        <FaMinus size={12} aria-hidden="true" />
      </button>
      <span className="min-w-24 text-center text-sm font-bold tabular-nums" aria-live="polite">
        {intl.formatMessage({ id: 'recipe.servingsValue' }, { count: value })}
      </span>
      <button
        className="rounded-full p-2.5 text-muted transition-colors hover:bg-brand-soft hover:text-brand disabled:opacity-40"
        onClick={() => onChange(Math.min(24, value + 1))}
        disabled={value >= 24}
        aria-label={intl.formatMessage({ id: 'recipe.increase' })}
      >
        <FaPlus size={12} aria-hidden="true" />
      </button>
    </div>
  );
};
