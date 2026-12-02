import { Link } from 'react-router-dom';
import { Sparkline } from '../components/Sparkline';
import { RichText } from '../components/Tex';
import { allDistributions, distributionGroups } from '../distributions';
import { useI18n } from '../i18n';
import type { UiKey } from '../i18n/types';

const FEATURES: { title: UiKey; body: UiKey }[] = [
  { title: 'home.feature1.title', body: 'home.feature1.body' },
  { title: 'home.feature2.title', body: 'home.feature2.body' },
  { title: 'home.feature3.title', body: 'home.feature3.body' },
  { title: 'home.feature4.title', body: 'home.feature4.body' },
];

export function HomePage() {
  const { t, content, altName } = useI18n();
  return (
    <article className="page">
      <header className="page-header">
        <p className="eyebrow">{t('home.eyebrow', { n: allDistributions.length })}</p>
        <h1>{t('home.title')}</h1>
        <p className="lead">{t('home.lead')}</p>
      </header>

      <ul className="feature-grid">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="card">
            <h3>{t(feature.title)}</h3>
            <p>{t(feature.body)}</p>
          </li>
        ))}
      </ul>

      {distributionGroups.map((group) => (
        <section key={group.key}>
          <h2 className="section-title">
            {t(`group.${group.key}`)}
            <span className="muted"> · {group.items.length}</span>
          </h2>
          <p className="section-note">{t(`home.group.${group.key}`)}</p>
          <ul className="card-grid">
            {group.items.map((dist) => {
              const text = content(dist.id);
              const english = altName(dist.id);
              return (
                <li key={dist.id}>
                  <Link to={`/d/${dist.id}`} className="card dist-card">
                    <Sparkline dist={dist} />
                    <h3>
                      {text.name}
                      {english && (
                        <span className="alt-name" lang="en">
                          {english}
                        </span>
                      )}
                    </h3>
                    <p>
                      <RichText>{text.summary}</RichText>
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section>
        <h2 className="section-title">{t('nav.tools')}</h2>
        <ul className="card-grid">
          <li>
            <Link to="/relationships" className="card dist-card">
              <h3>{t('nav.relationships')}</h3>
              <p>{t('map.lead')}</p>
            </Link>
          </li>
          <li>
            <Link to="/clt" className="card dist-card">
              <h3>{t('nav.clt')}</h3>
              <p>{t('clt.summary')}</p>
            </Link>
          </li>
        </ul>
      </section>
    </article>
  );
}
