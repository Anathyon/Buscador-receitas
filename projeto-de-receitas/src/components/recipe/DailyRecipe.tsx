import { Link } from 'react-router-dom';
import { FaArrowRight, FaMapMarkerAlt, FaStar } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useLocalize } from '../../hooks/useLocalize';
import { useRecipeOfTheDay } from '../../hooks/useRecipeQueries';
import { FavoriteButton } from './FavoriteButton';

export const DailyRecipe = () => {
  const intl = useIntl();
  const t = useLocalize();
  const { data: recipe, isLoading } = useRecipeOfTheDay();

  if (isLoading) return <div className="skeleton h-64 w-full !rounded-3xl" aria-hidden="true" />;
  if (!recipe) return null;

  return (
    <section
      aria-label={intl.formatMessage({ id: 'daily.badge' })}
      className="card relative grid overflow-hidden md:grid-cols-2"
    >
      <Link
        to={`/recipe/${recipe.id}`}
        className="relative block min-h-56 overflow-hidden"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={recipe.thumbnail}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
        />
      </Link>
      <div className="flex flex-col justify-center gap-4 p-7 sm:p-10">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-on-soft">
          <FaStar aria-hidden="true" /> {intl.formatMessage({ id: 'daily.badge' })}
        </span>
        <h2 className="text-2xl font-black leading-tight sm:text-4xl">{recipe.name}</h2>
        <p className="flex items-center gap-2 text-muted">
          <FaMapMarkerAlt aria-hidden="true" /> {[recipe.area, recipe.category].filter(Boolean).map(t).join(' • ')}
        </p>
        <div className="flex items-center gap-3">
          <Link to={`/recipe/${recipe.id}`} className="btn btn-primary">
            {intl.formatMessage({ id: 'daily.cta' })} <FaArrowRight aria-hidden="true" />
          </Link>
          <FavoriteButton recipe={recipe} className="!bg-surface-2" />
        </div>
      </div>
    </section>
  );
};
