import type { GlobalConfig } from 'payload'
import { loggedIn } from '../lib/access'
import { SERVICES_DEFAULT, WORK_SUBTITLE } from '../lib/servicesContent'
import { amounts, BUDGET_BDT, BUDGET_USD } from '../lib/budget'
import { FORM_NEEDS } from '../lib/sections'
import { revalidateGlobal } from '../lib/revalidate'

const show = (name: string, section: string) => ({
  name,
  label: `Show ${section} on the page`,
  type: 'checkbox' as const,
  defaultValue: true,
})

const menuName = (name: string, defaultValue: string) => ({
  name,
  label: 'Name in the top menu',
  type: 'text' as const,
  defaultValue,
  admin: { description: 'Leave empty to take it out of the menu.' },
})

const bar = (name: string, label: string, defaultValue: string) => ({
  name,
  label,
  type: 'textarea' as const,
  defaultValue,
  validate: (v: string | null | undefined) => (amounts(v).length > 2 ? true : 'Add at least three amounts, one per line'),
  admin: { rows: 8, description: 'One amount per line. The last one also means "or more".', condition: (d: { showBudget?: boolean }) => d?.showBudget !== false },
})

const heading = (name: string, label: string, defaultValue: string) => ({
  name,
  label,
  type: 'textarea' as const,
  defaultValue,
  admin: { description: 'Press Enter where the second, grey line should start.', rows: 2 },
})

