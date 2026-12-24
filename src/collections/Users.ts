import type { CollectionConfig } from 'payload'

// Simple admin accounts. No roles: every signed-in user can manage everything.
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Login', plural: 'Team logins' },
  admin: { useAsTitle: 'email', group: false, hideAPIURL: true, defaultColumns: ['email', 'name', 'updatedAt'], components: { Description: '@/components/admin/PageHead#UsersHead' } },
  auth: { tokenExpiration: 60 * 60 * 24 * 7 },
  fields: [{ name: 'name', type: 'text' }],
}
