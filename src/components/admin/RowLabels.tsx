'use client'
import { useRowLabel } from '@payloadcms/ui'

function Label({ text, fallback }: { text?: string | null; fallback: string }) {
  return <span className="dre-row-label">{text?.trim() || fallback}</span>
}
const nth = (n?: number) => (n ?? 0) + 1

export function CounterLabel() {
  const { data, rowNumber } = useRowLabel<{ value?: number; suffix?: string; label?: string }>()
  return <Label text={data?.label ? `${data.value ?? ''}${data.suffix ?? ''} ${data.label}` : ''} fallback={`Counter ${nth(rowNumber)}`} />
}
export function GroupLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string }>()
  return <Label text={data?.title} fallback={`Group ${nth(rowNumber)}`} />
}
export function ItemLabel() {
  const { data, rowNumber } = useRowLabel<{ text?: string }>()
  return <Label text={data?.text} fallback={`Item ${nth(rowNumber)}`} />
}
export function RatingLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string; value?: string }>()
  return <Label text={[data?.title, data?.value].filter(Boolean).join(' ')} fallback={`Rating ${nth(rowNumber)}`} />
}
export function SocialLabel() {
  const { data, rowNumber } = useRowLabel<{ label?: string }>()
  return <Label text={data?.label} fallback={`Link ${nth(rowNumber)}`} />
}
