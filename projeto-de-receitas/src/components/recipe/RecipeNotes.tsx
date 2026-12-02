import { useIntl } from 'react-intl';
import { FaStickyNote } from 'react-icons/fa';
import { useNotesStore } from '../../store/useNotesStore';
import { RatingStars } from './RatingStars';

export const RecipeNotes = ({ recipeId }: { recipeId: string }) => {
  const intl = useIntl();
  const entry = useNotesStore((s) => s.notes[recipeId]);
  const setRating = useNotesStore((s) => s.setRating);
  const setNote = useNotesStore((s) => s.setNote);

  return (
    <section className="card no-print mt-8 p-6 sm:p-8" aria-labelledby="notes-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="notes-title" className="flex items-center gap-3 text-xl font-black">
          <FaStickyNote className="text-brand" aria-hidden="true" /> {intl.formatMessage({ id: 'notes.title' })}
        </h2>
        <RatingStars value={entry?.rating ?? 0} onChange={(n) => setRating(recipeId, n)} />
      </div>
      <textarea
        value={entry?.note ?? ''}
        onChange={(e) => setNote(recipeId, e.target.value)}
        rows={3}
        maxLength={2000}
        placeholder={intl.formatMessage({ id: 'notes.placeholder' })}
        aria-label={intl.formatMessage({ id: 'notes.title' })}
        className="w-full resize-y rounded-xl border border-line bg-surface-2 p-4 text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
      />
      <p className="mt-2 text-xs text-muted">{intl.formatMessage({ id: 'notes.saved' })}</p>
    </section>
  );
};
