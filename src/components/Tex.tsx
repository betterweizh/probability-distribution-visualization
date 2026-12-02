import katex from 'katex';
import { Fragment, memo, useMemo } from 'react';
import { useI18n } from '../i18n';

interface TexProps {
  children: string;
  /** Display (centred, larger) rather than inline mathematics. */
  block?: boolean;
}

/** Renders a LaTeX string with KaTeX, translating any words it contains. */
export const Tex = memo(function Tex({ children, block = false }: TexProps) {
  const { tex } = useI18n();
  const html = useMemo(
    () => katex.renderToString(tex(children), { displayMode: block, throwOnError: false }),
    [children, block, tex],
  );
  return block ? (
    <div className="tex-block" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span dangerouslySetInnerHTML={{ __html: html }} />
  );
});

/** Renders prose that contains inline LaTeX between dollar signs. */
export const RichText = memo(function RichText({ children }: { children: string }) {
  const parts = children.split('$');
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? <Tex key={index}>{part}</Tex> : <Fragment key={index}>{part}</Fragment>,
      )}
    </>
  );
});
