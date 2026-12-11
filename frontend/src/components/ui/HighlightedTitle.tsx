import { TextReveal, WORD_STAGGER_S } from './TextReveal'

interface HighlightedTitleProps {
  text: string
  /** A part of the text shown in the brand blue, e.g. "always family". */
  highlight?: string
  /** Wait until scrolled into view (true), or play straight away (false, for the top of a page). */
  inView?: boolean
}

/**
 * A big title whose words rise into place one after another (see TextReveal), with the `highlight` part (if it is in
 * the text) in the brand blue. Put it inside a heading: <h1><HighlightedTitle text={title} /></h1>.
 */
export function HighlightedTitle({ text, highlight, inView = true }: HighlightedTitleProps) {
  const at = highlight ? text.indexOf(highlight) : -1
  if (!highlight || at < 0) return <TextReveal text={text} inView={inView} />

  const before = text.slice(0, at).trim()
  const after = text.slice(at + highlight.length).trim()
  // TextReveal starts each word a moment (WORD_STAGGER_S) after the one before; each part carries on from where the
  // last one stopped.
  const wordsIn = (part: string) => (part ? part.split(/\s+/).length : 0)
  const highlightDelay = wordsIn(before) * WORD_STAGGER_S
  const afterDelay = highlightDelay + wordsIn(highlight) * WORD_STAGGER_S

  return (
    <>
      {before && <TextReveal text={before} inView={inView} />}
      {before && ' '}
      <span className="text-primary">
        <TextReveal text={highlight} inView={inView} delay={highlightDelay} />
      </span>
      {after && ' '}
      {after && <TextReveal text={after} inView={inView} delay={afterDelay} />}
    </>
  )
}
