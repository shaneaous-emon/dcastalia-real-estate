import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

/** One enquiry by its secret address. Phone and email are left out: the page is only a reference. */
export const enquiryByToken = cache(async (token: string) => {
  if (!/^[\w-]{12,40}$/.test(token)) return null
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'leads', where: { token: { equals: token } }, limit: 1, depth: 0, overrideAccess: true })
  if (!docs[0]) return null
  const { id, name, company, message, budget, details, files, createdAt } = docs[0]
  return { id, name, company, message, budget, details, files, createdAt, phone: '' }
})
