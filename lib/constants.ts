/**
 * App-wide constants. Centralised so the UI, validators, and migrations
 * all reference the same canonical list.
 *
 * The job category structure mirrors the docx Scope (§ 1.3.1):
 *   – Digital & Creative
 *   – Service Industry
 *   – Blue-Collar & Skilled Trades
 *   – White-Collar & Admin
 */

export const JOB_CATEGORIES = [
  {
    slug: 'digital',
    title: 'Digital & Creative',
    short: 'Digital',
    description: 'Programming, Writing, Graphic Design, Virtual Assistance',
    color: 'bg-[#0F766E]/10 text-[#0F766E]',
    accent: '#0F766E',
    subcategories: [
      'Programming & Development',
      'Writing & Translation',
      'Graphic Design',
      'Virtual Assistance',
      'Video & Animation',
      'Digital Marketing',
    ],
  },
  {
    slug: 'service',
    title: 'Service Industry',
    short: 'Service',
    description: 'Cashiers, Waitstaff, Sales Associates, Customer Service',
    color: 'bg-[#F97316]/10 text-[#F97316]',
    accent: '#F97316',
    subcategories: [
      'Cashier',
      'Waitstaff / Server',
      'Sales Associate',
      'Customer Service',
      'Barista',
      'Cook / Kitchen Crew',
    ],
  },
  {
    slug: 'blue_collar',
    title: 'Blue-Collar & Skilled Trades',
    short: 'Skilled Trades',
    description: 'Construction, Electricians, Drivers, Movers, Cleaners',
    color: 'bg-[#EAB308]/10 text-[#EAB308]',
    accent: '#EAB308',
    subcategories: [
      'Construction Worker',
      'Electrician',
      'Plumber',
      'Driver',
      'Mover / Hauler',
      'Cleaner / Housekeeping',
      'Mechanic',
    ],
  },
  {
    slug: 'white_collar',
    title: 'White-Collar & Admin',
    short: 'Office & Admin',
    description: 'Office Clerks, Data Encoders, Accountants, HR Assistants',
    color: 'bg-[#2563EB]/10 text-[#2563EB]',
    accent: '#2563EB',
    subcategories: [
      'Office Clerk',
      'Data Encoder',
      'Accountant / Bookkeeper',
      'HR Assistant',
      'Receptionist',
      'Admin Assistant',
    ],
  },
] as const;

export type JobCategorySlug = (typeof JOB_CATEGORIES)[number]['slug'];

export const JOB_TYPES = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'gig', label: 'Gig / One-off' },
] as const;

export const SALARY_PERIODS = [
  { value: 'hour', label: 'per hour', short: '/hr' },
  { value: 'day', label: 'per day', short: '/day' },
  { value: 'week', label: 'per week', short: '/wk' },
  { value: 'month', label: 'per month', short: '/mo' },
  { value: 'project', label: 'per project', short: '/project' },
] as const;

export const APPLICATION_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-amber-100 text-amber-800' },
  { value: 'reviewed', label: 'Reviewed', color: 'bg-blue-100 text-blue-800' },
  { value: 'shortlisted', label: 'Shortlisted', color: 'bg-violet-100 text-violet-800' },
  { value: 'hired', label: 'Hired', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'rejected', label: 'Rejected', color: 'bg-rose-100 text-rose-800' },
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]['value'];

/**
 * Official list of barangays in Zamboanga City.
 * Source: Zamboanga City government.
 * Trimmed to the most populated/searched ones; the full ~98 barangays
 * exist but most users will recognise these.
 */
export const ZAMBOANGA_BARANGAYS = [
  'Ayala',
  'Baliwasan',
  'Boalan',
  'Bolong',
  'Buenavista',
  'Bunguiao',
  'Busay',
  'Cabaluay',
  'Cabatangan',
  'Calabasa',
  'Calarian',
  'Camino Nuevo',
  'Campo Islam',
  'Canelar',
  'Capisan',
  'Curuan',
  'Divisoria',
  'Guisao',
  'Guiwan',
  'La Paz',
  'Labuan',
  'Landang Gua',
  'Landang Laum',
  'Lapakan',
  'Latuan',
  'Licomo',
  'Limaong',
  'Limpapa',
  'Lubigan',
  'Lumayang',
  'Lumbangan',
  'Lunzuran',
  'Maasin',
  'Malagutay',
  'Mampang',
  'Manalipa',
  'Mangusu',
  'Manicahan',
  'Mariki',
  'Mercedes',
  'Muti',
  'Pamucutan',
  'Panubigan',
  'Pasilmanta',
  'Pasonanca',
  'Patalon',
  'Putik',
  'Quiniput',
  'Recodo',
  'Rio Hondo',
  'Salaan',
  'San Jose Cawa-Cawa',
  'San Jose Gusu',
  'San Roque',
  'Sangali',
  'Santa Barbara',
  'Santa Catalina',
  'Santa Maria',
  'Santo Niño',
  'Sibulao',
  'Sinubung',
  'Sinunoc',
  'Tagasilay',
  'Taguiti',
  'Talabaan',
  'Talisayan',
  'Talon-Talon',
  'Taluksangay',
  'Tetuan',
  'Tictapul',
  'Tigbalabag',
  'Tigtabon',
  'Tolosa',
  'Tugbungan',
  'Tulungatung',
  'Tumaga',
  'Tumalutab',
  'Tumitus',
  'Victoria',
  'Vitali',
  'Zambowood',
  'Zone I',
  'Zone II',
  'Zone III',
  'Zone IV',
] as const;

export type Barangay = (typeof ZAMBOANGA_BARANGAYS)[number];
