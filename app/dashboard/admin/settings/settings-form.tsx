'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { createClient } from '@/lib/supabase/client';

type Branding = {
  tagline?: string;
  hero_message?: string;
};

type Feature = {
  enable_sms?: boolean;
  enable_email?: boolean;
  require_employer_review?: boolean;
};

export function SystemSettingsForm({
  initial,
}: {
  initial: Record<string, unknown>;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const initialBranding = (initial.branding as Branding | undefined) ?? {};
  const initialFeatures = (initial.features as Feature | undefined) ?? {};

  const [tagline, setTagline] = useState(initialBranding.tagline ?? '');
  const [heroMessage, setHeroMessage] = useState(initialBranding.hero_message ?? '');
  const [enableSms, setEnableSms] = useState(initialFeatures.enable_sms ?? true);
  const [enableEmail, setEnableEmail] = useState(initialFeatures.enable_email ?? true);
  const [requireReview, setRequireReview] = useState(
    initialFeatures.require_employer_review ?? false,
  );

  const save = async () => {
    setSaving(true);
    const supabase = createClient();

    const updates = [
      {
        key: 'branding',
        value: { tagline, hero_message: heroMessage },
      },
      {
        key: 'features',
        value: {
          enable_sms: enableSms,
          enable_email: enableEmail,
          require_employer_review: requireReview,
        },
      },
    ];

    const { error } = await supabase.from('system_settings').upsert(updates);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success('Settings saved');
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h3 className="text-sm font-medium text-[#0B1B2B]">Branding</h3>
        <div className="space-y-1.5">
          <Label htmlFor="tagline">Tagline</Label>
          <Input
            id="tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Find your next opportunity — built for Zamboanga."
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="hero">Hero message</Label>
          <Textarea
            id="hero"
            rows={2}
            value={heroMessage}
            onChange={(e) => setHeroMessage(e.target.value)}
          />
        </div>
      </section>

      <section className="space-y-4 pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <h3 className="text-sm font-medium text-[#0B1B2B]">Feature flags</h3>
        <Toggle
          label="Email notifications"
          description="Master switch for transactional emails site-wide."
          checked={enableEmail}
          onCheckedChange={setEnableEmail}
        />
        <Toggle
          label="SMS notifications"
          description="Master switch for Semaphore SMS site-wide."
          checked={enableSms}
          onCheckedChange={setEnableSms}
        />
        <Toggle
          label="Require employer review before new listings go live"
          description="When on, new jobs land in 'pending_review' until an admin approves."
          checked={requireReview}
          onCheckedChange={setRequireReview}
        />
      </section>

      <div className="pt-4 border-t border-[rgba(11,27,43,0.06)] flex justify-end">
        <Button onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save settings'}
        </Button>
      </div>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-3">
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
      <div className="flex-1">
        <p className="text-sm text-[#0B1B2B]">{label}</p>
        <p className="text-xs text-[#6B7280] mt-0.5">{description}</p>
      </div>
    </div>
  );
}
