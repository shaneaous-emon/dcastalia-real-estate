import type { Access } from 'payload'

export const loggedIn: Access = ({ req }) => Boolean(req.user)
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { published: { equals: true } }
}
