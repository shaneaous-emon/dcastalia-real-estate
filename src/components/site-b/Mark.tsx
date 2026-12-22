/** Dcastalia mark, exactly as supplied: white for dark grounds, graphite for light ones. */
export function Mark({ tone, height = 36 }: { tone: 'white' | 'graphite'; height?: number }) {
  const c = tone === 'white' ? ['#C7CED1', '#C7CED1', '#FFFFFF'] : ['#171A1C', '#000000', '#454F54']
  return (
    <svg viewBox="120 80 160 240" height={height} width={(height * 2) / 3} aria-hidden="true" focusable="false">
      <path d="M280 166.2L249 144.2V246.055L280 268.398V166.1V166.2Z" fill={c[0]} />
      <path d="M280 268.4L158.4 180.6V80L120 95.2V196L211.1 261.6L120.1 298.1L151.1 320L280 268.4Z" fill={c[1]} />
      <path d="M280 166.2L158.5 80L120 95.1L210.8 159.5L120 195.9V298L151.1 319.9V218.4L280 166.1V166.2Z" fill={c[2]} />
    </svg>
  )
}
