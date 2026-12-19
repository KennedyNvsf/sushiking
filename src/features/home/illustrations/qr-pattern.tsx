/**
 * The placeholder QR pattern on the table tent (Figma 58:86): a 13 × 13 grid, decorative only
 * (it encodes nothing). Cells per row, from the Figma layer positions.
 */
const ROWS: readonly (readonly number[])[] = [
  [0, 1, 2, 4, 10, 11, 12],
  [0, 1, 2, 3, 4, 7, 8, 10, 11, 12],
  [0, 1, 2, 5, 7, 10, 11, 12],
  [1, 2, 5, 8, 9, 12],
  [5, 9, 11],
  [1, 3, 4, 11, 12],
  [0, 5, 10],
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 1, 3, 6, 9, 11, 12],
  [2, 3, 7, 8, 9, 10, 12],
  [0, 1, 2, 8, 9],
  [0, 1, 2, 9],
  [0, 1, 2, 3, 10, 12],
]

export function QrPattern({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 13 13" aria-hidden="true" className={className} shapeRendering="crispEdges">
      {ROWS.flatMap((cells, y) =>
        cells.map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />
        )),
      )}
    </svg>
  )
}
