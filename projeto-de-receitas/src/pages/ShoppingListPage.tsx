import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCheck, FaCopy, FaShoppingBasket, FaTimes, FaTrash } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { EmptyState } from '../components/ui/EmptyState';
import { usePageTitle } from '../hooks/usePageTitle';
import { useShoppingStore, type ShoppingItem } from '../store/useShoppingStore';
import { useToastStore } from '../store/useToastStore';
import { mergeMeasures } from '../utils/units';

const ShoppingListPage = () => {
  const intl = useIntl();
  const { items, toggleChecked, setChecked, remove, removeRecipe, clearChecked, clear } = useShoppingStore();
  const [view, setView] = useState<'recipe' | 'combined'>('recipe');
  const show = useToastStore((s) => s.show);
  usePageTitle(intl.formatMessage({ id: 'shopping.title' }));

  const groups = useMemo(() => {
    const map = new Map<string, { name: string; items: ShoppingItem[] }>();
    for (const item of items) {
      const g = map.get(item.recipeId) ?? { name: item.recipeName, items: [] };
      g.items.push(item);
      map.set(item.recipeId, g);
    }
    return [...map.entries()];
  }, [items]);

  /** Visão combinada: o mesmo ingrediente de várias receitas vira uma linha só (medidas somadas). */
  const combined = useMemo(() => {
    const map = new Map<string, ShoppingItem[]>();
    for (const item of items) {
      const k = item.name.trim().toLowerCase();
      map.set(k, [...(map.get(k) ?? []), item]);
    }
    return [...map.values()].map((group) => ({
      name: group[0].name,
      measure: mergeMeasures(group.map((g) => g.measure)),
      keys: group.map((g) => g.key),
      checked: group.every((g) => g.checked),
      recipes: group.length,
    }));
  }, [items]);

  const done = items.filter((i) => i.checked).length;

  const copy = async () => {
    const text =
      view === 'combined'
        ? combined
            .filter((c) => !c.checked)
            .map((c) => `- ${c.measure} ${c.name}`.replace('-  ', '- '))
            .join('\n')
        : groups
            .map(
              ([, g]) =>
                `${g.name}\n${g.items
                  .filter((i) => !i.checked)
                  .map((i) => `- ${i.measure} ${i.name}`.replace('-  ', '- '))
                  .join('\n')}`,
            )
            .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      show(intl.formatMessage({ id: 'shopping.copied' }));
    } catch {
      show(text, 'info');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="flex items-center gap-4 text-4xl font-black sm:text-5xl">
          <FaShoppingBasket className="text-brand" aria-hidden="true" /> {intl.formatMessage({ id: 'shopping.title' })}
        </h1>
        <p className="mt-2 text-lg text-muted">{intl.formatMessage({ id: 'shopping.subtitle' })}</p>
      </header>

      {items.length === 0 ? (
        <EmptyState
          icon={FaShoppingBasket}
          title={intl.formatMessage({ id: 'shopping.empty' })}
          description={intl.formatMessage({ id: 'shopping.emptyHint' })}
          action={
            <Link to="/" className="btn btn-primary">
              {intl.formatMessage({ id: 'favorites.explore' })}
            </Link>
          }
        />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-48 flex-1">
              <p className="mb-2 text-sm font-semibold text-muted">
                {intl.formatMessage({ id: 'shopping.progress' }, { done, total: items.length })}
              </p>
              <div
                className="h-2 overflow-hidden rounded-full bg-surface-2"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={items.length}
                aria-valuenow={done}
              >
                <div
                  className="h-full rounded-full bg-success transition-all"
                  style={{ width: `${(done / items.length) * 100}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-ghost" onClick={copy}>
                <FaCopy aria-hidden="true" /> {intl.formatMessage({ id: 'shopping.copy' })}
              </button>
              <button className="btn btn-ghost" onClick={clearChecked} disabled={!done}>
                <FaCheck aria-hidden="true" /> {intl.formatMessage({ id: 'shopping.clearChecked' })}
              </button>
              <button
                className="btn btn-ghost !text-red-700 dark:!text-red-400"
                onClick={() => window.confirm(intl.formatMessage({ id: 'shopping.confirmClear' })) && clear()}
              >
                <FaTrash aria-hidden="true" /> {intl.formatMessage({ id: 'shopping.clearAll' })}
              </button>
            </div>
          </div>

          <div className="mb-6 inline-flex rounded-full border border-line bg-surface-2 p-1" role="group">
            {(['recipe', 'combined'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${view === v ? 'bg-brand text-white dark:text-[#1c0a02]' : 'text-muted hover:text-ink'}`}
              >
                {intl.formatMessage({ id: v === 'recipe' ? 'shopping.byRecipe' : 'shopping.combined' })}
              </button>
            ))}
          </div>

          {view === 'combined' ? (
            <ul className="card divide-y divide-line">
              {combined.map((c) => (
                <li key={c.keys.join()} className="px-5 py-3">
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={c.checked}
                      onChange={() => setChecked(c.keys, !c.checked)}
                      className="h-5 w-5 shrink-0 accent-[var(--brand)]"
                    />
                    <span className={`min-w-0 flex-1 ${c.checked ? 'text-muted line-through' : ''}`}>{c.name}</span>
                    <span className="shrink-0 text-right text-sm font-bold text-brand">{c.measure}</span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-6">
              {groups.map(([recipeId, group]) => (
                <section key={recipeId} className="card overflow-hidden">
                  <header className="flex items-center justify-between gap-3 border-b border-line bg-surface-2 px-5 py-3">
                    <Link to={`/recipe/${recipeId}`} className="font-bold hover:text-brand">
                      {group.name}
                    </Link>
                    <button
                      onClick={() => removeRecipe(recipeId)}
                      className="p-1.5 text-muted hover:text-red-500"
                      aria-label={intl.formatMessage({ id: 'shopping.removeRecipe' })}
                      title={intl.formatMessage({ id: 'shopping.removeRecipe' })}
                    >
                      <FaTrash size={13} aria-hidden="true" />
                    </button>
                  </header>
                  <ul className="divide-y divide-line">
                    {group.items.map((item) => (
                      <li key={item.key} className="flex items-center gap-3 px-5 py-3">
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => toggleChecked(item.key)}
                            className="h-5 w-5 shrink-0 accent-[var(--brand)]"
                          />
                          <span className={`min-w-0 flex-1 truncate ${item.checked ? 'text-muted line-through' : ''}`}>
                            {item.name}
                          </span>
                          <span className="shrink-0 text-sm font-bold text-brand">{item.measure}</span>
                        </label>
                        <button
                          onClick={() => remove(item.key)}
                          className="p-1.5 text-muted hover:text-red-500"
                          aria-label={intl.formatMessage({ id: 'shopping.remove' }, { name: item.name })}
                        >
                          <FaTimes aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ShoppingListPage;
