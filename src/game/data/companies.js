// Four fictional IT companies. All names are invented for this game.
// vacancies = how many open seats each career role has at that company.
export const COMPANIES = [
  {
    id: 'nexora',
    name: 'Nexora Technologies',
    tagline: 'Cloud products for global banks',
    description:
      'A fast-growing product company building cloud platforms for banks and fintech startups. Strong mentorship and modern tools.',
    culture: 'Fast-paced, mentorship-driven, Friday demo sessions.',
    officeStyle: 'Glass walls, neon accents, open floor plan.',
    reputation: 82,
    salaryMultiplier: 1.15,
    accent: '#ff3ea5',
    logo: { shape: 'hex', mark: 'NX' },
    vacancies: { support: 3, system: 2, network: 2, process: 4 },
  },
  {
    id: 'cloudcore',
    name: 'CloudCore Solutions',
    tagline: 'Managed cloud and hosting services',
    description:
      'A managed IT services provider running infrastructure for mid-size retailers. Process-heavy, very structured, great for learning ITIL.',
    culture: 'Structured, process-driven, strong documentation habits.',
    officeStyle: 'Calm blue palette, quiet zones, server-heavy floor.',
    reputation: 76,
    salaryMultiplier: 1.05,
    accent: '#29d4ff',
    logo: { shape: 'circle', mark: 'CC' },
    vacancies: { support: 4, system: 2, network: 0, process: 2 },
  },
  {
    id: 'bytebridge',
    name: 'ByteBridge Systems',
    tagline: 'Networking and security for enterprises',
    description:
      'Builds and maintains enterprise networks across several cities. Known for a strong network engineering team.',
    culture: 'Technical, on-call rotations, certification support.',
    officeStyle: 'Amber lighting, network lab, cable-rich ceilings.',
    reputation: 70,
    salaryMultiplier: 1.0,
    accent: '#ffb020',
    logo: { shape: 'diamond', mark: 'BB' },
    vacancies: { support: 2, system: 0, network: 3, process: 2 },
  },
  {
    id: 'vertex',
    name: 'Vertex IT Services',
    tagline: 'Helpdesk and business operations',
    description:
      'A service desk company supporting customers of many clients. Great for people who love helping users and improving processes.',
    culture: 'Customer-first, shift-friendly, recognition programs.',
    officeStyle: 'Bright green accents, big helpdesk bay, lounge area.',
    reputation: 64,
    salaryMultiplier: 0.92,
    accent: '#7cff6b',
    logo: { shape: 'square', mark: 'V' },
    vacancies: { support: 3, system: 1, network: 1, process: 3 },
  },
];

export function getCompany(id) {
  return COMPANIES.find((c) => c.id === id) || null;
}
