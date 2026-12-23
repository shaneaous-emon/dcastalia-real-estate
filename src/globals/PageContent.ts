import type { GlobalConfig } from 'payload'
import { loggedIn } from '../lib/access'
import { SERVICES_DEFAULT, WORK_SUBTITLE } from '../lib/servicesContent'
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
              name: 'heroPixelLabels',
              label: 'Picture labels',
              type: 'textarea',
              defaultValue: 'Project\nWebsite\nSales software\nApp',
              admin: { description: 'Names of the four pictures the pixels form, one per line and in this order: the towers, the website, the sales software, the app. Keep them short.', rows: 4 },
            },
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
            { name: 'workSubtitle', type: 'textarea', defaultValue: WORK_SUBTITLE },
            {
              type: 'row',
              fields: [
                {
                  name: 'worksDesktopInitial',
                  label: 'Projects shown initially (Desktop)',
                  type: 'number',
                  defaultValue: 20,
                  min: 2,
                  max: 48,
                  admin: { description: 'How many projects appear before "Load more" on desktop (4 in a row, so 16, 20 or 24 fill the grid).' },
                },
                {
                  name: 'worksMobileInitial',
                  label: 'Projects shown initially (Mobile)',
                  type: 'number',
                  defaultValue: 20,
                  min: 1,
                  max: 48,
                  admin: { description: 'How many projects appear initially on mobile (2 in a row, so an even number).' },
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
                    { label: 'Two-column grid (like desktop)', value: 'stack' },
                    { label: 'Horizontal drag-to-scroll slider', value: 'slider' },
                  ],
                  admin: { description: 'How the projects show on phones: a compact grid, or one row you swipe sideways.' },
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
            heading('servicesTitle', 'Heading', SERVICES_DEFAULT.title),
            { name: 'servicesSubtitle', type: 'textarea', defaultValue: SERVICES_DEFAULT.subtitle },
            {
              name: 'serviceGroups',
              type: 'array',
              maxRows: 4,
              admin: { description: 'Keep it short: a group name and three or four items of a few words each.' },
              defaultValue: SERVICES_DEFAULT.groups,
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
