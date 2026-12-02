import { FaRegStar, FaStar } from 'react-icons/fa';
import { useIntl } from 'react-intl';

interface Props {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
}

/** Estrelas de avaliação; sem `onChange` vira apenas exibição. */
export const RatingStars = ({ value, onChange, size = 22 }: Props) => {
  const intl = useIntl();
  return (
    <div
      className="inline-flex gap-0.5"
      role={onChange ? 'group' : 'img'}
      aria-label={onChange ? undefined : `${value}/5`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const Icon = n <= value ? FaStar : FaRegStar;
        const icon = <Icon size={size} className={n <= value ? 'text-amber-400' : 'text-muted'} aria-hidden="true" />;
        return onChange ? (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-pressed={n <= value}
            aria-label={intl.formatMessage({ id: 'notes.rating' }, { count: n })}
            className="rounded p-1 transition-transform hover:scale-125 active:scale-95"
          >
            {icon}
          </button>
        ) : (
          <span key={n}>{icon}</span>
        );
      })}
    </div>
  );
};
