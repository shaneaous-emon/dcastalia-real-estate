import type { GlobalConfig } from 'payload'
import { loggedIn } from '../lib/access'
import { revalidateGlobal } from '../lib/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Contact & SEO',
  admin: { group: 'Settings' },
  access: { read: () => true, update: loggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { type: 'row', fields: [
              { name: 'phone', type: 'text', defaultValue: '+880 1400 999 666' },
              { name: 'email', type: 'email', defaultValue: 'info@dcastalia.com' },
            ] },
            { name: 'whatsapp', type: 'text', label: 'WhatsApp number (digits only)', defaultValue: '8801400999666' },
            { name: 'address', type: 'text', defaultValue: 'House 91, Road 04, Banani, Dhaka' },
            { name: 'meetingUrl', type: 'text', label: '"Book a meeting" link', defaultValue: '#contact', admin: { description: 'Calendly or similar. Leave #contact to scroll to the form.' } },
            { name: 'notifyEmail', type: 'email', label: 'Send new enquiries to', defaultValue: 'info@dcastalia.com', admin: { description: 'Needs RESEND_API_KEY on the server to send.' } },
            {
              name: 'socials',
              type: 'array',
              defaultValue: [
                { label: 'LinkedIn', url: 'https://www.linkedin.com/company/dcastalia/' },
                { label: 'Facebook', url: 'https://www.facebook.com/Dcastalia' },
                { label: 'Instagram', url: 'https://www.instagram.com/dcastalia.ltd/' },
                { label: 'Behance', url: 'https://www.behance.net/dcastalia' },
              ],
              fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', admin: { description: 'Empty links are hidden.' } }] }],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'metaTitle', type: 'text', defaultValue: 'Real Estate Websites, CRM & Apps | Dcastalia' },
            { name: 'metaDescription', type: 'textarea', maxLength: 170, defaultValue: 'Dcastalia is the digital partner for 150+ real estate brands in Bangladesh and abroad: websites, interactive maps, CRM, ERP and apps since 2009.' },
            { name: 'canonicalUrl', type: 'text', defaultValue: 'https://dcastalia.com/real-estate' },
          ],
        },
      ],
    },
  ],
}
