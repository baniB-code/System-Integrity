'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { seekerProfileSchema } from '@/lib/validators';
import { JOB_CATEGORIES, JOB_TYPES, ZAMBOANGA_BARANGAYS } from '@/lib/constants';
import type { Profile, SeekerProfile, JobCategory, JobType } from '@/types/database';
import type { z } from 'zod';

type FormValues = z.infer<typeof seekerProfileSchema>;

export function SeekerProfileForm({
  profile,
  seekerProfile,
}: {
  profile: Profile;
  seekerProfile: SeekerProfile;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(seekerProfileSchema),
    defaultValues: {
      full_name: profile.full_name,
      phone: profile.phone ?? '',
      barangay: profile.barangay as FormValues['barangay'],
      bio: profile.bio ?? '',
      headline: seekerProfile.headline ?? '',
      skills: seekerProfile.skills,
      experience: seekerProfile.experience ?? '',
      education: seekerProfile.education ?? '',
      preferred_categories: seekerProfile.preferred_categories,
      preferred_job_types: seekerProfile.preferred_job_types,
      portfolio_url: seekerProfile.portfolio_url ?? '',
    },
  });

  const skills = watch('skills') ?? [];
  const cats = watch('preferred_categories') ?? [];
  const types = watch('preferred_job_types') ?? [];
  const barangay = watch('barangay');

  const addSkill = () => {
    const v = skillInput.trim();
    if (!v || skills.includes(v)) return;
    setValue('skills', [...skills, v].slice(0, 20));
    setSkillInput('');
  };

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    const supabase = createClient();
    const [{ error: pErr }, { error: spErr }] = await Promise.all([
      supabase
        .from('profiles')
        .update({
          full_name: values.full_name,
          phone: values.phone,
          barangay: values.barangay,
          bio: values.bio || null,
        })
        .eq('id', profile.id),
      supabase
        .from('seeker_profiles')
        .update({
          headline: values.headline || null,
          skills: values.skills,
          experience: values.experience || null,
          education: values.education || null,
          preferred_categories: values.preferred_categories as JobCategory[],
          preferred_job_types: values.preferred_job_types as JobType[],
          portfolio_url: values.portfolio_url || null,
        })
        .eq('id', profile.id),
    ]);
    setSaving(false);
    if (pErr || spErr) {
      toast.error(pErr?.message || spErr?.message || 'Could not save');
      return;
    }
    toast.success('Profile saved');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="space-y-4">
        <h2 className="font-semibold text-[#0B1B2B] text-sm uppercase tracking-wider">
          Personal
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="full_name">Full name</Label>
            <Input id="full_name" {...register('full_name')} />
            {errors.full_name && (
              <p className="text-xs text-[#DC2626]">{errors.full_name.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Mobile number</Label>
            <Input id="phone" {...register('phone')} />
            {errors.phone && <p className="text-xs text-[#DC2626]">{errors.phone.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="barangay">Barangay</Label>
            <Select
              value={barangay ?? ''}
              onValueChange={(v) => setValue('barangay', v as FormValues['barangay'])}
            >
              <SelectTrigger id="barangay">
                <SelectValue placeholder="Choose your barangay" />
              </SelectTrigger>
              <SelectContent>
                {ZAMBOANGA_BARANGAYS.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" rows={3} {...register('bio')} />
          </div>
        </div>
      </section>

      <section className="space-y-4 pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <h2 className="font-semibold text-[#0B1B2B] text-sm uppercase tracking-wider">
          Work
        </h2>
        <div className="space-y-1.5">
          <Label htmlFor="headline">Headline</Label>
          <Input id="headline" {...register('headline')} />
        </div>

        <div className="space-y-1.5">
          <Label>Skills</Label>
          <div className="flex gap-2">
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add a skill"
            />
            <Button type="button" variant="outline" onClick={addSkill}>
              Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {skills.map((s) => (
                <Badge key={s} variant="muted" className="gap-1 pr-1">
                  {s}
                  <button
                    type="button"
                    onClick={() => setValue('skills', skills.filter((x) => x !== s))}
                    className="hover:bg-black/10 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="experience">Experience</Label>
          <Textarea id="experience" rows={4} {...register('experience')} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="education">Education</Label>
          <Textarea id="education" rows={3} {...register('education')} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="portfolio_url">Portfolio URL</Label>
          <Input id="portfolio_url" placeholder="https://" {...register('portfolio_url')} />
          {errors.portfolio_url && (
            <p className="text-xs text-[#DC2626]">{errors.portfolio_url.message}</p>
          )}
        </div>
      </section>

      <section className="space-y-4 pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <h2 className="font-semibold text-[#0B1B2B] text-sm uppercase tracking-wider">
          Preferences
        </h2>
        <div>
          <Label className="block mb-2">Preferred categories</Label>
          <div className="flex flex-wrap gap-2">
            {JOB_CATEGORIES.map((c) => {
              const active = cats.includes(c.slug);
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() =>
                    setValue(
                      'preferred_categories',
                      active ? cats.filter((x) => x !== c.slug) : [...cats, c.slug],
                    )
                  }
                  className={`px-4 py-2 rounded-full text-sm border ${
                    active
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white border-[rgba(11,27,43,0.1)] hover:border-[rgba(11,27,43,0.3)]'
                  }`}
                >
                  {c.short}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Label className="block mb-2">Preferred job types</Label>
          <div className="flex flex-wrap gap-2">
            {JOB_TYPES.map((t) => {
              const active = types.includes(t.value);
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() =>
                    setValue(
                      'preferred_job_types',
                      active ? types.filter((x) => x !== t.value) : [...types, t.value],
                    )
                  }
                  className={`px-4 py-2 rounded-full text-sm border ${
                    active
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white border-[rgba(11,27,43,0.1)] hover:border-[rgba(11,27,43,0.3)]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="pt-4 border-t border-[rgba(11,27,43,0.06)] flex justify-end">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
