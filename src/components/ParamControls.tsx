import type { ParamDef, Params } from '../distributions/types';
import { RichText, Tex } from './Tex';

interface Props {
  defs: ParamDef[];
  params: Params;
  /** Short description of each parameter, keyed by parameter key. */
  descriptions: Record<string, string>;
  onChange: (key: string, value: number) => void;
}

/** One slider and number box per parameter. */
export function ParamControls({ defs, params, descriptions, onChange }: Props) {
  return (
    <div className="params">
      {defs.map((def) => {
        const id = `param-${def.key}`;
        const update = (value: number) => {
          if (!Number.isNaN(value)) onChange(def.key, value);
        };
        return (
          <div className="param" key={def.key}>
            <label className="param-label" htmlFor={id}>
              <span className="param-symbol">
                <Tex>{def.symbol}</Tex>
              </span>
              <span className="param-description">
                <RichText>{descriptions[def.key] ?? ''}</RichText>
              </span>
            </label>
            <div className="param-inputs">
              <input
                id={id}
                type="range"
                min={def.min}
                max={def.max}
                step={def.step}
                value={params[def.key]}
                onChange={(event) => update(event.target.valueAsNumber)}
              />
              <input
                type="number"
                aria-labelledby={id}
                min={def.min}
                max={def.max}
                step={def.step}
                value={params[def.key]}
                onChange={(event) => update(event.target.valueAsNumber)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
