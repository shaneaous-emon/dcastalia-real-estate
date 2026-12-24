import type { CollectionConfig } from 'payload'
import { loggedIn } from '../lib/access'

/** Files visitors attach to an enquiry. Only signed-in staff can open them; only the form adds them. */
export const EnquiryFiles: CollectionConfig = {
  slug: 'enquiry-files',
  labels: { singular: 'File', plural: 'Files from enquiries' },
  admin: { group: false, hideAPIURL: true, useAsTitle: 'original' },
  access: { read: loggedIn, create: () => false, update: () => false, delete: loggedIn },
  fields: [{ name: 'original', label: 'File name', type: 'text', admin: { readOnly: true } }],
  upload: { staticDir: 'enquiry-files', crop: false, focalPoint: false },
}
