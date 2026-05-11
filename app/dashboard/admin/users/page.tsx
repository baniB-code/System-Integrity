import type { Metadata } from 'next';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { timeAgo } from '@/lib/utils';
import { UsersTable } from './users-table';

export const metadata: Metadata = { title: 'Users' };
export const dynamic = 'force-dynamic';

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { q?: string; role?: string; status?: string };
}) {
  await requireProfile(['admin']);
  const supabase = createClient();

  const q = searchParams.q?.trim() ?? '';
  const role = (searchParams.role as 'seeker' | 'employer' | 'admin' | undefined) ?? undefined;

  let query = supabase
    .from('profiles')
    .select('id, role, full_name, email, phone, is_verified, is_suspended, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (role) query = query.eq('role', role);
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`);

  const { data: users } = await query;

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Users
        </h1>
        <p className="text-sm text-[#6B7280]">
          Verify, suspend, or impersonate users. Be respectful — these are real people.
        </p>
      </div>

      <Card className="p-6">
        <UsersTable initialUsers={users ?? []} initialFilters={{ q, role }} />
      </Card>
    </div>
  );
}
