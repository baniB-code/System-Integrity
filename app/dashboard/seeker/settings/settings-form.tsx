'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';

export function SettingsForm({
  initial,
}: {
  initial: { email_notifications: boolean; sms_notifications: boolean; email: string; phone: string };
}) {
  const router = useRouter();
  const [emailNotif, setEmailNotif] = useState(initial.email_notifications);
  const [smsNotif, setSmsNotif] = useState(initial.sms_notifications);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const supabase = createClient();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setSaving(false);
      return;
    }
    const { error } = await supabase
      .from('profiles')
      .update({
        email_notifications: emailNotif,
        sms_notifications: smsNotif,
      })
      .eq('id', u.user.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success('Preferences saved');
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-semibold text-[#0B1B2B] mb-1">Account</h2>
        <p className="text-sm text-[#6B7280] mb-4">
          {initial.email} · {initial.phone || 'No phone on file'}
        </p>
      </section>

      <section className="space-y-4 pt-4 border-t border-[rgba(11,27,43,0.06)]">
        <h2 className="font-semibold text-[#0B1B2B]">Notification preferences</h2>

        <SwitchRow
          id="email_notif"
          checked={emailNotif}
          onCheckedChange={setEmailNotif}
          title="Email notifications"
          description="Get application updates, status changes, and important alerts by email."
        />
        <SwitchRow
          id="sms_notif"
          checked={smsNotif}
          onCheckedChange={setSmsNotif}
          title="SMS notifications"
          description="Get the most important alerts (e.g. new applicant) by SMS. Standard rates may apply."
        />

        <div className="pt-4 flex justify-end">
          <Button onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save preferences'}
          </Button>
        </div>
      </section>
    </div>
  );
}

function SwitchRow({
  id,
  checked,
  onCheckedChange,
  title,
  description,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <Label htmlFor={id} className="flex-1 cursor-pointer">
        <span className="block text-[#0B1B2B]">{title}</span>
        <span className="block text-xs text-[#6B7280] font-normal mt-0.5">{description}</span>
      </Label>
    </div>
  );
}
