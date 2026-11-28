import type { GlobalConfig } from 'payload'
import { loggedIn } from '../lib/access'
import { revalidateGlobal } from '../lib/revalidate'

const heading = (name: string, label: string, defaultValue: string) => ({
  name,
  label,
  type: 'textarea' as const,
  defaultValue,
  admin: { description: 'Press Enter where the line should break on desktop.', rows: 2 },
})

export const PageContent: GlobalConfig = {
  slug: 'page-content',
  label: 'Page content',
  admin: { group: 'Content', description: 'Headings and copy for every section of the landing page.' },
  access: { read: () => true, update: loggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            heading('heroTitle', 'Headline', 'Digital flagship partner for\niconic real estate brands.'),
            { name: 'heroSubtitle', type: 'textarea', defaultValue: 'Websites, sales journeys and digital services for property brands since 2009.' },
            {
              name: 'stats',
              label: 'Counters',
              type: 'array',
              maxRows: 4,
              admin: { description: 'Numbers count up when the page loads.' },
              defaultValue: [
                { value: 17, suffix: '+', label: 'Years in real estate', note: 'Working with developers since 2009' },
                { value: 150, suffix: '+', label: 'Property brands', note: 'From boutique builders to national groups' },
                { value: 250, suffix: '+', label: 'Projects delivered', note: 'Websites, portals, CRM and apps' },
              ],
              fields: [
                { type: 'row', fields: [
                  { name: 'value', type: 'number', required: true },
                  { name: 'suffix', type: 'text', defaultValue: '+' },
                ] },
                { name: 'label', type: 'text', required: true },
                { name: 'note', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Logo marquee',
          fields: [
            { name: 'marqueeTitle', type: 'text', defaultValue: 'Trusted by 150+ real estate brands' },
            {
              name: 'marqueeSpeed',
              label: 'Scroll speed (seconds per loop)',
              type: 'number',
              defaultValue: 40,
              min: 15,
              max: 90,
              admin: { description: 'Lower is faster. Default is 40s on desktop (30s on mobile).' },
            },
            { name: 'marqueeNote', type: 'ui', admin: { components: { Field: '@/components/admin/Hint#MarqueeHint' } } },
          ],
        },
        {
          label: 'Selected work',
          fields: [
            heading('workTitle', 'Heading', 'Digital flagships\nbuilt for real estate.'),
            { name: 'workSubtitle', type: 'textarea', defaultValue: 'A look at recent engagements spanning luxury residential websites, interactive maps, and integrated buyer platforms.' },
            {
              type: 'row',
              fields: [
                {
                  name: 'worksDesktopInitial',
                  label: 'Projects shown initially (Desktop)',
                  type: 'number',
                  defaultValue: 6,
                  min: 2,
                  max: 24,
                  admin: { description: 'How many projects appear before "Load more" on desktop (e.g. 6 or 8).' },
                },
                {
                  name: 'worksMobileInitial',
                  label: 'Projects shown initially (Mobile)',
                  type: 'number',
                  defaultValue: 4,
                  min: 1,
                  max: 24,
                  admin: { description: 'How many projects appear initially on mobile in stacked mode (e.g. 4).' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'worksMobileLayout',
                  label: 'Mobile layout mode',
                  type: 'select',
                  defaultValue: 'stack',
                  options: [
                    { label: 'Stacked list with "Load more" (like desktop)', value: 'stack' },
                    { label: 'Horizontal drag-to-scroll slider', value: 'slider' },
                  ],
                  admin: { description: 'Switch between vertical stack with Load more or horizontal drag-to-scroll on mobile.' },
                },
                {
                  name: 'worksMoreLabel',
                  label: '"Load more" button text',
                  type: 'text',
                  defaultValue: 'Show more projects',
                },
              ],
            },
          ],
        },
        {
          label: 'Services',
          fields: [
            heading('servicesTitle', 'Heading', 'One partner,\nbrand to software.'),
            { name: 'servicesSubtitle', type: 'textarea', defaultValue: 'We help real estate developers showcase their projects, connect with buyers and landowners, and manage sales and customer service.' },
            {
              name: 'serviceGroups',
              type: 'array',
              maxRows: 4,
              defaultValue: [
                { title: 'Brand & design', items: [{ text: 'Brand identity' }, { text: 'UI/UX design' }, { text: 'Content & copywriting' }, { text: 'Motion & visuals' }] },
                { title: 'Websites', items: [{ text: 'Corporate websites' }, { text: 'Project & campaign pages' }, { text: 'Interactive maps & virtual tours' }, { text: 'CMS for listings & content' }] },
                { title: 'Software & apps', items: [{ text: 'CRM & sales pipeline' }, { text: 'ERP systems' }, { text: 'Customer & landowner portals' }, { text: 'iOS & Android apps' }] },
              ],
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'items', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
              ],
            },
          ],
        },
        {
          label: 'Client wall',
          fields: [
            heading('clientsTitle', 'Heading', '150+ real estate brands\n& counting.'),
            { name: 'clientsSubtitle', type: 'text', defaultValue: 'Tap a brand to visit its live site or read the case study.' },
            {
              type: 'row',
              fields: [
                { name: 'clientsInitial', type: 'number', label: 'Cards shown initially (Desktop)', defaultValue: 16, min: 4, max: 100 },
                { name: 'clientsMobileInitial', type: 'number', label: 'Cards shown initially (Mobile)', defaultValue: 10, min: 4, max: 50 },
              ],
            },
            { name: 'clientsMoreLabel', type: 'text', defaultValue: 'Show all 150+ brands' },
          ],
        },
        {
          label: 'Reviews',
          fields: [
            heading('reviewsTitle', 'Heading', 'Rated 4.9 by the\nbrands we build for.'),
            {
              name: 'ratings',
              label: 'Ratings & awards',
              type: 'array',
              maxRows: 4,
              defaultValue: [
                { value: '4.9', title: 'Clutch', note: 'Verified client reviews', showStars: true },
                { value: '4.9', title: 'Google', note: 'Client rating', showStars: true },
                { value: '', title: 'TechBehemoths Award', note: 'Winner 2021 to 2025', showStars: false },
                { value: '', title: 'The Manifest', note: 'Most reviewed, 2024 & 2025', showStars: false },
              ],
              fields: [
                { type: 'row', fields: [
                  { name: 'value', type: 'text', admin: { description: 'e.g. 4.9 (leave empty for awards)' } },
                  { name: 'title', type: 'text', required: true },
                ] },
                { name: 'note', type: 'text' },
                { name: 'showStars', type: 'checkbox', defaultValue: false },
              ],
            },
            { type: 'row', fields: [
              { name: 'reviewsLinkLabel', type: 'text', defaultValue: 'Read all reviews on Clutch' },
              { name: 'reviewsLinkUrl', type: 'text', defaultValue: 'https://clutch.co/profile/dcastalia-limited', admin: { description: 'Your Clutch profile link. Hidden when empty.' } },
            ] },
          ],
        },
        {
          label: 'Contact',
          fields: [
            heading('contactTitle', 'Heading', 'Shape the right\ndigital experience.'),
            { name: 'formButton', type: 'text', defaultValue: 'Send enquiry' },
            { name: 'formSuccess', type: 'text', defaultValue: 'Thanks. We will call you within one working day.' },
          ],
        },
      ],
    },
  ],
}
