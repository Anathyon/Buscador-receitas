import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useFavoriteStore } from '../../store/useFavoriteStore';
import { useToastStore } from '../../store/useToastStore';
import type { RecipeSummary } from '../../types/recipe';
import { toSummary } from '../../utils/recipe';
import type { Recipe } from '../../types/recipe';

interface Props {
  recipe: RecipeSummary | Recipe;
  className?: string;
  size?: number;
}

export const FavoriteButton = ({ recipe, className = '', size = 18 }: Props) => {
  const intl = useIntl();
  const active = useFavoriteStore((s) => s.favorites.some((f) => f.id === recipe.id));
  const toggle = useFavoriteStore((s) => s.toggle);
  const show = useToastStore((s) => s.show);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={intl.formatMessage(
        { id: active ? 'card.favoriteRemove' : 'card.favoriteAdd' },
        { name: recipe.name },
      )}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(toSummary(recipe));
        show(intl.formatMessage({ id: added ? 'recipe.favoriteAdded' : 'recipe.favoriteRemoved' }), 'info');
      }}
      className={`flex items-center justify-center rounded-full bg-surface/90 p-2.5 shadow-md backdrop-blur transition-transform hover:scale-110 active:scale-90 ${
        active ? 'text-red-500' : 'text-muted hover:text-red-500'
      } ${className}`}
    >
      {active ? <FaHeart size={size} aria-hidden="true" /> : <FaRegHeart size={size} aria-hidden="true" />}
    </button>
  );
};
