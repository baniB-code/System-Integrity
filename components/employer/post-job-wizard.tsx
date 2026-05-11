'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronLeft, ChevronRight, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { jobPostSchema } from '@/lib/validators';
import {
  JOB_CATEGORIES,
  JOB_TYPES,
  SALARY_PERIODS,
  ZAMBOANGA_BARANGAYS,
  type JobCategorySlug,
} from '@/lib/constants';
import type { z } from 'zod';
import type {
  JobCategory,
  JobType,
  SalaryPeriod,
} from '@/types/database';

type FormValues = z.infer<typeof jobPostSchema>;

const STEPS = [
  { id: 1, label: 'Category' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Compensation' },
  { id: 4, label: 'Review & publish' },
];

export function PostJobWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(jobPostSchema),
    defaultValues: {
      title: '',
      category: 'service' as JobCategorySlug,
      subcategory: '',
      job_type: 'full_time',
      description: '',
      requirements: '',
      is_remote: false,
      is_urgent: false,
    },
  });

  const values = watch();
  const category = JOB_CATEGORIES.find((c) => c.slug === values.category);

  const next = async () => {
    const fields: (keyof FormValues)[][] = [
      ['category', 'subcategory'],
      ['title', 'description', 'job_type', 'is_remote', 'barangay'],
      ['salary_min', 'salary_max', 'salary_period'],
      [],
    ];
    const ok = await trigger(fields[step - 1] as Parameters<typeof trigger>[0]);
    if (!ok) return;
    setStep((s) => Math.min(s + 1, STEPS.length));
  };

  const prev = () => setStep((s) => Math.max(s - 1, 1));

  const onSubmit = async (v: FormValues) => {
    setSubmitting(true);
    const supabase = createClient();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setSubmitting(false);
      toast.error('Not signed in');
      return;
    }
    const { data, error } = await supabase
      .from('jobs')
      .insert({
        employer_id: u.user.id,
        title: v.title,
        description: v.description,
        requirements: v.requirements || null,
        category: v.category as JobCategory,
        subcategory: v.subcategory,
        job_type: v.job_type as JobType,
        is_remote: v.is_remote,
        barangay: v.barangay ?? null,
        salary_min: v.salary_min ?? null,
        salary_max: v.salary_max ?? null,
        salary_period: (v.salary_period as SalaryPeriod | undefined) ?? null,
        is_urgent: v.is_urgent,
        status: 'open',
      })
      .select('id')
      .single();
    setSubmitting(false);
    if (error || !data) {
      toast.error(error?.message ?? 'Could not publish job');
      return;
    }
    toast.success('Job published!');
    router.push(`/dashboard/employer/jobs/${data.id}/applicants`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Stepper */}
      <ol className="grid grid-cols-4 gap-2 mb-2">
        {STEPS.map((s) => {
          const status =
            s.id < step ? 'done' : s.id === step ? 'active' : 'pending';
          return (
            <li key={s.id} className="flex flex-col items-center">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold',
                  status === 'active'
                    ? 'bg-[#0F766E] text-white'
                    : status === 'done'
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#F3F4F6] text-[#6B7280]',
                )}
              >
                {status === 'done' ? <Check className="w-4 h-4" /> : s.id}
              </div>
              <span
                className={cn(
                  'text-[10px] mt-1.5 uppercase tracking-wider hidden sm:block',
                  status === 'active' ? 'text-[#0F766E] font-semibold' : 'text-[#6B7280]',
                )}
              >
                {s.label}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Step 1 — category & subcategory */}
      {step === 1 && (
        <section className="space-y-5">
          <div className="space-y-2">
            <Label>Job category</Label>
            <div className="grid grid-cols-2 gap-3">
              {JOB_CATEGORIES.map((c) => {
                const active = values.category === c.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setValue('category', c.slug, { shouldValidate: true })}
                    className={cn(
                      'p-4 rounded-2xl border text-left transition-all',
                      active
                        ? 'border-[#0F766E] bg-[#0F766E]/5'
                        : 'border-[rgba(11,27,43,0.08)] hover:border-[rgba(11,27,43,0.2)]',
                    )}
                  >
                    <div className={`w-10 h-10 rounded-xl mb-2 flex items-center justify-center ${c.color}`}>
                      <span className="text-xs font-bold">{c.short[0]}</span>
                    </div>
                    <p className="font-medium text-sm text-[#0B1B2B]">{c.title}</p>
                    <p className="text-xs text-[#6B7280] mt-1">{c.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subcategory">Subcategory</Label>
            <Select
              value={values.subcategory}
              onValueChange={(v) => setValue('subcategory', v, { shouldValidate: true })}
            >
              <SelectTrigger id="subcategory">
                <SelectValue placeholder="Choose subcategory" />
              </SelectTrigger>
              <SelectContent>
                {category?.subcategories.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.subcategory && (
              <p className="text-xs text-[#DC2626]">{errors.subcategory.message}</p>
            )}
          </div>
        </section>
      )}

      {/* Step 2 — details */}
      {step === 2 && (
        <section className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Job title</Label>
            <Input
              id="title"
              placeholder="e.g. Senior Cashier — Day shift"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-xs text-[#DC2626]">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="job_type">Job type</Label>
              <Select
                value={values.job_type}
                onValueChange={(v) => setValue('job_type', v as JobType)}
              >
                <SelectTrigger id="job_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {JOB_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="barangay">Barangay (work location)</Label>
              <Select
                value={values.barangay ?? ''}
                onValueChange={(v) => setValue('barangay', v as FormValues['barangay'])}
                disabled={values.is_remote}
              >
                <SelectTrigger id="barangay">
                  <SelectValue placeholder={values.is_remote ? 'Remote' : 'Choose barangay'} />
                </SelectTrigger>
                <SelectContent>
                  {ZAMBOANGA_BARANGAYS.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.barangay && (
                <p className="text-xs text-[#DC2626]">{errors.barangay.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#F3F4F6] px-4 py-3">
            <div className="flex items-center gap-3">
              <Wifi className="w-5 h-5 text-[#0F766E]" />
              <div>
                <p className="text-sm font-medium text-[#0B1B2B]">Remote work allowed</p>
                <p className="text-xs text-[#6B7280]">
                  Toggle on for digital and virtual-assistant jobs.
                </p>
              </div>
            </div>
            <Switch
              checked={values.is_remote}
              onCheckedChange={(v) => setValue('is_remote', v)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Job description</Label>
            <Textarea
              id="description"
              rows={6}
              placeholder="What will the new hire do day-to-day?"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-[#DC2626]">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements">Requirements (optional)</Label>
            <Textarea
              id="requirements"
              rows={4}
              placeholder="Qualifications, experience, schedule…"
              {...register('requirements')}
            />
          </div>
        </section>
      )}

      {/* Step 3 — compensation */}
      {step === 3 && (
        <section className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="salary_min">Minimum (₱)</Label>
              <Input
                id="salary_min"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="15000"
                {...register('salary_min')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salary_max">Maximum (₱)</Label>
              <Input
                id="salary_max"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="20000"
                {...register('salary_max')}
              />
              {errors.salary_max && (
                <p className="text-xs text-[#DC2626]">{errors.salary_max.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="salary_period">Period</Label>
              <Select
                value={values.salary_period ?? ''}
                onValueChange={(v) =>
                  setValue('salary_period', v as FormValues['salary_period'])
                }
              >
                <SelectTrigger id="salary_period">
                  <SelectValue placeholder="Per…" />
                </SelectTrigger>
                <SelectContent>
                  {SALARY_PERIODS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#F97316]/5 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-[#0B1B2B]">Mark as urgent hire</p>
              <p className="text-xs text-[#6B7280]">
                Highlights your post with an &ldquo;Urgent&rdquo; badge for 7 days.
              </p>
            </div>
            <Switch
              checked={values.is_urgent}
              onCheckedChange={(v) => setValue('is_urgent', v)}
            />
          </div>

          <p className="text-xs text-[#6B7280]">
            Compensation is optional but listings with salary info get{' '}
            <strong>2.5× more applicants</strong>.
          </p>
        </section>
      )}

      {/* Step 4 — review */}
      {step === 4 && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[rgba(11,27,43,0.08)] p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{category?.short}</Badge>
              <Badge variant="muted">{values.subcategory}</Badge>
              <Badge variant="muted">
                {JOB_TYPES.find((t) => t.value === values.job_type)?.label}
              </Badge>
              {values.is_urgent && <Badge variant="warning">Urgent</Badge>}
              {values.is_remote && <Badge variant="info">Remote</Badge>}
            </div>
            <h3 className="font-display text-xl font-semibold text-[#0B1B2B]">{values.title}</h3>
            <p className="text-sm text-[#6B7280]">
              {values.is_remote
                ? 'Remote · Zamboanga City'
                : `${values.barangay ? values.barangay + ', ' : ''}Zamboanga City`}
            </p>
            {(values.salary_min || values.salary_max) && (
              <p className="text-sm font-semibold text-[#0F766E]">
                ₱{values.salary_min?.toLocaleString() ?? ''}
                {values.salary_max ? ` – ₱${values.salary_max.toLocaleString()}` : ''}{' '}
                {values.salary_period && `/${values.salary_period}`}
              </p>
            )}
            <p className="text-sm text-[#0B1B2B] whitespace-pre-wrap pt-2 border-t border-[rgba(11,27,43,0.06)]">
              {values.description}
            </p>
            {values.requirements && (
              <>
                <p className="text-xs uppercase tracking-wider text-[#6B7280] pt-2">
                  Requirements
                </p>
                <p className="text-sm text-[#0B1B2B] whitespace-pre-wrap">
                  {values.requirements}
                </p>
              </>
            )}
          </div>
          <p className="text-xs text-[#6B7280]">
            Publishing will make this job visible on the public board and seekers can apply
            immediately.
          </p>
        </section>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <Button
          type="button"
          variant="ghost"
          onClick={prev}
          disabled={step === 1}
          className={cn(step === 1 && 'invisible')}
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </Button>
        {step < STEPS.length ? (
          <Button type="button" variant="primary" onClick={next}>
            Continue <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button type="submit" variant="accent" disabled={submitting}>
            {submitting ? 'Publishing…' : 'Publish job'}
          </Button>
        )}
      </div>
    </form>
  );
}
