import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RichText, Tex } from '../components/Tex';
import { allDistributions, getDistribution } from '../distributions';
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  mapLayout,
  relationshipKey,
  relationships,
  relationshipsOf,
} from '../distributions/relationships';
import { useI18n } from '../i18n';

const NODE_HEIGHT = 30;
const KIND_COLOR = {
  continuous: 'var(--series-1)',
  discrete: 'var(--series-2)',
  bivariate: 'var(--series-3)',
} as const;

function nodeWidth(name: string): number {
  // Chinese, Japanese and Korean characters are about twice as wide as Latin letters.
  let textWidth = 0;
  for (const character of name) textWidth += character.charCodeAt(0) > 0x2e7f ? 13.5 : 7.5;
  return Math.max(74, textWidth + 40);
}

/** Move a point from the centre of a box to its edge, along the direction of travel. */
function edgePoint(
  [cx, cy]: [number, number],
  [tx, ty]: [number, number],
  halfWidth: number,
  halfHeight: number,
): [number, number] {
  const dx = tx - cx;
  const dy = ty - cy;
  const scale = Math.min(
    dx === 0 ? Infinity : halfWidth / Math.abs(dx),
    dy === 0 ? Infinity : halfHeight / Math.abs(dy),
  );
  return [cx + dx * scale, cy + dy * scale];
}

export function RelationshipsPage() {
  const { t, content, relationship } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const markerId = useId();
  const focus = searchParams.get('focus');
  const selected = focus && getDistribution(focus) ? focus : null;

  const select = (id: string | null) => {
    setSearchParams(id ? { focus: id } : {}, { replace: true });
  };

  const linked = new Set<string>();
  if (selected) {
    linked.add(selected);
    for (const r of relationshipsOf(selected)) {
      linked.add(r.from);
      linked.add(r.to);
    }
  }

  return (
    <article className="page">
      <header className="page-header">
        <p className="eyebrow">{t('nav.tools')}</p>
        <h1>{t('nav.relationships')}</h1>
        <p className="lead">{t('map.lead')}</p>
      </header>

      <section className="card">
        <ul className="legend">
          {(['discrete', 'continuous', 'bivariate'] as const).map((kind) => (
            <li key={kind}>
              <span className="dot-key" style={{ background: KIND_COLOR[kind] }} />
              {t(`group.${kind}`)}
            </li>
          ))}
          <li className="muted">{t('map.arrowNote')}</li>
        </ul>

        <div className="map-scroll">
          <svg
            className="map"
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            role="group"
            aria-label={t('nav.relationships')}
            onClick={() => select(null)}
          >
            <defs>
              <marker
                id={markerId}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M0,1 L10,5 L0,9 Z" fill="context-stroke" />
              </marker>
            </defs>

            {relationships.map((r) => {
              const from = mapLayout[r.from];
              const to = mapLayout[r.to];
              const start = edgePoint(
                from,
                to,
                nodeWidth(content(r.from).name) / 2 + 3,
                NODE_HEIGHT / 2 + 3,
              );
              const end = edgePoint(
                to,
                from,
                nodeWidth(content(r.to).name) / 2 + 5,
                NODE_HEIGHT / 2 + 5,
              );
              const active = selected !== null && (r.from === selected || r.to === selected);
              return (
                <line
                  key={relationshipKey(r)}
                  className={
                    active ? 'map-edge active' : selected ? 'map-edge dimmed' : 'map-edge'
                  }
                  x1={start[0]}
                  y1={start[1]}
                  x2={end[0]}
                  y2={end[1]}
                  markerEnd={`url(#${markerId})`}
                />
              );
            })}

            {allDistributions.map((dist) => {
              const [cx, cy] = mapLayout[dist.id];
              const name = content(dist.id).name;
              const width = nodeWidth(name);
              const state =
                selected === dist.id
                  ? 'selected'
                  : selected && !linked.has(dist.id)
                    ? 'dimmed'
                    : '';
              return (
                <g
                  key={dist.id}
                  className={`map-node ${state}`}
                  transform={`translate(${cx},${cy})`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected === dist.id}
                  aria-label={name}
                  onClick={(event) => {
                    event.stopPropagation();
                    select(selected === dist.id ? null : dist.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      select(selected === dist.id ? null : dist.id);
                    }
                  }}
                >
                  <rect
                    x={-width / 2}
                    y={-NODE_HEIGHT / 2}
                    width={width}
                    height={NODE_HEIGHT}
                    rx={NODE_HEIGHT / 2}
                  />
                  <circle cx={-width / 2 + 14} r={4.5} fill={KIND_COLOR[dist.kind]} />
                  <text x={7} dy="0.34em" textAnchor="middle">
                    {name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <section className="card">
        {selected ? (
          <>
            <div className="panel-head">
              <h2>{content(selected).name}</h2>
              <Link to={`/d/${selected}`} className="button button-primary">
                {t('map.open')}
              </Link>
            </div>
            <p>
              <RichText>{content(selected).summary}</RichText>
            </p>
            <ul className="related-list">
              {relationshipsOf(selected).map((r) => (
                <li key={relationshipKey(r)}>
                  <div className="related-head">
                    <Link to={`/d/${r.from}`}>{content(r.from).name}</Link>
                    <span aria-hidden="true">→</span>
                    <Link to={`/d/${r.to}`}>{content(r.to).name}</Link>
                    <span className="related-label">
                      <Tex>{r.label}</Tex>
                    </span>
                  </div>
                  <p>
                    <RichText>{relationship(relationshipKey(r))}</RichText>
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h2>{t('map.allTitle')}</h2>
            <p className="hint">{t('map.hint')}</p>
            <ul className="related-list">
              {relationships.map((r) => (
                <li key={relationshipKey(r)}>
                  <div className="related-head">
                    <Link to={`/d/${r.from}`}>{content(r.from).name}</Link>
                    <span aria-hidden="true">→</span>
                    <Link to={`/d/${r.to}`}>{content(r.to).name}</Link>
                    <span className="related-label">
                      <Tex>{r.label}</Tex>
                    </span>
                  </div>
                  <p>
                    <RichText>{relationship(relationshipKey(r))}</RichText>
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </article>
  );
}
