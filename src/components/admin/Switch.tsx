'use client'
export function Switch({ on, busy, label, onChange }: { on: boolean; busy?: boolean; label: string; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="dre-toggle" disabled={busy} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}
