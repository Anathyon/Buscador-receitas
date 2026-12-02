import { useState } from 'react';
import { useIntl } from 'react-intl';
import type { RecipeSummary } from '../../types/recipe';
import { RecipeCard, RecipeCardSkeleton } from './RecipeCard';

const PAGE = 8;

export const RECIPE_GRID_CLASS = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export const RecipeGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className={RECIPE_GRID_CLASS} aria-busy="true">
    {Array.from({ length: count }, (_, i) => (
      <RecipeCardSkeleton key={i} />
    ))}
  </div>
);

/** Grade com paginação incremental ("Mostrar mais"). Use `key` para resetar a paginação. */
export const RecipeGrid = ({ recipes }: { recipes: RecipeSummary[] }) => {
  const intl = useIntl();
  const [visible, setVisible] = useState(PAGE);
  const shown = recipes.slice(0, visible);

  return (
    <>
      <div className={RECIPE_GRID_CLASS}>
        {shown.map((r, i) => (
          <RecipeCard key={r.id} recipe={r} index={i % PAGE} />
        ))}
      </div>
      {visible < recipes.length && (
        <div className="mt-10 text-center">
          <button className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
            {intl.formatMessage({ id: 'results.loadMore' })} ({recipes.length - visible})
          </button>
        </div>
      )}
    </>
  );
};
