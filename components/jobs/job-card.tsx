import Link from 'next/link';
import { MapPin, Briefcase, Clock, Wifi, Building } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { JOB_CATEGORIES, JOB_TYPES, SALARY_PERIODS } from '@/lib/constants';
import { formatSalary, timeAgo } from '@/lib/utils';
import type { Job, EmployerProfile, Profile } from '@/types/database';

export interface JobCardJob
  extends Pick<
    Job,
    | 'id'
    | 'title'
    | 'category'
    | 'job_type'
    | 'barangay'
    | 'location'
    | 'is_remote'
    | 'salary_min'
    | 'salary_max'
    | 'salary_period'
    | 'is_featured'
    | 'is_urgent'
    | 'created_at'
  > {
  employer?: {
    company_name?: EmployerProfile['company_name'] | null;
    company_logo_url?: EmployerProfile['company_logo_url'] | null;
    is_verified?: Profile['is_verified'] | null;
  } | null;
}

export function JobCard({ job }: { job: JobCardJob }) {
  const category = JOB_CATEGORIES.find((c) => c.slug === job.category);
  const jobType = JOB_TYPES.find((t) => t.value === job.job_type);
  const periodShort = SALARY_PERIODS.find((p) => p.value === job.salary_period)?.short;

  return (
    <Link href={`/jobs/${job.id}`} className="block group">
      <Card className="p-5 hover:shadow-soft-md transition-all h-full">
        <div className="flex items-start justify-between mb-3 gap-3">
          <div className="flex gap-3 flex-1 min-w-0">
            {job.employer?.company_logo_url ? (
              <img
                src={job.employer.company_logo_url}
                alt={job.employer.company_name ?? 'Employer'}
                className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[#F3F4F6] flex items-center justify-center flex-shrink-0">
                <Building className="w-6 h-6 text-[#6B7280]" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-[#0B1B2B] group-hover:text-[#0F766E] transition-colors mb-1 line-clamp-1">
                {job.title}
              </h3>
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <span className="truncate">{job.employer?.company_name ?? 'Local Employer'}</span>
                {job.employer?.is_verified && (
                  <Badge variant="verified" className="text-[10px] px-1.5 py-0 leading-none">
                    ✓
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-1.5 flex-shrink-0">
            {job.is_featured && (
              <Badge variant="accent" className="text-[10px] px-2">
                Featured
              </Badge>
            )}
            {job.is_urgent && (
              <Badge variant="warning" className="text-[10px] px-2">
                Urgent
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-[#6B7280] flex-wrap">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="line-clamp-1">
              {job.barangay ? `${job.barangay}, ` : ''}
              {job.location}
            </span>
            {job.is_remote && (
              <span className="inline-flex items-center gap-1 text-[#0F766E]">
                <Wifi className="w-3.5 h-3.5" />
                <span className="text-xs">Remote</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-[#0F766E]">
              {formatSalary(job.salary_min, job.salary_max, periodShort?.replace('/', '') ?? null)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[rgba(11,27,43,0.05)]">
          <div className="flex items-center gap-3 text-xs text-[#6B7280]">
            <span className="inline-flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5" />
              {jobType?.label ?? job.job_type}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {timeAgo(job.created_at)}
            </span>
          </div>
          <Badge variant="outline" className="text-[10px]">
            {category?.short ?? job.category}
          </Badge>
        </div>
      </Card>
    </Link>
  );
}
