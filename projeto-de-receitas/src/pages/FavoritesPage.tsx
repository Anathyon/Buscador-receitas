import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaDownload, FaHeart, FaSearch, FaTrash, FaUpload } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { RecipeGrid } from '../components/recipe/RecipeGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { usePageTitle } from '../hooks/usePageTitle';
import { parseFavoritesFile, useFavoriteStore } from '../store/useFavoriteStore';
import { useToastStore } from '../store/useToastStore';

const FavoritesPage = () => {
  const intl = useIntl();
  const { favorites, importMany, clear } = useFavoriteStore();
  const show = useToastStore((s) => s.show);
  const fileRef = useRef<HTMLInputElement>(null);
  const [term, setTerm] = useState('');
  usePageTitle(intl.formatMessage({ id: 'favorites.title' }));

  const filtered = useMemo(() => {
    const t = term.trim().toLowerCase();
    return t
      ? favorites.filter((f) => `${f.name} ${f.category ?? ''} ${f.area ?? ''}`.toLowerCase().includes(t))
      : favorites;
  }, [favorites, term]);

  const exportFile = () => {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), favorites }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recipeapp-favoritos.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    show(intl.formatMessage({ id: 'favorites.exported' }));
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const added = importMany(parseFavoritesFile(await file.text()));
      show(intl.formatMessage({ id: 'favorites.imported' }, { count: added }), added ? 'success' : 'info');
    } catch {
      show(intl.formatMessage({ id: 'favorites.importError' }), 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="flex items-center gap-4 text-4xl font-black sm:text-5xl">
            <FaHeart className="text-red-500" aria-hidden="true" /> {intl.formatMessage({ id: 'favorites.title' })}
          </h1>
          <p className="mt-2 text-lg text-muted">
            {intl.formatMessage({ id: 'favorites.subtitle' })} •{' '}
            <strong className="text-brand">
              {intl.formatMessage({ id: 'favorites.count' }, { count: favorites.length })}
            </strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => importFile(e.target.files?.[0])}
          />
          <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            <FaUpload aria-hidden="true" /> {intl.formatMessage({ id: 'favorites.import' })}
          </button>
          <button className="btn btn-ghost" onClick={exportFile} disabled={!favorites.length}>
            <FaDownload aria-hidden="true" /> {intl.formatMessage({ id: 'favorites.export' })}
          </button>
          <button
            className="btn btn-ghost !text-red-700 dark:!text-red-400"
            disabled={!favorites.length}
            onClick={() => window.confirm(intl.formatMessage({ id: 'favorites.confirmClear' })) && clear()}
            aria-label={intl.formatMessage({ id: 'favorites.clear' })}
            title={intl.formatMessage({ id: 'favorites.clear' })}
          >
            <FaTrash aria-hidden="true" />
          </button>
        </div>
      </header>

      {favorites.length === 0 ? (
        <EmptyState
          icon={FaHeart}
          title={intl.formatMessage({ id: 'favorites.empty' })}
          description={intl.formatMessage({ id: 'favorites.emptyHint' })}
          action={
            <Link to="/" className="btn btn-primary">
              {intl.formatMessage({ id: 'favorites.explore' })}
            </Link>
          }
        />
      ) : (
        <>
          <div className="relative mb-8 max-w-md">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={intl.formatMessage({ id: 'favorites.search' })}
              aria-label={intl.formatMessage({ id: 'favorites.search' })}
              className="w-full rounded-full border border-line bg-surface py-3 pl-11 pr-4 focus:border-brand focus:outline-none"
            />
          </div>
          {filtered.length ? (
            <RecipeGrid key={term} recipes={filtered} />
          ) : (
            <p className="py-16 text-center text-muted">{intl.formatMessage({ id: 'favorites.noMatches' })}</p>
          )}
        </>
      )}
    </div>
  );
};

export default FavoritesPage;
