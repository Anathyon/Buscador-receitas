import { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { FaGlobeAmericas, FaLeaf, FaUtensils } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useAreas, useCategories } from '../../hooks/useRecipeQueries';
import { useDebounce } from '../../hooks/useDebounce';
import { useLocalize } from '../../hooks/useLocalize';
import type { RecipeFilters } from '../../types/recipe';

interface Props {
  filters: RecipeFilters;
  onChange: (patch: Partial<RecipeFilters>) => void;
}

export const FilterPanel = ({ filters, onChange }: Props) => {
  const intl = useIntl();
  const t = useLocalize();
  const { data: categories = [] } = useCategories();
  const { data: areas = [] } = useAreas();

  const [ingredient, setIngredient] = useState(filters.ingredient);
  const debounced = useDebounce(ingredient, 600);

  // sincroniza quando o filtro é limpo externamente (chips / "limpar tudo")
  useEffect(() => setIngredient(filters.ingredient), [filters.ingredient]);
  useEffect(() => {
    if (debounced.trim() !== filters.ingredient) onChange({ ingredient: debounced.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const labelClass = 'mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted';
  const inputClass =
    'w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none';

  return (
    <m.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="card space-y-7 p-6 sm:p-8">
        <section aria-labelledby="f-cat">
          <h2 id="f-cat" className={labelClass}>
            <FaUtensils className="text-brand" aria-hidden="true" /> {intl.formatMessage({ id: 'filters.category' })}
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.idCategory}
                className="chip"
                aria-pressed={filters.category === c.strCategory}
                onClick={() => onChange({ category: filters.category === c.strCategory ? '' : c.strCategory })}
              >
                {t(c.strCategory)}
              </button>
            ))}
          </div>
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="f-area">
            <h2 id="f-area" className={labelClass}>
              <FaGlobeAmericas className="text-brand" aria-hidden="true" /> {intl.formatMessage({ id: 'filters.area' })}
            </h2>
            <select
              className={inputClass}
              value={filters.area}
              onChange={(e) => onChange({ area: e.target.value })}
              aria-labelledby="f-area"
            >
              <option value="">{intl.formatMessage({ id: 'filters.allAreas' })}</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {t(a)}
                </option>
              ))}
            </select>
          </section>

          <section aria-labelledby="f-ing">
            <h2 id="f-ing" className={labelClass}>
              <FaLeaf className="text-success" aria-hidden="true" /> {intl.formatMessage({ id: 'filters.ingredient' })}
            </h2>
            <input
              className={inputClass}
              value={ingredient}
              onChange={(e) => setIngredient(e.target.value)}
              placeholder={intl.formatMessage({ id: 'filters.ingredientPlaceholder' })}
              title={intl.formatMessage({ id: 'filters.ingredientHint' })}
              aria-labelledby="f-ing"
            />
          </section>
        </div>
      </div>
    </m.div>
  );
};
