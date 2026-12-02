import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaCalendarPlus,
  FaCheck,
  FaExternalLinkAlt,
  FaFire,
  FaGlobeAmericas,
  FaPlus,
  FaPrint,
  FaShareAlt,
  FaUtensils,
  FaYoutube,
} from 'react-icons/fa';
import { MdSearchOff, MdWifiOff } from 'react-icons/md';
import { useIntl } from 'react-intl';
import { CookMode } from '../components/recipe/CookMode';
import { FavoriteButton } from '../components/recipe/FavoriteButton';
import { RelatedRecipes } from '../components/recipe/RelatedRecipes';
import { ServingsControl } from '../components/recipe/ServingsControl';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { useRecipe, useTranslatedRecipe } from '../hooks/useRecipeQueries';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguageStore } from '../store/useLanguageStore';
import { useShoppingStore } from '../store/useShoppingStore';
import { useToastStore } from '../store/useToastStore';
import { parseSteps, scaleMeasure, toSummary } from '../utils/recipe';
import { convertMeasure, type UnitSystem } from '../utils/units';
import { RecipeNotes } from '../components/recipe/RecipeNotes';
import { useDayNames } from '../hooks/useDayNames';
import { DAYS, usePlannerStore, type DayId } from '../store/usePlannerStore';
import { usePrefsStore } from '../store/usePrefsStore';

const BASE_SERVINGS = 4; // a API não informa porções; adotamos 4 como referência

const RecipeSkeleton = () => (
  <div className="mx-auto max-w-6xl space-y-6 px-4 py-8" aria-busy="true">
    <Skeleton className="h-96 w-full !rounded-3xl" />
    <Skeleton className="h-10 w-2/3" />
    <Skeleton className="h-40 w-full" />
  </div>
);

