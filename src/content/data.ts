/**
 * Starter content for the landing page: clients, selected work and testimonials.
 * Used by scripts/seed.ts (empty database) and by the v1.1 content update (existing database).
 *
 * Rules kept here:
 * - A link is only listed when it was checked: the live site loads and is the client's own,
 *   or the case study exists on dcastalia.com / Dcastalia's Behance.
 * - A client with no verified logo has no `file`; the page then shows the name in text.
 */

export type SeedClient = {
  name: string
  /** Logo file in seed/logos (without .png). Leave out when there is no verified logo. */
  file?: string
  /** The logo is white/light and needs the dark tile. */
  logoOnDark?: boolean
  inMarquee?: boolean
  archived?: boolean
  liveUrl?: string
  caseStudyUrl?: string
  behanceUrl?: string
}

const cs = (slug: string) => `https://dcastalia.com/case-studies/${slug}`

// Order = order on the page.
export const BASE_CLIENTS: SeedClient[] = [
  { name: 'Rupayan Housing Estate', file: 'rupayan-housing-estate', inMarquee: true, liveUrl: 'https://rupayanhousingestateltd.com/', caseStudyUrl: cs('rupayan-housing-estate-limited'), behanceUrl: 'https://www.behance.net/gallery/227360133/Rupayan-Real-Estate-Website-UXUI-Design' },
  { name: 'JCX Developments', file: 'jcx-developments', inMarquee: true, liveUrl: 'https://jcxbd.com/', caseStudyUrl: cs('jcx-development-limited') },
  { name: 'Shanta Holdings', file: 'shanta-holdings', inMarquee: true, liveUrl: 'https://shantaholdings.com/', caseStudyUrl: cs('shanta-holdings-website') },
  { name: 'Sanmar Properties', file: 'sanmar-properties', inMarquee: true, liveUrl: 'https://mysanmar.com/', caseStudyUrl: cs('sanmar-properties-website') },
  { name: 'InnStar Limited', file: 'innstar-limited', inMarquee: true, liveUrl: 'https://www.innstarbd.com/', caseStudyUrl: cs('innstar-limited'), behanceUrl: 'https://www.behance.net/gallery/256405195/Grand-Real-Estate-Luxury-Living-Space-InnStar' },
  { name: 'Concord', file: 'concord', inMarquee: true, liveUrl: 'https://concordrealestatebd.com/', caseStudyUrl: cs('concord-real-estate') },
  { name: 'Sheltech', file: 'sheltech', inMarquee: true, liveUrl: 'https://www.sheltech-bd.com/', caseStudyUrl: cs('sheltech-limited') },
  { name: 'Edison Real Estate', file: 'edison-real-estate', inMarquee: true, liveUrl: 'https://edisonrealestatebd.com/', caseStudyUrl: cs('edison-real-estate-website') },
  { name: 'Assurance Developments', file: 'assurance-developments', inMarquee: true, liveUrl: 'https://www.assurance.com.bd/', caseStudyUrl: cs('assurance-developments') },
  { name: 'bti', file: 'bti', inMarquee: true, archived: true, caseStudyUrl: cs('bti-lead-management-portal') },
  { name: 'Anwar Landmark', file: 'anwar-landmark', inMarquee: true, liveUrl: 'https://anwarlandmark.com/' },
  { name: 'Ventura Properties', file: 'ventura-properties', inMarquee: true, liveUrl: 'https://www.venturabd.com/', caseStudyUrl: cs('ventura-properties') },
  { name: 'Infinity Holdings', file: 'infinity-holdings', inMarquee: true, liveUrl: 'https://infinityholdingsbd.com/' },
  { name: 'Credence Housing', file: 'credence-housing', inMarquee: true, liveUrl: 'https://www.credencehousingltd.com/', caseStudyUrl: cs('credence-housing-limited') },
  { name: 'Eastern Housing', file: 'eastern-housing', inMarquee: true, liveUrl: 'https://easternhousing.com/', caseStudyUrl: cs('eastern-housing-limited') },
  { name: 'Rancon Real Estate', file: 'rancon-real-estate', inMarquee: true, liveUrl: 'https://rrelbd.com/', caseStudyUrl: cs('rancon-real-estate-website') },
  { name: 'Tropical Homes', file: 'tropical-homes', inMarquee: true, liveUrl: 'https://www.tropicalhomesltd.com/', caseStudyUrl: cs('tropical-homes') },
  { name: 'Mir Real Estate', file: 'mir-real-estate', inMarquee: true, liveUrl: 'https://www.mirrealestate.com/', caseStudyUrl: cs('mir-real-estate-limited') },
  { name: 'JAMS Group', file: 'jams-group', inMarquee: true, liveUrl: 'https://jamsgroup.org/', caseStudyUrl: cs('jams-group-website') },
  { name: 'Signature11', file: 'signature11', liveUrl: 'https://signature11.com/' },
  { name: 'Rupayan City', file: 'rupayan-city', liveUrl: 'https://rupayancity.com/' },
  { name: 'Amin Mohammad Foundation', file: 'amin-mohammad-foundation', liveUrl: 'https://www.amflbd.com/', caseStudyUrl: cs('amin-mohammad-foundation') },
  { name: 'ANZ Properties', file: 'anz-properties', liveUrl: 'https://www.anzproperties.com/', caseStudyUrl: cs('anz-properties') },
  { name: 'Bhaiya Housing', file: 'bhaiya-housing', liveUrl: 'https://bhaiyahousing.com/' },
  { name: 'Swadesh Properties', file: 'swadesh-properties', liveUrl: 'https://www.swadeshproperties.com/', caseStudyUrl: cs('swadesh-properties') },
  { name: 'Unimass Property Solutions', file: 'unimass-property-solutions', liveUrl: 'https://ups-bd.com/' },
  { name: 'Asian Town Development', file: 'asian-town-development', liveUrl: 'https://asiantown.com.bd/' },
  { name: 'Akter Properties', file: 'akter-properties', liveUrl: 'https://akterproperties.com/', caseStudyUrl: cs('akter-properties') },
  { name: 'Nandan Kanon', file: 'nandan-kanon', liveUrl: 'https://www.nandankanon.com/' },
  { name: 'GLG Properties', file: 'glg-properties', liveUrl: 'https://glgassets.com/' },
  { name: 'Lanco Developments', file: 'lanco-developments', archived: true },
  { name: 'Besthome Properties', file: 'besthome-properties', liveUrl: 'https://www.besthomepropertiesltd.com/', behanceUrl: 'https://www.behance.net/gallery/245593465/Luxury-Real-Estate-UI-Best-Home-Properties' },
  { name: 'Basic Builders', file: 'basic-builders', liveUrl: 'https://basicbuildersltd.com/' },
  { name: 'AWR Real Estate', file: 'awr-real-estate', liveUrl: 'https://awr-developments.com.bd/' },
  { name: 'Green Land Development', file: 'green-land-development', liveUrl: 'https://greenlanddevelopment.com.bd/', behanceUrl: 'https://www.behance.net/gallery/246685443/Premium-Real-Estate-UIUX-Green-Land-Development' },
]

