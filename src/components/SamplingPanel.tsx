import { useI18n } from '../i18n';
import { formatNumber } from '../math/numeric';

export interface MomentRow {
  label: string;
  theory: number;
  observed: number;
}

interface Props {
  sizes: number[];
  size: number;
  onSizeChange: (size: number) => void;
  hasSample: boolean;
  onDraw: () => void;
  onClear: () => void;
  /** Theoretical value next to the value observed in the sample. */
  rows: MomentRow[];
  hint: string;
}

/**
 * Controls for drawing a random sample, and a comparison of its moments with theory.
 * A full-width card that sits under the figure.
 */
export function SamplingPanel({
  sizes,
  size,
  onSizeChange,
  hasSample,
  onDraw,
  onClear,
  rows,
  hint,
}: Props) {
  const { t } = useI18n();
  return (
    <section className="card sampling">
      <h2>{t('sample.title')}</h2>
      <div className="field-row">
        <label className="field field-narrow">
          <span>{t('sample.size')}</span>
          <select value={size} onChange={(event) => onSizeChange(Number(event.target.value))}>
            {sizes.map((n) => (
              <option key={n} value={n}>
                {n.toLocaleString()}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button button-primary" onClick={onDraw}>
          {hasSample ? t('sample.redraw') : t('sample.draw')}
        </button>
        {hasSample && (
          <button type="button" className="button" onClick={onClear}>
            {t('sample.clear')}
          </button>
        )}
      </div>

      {hasSample && rows.length > 0 ? (
        <table className="mini-table">
          <thead>
            <tr>
              <th />
              <th>{t('sample.theory')}</th>
              <th>{t('sample.observed')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td>{Number.isNaN(row.theory) ? t('attrs.undefined') : formatNumber(row.theory)}</td>
                <td>{formatNumber(row.observed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      <p className="hint">{hint}</p>
    </section>
  );
}
