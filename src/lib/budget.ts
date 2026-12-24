export type Currency = 'BDT' | 'USD'
export type BudgetKind = 'range' | 'fixed'

/** Amounts on the bar. Both lists can be changed in the admin (Contact form). */
export const BUDGET_BDT = ['50,000', '75,000', '1,00,000', '1,50,000', '2,00,000', '2,50,000', '3,00,000', '3,50,000', '4,00,000', '5,00,000', '6,00,000', '8,00,000', '10,00,000', '12,00,000', '15,00,000', '20,00,000', '25,00,000', '30,00,000', '40,00,000', '50,00,000'].join('\n')
export const BUDGET_USD = ['500', '750', '1,000', '1,500', '2,000', '2,500', '3,000', '4,000', '5,000', '6,000', '8,000', '10,000', '12,000', '15,000', '20,000', '25,000', '30,000', '40,000', '50,000'].join('\n')

export const amounts = (text?: string | null): number[] =>
  [...new Set((text || '').split('\n').map((x) => Number(x.replace(/[^\d]/g, ''))).filter((n) => n > 0))].sort((a, b) => a - b)

/** 150000 -> 1.5 lakh for taka, 1,500 for dollars. */
function split(n: number, currency: Currency): [string, string] {
  const tidy = (x: number) => String(Math.round(x * 100) / 100)
  if (currency === 'USD') return [n.toLocaleString('en-US'), '']
  if (n >= 1e7) return [tidy(n / 1e7), 'crore']
  if (n >= 1e5) return [tidy(n / 1e5), 'lakh']
  return [n.toLocaleString('en-US'), '']
}

export const amountText = (n: number, currency: Currency) => split(n, currency).filter(Boolean).join(' ')

/** "BDT 1 to 1.5 lakh", "USD 2,000", "BDT 30 to 50 lakh or more". `top` is the end of the bar. */
export function budgetText(currency: Currency, min: number, max: number, top: number) {
  const more = max >= top ? ' or more' : ''
  if (min === max) return `${currency} ${amountText(max, currency)}${more}`
  const [a, unitA] = split(min, currency)
  const [b, unitB] = split(max, currency)
  return `${currency} ${unitA === unitB ? a : amountText(min, currency)} to ${[b, unitB].filter(Boolean).join(' ')}${more}`
}

export type FormOptions = {
  needs: string[]
  emailRequired: boolean
  message: boolean
  files: boolean
  budget: { label: string; steps: Record<Currency, number[]> } | null
}

type FormContent = {
  formNeeds?: string | null; emailRequired?: boolean | null; showMessage?: boolean | null; showFiles?: boolean | null
  showBudget?: boolean | null; budgetLabel?: string | null; budgetBdt?: string | null; budgetUsd?: string | null
}

export function formOptions(c: FormContent): FormOptions {
  const steps = { BDT: amounts(c.budgetBdt), USD: amounts(c.budgetUsd) }
  return {
    needs: (c.formNeeds || '').split('\n').map((x) => x.trim()).filter(Boolean),
    emailRequired: c.emailRequired !== false,
    message: c.showMessage !== false,
    files: c.showFiles !== false,
    budget: c.showBudget !== false && steps.BDT.length > 2 && steps.USD.length > 2 ? { label: c.budgetLabel?.trim() || 'Your budget', steps } : null,
  }
}

/** Reads the bar's values from a sent form. Anything that is not on the bar is ignored. */
export function budgetFrom(get: (k: string) => string, o: FormOptions): string {
  const currency = get('budgetCurrency') as Currency
  const steps = o.budget && (currency === 'BDT' || currency === 'USD') ? o.budget.steps[currency] : null
  const [min, max] = [Number(get('budgetMin')), Number(get('budgetMax'))]
  if (!steps || !steps.includes(min) || !steps.includes(max) || min > max) return ''
  return budgetText(currency, min, max, steps[steps.length - 1])
}
