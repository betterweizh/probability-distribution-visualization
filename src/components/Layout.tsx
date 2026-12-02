import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { distributionGroups } from '../distributions';
import { locales, useI18n } from '../i18n';
import { useTheme } from '../theme';

export function Layout({ children }: { children: ReactNode }) {
  const { t, content, altName, locale, setLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  // Close the mobile menu and return to the top after navigating.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Search matches the name in the current language, the English name, and the id.
  const needle = query.trim().toLowerCase();
  const matches = (id: string) =>
    [content(id).name, altName(id) ?? '', id.replace(/-/g, ' ')].some((candidate) =>
      candidate.toLowerCase().includes(needle),
    );
  const groups = distributionGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((dist) => matches(dist.id)),
    }))
    .filter((group) => group.items.length > 0);
  const localeKeys = Object.keys(locales);

  return (
    <div className="app">
      <header className="topbar">
        <button
          type="button"
          className="icon-button menu-button"
          aria-label={t('menu.toggle')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>
        <Link to="/" className="brand">
          <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
            <path
              d="M2 26 C10 26 11 6 16 6 C21 6 22 26 30 26"
              fill="none"
              stroke="var(--series-1)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <line x1="2" y1="27.5" x2="30" y2="27.5" stroke="var(--axis)" strokeWidth="1.5" />
          </svg>
          <span>{t('app.title')}</span>
        </Link>
        <div className="topbar-actions">
          {localeKeys.length > 1 && (
            <select
              aria-label={t('app.language')}
              value={locale}
              onChange={(event) => setLocale(event.target.value)}
            >
              {localeKeys.map((key) => (
                <option key={key} value={key}>
                  {locales[key].languageName}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}
            title={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </header>

      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <input
          type="search"
          className="search"
          placeholder={t('nav.search')}
          aria-label={t('nav.search')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <nav aria-label={t('nav.label')}>
          <NavLink to="/" end className="nav-link">
            {t('nav.home')}
          </NavLink>
          {groups.map((group) => (
            <div className="nav-group" key={group.key}>
              <h2>{t(`group.${group.key}`)}</h2>
              {group.items.map((dist) => (
                <NavLink key={dist.id} to={`/d/${dist.id}`} className="nav-link">
                  {content(dist.id).name}
                </NavLink>
              ))}
            </div>
          ))}
          {groups.length === 0 && <p className="hint nav-empty">{t('nav.noResults')}</p>}
          <div className="nav-group">
            <h2>{t('nav.tools')}</h2>
            <NavLink to="/relationships" className="nav-link">
              {t('nav.relationships')}
            </NavLink>
            <NavLink to="/clt" className="nav-link">
              {t('nav.clt')}
            </NavLink>
          </div>
        </nav>
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <main className="main">{children}</main>
    </div>
  );
}
