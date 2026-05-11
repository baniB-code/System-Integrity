'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, FileText, ImageIcon, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';
import { employerOnboardingSchema } from '@/lib/validators';
import type { Database } from '@/types/database';
import type { z } from 'zod';

type EmployerUpdate = Database['public']['Tables']['employer_profiles']['Update'];

type FormValues = z.infer<typeof employerOnboardingSchema>;

export function EmployerOnboardingForm({
  initial,
}: {
  initial: {
    company_description: string;
    website: string;
    industry: string;
    has_permit: boolean;
    has_logo: boolean;
  };
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [permitPath, setPermitPath] = useState<string | null>(null);
  const [uploading, setUploading] = useState<'logo' | 'permit' | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(employerOnboardingSchema),
    defaultValues: {
      company_description: initial.company_description,
      website: initial.website,
      industry: initial.industry,
    },
  });

  const upload = async (file: File, kind: 'logo' | 'permit') => {
    setUploading(kind);
    const supabase = createClient();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast.error('Not signed in');
      setUploading(null);
      return;
    }
    const bucket = kind === 'logo' ? 'company-logos' : 'business-permits';
    const path = `${u.user.id}/${kind}-${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      upsert: true,
    });
    setUploading(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (kind === 'logo') {
      const { data } = supabase.storage.from('company-logos').getPublicUrl(path);
      setLogoPath(data.publicUrl);
    } else {
      setPermitPath(path);
    }
    toast.success(`${kind === 'logo' ? 'Logo' : 'Permit'} uploaded`);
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
    const update: EmployerUpdate = {
      company_description: values.company_description,
      website: values.website || null,
      industry: values.industry || null,
      onboarded: true,
    };
    if (logoPath) update.company_logo_url = logoPath;
    if (permitPath) update.business_permit_url = permitPath;

    const { error } = await supabase.from('employer_profiles').update(update).eq('id', u.user.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Business profile saved!');
    router.push('/dashboard/employer');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="industry">Industry</Label>
        <Input
          id="industry"
          placeholder="e.g. Retail, Construction, BPO, Food service"
          {...register('industry')}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company_description">About your business</Label>
        <Textarea
          id="company_description"
          rows={5}
          placeholder="What does your business do? Who do you serve in Zamboanga City?"
          {...register('company_description')}
        />
        {errors.company_description && (
          <p className="text-xs text-[#DC2626]">{errors.company_description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="website">Website or Facebook page (optional)</Label>
        <Input id="website" placeholder="https://" {...register('website')} />
        {errors.website && <p className="text-xs text-[#DC2626]">{errors.website.message}</p>}
      </div>

      <UploadRow
        title="Company logo"
        helper="Square image, PNG/JPG, ideally 400×400."
        done={Boolean(logoPath) || initial.has_logo}
        icon={<ImageIcon className="w-5 h-5" />}
        uploading={uploading === 'logo'}
        accept="image/*"
        onFile={(f) => upload(f, 'logo')}
      />

      <UploadRow
        title="Business permit (for verification)"
        helper="Upload a scan or photo. Reviewed manually by admins within 24 hours."
        done={Boolean(permitPath) || initial.has_permit}
        icon={<FileText className="w-5 h-5" />}
        uploading={uploading === 'permit'}
        accept="image/*,.pdf"
        onFile={(f) => upload(f, 'permit')}
      />

      <div className="flex gap-3 justify-end pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <Button type="submit" variant="accent" size="lg" disabled={saving}>
          {saving ? 'Saving…' : 'Finish setup'}
        </Button>
      </div>
    </form>
  );
}

function UploadRow({
  title,
  helper,
  done,
  icon,
  uploading,
  accept,
  onFile,
}: {
  title: string;
  helper: string;
  done: boolean;
  icon: React.ReactNode;
  uploading: boolean;
  accept: string;
  onFile: (f: File) => void;
}) {
  return (
    <Card className="p-4 border-dashed">
      <label className="flex items-center gap-3 cursor-pointer">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          done ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-[#F3F4F6] text-[#6B7280]'
        }`}>
          {done ? <Check className="w-5 h-5" /> : icon}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-[#0B1B2B]">
            {uploading ? `Uploading ${title.toLowerCase()}…` : title}
          </p>
          <p className="text-xs text-[#6B7280]">{helper}</p>
        </div>
        <div className="text-[#6B7280]">
          <Upload className="w-5 h-5" />
        </div>
        <input
          type="file"
          accept={accept}
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
      </label>
    </Card>
  );
}
