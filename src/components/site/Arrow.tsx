export function Arrow({ size = 9 }: { size?: number }) {
  return (
    <svg className="arrow" width={size} height={size} viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M2 8 8 2M3.2 2H8v4.8" stroke="currentColor" strokeWidth="1.3" fill="none" />
    </svg>
  )
}
