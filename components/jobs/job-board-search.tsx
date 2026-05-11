'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function JobBoardSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [barangay, setBarangay] = useState(params.get('barangay') ?? '');
  const [sort, setSort] = useState(params.get('sort') ?? 'newest');

  useEffect(() => {
    setQ(params.get('q') ?? '');
    setBarangay(params.get('barangay') ?? '');
    setSort(params.get('sort') ?? 'newest');
  }, [params]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const next = new URLSearchParams(params.toString());
    if (q.trim()) next.set('q', q.trim());
    else next.delete('q');
    if (barangay.trim()) next.set('barangay', barangay.trim());
    else next.delete('barangay');
    next.set('sort', sort);
    next.delete('page');
    router.push(`/jobs?${next.toString()}`);
  };

  return (
    <form onSubmit={submit} className="flex flex-col md:flex-row gap-3">
      <div className="flex-1">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Job title or keyword"
          leftIcon={<Search className="w-5 h-5" />}
        />
      </div>
      <div className="md:w-56">
        <Input
          value={barangay}
          onChange={(e) => setBarangay(e.target.value)}
          placeholder="Barangay"
          leftIcon={<MapPin className="w-5 h-5" />}
        />
      </div>
      <div className="md:w-48">
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="salary_high">Highest salary</SelectItem>
            <SelectItem value="salary_low">Lowest salary</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" variant="primary">
        Search
      </Button>
    </form>
  );
}
