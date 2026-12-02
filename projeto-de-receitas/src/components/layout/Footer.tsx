import { useIntl } from 'react-intl';

export const Footer = () => {
  const intl = useIntl();
  return (
    <footer className="no-print border-t border-line bg-surface py-8 text-center text-sm text-muted">
      <p className="font-semibold text-ink">{intl.formatMessage({ id: 'footer.text' })}</p>
      <p className="mt-1">{intl.formatMessage({ id: 'footer.data' })}</p>
    </footer>
  );
};
