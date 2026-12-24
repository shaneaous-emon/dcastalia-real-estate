/**
 * Starter content for the landing page: clients, selected work and testimonials.
 * Used by scripts/seed.ts (empty database) and by the content update (existing database).
 *
 * Clients follow the sequence of the "DC - Real Estate Branding" Figma file (logo carousel 02 to 05,
 * then the three extra logos of the full wall). The logos are exported from that file.
 * "Visit site" is only listed when the site loads and is Dcastalia's work: it carries the Dcastalia
 * credit, or Dcastalia's own case study links to it, and no other agency is credited on it. A site that
 * is under construction or was rebuilt by someone else gets no live link (see RETIRED_LIVE_LINKS).
 * Case studies are on dcastalia.com and on Dcastalia's Behance.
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
  { name: 'Shanta Holdings', file: 'logo-shanta-holdings', inMarquee: true, caseStudyUrl: cs('shanta-holdings-website') },
  { name: 'Sheltech', file: 'logo-sheltech', inMarquee: true, liveUrl: 'https://www.sheltech-bd.com/', caseStudyUrl: cs('sheltech-limited'), behanceUrl: 'https://www.behance.net/gallery/186537217/Sheltech-Luxury-Real-Estate-Developer-website-design' },
  { name: 'InnStar Limited', file: 'logo-innstar-limited', inMarquee: true, liveUrl: 'https://www.innstarbd.com/', caseStudyUrl: cs('innstar-limited'), behanceUrl: 'https://www.behance.net/gallery/256405195/Grand-Real-Estate-Luxury-Living-Space-InnStar' },
  { name: 'Edison Real Estate', file: 'logo-edison-real-estate', inMarquee: true, liveUrl: 'https://edisonrealestatebd.com/', caseStudyUrl: cs('edison-real-estate-website') },
  { name: 'Urban Design & Development', file: 'logo-urban', inMarquee: true },
  { name: 'Rangs Properties', file: 'logo-rangs-properties', inMarquee: true, caseStudyUrl: cs('rangs-properties-website'), liveUrl: 'https://rangsproperties.com/', behanceUrl: 'https://www.behance.net/gallery/187847571/Rangs-Properties-Limited-real-estate-website-design' },
  { name: 'JCX Developments', file: 'logo-jcx-developments', inMarquee: true, liveUrl: 'https://jcxbd.com/', caseStudyUrl: cs('jcx-development-limited'), behanceUrl: 'https://www.behance.net/gallery/189227487/JCX-Developments-Real-Estate-Website-Design-UXUI' },
  { name: 'Fortress Developments', file: 'logo-fortress-developments', inMarquee: true, liveUrl: 'https://fortress.com.bd/' },
  { name: 'Sanmar Properties', file: 'logo-sanmar-properties', inMarquee: true, liveUrl: 'https://mysanmar.com/', caseStudyUrl: cs('sanmar-properties-website'), behanceUrl: 'https://www.behance.net/gallery/188353753/Sanmar-Properties-Luxury-Real-Estate-Website-Design' },
  { name: 'Rupayan Housing Estate', file: 'logo-rupayan-housing-estate', inMarquee: true, liveUrl: 'https://rupayanhousingestateltd.com/', caseStudyUrl: cs('rupayan-housing-estate-limited'), behanceUrl: 'https://www.behance.net/gallery/227360133/Rupayan-Real-Estate-Website-UXUI-Design' },
  { name: 'Infinity Holdings', file: 'logo-infinity-holdings', inMarquee: true, liveUrl: 'https://infinityholdingsbd.com/' },
  { name: 'Anwar Landmark', file: 'logo-anwar-landmark', inMarquee: true, liveUrl: 'https://anwarlandmark.com/' },
  { name: 'Amin Mohammad Foundation', file: 'logo-amin-mohammad-foundation', inMarquee: true, caseStudyUrl: cs('amin-mohammad-foundation') },
  { name: 'Mir Real Estate', file: 'logo-mir-real-estate', inMarquee: true, liveUrl: 'https://www.mirrealestate.com/', caseStudyUrl: cs('mir-real-estate-limited') },
  { name: 'Ventura Properties', file: 'logo-ventura-properties', inMarquee: true, liveUrl: 'https://www.venturabd.com/', caseStudyUrl: cs('ventura-properties') },
  { name: 'Assurance Developments', file: 'logo-assurance-developments', inMarquee: true, liveUrl: 'https://www.assurance.com.bd/', caseStudyUrl: cs('assurance-developments') },
  { name: 'Credence Housing', file: 'logo-credence-housing', inMarquee: true, liveUrl: 'https://www.credencehousingltd.com/', caseStudyUrl: cs('credence-housing-limited') },
  { name: 'Shamsul Alamin Real Estate', file: 'logo-shamsul-alamin-real-estate', inMarquee: true },
  { name: 'Eastern Housing', file: 'logo-eastern-housing', inMarquee: true, liveUrl: 'https://easternhousing.com/', caseStudyUrl: cs('eastern-housing-limited') },
  { name: 'Doreen Developments', file: 'logo-doreen-developments', inMarquee: true, caseStudyUrl: cs('doreen-development') },
  { name: 'Rancon Real Estate', file: 'logo-rancon-real-estate', inMarquee: true, liveUrl: 'https://rrelbd.com/', caseStudyUrl: cs('rancon-real-estate-website'), behanceUrl: 'https://www.behance.net/gallery/187864463/Rancon-Developments-Real-Estate-WebsiteDesign' },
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
  { name: 'Bhaiya Housing', file: 'logo-bhaiya-housing' },
  { name: 'Basic Builders', file: 'logo-basic-builders', liveUrl: 'https://basicbuildersltd.com/' },
  { name: 'Building for Future', file: 'logo-building-for-future', caseStudyUrl: cs('building-for-future-') },
  { name: 'Rupayan City', file: 'logo-rupayan-city', liveUrl: 'https://rupayancity.com/', behanceUrl: 'https://www.behance.net/gallery/192952911/Rupayan-City-Real-estate-company-website-design' },
  { name: 'Kopotakkho Homes', file: 'logo-kopotakkho-housing', liveUrl: 'https://kopotakkhohomes.com.bd/', behanceUrl: 'https://www.behance.net/gallery/188644599/KHL-Properties-Real-Estate-Website-Design' },
  { name: 'Coral Reef Properties', file: 'logo-coral-reef-properties', behanceUrl: 'https://www.behance.net/gallery/195476499/Coral-Reef-Real-Estate-Hotel-Property-UXUI-Design' },
  { name: 'GLG Properties', file: 'logo-glg-properties' },
  { name: 'EMAA Real Estate', file: 'logo-emaa-real-estate', liveUrl: 'https://emaarealestate.com.bd/', behanceUrl: 'https://www.behance.net/gallery/229518989/Emaa-Real-Estate-Website-UI-UX-Design' },
  { name: 'Alliance Properties', file: 'logo-alliance-properties', caseStudyUrl: cs('alliance-properties') },
  { name: 'Akter Properties', file: 'logo-akter-properties', liveUrl: 'https://akterproperties.com/', caseStudyUrl: cs('akter-properties') },
  { name: 'Mirana Holdings', file: 'logo-mirana-holdings', liveUrl: 'https://miranaholdings.com.bd/' },
  { name: 'Mutual Living', file: 'logo-mutual-living', liveUrl: 'https://mutuallivingltd.com/' },
  { name: 'J Butler Property Management', file: 'logo-j-butler' },
  { name: 'Besthome Properties', file: 'logo-besthome-properties', liveUrl: 'https://www.besthomepropertiesltd.com/', behanceUrl: 'https://www.behance.net/gallery/245593465/Luxury-Real-Estate-UI-Best-Home-Properties' },
  { name: 'Lanco Developments', file: 'logo-lanco-developments', archived: true },
  { name: 'Bio Properties', file: 'logo-bio-properties', liveUrl: 'https://biopropertiesbd.com/' },
  { name: 'Climax Holdings', file: 'logo-climax-holdings', liveUrl: 'https://climaxholdingsltd.com/' },
  { name: 'ACTS Asset', file: 'logo-acts-asset', liveUrl: 'https://actsasset.com/' },
  { name: 'Green Land Development', file: 'logo-green-land-development', liveUrl: 'https://greenlanddevelopment.com.bd/', behanceUrl: 'https://www.behance.net/gallery/246685443/Premium-Real-Estate-UIUX-Green-Land-Development' },
  { name: 'Nassa Holdings', file: 'logo-nassa-holdings' },
  { name: 'Asian Duplex Town', file: 'logo-asian-duplex-town' },
  { name: 'Aspiration Faluz', file: 'logo-aspiration' },
  { name: 'Brissie Estate', file: 'logo-brissie-estate', behanceUrl: 'https://www.behance.net/gallery/251086537/High-End-Property-Platform-Brissie-Estate-Ltd', liveUrl: 'https://brissie.com.bd/' },
  { name: 'SSR Estate', file: 'logo-ssr-estate', liveUrl: 'https://ssrestate.com.bd/' },
  { name: 'Purbachal East Wood City', file: 'logo-purbachal-east-wood-city' },
  { name: 'bti Brokerage', file: 'logo-bti-brokerage', caseStudyUrl: cs('bti-brokerage') },
  { name: 'Rancon Properties', file: 'logo-rancon-properties', liveUrl: 'https://ranconproperties.com.bd/' },
  { name: 'Edison Properties', file: 'logo-edison-properties' },
  // Already on the live page, not part of the Figma sequence: kept at the end.
  { name: 'Swadesh Properties', file: 'swadesh-properties', caseStudyUrl: cs('swadesh-properties') },
  { name: 'Asian Town Development', file: 'asian-town-development', liveUrl: 'https://asiantown.com.bd/' },
]

/**
 * Live links that were on the page before and should come off: another agency is credited on the site now,
 * or the new site is still being built. The content update clears a client's live link only if it is
 * exactly one of these, so a link typed in the admin is never touched.
 */
