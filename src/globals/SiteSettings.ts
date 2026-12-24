import type { GlobalConfig } from 'payload'
import { loggedIn } from '../lib/access'
import { revalidateGlobal } from '../lib/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Contact details and Google',
  admin: { group: false, hideAPIURL: true, components: { elements: { Description: '@/components/admin/PageHead#SettingsHead' } } },
  access: { read: () => true, update: loggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact details',
          fields: [
            { type: 'row', fields: [
              { name: 'phone', type: 'text', defaultValue: '+880 1400 999 666' },
              { name: 'email', type: 'email', defaultValue: 'info@dcastalia.com' },
            ] },
            { name: 'whatsapp', type: 'text', label: 'WhatsApp number', defaultValue: '8801400999666', admin: { description: 'With country code, for example 8801400999666.' } },
            { name: 'address', type: 'text', defaultValue: 'House 91, Road 04, Banani, Dhaka' },
            { type: 'row', fields: [
              { name: 'meetingLabel', type: 'text', label: 'Button at the top right', defaultValue: 'Book a meeting' },
              { name: 'meetingUrl', type: 'text', label: 'Where the button goes', defaultValue: '#contact', admin: { description: 'A Calendly or other link. #contact goes to the form.' } },
            ] },
            {
              name: 'socials',
              label: 'Social links',
              labels: { singular: 'Link', plural: 'Links' },
              type: 'array',
              admin: { initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabels#SocialLabel' } },
              defaultValue: [
                { label: 'LinkedIn', url: 'https://www.linkedin.com/company/dcastalia/' },
                { label: 'Facebook', url: 'https://www.facebook.com/Dcastalia' },
                { label: 'Instagram', url: 'https://www.instagram.com/dcastalia.ltd/' },
                { label: 'Behance', url: 'https://www.behance.net/dcastalia' },
              ],
              fields: [{ type: 'row', fields: [{ name: 'label', label: 'Name', type: 'text', required: true }, { name: 'url', label: 'Link', type: 'text', admin: { description: 'Empty links are hidden.' } }] }],
            },
          ],
        },
        {
          label: 'Google',
          fields: [
            { name: 'metaTitle', label: 'Title in Google', type: 'text', defaultValue: 'Real Estate Websites, CRM & Apps | Dcastalia' },
            { name: 'metaDescription', label: 'Text under the title', type: 'textarea', maxLength: 170, defaultValue: 'Dcastalia is the digital partner for 150+ real estate brands in Bangladesh and abroad: websites, interactive maps, CRM, ERP and apps since 2009.' },
            {
              name: 'canonicalUrl',
              label: 'Main address of the page',
              type: 'text',
              validate: (v: string | null | undefined) => (!v || /^https:\/\/\S+\.\S+$/.test(v) ? true : 'Enter a full address starting with https://'),
              admin: { description: 'Leave empty. Fill it only if the same page also lives at another address that Google should show instead.', placeholder: 'https://' },
            },
          ],
        },
      ],
    },
  ],
}
