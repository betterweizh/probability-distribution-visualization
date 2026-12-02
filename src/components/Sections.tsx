import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { relationshipKey, relationshipsOf } from '../distributions/relationships';
import type { Distribution, ParamDef, Params } from '../distributions/types';
import { useI18n } from '../i18n';
import { formatNumber } from '../math/numeric';
import { RichText, Tex } from './Tex';

/** "μ = 0, σ = 1" as LaTeX, for legends and tooltips. */
export function paramsTex(defs: ParamDef[], params: Params): string {
  return defs
    .map((def) => `${def.symbol} = ${formatNumber(params[def.key]).replace('−', '-')}`)
    .join(String.raw`,\ `);
}

export function PageHeader({ dist }: { dist: Distribution }) {
  const { t, content, altName } = useI18n();
  const text = content(dist.id);
  const english = altName(dist.id);
  return (
    <header className="page-header">
      <p className="eyebrow">{t(`group.${dist.kind}`)}</p>
      <h1>
        {text.name}
        {english && (
          <span className="alt-name" lang="en">
            {english}
          </span>
        )}
      </h1>
      <p className="lead">
        <RichText>{text.summary}</RichText>
      </p>
      <div className="intro">
        {text.intro.map((paragraph, index) => (
          <p key={index}>
            <RichText>{paragraph}</RichText>
          </p>
        ))}
      </div>
    </header>
  );
}

/** A labelled display formula. */
export function FormulaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="formula-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function ParameterNotes({ dist }: { dist: Distribution }) {
  const { content } = useI18n();
  const descriptions = content(dist.id).params;
  return (
    <ul className="parameter-notes">
      {dist.params.map((def) => (
        <li key={def.key}>
          <Tex>{def.symbol}</Tex> — <RichText>{descriptions[def.key] ?? ''}</RichText>
        </li>
      ))}
    </ul>
  );
}

export function ProseSections({ dist }: { dist: Distribution }) {
  const { t, content } = useI18n();
  const text = content(dist.id);
  return (
    <div className="two-column">
      <section className="card">
        <h2>{t('props.title')}</h2>
        <ul className="prose-list">
          {text.properties.map((item, index) => (
            <li key={index}>
              <RichText>{item}</RichText>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>{t('examples.title')}</h2>
        <ul className="prose-list">
          {text.examples.map((item, index) => (
            <li key={index}>
              <RichText>{item}</RichText>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function RelatedDistributions({ dist }: { dist: Distribution }) {
  const { t, content, relationship } = useI18n();
  const related = relationshipsOf(dist.id);
  if (related.length === 0) return null;
  return (
    <section className="card">
      <div className="panel-head">
        <h2>{t('related.title')}</h2>
        <Link to={`/relationships?focus=${dist.id}`}>{t('related.viewMap')}</Link>
      </div>
      <ul className="related-list">
        {related.map((r) => {
          const outgoing = r.from === dist.id;
          const other = outgoing ? r.to : r.from;
          return (
            <li key={relationshipKey(r)}>
              <div className="related-head">
                <span className="muted">{outgoing ? t('related.to') : t('related.from')}</span>
                <Link to={`/d/${other}`}>{content(other).name}</Link>
                <span className="related-label">
                  <Tex>{r.label}</Tex>
                </span>
              </div>
              <p>
                <RichText>{relationship(relationshipKey(r))}</RichText>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
