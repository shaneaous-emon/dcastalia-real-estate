import type { CollectionConfig } from 'payload'

// Simple admin accounts. No roles: every signed-in user can manage everything.
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', group: 'Settings', defaultColumns: ['name', 'email'] },
  auth: { tokenExpiration: 60 * 60 * 24 * 7 },
  fields: [{ name: 'name', type: 'text' }],
}
