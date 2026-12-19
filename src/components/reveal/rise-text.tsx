import { Fragment } from 'react'

/**
 * Splits a heading into words that rise one after another (motion-spec §3: 700 ms, 60 ms stagger).
 * Lines are separate strings and render with <br />. Screen readers read the text normally; the
 * spans carry no semantics. `start` offsets the stagger index (to chain after other text).
 */
export function RiseText({ lines, start = 0 }: { lines: readonly string[]; start?: number }) {
  let index = start
  return lines.map((line, lineIndex) => (
    <Fragment key={line}>
      {lineIndex > 0 && <br />}
      {line.split(' ').map((word, wordIndex) => {
        const i = index++
        return (
          <Fragment key={`${word}-${wordIndex}`}>
            {wordIndex > 0 && ' '}
            <span className="rise-mask">
              <span className="rise-word" style={{ '--i': i } as React.CSSProperties}>
                {word}
              </span>
            </span>
          </Fragment>
        )
      })}
    </Fragment>
  ))
}
