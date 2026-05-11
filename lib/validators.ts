import { z } from 'zod';
import {
  JOB_CATEGORIES,
  JOB_TYPES,
  SALARY_PERIODS,
  ZAMBOANGA_BARANGAYS,
} from './constants';

const categorySlugs = JOB_CATEGORIES.map((c) => c.slug) as [string, ...string[]];
const jobTypeValues = JOB_TYPES.map((t) => t.value) as [string, ...string[]];
const salaryPeriodValues = SALARY_PERIODS.map((p) => p.value) as [string, ...string[]];

const phPhone = z
  .string()
  .trim()
  .regex(/^(?:\+?63|0)9\d{9}$/, 'Enter a valid PH mobile number (e.g. 09171234567)');

// ── Auth ──────────────────────────────────────────────────────────────────
export const signUpSeekerSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Enter your full name'),
    email: z.string().trim().toLowerCase().email('Enter a valid email'),
    phone: phPhone,
    barangay: z.enum(ZAMBOANGA_BARANGAYS, { message: 'Pick a barangay' }),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirm_password: z.string(),
    accept_terms: z
      .boolean()
      .refine((v) => v === true, { message: 'You must accept the terms' }),
  })
  .refine((d) => d.password === d.confirm_password, {
    path: ['confirm_password'],
    message: 'Passwords do not match',
  });

export const signUpEmployerSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Enter your contact name'),
    company_name: z.string().trim().min(2, 'Enter your business or organisation name'),
    email: z.string().trim().toLowerCase().email('Enter a valid email'),
    phone: phPhone,
    barangay: z.enum(ZAMBOANGA_BARANGAYS, { message: 'Pick a barangay' }),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirm_password: z.string(),
    accept_terms: z
      .boolean()
      .refine((v) => v === true, { message: 'You must accept the terms' }),
  })
  .refine((d) => d.password === d.confirm_password, {
    path: ['confirm_password'],
    message: 'Passwords do not match',
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Use at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    path: ['confirm_password'],
    message: 'Passwords do not match',
  });

// ── Onboarding ────────────────────────────────────────────────────────────
export const seekerOnboardingSchema = z.object({
  headline: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1)).max(20),
  experience: z.string().trim().max(2000).optional(),
  education: z.string().trim().max(2000).optional(),
  preferred_categories: z
    .array(z.enum(categorySlugs))
    .min(1, 'Pick at least one category you are interested in'),
  preferred_job_types: z.array(z.enum(jobTypeValues)).min(1, 'Pick at least one job type'),
  portfolio_url: z.string().trim().url('Invalid URL').optional().or(z.literal('')),
});

export const employerOnboardingSchema = z.object({
  company_description: z.string().trim().max(2000).min(20, 'Describe your business briefly'),
  website: z.string().trim().url('Invalid URL').optional().or(z.literal('')),
  industry: z.string().trim().max(80).optional(),
});

// ── Profile editors ───────────────────────────────────────────────────────
export const seekerProfileSchema = seekerOnboardingSchema.extend({
  full_name: z.string().trim().min(2),
  phone: phPhone,
  barangay: z.enum(ZAMBOANGA_BARANGAYS),
  bio: z.string().trim().max(500).optional(),
});

export const employerProfileSchema = employerOnboardingSchema.extend({
  full_name: z.string().trim().min(2),
  company_name: z.string().trim().min(2),
  phone: phPhone,
  barangay: z.enum(ZAMBOANGA_BARANGAYS),
});

// ── Job posting ───────────────────────────────────────────────────────────
export const jobPostSchema = z
  .object({
    title: z.string().trim().min(4, 'Job title is required').max(120),
    category: z.enum(categorySlugs),
    subcategory: z.string().trim().min(1, 'Pick a subcategory'),
    job_type: z.enum(jobTypeValues),
    description: z.string().trim().min(40, 'Provide a meaningful description').max(5000),
    requirements: z.string().trim().max(3000).optional(),
    barangay: z.enum(ZAMBOANGA_BARANGAYS).optional(),
    is_remote: z.boolean().default(false),
    salary_min: z.coerce.number().nonnegative().optional(),
    salary_max: z.coerce.number().nonnegative().optional(),
    salary_period: z.enum(salaryPeriodValues).optional(),
    is_urgent: z.boolean().default(false),
  })
  .refine(
    (d) =>
      d.salary_min === undefined ||
      d.salary_max === undefined ||
      d.salary_min <= d.salary_max,
    { path: ['salary_max'], message: 'Maximum must be greater than or equal to minimum' },
  )
  .refine((d) => d.is_remote || !!d.barangay, {
    path: ['barangay'],
    message: 'Choose a barangay or mark the job as remote',
  });

// ── Application ───────────────────────────────────────────────────────────
export const applicationSchema = z.object({
  job_id: z.string().uuid(),
  cover_letter: z.string().trim().max(3000).optional(),
});

export const applicationStatusSchema = z.object({
  application_id: z.string().uuid(),
  status: z.enum(['pending', 'reviewed', 'shortlisted', 'hired', 'rejected']),
  status_note: z.string().trim().max(1000).optional(),
});

// ── Review ────────────────────────────────────────────────────────────────
export const reviewSchema = z.object({
  reviewee_id: z.string().uuid(),
  job_id: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});

// ── Transaction (proof of payment / hiring confirmation) ──────────────────
export const transactionSchema = z.object({
  job_id: z.string().uuid(),
  application_id: z.string().uuid(),
  seeker_id: z.string().uuid(),
  type: z.enum(['proof_of_payment', 'hiring_confirmation']),
  amount: z.coerce.number().nonnegative().optional(),
  notes: z.string().trim().max(1000).optional(),
});

// ── Report ────────────────────────────────────────────────────────────────
export const reportSchema = z.object({
  subject_type: z.enum(['user', 'job', 'application']),
  subject_id: z.string().uuid(),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(2000).optional(),
});
