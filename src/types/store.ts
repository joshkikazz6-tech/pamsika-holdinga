/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PaMsikaApp {
  id: string;
  name: string;
  shortTagline: string;
  category: 'Finance' | 'Lifestyle' | 'Enterprise' | 'Marketplace' | 'Mobility' | 'Careers';
  developer: string;
  isVerified: boolean;
  rating: number;
  reviewCount: string;
  downloads: string;
  size: string;
  version: string;
  iconBg: string;
  iconImage?: string;
  badgeType?: 'Featured' | 'Editor Choice' | 'Top Rated' | 'Trending';
  platforms: ('iOS' | 'Android' | 'macOS' | 'Windows' | 'Linux')[];
  description: string;
  whatsNew: string;
  features: string[];
  screenshots: { title: string; subtitle: string; bgGradient: string }[];
  downloadUrl: string;
}

export const PAMSIKA_APPS: PaMsikaApp[] = [
  {
    id: 'pamsika-pay',
    name: 'Pa_mSiKa Pay & Ledger',
    shortTagline: 'Institutional digital treasury & instant regional payments rail',
    category: 'Finance',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 4.9,
    reviewCount: '128K',
    downloads: '1.2M+',
    size: '42.4 MB',
    version: '4.2.0',
    iconBg: 'from-[#5219ea] to-[#8042f4]',
    badgeType: 'Editor Choice',
    platforms: ['iOS', 'Android', 'macOS', 'Windows'],
    description:
      'Pa_mSiKa Pay provides next-generation financial settlement infrastructure. Manage multi-currency sovereign balances, initiate instant cross-border remittances with sub-penny fees, and secure institutional reserves with multi-sig biometric authorization.',
    whatsNew:
      '• Instant zero-fee settlements between all Pa_mSiKa ecosystem accounts\n• Added hardware security key (YubiKey) support for withdrawals\n• Dark theme optical compensation and live FX rate alerts',
    features: [
      'Zero-latency settlement across SADC and international banking rails',
      'Integrated Escrow Protection for Dolo Pamsika marketplace orders',
      'Biometric hardware key authentication and cold-storage separation',
      'Automated tax invoicing and real-time enterprise accounting exports'
    ],
    screenshots: [
      {
        title: 'Sovereign Treasury Overview',
        subtitle: 'Real-time multi-currency balances with instant conversion',
        bgGradient: 'from-purple-900 to-indigo-950'
      },
      {
        title: 'Instant Escrow Release',
        subtitle: 'Cryptographic milestone validation for commercial trades',
        bgGradient: 'from-amber-900 to-slate-900'
      },
      {
        title: 'Institutional Grade Security',
        subtitle: 'Multi-party computation with zero-knowledge secret recovery',
        bgGradient: 'from-slate-900 to-purple-950'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  },
  {
    id: 'pamsika-fashion',
    name: 'Pa_mSiKa Fashion',
    shortTagline: 'Haute couture, modern streetwear & bespoke tailoring',
    category: 'Lifestyle',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 4.8,
    reviewCount: '94K',
    downloads: '850K+',
    size: '56.1 MB',
    version: '3.8.4',
    iconBg: 'from-[#7928ca] to-[#ff0080]',
    iconImage: '/assets/aistudio/fashion_showcase_artwork.png',
    badgeType: 'Featured',
    platforms: ['iOS', 'Android', 'macOS'],
    description:
      'Explore the premier digital fashion house connecting African haute couture, contemporary luxury apparel, and bespoke tailoring. Experience 3D garment visualization, personalized size passports, and sustainable regional craftsmanship.',
    whatsNew:
      '• New Spring/Summer Runway collection from top regional artisans\n• Virtual 3D garment fitting preview with camera estimation\n• Express 24-hour regional courier delivery option',
    features: [
      'Bespoke digital tailoring measurements with saved body profiles',
      'Direct connection with verified luxury fashion ateliers and designers',
      'Exclusive seasonal drops and limited-edition collectors apparel',
      'Secure escrow checkout powered by Pa_mSiKa Pay'
    ],
    screenshots: [
      {
        title: 'Curated Designer Runway',
        subtitle: 'Exclusive seasonal drops directly from premier studios',
        bgGradient: 'from-purple-950 to-pink-950'
      },
      {
        title: 'Digital Size Passport',
        subtitle: 'Accurate tailoring measurements with 3D garment simulation',
        bgGradient: 'from-amber-950 to-purple-950'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  },
  {
    id: 'dolo-pamsika',
    name: 'Dolo Pamsika Marketplace',
    shortTagline: 'Decentralized community commerce & verified trades',
    category: 'Marketplace',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 4.9,
    reviewCount: '210K',
    downloads: '2.4M+',
    size: '38.8 MB',
    version: '5.1.2',
    iconBg: 'from-[#e8ad52] to-[#c59846]',
    iconImage: '/src/assets/images/marketplace_showcase_1793984858769.jpg',
    badgeType: 'Top Rated',
    platforms: ['iOS', 'Android', 'macOS', 'Windows'],
    description:
      'Dolo Pamsika is the definitive peer-to-peer and merchant marketplace. Buy, sell, and trade electronics, commodities, home goods, and services with zero listing friction and complete escrow buyer protection.',
    whatsNew:
      '• Instant seller verification badge with national ID attestation\n• In-app audio and video deal negotiation rooms\n• Integrated parcel tracking with door-to-door courier dispatch',
    features: [
      'Zero listing fees for independent vendors and verified local merchants',
      'Automated Pa_mSiKa Escrow safeguards funds until inspection delivery',
      'Real-time chat with instant voice note translations',
      'Nearby deal radius radar with safe community pickup verification'
    ],
    screenshots: [
      {
        title: 'Community Deal Radar',
        subtitle: 'Discover verified products within your delivery perimeter',
        bgGradient: 'from-amber-950 to-slate-900'
      },
      {
        title: 'Protected Escrow Trade',
        subtitle: 'Sovereign protection for both buyers and independent sellers',
        bgGradient: 'from-purple-950 to-amber-950'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  },
  {
    id: 'pamsika-vault',
    name: 'Pa_mSiKa Vault Security',
    shortTagline: 'Zero-knowledge biometric encryption & cryptographic key storage',
    category: 'Enterprise',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 5.0,
    reviewCount: '48K',
    downloads: '320K+',
    size: '28.3 MB',
    version: '4.5.1',
    iconBg: 'from-[#0070f3] to-[#00dfd8]',
    badgeType: 'Editor Choice',
    platforms: ['iOS', 'Android', 'macOS', 'Windows', 'Linux'],
    description:
      'The sovereign security core for executive privacy. Store biometric credentials, hardware token seeds, sensitive corporate documents, and confidential contracts under post-quantum zero-knowledge cryptography.',
    whatsNew:
      '• Quantum-resistant lattice encryption upgrade\n• Decentralized emergency dead-man switch recovery\n• Offline air-gapped QR signature mode',
    features: [
      'Zero-knowledge architecture: only you hold the decryption secrets',
      'Hardware TPM 2.0 and Secure Enclave deep integration',
      'Tamper-evident access auditing with decentralized timestamp proofs',
      'Cross-device peer-to-peer encrypted synchronization without cloud leaks'
    ],
    screenshots: [
      {
        title: 'Biometric Core Isolation',
        subtitle: 'Cryptographic air-gapping within device secure elements',
        bgGradient: 'from-slate-950 to-blue-950'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  },
  {
    id: 'msika-wa-ntchito',
    name: 'Msika Wa Ntchito',
    shortTagline: 'Career opportunities, executive hires & global scholarships',
    category: 'Careers',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 4.7,
    reviewCount: '82K',
    downloads: '640K+',
    size: '34.9 MB',
    version: '2.9.0',
    iconBg: 'from-[#10b981] to-[#059669]',
    iconImage: '/src/assets/images/career_showcase_1793984858627.jpg',
    badgeType: 'Trending',
    platforms: ['iOS', 'Android', 'macOS', 'Windows'],
    description:
      'Connecting ambitious African talent with premier domestic corporations, multinational institutions, and international academic fellowships. Transparent compensation ranges, verified employers, and instant video interviews.',
    whatsNew:
      '• 2026 International Fellowship & Graduate Scholarship Directory\n• AI CV refiner with institutional hiring manager benchmark scoring\n• Direct executive messaging with certified HR partners',
    features: [
      '100% verified employer credentials with no ghost job listings',
      'Transparent base compensation and equity transparency',
      'One-click verified profile applications with cryptographic diplomas',
      'Mentorship circles with seasoned corporate executives'
    ],
    screenshots: [
      {
        title: 'Verified Career Ladder',
        subtitle: 'Institutional executive and technical placement pipelines',
        bgGradient: 'from-emerald-950 to-slate-900'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  },
  {
    id: 'pamsika-real-estate',
    name: 'Pa_mSiKa Real Estate Hub',
    shortTagline: 'Verified land titles, luxury developments & commercial leases',
    category: 'Enterprise',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 4.8,
    reviewCount: '37K',
    downloads: '290K+',
    size: '64.5 MB',
    version: '3.1.0',
    iconBg: 'from-[#6366f1] to-[#a855f7]',
    iconImage: '/src/assets/images/real_estate_showcase_1793984856794.jpg',
    platforms: ['iOS', 'Android', 'macOS', 'Windows'],
    description:
      'Browse premier residential estates, commercial office towers, and surveyed agricultural parcels. Every listing features verified title documentation, cadastral surveys, and escrow deed conveyancing.',
    whatsNew:
      '• High-resolution drone cadastral overlays on all prime land parcels\n• Direct mortgage calculator with partner commercial banks\n• Schedule on-site VIP chauffeured inspection tours',
    features: [
      'Immutable title deed attestations eliminate double-allocation fraud',
      'Interactive 3D architectural floorplans and virtual tours',
      'Institutional commercial lease management and rent distribution',
      'Full legal escrow handled by licensed conveyancers'
    ],
    screenshots: [
      {
        title: 'Verified Land & Estates',
        subtitle: 'Cadastral drone surveys with authenticated deed registries',
        bgGradient: 'from-indigo-950 to-slate-900'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  },
  {
    id: 'pamsika-motors',
    name: 'Pa_mSiKa Motors',
    shortTagline: 'Certified vehicle marketplace, fleet finance & inspection reports',
    category: 'Mobility',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 4.8,
    reviewCount: '29K',
    downloads: '210K+',
    size: '51.2 MB',
    version: '2.4.3',
    iconBg: 'from-[#ec4899] to-[#8b5cf6]',
    iconImage: '/src/assets/images/motors_showcase_1793984858279.jpg',
    platforms: ['iOS', 'Android', 'macOS', 'Windows'],
    description:
      'Discover certified pre-owned vehicles, luxury imports, motorcycles, and commercial transport fleet. Every vehicle undergoes a strict 150-point mechanical diagnostic with guaranteed title clearance.',
    whatsNew:
      '• New hybrid and EV charging network locator across major corridors\n• Instant trade-in valuation calculator with guaranteed buyback quotes\n• Comprehensive vehicle diagnostic history PDF exports',
    features: [
      '150-point certified diagnostic report on engine, chassis, and electronics',
      'Pre-approved asset financing with competitive fixed-rate plans',
      'Turnkey customs clearance and registration plate issuance',
      'Optional 12-month bumper-to-bumper mechanical warranty package'
    ],
    screenshots: [
      {
        title: 'Certified Mobility Fleet',
        subtitle: 'Diagnostic engine telemetry and nationwide title transfer',
        bgGradient: 'from-pink-950 to-purple-950'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  },
  {
    id: 'pamsika-electronics',
    name: 'Pa_mSiKa Electronics Store',
    shortTagline: 'Authorized tech distributor with official 24-month warranties',
    category: 'Lifestyle',
    developer: 'Pa_mSiKa Holdings Ltd.',
    isVerified: true,
    rating: 4.9,
    reviewCount: '115K',
    downloads: '1.1M+',
    size: '46.0 MB',
    version: '3.5.0',
    iconBg: 'from-[#3b82f6] to-[#1d4ed8]',
    iconImage: '/src/assets/images/electronics_showcase_1793984857201.jpg',
    platforms: ['iOS', 'Android', 'macOS', 'Windows'],
    description:
      'Shop guaranteed authentic laptops, smartphones, enterprise servers, and smart home IoT. Official authorized regional distribution with direct manufacturer replacement warranties.',
    whatsNew:
      '• Flagship M4 laptops and latest 5G smartphones in stock\n• Corporate batch purchase portal with volume tier discounts\n• Same-day courier dispatch in major metropolitan hubs',
    features: [
      'Official factory-sealed hardware with serial warranty registration',
      'Comprehensive accidental damage protection add-ons available',
      'Exclusive device trade-in credit toward new flagship upgrades',
      'Dedicated institutional IT procurement and deployment support'
    ],
    screenshots: [
      {
        title: 'Flagship Technology Hub',
        subtitle: 'Certified factory-direct hardware with guaranteed warranties',
        bgGradient: 'from-blue-950 to-indigo-950'
      }
    ],
    downloadUrl: 'https://pa-msika.onrender.com/'
  }
];
