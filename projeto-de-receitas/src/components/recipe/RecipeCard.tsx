import { memo } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { useLocalize } from '../../hooks/useLocalize';
import type { RecipeSummary } from '../../types/recipe';
import { useNotesStore, selectRating } from '../../store/useNotesStore';
import { FavoriteButton } from './FavoriteButton';
import { RatingStars } from './RatingStars';

interface Props {
  recipe: RecipeSummary;
  index?: number;
}

export const RecipeCard = memo(function RecipeCard({ recipe, index = 0 }: Props) {
  const t = useLocalize();
  const rating = useNotesStore(selectRating(recipe.id));
  return (
    <article
      style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
      className="animate-fade-up card group relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-pop"
    >
      <Link to={`/recipe/${recipe.id}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
          <img
            src={`${recipe.thumbnail}/medium`}
            srcSet={`${recipe.thumbnail}/small 200w, ${recipe.thumbnail}/medium 350w, ${recipe.thumbnail}/large 700w`}
            sizes="(min-width: 1280px) 290px, (min-width: 1024px) 320px, (min-width: 640px) 45vw, 92vw"
            alt=""
            loading="lazy"
            decoding="async"
            width={350}
            height={350}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {recipe.category && (
            <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-bold text-brand-on-soft shadow backdrop-blur">
              {t(recipe.category)}
            </span>
          )}
        </div>
        <div className="flex grow flex-col gap-2 p-5">
          <h3 className="line-clamp-2 text-lg font-bold leading-snug transition-colors group-hover:text-brand">
            {recipe.name}
          </h3>
          {rating > 0 && <RatingStars value={rating} size={14} />}
          {recipe.area && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <FaMapMarkerAlt aria-hidden="true" /> {t(recipe.area)}
            </p>
          )}
          {!!recipe.tags?.length && (
            <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
              {recipe.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-surface-2 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
      <FavoriteButton recipe={recipe} className="absolute right-3 top-3" />
    </article>
  );
});

export const RecipeCardSkeleton = () => (
  <div className="card overflow-hidden" aria-hidden="true">
    <div className="skeleton aspect-[4/3] !rounded-none" />
    <div className="space-y-3 p-5">
      <div className="skeleton h-6 w-4/5" />
      <div className="skeleton h-4 w-1/3" />
    </div>
  </div>
);
