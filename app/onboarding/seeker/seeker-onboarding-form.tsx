'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X, Upload, FileText, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';
import { seekerOnboardingSchema } from '@/lib/validators';
import { JOB_CATEGORIES, JOB_TYPES } from '@/lib/constants';
import type { JobCategory, JobType } from '@/types/database';
import type { z } from 'zod';

type FormValues = z.infer<typeof seekerOnboardingSchema>;

export function SeekerOnboardingForm({
  initial,
}: {
  initial: {
    headline: string;
    skills: string[];
    experience: string;
    education: string;
    preferred_categories: FormValues['preferred_categories'];
    preferred_job_types: FormValues['preferred_job_types'];
    portfolio_url: string;
  };
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(seekerOnboardingSchema),
    defaultValues: {
      headline: initial.headline,
      skills: initial.skills,
      experience: initial.experience,
      education: initial.education,
      preferred_categories: initial.preferred_categories,
      preferred_job_types: initial.preferred_job_types,
      portfolio_url: initial.portfolio_url,
    },
  });

  const skills = watch('skills');
  const categories = watch('preferred_categories');
  const jobTypes = watch('preferred_job_types');

  const addSkill = () => {
    const v = skillInput.trim();
    if (!v) return;
    if (skills.includes(v)) {
      setSkillInput('');
      return;
    }
    setValue('skills', [...skills, v].slice(0, 20));
    setSkillInput('');
  };

  const toggleCategory = (slug: FormValues['preferred_categories'][number]) => {
    setValue(
      'preferred_categories',
      categories.includes(slug)
        ? categories.filter((c) => c !== slug)
        : [...categories, slug],
    );
  };

  const toggleJobType = (value: FormValues['preferred_job_types'][number]) => {
    setValue(
      'preferred_job_types',
      jobTypes.includes(value) ? jobTypes.filter((t) => t !== value) : [...jobTypes, value],
    );
  };

  const uploadResume = async (file: File) => {
    setResumeUploading(true);
    const supabase = createClient();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast.error('Not signed in');
      setResumeUploading(false);
      return;
    }
    const path = `${u.user.id}/resume-${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from('resumes').upload(path, file, {
      cacheControl: '3600',
      upsert: true,
    });
    setResumeUploading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setResumeUrl(path);
    toast.success('Resume uploaded');
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    const supabase = createClient();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setSaving(false);
      toast.error('Not signed in');
      return;
    }
    const { error } = await supabase.from('seeker_profiles').upsert({
      id: u.user.id,
      headline: values.headline || null,
      skills: values.skills,
      experience: values.experience || null,
      education: values.education || null,
      preferred_categories: values.preferred_categories as JobCategory[],
      preferred_job_types: values.preferred_job_types as JobType[],
      portfolio_url: values.portfolio_url || null,
      resume_url: resumeUrl ?? undefined,
      onboarded: true,
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("You're all set!");
    router.push('/dashboard/seeker');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="headline">Headline</Label>
        <Input
          id="headline"
          placeholder="e.g. Experienced Cashier with 3 years in retail"
          {...register('headline')}
        />
        <p className="text-xs text-[#6B7280]">A short tagline that appears under your name.</p>
      </div>

      <div className="space-y-2">
        <Label>Categories you want to work in</Label>
        <div className="grid grid-cols-2 gap-2">
          {JOB_CATEGORIES.map((cat) => {
            const active = categories.includes(cat.slug);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => toggleCategory(cat.slug)}
                className={`flex items-start gap-3 p-3 rounded-2xl border text-left transition-all ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E]/5'
                    : 'border-[rgba(11,27,43,0.08)] hover:border-[rgba(11,27,43,0.2)]'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.color}`}>
                  {active ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-[#0B1B2B]">{cat.title}</p>
                  <p className="text-xs text-[#6B7280] line-clamp-2">{cat.description}</p>
                </div>
              </button>
            );
          })}
        </div>
        {errors.preferred_categories && (
          <p className="text-xs text-[#DC2626]">{errors.preferred_categories.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Job types you&rsquo;re open to</Label>
        <div className="flex flex-wrap gap-2">
          {JOB_TYPES.map((t) => {
            const active = jobTypes.includes(t.value);
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => toggleJobType(t.value)}
                className={`px-4 py-2 rounded-full text-sm border transition-all ${
                  active
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-white text-[#0B1B2B] border-[rgba(11,27,43,0.1)] hover:border-[rgba(11,27,43,0.3)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        {errors.preferred_job_types && (
          <p className="text-xs text-[#DC2626]">{errors.preferred_job_types.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">Skills</Label>
        <div className="flex gap-2">
          <Input
            id="skills"
            placeholder="Add a skill (e.g. POS systems, AutoCAD, English)"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSkill();
              }
            }}
          />
          <Button type="button" onClick={addSkill} variant="outline">
            Add
          </Button>
        </div>
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((s) => (
              <Badge key={s} variant="muted" className="pr-1 gap-1">
                {s}
                <button
                  type="button"
                  onClick={() => setValue('skills', skills.filter((x) => x !== s))}
                  className="hover:bg-black/10 rounded-full p-0.5"
                  aria-label={`Remove ${s}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="experience">Experience</Label>
        <Textarea
          id="experience"
          rows={4}
          placeholder="Briefly summarise your work experience…"
          {...register('experience')}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="education">Education</Label>
        <Textarea
          id="education"
          rows={3}
          placeholder="Schools attended, courses, certifications…"
          {...register('education')}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="portfolio_url">Portfolio / LinkedIn / Facebook (optional)</Label>
        <Input id="portfolio_url" placeholder="https://" {...register('portfolio_url')} />
        {errors.portfolio_url && (
          <p className="text-xs text-[#DC2626]">{errors.portfolio_url.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Resume (optional)</Label>
        <Card className="p-4 border-dashed">
          {resumeUrl ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#0B1B2B] truncate">
                  Resume uploaded
                </p>
                <p className="text-xs text-[#6B7280] truncate">{resumeUrl}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setResumeUrl(null)}
              >
                Remove
              </Button>
            </div>
          ) : (
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-[#F3F4F6] text-[#6B7280] flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#0B1B2B]">
                  {resumeUploading ? 'Uploading…' : 'Click to upload (.pdf, .doc, .docx)'}
                </p>
                <p className="text-xs text-[#6B7280]">Max 10 MB</p>
              </div>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                disabled={resumeUploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadResume(f);
                }}
              />
            </label>
          )}
        </Card>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? 'Saving…' : 'Finish setup'}
        </Button>
      </div>
    </form>
  );
}