export const PageContent: GlobalConfig = {
  slug: 'page-content',
  label: 'Page content',
  admin: {
    group: false,
    hideAPIURL: true,
    components: { elements: { Description: '@/components/admin/PageHead#ContentHead' } },
  },
  access: { read: () => true, update: loggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top of page',
          fields: [
            heading('heroTitle', 'Headline', 'Digital flagship partner for\niconic real estate brands.'),
            { name: 'heroSubtitle', label: 'Line under the headline', type: 'textarea', defaultValue: 'Websites, sales journeys and digital services for property brands since 2009.' },
            {
              name: 'heroPixelLabels',
              label: 'Names under the moving picture',
              type: 'textarea',
              defaultValue: 'Project\nWebsite\nSales software\nApp',
              admin: { description: 'Four short names, one per line, in this order: the towers, the website, the sales software, the app.', rows: 4 },
            },
            {
              name: 'stats',
              label: 'Counters',
              labels: { singular: 'Counter', plural: 'Counters' },
              type: 'array',
              maxRows: 4,
              admin: { description: 'Numbers count up when the page loads.', initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabels#CounterLabel' } },
              defaultValue: [
                { value: 17, suffix: '+', label: 'Years in real estate', note: 'Working with developers since 2009' },
                { value: 150, suffix: '+', label: 'Property brands', note: 'From boutique builders to national groups' },
                { value: 250, suffix: '+', label: 'Projects delivered', note: 'Websites, portals, CRM and apps' },
              ],
              fields: [
                { type: 'row', fields: [
                  { name: 'value', label: 'Number', type: 'number', required: true },
                  { name: 'suffix', label: 'Sign after it', type: 'text', defaultValue: '+' },
                ] },
                { name: 'label', label: 'Title', type: 'text', required: true },
                { name: 'note', label: 'Small line', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Logo strip',
          fields: [
            show('showMarquee', 'the logo strip'),
            { name: 'marqueeTitle', label: 'Line above the logos', type: 'text', defaultValue: 'Trusted by 150+ real estate brands' },
            {
              name: 'marqueeSpeed',
              label: 'Speed (seconds for one round)',
              type: 'number',
              defaultValue: 40,
              min: 15,
              max: 90,
              admin: { description: 'A smaller number moves faster. 40 is the usual speed.' },
            },
          ],
        },
        {
          label: 'Selected work',
          fields: [
            show('showWork', 'this section'),
            heading('workTitle', 'Heading', 'Digital flagships\nbuilt for real estate.'),
            { name: 'workSubtitle', label: 'Line beside the heading', type: 'textarea', defaultValue: WORK_SUBTITLE },
            menuName('workMenu', 'Work'),
            {
              type: 'row',
              fields: [
                {
                  name: 'worksDesktopInitial',
                  label: 'Projects shown first on computers',
                  type: 'number',
                  defaultValue: 20,
                  min: 2,
                  max: 48,
                  admin: { description: 'Four fit in a row, so 16, 20 or 24 look best. The rest open with the button.' },
                },
                {
                  name: 'worksMobileInitial',
                  label: 'Projects shown first on phones',
                  type: 'number',
                  defaultValue: 20,
                  min: 1,
                  max: 48,
                  admin: { description: 'Two fit in a row, so use an even number.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'worksMobileLayout',
                  label: 'Look on phones',
                  type: 'select',
                  defaultValue: 'stack',
                  admin: { isClearable: false },
                  options: [
                    { label: 'Grid, two in a row', value: 'stack' },
                    { label: 'One row to swipe sideways', value: 'slider' },
                  ],
                },
                {
                  name: 'worksMoreLabel',
                  label: 'Button for the rest',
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
            show('showServices', 'this section'),
            heading('servicesTitle', 'Heading', SERVICES_DEFAULT.title),
            { name: 'servicesSubtitle', label: 'Line beside the heading', type: 'textarea', defaultValue: SERVICES_DEFAULT.subtitle },
            menuName('servicesMenu', 'Services'),
            {
              name: 'serviceGroups',
              label: 'Service groups',
              labels: { singular: 'Group', plural: 'Groups' },
              type: 'array',
              maxRows: 4,
              admin: { description: 'Three groups look best, each with three or four short items.', initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabels#GroupLabel' } },
              defaultValue: SERVICES_DEFAULT.groups,
              fields: [
                { name: 'title', label: 'Group name', type: 'text', required: true },
                { name: 'items', label: 'Items', labels: { singular: 'Item', plural: 'Items' }, type: 'array', admin: { components: { RowLabel: '@/components/admin/RowLabels#ItemLabel' } }, fields: [{ name: 'text', label: 'Item', type: 'text', required: true }] },
              ],
            },
          ],
        },
        {
          label: 'Clients',
          fields: [
            show('showClients', 'this section'),
            heading('clientsTitle', 'Heading', '150+ real estate brands\n& counting.'),
            { name: 'clientsSubtitle', label: 'Line beside the heading', type: 'text', defaultValue: 'Tap a brand to visit its live site or read the case study.' },
            menuName('clientsMenu', 'Clients'),
            {
              type: 'row',
              fields: [
                { name: 'clientsInitial', type: 'number', label: 'Clients shown first on computers', defaultValue: 16, min: 4, max: 100 },
                { name: 'clientsMobileInitial', type: 'number', label: 'Clients shown first on phones', defaultValue: 10, min: 4, max: 50 },
              ],
            },
            { name: 'clientsMoreLabel', label: 'Button for the rest', type: 'text', defaultValue: 'Show all 150+ brands' },
          ],
        },
        {
          label: 'Reviews',
          fields: [
            show('showReviews', 'this section'),
            heading('reviewsTitle', 'Heading', 'Rated 4.9 by the\nbrands we build for.'),
            {
              name: 'ratings',
              label: 'Ratings and awards',
              labels: { singular: 'Rating or award', plural: 'Ratings and awards' },
              type: 'array',
              maxRows: 4,
              admin: { initCollapsed: true, components: { RowLabel: '@/components/admin/RowLabels#RatingLabel' } },
              defaultValue: [
                { value: '4.9', title: 'Clutch', note: 'Verified client reviews', showStars: true },
                { value: '4.9', title: 'Google', note: 'Client rating', showStars: true },
                { value: '', title: 'TechBehemoths Award', note: 'Winner 2021 to 2025', showStars: false },
                { value: '', title: 'The Manifest', note: 'Most reviewed, 2024 & 2025', showStars: false },
              ],
              fields: [
                { type: 'row', fields: [
                  { name: 'title', label: 'Name', type: 'text', required: true },
                  { name: 'value', label: 'Score', type: 'text', admin: { description: 'For example 4.9. Leave empty for an award.' } },
                ] },
                { name: 'note', label: 'Small line', type: 'text' },
                { name: 'showStars', label: 'Show stars', type: 'checkbox', defaultValue: false },
              ],
            },
            { type: 'row', fields: [
              { name: 'reviewsLinkLabel', label: 'Link text', type: 'text', defaultValue: 'Read all reviews on Clutch' },
              { name: 'reviewsLinkUrl', label: 'Link', type: 'text', defaultValue: 'https://clutch.co/profile/dcastalia-limited', admin: { description: 'Hidden when empty.' } },
            ] },
          ],
        },
        {
          label: 'Contact form',
          fields: [
            heading('contactTitle', 'Heading', 'Shape the right\ndigital experience.'),
            menuName('contactMenu', 'Contact'),
            {
              name: 'formNeeds',
              label: 'Choices under "What do you need?"',
              type: 'textarea',
              defaultValue: FORM_NEEDS,
              admin: { description: 'One choice per line.', rows: 9 },
            },
            { name: 'emailRequired', label: 'Visitors must give an email address', type: 'checkbox', defaultValue: true, admin: { description: 'Without it you can only answer by phone or WhatsApp.' } },
            { type: 'row', fields: [
              { name: 'showMessage', label: 'Show the message box', type: 'checkbox', defaultValue: true },
              { name: 'showFiles', label: 'Let visitors attach files', type: 'checkbox', defaultValue: true },
            ] },
            { name: 'showBudget', label: 'Ask for a budget', type: 'checkbox', defaultValue: true },
            { name: 'budgetLabel', label: 'Words above the budget bar', type: 'text', defaultValue: 'Your budget', admin: { condition: (d: { showBudget?: boolean }) => d?.showBudget !== false } },
            { type: 'row', fields: [bar('budgetBdt', 'Amounts on the bar in taka', BUDGET_BDT), bar('budgetUsd', 'Amounts on the bar in dollars', BUDGET_USD)] },
            { name: 'formButton', label: 'Button', type: 'text', defaultValue: 'Send enquiry' },
            { name: 'formSuccess', label: 'Message after sending', type: 'text', defaultValue: 'Thanks. We will call you within one working day.' },
          ],
        },
      ],
    },
  ],
}
