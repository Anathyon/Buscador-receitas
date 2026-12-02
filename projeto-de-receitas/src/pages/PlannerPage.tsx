import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaShoppingBasket, FaTimes, FaTrash } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useDayNames } from '../hooks/useDayNames';
import { useLocalize } from '../hooks/useLocalize';
import { usePageTitle } from '../hooks/usePageTitle';
import { recipeService } from '../services/recipeService';
import { useFavoriteStore } from '../store/useFavoriteStore';
import { DAYS, uniquePlannedRecipes, usePlannerStore, type DayId } from '../store/usePlannerStore';
import { useShoppingStore } from '../store/useShoppingStore';
import { useToastStore } from '../store/useToastStore';

const PlannerPage = () => {
  const intl = useIntl();
  const dayNames = useDayNames();
  const t = useLocalize();
  const { plan, add, remove, move, clear } = usePlannerStore();
  const favorites = useFavoriteStore((s) => s.favorites);
  const addToList = useShoppingStore((s) => s.addMany);
  const show = useToastStore((s) => s.show);
  const [generating, setGenerating] = useState(false);
  usePageTitle(intl.formatMessage({ id: 'planner.title' }));

  const planned = uniquePlannedRecipes(plan);

  /** Busca os detalhes de cada receita planejada e soma os ingredientes na lista de compras. */
  const generateList = async () => {
    setGenerating(true);
    try {
      const details = await Promise.all(planned.map((r) => recipeService.detail(r.id)));
      let added = 0;
      for (const recipe of details) {
        if (!recipe) continue;
        added += addToList(
          recipe.id,
          recipe.name,
          recipe.ingredients.map((i) => ({ name: t(i.name), measure: i.measure })),
        );
      }
      show(intl.formatMessage({ id: 'planner.generated' }, { count: added }), added ? 'success' : 'info');
    } catch {
      show(intl.formatMessage({ id: 'planner.generateError' }), 'error');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="flex items-center gap-4 text-4xl font-black sm:text-5xl">
            <FaCalendarAlt className="text-brand" aria-hidden="true" /> {intl.formatMessage({ id: 'planner.title' })}
          </h1>
          <p className="mt-2 text-lg text-muted">
            {intl.formatMessage({ id: 'planner.subtitle' })} •{' '}
            <strong className="text-brand">
              {intl.formatMessage({ id: 'planner.count' }, { count: planned.length })}
            </strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={generateList} disabled={!planned.length || generating}>
            <FaShoppingBasket aria-hidden="true" />{' '}
            {intl.formatMessage({ id: generating ? 'planner.generating' : 'planner.generate' })}
          </button>
          <Link to="/shopping-list" className="btn btn-ghost">
            {intl.formatMessage({ id: 'planner.viewList' })}
          </Link>
          <button
            className="btn btn-ghost !text-red-700 dark:!text-red-400"
            disabled={!planned.length}
            onClick={() => window.confirm(intl.formatMessage({ id: 'planner.confirmClear' })) && clear()}
            aria-label={intl.formatMessage({ id: 'planner.clear' })}
            title={intl.formatMessage({ id: 'planner.clear' })}
          >
            <FaTrash aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {DAYS.map((day) => {
          const available = favorites.filter((f) => !plan[day].some((r) => r.id === f.id));
          return (
            <section key={day} className="card flex flex-col p-5" aria-labelledby={`day-${day}`}>
              <h2 id={`day-${day}`} className="mb-3 text-lg font-black">
                {dayNames[day]}
              </h2>
              {plan[day].length === 0 ? (
                <p className="py-4 text-sm text-muted">{intl.formatMessage({ id: 'planner.emptyDay' })}</p>
              ) : (
                <ul className="space-y-2">
                  {plan[day].map((r) => (
                    <li key={r.id} className="flex items-center gap-3 rounded-xl bg-surface-2 p-2">
                      <img
                        src={`${r.thumbnail}/small`}
                        alt=""
                        loading="lazy"
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <Link
                        to={`/recipe/${r.id}`}
                        className="min-w-0 flex-1 truncate text-sm font-semibold hover:text-brand"
                      >
                        {r.name}
                      </Link>
                      <select
                        value={day}
                        onChange={(e) => move(day, e.target.value as DayId, r.id)}
                        aria-label={intl.formatMessage({ id: 'planner.move' }, { name: r.name })}
                        className="max-w-24 rounded-lg border border-line bg-surface px-1 py-1 text-xs"
                      >
                        {DAYS.map((d) => (
                          <option key={d} value={d}>
                            {dayNames[d]}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => remove(day, r.id)}
                        className="p-1.5 text-muted hover:text-red-500"
                        aria-label={intl.formatMessage({ id: 'planner.remove' }, { name: r.name, day: dayNames[day] })}
                      >
                        <FaTimes aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto pt-4">
                {available.length > 0 ? (
                  <select
                    value=""
                    onChange={(e) => {
                      const fav = favorites.find((f) => f.id === e.target.value);
                      if (fav) add(day, fav);
                    }}
                    aria-label={`${intl.formatMessage({ id: 'planner.add' })} (${dayNames[day]})`}
                    className="w-full rounded-xl border border-dashed border-line bg-surface px-3 py-2.5 text-sm text-muted focus:border-brand focus:outline-none"
                  >
                    <option value="">+ {intl.formatMessage({ id: 'planner.add' })}</option>
                    {available.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  favorites.length === 0 && (
                    <p className="text-xs text-muted">{intl.formatMessage({ id: 'planner.noFavorites' })}</p>
                  )
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default PlannerPage;
