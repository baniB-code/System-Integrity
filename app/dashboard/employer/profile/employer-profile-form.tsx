'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { employerProfileSchema } from '@/lib/validators';
import { ZAMBOANGA_BARANGAYS } from '@/lib/constants';
import type { EmployerProfile, Profile } from '@/types/database';
import type { z } from 'zod';

type FormValues = z.infer<typeof employerProfileSchema>;

export function EmployerProfileForm({
  profile,
  employerProfile,
}: {
  profile: Profile;
  employerProfile: EmployerProfile;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [permitFile, setPermitFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(employerProfileSchema),
    defaultValues: {
      full_name: profile.full_name,
      company_name: employerProfile.company_name,
      phone: profile.phone ?? '',
      barangay: profile.barangay as FormValues['barangay'],
      company_description: employerProfile.company_description ?? '',
      website: employerProfile.website ?? '',
      industry: employerProfile.industry ?? '',
    },
  });

  const barangay = watch('barangay');

  const onSubmit = async (data: FormValues) => {
    setSaving(true);
    const supabase = createClient();

    let logoUrl = employerProfile.company_logo_url;
    let permitUrl = employerProfile.business_permit_url;

    if (logoFile) {
      const path = `${profile.id}/${Date.now()}-${logoFile.name}`;
      const { error } = await supabase.storage
        .from('company-logos')
        .upload(path, logoFile, { upsert: true });
      if (error) {
        toast.error(error.message);
        setSaving(false);
        return;
      }
      logoUrl = path;
    }

    if (permitFile) {
      const path = `${profile.id}/${Date.now()}-${permitFile.name}`;
      const { error } = await supabase.storage
        .from('business-permits')
        .upload(path, permitFile, { upsert: true });
      if (error) {
        toast.error(error.message);
        setSaving(false);
        return;
      }
      permitUrl = path;
    }

    const profileUpdate = supabase
      .from('profiles')
      .update({
        full_name: data.full_name,
        phone: data.phone,
        barangay: data.barangay,
      })
      .eq('id', profile.id);

    const employerUpdate = supabase
      .from('employer_profiles')
      .update({
        company_name: data.company_name,
        company_description: data.company_description,
        website: data.website || null,
        industry: data.industry || null,
        company_logo_url: logoUrl,
        business_permit_url: permitUrl,
      })
      .eq('id', profile.id);

    const [p, e] = await Promise.all([profileUpdate, employerUpdate]);

    setSaving(false);

    if (p.error || e.error) {
      toast.error(p.error?.message ?? e.error?.message ?? 'Save failed');
      return;
    }
    toast.success('Profile saved');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section>
        <h2 className="font-semibold text-[#0B1B2B] mb-4">Contact</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Your name"
            error={errors.full_name?.message}
            input={<Input {...register('full_name')} />}
          />
          <Field
            label="Phone"
            error={errors.phone?.message}
            input={<Input {...register('phone')} placeholder="09xxxxxxxxx" />}
          />
          <Field
            label="Barangay"
            error={errors.barangay?.message}
            input={
              <Select
                value={barangay}
                onValueChange={(v) => setValue('barangay', v as FormValues['barangay'])}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pick a barangay" />
                </SelectTrigger>
                <SelectContent>
                  {ZAMBOANGA_BARANGAYS.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          />
        </div>
      </section>

      <section className="pt-6 border-t border-[rgba(11,27,43,0.06)]">
        <h2 className="font-semibold text-[#0B1B2B] mb-4">Business</h2>
        <div className="space-y-4">
          <Field
            label="Company name"
            error={errors.company_name?.message}
            input={<Input {...register('company_name')} />}
          />
          <Field
            label="About your business"
            error={errors.company_description?.message}
            input={
              <Textarea
                rows={4}
                placeholder="A short pitch — what you do, where you operate, what makes you a good employer."
                {...register('company_description')}
              />
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Industry (optional)"
              error={errors.industry?.message}
              input={<Input {...register('industry')} placeholder="e.g. Hospitality" />}
            />
            <Field
              label="Website (optional)"
              error={errors.website?.message}
              input={<Input {...register('website')} placeholder="https://" />}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FileField
              label="Company logo"
              accept="image/*"
              file={logoFile}
              existing={employerProfile.company_logo_url}
              onChange={setLogoFile}
            />
            <FileField
              label="Business permit / proof"
              accept="image/*,.pdf"
              file={permitFile}
              existing={employerProfile.business_permit_url}
              onChange={setPermitFile}
            />
          </div>
        </div>
      </section>

      <div className="pt-4 border-t border-[rgba(11,27,43,0.06)] flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save profile'}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  input,
}: {
  label: string;
  error?: string;
  input: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {input}
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}

function FileField({
  label,
  accept,
  file,
  existing,
  onChange,
}: {
  label: string;
  accept: string;
  file: File | null;
  existing: string | null;
  onChange: (f: File | null) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <label className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-[rgba(11,27,43,0.1)] rounded-2xl cursor-pointer hover:border-[#0F766E]/40 transition-colors text-sm">
        <Upload className="w-4 h-4 text-[#6B7280]" />
        <span className="text-[#6B7280] truncate">
          {file ? file.name : existing ? 'Replace current file' : 'Upload file'}
        </span>
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </label>
    </div>
  );
}
