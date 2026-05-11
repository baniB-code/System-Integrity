'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function LandingHeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [barangay, setBarangay] = useState('');

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (barangay.trim()) params.set('barangay', barangay.trim());
    router.push(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <form
      onSubmit={submit}
      className="bg-white rounded-2xl shadow-soft-lg p-3 max-w-3xl mx-auto mb-8"
    >
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search jobs (e.g., cashier, programmer, driver)"
            leftIcon={<Search className="w-5 h-5" />}
            className="border-0 bg-[#F3F4F6]"
          />
        </div>
        <div className="md:w-56">
          <Input
            value={barangay}
            onChange={(e) => setBarangay(e.target.value)}
            placeholder="Barangay (e.g. Tetuan)"
            leftIcon={<MapPin className="w-5 h-5" />}
            className="border-0 bg-[#F3F4F6]"
          />
        </div>
        <Button type="submit" variant="accent" className="md:w-auto">
          Search Jobs
        </Button>
      </div>
    </form>
  );
}