/**
 * Added in v1.1 from the "All Clients list" sheet and dcastalia.com case studies.
 * Group 1: logo and at least one verified link. Group 2: a verified link, no logo yet.
 * Group 3: confirmed clients with no verified logo or link yet (shown by name only).
 */
export const NEW_CLIENTS: SeedClient[] = [
  // 1. Logo + link
  { name: 'ACE Developers', file: 'ace-developers', inMarquee: true, liveUrl: 'https://ace.com.bd/' },
  { name: 'Mirana Holdings', file: 'mirana-holdings', logoOnDark: true, inMarquee: true, liveUrl: 'https://miranaholdings.com.bd/' },
  { name: 'SSR Estate', file: 'ssr-estate', inMarquee: true, liveUrl: 'https://ssrestate.com.bd/' },
  { name: 'Fortress Developments', file: 'fortress-developments', logoOnDark: true, inMarquee: true, liveUrl: 'https://fortress.com.bd/' },
  { name: 'Rangs Properties', file: 'rangs-properties', logoOnDark: true, inMarquee: true, caseStudyUrl: cs('rangs-properties-website') },
  { name: 'EMAA Real Estate', file: 'emaa-real-estate', liveUrl: 'https://emaarealestate.com.bd/', behanceUrl: 'https://www.behance.net/gallery/229518989/Emaa-Real-Estate-Website-UI-UX-Design' },
  { name: 'Rancon Properties', file: 'rancon-properties', logoOnDark: true, liveUrl: 'https://ranconproperties.com.bd/' },
  { name: 'InnStar Facilities Management', file: 'innstar-facilities-management', liveUrl: 'https://innstarfacilities.com/', caseStudyUrl: cs('innstar-facilities-management-limited') },
  { name: 'Credence Realtors', file: 'credence-realtors', liveUrl: 'https://credencerealtorsltd.com/' },
  { name: 'Bio Properties', file: 'bio-properties', liveUrl: 'https://biopropertiesbd.com/' },
  { name: 'Purbachal East Wood City', file: 'purbachal-eastwood-city', liveUrl: 'https://purbachaleastwoodcity.com/' },
  { name: 'Pine City Purbachal', file: 'pine-city-purbachal', liveUrl: 'https://pinecitybd.com/' },
  { name: 'Climax Holdings', file: 'climax-holdings', liveUrl: 'https://climaxholdingsltd.com/' },
  { name: 'Formonic Design & Construction', file: 'formonic-design-construction', liveUrl: 'https://fdclbd.com/', caseStudyUrl: cs('formonic-design-construction-ltd') },
  { name: 'Doreen Developments', file: 'doreen-developments', caseStudyUrl: cs('doreen-development') },
  { name: 'Shaptak Grihayan', file: 'shaptak-grihayan', caseStudyUrl: cs('shaptak-grihayon') },
  { name: 'CPDL', file: 'cpdl', logoOnDark: true, caseStudyUrl: cs('cpdl') },
  // Work in progress: logo from the client's current site, no link until our build is live.
  { name: 'Zubion Development Solutions', file: 'zubion-development-solution', logoOnDark: true },
  { name: 'Arkon Developments', file: 'arkon-developments' },
  // 2. Link, no logo yet
  { name: 'Brissie Estate', behanceUrl: 'https://www.behance.net/gallery/251086537/High-End-Property-Platform-Brissie-Estate-Ltd' },
  { name: 'Aakash Developments', caseStudyUrl: cs('aakash-developments') },
  { name: 'Dom-Inno', caseStudyUrl: cs('dom-inno') },
  { name: 'Italian Real Estate', caseStudyUrl: cs('italian-real-estate-development') },
  { name: 'Hamid Real Estate', caseStudyUrl: cs('hamid-group') },
  { name: 'Empori Holdings', caseStudyUrl: cs('empori-holdings') },
  { name: 'Alliance Properties', caseStudyUrl: cs('alliance-properties') },
  { name: 'Building for Future', caseStudyUrl: cs('building-for-future-') },
  // 3. Name only
  { name: 'Best Tech Properties' },
  { name: 'Horizon Apartments' },
  { name: 'Urban Design & Development' },
  { name: 'Suvastu Space Development' },
  { name: 'Edison Properties' },
  { name: 'Angan Properties' },
  { name: 'Shamsul Alamin Real Estate' },
  { name: 'Nassa Holdings' },
  { name: 'Asian Duplex Town' },
  { name: 'Kopotakkho Housing' },
  { name: 'Biswas Builders' },
  { name: 'Vivek Real Estate' },
  { name: 'PFI Properties' },
  { name: 'Midland Development' },
  { name: 'FY Holdings' },
  { name: 'J Butler Properties Management' },
]