export const RETIRED_LIVE_LINKS = [
  'https://glgassets.com/', // new GLG site is in progress; this one is by another agency
  'https://shantaholdings.com/',
  'https://www.amflbd.com/',
  'https://www.swadeshproperties.com/',
  'https://purbachaleastwoodcity.com/',
  'https://bhaiyahousing.com/',
]

export type SeedWork = {
  name: string
  description: string
  /** Cover file in seed/covers. */
  cover: string
  linkType: 'live' | 'case' | 'behance'
  url: string
}

// Order = order on the page. Covers: Dcastalia's own Behance case-study covers, plus eight (`*-v3`, `*-v4`)
// made in the same manner for projects without one: a photographed scene with the client's real
// website on the screen and their own logo.
export const WORKS: SeedWork[] = [
  { name: 'Fortress Developments', description: 'Cinematic website for a luxury residential developer', cover: 'cover-fortress-developments-v2.7.webp', linkType: 'live', url: 'https://fortress.com.bd/' },
  { name: 'InnStar Limited', description: 'Architectural digital experience and interactive buyer journey', cover: 'cover-innstar-limited-v2.7.webp', linkType: 'live', url: 'https://www.innstarbd.com/' },
  { name: 'Concord', description: 'Aerial-led website with ongoing, completed and upcoming projects', cover: 'cover-concord-v2.7.webp', linkType: 'live', url: 'https://concordrealestatebd.com/' },
  { name: 'ACE Developers', description: 'Bright, type-led website built around everyday life', cover: 'cover-ace-developers-v2.7.webp', linkType: 'live', url: 'https://ace.com.bd/' },
  { name: 'Edison Real Estate', description: 'Modern residential and commercial property showcase with quick search', cover: 'cover-edison-real-estate-v2.7.webp', linkType: 'live', url: 'https://edisonrealestatebd.com/' },
  { name: 'Sanmar Properties', description: 'Lifestyle developer website with project and amenity maps', cover: 'cover-sanmar-properties-v2.7.webp', linkType: 'live', url: 'https://mysanmar.com/' },
  { name: 'Rangs Properties', description: 'Architectural website with a bold brand presence', cover: 'cover-rangs-properties-v2.7.webp', linkType: 'behance', url: 'https://www.behance.net/gallery/187847571/Rangs-Properties-Limited-real-estate-website-design' },
  { name: 'Rancon Real Estate', description: 'Project-first website built for tablet and mobile', cover: 'cover-rancon-real-estate-v2.7.webp', linkType: 'behance', url: 'https://www.behance.net/gallery/187864463/Rancon-Developments-Real-Estate-WebsiteDesign' },
  { name: 'Infinity Holdings', description: 'Luxury residential flagship and curated project showcase', cover: 'cover-infinity-holdings-v2.7.webp', linkType: 'live', url: 'https://infinityholdingsbd.com/' },
  { name: 'EMAA Real Estate', description: 'Editorial website built around trust and lifestyle', cover: 'cover-emaa-real-estate-v2.7.webp', linkType: 'live', url: 'https://emaarealestate.com.bd/' },
  { name: 'Sheltech', description: 'Luxury developer website with a quiet, cinematic look', cover: 'cover-sheltech-v2.7.webp', linkType: 'behance', url: 'https://www.behance.net/gallery/186537217/Sheltech-Luxury-Real-Estate-Developer-website-design' },
  { name: 'JCX Developments', description: 'Ongoing, upcoming and completed projects in one place', cover: 'cover-jcx-developments-v2.7.webp', linkType: 'case', url: 'https://dcastalia.com/case-studies/jcx-development-limited' },
  { name: 'Anwar Landmark', description: 'Flagship developer portal for residential, commercial and landowner journeys', cover: 'cover-anwar-landmark-v2.7.webp', linkType: 'live', url: 'https://anwarlandmark.com/' },
  { name: 'Signature11', description: 'Brand-led website for a boutique luxury developer', cover: 'cover-signature11-v2.7.webp', linkType: 'live', url: 'https://signature11.com/' },
  { name: 'Rupayan Housing Estate', description: 'Project catalogue with filters, location map and lead capture', cover: 'cover-rupayan-housing-estate-v2.7.webp', linkType: 'live', url: 'https://rupayanhousingestateltd.com/' },
  { name: 'Mirana Holdings', description: 'Warm, interior-led website for a boutique developer', cover: 'cover-mirana-holdings-v2.7.webp', linkType: 'live', url: 'https://miranaholdings.com.bd/' },
  { name: 'Formonic', description: 'Construction and design studio website', cover: 'cover-formonic-v2.7.webp', linkType: 'behance', url: 'https://www.behance.net/gallery/187086023/Formonic-Construction-and-Real-Estate-Website-Design' },
  { name: 'Coral Reef Properties', description: 'Property and hotel website for a coastal brand', cover: 'cover-coral-reef-properties-v2.7.webp', linkType: 'behance', url: 'https://www.behance.net/gallery/195476499/Coral-Reef-Real-Estate-Hotel-Property-UXUI-Design' },
  { name: 'Rupayan City', description: 'Township website that sells a way of living', cover: 'cover-rupayan-city-v2.7.webp', linkType: 'behance', url: 'https://www.behance.net/gallery/192952911/Rupayan-City-Real-estate-company-website-design' },
  { name: 'Kopotakkho Homes', description: 'Dark, minimal showcase for a residential developer', cover: 'cover-kopotakkho-homes-v2.7.webp', linkType: 'live', url: 'https://kopotakkhohomes.com.bd/' },
]

