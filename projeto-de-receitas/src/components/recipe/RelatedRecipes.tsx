import { useIntl } from 'react-intl';
import { useRelatedRecipes } from '../../hooks/useRecipeQueries';
import { RECIPE_GRID_CLASS } from './RecipeGrid';
import { RecipeCard } from './RecipeCard';

export const RelatedRecipes = ({ category, excludeId }: { category: string; excludeId: string }) => {
  const intl = useIntl();
  const { data } = useRelatedRecipes(category, excludeId);
  if (!data?.length) return null;
  return (
    <section className="no-print mt-16" aria-labelledby="related">
      <h2 id="related" className="mb-6 text-2xl font-black">
        {intl.formatMessage({ id: 'recipe.related' })}
      </h2>
      <div className={RECIPE_GRID_CLASS}>
        {data.map((r, i) => (
          <RecipeCard key={r.id} recipe={{ ...r, category }} index={i} />
        ))}
      </div>
    </section>
  );
};
