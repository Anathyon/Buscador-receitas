import { Link } from 'react-router-dom';
import { MdRestaurantMenu } from 'react-icons/md';
import { useIntl } from 'react-intl';
import { EmptyState } from '../components/ui/EmptyState';
import { usePageTitle } from '../hooks/usePageTitle';

const NotFoundPage = () => {
  const intl = useIntl();
  usePageTitle('404');
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <EmptyState
        icon={MdRestaurantMenu}
        title={intl.formatMessage({ id: 'notFound.title' })}
        description={intl.formatMessage({ id: 'notFound.subtitle' })}
        action={
          <Link to="/" className="btn btn-primary">
            {intl.formatMessage({ id: 'notFound.home' })}
          </Link>
        }
      />
    </div>
  );
};

export default NotFoundPage;
