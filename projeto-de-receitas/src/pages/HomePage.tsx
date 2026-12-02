import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaDice, FaHistory, FaRedo, FaTimes } from 'react-icons/fa';
import { MdSearchOff, MdWifiOff } from 'react-icons/md';
import { useIntl } from 'react-intl';
import { DailyRecipe } from '../components/recipe/DailyRecipe';
import { FilterPanel } from '../components/recipe/FilterPanel';
import { RecipeGrid, RecipeGridSkeleton } from '../components/recipe/RecipeGrid';
import { SearchBar } from '../components/recipe/SearchBar';
import { EmptyState } from '../components/ui/EmptyState';
import { useLocalize } from '../hooks/useLocalize';
import { usePageTitle } from '../hooks/usePageTitle';
import { useRecipeSearch } from '../hooks/useRecipeQueries';
import { recipeService } from '../services/recipeService';
import { useRecentSearchStore } from '../store/useRecentSearchStore';
import { useToastStore } from '../store/useToastStore';
import { EMPTY_FILTERS, type RecipeFilters } from '../types/recipe';

const KEYS = ['query', 'category', 'area', 'ingredient'] as const;

/** Estado dos filtros vive na URL (?query=&category=...) → buscas compartilháveis e botão voltar funcional. */
function useFiltersFromUrl() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo<RecipeFilters>(
    () => ({ ...EMPTY_FILTERS, ...Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? ''])) }),
    [params],
  );
  const update = useCallback(
    (patch: Partial<RecipeFilters>) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) {
            if (v) next.set(k, v);
            else next.delete(k);
          }
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );
  return { filters, update, clear: () => setParams({}, { replace: true }) };
}

const HomePage = () => {
  const intl = useIntl();
  const t = useLocalize();
  const navigate = useNavigate();
  const { filters, update, clear } = useFiltersFromUrl();
  const [nonce, setNonce] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [surprising, setSurprising] = useState(false);
  const recent = useRecentSearchStore();
  const show = useToastStore((s) => s.show);

  usePageTitle();
  const { data, isPending, isError, isFetching, refetch } = useRecipeSearch(filters, nonce);

  const activeChips = KEYS.filter((k) => filters[k]).map((k) => ({ key: k, value: filters[k] }));
  const hasFilters = activeChips.length > 0;
  const activeFilterCount = activeChips.filter((c) => c.key !== 'query').length;

  const surprise = async () => {
    setSurprising(true);
    try {
      const r = await recipeService.random();
      navigate(`/recipe/${r.id}`);
    } catch {
      show(intl.formatMessage({ id: 'results.error' }), 'error');
    } finally {
      setSurprising(false);
    }
  };

  const onSearch = (value: string, commit: boolean) => {
    update({ query: value });
    if (commit) recent.push(value);
  };

  return (
    <>
      <section className="hero-bg relative text-white">
        <div className="mx-auto max-w-4xl px-4 pb-16 pt-14 text-center sm:pb-24 sm:pt-20">
          <h1 className="text-4xl font-black leading-tight tracking-tight drop-shadow-sm sm:text-6xl">
            {intl.formatMessage({ id: 'home.title' })}
          </h1>
          <p className="mx-auto mb-10 mt-5 max-w-2xl text-lg text-white/90 sm:text-xl">
            {intl.formatMessage({ id: 'home.subtitle' })}
          </p>

          <SearchBar
            value={filters.query}
            onSearch={onSearch}
            filtersOpen={filtersOpen}
            activeFilterCount={activeFilterCount}
            onToggleFilters={() => setFiltersOpen((o) => !o)}
          />

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={surprise}
              disabled={surprising}
              className="chip !border-white/30 !bg-white/15 !text-white backdrop-blur hover:!bg-white/25"
            >
              <FaDice aria-hidden="true" /> {intl.formatMessage({ id: 'home.surprise' })}
            </button>
            {recent.terms.length > 0 && (
              <>
                <span className="ml-2 inline-flex items-center gap-1.5 text-sm text-white/80">
                  <FaHistory aria-hidden="true" /> {intl.formatMessage({ id: 'home.recent' })}:
                </span>
                {recent.terms.map((t) => (
                  <button
                    key={t}
                    onClick={() => update({ query: t })}
                    className="chip !border-white/30 !bg-white/15 !text-white backdrop-blur hover:!bg-white/25"
                  >
                    {t}
                  </button>
                ))}
                <button
                  onClick={recent.clear}
                  className="text-sm font-semibold text-white/80 underline-offset-2 hover:underline"
                >
                  {intl.formatMessage({ id: 'home.clearRecent' })}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AnimatePresence initial={false}>
          {filtersOpen && (
            <div className="relative z-10 -mt-8 mb-8">
              <FilterPanel filters={filters} onChange={update} />
            </div>
          )}
        </AnimatePresence>

        {hasFilters && (
          <div className="mb-6 mt-8 flex flex-wrap items-center gap-2" aria-label="Filtros ativos">
            {activeChips.map(({ key, value }) => (
              <button
                key={key}
                className="chip chip-active"
                onClick={() => update({ [key]: '' })}
                aria-label={intl.formatMessage({ id: 'home.removeFilter' }, { name: value })}
              >
                {key === 'query' || key === 'ingredient' ? value : t(value)} <FaTimes size={11} aria-hidden="true" />
              </button>
            ))}
            <button onClick={clear} className="text-sm font-semibold text-brand hover:underline">
              {intl.formatMessage({ id: 'home.clearFilters' })}
            </button>
          </div>
        )}

        {!hasFilters && (
          <div className="mt-10">
            <DailyRecipe />
          </div>
        )}

        <section className="py-10" aria-live="polite" aria-busy={isFetching}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black">
                {intl.formatMessage({ id: hasFilters ? 'results.titleFiltered' : 'results.title' })}
              </h2>
              <p className="mt-1 text-muted">
                {hasFilters && data
                  ? intl.formatMessage({ id: 'results.count' }, { count: data.length })
                  : intl.formatMessage({ id: 'results.subtitle' })}
              </p>
            </div>
            {!hasFilters && (
              <button className="btn btn-ghost" onClick={() => setNonce((n) => n + 1)} disabled={isFetching}>
                <FaRedo className={isFetching ? 'animate-spin' : ''} aria-hidden="true" />{' '}
                {intl.formatMessage({ id: 'results.shuffle' })}
              </button>
            )}
          </div>

          {isPending ? (
            <RecipeGridSkeleton />
          ) : isError ? (
            <EmptyState
              tone="error"
              icon={MdWifiOff}
              title={intl.formatMessage({ id: 'results.error' })}
              description={intl.formatMessage({ id: 'results.errorHint' })}
              action={
                <button className="btn btn-primary" onClick={() => refetch()}>
                  {intl.formatMessage({ id: 'results.retry' })}
                </button>
              }
            />
          ) : data.length === 0 ? (
            <EmptyState
              icon={MdSearchOff}
              title={intl.formatMessage({ id: 'results.empty' })}
              description={intl.formatMessage({ id: 'results.emptyHint' })}
              action={
                <button className="btn btn-primary" onClick={clear}>
                  {intl.formatMessage({ id: 'home.clearFilters' })}
                </button>
              }
            />
          ) : (
            <div className={isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
              <RecipeGrid key={JSON.stringify(filters) + nonce} recipes={data} />
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default HomePage;
