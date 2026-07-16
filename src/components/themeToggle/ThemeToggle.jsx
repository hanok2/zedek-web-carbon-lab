/**
 * zedek.co quick light/dark toggle for the header global bar.
 *
 * The full theme switcher (light/dark/system + complement menu) lives in
 * the ProfilePanel. This is a one-click convenience toggle that flips
 * between explicit light and dark.
 *
 * SSR-safe: useSyncExternalStore returns 'system' on the server (matching
 * the server render) and the real data-theme-setting value on the client.
 * A MutationObserver keeps the toggle in sync if the theme changes
 * elsewhere (e.g. via the ProfilePanel).
 */

import { useSyncExternalStore } from 'react';
import { HeaderGlobalAction } from '@carbon/react';
import { Asleep, Sun } from '@carbon/icons-react';
import { useTranslation } from 'react-i18next';
import { setThemeSetting } from '../../utils/theme';

const subscribe = (callback) => {
  if (typeof document === 'undefined') return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme-setting'],
  });
  return () => observer.disconnect();
};

const getSnapshot = () =>
  document.documentElement.getAttribute('data-theme-setting') || 'system';

const getServerSnapshot = () => 'system';

const getEffectiveTheme = (setting) => {
  if (setting === 'dark') return 'dark';
  if (setting === 'light') return 'light';
  // system: resolve from the OS preference
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
};

export const ThemeToggle = () => {
  const { t } = useTranslation();
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const effective = getEffectiveTheme(theme);
  const isDark = effective === 'dark';

  const toggle = () => {
    setThemeSetting(isDark ? 'light' : 'dark');
  };

  return (
    <HeaderGlobalAction
      aria-label={
        isDark
          ? t('nav.actions.switchToLight', 'Switch to light mode')
          : t('nav.actions.switchToDark', 'Switch to dark mode')
      }
      tooltipAlignment="end"
      onClick={toggle}
      isActive={isDark}
    >
      {isDark ? <Sun size={20} /> : <Asleep size={20} />}
    </HeaderGlobalAction>
  );
};

export default ThemeToggle;