export const CLIENTS: SeedClient[] = [...BASE_CLIENTS, ...NEW_CLIENTS]

export type SeedWork = {
  name: string
  description: string
  /** Cover file in seed/covers (without .jpg). */
  cover: string
  linkType: 'live' | 'case' | 'behance'
  url: string
}

// Order = order on the page. Covers are case-study style: Dcastalia's Behance covers where one
// exists, and a device mockup of the live site for the rest.
export const WORKS: SeedWork[] = [
  { name: 'InnStar Limited', description: 'Architectural digital experience and interactive buyer journey', cover: 'cover-innstar-limited', linkType: 'live', url: 'https://www.innstarbd.com/' },
  { name: 'Infinity Holdings', description: 'Luxury residential flagship and curated project showcase', cover: 'cover-infinity-holdings', linkType: 'live', url: 'https://infinityholdingsbd.com/' },
  { name: 'Rupayan Housing Estate', description: 'Project catalogue with filters, location map and lead capture', cover: 'cover-rupayan-housing-estate', linkType: 'live', url: 'https://rupayanhousingestateltd.com/' },
  { name: 'Brissie Estate', description: 'High-end property platform led by interior photography', cover: 'cover-brissie-estate', linkType: 'behance', url: 'https://www.behance.net/gallery/251086537/High-End-Property-Platform-Brissie-Estate-Ltd' },
  { name: 'Signature11', description: 'Brand-led website for a boutique luxury developer', cover: 'cover-signature11', linkType: 'live', url: 'https://signature11.com/' },
  { name: 'EMAA Real Estate', description: 'Editorial website built around trust and lifestyle', cover: 'cover-emaa-real-estate', linkType: 'live', url: 'https://emaarealestate.com.bd/' },
  { name: 'Green Land Development', description: 'Premium land and housing website with a lifestyle-first look', cover: 'cover-green-land-development', linkType: 'live', url: 'https://greenlanddevelopment.com.bd/' },
  { name: 'JCX Developments', description: 'Ongoing, upcoming and completed projects in one place', cover: 'cover-jcx-developments', linkType: 'case', url: 'https://dcastalia.com/case-studies/jcx-development-limited' },
  { name: 'Besthome Properties', description: 'Luxury residential website with a calm, material-led design', cover: 'cover-besthome-properties', linkType: 'live', url: 'https://www.besthomepropertiesltd.com/' },
  { name: 'Sanmar Properties', description: 'Lifestyle developer website with project and amenity maps', cover: 'cover-sanmar-properties', linkType: 'live', url: 'https://mysanmar.com/' },
  { name: 'Edison Real Estate', description: 'Modern residential and commercial property showcase with quick search', cover: 'cover-edison-real-estate', linkType: 'live', url: 'https://edisonrealestatebd.com/' },
  { name: 'Anwar Landmark', description: 'Flagship developer portal for residential, commercial and landowner journeys', cover: 'cover-anwar-landmark', linkType: 'live', url: 'https://anwarlandmark.com/' },
]

export const QUOTES = [
  { quote: 'The degree of professionalism in their project management style was outstanding.', author: 'Rahmanur Rashid Hillol', role: 'Senior Marketing Executive', company: 'Rangs Properties' },
  { quote: 'Dcastalia Limited was very engaging, and each member demonstrated great expertise in their respective area.', author: 'Rafid Khan', role: 'Director', company: 'Assurance Developments' },
  { quote: 'They provided consistent performance with their projects through the years, which was highly appreciated.', author: 'Md. Rafiuzzaman', role: 'Sr. Executive', company: 'Credence Housing' },
]