const RecipeView = ({ id }: { id: string }) => {
  const intl = useIntl();
  const navigate = useNavigate();
  const locale = useLanguageStore((s) => s.locale);
  const show = useToastStore((s) => s.show);
  const addToList = useShoppingStore((s) => s.addMany);
  const addToPlanner = usePlannerStore((s) => s.add);
  const dayNames = useDayNames();
  const units = usePrefsStore((s) => s.units);
  const setUnits = usePrefsStore((s) => s.setUnits);

  const { data: recipe, isLoading, isError, refetch } = useRecipe(id);
  const { data: translation, isFetching: translating } = useTranslatedRecipe(recipe, locale);

  const [servings, setServings] = useState(BASE_SERVINGS);
  const [doneSteps, setDoneSteps] = useState<Set<number>>(new Set());
  const [cooking, setCooking] = useState(false);

  usePageTitle(recipe?.name);

  const view = useMemo(() => {
    if (!recipe) return null;
    const steps = translation?.steps.length ? translation.steps : parseSteps(recipe.instructions);
    const factor = servings / BASE_SERVINGS;
    return {
      category: translation?.category || recipe.category,
      area: translation?.area || recipe.area,
      steps,
      ingredients: recipe.ingredients.map((ing, i) => ({
        name: translation?.ingredients[i] || ing.name,
        measure: convertMeasure(scaleMeasure(ing.measure, factor), units),
      })),
    };
  }, [recipe, translation, servings, units]);

  if (isLoading) return <RecipeSkeleton />;

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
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
      </div>
    );
  }

  if (!recipe || !view) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={MdSearchOff}
          title={intl.formatMessage({ id: 'recipe.notFound' })}
          description={intl.formatMessage({ id: 'recipe.notFoundHint' })}
          action={
            <Link to="/" className="btn btn-primary">
              {intl.formatMessage({ id: 'notFound.home' })}
            </Link>
          }
        />
      </div>
    );
  }

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.name, url });
        show(intl.formatMessage({ id: 'recipe.shared' }));
      } catch {
        /* usuário cancelou */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      show(intl.formatMessage({ id: 'recipe.linkCopied' }));
    } catch {
      show(url, 'info');
    }
  };

  const addIngredients = () => {
    const added = addToList(recipe.id, recipe.name, view.ingredients);
    show(intl.formatMessage({ id: 'recipe.addedToList' }, { count: added }), added ? 'success' : 'info');
  };

  const plan = (day: DayId) => {
    const added = addToPlanner(day, toSummary(recipe));
    show(
      intl.formatMessage({ id: added ? 'planner.added' : 'planner.alreadyThere' }, { day: dayNames[day] }),
      added ? 'success' : 'info',
    );
  };

  const toggleStep = (i: number) =>
    setDoneSteps((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <article className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <button
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        className="no-print mb-5 inline-flex items-center gap-2 font-semibold text-muted transition-colors hover:text-brand"
      >
        <FaArrowLeft aria-hidden="true" /> {intl.formatMessage({ id: 'recipe.back' })}
      </button>

      <header className="card grid overflow-hidden md:grid-cols-5">
        <img src={recipe.thumbnail} alt={recipe.name} className="h-72 w-full object-cover md:col-span-2 md:h-full" />
        <div className="flex flex-col gap-5 p-6 sm:p-10 md:col-span-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-on-soft">
              {view.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
              <FaGlobeAmericas aria-hidden="true" /> {view.area}
            </span>
            {translating && (
              <span className="no-print animate-pulse text-xs font-medium text-brand" role="status">
                {intl.formatMessage({ id: 'recipe.translating' })}
              </span>
            )}
          </div>
          <h1 className="text-3xl font-black leading-tight sm:text-5xl">{recipe.name}</h1>

          {!!recipe.tags.length && (
            <ul className="flex flex-wrap gap-1.5">
              {recipe.tags.map((t) => (
                <li
                  key={t}
                  className="rounded-md bg-surface-2 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-muted"
                >
                  {t}
                </li>
              ))}
            </ul>
          )}

          <div className="no-print mt-auto flex flex-wrap items-center gap-2">
            <button className="btn btn-primary" onClick={() => setCooking(true)}>
              <FaFire aria-hidden="true" /> {intl.formatMessage({ id: 'recipe.cookMode' })}
            </button>
            <FavoriteButton recipe={recipe} className="!bg-surface-2 border border-line !p-3.5" />
            <button className="btn btn-ghost" onClick={share} aria-label={intl.formatMessage({ id: 'recipe.share' })}>
              <FaShareAlt aria-hidden="true" />{' '}
              <span className="hidden sm:inline">{intl.formatMessage({ id: 'recipe.share' })}</span>
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => window.print()}
              aria-label={intl.formatMessage({ id: 'recipe.print' })}
            >
              <FaPrint aria-hidden="true" />{' '}
              <span className="hidden sm:inline">{intl.formatMessage({ id: 'recipe.print' })}</span>
            </button>
            <label className="btn btn-ghost relative cursor-pointer">
              <FaCalendarPlus aria-hidden="true" />
              <span className="hidden sm:inline">{intl.formatMessage({ id: 'recipe.addToPlanner' })}</span>
              <select
                aria-label={intl.formatMessage({ id: 'recipe.addToPlanner' })}
                className="absolute inset-0 cursor-pointer opacity-0"
                value=""
                onChange={(e) => e.target.value && plan(e.target.value as DayId)}
              >
                <option value="">{intl.formatMessage({ id: 'recipe.pickDay' })}</option>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {dayNames[d]}
                  </option>
                ))}
              </select>
            </label>
            {recipe.youtube && (
              <a
                href={recipe.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost !text-red-700 dark:!text-red-400"
                aria-label={intl.formatMessage({ id: 'recipe.watchVideo' })}
              >
                <FaYoutube size={18} aria-hidden="true" />{' '}
                <span className="hidden sm:inline">{intl.formatMessage({ id: 'recipe.watchVideo' })}</span>
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <section className="card h-fit p-6 sm:p-8 lg:col-span-2" aria-labelledby="ingredients">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="ingredients" className="flex items-center gap-3 text-xl font-black">
              <FaUtensils className="text-brand" aria-hidden="true" />{' '}
              {intl.formatMessage({ id: 'recipe.ingredients' })}
            </h2>
            <div className="no-print">
              <ServingsControl value={servings} onChange={setServings} />
            </div>
          </div>
          <div
            className="no-print mb-4 inline-flex rounded-full border border-line bg-surface-2 p-1"
            role="group"
            aria-label={intl.formatMessage({ id: 'recipe.units' })}
          >
            {(['original', 'metric', 'imperial'] as UnitSystem[]).map((u) => (
              <button
                key={u}
                onClick={() => setUnits(u)}
                aria-pressed={units === u}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${units === u ? 'bg-brand text-white dark:text-[#1c0a02]' : 'text-muted hover:text-ink'}`}
              >
                {intl.formatMessage({ id: `units.${u}` })}
              </button>
            ))}
          </div>
          <ul className="divide-y divide-line">
            {view.ingredients.map((ing, i) => (
              <li key={`${ing.name}-${i}`} className="flex items-center justify-between gap-4 py-3">
                <span className="font-medium">{ing.name}</span>
                <span className="text-right text-sm font-bold text-brand">{ing.measure}</span>
              </li>
            ))}
          </ul>
          <button className="btn btn-ghost no-print mt-5 w-full" onClick={addIngredients}>
            <FaPlus aria-hidden="true" /> {intl.formatMessage({ id: 'recipe.addToList' })}
          </button>
        </section>

        <section className="card p-6 sm:p-8 lg:col-span-3" aria-labelledby="instructions">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 id="instructions" className="text-xl font-black">
              {intl.formatMessage({ id: 'recipe.instructions' })}
            </h2>
            <span className="no-print text-xs font-semibold text-muted">
              {intl.formatMessage({ id: 'recipe.stepsDone' }, { done: doneSteps.size, total: view.steps.length })}
            </span>
          </div>
          <div className="no-print mb-6 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${(doneSteps.size / view.steps.length) * 100}%` }}
            />
          </div>
          <ol className="space-y-3">
            {view.steps.map((step, i) => {
              const done = doneSteps.has(i);
              return (
                <li key={i}>
                  <button
                    onClick={() => toggleStep(i)}
                    aria-pressed={done}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors ${
                      done ? 'border-transparent bg-surface-2 text-muted' : 'border-line hover:border-brand/50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done ? 'bg-success text-white' : 'bg-brand-soft text-brand-on-soft'
                      }`}
                    >
                      {done ? <FaCheck size={11} aria-hidden="true" /> : i + 1}
                    </span>
                    <span className={`leading-relaxed ${done ? 'line-through' : ''}`}>{step}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {recipe.source && (
            <a
              href={recipe.source}
              target="_blank"
              rel="noopener noreferrer"
              className="no-print mt-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand"
            >
              <FaExternalLinkAlt size={11} aria-hidden="true" /> {intl.formatMessage({ id: 'recipe.source' })}
            </a>
          )}
        </section>
      </div>

      <RecipeNotes recipeId={recipe.id} />

      <p className="print-only mt-8 text-center text-xs text-muted">
        {intl.formatMessage({ id: 'recipe.printFooter' })}
      </p>

      <RelatedRecipes category={recipe.category} excludeId={recipe.id} />

      <AnimatePresence>
        {cooking && (
          <CookMode
            title={recipe.name}
            steps={view.steps}
            ingredients={view.ingredients}
            onClose={() => setCooking(false)}
          />
        )}
      </AnimatePresence>
    </article>
  );
};

/** `key={id}` reinicia porções e passos concluídos ao navegar entre receitas. */
const RecipePage = () => {
  const { id = '' } = useParams<{ id: string }>();
  return <RecipeView key={id} id={id} />;
};

export default RecipePage;
