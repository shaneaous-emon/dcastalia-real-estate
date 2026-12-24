import type { ServerProps } from 'payload'
import { SideNavLinks } from './SideNavLinks'

/** The admin menu: the page's own sections from top to bottom, then settings. */
export async function SideNav({ payload, user }: ServerProps) {
  if (!user) return null
  const fresh = await payload.count({ collection: 'leads', where: { status: { equals: 'new' } } })
  return <SideNavLinks fresh={fresh.totalDocs} />
}
