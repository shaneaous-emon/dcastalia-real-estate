// Dcastalia mark. Colours follow `currentColor` so it works on dark and light headers.
export function BrandMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="7 5 22 26" aria-hidden="true" focusable="false">
      <path d="M22.4 12.96 25.19 14.95v9.21L22.4 22.14z" fill="currentColor" opacity=".55" />
      <path d="M25.2 24.15 14.25 16.25V7.2l-3.45 1.36v9.08l8.19 5.9-8.19 3.28 2.79 1.98z" fill="currentColor" opacity=".55" />
      <path d="m25.2 14.94-10.94-7.74-3.46 1.35 8.17 5.8-8.17 3.28v9.19l2.79 1.97v-9.14z" fill="currentColor" />
    </svg>
  )
}