/** Not in Selected work for now (tick Published in the admin to bring one back). They stay in the client list with their links. */
export const WORKS_HELD_BACK = ['Brissie Estate', 'Green Land Development', 'Besthome Properties']

// Real estate client reviews, each the headline line of a verified review on Dcastalia's Clutch
// profile (clutch.co/profile/dcastalia). Order = order in the slider.
export const QUOTES = [
  { quote: 'The degree of professionalism in their project management style was outstanding.', author: 'Rahmanur Rashid Hillol', role: 'Senior Marketing Executive', company: 'Rangs Properties' },
  { quote: 'Their professionalism and proficiency in their areas of expertise were truly commendable.', author: 'Shourov Ahmed', role: 'Senior Executive, Brand & Marketing', company: 'Sanmar Properties' },
  { quote: 'They were highly knowledgeable on the basis of design, modern technology, and content development.', author: 'Abdullah Al Tushar', role: 'Manager & Head of Marketing', company: 'JCX Developments' },
  { quote: 'Dcastalia Limited was very engaging, and each member demonstrated great expertise in their respective area.', author: 'Rafid Khan', role: 'Director', company: 'Assurance Developments' },
  { quote: 'They gave a lot of thought to each phase of the project as if they were the owners of the company.', author: 'Md. Maruf Hasan', role: 'Digital Marketing Specialist', company: 'Amin Mohammad Lands Development' },
  { quote: 'They were always friendly and open to last-minute changes.', author: 'Pratik Sengupta', role: 'Brand Manager', company: 'InnStar Limited' },
  { quote: 'They provided consistent performance with their projects through the years, which was highly appreciated.', author: 'Md. Rafiuzzaman', role: 'Sr. Executive', company: 'Credence Housing' },
  { quote: 'The team combined design sensibility with solid development skills, which made the launch smooth.', author: 'Ataullah Akram', role: 'Sr Creative Designer', company: 'Besthome Properties' },
  { quote: 'They were very professional and highly experienced.', author: 'Nazmul Hasan', role: 'Head of Marketing & Branding', company: 'Anwar Landmark' },
  { quote: 'We loved how innovative they were as they came up with more refined and sensible ideas than some of our ideas.', author: 'Kamrul Islam', role: 'General Manager', company: 'Nassa Holdings' },
  { quote: 'We faced absolutely no issues regarding timely delivery and communication.', author: 'Md. Shoriful Islam', role: 'Sr. Executive', company: 'Kopotakkho Homes' },
  { quote: 'They went out of their way to create a website and an application for me.', author: 'T M Tause Rana', role: 'Marketing Consultant', company: 'Coral Reef Properties' },
  { quote: 'Working with Dcastalia Limited was incredibly satisfying.', author: 'Misbahur Rashid', role: 'IT Manager', company: 'Formonic Design & Construction' },
]
