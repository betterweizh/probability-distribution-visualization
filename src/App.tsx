import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { getDistribution } from './distributions';
import { I18nProvider, useI18n } from './i18n';
import { BivariatePage } from './pages/BivariatePage';
import { CltPage } from './pages/CltPage';
import { HomePage } from './pages/HomePage';
import { RelationshipsPage } from './pages/RelationshipsPage';
import { UnivariatePage } from './pages/UnivariatePage';
import { ThemeProvider } from './theme';

function DistributionRoute() {
  const { id } = useParams();
  const dist = getDistribution(id);
  if (!dist) return <Navigate to="/" replace />;
  // The key resets all page state when moving from one distribution to another.
  return dist.kind === 'bivariate' ? (
    <BivariatePage key={dist.id} dist={dist} />
  ) : (
    <UnivariatePage key={dist.id} dist={dist} />
  );
}

/** Keeps the browser tab title in step with the current page. */
function DocumentTitle() {
  const { t, content } = useI18n();
  const { pathname } = useLocation();
  useEffect(() => {
    const [, section, id] = pathname.split('/');
    let page = '';
    if (section === 'd' && getDistribution(id)) page = content(id).name;
    else if (section === 'relationships') page = t('nav.relationships');
    else if (section === 'clt') page = t('nav.clt');
    document.title = page ? `${page} · ${t('app.title')}` : t('app.title');
  }, [pathname, t, content]);
  return null;
}

export function App() {
  return (
    <HashRouter>
      <ThemeProvider>
        <I18nProvider>
          <DocumentTitle />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/d/:id" element={<DistributionRoute />} />
              <Route path="/relationships" element={<RelationshipsPage />} />
              <Route path="/clt" element={<CltPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </I18nProvider>
      </ThemeProvider>
    </HashRouter>
  );
}
