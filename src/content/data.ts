/**
 * Starter content for the landing page: clients, selected work and testimonials.
 * Used by scripts/seed.ts (empty database) and by the content update (existing database).
 *
 * Clients follow the sequence of the "DC - Real Estate Branding" Figma file (logo carousel 02 to 05,
 * then the three extra logos of the full wall). The logos are exported from that file.
 * A link is only listed when it was checked: the live site loads and is the client's own,
 * or the case study exists on dcastalia.com / Dcastalia's Behance.
 * After the first run the order lives in the admin (drag the rows in Clients); this file is not read again.
 */

export type SeedClient = {
  name: string
  /** Logo file in seed/logos (without .png). */
  file: string
  inMarquee?: boolean
  archived?: boolean
  liveUrl?: string
  caseStudyUrl?: string
  behanceUrl?: string
}

const cs = (slug: string) => `https://dcastalia.com/case-studies/${slug}`

// Order = order on the page (client wall and logo marquee).
export const CLIENTS: SeedClient[] = [
  { name: 'Concord', file: 'logo-concord', inMarquee: true, liveUrl: 'https://concordrealestatebd.com/', caseStudyUrl: cs('concord-real-estate') },
  { name: 'bti', file: 'logo-bti', inMarquee: true, archived: true, caseStudyUrl: cs('bti-lead-management-portal') },
  { name: 'Shanta Holdings', file: 'logo-shanta-holdings', inMarquee: true, liveUrl: 'https://shantaholdings.com/', caseStudyUrl: cs('shanta-holdings-website') },
  { name: 'Sheltech', file: 'logo-sheltech', inMarquee: true, liveUrl: 'https://www.sheltech-bd.com/', caseStudyUrl: cs('sheltech-limited') },
  { name: 'InnStar Limited', file: 'logo-innstar-limited', inMarquee: true, liveUrl: 'https://www.innstarbd.com/', caseStudyUrl: cs('innstar-limited'), behanceUrl: 'https://www.behance.net/gallery/256405195/Grand-Real-Estate-Luxury-Living-Space-InnStar' },
  { name: 'Edison Real Estate', file: 'logo-edison-real-estate', inMarquee: true, liveUrl: 'https://edisonrealestatebd.com/', caseStudyUrl: cs('edison-real-estate-website') },
  { name: 'Urban Design & Development', file: 'logo-urban', inMarquee: true },
  { name: 'Rangs Properties', file: 'logo-rangs-properties', inMarquee: true, caseStudyUrl: cs('rangs-properties-website') },
  { name: 'JCX Developments', file: 'logo-jcx-developments', inMarquee: true, liveUrl: 'https://jcxbd.com/', caseStudyUrl: cs('jcx-development-limited') },
  { name: 'Fortress Developments', file: 'logo-fortress-developments', inMarquee: true, liveUrl: 'https://fortress.com.bd/' },
  { name: 'Sanmar Properties', file: 'logo-sanmar-properties', inMarquee: true, liveUrl: 'https://mysanmar.com/', caseStudyUrl: cs('sanmar-properties-website') },
  { name: 'Rupayan Housing Estate', file: 'logo-rupayan-housing-estate', inMarquee: true, liveUrl: 'https://rupayanhousingestateltd.com/', caseStudyUrl: cs('rupayan-housing-estate-limited'), behanceUrl: 'https://www.behance.net/gallery/227360133/Rupayan-Real-Estate-Website-UXUI-Design' },
  { name: 'Infinity Holdings', file: 'logo-infinity-holdings', inMarquee: true, liveUrl: 'https://infinityholdingsbd.com/' },
  { name: 'Anwar Landmark', file: 'logo-anwar-landmark', inMarquee: true, liveUrl: 'https://anwarlandmark.com/' },
  { name: 'Amin Mohammad Foundation', file: 'logo-amin-mohammad-foundation', inMarquee: true, liveUrl: 'https://www.amflbd.com/', caseStudyUrl: cs('amin-mohammad-foundation') },
  { name: 'Mir Real Estate', file: 'logo-mir-real-estate', inMarquee: true, liveUrl: 'https://www.mirrealestate.com/', caseStudyUrl: cs('mir-real-estate-limited') },
  { name: 'Ventura Properties', file: 'logo-ventura-properties', inMarquee: true, liveUrl: 'https://www.venturabd.com/', caseStudyUrl: cs('ventura-properties') },
  { name: 'Assurance Developments', file: 'logo-assurance-developments', inMarquee: true, liveUrl: 'https://www.assurance.com.bd/', caseStudyUrl: cs('assurance-developments') },
  { name: 'Credence Housing', file: 'logo-credence-housing', inMarquee: true, liveUrl: 'https://www.credencehousingltd.com/', caseStudyUrl: cs('credence-housing-limited') },
  { name: 'Shamsul Alamin Real Estate', file: 'logo-shamsul-alamin-real-estate', inMarquee: true },
  { name: 'Eastern Housing', file: 'logo-eastern-housing', inMarquee: true, liveUrl: 'https://easternhousing.com/', caseStudyUrl: cs('eastern-housing-limited') },
  { name: 'Doreen Developments', file: 'logo-doreen-developments', inMarquee: true, caseStudyUrl: cs('doreen-development') },
  { name: 'Rancon Real Estate', file: 'logo-rancon-real-estate', inMarquee: true, liveUrl: 'https://rrelbd.com/', caseStudyUrl: cs('rancon-real-estate-website') },
  { name: 'ACE Developers', file: 'logo-ace-developers', inMarquee: true, liveUrl: 'https://ace.com.bd/' },
  { name: 'Zubion Development Solutions', file: 'logo-zubion', inMarquee: true },
  { name: 'JAMS Group', file: 'logo-jams-group', inMarquee: true, liveUrl: 'https://jamsgroup.org/', caseStudyUrl: cs('jams-group-website') },
  { name: 'Horizon Apartments', file: 'logo-horizon-apartments', inMarquee: true },
  { name: 'Aakash Developments', file: 'logo-aakash', inMarquee: true, caseStudyUrl: cs('aakash-developments') },
  { name: 'AWR Real Estate', file: 'logo-awr-real-estate', liveUrl: 'https://awr-developments.com.bd/' },
  { name: 'Tropical Homes', file: 'logo-tropical-homes', liveUrl: 'https://www.tropicalhomesltd.com/', caseStudyUrl: cs('tropical-homes') },
  { name: 'Biswas Builders', file: 'logo-biswas-builders' },
  { name: 'Suvastu Space Development', file: 'logo-suvastu' },
  { name: 'Signature11', file: 'logo-signature11', liveUrl: 'https://signature11.com/' },
  { name: 'Shaptak Grihayan', file: 'logo-shaptak-grihayan', caseStudyUrl: cs('shaptak-grihayon') },
  { name: 'Sena Kalyan Constructions & Developments', file: 'logo-skcd' },
  { name: 'ANZ Properties', file: 'logo-anz-properties', liveUrl: 'https://www.anzproperties.com/', caseStudyUrl: cs('anz-properties') },
  { name: 'Unimass Property Solutions', file: 'logo-unimass-property-solutions', liveUrl: 'https://ups-bd.com/' },
  { name: 'Angan Properties', file: 'logo-angan-properties' },
  { name: 'Nandan Kanon', file: 'logo-nandan-kanon', liveUrl: 'https://www.nandankanon.com/' },
  { name: 'Bhaiya Housing', file: 'logo-bhaiya-housing', liveUrl: 'https://bhaiyahousing.com/' },
  { name: 'Basic Builders', file: 'logo-basic-builders', liveUrl: 'https://basicbuildersltd.com/' },
  { name: 'Building for Future', file: 'logo-building-for-future', caseStudyUrl: cs('building-for-future-') },
  { name: 'Rupayan City', file: 'logo-rupayan-city', liveUrl: 'https://rupayancity.com/' },
  { name: 'Kopotakkho Housing', file: 'logo-kopotakkho-housing' },
  { name: 'Coral Reef Properties', file: 'logo-coral-reef-properties' },
  { name: 'GLG Properties', file: 'logo-glg-properties', liveUrl: 'https://glgassets.com/' },
  { name: 'EMAA Real Estate', file: 'logo-emaa-real-estate', liveUrl: 'https://emaarealestate.com.bd/', behanceUrl: 'https://www.behance.net/gallery/229518989/Emaa-Real-Estate-Website-UI-UX-Design' },
  { name: 'Alliance Properties', file: 'logo-alliance-properties', caseStudyUrl: cs('alliance-properties') },
  { name: 'Akter Properties', file: 'logo-akter-properties', liveUrl: 'https://akterproperties.com/', caseStudyUrl: cs('akter-properties') },
  { name: 'Mirana Holdings', file: 'logo-mirana-holdings', liveUrl: 'https://miranaholdings.com.bd/' },
  { name: 'Mutual Living', file: 'logo-mutual-living' },
  { name: 'J Butler Property Management', file: 'logo-j-butler' },
  { name: 'Besthome Properties', file: 'logo-besthome-properties', liveUrl: 'https://www.besthomepropertiesltd.com/', behanceUrl: 'https://www.behance.net/gallery/245593465/Luxury-Real-Estate-UI-Best-Home-Properties' },
  { name: 'Lanco Developments', file: 'logo-lanco-developments', archived: true },
  { name: 'Bio Properties', file: 'logo-bio-properties', liveUrl: 'https://biopropertiesbd.com/' },
  { name: 'Climax Holdings', file: 'logo-climax-holdings', liveUrl: 'https://climaxholdingsltd.com/' },
  { name: 'ACTS Asset', file: 'logo-acts-asset' },
  { name: 'Green Land Development', file: 'logo-green-land-development', liveUrl: 'https://greenlanddevelopment.com.bd/', behanceUrl: 'https://www.behance.net/gallery/246685443/Premium-Real-Estate-UIUX-Green-Land-Development' },
  { name: 'Nassa Holdings', file: 'logo-nassa-holdings' },
  { name: 'Asian Duplex Town', file: 'logo-asian-duplex-town' },
  { name: 'Aspiration Faluz', file: 'logo-aspiration' },
  { name: 'Brissie Estate', file: 'logo-brissie-estate', behanceUrl: 'https://www.behance.net/gallery/251086537/High-End-Property-Platform-Brissie-Estate-Ltd' },
  { name: 'SSR Estate', file: 'logo-ssr-estate', liveUrl: 'https://ssrestate.com.bd/' },
  { name: 'Purbachal East Wood City', file: 'logo-purbachal-east-wood-city', liveUrl: 'https://purbachaleastwoodcity.com/' },
  { name: 'bti Brokerage', file: 'logo-bti-brokerage', caseStudyUrl: cs('bti-brokerage') },
  { name: 'Rancon Properties', file: 'logo-rancon-properties', liveUrl: 'https://ranconproperties.com.bd/' },
  { name: 'Edison Properties', file: 'logo-edison-properties' },
  // Already on the live page, not part of the Figma sequence: kept at the end.
  { name: 'Swadesh Properties', file: 'swadesh-properties', liveUrl: 'https://www.swadeshproperties.com/', caseStudyUrl: cs('swadesh-properties') },
  { name: 'Asian Town Development', file: 'asian-town-development', liveUrl: 'https://asiantown.com.bd/' },
]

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
  { name: 'Infinity Holdings', description: 'Luxury residential flagship and curated project showcase', cover: 'cover-infinity-holdings-v2', linkType: 'live', url: 'https://infinityholdingsbd.com/' },
  { name: 'Rupayan Housing Estate', description: 'Project catalogue with filters, location map and lead capture', cover: 'cover-rupayan-housing-estate', linkType: 'live', url: 'https://rupayanhousingestateltd.com/' },
  { name: 'Brissie Estate', description: 'High-end property platform led by interior photography', cover: 'cover-brissie-estate', linkType: 'behance', url: 'https://www.behance.net/gallery/251086537/High-End-Property-Platform-Brissie-Estate-Ltd' },
  { name: 'Signature11', description: 'Brand-led website for a boutique luxury developer', cover: 'cover-signature11-v2', linkType: 'live', url: 'https://signature11.com/' },
  { name: 'EMAA Real Estate', description: 'Editorial website built around trust and lifestyle', cover: 'cover-emaa-real-estate', linkType: 'live', url: 'https://emaarealestate.com.bd/' },
  { name: 'Green Land Development', description: 'Premium land and housing website with a lifestyle-first look', cover: 'cover-green-land-development', linkType: 'live', url: 'https://greenlanddevelopment.com.bd/' },
  { name: 'JCX Developments', description: 'Ongoing, upcoming and completed projects in one place', cover: 'cover-jcx-developments-v2', linkType: 'case', url: 'https://dcastalia.com/case-studies/jcx-development-limited' },
  { name: 'Besthome Properties', description: 'Luxury residential website with a calm, material-led design', cover: 'cover-besthome-properties', linkType: 'live', url: 'https://www.besthomepropertiesltd.com/' },
  { name: 'Sanmar Properties', description: 'Lifestyle developer website with project and amenity maps', cover: 'cover-sanmar-properties-v2', linkType: 'live', url: 'https://mysanmar.com/' },
  { name: 'Edison Real Estate', description: 'Modern residential and commercial property showcase with quick search', cover: 'cover-edison-real-estate-v2', linkType: 'live', url: 'https://edisonrealestatebd.com/' },
  { name: 'Anwar Landmark', description: 'Flagship developer portal for residential, commercial and landowner journeys', cover: 'cover-anwar-landmark-v2', linkType: 'live', url: 'https://anwarlandmark.com/' },
]

export const QUOTES = [
  { quote: 'The degree of professionalism in their project management style was outstanding.', author: 'Rahmanur Rashid Hillol', role: 'Senior Marketing Executive', company: 'Rangs Properties' },
  { quote: 'Dcastalia Limited was very engaging, and each member demonstrated great expertise in their respective area.', author: 'Rafid Khan', role: 'Director', company: 'Assurance Developments' },
  { quote: 'They provided consistent performance with their projects through the years, which was highly appreciated.', author: 'Md. Rafiuzzaman', role: 'Sr. Executive', company: 'Credence Housing' },
]
