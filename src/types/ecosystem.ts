/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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
  stats?: { value: string; label: string }[];
}

export const ECOSYSTEM_SERVICES: EcosystemService[] = [
  {
    id: 'fashion',
    title: 'Pa_mSiKa Fashion',
    displayTitle: ['Pa_mSiKa', 'Fashion'],
    shortDescription: 'Shop the latest fashion trends and styles.',
    fullDescription:
      'Discover the latest fashion trends, clothing, footwear, and accessories. Find styles that express your personality with curated collections, bespoke tailoring, and fast regional delivery.',
    illustration: '/assets/aistudio/fashion_showcase_artwork.png',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Haute Couture & Streetwear',
    highlights: [
      'Curated collections from leading African and international designers',
      'Virtual fitting consultations & bespoke tailoring measurements',
      'Sovereign escrow payments & verified authentic quality guarantees',
      'Eco-conscious packaging with carbon-neutral regional logistics'
    ],
    stats: [
      { value: '12,000+', label: 'Curated Designer Pieces' },
      { value: '48h', label: 'Average Express Delivery' }
    ]
  },
  {
    id: 'real-estate',
    title: 'Pa_mSiKa Real Estate',
    displayTitle: ['Pa_mSiKa', 'Real Estate'],
    shortDescription: 'Discover properties and premier real estate opportunities.',
    fullDescription:
      'Discover properties, explore real estate opportunities, and connect with property buyers, sellers, and renters. From prime commercial parcels to luxury residential developments.',
    illustration: '/src/assets/images/real_estate_showcase_1793984856794.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Property & Development',
    highlights: [
      'Verified land titles & blockchain-attested ownership deeds',
      'Institutional commercial and luxury residential listings',
      'Virtual 3D architectural walk-throughs & drone surveys',
      'End-to-end legal escrow and conveyancing settlement'
    ],
    stats: [
      { value: '$180M+', label: 'Property Portfolio Listed' },
      { value: '100%', label: 'Title Deed Attestation' }
    ]
  },
  {
    id: 'electronics',
    title: 'Pa_mSiKa Electronics',
    displayTitle: ['Pa_mSiKa', 'Electronics'],
    shortDescription: 'Explore cutting-edge devices and smart technology products.',
    fullDescription:
      'Explore electronic devices, smartphones, computers, accessories, and technology products. Factory-direct warranties, verified authenticity, and cutting-edge consumer tech.',
    illustration: '/src/assets/images/electronics_showcase_1793984857201.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Consumer & Enterprise Tech',
    highlights: [
      'Official authorized distributor for top global tech brands',
      '24-month comprehensive replacement warranty on flagship devices',
      'Hardware crypto wallets, enterprise laptops, and 5G connectivity',
      'Certified repair labs and genuine replacement components'
    ],
    stats: [
      { value: '25,000+', label: 'Gadgets Delivered' },
      { value: '24 Mo', label: 'Comprehensive Warranty' }
    ]
  },
  {
    id: 'motors',
    title: 'Pa_mSiKa Motors',
    displayTitle: ['Pa_mSiKa', 'Motors'],
    shortDescription: 'Discover premier vehicles and modern automotive mobility.',
    fullDescription:
      'Discover vehicles and explore opportunities to buy and sell cars, motorcycles, and commercial transport. Certified mechanical inspections, transparent history, and financing.',
    illustration: '/src/assets/images/motors_showcase_1793984858279.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Automotive & Fleet',
    highlights: [
      '150-point technical certification on every inspected vehicle',
      'Electric mobility options, hybrids, and heavy commercial fleet',
      'Integrated automotive financing with low fixed institutional rates',
      'Direct customs clearance and nationwide registration handling'
    ],
    stats: [
      { value: '1,800+', label: 'Certified Vehicles' },
      { value: '150-Pt', label: 'Inspection Guarantee' }
    ]
  },
  {
    id: 'ntchito',
    title: 'Msika Wa Ntchito',
    displayTitle: ['Msika Wa', 'Ntchito'],
    shortDescription: 'Find your next career opportunity, internship, or scholarship.',
    fullDescription:
      'Find your next opportunity. Explore jobs, internships, scholarships, and career opportunities from Malawi and around the world with verified employer credentials.',
    illustration: '/src/assets/images/career_showcase_1793984858627.jpg',
    secondaryButtonText: 'Visit Website',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Careers & Talent Network',
    highlights: [
      'Direct pipeline to top corporate and institutional employers',
      'Verified salary benchmarks and transparent hiring timelines',
      'International scholarship tracking and fellowship mentorship',
      'AI-powered portfolio and CV optimization tools'
    ],
    stats: [
      { value: '45,000+', label: 'Active Job Seekers' },
      { value: '850+', label: 'Partner Employers' }
    ]
  },
  {
    id: 'dolo',
    title: 'Dolo Pamsika',
    displayTitle: ['Dolo', 'Pamsika'],
    shortDescription: 'Your premier community marketplace for buying and selling.',
    fullDescription:
      'Your marketplace for buying and selling. Discover products, connect with verified sellers, and trade with ease across communities with instant escrow settlements.',
    illustration: '/src/assets/images/marketplace_showcase_1793984858769.jpg',
    secondaryButtonText: 'Join',
    externalUrl: 'https://pa-msika.onrender.com/',
    category: 'Decentralized Marketplace',
    highlights: [
      'Zero listing fees for independent merchants and local artisans',
      'Integrated instant payments via Pa_mSiKa Pay and mobile money',
      'Reputation scoring with cryptographic seller verification',
      'Buyer protection program with dispute resolution escrows'
    ],
    stats: [
      { value: '250,000+', label: 'Community Trades' },
      { value: '99.8%', label: 'Positive Trust Rating' }
    ]
  }
];
