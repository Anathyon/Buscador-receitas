import { useEffect, useState, type FormEvent } from 'react';
import { FaFilter, FaSearch, FaTimes } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useDebounce } from '../../hooks/useDebounce';

interface Props {
  value: string;
  onSearch: (value: string, commit: boolean) => void;
  filtersOpen: boolean;
  activeFilterCount: number;
  onToggleFilters: () => void;
}

/** Busca com debounce (atualiza a lista ao digitar) e commit explícito no Enter (grava no histórico). */
export const SearchBar = ({ value, onSearch, filtersOpen, activeFilterCount, onToggleFilters }: Props) => {
  const intl = useIntl();
  const [text, setText] = useState(value);
  const debounced = useDebounce(text, 450);

  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (debounced.trim() !== value) onSearch(debounced.trim(), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(text.trim(), true);
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex items-center gap-1 rounded-full bg-surface p-1.5 text-ink shadow-pop ring-4 ring-white/0 transition-shadow focus-within:ring-white/40"
    >
      <FaSearch className="ml-4 hidden shrink-0 text-muted sm:block" aria-hidden="true" />
      <input
        type="search"
        id="search"
        aria-label={intl.formatMessage({ id: 'home.searchLabel' })}
        placeholder={intl.formatMessage({ id: 'home.searchPlaceholder' })}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted/70 md:text-lg [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => setText('')}
          className="rounded-full p-2 text-muted hover:text-ink"
          aria-label={intl.formatMessage({ id: 'home.clearRecent' })}
        >
          <FaTimes aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={onToggleFilters}
        aria-expanded={filtersOpen}
        aria-label={intl.formatMessage({ id: 'home.filters' })}
        className={`relative rounded-full p-3 transition-colors ${
          filtersOpen ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-surface-2 hover:text-brand'
        }`}
      >
        <FaFilter aria-hidden="true" />
        {activeFilterCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>
      <button
        type="submit"
        className="btn btn-primary !rounded-full !px-5 !py-3"
        aria-label={intl.formatMessage({ id: 'home.searchButton' })}
      >
        <FaSearch className="sm:hidden" aria-hidden="true" />
        <span className="hidden sm:inline">{intl.formatMessage({ id: 'home.searchButton' })}</span>
      </button>
    </form>
  );
};
