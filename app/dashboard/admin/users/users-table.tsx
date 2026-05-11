'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Search, ShieldCheck, Ban, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { initials, timeAgo } from '@/lib/utils';

type UserRow = {
  id: string;
  role: 'seeker' | 'employer' | 'admin';
  full_name: string;
  email: string;
  phone: string | null;
  is_verified: boolean;
  is_suspended: boolean;
  created_at: string;
};

export function UsersTable({
  initialUsers,
  initialFilters,
}: {
  initialUsers: UserRow[];
  initialFilters: { q: string; role?: string };
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [q, setQ] = useState(initialFilters.q);
  const [role, setRole] = useState<string>(initialFilters.role ?? 'all');
  const [, startTransition] = useTransition();

  const updateUrl = (next: { q?: string; role?: string }) => {
    const sp = new URLSearchParams(params.toString());
    if (next.q !== undefined) {
      if (next.q) sp.set('q', next.q);
      else sp.delete('q');
    }
    if (next.role !== undefined) {
      if (next.role && next.role !== 'all') sp.set('role', next.role);
      else sp.delete('role');
    }
    startTransition(() => router.push(`/dashboard/admin/users?${sp.toString()}`));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl({ q });
  };

  const setVerified = async (u: UserRow, val: boolean) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ is_verified: val })
      .eq('id', u.id);
    if (error) toast.error(error.message);
    else {
      toast.success(val ? 'User verified' : 'Verification revoked');
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_verified: val } : x)));
    }
  };

  const setSuspended = async (u: UserRow, val: boolean) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ is_suspended: val })
      .eq('id', u.id);
    if (error) toast.error(error.message);
    else {
      toast.success(val ? 'User suspended' : 'User reinstated');
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_suspended: val } : x)));
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={onSubmit}
        className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, or phone…"
            className="pl-9"
          />
        </div>
        <Select
          value={role}
          onValueChange={(v) => {
            setRole(v);
            updateUrl({ role: v });
          }}
        >
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="seeker">Seekers</SelectItem>
            <SelectItem value="employer">Employers</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {users.length === 0 ? (
        <p className="text-center text-sm text-[#6B7280] py-12">No users match.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-[#6B7280] border-b border-[rgba(11,27,43,0.08)]">
                <th className="py-2 pr-4 font-medium">User</th>
                <th className="py-2 pr-4 font-medium">Role</th>
                <th className="py-2 pr-4 font-medium">Joined</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,27,43,0.06)]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback>{initials(u.full_name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-medium text-[#0B1B2B] truncate">{u.full_name}</p>
                        <p className="text-xs text-[#6B7280] truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge
                      variant={
                        u.role === 'admin'
                          ? 'danger'
                          : u.role === 'employer'
                            ? 'accent'
                            : 'default'
                      }
                    >
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#6B7280]">
                    {timeAgo(u.created_at)}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {u.is_verified && <Badge variant="verified">verified</Badge>}
                      {u.is_suspended && <Badge variant="danger">suspended</Badge>}
                      {!u.is_verified && !u.is_suspended && (
                        <Badge variant="muted">active</Badge>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <div className="inline-flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setVerified(u, !u.is_verified)}
                        title={u.is_verified ? 'Revoke verification' : 'Verify'}
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSuspended(u, !u.is_suspended)}
                        title={u.is_suspended ? 'Reinstate' : 'Suspend'}
                        className={
                          u.is_suspended ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }
                      >
                        {u.is_suspended ? (
                          <RotateCcw className="w-4 h-4" />
                        ) : (
                          <Ban className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
