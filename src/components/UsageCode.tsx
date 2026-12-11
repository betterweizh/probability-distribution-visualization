import { useEffect, useMemo, useState } from 'react';
import { defaultParams } from '../distributions/core';
import type { Distribution } from '../distributions/types';
import {
  QUANTILE_LEVEL,
  SAMPLE_SIZE,
  usageOf,
  type CodeLine,
  type UsageNote,
} from '../distributions/usage';
import { useI18n } from '../i18n';
import { FormulaRow, paramsTex } from './Sections';
import { RichText } from './Tex';

/** Pairs each line of code with its comment, and aligns the comments in one column. */
function layOut(lines: CodeLine[], comment: (line: CodeLine) => string): [string, string][] {
  const column = Math.max(0, ...lines.filter((l) => l.code && l.note).map((l) => l.code.length));
  return lines.map((line) => {
    if (!line.note) return [line.code, ''];
    const text = `# ${comment(line)}`;
    return line.code ? [`${line.code.padEnd(column)}  `, text] : ['', text];
  });
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The clipboard is unavailable (e.g. an insecure page); the text can still be selected.
    }
  };

  return (
    <button type="button" className="button button-small" aria-label={label} onClick={copy}>
      <span aria-live="polite">{copied ? t('usage.copied') : t('usage.copy')}</span>
    </button>
  );
}

/** A worked example of the distribution in Python and in Excel, at the default parameters. */
export function UsageCode({ dist }: { dist: Distribution }) {
  const { t } = useI18n();
  const usage = useMemo(() => usageOf(dist), [dist]);
  if (!usage) return null;

  const note = (key: UsageNote, at?: string) =>
    t(`usage.note.${key}`, { at: at ?? '', q: QUANTILE_LEVEL, size: SAMPLE_SIZE });
  const python = layOut(usage.python, (line) => note(line.note!, line.at));
  const pythonText = python.map(([code, comment]) => code + comment).join('\n');
  const hasSample = usage.excel.some((row) => row.note === 'sample');

  return (
    <section className="card">
      <h2>{t('usage.title')}</h2>
      <p className="usage-intro">
        <RichText>
          {t('usage.intro', { params: `$${paramsTex(dist.params, defaultParams(dist))}$` })}
        </RichText>
      </p>

      <div className="usage-block">
        <div className="panel-head">
          <h3>{t('usage.python')}</h3>
          <CopyButton text={pythonText} />
        </div>
        <pre className="code" tabIndex={0}>
          <code>
            {python.map(([code, comment], index) => (
              <span key={index}>
                {code}
                {comment && <span className="code-comment">{comment}</span>}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
      </div>

      <div className="usage-block">
        <div className="panel-head">
          <h3>{t('usage.excel')}</h3>
        </div>
        {usage.excel.length === 0 ? (
          <p className="hint">{t('usage.excelNone')}</p>
        ) : (
          <>
            <dl className="formulas">
              {usage.excel.map((row) => (
                <FormulaRow key={row.note} label={note(row.note, row.at)}>
                  <div className="excel-formula">
                    <code>{row.formula}</code>
                    <CopyButton text={row.formula} label={`${t('usage.copy')}: ${row.formula}`} />
                  </div>
                </FormulaRow>
              ))}
            </dl>
            <p className="hint">
              {hasSample
                ? t('usage.excelHint', { size: SAMPLE_SIZE })
                : t('usage.excelNoInverse')}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
