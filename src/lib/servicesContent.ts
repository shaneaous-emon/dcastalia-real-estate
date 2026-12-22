/**
 * Default copy for the Services section. Written around the problems real estate developers
 * bring to Dcastalia, not a generic agency service list. Editable in admin → Page content → Services.
 */
export const SERVICES_DEFAULT = {
  title: 'From first render\nto final handover.',
  subtitle: 'Three problems every developer brings us, and what we design and build to solve each one.',
  groups: [
    {
      title: 'Launch projects that sell',
      problem: 'A new project has to look credible before anything is built.',
      items: [
        { text: 'Brand identity for new developments' },
        { text: 'Project and campaign landing pages' },
        { text: 'Motion, renders and launch visuals' },
        { text: 'Copy buyers can take in at a glance' },
      ],
    },
    {
      title: 'Turn visitors into site visits',
      problem: 'Buyers compare developers online long before they call.',
      items: [
        { text: 'Corporate website for ongoing, upcoming and completed projects' },
        { text: 'Interactive maps, floor plans and virtual tours' },
        { text: 'Enquiry and call-back capture on every project' },
        { text: 'CMS your team updates without a developer' },
      ],
    },
    {
      title: 'Run sales and handover',
      problem: 'Enquiries, bookings and payments get lost across spreadsheets.',
      items: [
        { text: 'CRM and sales pipeline, from enquiry to booking' },
        { text: 'ERP for real estate operations' },
        { text: 'Customer and landowner portals' },
        { text: 'iOS and Android apps for buyers and sales teams' },
      ],
    },
  ],
}

/** The generic copy this replaces. Used to recognise untouched content before updating it. */
export const SERVICES_OLD_TITLES = ['Brand & design', 'Websites', 'Software & apps']
