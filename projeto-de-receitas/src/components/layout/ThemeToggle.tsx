import { FaDesktop, FaMoon, FaSun } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useThemeStore } from '../../store/useThemeStore';

const ICONS = { light: FaSun, dark: FaMoon, system: FaDesktop };

export const ThemeToggle = () => {
  const intl = useIntl();
  const { theme, cycle } = useThemeStore();
  const Icon = ICONS[theme];
  const label = intl.formatMessage({ id: `theme.${theme}` });
  return (
    <button
      onClick={cycle}
      className="btn btn-ghost !rounded-full !p-3"
      aria-label={`${intl.formatMessage({ id: 'theme.toggle' })}: ${label}`}
      title={label}
    >
      <Icon aria-hidden="true" />
    </button>
  );
};
