import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { SystemSettingsForm } from './settings-form';

export const metadata: Metadata = { title: 'System settings' };
export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireProfile(['admin']);
  const supabase = createClient();

  const { data } = await supabase
    .from('system_settings')
    .select('key, value')
    .order('key');

  const settings = Object.fromEntries(
    (data ?? []).map((r) => [r.key, r.value]),
  ) as Record<string, unknown>;

  const env = {
    has_resend: Boolean(process.env.RESEND_API_KEY),
    has_semaphore: Boolean(process.env.SEMAPHORE_API_KEY),
    has_dispatch_secret: Boolean(process.env.NOTIFICATIONS_INTERNAL_SECRET),
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          System settings
        </h1>
        <p className="text-sm text-[#6B7280]">
          Branding, provider toggles, and global flags. Changes take effect on next
          page refresh.
        </p>
      </div>

      <Card className="p-6">
        <h2 className="font-semibold text-[#0B1B2B] mb-4">Notification providers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <ProviderTile
            label="Email (Resend)"
            ok={env.has_resend}
            description="Transactional email"
          />
          <ProviderTile
            label="SMS (Semaphore)"
            ok={env.has_semaphore}
            description="PH-local SMS"
          />
          <ProviderTile
            label="Dispatch secret"
            ok={env.has_dispatch_secret}
            description="Server-to-server"
          />
        </div>
        <p className="text-xs text-[#6B7280]">
          These reflect environment variables on the running server. Update them in your
          Vercel dashboard, then redeploy.
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold text-[#0B1B2B] mb-4">App settings</h2>
        <SystemSettingsForm initial={settings} />
      </Card>
    </div>
  );
}

function ProviderTile({
  label,
  ok,
  description,
}: {
  label: string;
  ok: boolean;
  description: string;
}) {
  return (
    <div
      className={`p-4 rounded-2xl border ${
        ok
          ? 'border-[#16A34A]/30 bg-[#16A34A]/5'
          : 'border-[#DC2626]/30 bg-[#DC2626]/5'
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#0B1B2B]">{label}</p>
        <Badge variant={ok ? 'success' : 'danger'}>
          {ok ? 'Live' : 'Missing'}
        </Badge>
      </div>
      <p className="text-xs text-[#6B7280] mt-1">{description}</p>
    </div>
  );
}
