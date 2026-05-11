'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { JOB_CATEGORIES, JOB_TYPES } from '@/lib/constants';

export function JobBoardFilters() {
  const router = useRouter();
  const params = useSearchParams();

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    router.push(`/jobs?${next.toString()}`);
  };

  const category = params.get('category');
  const jobType = params.get('job_type');
  const remote = params.get('remote') === '1';

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h3 className="text-sm font-semibold text-[#0B1B2B] mb-3">Category</h3>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setParam('category', null)}
            className={`block w-full text-left text-sm px-3 py-2 rounded-xl transition-colors ${
              !category ? 'bg-[#0F766E]/10 text-[#0F766E] font-medium' : 'hover:bg-[#F3F4F6]'
            }`}
          >
            All categories
          </button>
          {JOB_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setParam('category', c.slug)}
              className={`block w-full text-left text-sm px-3 py-2 rounded-xl transition-colors ${
                category === c.slug
                  ? 'bg-[#0F766E]/10 text-[#0F766E] font-medium'
                  : 'hover:bg-[#F3F4F6]'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="text-sm font-semibold text-[#0B1B2B] mb-3">Job type</h3>
        <div className="space-y-2.5">
          {JOB_TYPES.map((t) => (
            <label
              key={t.value}
              className="flex items-center gap-3 cursor-pointer text-sm text-[#0B1B2B]"
            >
              <Checkbox
                checked={jobType === t.value}
                onCheckedChange={(v) => setParam('job_type', v ? t.value : null)}
              />
              {t.label}
            </label>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="remote-toggle" className="cursor-pointer">
            Remote only
          </Label>
          <Switch
            id="remote-toggle"
            checked={remote}
            onCheckedChange={(v) => setParam('remote', v ? '1' : null)}
          />
        </div>
      </Card>
    </div>
  );
}
