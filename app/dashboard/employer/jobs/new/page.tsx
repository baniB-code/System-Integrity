import type { Metadata } from 'next';
import { requireProfile } from '@/lib/auth';
import { Card } from '@/components/ui/card';
import { PostJobWizard } from '@/components/employer/post-job-wizard';

export const metadata: Metadata = { title: 'Post a job' };
export const dynamic = 'force-dynamic';

export default async function NewJobPage() {
  await requireProfile(['employer']);
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0B1B2B] mb-1">
          Post a job
        </h1>
        <p className="text-sm text-[#6B7280]">
          Reach Zamboangueño job seekers in 4 quick steps. You can edit anything later.
        </p>
      </div>
      <Card className="p-6 md:p-8">
        <PostJobWizard />
      </Card>
    </div>
  );
}
