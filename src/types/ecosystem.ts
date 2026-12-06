export interface EcosystemService {
  id: string;
  title: string;
  displayTitle: [string, string]; // e.g. ["Pa_mSiKa", "Fashion"]
  shortDescription: string;
  fullDescription: string;
  illustration: string;
  secondaryButtonText: 'Visit Website' | 'Join';
  externalUrl: string;
  category: string;
  highlights: string[];
  /** Shows live marketplace listings for this division. Leave out when it is not on the marketplace. */
  listings?: { category?: string };
}

export const ECOSYSTEM_SERVICES: EcosystemService[] = [
  {
    id: 'fashion',
    listings: { category: 'Fashion' },
    title: 'Pa_mSiKa Fashion',
    displayTitle: ['Pa_mSiKa', 'Fashion'],
    shortDescription: 'Shop the latest fashion trends and styles.',
    fullDescription:
      'Discover the latest fashion trends, clothing, footwear, and accessories. Find styles that express your personality with curated collections, bespoke tailoring, and fast regional delivery.',
    illustration: '/assets/images/fashion_showcase.png',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Haute Couture & Streetwear',
    highlights: [
      'Curated collections from leading African and international designers',
      'Virtual fitting consultations & bespoke tailoring measurements',
      'Sovereign escrow payments & verified authentic quality guarantees',
      'Eco-conscious packaging with carbon-neutral regional logistics'
    ]
  },
  {
    id: 'real-estate',
    listings: { category: 'Real Estate' },
    title: 'Pa_mSiKa Real Estate',
    displayTitle: ['Pa_mSiKa', 'Real Estate'],
    shortDescription: 'Discover properties and premier real estate opportunities.',
    fullDescription:
      'Discover properties, explore real estate opportunities, and connect with property buyers, sellers, and renters. From prime commercial parcels to luxury residential developments.',
    illustration: '/assets/images/real_estate_showcase.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Property & Development',
    highlights: [
      'Verified land titles & blockchain-attested ownership deeds',
      'Institutional commercial and luxury residential listings',
      'Virtual 3D architectural walk-throughs & drone surveys',
      'End-to-end legal escrow and conveyancing settlement'
    ]
  },
  {
    id: 'electronics',
    listings: { category: 'Electronics' },
    title: 'Pa_mSiKa Electronics',
    displayTitle: ['Pa_mSiKa', 'Electronics'],
    shortDescription: 'Explore cutting-edge devices and smart technology products.',
    fullDescription:
      'Explore electronic devices, smartphones, computers, accessories, and technology products. Factory-direct warranties, verified authenticity, and cutting-edge consumer tech.',
    illustration: '/assets/images/electronics_showcase.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Consumer & Enterprise Tech',
    highlights: [
      'Official authorized distributor for top global tech brands',
      '24-month comprehensive replacement warranty on flagship devices',
      'Hardware crypto wallets, enterprise laptops, and 5G connectivity',
      'Certified repair labs and genuine replacement components'
    ]
  },
  {
    id: 'motors',
    listings: { category: 'Automobiles' },
    title: 'Pa_mSiKa Motors',
    displayTitle: ['Pa_mSiKa', 'Motors'],
    shortDescription: 'Discover premier vehicles and modern automotive mobility.',
    fullDescription:
      'Discover vehicles and explore opportunities to buy and sell cars, motorcycles, and commercial transport. Certified mechanical inspections, transparent history, and financing.',
    illustration: '/assets/images/motors_showcase.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Automotive & Fleet',
    highlights: [
      '150-point technical certification on every inspected vehicle',
      'Electric mobility options, hybrids, and heavy commercial fleet',
      'Integrated automotive financing with low fixed institutional rates',
      'Direct customs clearance and nationwide registration handling'
    ]
  },
  {
    id: 'ntchito',
    title: 'Msika Wa Ntchito',
    displayTitle: ['Msika Wa', 'Ntchito'],
    shortDescription: 'Find your next career opportunity, internship, or scholarship.',
    fullDescription:
      'Find your next opportunity. Explore jobs, internships, scholarships, and career opportunities from Malawi and around the world with verified employer credentials.',
    illustration: '/assets/images/career_showcase.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Careers & Talent Network',
    highlights: [
      'Direct pipeline to top corporate and institutional employers',
      'Verified salary benchmarks and transparent hiring timelines',
      'International scholarship tracking and fellowship mentorship',
      'AI-powered portfolio and CV optimization tools'
    ]
  },
  {
    id: 'dolo',
    listings: {},
    title: 'Dolo Pamsika',
    displayTitle: ['Dolo', 'Pamsika'],
    shortDescription: 'Your premier community marketplace for buying and selling.',
    fullDescription:
      'Your marketplace for buying and selling. Discover products, connect with verified sellers, and trade with ease across communities with instant escrow settlements.',
    illustration: '/assets/images/marketplace_showcase.jpg',
    secondaryButtonText: 'Join',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Decentralized Marketplace',
    highlights: [
      'Zero listing fees for independent merchants and local artisans',
      'Integrated instant payments via Pa_mSiKa Pay and mobile money',
      'Reputation scoring with cryptographic seller verification',
      'Buyer protection program with dispute resolution escrows'
    ]
  }
];